"use client";

import { Badge } from "@/components/ui/badge";
import type { Question } from "@/lib/types";

type Props = { questions: Question[]; selectedIds: string[]; onToggle: (id: string) => void };

export function AssignQuestionList({ questions, selectedIds, onToggle }: Props) {
  if (!questions.length) return <p className="py-5 text-center text-sm text-slate-500">Tidak ada soal yang cocok.</p>;
  return (
    <div className="max-h-[40vh] space-y-2 overflow-y-auto">
      {questions.map((question) => (
        <label key={question.id} className="flex min-h-11 cursor-pointer gap-3 rounded-lg border p-3 text-sm">
          <input type="checkbox" className="mt-1 size-4" checked={selectedIds.includes(question.id)}
            onChange={() => onToggle(question.id)} />
          <span className="min-w-0 flex-1">
            <span className="block break-words">{question.question_text}</span>
            <span className="mt-2 flex flex-wrap gap-1">
              <Badge variant="secondary">{question.question_type.replaceAll("_", " ")}</Badge>
              {question.difficulty_label
                ? <Badge variant="outline">{question.difficulty_label}</Badge>
                : question.difficulty ? <Badge variant="outline">{question.difficulty}</Badge> : null}
            </span>
          </span>
        </label>
      ))}
    </div>
  );
}
