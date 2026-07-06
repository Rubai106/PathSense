"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { commandPaletteItems } from "@/config/navigation";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const pathname = usePathname();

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
      window.setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  if (!open) {
    return null;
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
      <div className="pathsense-cmd-modal">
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
            className="pathsense-cmd-input"
            placeholder="Search locations, run analysis, or jump to..."
            ref={inputRef}
            style={{ border: "none" }}
            type="text"
          />
          <div className="pathsense-cmd-hint" style={{ fontSize: 10 }}>
            ESC
          </div>
        </div>
        <div className="pathsense-cmd-list">
          {commandPaletteItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                className="pathsense-cmd-item w-full text-left"
                key={item.href}
                onClick={() => router.push(item.href)}
                type="button"
              >
                <Icon size={16} style={{ color: "var(--text-muted)" }} />
                {item.title}
              </button>
            );
          })}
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
    <button className="pathsense-cmd-hint" onClick={() => setEventId((id) => id + 1)} type="button">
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
