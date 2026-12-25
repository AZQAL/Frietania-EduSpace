"use client";

import { useState } from "react";
import { toast } from "sonner";
import { assignQuestionsAction } from "@/app/guru/tryout/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Question } from "@/lib/types";

type Props = {
  open: boolean; onOpenChange: (open: boolean) => void; tryoutId: string;
  bankQuestions: Question[]; assignedIds: string[];
};

export function AssignQuestionsDialog({ open, onOpenChange, tryoutId, bankQuestions, assignedIds }: Props) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const assigned = new Set(assignedIds);
  const filtered = bankQuestions.filter((question) => !assigned.has(question.id) &&
    question.question_text.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()) &&
    (type === "all" || question.question_type === type) &&
    (difficulty === "all" || question.difficulty === difficulty));
  function changeOpen(next: boolean) {
    if (pending) return;
    if (!next) { setSearch(""); setType("all"); setDifficulty("all"); setSelectedIds([]); }
    onOpenChange(next);
  }
  function toggle(id: string) {
    setSelectedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }
  async function submit() {
    if (!selectedIds.length || pending) return;
    setPending(true);
    try {
      const result = await assignQuestionsAction(tryoutId, selectedIds);
      if (!result.success) throw new Error(result.error);
      toast.success("Soal berhasil ditambahkan");
      setSelectedIds([]);
      setSearch("");
      setType("all");
      setDifficulty("all");
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menambahkan soal.");
    } finally { setPending(false); }
  }
  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Assign Soal</DialogTitle>
          <DialogDescription>Pilih soal dari bank soal mapel ini.</DialogDescription></DialogHeader>
        <Input aria-label="Cari soal" placeholder="Cari teks soal..." value={search} onChange={(event) => setSearch(event.target.value)} />
        <div className="grid grid-cols-2 gap-2">
          <Select value={type} onValueChange={(value) => setType(value ?? "all")}>
            <SelectTrigger aria-label="Filter tipe soal" className="w-full"><SelectValue /></SelectTrigger><SelectContent>
              <SelectItem value="all">Semua tipe</SelectItem><SelectItem value="single_choice">Pilihan tunggal</SelectItem>
              <SelectItem value="multiple_choice">Pilihan ganda</SelectItem><SelectItem value="true_false">Benar/Salah</SelectItem>
              <SelectItem value="matching">Matching</SelectItem><SelectItem value="essay">Esai</SelectItem>
            </SelectContent>
          </Select>
          <Select value={difficulty} onValueChange={(value) => setDifficulty(value ?? "all")}>
            <SelectTrigger aria-label="Filter kesulitan" className="w-full"><SelectValue /></SelectTrigger><SelectContent>
              <SelectItem value="all">Semua kesulitan</SelectItem><SelectItem value="easy">Mudah</SelectItem>
              <SelectItem value="medium">Sedang</SelectItem><SelectItem value="hard">Sulit</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <p className="text-sm text-slate-600">Terpilih: {selectedIds.length}</p>
        <div className="max-h-[40vh] space-y-2 overflow-y-auto">
          {filtered.map((question) => <label key={question.id} className="flex cursor-pointer gap-3 rounded-lg border p-3 text-sm">
            <input type="checkbox" checked={selectedIds.includes(question.id)} onChange={() => toggle(question.id)} />
            <span className="min-w-0 flex-1">{question.question_text}
              <span className="mt-2 flex flex-wrap gap-1"><Badge variant="secondary">{question.question_type.replace("_", " ")}</Badge>
                {question.difficulty_label && <Badge variant="outline">{question.difficulty_label}</Badge>}</span>
            </span>
          </label>)}
          {!filtered.length && <p className="py-5 text-center text-sm text-slate-500">Tidak ada soal yang cocok.</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" disabled={pending} onClick={() => changeOpen(false)}>Batal</Button>
          <Button disabled={pending || !selectedIds.length} onClick={submit}>{pending ? "Menyimpan..." : "Assign"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
