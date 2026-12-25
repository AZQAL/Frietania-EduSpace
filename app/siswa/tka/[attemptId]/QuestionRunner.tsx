"use client";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { QuestionCard } from "@/components/siswa/QuestionCard";
import { QuestionProgress } from "@/components/siswa/QuestionProgress";
import type { AttemptAnswer, Question } from "@/lib/types";
import { ExamTimer } from "./ExamTimer";
import { QuestionControls } from "./QuestionControls";
import { finishAttempt } from "./finish-action";
import { saveAnswer } from "./answer-action";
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
    Object.fromEntries(initialAnswers.flatMap((answer) =>
      answer.selected_answer ? [[answer.question_id, answer.selected_answer]] : [],
    )),
  );
  const [saving, setSaving] = useState(false);
  const [pending, setPending] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const finishing = useRef(false);
  const saveInFlight = useRef<Promise<void> | null>(null);
  const complete = useCallback(async () => {
    if (finishing.current) return;
    if (saveInFlight.current) {
      try {
        await saveInFlight.current;
      } catch {
        // The save handler reports the error; timer expiry must still submit.
      }
    }
    if (finishing.current) return;
    finishing.current = true;
    setPending(true);
    try {
      await finishAttempt(attemptId);
    } catch (error) {
      console.error("Could not finish student attempt:", error);
      toast.error("TKA belum dapat diselesaikan. Silakan coba lagi.");
      finishing.current = false;
      setPending(false);
    }
  }, [attemptId]);
  const current = questions[index];
  const selectedAnswer = answers[current.question.id] ?? null;
  const answeredCount = questions.filter(({ question }) => Boolean(answers[question.id])).length;
  const selectAnswer = async (answer: string) => {
    const questionId = current.question.id;
    const previousAnswer = answers[questionId];
    setAnswers((previous) => ({ ...previous, [questionId]: answer }));
    setSaving(true);
    const request = saveAnswer(attemptId, questionId, answer); saveInFlight.current = request;
    try {
      await request;
    } catch (error) {
      console.error("Could not save student answer:", error);
      toast.error("Jawaban belum tersimpan. Silakan pilih kembali.");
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
