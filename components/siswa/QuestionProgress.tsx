"use client";

import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

type QuestionProgressProps = {
  current: number;
  total: number;
  answeredCount: number;
  timerSlot?: ReactNode;
};

export function QuestionProgress({
  current,
  total,
  answeredCount,
  timerSlot,
}: QuestionProgressProps) {
  const value = total > 0 ? Math.min(100, Math.max(0, (current / total) * 100)) : 0;

  return (
    <section className="w-full space-y-3 rounded-xl bg-white p-4 text-[#0F172A] shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#023E8A] sm:text-base">
          Soal {current} dari {total}
        </p>
        {timerSlot && <div className="shrink-0">{timerSlot}</div>}
      </div>
      <Progress
        value={value}
        aria-label={`Progres soal ${current} dari ${total}`}
        className="h-2 [&_[data-slot=progress-indicator]]:bg-[#00B4D8]"
      />
      <Badge variant="secondary" className="max-w-full text-xs sm:text-sm">
        Terjawab: {answeredCount}/{total}
      </Badge>
    </section>
  );
}
