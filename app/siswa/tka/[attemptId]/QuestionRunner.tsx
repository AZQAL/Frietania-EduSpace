"use client";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { QuestionCard } from "@/components/siswa/QuestionCard";
import { QuestionProgress } from "@/components/siswa/QuestionProgress";
import type { AttemptAnswer, Question } from "@/lib/types";
import { ExamTimer } from "./ExamTimer";
import { QuestionControls } from "./QuestionControls";
import { saveAnswer } from "../../actions";
import { useAttemptCompletion } from "./use-attempt-completion";
type QuestionItem = { order_no: number; question: Pick<Question, "id" | "question_text" | "options"> };
type RunnerProps = {
  attemptId: string;
  title: string;
  questions: QuestionItem[];
  initialAnswers: Pick<AttemptAnswer, "question_id" | "selected_answer">[];
  initialRemainingSeconds: number | null;
};
export function QuestionRunner({ attemptId, title, questions, initialAnswers, initialRemainingSeconds }: RunnerProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    Object.fromEntries(initialAnswers.flatMap(({ question_id, selected_answer }) => {
      const option = Array.isArray(selected_answer) ? selected_answer[0] : null;
      return option ? [[question_id, option]] : [];
    })),
  );
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const saveInFlight = useRef<Promise<unknown> | null>(null);
  const { pending, complete } = useAttemptCompletion(attemptId, saveInFlight);
  const current = questions[index];
  const selectedAnswer = answers[current.question.id] ?? null;
  const answeredCount = questions.filter(({ question }) => Boolean(answers[question.id])).length;
  const selectAnswer = async (answer: string) => {
    const questionId = current.question.id;
    const previousAnswer = answers[questionId];
    setAnswers((previous) => ({ ...previous, [questionId]: answer }));
    setSaving(true);
    const request = saveAnswer({ attemptId, questionId, selectedAnswer: answer });
    saveInFlight.current = request;
    try {
      const result = await request;
      if ("error" in result) throw new Error(result.error.message);
    } catch (error) {
      console.error("Could not save student answer:", error);
      toast.error(error instanceof Error ? error.message : "Jawaban belum tersimpan.");
      setAnswers((previous) => {
        const next = { ...previous };
        if (previousAnswer === undefined) delete next[questionId];
        else next[questionId] = previousAnswer;
        return next;
      });
    } finally {
      if (saveInFlight.current === request) saveInFlight.current = null;
      setSaving(false);
    }
  };
  const timerSlot = initialRemainingSeconds === null ? null : (
    <ExamTimer initialSeconds={initialRemainingSeconds} onExpire={complete} />
  );
  return (
    <div className="space-y-5">
      <h2 className="text-lg font-semibold text-[#023E8A]">{title}</h2>
      <QuestionProgress current={index + 1} total={questions.length} answeredCount={answeredCount} timerSlot={timerSlot} />
      <QuestionCard question={current.question} selectedAnswer={selectedAnswer} onSelect={selectAnswer} disabled={saving || pending} saving={saving} />
      <QuestionControls
        index={index}
        total={questions.length}
        answeredCount={answeredCount}
        saving={saving}
        pending={pending}
        dialogOpen={dialogOpen}
        onOpenChange={setDialogOpen}
        onPrevious={() => setIndex(index - 1)}
        onNext={() => setIndex(index + 1)}
        onFinish={() => setDialogOpen(true)}
        onConfirm={complete}
      />
    </div>
  );
}
