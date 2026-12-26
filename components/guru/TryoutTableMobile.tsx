"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { Subject, Tryout } from "@/lib/types";

type Props = { tryouts: Tryout[]; subjects: Subject[]; actions: (tryout: Tryout) => ReactNode };

export function TryoutTableMobile({ tryouts, subjects, actions }: Props) {
  const names = new Map(subjects.map(({ id, name }) => [id, name]));
  return (
    <div className="space-y-3 md:hidden">
      {tryouts.map((tryout) => (
        <article key={tryout.id} className="space-y-3 rounded-xl border bg-white p-4">
          <header className="flex items-start justify-between gap-2">
            <Link className="font-semibold text-primary hover:underline" href={`/guru/tryout/${tryout.id}`}>{tryout.title}</Link>
            {actions(tryout)}
          </header>
          <p className="text-sm text-slate-600">{names.get(tryout.subject_id) ?? "Mapel tidak ditemukan"}</p>
          <p className="text-sm text-slate-600">Kelas: {tryout.class || "Semua"}</p>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Badge variant="secondary" className="capitalize">{tryout.type}</Badge>
            <span>{tryout.duration_minutes} menit</span>
            <Badge variant={tryout.is_published ? "default" : "outline"}>{tryout.is_published ? "Published" : "Draft"}</Badge>
          </div>
        </article>
      ))}
    </div>
  );
}
