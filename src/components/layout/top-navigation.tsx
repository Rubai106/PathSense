"use client";

import Link from "next/link";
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
        <Link
          aria-label="Community reports"
          className="pathsense-btn pathsense-btn-icon"
          href="/community"
          title="Community reports"
        >
          <Bell size={16} />
        </Link>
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
              <Link
                className="pathsense-menu-item w-full"
                href="/settings"
                onClick={() => setUserMenuOpen(false)}
                role="menuitem"
              >
                <User size={16} />
                Settings
              </Link>
              <Link
                className="pathsense-menu-item w-full"
                href="/documentation"
                onClick={() => setUserMenuOpen(false)}
                role="menuitem"
              >
                Documentation
              </Link>
              <Link
                className="pathsense-menu-item w-full"
                href="/"
                onClick={() => setUserMenuOpen(false)}
                role="menuitem"
              >
                Back to home
              </Link>
            </div>
          ) : null}
        </div>
        <Link className="pathsense-btn pathsense-btn-primary pathsense-btn-sm" href="/live-camera">
          <Plus size={16} />
          New Scan
        </Link>
      </div>
    </header>
  );
}
