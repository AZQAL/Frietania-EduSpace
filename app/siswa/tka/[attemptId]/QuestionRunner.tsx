"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { QuestionCard } from "@/components/siswa/QuestionCard";
import { QuestionProgress } from "@/components/siswa/QuestionProgress";
import type { AttemptAnswer, Question, QuestionAnswerValue } from "@/lib/types";
import { ExamTimer } from "./ExamTimer";
import { QuestionControls } from "./QuestionControls";
import { saveAnswer } from "../../actions";
import { useAttemptCompletion } from "./use-attempt-completion";
import { ExamSecurityGuard } from "@/components/siswa/ExamSecurityGuard";
type StudentQuestion = Pick<Question, "id" | "question_type" | "question_text" | "passage" | "passage_group" | "options">;
type QuestionItem = { order_no: number; question: StudentQuestion };
type RunnerProps = {
  attemptId: string;
  title: string;
  questions: QuestionItem[];
  initialAnswers: Pick<AttemptAnswer, "question_id" | "selected_answer">[];
  initialRemainingSeconds: number | null;
  recapHref?: string;
  violationCount?: number;
  isBlocked?: boolean;
};
export function QuestionRunner({ attemptId, title, questions, initialAnswers, initialRemainingSeconds, recapHref, violationCount = 0, isBlocked = false }: RunnerProps) {
  const [index, setIndex] = useState(0);
  const initialMap = useRef(new Map(initialAnswers.map((answer) => [answer.question_id, answer.selected_answer])));
  const [answeredIds, setAnsweredIds] = useState<Set<string>>(() => new Set(initialAnswers.filter((answer) => hasAnswer(answer.selected_answer)).map((answer) => answer.question_id)));
  const [activeAnswer, setActiveAnswer] = useState<QuestionAnswerValue>(initialAnswers.find((answer) => answer.question_id === questions[0]?.question.id)?.selected_answer ?? null);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequenceRef = useRef(0);
  const saveInFlight = useRef<Promise<unknown> | null>(null);
  const { pending, complete } = useAttemptCompletion(attemptId, saveInFlight, recapHref);
  const current = questions[index];
  const answeredCount = answeredIds.size;
  const selectAnswer = useCallback((answer: QuestionAnswerValue) => {
    const questionId = current.question.id;
    const previousAnswer = activeAnswer;
    setActiveAnswer(answer);
    initialMap.current.set(questionId, answer);
    setAnsweredIds((previous) => {
      const next = new Set(previous);
      if (hasAnswer(answer)) next.add(questionId); else next.delete(questionId);
      return next;
    });
    setSaving(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const sequence = ++sequenceRef.current;
    debounceRef.current = setTimeout(async () => {
      const request = saveAnswer({ attemptId, questionId, selectedAnswer: answer });
      saveInFlight.current = request;
      try {
        const result = await request;
        if ("error" in result) throw new Error(result.error.message);
        if (sequence === sequenceRef.current) setSaving(false);
      } catch (error) {
        if (sequence !== sequenceRef.current) return;
        console.error("Could not save student answer:", error);
        toast.error(error instanceof Error ? error.message : "Jawaban belum tersimpan.");
        setActiveAnswer(previousAnswer);
        if (previousAnswer === null) initialMap.current.delete(questionId);
        else initialMap.current.set(questionId, previousAnswer);
        setSaving(false);
      } finally {
        if (saveInFlight.current === request) saveInFlight.current = null;
      }
    }, 250);
  }, [activeAnswer, attemptId, current.question.id]);
  useEffect(() => () => { if (debounceRef.current) clearTimeout(debounceRef.current); }, []);
  const navigate = useCallback((nextIndex: number) => {
    setIndex(nextIndex);
    setActiveAnswer(initialMap.current.get(questions[nextIndex]?.question.id) ?? null);
  }, [questions]);
  const timerSlot = initialRemainingSeconds === null ? null : <ExamTimer initialSeconds={initialRemainingSeconds} onExpire={complete} />;
  return (
    <div className="space-y-5">
      <ExamSecurityGuard attemptId={attemptId} initialViolationCount={violationCount} initialBlocked={isBlocked} />
      <h2 className="text-lg font-semibold text-[#023E8A]">{title}</h2>
      <QuestionProgress current={index + 1} total={questions.length} answeredCount={answeredCount} timerSlot={timerSlot} />
      <p aria-live="polite" className="text-xs text-slate-500">{saving ? "Menyimpan..." : "Tersimpan"}</p>
      <QuestionCard question={current.question} value={activeAnswer} onChange={selectAnswer} disabled={pending} />
      <QuestionControls
        index={index}
        total={questions.length}
        answeredCount={answeredCount}
        saving={saving}
        pending={pending}
        dialogOpen={dialogOpen}
        onOpenChange={setDialogOpen}
        onPrevious={() => navigate(index - 1)}
        onNext={() => navigate(index + 1)}
        onFinish={() => setDialogOpen(true)}
        onConfirm={complete}
      />
    </div>
  );
}
function hasAnswer(answer: QuestionAnswerValue | undefined) { return Array.isArray(answer) ? answer.some((value) => value.trim()) : answer !== null && answer !== undefined && Object.values(answer).some((value) => value.trim()); }
