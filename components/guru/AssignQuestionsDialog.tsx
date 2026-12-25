"use client";

import { useState } from "react";
import { toast } from "sonner";
import { assignQuestionsAction } from "@/app/guru/tryout/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import type { Question } from "@/lib/types";

type Props = { tryoutId: string; questions: Question[] };

export function AssignQuestionsDialog({ tryoutId, questions }: Props) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  function toggle(id: string) {
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }
  async function submit() {
    if (!selected.length || pending) return;
    setPending(true);
    try {
      const result = await assignQuestionsAction(tryoutId, selected);
      if (!result.success) throw new Error(result.error);
      toast.success("Soal berhasil ditambahkan");
      setSelected([]);
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menambahkan soal.");
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <Button onClick={() => setOpen(true)}>Assign Soal</Button>
      <Dialog open={open} onOpenChange={(next) => { if (!pending) setOpen(next); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Assign Soal</DialogTitle>
            <DialogDescription>Pilih soal dari bank soal mapel ini.</DialogDescription>
          </DialogHeader>
          {questions.length ? <div className="max-h-[55vh] space-y-2 overflow-y-auto">
            {questions.map((question) => <label key={question.id} className="flex cursor-pointer gap-3 rounded-lg border p-3 text-sm">
              <input type="checkbox" checked={selected.includes(question.id)} onChange={() => toggle(question.id)} />
              <span className="line-clamp-3">{question.question_text}</span>
            </label>)}
          </div> : <p className="text-sm text-slate-500">Semua soal mapel ini sudah ditambahkan.</p>}
          <DialogFooter>
            <Button variant="outline" disabled={pending} onClick={() => setOpen(false)}>Batal</Button>
            <Button disabled={pending || !selected.length} onClick={submit}>
              {pending ? "Menyimpan..." : `Tambahkan (${selected.length})`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
