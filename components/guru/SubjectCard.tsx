"use client";

import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Subject } from "@/lib/types";

type Props = {
  subject: Subject;
  onEdit: (subject: Subject) => void;
  onDelete: (subject: Subject) => void;
};

export function SubjectCard({ subject, onEdit, onDelete }: Props) {
  return (
    <article className="rounded-xl border bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-[#023E8A]">{subject.name}</h3>
          <p className="mt-1 text-sm text-slate-600">Kode: {subject.code}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Aksi ${subject.name}`} />}>
            <MoreHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(subject)}><Pencil />Edit</DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => onDelete(subject)}><Trash2 />Hapus</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Badge className="mt-3" variant={subject.is_active ? "default" : "secondary"}>
        {subject.is_active ? "Aktif" : "Nonaktif"}
      </Badge>
    </article>
  );
}
