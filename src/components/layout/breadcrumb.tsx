"use client";

import { ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";

import { getRouteLabel } from "@/lib/navigation";

export function Breadcrumb() {
  const pathname = usePathname();
  const current = getRouteLabel(pathname) ?? "Dashboard";

  return (
    <div className="pathsense-breadcrumb">
      <span>PathSense</span>
      <ChevronRight size={14} style={{ color: "var(--text-muted)" }} />
      <span className="pathsense-breadcrumb-current">{current}</span>
    </div>
  );
}
