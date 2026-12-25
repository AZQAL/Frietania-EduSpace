"use client";

import { Card, CardContent } from "@/components/ui/card";
import type { Question, QuestionAnswerValue, QuestionOption } from "@/lib/types";

type QuestionMultipleChoiceProps = {
  question: Pick<Question, "question_text" | "options">;
  value: QuestionAnswerValue;
  onChange: (value: QuestionAnswerValue) => void;
  disabled?: boolean;
  showQuestionText?: boolean;
};

export function QuestionMultipleChoice({
  question,
  value,
  onChange,
  disabled = false,
  showQuestionText = true,
}: QuestionMultipleChoiceProps) {
  const options: QuestionOption[] = Array.isArray(question.options)
    ? question.options
    : Object.entries(question.options).map(([key, text]) => ({ key, text: String(text) }));
  const selectedKeys = Array.isArray(value)
    ? value
    : value
      ? Object.entries(value)
          .filter(([, selected]) => typeof selected === "string" && Boolean(selected))
          .map(([key]) => key)
      : [];

  function toggleOption(key: string) {
    const selected = new Set(selectedKeys);
    if (selected.has(key)) selected.delete(key);
    else selected.add(key);
    onChange(options.filter((option) => selected.has(option.key)).map((option) => option.key));
  }

  return (
    <Card className="w-full border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardContent className="space-y-5 p-4 sm:p-6">
        {showQuestionText && (
          <p className="whitespace-pre-wrap wrap-break-word text-base leading-relaxed text-[#0F172A] sm:text-lg">
            {question.question_text}
          </p>
        )}
        <div className="space-y-3" role="group" aria-label="Pilihan jawaban">
          {options.map(({ key, text }) => {
            const checked = selectedKeys.includes(key);
            return (
              <label
                key={key}
                className={`flex min-h-11 w-full items-start gap-3 rounded-lg border p-3 text-left text-sm transition-colors sm:text-base ${
                  checked
                    ? "border-[#023E8A] bg-[#F0F9FF] text-[#023E8A]"
                    : "border-slate-200 bg-white text-[#0F172A] hover:border-[#00B4D8]"
                } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => toggleOption(key)}
                  className="mt-0.5 size-5 shrink-0 accent-[#023E8A]"
                />
                <span className="font-semibold">{key}.</span>
                <span className="whitespace-pre-wrap wrap-break-word">{text}</span>
              </label>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
