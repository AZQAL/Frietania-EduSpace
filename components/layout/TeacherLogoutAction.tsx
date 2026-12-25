import { LogOut } from "lucide-react";

type TeacherLogoutActionProps = {
  variant: "sidebar" | "sheet";
};

export function TeacherLogoutAction({ variant }: TeacherLogoutActionProps) {
  const isSidebar = variant === "sidebar";

  return (
    <div
      className={
        isSidebar
          ? "mt-auto border-t border-white/10 p-3"
          : "mt-3 border-t border-slate-200 px-4 pt-3"
      }
    >
      <form action="/api/auth/teacher/logout" method="post">
        <button
          type="submit"
          className={
            isSidebar
              ? "flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              : "flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#023E8A]"
          }
        >
          <LogOut className="size-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </form>
    </div>
  );
}
