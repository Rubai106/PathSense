"""
Persistent JSON-file store for PathSense.

There is no database configured for this deployment, so all durable state
(reports, settings, history, planned/saved routes) lives in a single JSON
file:

    backend/data/store.json          (default, gitignored)
    $PATHSENSE_DATA_DIR/store.json   (when the env var is set)

Writes are serialised with a thread lock and applied atomically
(write-temp-then-replace) so a crash mid-write cannot corrupt the file.
This is a single-process store: running multiple backend workers against
the same file is not supported.
"""
from __future__ import annotations

import copy
import json
import os
import threading
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Iterator, Optional

from app.core.logging import get_logger

logger = get_logger(__name__)

# backend/ directory (this file is backend/app/store.py)
_BACKEND_DIR = Path(__file__).resolve().parent.parent

HISTORY_CAP = 1000
ROUTES_CAP = 500

DEFAULT_SETTINGS: Dict[str, Any] = {
    "id": "default",
    "user_id": "anonymous",
    "mobility_type": "walking",
    "preferred_radius": 1000,
    "avoid_hazards": True,
    "notification_enabled": True,
    "language": "en",
    "theme": "light",
    "custom_preferences": {
        "avoid_stairs": True,
        "prefer_elevators": True,
        "min_width": 1.2,
    },
}


def now_iso() -> str:
    """Current UTC time as an ISO-8601 string with a trailing Z."""
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def new_id(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:12]}"


def _empty_data() -> Dict[str, Any]:
    return {"reports": [], "settings": None, "history": [], "routes": []}


def data_dir() -> Path:
    override = os.environ.get("PATHSENSE_DATA_DIR", "").strip()
    return Path(override).expanduser() if override else _BACKEND_DIR / "data"


class JsonStore:
    """Thread-safe JSON document store backed by one file."""

    def __init__(self, path: Path) -> None:
        self.path = path
        self._lock = threading.RLock()
        self._data: Optional[Dict[str, Any]] = None

    # -- internals ---------------------------------------------------------
    def _load_locked(self) -> Dict[str, Any]:
        if self._data is not None:
            return self._data
        data = _empty_data()
        if self.path.exists():
            try:
                raw = json.loads(self.path.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    for key in data:
                        if key in raw:
                            data[key] = raw[key]
            except (ValueError, OSError) as exc:
                # Never silently discard user data: move the corrupt file
                # aside and start empty, loudly.
                backup = self.path.with_suffix(f".corrupt-{int(datetime.now().timestamp())}.json")
                try:
                    self.path.replace(backup)
                except OSError:
                    backup = self.path  # type: ignore[assignment]
                logger.error("Store file %s unreadable (%s); moved to %s", self.path, exc, backup)
        self._data = data
        return data

    def _save_locked(self) -> None:
        assert self._data is not None
        self.path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.path.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(self._data, indent=2, ensure_ascii=False), encoding="utf-8")
        os.replace(tmp, self.path)

    # -- public API --------------------------------------------------------
    def snapshot(self) -> Dict[str, Any]:
        """Deep copy of the current data (safe to read/mutate freely)."""
        with self._lock:
            return copy.deepcopy(self._load_locked())

    @contextmanager
    def transaction(self) -> Iterator[Dict[str, Any]]:
        """Mutate the live document under the lock; saved on clean exit.

        If the block raises, nothing is persisted and the in-memory copy is
        rolled back to the pre-transaction state.
        """
        with self._lock:
            data = self._load_locked()
            backup = copy.deepcopy(data)
            try:
                yield data
            except BaseException:
                self._data = backup
                raise
            self._save_locked()

    def check(self) -> Dict[str, Any]:
        """Real health probe: load the file and report record counts."""
        data = self.snapshot()
        return {
            "path": str(self.path),
            "reports": len(data["reports"]),
            "history": len(data["history"]),
            "routes": len(data["routes"]),
            "settings_saved": data["settings"] is not None,
        }


_stores: Dict[str, JsonStore] = {}
_stores_lock = threading.Lock()


def get_store() -> JsonStore:
    """Store for the currently configured data dir (env read per call,
    so tests / redeploys can point PATHSENSE_DATA_DIR elsewhere)."""
    path = (data_dir() / "store.json").resolve()
    key = str(path)
    with _stores_lock:
        store = _stores.get(key)
        if store is None:
            store = JsonStore(path)
            _stores[key] = store
        return store


def record_history(
    data: Dict[str, Any],
    action_type: str,
    description: str,
    metadata: Optional[Dict[str, Any]] = None,
    user_id: str = "anonymous",
) -> Dict[str, Any]:
    """Append a history entry inside an open transaction."""
    entry = {
        "id": new_id("history"),
        "user_id": user_id or "anonymous",
        "action_type": action_type,
        "description": description,
        "metadata": metadata or {},
        "created_at": now_iso(),
    }
    data["history"].append(entry)
    if len(data["history"]) > HISTORY_CAP:
        data["history"] = data["history"][-HISTORY_CAP:]
    return entry


def get_settings(data: Dict[str, Any]) -> Dict[str, Any]:
    """Saved settings merged over defaults (defaults when never saved)."""
    merged = copy.deepcopy(DEFAULT_SETTINGS)
    if isinstance(data.get("settings"), dict):
        merged.update(data["settings"])
    return merged
