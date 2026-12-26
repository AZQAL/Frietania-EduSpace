import type { ReactNode } from "react";
import { BookOpen } from "lucide-react";
import { BottomNav } from "@/components/layout/BottomNav";
import { SidebarLogo } from "@/components/layout/SidebarLogo";
import { SidebarNav } from "@/components/layout/SidebarNav";
import { TeacherLogoutAction } from "@/components/layout/TeacherLogoutAction";

type SidebarItem = {
  href: string;
  label: string;
  icon: ReactNode;
};

type SidebarProps = {
  items: SidebarItem[];
  moreItems?: SidebarItem[];
};

export function Sidebar({ items, moreItems }: SidebarProps) {
  const mapelIndex = items.findIndex((item) => item.href === "/guru/kelas");
  const mapelItem: SidebarItem = {
    href: "/guru/mapel",
    label: "Mapel",
    icon: <BookOpen aria-hidden="true" />,
  };
  const sidebarItems = [...items];
  if (!sidebarItems.some((item) => item.href === "/guru/mapel")) {
    sidebarItems.splice(mapelIndex >= 0 ? mapelIndex + 1 : sidebarItems.length, 0, mapelItem);
  }
  return (
    <div className="flex">
      <aside className="hidden h-screen flex-col bg-[#023E8A] md:fixed md:inset-y-0 md:flex md:w-64">
        <SidebarLogo />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <SidebarNav items={sidebarItems} />
        </div>
        <TeacherLogoutAction variant="sidebar" />
      </aside>
      <div className="hidden shrink-0 md:block md:pl-64" aria-hidden="true" />
      <BottomNav items={items} moreItems={moreItems} showTeacherLogout />
    </div>
  );
}
