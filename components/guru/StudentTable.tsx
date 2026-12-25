"use client";

import { Pencil, Trash2, UsersRound } from "lucide-react";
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
import { StudentClassSelect } from "@/components/guru/StudentClassSelect";
import { StudentPagination } from "@/components/guru/StudentPagination";
import { StudentRow } from "@/components/guru/StudentRow";
import { StudentSearchInput } from "@/components/guru/StudentSearchInput";
import type { Student } from "@/lib/types";

type StudentTableProps = {
  students: Student[];
  total: number;
  page: number;
  pageSize: number;
  search: string;
  classFilter: string;
  classes: string[];
  isLoading?: boolean;
  onSearchChange: (value: string) => void;
  onClassChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
};
function StudentTableHeaderRow() {
  return (
    <TableHeader>
      <TableRow>
        <TableHead>Nama</TableHead><TableHead>Kelas</TableHead><TableHead>Dibuat</TableHead><TableHead className="text-right">Aksi</TableHead>
      </TableRow>
    </TableHeader>
  );
}
export function StudentTable({
  students, total, page, pageSize, search, classFilter, classes, isLoading = false,
  onSearchChange, onClassChange, onPageChange, onPageSizeChange, onEdit, onDelete,
}: StudentTableProps) {
  return (
    <div className="space-y-4">
      <div className="flex w-full flex-col gap-3 sm:flex-row">
        <StudentSearchInput value={search} onChange={onSearchChange} />
        <StudentClassSelect classes={classes} value={classFilter} onChange={onClassChange} />
      </div>
      {isLoading ? (
        <>
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <StudentTableHeaderRow />
              <TableBody>
                {Array.from({ length: 5 }, (_, i) => <TableRow key={i}><TableCell colSpan={4}><Skeleton className="h-5 w-full" /></TableCell></TableRow>)}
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
              <TableBody>{students.map((student) => <StudentRow key={student.id} student={student} onEdit={onEdit} onDelete={onDelete} />)}</TableBody>
            </Table>
          </div>
          <div className="grid gap-3 md:hidden">
            {students.map((student) => (
              <Card key={student.id} className="flex-row items-center justify-between gap-3 p-4">
                <div className="min-w-0"><p className="truncate font-medium">{student.name}</p><p className="text-sm text-muted-foreground">{student.class}</p></div>
                <div className="flex shrink-0 gap-2">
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
