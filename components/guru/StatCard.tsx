import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type StatCardProps = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
};

export function StatCard({ label, value, icon: Icon, hint }: StatCardProps) {
  return (
    <Card className="min-w-0 border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0 space-y-1">
          <p className="truncate text-sm text-slate-600">{label}</p>
          <p className="text-2xl font-semibold tabular-nums text-[#0F172A] sm:text-3xl">
            {value}
          </p>
          {hint && <p className="text-xs text-slate-500">{hint}</p>}
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#00B4D8]/10">
          <Icon className="size-5 text-[#00B4D8]" aria-hidden="true" />
        </span>
      </CardContent>
    </Card>
  );
}
