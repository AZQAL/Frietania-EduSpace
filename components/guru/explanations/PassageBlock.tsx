import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function PassageBlock({ passage, group, defaultOpen }: {
  passage: string;
  group: string | null;
  defaultOpen: boolean;
}) {
  return (
    <details open={defaultOpen} className="group rounded-lg border border-[#00B4D8]/30 bg-[#00B4D8]/5">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 p-3 text-sm font-semibold text-[#023E8A]">
        <span className="min-w-0 truncate">Teks stimulus / bacaan</span>
        <span className="flex shrink-0 items-center gap-2">
          {group ? <Badge variant="outline">Grup {group}</Badge> : null}
          <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
        </span>
      </summary>
      <p className="whitespace-pre-wrap break-words border-t border-[#00B4D8]/20 p-3 text-sm leading-6 text-[#0F172A]">{passage}</p>
    </details>
  );
}
