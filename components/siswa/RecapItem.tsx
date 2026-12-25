import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { AttemptAnswer, Question, QuestionAnswerValue } from "@/lib/types";

type RecapItemProps = { question: Question; answer: AttemptAnswer | null };

function formatAnswer(question: Question, value: QuestionAnswerValue) {
  if (value === null) return "Belum Dijawab";
  if (question.question_type === "essay") {
    const text = (Array.isArray(value) ? value : Object.values(value))
      .filter((part) => part.trim()).join(", ");
    return text || "Belum Dijawab";
  }
  if (question.question_type === "single_choice" ||
    ((question.question_type === "true_false" || question.question_type === "matching") &&
      Array.isArray(value) && value.length === 1)) {
    return Array.isArray(value) && value[0]?.trim() ? value[0] : "Belum Dijawab";
  }
  if (question.question_type === "multiple_choice") {
    const keys = Array.isArray(value) ? [...new Set(value.filter((key) => key.trim()))].sort() : [];
    return keys.length ? keys.join(", ") : "Belum Dijawab";
  }
  if (Array.isArray(value)) return value.filter((key) => key.trim()).sort().join(", ") || "Belum Dijawab";
  return Object.entries(value)
    .filter(([, answer]) => answer.trim())
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, answer]) => `${key}: ${answer}`).join(", ") || "Belum Dijawab";
}

function hasAnswer(value: QuestionAnswerValue | null) {
  return Array.isArray(value)
    ? value.some((part) => part.trim())
    : value !== null && Object.values(value).some((part) => part.trim());
}

export function RecapItem({ question, answer }: RecapItemProps) {
  const unanswered = !answer || !hasAnswer(answer.selected_answer);
  const status = unanswered
    ? { label: "Belum Dijawab", style: "bg-slate-100 text-slate-600" }
    : answer.is_correct === true
      ? { label: "Benar", style: "bg-emerald-50 text-emerald-700" }
      : answer.is_correct === false
        ? { label: "Salah", style: "bg-red-50 text-red-700" }
        : { label: "Belum Dinilai", style: "bg-slate-100 text-slate-600" };

  return (
    <Card className="border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardContent className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-2">
            <p className="whitespace-pre-wrap break-words font-medium text-[#0F172A]">{question.question_text}</p>
            {question.passage?.trim() && (
              <p className="line-clamp-2 whitespace-pre-wrap text-xs text-slate-500">
                Bacaan: {question.passage}
              </p>
            )}
          </div>
          <Badge className={`w-fit shrink-0 ${status.style}`}>{status.label}</Badge>
        </div>
        <div className="space-y-1 text-sm">
          <p className="break-words text-slate-700">Jawaban Anda: {formatAnswer(question, answer?.selected_answer ?? null)}</p>
          <p className="break-words text-slate-700">Jawaban benar: {formatAnswer(question, question.correct_answer)}</p>
        </div>
        {question.explanation && (question.explanation.length > 160 ? (
          <details className="border-t border-slate-100 pt-2">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-[#023E8A]">
              Lihat penjelasan
            </summary>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{question.explanation}</p>
          </details>
        ) : (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
            Penjelasan: {question.explanation}
          </p>
        ))}
      </CardContent>
    </Card>
  );
}
