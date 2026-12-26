import { Medal, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { RankingStudentRow } from "@/lib/queries/ranking";

function formatFinishedAt(value: string | null) {
  if (!value) return "Belum tercatat";
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(timestamp);
}

export function RankingRow({ row, rank }: { row: RankingStudentRow; rank: number }) {
  const RankIcon = rank === 1 ? Trophy : Medal;
  const rankStyle = rank === 1
    ? "border-[#00B4D8]/40 bg-[#00B4D8]/15 text-[#023E8A]"
    : "border-[#023E8A]/20 bg-[#023E8A]/10 text-[#023E8A]";
  return (
    <TableRow>
      <TableCell><Badge className={rank <= 3 ? rankStyle : "bg-slate-100 text-slate-700"}><RankIcon aria-hidden="true" />{rank}</Badge></TableCell>
      <TableCell className="font-medium text-[#0F172A]">{row.name}</TableCell>
      <TableCell>{row.class}</TableCell>
      <TableCell>{row.tryout_title}</TableCell>
      <TableCell>{row.subject_name}</TableCell>
      <TableCell><Badge aria-label={`Skor ${row.score.toFixed(2)} dari 100`} className="bg-[#023E8A]/10 text-[#023E8A]">{row.score.toFixed(2)}</Badge></TableCell>
      <TableCell className="tabular-nums">{row.correct_count}/{row.total_count}</TableCell>
      <TableCell className="tabular-nums">{row.attempt_count}</TableCell>
      <TableCell>{formatFinishedAt(row.finished_at)}</TableCell>
    </TableRow>
  );
}
