"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import type { Student } from "@/lib/types";
import { formatDate } from "@/lib/utils";

type StudentRowProps = {
  student: Student;
  onEdit: (s: Student) => void;
  onDelete: (s: Student) => void;
};

export function StudentRow({ student, onEdit, onDelete }: StudentRowProps) {
  return (
    <TableRow>
      <TableCell>{student.name}</TableCell>
      <TableCell>{student.class}</TableCell>
      <TableCell>
        {formatDate(student.created_at, { hour: undefined, minute: undefined })}
      </TableCell>
      <TableCell>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-11 w-11"
            aria-label={`Edit siswa ${student.name}`}
            onClick={() => onEdit(student)}
          >
            <Pencil aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="h-11 w-11"
            aria-label={`Hapus siswa ${student.name}`}
            onClick={() => onDelete(student)}
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
