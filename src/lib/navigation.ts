import { shellNavGroups } from "@/config/navigation";

const navItems = shellNavGroups.flatMap((group) => group.items);

export function getRouteLabel(pathname: string) {
  const match = navItems.find((item) => item.href === pathname);

  if (match) {
    return match.title;
  }

  return pathname
    .split("/")
    .filter(Boolean)
    .at(-1)
    ?.split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
