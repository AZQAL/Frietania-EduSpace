"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, MoreHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { TeacherLogoutAction } from "@/components/layout/TeacherLogoutAction";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
type NavItem = { href: string; label: string; icon: ReactNode };
type BottomNavProps = {
  items: NavItem[];
  moreItems?: NavItem[];
  showTeacherLogout?: boolean;
  className?: string;
};

export function BottomNav({
  items,
  moreItems,
  showTeacherLogout = false,
  className,
}: BottomNavProps) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const mapelItem: NavItem = { href: "/guru/mapel", label: "Mapel", icon: <BookOpen aria-hidden="true" /> };
  const sheetItems = moreItems?.some((item) => item.href === "/guru/mapel") ? moreItems : [...(moreItems ?? []), mapelItem];
  const hasMore = Boolean(sheetItems.length);
  const visibleItems = items.slice(0, hasMore ? 4 : 5);
  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
  const moreIsActive = sheetItems.some((item) => isActive(item.href));
  return (
    <nav
      aria-label="Navigasi utama"
      className={`fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-white pb-[env(safe-area-inset-bottom)] md:hidden ${className ?? ""}`}
    >
      {visibleItems.map(({ href, label, icon }) => {
        const active = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[10px] ${active ? "font-semibold text-[#023E8A]" : "text-slate-500"}`}
          >
            <span className="h-5 w-5 [&>svg]:h-full [&>svg]:w-full">
              {icon}
            </span>
            <span className="max-w-full truncate">{label}</span>
          </Link>
        );
      })}
      {hasMore && (
        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <Button
            type="button"
            variant="ghost"
            className={`flex min-h-14 w-full flex-col items-center justify-center gap-1 rounded-none px-1 py-2 text-[10px] ${moreIsActive ? "font-semibold text-[#023E8A]" : "text-slate-500"}`}
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen(true)}
          >
            <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
            <span>Lainnya</span>
          </Button>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>Menu Lainnya</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-1 px-4">
              {sheetItems.map(({ href, label, icon }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMoreOpen(false)}
                    className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm ${active ? "font-semibold text-[#023E8A]" : "text-slate-600"}`}
                  >
                    <span className="h-5 w-5 [&>svg]:h-full [&>svg]:w-full">
                      {icon}
                    </span>
                    <span>{label}</span>
                  </Link>
                );
              })}
              {showTeacherLogout && <TeacherLogoutAction variant="sheet" />}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </nav>
  );
}
