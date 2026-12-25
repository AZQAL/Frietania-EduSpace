import { CalendarClock } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type RecentAttemptItem = {
  id: string;
  studentName: string;
  tryoutTitle: string;
  score: number;
  finishedAt: string;
};

type RecentAttemptsCardProps = {
  items: RecentAttemptItem[];
};

function formatFinishedAt(value: string) {
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(timestamp);
}

export function RecentAttemptsCard({ items }: RecentAttemptsCardProps) {
  return (
    <Card className="min-w-0 border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardHeader>
        <CardTitle className="text-[#0F172A]">Riwayat Nilai Terbaru</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500" role="status">
            Belum ada riwayat nilai
          </p>
        ) : (
          <ul className="space-y-3">
            {items.slice(0, 5).map((item) => (
              <li key={item.id} className="flex min-w-0 items-center gap-3 rounded-lg p-2 sm:p-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#00B4D8]/10 text-[#023E8A]">
                  <CalendarClock className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#0F172A]">{item.studentName}</p>
                  <p className="truncate text-xs text-slate-500">{item.tryoutTitle}</p>
                  <p className="mt-1 text-xs text-slate-500">{formatFinishedAt(item.finishedAt)}</p>
                </div>
                <p className="shrink-0 text-sm font-semibold tabular-nums text-[#023E8A]">
                  {item.score.toFixed(2)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
