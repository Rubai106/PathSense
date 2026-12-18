"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { commandPaletteItems } from "@/config/navigation";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return commandPaletteItems;
    return commandPaletteItems.filter(
      (item) =>
        item.title.toLowerCase().includes(term) || item.href.toLowerCase().includes(term),
    );
  }, [query]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setHighlighted(0);
      window.setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    setHighlighted(0);
  }, [query]);

  if (!open) {
    return null;
  }

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  function onInputKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlighted((current) => Math.min(current + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlighted((current) => Math.max(current - 1, 0));
    } else if (event.key === "Enter") {
      const item = results[highlighted];
      if (item) go(item.href);
    }
  }

  return (
    <div
      className="pathsense-command-palette"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setOpen(false);
        }
      }}
    >
      <div aria-label="Command palette" className="pathsense-cmd-modal" role="dialog">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            borderBottom: "2px solid var(--border-color)",
          }}
        >
          <Search size={18} style={{ color: "var(--text-muted)" }} />
          <input
            aria-label="Search pages and actions"
            className="pathsense-cmd-input"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="Jump to a page or action..."
            ref={inputRef}
            style={{ border: "none" }}
            type="text"
            value={query}
          />
          <div className="pathsense-cmd-hint" style={{ fontSize: 10 }}>
            ESC
          </div>
        </div>
        <div className="pathsense-cmd-list">
          {results.length === 0 ? (
            <p
              className="pathsense-text-sm pathsense-text-muted"
              style={{ padding: "12px 16px" }}
            >
              No pages match “{query}”.
            </p>
          ) : (
            results.map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  className="pathsense-cmd-item w-full text-left"
                  key={item.href}
                  onClick={() => go(item.href)}
                  onMouseEnter={() => setHighlighted(index)}
                  style={
                    index === highlighted ? { background: "var(--bg-app)" } : undefined
                  }
                  type="button"
                >
                  <Icon size={16} style={{ color: "var(--text-muted)" }} />
                  {item.title}
                  <span
                    className="pathsense-text-xs pathsense-text-muted"
                    style={{ marginLeft: "auto" }}
                  >
                    {item.href}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export function CommandPaletteTrigger() {
  const [eventId, setEventId] = useState(0);

  useEffect(() => {
    if (eventId === 0) {
      return;
    }
    const event = new KeyboardEvent("keydown", {
      key: "k",
      ctrlKey: true,
      bubbles: true,
    });
    document.dispatchEvent(event);
  }, [eventId]);

  return (
    <button
      className="pathsense-cmd-hint"
      onClick={() => setEventId((id) => id + 1)}
      type="button"
    >
      <span>Search...</span>
      <span
        style={{
          marginLeft: 8,
          border: "1px solid var(--border-color)",
          borderRadius: 2,
          background: "var(--surface)",
          padding: "2px 4px",
        }}
      >
        Ctrl K
      </span>
    </button>
  );
}
