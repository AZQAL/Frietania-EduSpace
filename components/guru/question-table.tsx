"use client";

import { useState } from "react";
import { toast } from "sonner";
import { deleteQuestionAction } from "@/app/guru/bank-soal/actions";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QuestionFormDialog } from "@/components/guru/question-form-dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import type { Question, Subject } from "@/lib/types";

type Props = { questions: Question[]; subjects: Subject[] };
const preview = (text: string) => text.length > 100 ? `${text.slice(0, 97)}...` : text;

export function QuestionTable({ questions, subjects }: Props) {
  const subjectNames = new Map(subjects.map(({ id, name }) => [id, name]));
  const [removing, setRemoving] = useState<Question | null>(null);
  const [editing, setEditing] = useState<Question | null>(null);
  const [pending, setPending] = useState(false);
  async function confirmDelete() {
    if (!removing) return;
    setPending(true);
    try {
      const result = await deleteQuestionAction(removing.id);
      if (!result.success) throw new Error(result.error);
      toast.success("Soal berhasil dihapus");
      setRemoving(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus soal.");
    } finally { setPending(false); }
  }
  const subjectName = (question: Question) => subjectNames.get(question.subject_id) ?? "Mapel tidak ditemukan";
  const actions = (question: Question) => <div className="flex gap-2">
    <Button size="sm" variant="outline" onClick={() => setEditing(question)}>Edit</Button>
    <Button size="sm" variant="destructive" disabled={pending} onClick={() => setRemoving(question)}>Hapus</Button>
  </div>;
  const badges = (question: Question) => <div className="flex flex-wrap gap-1.5">
    <Badge variant="secondary">{question.question_type.replaceAll("_", " ")}</Badge>
    {question.difficulty_label ? <Badge variant="outline">{question.difficulty_label}</Badge> : <span>—</span>}
    {question.passage_group && <Badge variant="outline">{question.passage_group}</Badge>}
  </div>;

  return <>
    {questions.length === 0 ? <p className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Belum ada soal.</p> : <>
      <div className="space-y-3 md:hidden">{questions.map((question, index) => <article key={question.id} className="space-y-3 rounded-xl border bg-white p-4">
        <div className="flex items-start justify-between gap-2"><span className="font-semibold text-primary">{index + 1}.</span>{actions(question)}</div>
        <p className="text-sm">{preview(question.question_text)}</p><p className="text-sm text-slate-600">{subjectName(question)}</p>{badges(question)}
      </article>)}</div>
      <div className="hidden overflow-hidden rounded-xl border bg-white md:block">
        <Table><TableHeader><TableRow><TableHead>No</TableHead><TableHead>Cuplikan soal</TableHead><TableHead>Mapel</TableHead><TableHead>Tipe</TableHead><TableHead>Kesulitan</TableHead><TableHead>Passage</TableHead><TableHead>Aksi</TableHead></TableRow></TableHeader>
          <TableBody>{questions.map((question, index) => <TableRow key={question.id}>
            <TableCell>{index + 1}</TableCell><TableCell className="max-w-md whitespace-normal">{preview(question.question_text)}</TableCell>
            <TableCell>{subjectName(question)}</TableCell><TableCell><Badge variant="secondary">{question.question_type.replaceAll("_", " ")}</Badge></TableCell>
            <TableCell>{question.difficulty_label ? <Badge variant="outline">{question.difficulty_label}</Badge> : "—"}</TableCell>
            <TableCell>{question.passage_group ? <Badge variant="outline">{question.passage_group}</Badge> : "—"}</TableCell><TableCell>{actions(question)}</TableCell>
          </TableRow>)}</TableBody>
        </Table>
      </div>
    </>}
    <AlertDialog open={Boolean(removing)} onOpenChange={(open) => { if (!open && !pending) setRemoving(null); }}>
      <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Hapus soal?</AlertDialogTitle>
        <AlertDialogDescription>Soal &quot;{removing ? preview(removing.question_text) : ""}&quot; akan dihapus permanen.</AlertDialogDescription>
      </AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={pending}>Batal</AlertDialogCancel>
        <AlertDialogAction disabled={pending} onClick={confirmDelete}>{pending ? "Menghapus..." : "Hapus"}</AlertDialogAction>
      </AlertDialogFooter></AlertDialogContent>
    </AlertDialog>
    <QuestionFormDialog open={Boolean(editing)} onOpenChange={(open) => { if (!open) setEditing(null); }}
      subjects={subjects} initial={editing ?? undefined} />
  </>;
}
