"use client";

import { useState } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Question } from "@/lib/types";

export type TryoutQuestionItem = Question & { order_no: number };
type Props = {
  items: TryoutQuestionItem[];
  onRemove: (questionId: string) => Promise<void>;
  loadingIds: string[];
};

const preview = (text: string) => text.length > 120 ? `${text.slice(0, 117)}...` : text;

export function TryoutQuestionList({ items, onRemove, loadingIds }: Props) {
  const [removing, setRemoving] = useState<TryoutQuestionItem | null>(null);
  if (!items.length) {
    return <p className="rounded-xl border bg-white p-5 text-sm text-slate-500">Belum ada soal di try out ini</p>;
  }
  async function confirmRemove() {
    if (!removing) return;
    await onRemove(removing.id);
    setRemoving(null);
  }
  return (
    <>
      <ol className="space-y-3">
        {items.map((item) => {
          const pending = loadingIds.includes(item.id);
          return (
            <li key={item.id} className="flex min-w-0 items-start gap-3 rounded-xl border bg-white p-4">
              <span className="pt-1 text-sm font-semibold text-[#023E8A]">{item.order_no}.</span>
              <div className="min-w-0 flex-1 space-y-2">
                <p className="line-clamp-2 text-sm wrap-break-word">{preview(item.question_text)}</p>
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="secondary">{item.question_type.replaceAll("_", " ")}</Badge>
                  {item.difficulty_label
                    ? <Badge variant="outline">{item.difficulty_label}</Badge>
                    : item.difficulty ? <Badge variant="outline">{item.difficulty}</Badge> : null}
                </div>
              </div>
              <Button type="button" size="sm" variant="destructive" disabled={pending}
                onClick={() => setRemoving(item)}>{pending ? "Menghapus..." : "Hapus"}</Button>
            </li>
          );
        })}
      </ol>
      <AlertDialog open={Boolean(removing)} onOpenChange={(open) => { if (!open) setRemoving(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus soal dari Try Out?</AlertDialogTitle>
            <AlertDialogDescription>
              {removing ? `Soal "${preview(removing.question_text)}" tetap tersimpan di bank soal.` : "Soal tetap tersimpan di bank soal."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => { void confirmRemove(); }}>Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
