"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { removeQuestionAction, reorderQuestionsAction } from "@/app/guru/tryout/actions";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Question } from "@/lib/types";

type AssignedQuestion = Question & { order_no: number };
type Props = { tryoutId: string; questions: AssignedQuestion[] };
const preview = (text: string) => text.length > 120 ? `${text.slice(0, 117)}...` : text;

export function TryoutQuestionList({ tryoutId, questions }: Props) {
  const router = useRouter();
  const [removing, setRemoving] = useState<Question | null>(null);
  const [pending, setPending] = useState(false);
  async function move(index: number, offset: number) {
    const ids = questions.map(({ id }) => id);
    const next = index + offset;
    if (next < 0 || next >= ids.length || pending) return;
    [ids[index], ids[next]] = [ids[next], ids[index]];
    setPending(true);
    try {
      const result = await reorderQuestionsAction(tryoutId, ids);
      if (!result.success) throw new Error(result.error);
      toast.success("Urutan soal diperbarui");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengurutkan soal.");
    } finally { setPending(false); }
  }
  async function confirmRemove() {
    if (!removing) return;
    setPending(true);
    try {
      const result = await removeQuestionAction(tryoutId, removing.id);
      if (!result.success) throw new Error(result.error);
      toast.success("Soal dihapus dari Try Out");
      setRemoving(null);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus soal.");
    } finally { setPending(false); }
  }
  return (
    <>
      {questions.length === 0 ? <p className="rounded-xl border bg-white p-5 text-sm text-slate-500">Belum ada soal di Try Out ini.</p> : (
        <ol className="space-y-3">{questions.map((question, index) => (
          <li key={question.id} className="flex min-w-0 items-start gap-3 rounded-xl border bg-white p-4">
            <span className="pt-2 text-sm font-semibold text-primary">{question.order_no}.</span>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-sm">{preview(question.question_text)}</p>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary">{question.question_type.replace("_", " ")}</Badge>
                {question.difficulty_label && <Badge variant="outline">{question.difficulty_label}</Badge>}
                {question.passage_group && <Badge variant="outline" className="text-xs">{question.passage_group}</Badge>}
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
              <Button size="sm" variant="outline" disabled={pending || index === 0}
                aria-label={`Pindahkan soal ${index + 1} ke atas`} onClick={() => move(index, -1)}>Naik</Button>
              <Button size="sm" variant="outline" disabled={pending || index === questions.length - 1}
                aria-label={`Pindahkan soal ${index + 1} ke bawah`} onClick={() => move(index, 1)}>Turun</Button>
              <Button size="sm" variant="destructive" disabled={pending} onClick={() => setRemoving(question)}>Hapus</Button>
            </div>
          </li>
        ))}</ol>
      )}
      <AlertDialog open={Boolean(removing)} onOpenChange={(open) => { if (!open && !pending) setRemoving(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Hapus soal dari Try Out?</AlertDialogTitle>
            <AlertDialogDescription>Soal tetap tersimpan di bank soal.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Batal</AlertDialogCancel>
            <AlertDialogAction disabled={pending} onClick={confirmRemove}>{pending ? "Menghapus..." : "Hapus"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
