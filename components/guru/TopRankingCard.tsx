import { Medal, Trophy } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type RankingItem = {
  rank: number;
  studentName: string;
  className: string;
  score: number;
};

type TopRankingCardProps = {
  items: RankingItem[];
};

export function TopRankingCard({ items }: TopRankingCardProps) {
  return (
    <Card className="min-w-0 border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardHeader>
        <CardTitle className="text-[#0F172A]">Top 5 Ranking</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-500" role="status">
            Belum ada ranking
          </p>
        ) : (
          <ol className="space-y-3">
            {items.map((item) => {
              const RankIcon = item.rank === 1 ? Trophy : Medal;
              return (
                <li key={`${item.rank}-${item.studentName}`} className="flex min-w-0 items-center gap-3 rounded-lg p-2 sm:p-3">
                  <span className="flex size-10 shrink-0 items-center justify-center gap-0.5 rounded-full bg-[#00B4D8]/10 text-[#023E8A]">
                    <RankIcon className="size-4" aria-hidden="true" />
                    <span className="text-xs font-semibold">{item.rank}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#0F172A]">{item.studentName}</p>
                    <p className="truncate text-xs text-slate-500">{item.className}</p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold tabular-nums text-[#023E8A]">
                    {item.score.toFixed(2)}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
