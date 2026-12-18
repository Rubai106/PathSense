"""
Settings router - persisted in the JSON store.

Single settings record (no user accounts yet): GET returns saved values
merged over defaults, PUT merges the supplied fields and persists them.
"""
from fastapi import APIRouter

from app.schemas.settings import Settings, SettingsUpdate
from app.store import get_settings, get_store

router = APIRouter()


@router.get("/settings", response_model=Settings)
async def get_user_settings():
    """Current settings (defaults until first saved)."""
    return get_settings(get_store().snapshot())


@router.put("/settings", response_model=Settings)
async def update_user_settings(update: SettingsUpdate):
    """Merge supplied fields into the stored settings and persist."""
    store = get_store()
    with store.transaction() as data:
        current = get_settings(data)
        current.update(update.model_dump(exclude_unset=True, exclude_none=True))
        data["settings"] = current
        return dict(current)
