"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type SidebarNavItem = {
  href: string;
  label: string;
  icon: ReactNode;
};

type SidebarNavProps = {
  items: SidebarNavItem[];
};

export function SidebarNav({ items }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigasi guru" className="flex flex-col gap-1 p-3">
      {items.map(({ href, label, icon }) => {
        const active =
          pathname === href ||
          (href !== "/" && pathname.startsWith(`${href}/`));

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
              active
                ? "bg-white/15 font-medium text-white"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span className="h-[18px] w-[18px] shrink-0 [&>svg]:h-full [&>svg]:w-full">
              {icon}
            </span>
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
