"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AssignQuestionFilters } from "@/components/guru/AssignQuestionFilters";
import { AssignQuestionList } from "@/components/guru/AssignQuestionList";
import type { Question } from "@/lib/types";

type TryoutRef = { id: string; subject_id: string };
type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tryout: TryoutRef;
  existingQuestionIds: string[];
  bankQuestions: Question[];
  onAssign: (questionIds: string[], orderNoMap: Record<string, number>) => Promise<void>;
};

export function AssignQuestionDialog({ open, onOpenChange, tryout, existingQuestionIds, bankQuestions, onAssign }: Props) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const filterValue = { search, type, difficulty };
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const available = bankQuestions.filter((question) => question.subject_id === tryout.subject_id);
  const filtered = available.filter((question) =>
    question.question_text.toLowerCase().includes(search.trim().toLowerCase()) &&
    (type === "all" || question.question_type === type) &&
    (difficulty === "all" || question.difficulty === difficulty));
  function toggle(id: string) {
    setSelectedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }
  async function submit() {
    if (!selectedIds.length || loading) return;
    setLoading(true);
    const orderNoMap = Object.fromEntries(selectedIds.map((id, index) => [id, existingQuestionIds.length + index + 1]));
    try {
      await onAssign(selectedIds, orderNoMap);
      toast.success("Soal berhasil ditambahkan");
      setSelectedIds([]); onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menambahkan soal.");
    } finally { setLoading(false); }
  }
  function reset(next: boolean) {
    if (!loading) {
      if (!next) { setSearch(""); setType("all"); setDifficulty("all"); setSelectedIds([]); }
      onOpenChange(next);
    }
  }
  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>Assign Soal</DialogTitle></DialogHeader>
        <AssignQuestionFilters key={`${filterValue.search}-${filterValue.type}-${filterValue.difficulty}`} value={filterValue}
          onChange={(next) => { setSearch(next.search); setType(next.type); setDifficulty(next.difficulty); }}
          onReset={() => { setSearch(""); setType("all"); setDifficulty("all"); }} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-600">{selectedIds.length} soal dipilih dari {filtered.length}</p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" disabled={!filtered.some(({ id }) => !existingQuestionIds.includes(id))}
              onClick={() => setSelectedIds(filtered.filter(({ id }) => !existingQuestionIds.includes(id)).map(({ id }) => id))}>Pilih Semua</Button>
            <Button type="button" variant="ghost" size="sm" disabled={!selectedIds.length}
              onClick={() => setSelectedIds([])}>Kosongkan</Button>
          </div>
        </div>
        <AssignQuestionList questions={filtered} selectedIds={selectedIds}
          existingQuestionIds={existingQuestionIds} onToggle={toggle} loading={loading} />
        <DialogFooter>
          <Button type="button" variant="outline" disabled={loading} onClick={() => reset(false)}>Batal</Button>
          <Button type="button" disabled={loading || !selectedIds.length} onClick={submit}>
            {loading ? "Menyimpan..." : "Assign"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
