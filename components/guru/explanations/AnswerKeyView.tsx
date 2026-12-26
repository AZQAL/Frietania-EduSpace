import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Question } from "@/lib/types";
import type { QuestionExplanationRow } from "@/lib/queries/explanations";

type OptionEntry = { key: string; text: string };
function optionEntries(options: Question["options"]): OptionEntry[] {
  return Array.isArray(options)
    ? options.map(({ key, text }) => ({ key, text }))
    : Object.entries(options).map(([key, text]) => ({ key, text }));
}

function answerText(answer: Question["correct_answer"]) {
  if (Array.isArray(answer)) return answer.join(", ");
  if ("rubric" in answer && typeof answer.rubric === "string") return answer.rubric;
  return JSON.stringify(answer);
}

export function AnswerKeyView({ question }: { question: QuestionExplanationRow }) {
  const options = optionEntries(question.options);
  const correct = Array.isArray(question.correct_answer) ? new Set(question.correct_answer) : new Set<string>();
  const statementAnswers = Array.isArray(question.correct_answer) ? {} : question.correct_answer;
  const statements = options.length ? options : Object.keys(statementAnswers).map((key) => ({ key, text: `Pernyataan ${key}` }));
  return (
    <section aria-label="Soal dan kunci jawaban" className="space-y-3">
      <h3 className="font-semibold text-[#0F172A]">Soal & Kunci Jawaban</h3>
      <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{question.question_text}</p>
      {question.question_type === "essay" ? (
        <div className="rounded-lg border border-[#00B4D8]/30 bg-[#00B4D8]/5 p-3 text-sm">
          <Badge className="mb-2 bg-[#023E8A]/10 text-[#023E8A]">Uraian</Badge>
          <p className="whitespace-pre-wrap break-words">{answerText(question.correct_answer)}</p>
        </div>
      ) : question.question_type === "true_false" || question.question_type === "matching" ? (
        <div className="space-y-2">{statements.map(({ key, text }) => {
          const value = statementAnswers[key];
          return (
            <div key={key} className="flex min-w-0 flex-wrap items-start justify-between gap-3 rounded-lg border border-[#00B4D8]/30 bg-[#00B4D8]/5 p-3">
              <p className="min-w-0 flex-1 text-sm text-[#0F172A]"><strong>{key}.</strong> {text}</p>
              <Badge className="shrink-0 bg-[#023E8A] text-white">{value ?? "Kunci belum tersedia"}</Badge>
            </div>
          );
        })}</div>
      ) : (
        <div className="space-y-2">{options.map(({ key, text }) => {
          const isCorrect = correct.has(key);
          return (
            <div key={key} className={`flex min-w-0 items-start gap-3 rounded-lg border p-3 ${isCorrect ? "border-[#00B4D8] bg-[#00B4D8]/10" : "border-slate-200 bg-white"}`}>
              <span className="font-semibold text-[#023E8A]">{key}.</span>
              <p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-sm text-[#0F172A]">{text}</p>
              {isCorrect ? <Badge className="shrink-0 bg-[#023E8A] text-white"><Check aria-hidden="true" />Kunci</Badge> : null}
            </div>
          );
        })}</div>
      )}
    </section>
  );
}
