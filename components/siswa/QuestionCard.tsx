"use client";

import { memo } from "react";
import type { Question, QuestionAnswerValue } from "@/lib/types";
import { QuestionMultipleChoice } from "./QuestionMultipleChoice";
import { QuestionPassage } from "./QuestionPassage";
import { QuestionSingleChoice } from "./QuestionSingleChoice";
import { QuestionTrueFalse } from "./QuestionTrueFalse";

type StudentQuestion = Pick<
  Question,
  "id" | "question_type" | "question_text" | "passage" | "passage_group" | "options"
>;

type QuestionCardProps = {
  question: StudentQuestion;
  value: QuestionAnswerValue;
  onChange: (value: QuestionAnswerValue) => void;
  disabled?: boolean;
};

function AnswerInput({ question, value, onChange, disabled }: QuestionCardProps) {
  switch (question.question_type) {
    case "single_choice":
      return <QuestionSingleChoice question={question} value={value} onChange={onChange} disabled={disabled} showQuestionText={false} />;
    case "multiple_choice":
      return <QuestionMultipleChoice question={question} value={value} onChange={onChange} disabled={disabled} showQuestionText={false} />;
    case "true_false":
    case "matching":
      return (
        <QuestionTrueFalse
          question={question}
          value={value}
          onChange={onChange}
          disabled={disabled}
          showQuestionText={false}
          questionType={question.question_type}
          instruction={question.question_type === "matching" ? question.question_text : undefined}
        />
      );
    case "essay":
      return (
        <textarea
          aria-label="Jawaban esai"
          rows={5}
          disabled={disabled}
          value={Array.isArray(value) ? value[0] ?? "" : ""}
          onChange={(event) => onChange([event.currentTarget.value])}
          className="min-h-32 w-full resize-y rounded-lg border border-slate-200 bg-white p-3 text-sm text-[#0F172A] outline-none focus-visible:border-[#023E8A] focus-visible:ring-2 focus-visible:ring-[#00B4D8]/30 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
        />
      );
  }
}

export const QuestionCard = memo(function QuestionCard({ question, value, onChange, disabled = false }: QuestionCardProps) {
  return (
    <QuestionPassage passage={question.passage} passageGroup={question.passage_group}>
      <div className="space-y-4">
        <p className="whitespace-pre-wrap wrap-break-word text-base leading-relaxed text-[#0F172A] sm:text-lg">
          {question.question_text}
        </p>
        <AnswerInput question={question} value={value} onChange={onChange} disabled={disabled} />
      </div>
    </QuestionPassage>
  );
});
