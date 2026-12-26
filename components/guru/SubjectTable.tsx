"use client";

import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { SubjectCard } from "@/components/guru/SubjectCard";
import type { Subject } from "@/lib/types";

type Props = {
  subjects: Subject[];
  onEdit: (subject: Subject) => void;
  onDelete: (subject: Subject) => void;
};

function Actions({ subject, onEdit, onDelete }: { subject: Subject; onEdit: Props["onEdit"]; onDelete: Props["onDelete"] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="icon-sm" aria-label={`Aksi ${subject.name}`} />}>
        <MoreHorizontal />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => onEdit(subject)}><Pencil />Edit</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={() => onDelete(subject)}><Trash2 />Hapus</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SubjectTable({ subjects, onEdit, onDelete }: Props) {
  if (subjects.length === 0) {
    return <p className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Belum ada mapel</p>;
  }
  return (
    <>
      <div className="space-y-3 md:hidden">
        {subjects.map((subject) => <SubjectCard key={subject.id} subject={subject} onEdit={onEdit} onDelete={onDelete} />)}
      </div>
      <div className="hidden overflow-hidden rounded-xl border bg-white md:block">
        <Table>
          <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Code</TableHead><TableHead>Status</TableHead><TableHead>Aksi</TableHead></TableRow></TableHeader>
          <TableBody>{subjects.map((subject) => <TableRow key={subject.id}>
            <TableCell className="font-medium text-[#023E8A]">{subject.name}</TableCell>
            <TableCell className="uppercase">{subject.code}</TableCell>
            <TableCell><Badge variant={subject.is_active ? "default" : "secondary"}>{subject.is_active ? "Aktif" : "Nonaktif"}</Badge></TableCell>
            <TableCell><Actions subject={subject} onEdit={onEdit} onDelete={onDelete} /></TableCell>
          </TableRow>)}</TableBody>
        </Table>
      </div>
    </>
  );
}
