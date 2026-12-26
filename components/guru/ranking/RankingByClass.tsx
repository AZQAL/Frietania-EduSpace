"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RankingBadge } from "@/components/guru/RankingBadge";
import type { ClassRankingRow } from "@/lib/queries/ranking";

type Props = { classes: string[]; studentClass: string; subjects: { id: string; name: string }[]; rows: ClassRankingRow[] };

export function RankingByClass({ classes, studentClass, subjects, rows }: Props) {
  return (
    <div className="space-y-4">
      <form method="get">
        <input type="hidden" name="tab" value="class" />
        <select name="class" defaultValue={studentClass} className="min-h-11 w-full rounded-lg border bg-white px-3 sm:max-w-xs" aria-label="Pilih kelas">
          {classes.map((item) => <option key={item} value={item}>Kelas {item}</option>)}
        </select>
        <button type="submit" className="mt-3 min-h-11 rounded-lg bg-[#023E8A] px-4 text-sm font-medium text-white">Terapkan</button>
      </form>
      <div className="overflow-x-auto rounded-lg border">
        <Table className="min-w-[700px]"><TableHeader className="bg-[#F8FAFC]"><TableRow>
          <TableHead>Peringkat</TableHead><TableHead>Nama Siswa</TableHead>
          {subjects.map((subject) => <TableHead key={subject.id}>{subject.name}</TableHead>)}
          <TableHead>Total</TableHead>
        </TableRow></TableHeader><TableBody>
          {rows.length ? rows.map((row, index) => <TableRow key={row.student_id}>
            <TableCell><RankingBadge rank={index + 1} /></TableCell><TableCell className="font-medium">{row.name}</TableCell>
            {subjects.map((subject) => <TableCell key={subject.id}>{(row.scores[subject.id] ?? 0).toFixed(2)}</TableCell>)}
            <TableCell><span className="rounded-md bg-[#E0F2FE] px-2 py-1 font-semibold text-[#023E8A]">{row.total.toFixed(2)}</span></TableCell>
          </TableRow>) : <TableRow><TableCell colSpan={subjects.length + 3} className="p-8 text-center text-slate-500">Belum ada ranking kelas</TableCell></TableRow>}
        </TableBody></Table>
      </div>
    </div>
  );
}
