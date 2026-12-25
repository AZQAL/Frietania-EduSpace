"use client";

import { BookOpen, CheckCircle2, Clock, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Attempt, Subject, Tryout } from "@/lib/types";
import { formatScore } from "@/lib/utils";

type SubjectCardProps = {
  subject: Subject;
  tryout: Tryout;
  attempt: Attempt | null;
  status: "not_started" | "in_progress" | "finished";
  onStart: (tryoutId: string) => void | Promise<void>;
};

export function SubjectCard({
  subject,
  tryout,
  attempt,
  status,
  onStart,
}: SubjectCardProps) {
  const statusLabel = {
    not_started: "Belum Dimulai",
    in_progress: "Sedang Dikerjakan",
    finished: "Selesai",
  }[status];
  const StatusIcon = {
    not_started: Clock,
    in_progress: Play,
    finished: CheckCircle2,
  }[status];

  return (
    <Card className="w-full border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardContent className="flex flex-col gap-4 sm:p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <BookOpen className="mt-1 size-5 shrink-0 text-[#00B4D8]" aria-hidden="true" />
          <div className="min-w-0 space-y-1">
            <h2 className="truncate text-base font-semibold text-[#023E8A]">
              {subject.name} <span className="text-sm font-normal text-slate-500">({subject.code})</span>
            </h2>
            <p className="truncate text-sm text-slate-600">{tryout.title}</p>
            <Badge className="gap-1">
              <StatusIcon aria-hidden="true" />
              {statusLabel}
            </Badge>
            {status === "finished" && (
              <p className="text-sm font-medium text-[#023E8A]">
                Nilai: {formatScore(attempt?.score)}
              </p>
            )}
          </div>
        </div>
        <Button
          type="button"
          disabled={status === "finished"}
          onClick={() => onStart(tryout.id)}
          className={`h-11 w-full md:w-auto ${
            status === "not_started"
              ? "bg-[#00B4D8] text-white hover:bg-[#00B4D8]/90"
              : "bg-[#023E8A] text-white hover:bg-[#023E8A]/90"
          }`}
        >
          <Play aria-hidden="true" />
          {status === "in_progress" ? "Lanjutkan" : "Mulai"}
        </Button>
      </CardContent>
    </Card>
  );
}
