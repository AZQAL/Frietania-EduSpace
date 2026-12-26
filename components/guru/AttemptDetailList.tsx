"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getKategoriTka, formatScore } from "@/lib/utils";
import type { AttemptDetail } from "@/lib/queries/history-detail";
import type { AttemptAnswer, Question, QuestionAnswerValue } from "@/lib/types";

function formatAnswer(question: Question, value: QuestionAnswerValue) {
  if (value === null) return "Belum Dijawab";
  if (Array.isArray(value)) {
    if (!value.length) return "Belum Dijawab";
    if (question.question_type === "multiple_choice") return [...new Set(value)].sort().join(", ");
    return value[0] ?? "Belum Dijawab";
  }
  const entries = Object.entries(value).filter(([, answer]) => answer.trim());
  return entries.length ? entries.sort(([a], [b]) => a.localeCompare(b))
    .map(([key, answer]) => `${key}: ${answer}`).join(", ") : "Belum Dijawab";
}
function status(answer: AttemptAnswer | null) {
  if (!answer || answer.selected_answer === null) return { label: "Belum Dijawab", style: "bg-slate-100 text-slate-600" };
  if (answer.is_correct === true) return { label: "Benar", style: "bg-emerald-50 text-emerald-700" };
  if (answer.is_correct === false) return { label: "Salah", style: "bg-red-50 text-red-700" };
  return { label: "Belum Dinilai", style: "bg-slate-100 text-slate-600" };
}
export function AttemptDetailList({ detail }: { detail: AttemptDetail }) {
  const { attempt } = detail;
  const kategori = getKategoriTka(attempt.score);
  return (
    <div className="space-y-4">
      <Card className="border-0 bg-white shadow-sm ring-1 ring-slate-200"><CardContent className="grid gap-3 p-4 text-sm sm:grid-cols-2 sm:p-5">
        <p><span className="text-slate-500">Siswa:</span> <strong>{detail.studentName} ({detail.studentClass})</strong></p>
        <p><span className="text-slate-500">Tryout:</span> <strong>{detail.tryoutTitle}</strong></p>
        <p><span className="text-slate-500">Mapel:</span> <strong>{detail.subjectName}</strong></p>
        <p><span className="text-slate-500">Selesai:</span> {attempt.finished_at ? new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(attempt.finished_at)) : "-"}</p>
        <p className="text-2xl font-bold text-[#023E8A]">{formatScore(attempt.score)} <Badge className={kategori.colorClass}>{kategori.label}</Badge></p>
        <p className="self-center font-medium">Benar: {attempt.correct_count}/{attempt.total_count}</p>
      </CardContent></Card>
      {detail.items.map(({ question, answer, order_no }) => {
        const result = status(answer);
        return (
          <Card key={question.id} className="border-0 bg-white shadow-sm ring-1 ring-slate-200"><CardContent className="space-y-3 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3"><p className="font-medium">{order_no}. {question.question_text}</p><Badge className={result.style}>{result.label}</Badge></div>
            {question.passage && <p className="line-clamp-3 whitespace-pre-wrap text-sm text-slate-600">{question.passage}</p>}
            <p className="text-sm">Jawaban siswa: <strong>{formatAnswer(question, answer?.selected_answer ?? null)}</strong></p>
            <p className="text-sm">Jawaban benar: <strong>{formatAnswer(question, question.correct_answer)}</strong></p>
            {question.explanation && <p className="whitespace-pre-wrap border-t pt-3 text-sm text-slate-600">Pembahasan: {question.explanation}</p>}
          </CardContent></Card>
        );
      })}
    </div>
  );
}
