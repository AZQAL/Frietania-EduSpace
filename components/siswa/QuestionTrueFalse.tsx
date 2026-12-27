"use client";

import { memo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import type { Question, QuestionAnswerValue, QuestionOption } from "@/lib/types";

type QuestionTrueFalseProps = {
  question: Pick<Question, "question_text" | "options">;
  value: QuestionAnswerValue;
  onChange: (value: QuestionAnswerValue) => void;
  disabled?: boolean;
  instruction?: string;
  questionType: "true_false" | "matching";
  showQuestionText?: boolean;
};

export const QuestionTrueFalse = memo(function QuestionTrueFalse({
  question,
  value,
  onChange,
  disabled = false,
  instruction,
  questionType,
  showQuestionText = true,
}: QuestionTrueFalseProps) {
  const options: QuestionOption[] = Array.isArray(question.options)
    ? question.options
    : Object.entries(question.options).map(([key, text]) => ({ key, text: String(text) }));
  const current = value && !Array.isArray(value) ? value : {};
  const labels = questionType === "matching"
    ? instruction?.toLowerCase().includes("setuju")
      ? ["Setuju", "Tidak Setuju"]
      : ["Sesuai", "Tidak Sesuai"]
    : ["Benar", "Salah"];

  return (
    <Card className="w-full border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardContent className="space-y-5 p-4 sm:p-6">
        {showQuestionText && (
          <p className="whitespace-pre-wrap wrap-break-word text-base leading-relaxed text-[#0F172A] sm:text-lg">
            {question.question_text}
          </p>
        )}
        {instruction && instruction !== question.question_text && (
          <p className="text-sm text-slate-600">{instruction}</p>
        )}
        <div className="space-y-3">
          {options.map(({ key, text }) => (
            <section key={key} className="space-y-3 rounded-lg border border-slate-200 p-3">
              <p className="whitespace-pre-wrap wrap-break-word text-sm text-[#0F172A] sm:text-base">
                <span className="mr-2 font-semibold text-[#023E8A]">{key}.</span>
                {text}
              </p>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label={`Jawaban pernyataan ${key}`}>
                {labels.map((label) => {
                  const selected = current[key] === label;
                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={selected}
                      disabled={disabled}
                      onClick={() => onChange({ ...current, [key]: label })}
                      className={`min-h-11 rounded-lg border px-3 py-2 text-sm font-medium transition-colors sm:text-base ${
                        selected
                          ? "border-[#023E8A] bg-[#F0F9FF] text-[#023E8A]"
                          : "border-slate-200 bg-white text-[#0F172A] hover:border-[#00B4D8]"
                      } disabled:cursor-not-allowed disabled:opacity-60`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </CardContent>
    </Card>
  );
});
