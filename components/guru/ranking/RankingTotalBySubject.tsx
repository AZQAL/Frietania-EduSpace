"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RankingBadge } from "@/components/guru/RankingBadge";
import type { TotalSubjectRow } from "@/lib/queries/ranking";

type Props = { classes: string[]; studentClass: string; rows: TotalSubjectRow[] };

export function RankingTotalBySubject({ classes, studentClass, rows }: Props) {
  return (
    <div className="space-y-4">
      <form method="get">
        <input type="hidden" name="tab" value="total" />
        <select name="class" defaultValue={studentClass} className="min-h-11 w-full rounded-lg border bg-white px-3 sm:max-w-xs" aria-label="Pilih kelas">
          {classes.map((item) => <option key={item} value={item}>Kelas {item}</option>)}
        </select>
        <button type="submit" className="mt-3 min-h-11 rounded-lg bg-[#023E8A] px-4 text-sm font-medium text-white">Terapkan</button>
      </form>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {rows.map((subject) => (
          <Card key={subject.subject_id} className="border-0 bg-white shadow-sm ring-1 ring-slate-200">
            <CardHeader className="pb-2"><CardTitle className="text-base text-[#023E8A]">{subject.subject_name}</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {subject.top.length ? subject.top.map((row, index) => (
                <div key={row.student_id} className="flex min-h-11 items-center justify-between gap-2 rounded-lg bg-slate-50 px-2">
                  <RankingBadge rank={index + 1} /><span className="min-w-0 flex-1 truncate text-sm">{row.name}</span>
                  <strong className="text-sm text-[#023E8A]">{row.total.toFixed(2)}</strong>
                </div>
              )) : <p className="text-sm text-slate-500">Belum ada nilai</p>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
