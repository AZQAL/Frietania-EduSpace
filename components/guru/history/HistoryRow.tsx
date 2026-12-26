import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { HistoryAttemptRow } from "@/lib/queries/history";
import { getKategoriTka } from "@/lib/utils";
import Link from "next/link";
import { Button } from "@/components/ui/button";

function formatDate(value: string | null) {
  if (!value) return "Belum Selesai";
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(timestamp);
}

export function HistoryRow({ row }: { row: HistoryAttemptRow }) {
  const finished = row.status === "completed";
  const kategori = getKategoriTka(finished ? row.score : null);
  return (
    <TableRow>
      <TableCell className="font-medium text-[#0F172A]">{row.student_name}</TableCell>
      <TableCell>{row.class}</TableCell>
      <TableCell>{row.tryout_title}</TableCell>
      <TableCell>{row.subject_name}</TableCell>
      <TableCell><Badge className={finished ? "bg-[#00B4D8]/15 text-[#023E8A]" : "bg-amber-100 text-amber-800"}>{finished ? "Selesai" : "Berlangsung"}</Badge></TableCell>
      <TableCell>{finished && row.score !== null ? row.score.toFixed(2) : "-"}</TableCell>
      <TableCell><Badge className={kategori.colorClass}>{kategori.label}</Badge></TableCell>
      <TableCell className="tabular-nums">{row.correct_count}/{row.total_count}</TableCell>
      <TableCell>{formatDate(row.started_at)}</TableCell>
      <TableCell>{formatDate(row.finished_at)}</TableCell>
      <TableCell><Button size="sm" variant="outline" render={<Link href={`/guru/riwayat/${row.id}`} />}>Lihat Detail</Button></TableCell>
    </TableRow>
  );
}
