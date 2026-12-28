"use client";

import { KeyRound, Pencil, Trash2, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StudentPagination } from "@/components/guru/StudentPagination";
import { StudentRow } from "@/components/guru/StudentRow";
import type { Student } from "@/lib/types";

type StudentTableProps = {
  students: Student[];
  total: number;
  page: number;
  pageSize: number;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
  onToken: (student: Student) => void;
};
function StudentTableHeaderRow() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead>Nama</TableHead><TableHead>Kelas</TableHead><TableHead>Dibuat</TableHead><TableHead className="text-right">Aksi</TableHead><TableHead>Token</TableHead>
      </TableRow>
    </TableHeader>
  );
}
export function StudentTable({
  students, total, page, pageSize, isLoading = false,
  onPageChange, onPageSizeChange, onEdit, onDelete, onToken,
}: StudentTableProps) {
  return (
    <div className="space-y-4">
      {isLoading ? (
        <>
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <StudentTableHeaderRow />
              <TableBody>
                {Array.from({ length: 5 }, (_, i) => <TableRow key={i}><TableCell colSpan={5}><Skeleton className="h-5 w-full" /></TableCell></TableRow>)}
              </TableBody>
            </Table>
          </div>
          <div className="grid gap-3 md:hidden">
            {Array.from({ length: 3 }, (_, i) => <Card key={i} className="flex-row items-center justify-between p-4"><Skeleton className="h-5 w-1/3" /><Skeleton className="h-11 w-24" /></Card>)}
          </div>
        </>
      ) : students.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed p-8 text-center text-muted-foreground" role="status">
          <UsersRound aria-hidden="true" className="size-8" />
          <p>Belum ada siswa</p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <StudentTableHeaderRow />
              <TableBody>{students.map((student) => <StudentRow key={student.id} student={student} onEdit={onEdit} onDelete={onDelete} onToken={onToken} />)}</TableBody>
            </Table>
          </div>
          <div className="grid gap-3 md:hidden">
            {students.map((student) => (
              <Card key={student.id} className="flex-row items-center justify-between gap-3 p-4">
                <div className="min-w-0"><p className="truncate font-medium">{student.name}</p><p className="text-sm text-muted-foreground">{student.class}</p></div>
                <div className="flex shrink-0 gap-2">
                  <Button type="button" variant="outline" size="icon" className="h-11 w-11" aria-label={`Token siswa ${student.name}`} onClick={() => onToken(student)}><KeyRound aria-hidden="true" /></Button>
                  <Button type="button" variant="ghost" size="icon" className="h-11 w-11" aria-label={`Edit siswa ${student.name}`} onClick={() => onEdit(student)}><Pencil aria-hidden="true" /></Button>
                  <Button type="button" variant="destructive" size="icon" className="h-11 w-11" aria-label={`Hapus siswa ${student.name}`} onClick={() => onDelete(student)}><Trash2 aria-hidden="true" /></Button>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
      <StudentPagination page={page} pageSize={pageSize} total={total} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />
    </div>
  );
}
