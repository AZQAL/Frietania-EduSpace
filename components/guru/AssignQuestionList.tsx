"use client";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Question } from "@/lib/types";

type Props = {
  questions: Question[];
  selectedIds: string[];
  existingQuestionIds: string[];
  onToggle: (id: string) => void;
  loading?: boolean;
};

export function AssignQuestionList({ questions, selectedIds, existingQuestionIds, onToggle, loading = false }: Props) {
  if (loading) return (
    <div className="max-h-[50vh] space-y-2 overflow-y-auto" aria-label="Memuat soal">
      {[0, 1, 2].map((item) => <Skeleton key={item} className="h-20 w-full" />)}
    </div>
  );
  if (!questions.length) return <p className="py-5 text-center text-sm text-slate-500">Tidak ada soal yang cocok.</p>;
  const existing = new Set(existingQuestionIds);
  return (
    <div className="max-h-[50vh] space-y-2 overflow-y-auto">
      {questions.map((question) => {
        const isExisting = existing.has(question.id);
        return (
          <label key={question.id} className={`flex min-h-11 gap-3 rounded-lg border p-3 text-sm ${isExisting ? "cursor-not-allowed bg-slate-50 opacity-70" : "cursor-pointer"}`}>
            <input type="checkbox" className="mt-1 size-4" checked={isExisting || selectedIds.includes(question.id)}
              disabled={isExisting} onChange={() => onToggle(question.id)} />
            <span className="min-w-0 flex-1">
              <span className="block line-clamp-2 break-words">{question.question_text}</span>
              <span className="mt-2 flex flex-wrap gap-1">
                <Badge variant="secondary">{question.question_type.replaceAll("_", " ")}</Badge>
                {question.difficulty_label
                  ? <Badge variant="outline">{question.difficulty_label}</Badge>
                  : question.difficulty ? <Badge variant="outline">{question.difficulty}</Badge> : null}
                {isExisting && <Badge variant="outline" className="border-[#00B4D8] text-[#023E8A]">Sudah ditambahkan</Badge>}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
}
