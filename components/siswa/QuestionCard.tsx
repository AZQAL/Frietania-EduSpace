"use client";

import { LoaderCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Question, QuestionOption } from "@/lib/types";

type QuestionCardProps = {
  question: Pick<Question, "question_text" | "options">;
  selectedAnswer: string | null;
  onSelect: (answer: string) => void;
  disabled?: boolean;
  saving?: boolean;
};

export function QuestionCard({
  question,
  selectedAnswer,
  onSelect,
  disabled = false,
  saving = false,
}: QuestionCardProps) {
  const options: QuestionOption[] = Array.isArray(question.options)
    ? question.options
    : Object.entries(question.options).map(([key, text]) => ({ key, text }));

  return (
    <Card className="w-full border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardContent className="space-y-5 p-4 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <p className="whitespace-pre-wrap wrap-break-word text-base leading-relaxed text-[#0F172A] sm:text-lg">
            {question.question_text}
          </p>
          {saving && (
            <LoaderCircle
              className="size-5 shrink-0 animate-spin text-[#00B4D8]"
              aria-label="Menyimpan jawaban"
            />
          )}
        </div>
        <div className="space-y-3" role="radiogroup" aria-label="Pilihan jawaban">
          {options.map(({ key, text }) => {
            const selected = selectedAnswer === key;
            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                onClick={() => onSelect(key)}
                className={`flex min-h-11 w-full items-start gap-3 rounded-lg border p-3 text-left text-sm transition-colors sm:text-base ${
                  selected
                    ? "border-[#023E8A] bg-[#F0F9FF] text-[#023E8A]"
                    : "border-slate-200 bg-white text-[#0F172A] hover:border-[#00B4D8]"
                } disabled:cursor-not-allowed disabled:opacity-60`}
              >
                <span className="font-semibold">{key}.</span>
                <span className="whitespace-pre-wrap wrap-break-word">{text}</span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
