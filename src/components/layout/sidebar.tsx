"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { shellIcons, shellNavGroups } from "@/config/navigation";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  const { ExternalLink, Hexagon } = shellIcons;

  return (
    <aside className="pathsense-sidebar">
      <div className="pathsense-sidebar-header">
        <Hexagon size={20} style={{ color: "var(--pathsense-primary)" }} />
        PathSense
      </div>

      {shellNavGroups.map((group, groupIndex) => (
        <div
          className={cn("pathsense-nav-group", group.alignBottom && "pathsense-nav-group-bottom")}
          key={`${group.title ?? "bottom"}-${groupIndex}`}
        >
          {group.title ? <h3>{group.title}</h3> : null}
          {group.items.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={cn("pathsense-nav-item", isActive && "pathsense-nav-item-active")}
                href={item.href}
                key={item.href}
              >
                <span className="pathsense-nav-item-left">
                  <Icon size={16} strokeWidth={2} />
                  {item.title}
                </span>
                {item.badge === "LIVE" ? (
                  <span
                    className="pathsense-badge pathsense-badge-success"
                    style={{ fontSize: 9, padding: "2px 4px" }}
                  >
                    <span
                      style={{
                        width: 4,
                        height: 4,
                        background: "black",
                        borderRadius: "50%",
                      }}
                    />
                    LIVE
                  </span>
                ) : null}
                {item.badge && item.badge !== "LIVE" ? (
                  <span className="pathsense-text-xs pathsense-font-mono">{item.badge}</span>
                ) : null}
                {item.external ? <ExternalLink size={12} /> : null}
              </Link>
            );
          })}
        </div>
      ))}
    </aside>
  );
}
