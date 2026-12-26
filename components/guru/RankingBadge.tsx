import { Badge } from "@/components/ui/badge";

export function RankingBadge({ rank }: { rank: number }) {
  const style = rank === 1
    ? "border-yellow-300 bg-yellow-100 text-yellow-800"
    : rank === 2
      ? "border-slate-300 bg-slate-100 text-slate-700"
      : rank === 3
        ? "border-orange-300 bg-orange-100 text-orange-800"
        : "border-sky-100 bg-[#E0F2FE] text-[#023E8A]";
  return <Badge className={`min-h-7 min-w-7 justify-center border ${style}`}>{rank}</Badge>;
}
