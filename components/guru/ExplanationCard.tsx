import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { QuestionExplanationRow } from "@/lib/queries/explanations";
import { AnswerKeyView } from "./explanations/AnswerKeyView";
import { PassageBlock } from "./explanations/PassageBlock";

const questionTypes = {
  single_choice: "Pilihan Tunggal",
  multiple_choice: "Pilihan Majemuk",
  true_false: "Benar / Salah",
  matching: "Pernyataan",
  essay: "Uraian",
} as const;

export function ExplanationCard({ question, defaultOpen = false }: {
  question: QuestionExplanationRow;
  defaultOpen?: boolean;
}) {
  const difficulty = question.difficulty_label ?? question.difficulty?.toUpperCase() ?? "Belum ditentukan";
  return (
    <Card className="min-w-0 border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardHeader className="min-w-0 gap-3">
        <div className="flex flex-wrap gap-2">
          <Badge className="bg-[#023E8A] text-white">{question.subject_name}</Badge>
          <Badge variant="outline">{difficulty}</Badge>
          <Badge className="bg-[#00B4D8]/15 text-[#023E8A]">{questionTypes[question.question_type]}</Badge>
          {question.tryout_title ? <Badge variant="secondary">{question.tryout_title}</Badge> : null}
        </div>
        <h2 className="line-clamp-2 text-base font-semibold text-[#0F172A]">{question.question_text}</h2>
      </CardHeader>
      <CardContent className="min-w-0 space-y-4">
        {question.passage ? <PassageBlock passage={question.passage} group={question.passage_group} defaultOpen={defaultOpen} /> : null}
        <AnswerKeyView question={question} />
        <Separator />
        <section aria-labelledby={`explanation-${question.id}`} className="space-y-2">
          <h3 id={`explanation-${question.id}`} className="font-semibold text-[#0F172A]">Pembahasan</h3>
          {/* Render database text as React text, never as raw HTML. */}
          <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
            {question.explanation?.trim() || "Belum ada pembahasan"}
          </p>
        </section>
      </CardContent>
    </Card>
  );
}
