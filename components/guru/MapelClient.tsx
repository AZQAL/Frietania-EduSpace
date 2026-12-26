"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SubjectTable } from "@/components/guru/SubjectTable";
import { SubjectFormDialog } from "@/components/guru/SubjectFormDialog";
import { SubjectDeleteDialog } from "@/components/guru/SubjectDeleteDialog";
import type { Subject } from "@/lib/types";
import type { UpdateSubjectInput } from "@/lib/queries/subjects.schema";
import type { SubjectMutationResult } from "@/app/guru/mapel/actions";

type Props = {
  subjects: Subject[];
  createAction: (input: UpdateSubjectInput) => Promise<SubjectMutationResult>;
  updateAction: (id: string, input: UpdateSubjectInput) => Promise<SubjectMutationResult>;
  deleteAction: (id: string) => Promise<SubjectMutationResult>;
};

export function MapelClient({ subjects, createAction, updateAction, deleteAction }: Props) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(input: UpdateSubjectInput) {
    setLoading(true);
    try {
      const result = editing
        ? await updateAction(editing.id, input)
        : await createAction(input);
      if (!result.ok) throw new Error(result.message);
      setFormOpen(false); setEditing(null); router.refresh();
    } finally { setLoading(false); }
  }
  async function confirmDelete() {
    if (!deleting) return { success: false, code: "INVALID_ID" as const, message: "ID mapel tidak valid." };
    setLoading(true);
    try {
      const result = await deleteAction(deleting.id);
      if (!result.ok) return { success: false, code: result.code, message: result.message };
      setDeleting(null); router.refresh();
      return { success: true as const };
    } finally { setLoading(false); }
  }
  return (
    <section className="mx-auto w-full max-w-7xl space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-[#023E8A]">Master Mapel</h1>
        <Button className="h-11 min-h-11 w-full sm:w-auto" onClick={() => { setEditing(null); setFormOpen(true); }}>
          Tambah Mapel
        </Button>
      </header>
      <SubjectTable subjects={subjects}
        onEdit={(subject) => { setEditing(subject); setFormOpen(true); }}
        onDelete={setDeleting} />
      <SubjectFormDialog open={formOpen} onOpenChange={(open) => { setFormOpen(open); if (!open) setEditing(null); }}
        subject={editing} onSubmit={submit} loading={loading} />
      <SubjectDeleteDialog open={Boolean(deleting)}
        onOpenChange={(open) => { if (!open) setDeleting(null); }}
        subject={deleting} onConfirm={confirmDelete} loading={loading} />
    </section>
  );
}
