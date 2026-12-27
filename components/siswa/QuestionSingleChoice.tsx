"use client";

import { memo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import type { Question, QuestionAnswerValue, QuestionOption } from "@/lib/types";

type QuestionSingleChoiceProps = {
  question: Pick<Question, "id" | "question_text" | "options">;
  value: QuestionAnswerValue;
  onChange: (value: QuestionAnswerValue) => void;
  disabled?: boolean;
  showQuestionText?: boolean;
};

export const QuestionSingleChoice = memo(function QuestionSingleChoice({
  question,
  value,
  onChange,
  disabled = false,
  showQuestionText = true,
}: QuestionSingleChoiceProps) {
  const options: QuestionOption[] = Array.isArray(question.options)
    ? question.options
    : Object.entries(question.options).map(([key, text]) => ({ key, text: String(text) }));
  const selectedKey = Array.isArray(value) ? value[0] : null;

  return (
    <Card className="w-full border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardContent className="space-y-5 p-4 sm:p-6">
        {showQuestionText && (
          <p className="whitespace-pre-wrap wrap-break-word text-base leading-relaxed text-[#0F172A] sm:text-lg">
            {question.question_text}
          </p>
        )}
        <div className="space-y-3" role="radiogroup" aria-label="Pilihan jawaban">
          {options.map(({ key, text }) => (
            <label
              key={key}
              className={`flex min-h-11 w-full items-start gap-3 rounded-lg border p-3 text-left text-sm transition-colors sm:text-base ${
                selectedKey === key
                  ? "border-[#023E8A] bg-[#F0F9FF] text-[#023E8A]"
                  : "border-slate-200 bg-white text-[#0F172A] hover:border-[#00B4D8]"
              } ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
            >
              <input
                type="radio"
                name={question.id}
                value={key}
                checked={selectedKey === key}
                disabled={disabled}
                onChange={() => onChange([key])}
                className="sr-only"
              />
              <span className="font-semibold">{key}.</span>
              <span className="whitespace-pre-wrap wrap-break-word">{text}</span>
            </label>
          ))}
        </div>
      </CardContent>
    </Card>
  );
});
