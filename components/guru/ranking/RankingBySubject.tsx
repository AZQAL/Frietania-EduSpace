"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RankingBadge } from "@/components/guru/RankingBadge";
import type { SubjectRankingRow } from "@/lib/queries/ranking";

type Props = { subjects: { id: string; name: string }[]; rows: SubjectRankingRow[]; subjectId: string; classes: string[]; studentClass: string };

export function RankingBySubject({ subjects, rows, subjectId, classes, studentClass }: Props) {
  return (
    <div className="space-y-4">
      <form className="grid gap-3 sm:grid-cols-2" method="get">
        <input type="hidden" name="tab" value="subject" />
        <select name="subject" defaultValue={subjectId} className="min-h-11 rounded-lg border bg-white px-3" aria-label="Pilih mapel">
          {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
        </select>
        <button type="submit" className="min-h-11 rounded-lg bg-[#023E8A] px-4 text-sm font-medium text-white sm:col-span-2">Terapkan</button>
        <select name="class" defaultValue={studentClass} className="min-h-11 rounded-lg border bg-white px-3" aria-label="Pilih kelas">
          <option value="">Semua kelas</option>{classes.map((item) => <option key={item} value={item}>Kelas {item}</option>)}
        </select>
      </form>
      <div className="overflow-x-auto rounded-lg border">
        <Table className="min-w-[600px]"><TableHeader className="bg-[#F8FAFC]"><TableRow>
          <TableHead>Peringkat</TableHead><TableHead>Nama Siswa</TableHead><TableHead>Kelas</TableHead><TableHead>Nilai</TableHead>
        </TableRow></TableHeader><TableBody>
          {rows.length ? rows.map((row, index) => <TableRow key={row.student_id}>
            <TableCell><RankingBadge rank={index + 1} /></TableCell><TableCell className="font-medium">{row.name}</TableCell>
            <TableCell>{row.class}</TableCell><TableCell><span className="rounded-md bg-[#E0F2FE] px-2 py-1 font-semibold text-[#023E8A]">{row.score.toFixed(2)}</span></TableCell>
          </TableRow>) : <TableRow><TableCell colSpan={4} className="p-8 text-center text-slate-500">Belum ada ranking mapel</TableCell></TableRow>}
        </TableBody></Table>
      </div>
    </div>
  );
}
