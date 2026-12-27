"use client";

import { LogOut } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

type HeaderProps = {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  showLogout?: boolean;
};

export function Header({
  title,
  subtitle,
  actions,
  showLogout = true,
}: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isExamPage = pathname.includes("/kerjakan") || pathname.includes("/tka/");

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/student/logout", {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error(`Student logout failed with status ${response.status}`);
      }
      router.replace("/login/siswa");
    } catch (error) {
      console.error("Student logout request failed:", error);
      toast.error("Gagal keluar. Silakan coba lagi.");
    }
  };

  return (
    <header className="sticky top-0 z-30 h-14 border-b bg-white shadow-sm">
      <div className="flex h-full items-center justify-between gap-4 px-4 md:px-6">
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-[#023E8A] sm:text-base">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {actions}
          {showLogout && !isExamPage && (
            <Button
              type="button"
              variant="outline"
              className="min-h-11 gap-2 border-red-200 px-3 text-red-700 hover:border-red-300 hover:bg-red-50 hover:text-red-800"
              aria-label="Keluar"
              onClick={handleLogout}
            >
              <LogOut aria-hidden="true" />
              <span>Keluar</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
