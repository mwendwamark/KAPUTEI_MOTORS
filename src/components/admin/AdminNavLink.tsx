"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Car01Icon,
  DashboardSquare01Icon,
  Message01Icon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { cn } from "@/lib/cn";
import type { AdminNavKey } from "./navigation";

const ICONS: Record<AdminNavKey, IconSvgElement> = {
  dashboard: DashboardSquare01Icon,
  vehicles: Car01Icon,
  enquiries: Message01Icon,
  settings: Settings01Icon,
};

type AdminNavLinkProps = {
  href: string;
  label: string;
  icon: AdminNavKey;
  className: string;
  activeClassName?: string;
  iconSize?: number;
  forceActive?: boolean;
};

export default function AdminNavLink({
  href,
  label,
  icon,
  className,
  activeClassName,
  iconSize = 18,
  forceActive = false,
}: AdminNavLinkProps) {
  const pathname = usePathname();
  const active =
    forceActive ||
    (href === "/admin"
      ? pathname === "/admin"
      : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <Link
      href={href}
      prefetch={false}
      className={cn(className, active && activeClassName)}
      aria-current={active ? "page" : undefined}
      data-admin-nav
      data-section={icon}
    >
      <HugeiconsIcon
        icon={ICONS[icon]}
        size={iconSize}
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <span>{label}</span>
    </Link>
  );
}
