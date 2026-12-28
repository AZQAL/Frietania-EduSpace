"use client";

import { useState } from "react";
import { toast } from "sonner";
import { StudentDeleteDialog } from "@/components/guru/StudentDeleteDialog";
import { StudentFilters } from "@/components/guru/StudentFilters";
import { StudentFormDialog } from "@/components/guru/StudentFormDialog";
import { StudentTable } from "@/components/guru/StudentTable";
import { useStudentList } from "@/components/guru/useStudentList";
import { Button } from "@/components/ui/button";
import { StudentTokenDialog } from "@/components/guru/StudentTokenDialog";
import type { Student } from "@/lib/types";
import type { StudentInput } from "@/lib/validators";
import { generateStudentTokenAction } from "@/app/guru/kelas/actions";
import type {
  createStudentAction,
  deleteStudentAction,
  StudentMutationResult,
  updateStudentAction,
} from "@/app/guru/kelas/actions";
type StudentManagerProps = {
  students: Student[];
  total: number;
  page: number;
  pageSize: number;
  search: string;
  classFilter: string;
  classes: string[];
  createAction: typeof createStudentAction;
  updateAction: typeof updateStudentAction;
  deleteAction: typeof deleteStudentAction;
};
function mutationError(result: Exclude<StudentMutationResult, { ok: true }>) {
  return Object.assign(new Error(result.message), { code: result.code, flag: result.flag });
}
export function StudentManager(props: StudentManagerProps) {
  const { students, total, page, pageSize, search, classFilter, classes } = props;
  const { isPending, onSearchChange, onClassChange, onPageChange, onPageSizeChange } = useStudentList();
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [tokenDialog, setTokenDialog] = useState<{ name: string; token: string } | null>(null);
  async function submitStudent(input: StudentInput) {
    setIsSubmitting(true);
    try {
      const result = editingStudent
        ? await props.updateAction(editingStudent.id, input)
        : await props.createAction(input);
      if (!result.ok) throw mutationError(result);
      if (result.token) setTokenDialog({ name: editingStudent?.name ?? "Siswa", token: result.token });
      toast.success(editingStudent ? "Siswa berhasil diperbarui" : "Siswa berhasil ditambahkan");
    } finally { setIsSubmitting(false); }
  }
  async function confirmDelete() {
    if (!deletingStudent) return;
    setIsDeleting(true);
    try {
      const result = await props.deleteAction(deletingStudent.id);
      if (!result.ok) throw new Error(result.message);
      toast.success("Siswa berhasil dihapus");
      setDeletingStudent(null);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Gagal menghapus siswa"); }
    finally { setIsDeleting(false); }
  }
  async function generateToken(student: Student) {
    setIsSubmitting(true);
    try {
      const result = await generateStudentTokenAction(student.id);
      if (!result.ok) throw new Error(result.message);
      setTokenDialog({ name: student.name, token: result.token });
    } catch (error) { toast.error(error instanceof Error ? error.message : "Gagal membuat token."); }
    finally { setIsSubmitting(false); }
  }
  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-primary">Kelola Siswa</h1>
        <Button className="h-11 min-h-11 w-full sm:w-auto" onClick={() => { setEditingStudent(null); setFormOpen(true); }}>Tambah Siswa</Button>
      </header>
      <StudentFilters search={search} classFilter={classFilter} classes={classes}
        onSearchChange={onSearchChange} onClassChange={onClassChange} />
      <StudentTable students={students} total={total} page={page} pageSize={pageSize}
        isLoading={isPending} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange}
        onEdit={(student) => { setEditingStudent(student); setFormOpen(true); }}
        onDelete={setDeletingStudent} onToken={generateToken} />
      <StudentFormDialog open={formOpen} onOpenChange={(open) => {
        setFormOpen(open);
        if (!open) setEditingStudent(null);
      }} student={editingStudent} onSubmit={submitStudent} isSubmitting={isSubmitting} />
      <StudentDeleteDialog open={Boolean(deletingStudent)}
        onOpenChange={(open) => { if (!open) setDeletingStudent(null); }}
        student={deletingStudent} onConfirm={confirmDelete} isDeleting={isDeleting} />
      {tokenDialog && <StudentTokenDialog name={tokenDialog.name} token={tokenDialog.token} open
        onOpenChange={(open) => { if (!open) setTokenDialog(null); }} />}
    </section>
  );
}
