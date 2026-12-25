import { GraduationCap } from "lucide-react";

type SidebarLogoProps = {
  className?: string;
};

export function SidebarLogo({ className }: SidebarLogoProps) {
  return (
    <div
      className={`flex h-16 items-center gap-2 border-b border-white/10 px-4 ${className ?? ""}`}
    >
      <GraduationCap
        className="h-[22px] w-[22px] shrink-0 text-[#00B4D8]"
        aria-hidden="true"
      />
      <span className="whitespace-nowrap font-bold text-white">
        Frietania{" "}
        <span className="font-light text-[#00B4D8]">EduSpace</span>
      </span>
    </div>
  );
}
