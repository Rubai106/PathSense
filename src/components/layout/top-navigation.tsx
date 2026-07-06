"use client";

import { useEffect, useRef, useState } from "react";

import { shellIcons } from "@/config/navigation";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { CommandPaletteTrigger } from "@/components/layout/command-palette";

export function TopNavigation() {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { Bell, Plus, User } = shellIcons;

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", onPointerDown);

    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <header className="pathsense-topbar">
      <Breadcrumb />
      <div className="pathsense-toolbar-actions">
        <CommandPaletteTrigger />
        <div
          style={{
            width: 2,
            height: 24,
            margin: "0 8px",
            background: "var(--border-color)",
          }}
        />
        <button
          aria-label="Notifications"
          className="pathsense-btn pathsense-btn-icon"
          type="button"
        >
          <Bell size={16} />
        </button>
        <div className="relative" ref={menuRef}>
          <button
            aria-expanded={userMenuOpen}
            aria-haspopup="menu"
            aria-label="User menu"
            className="pathsense-btn pathsense-btn-icon"
            onClick={() => setUserMenuOpen((open) => !open)}
            type="button"
          >
            <User size={16} />
          </button>
          {userMenuOpen ? (
            <div className="pathsense-menu" role="menu">
              <button className="pathsense-menu-item w-full" role="menuitem" type="button">
                <User size={16} />
                Account
              </button>
              <button className="pathsense-menu-item w-full" role="menuitem" type="button">
                Preferences
              </button>
              <button className="pathsense-menu-item w-full" role="menuitem" type="button">
                Sign out
              </button>
            </div>
          ) : null}
        </div>
        <button className="pathsense-btn pathsense-btn-primary pathsense-btn-sm" type="button">
          <Plus size={16} />
          New Scan
        </button>
      </div>
    </header>
  );
}
