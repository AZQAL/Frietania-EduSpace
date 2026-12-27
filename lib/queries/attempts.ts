import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Attempt, AttemptAnswer, Question, QuestionAnswerValue, Student, Subject, Tryout } from "@/lib/types";
import { persistAttemptScore } from "./attempts-scoring";
export { isAnswerCorrect } from "./attempts-scoring";
export { recordViolation, blockAttempt, unblockAttempt, listBlockedAttempts } from "./attempt-security";

type AttemptDetails = Attempt & { tryout: (Tryout & { subject: Subject }) | null; subject: Subject | null; student: Student | null };
type TryoutQuestion = { order_no: number; question: Question };
type NewAttempt = { studentId: string; tryoutId: string; subjectId: string };

export async function getAttemptById(client: SupabaseClient, attemptId: string) {
  const { data, error } = await client.from("attempts")
    .select("*, tryout:tryouts(*, subject:subjects(*)), subject:subjects(*), student:students(*)")
    .eq("id", attemptId).maybeSingle();
  if (error) throw error;
  return data as AttemptDetails | null;
}

export async function getAttemptAnswers(client: SupabaseClient, attemptId: string) {
  const { data, error } = await client.from("attempt_answers").select("*")
    .eq("attempt_id", attemptId).order("answered_at", { ascending: true });
  if (error) throw error;
  return data as AttemptAnswer[];
}

export async function getTryoutQuestions(client: SupabaseClient, tryoutId: string) {
  const { data, error } = await client.from("tryout_questions")
    .select("order_no, question:questions(*)").eq("tryout_id", tryoutId)
    .order("order_no", { ascending: true });
  if (error) throw error;
  const rows = data as unknown as { order_no: number; question: Question[] | Question | null }[];
  return rows.map(({ order_no, question }) => {
    const item = Array.isArray(question) ? question[0] : question;
    if (!item) throw new Error(`Question missing in tryout ${tryoutId}`);
    return { order_no, question: item };
  }) satisfies TryoutQuestion[];
}

export async function getStudentAttemptsForTryouts(
  client: SupabaseClient, studentId: string, tryoutIds: string[],
): Promise<Map<string, Attempt>> {
  if (tryoutIds.length === 0) return new Map();
  const { data, error } = await client.from("attempts").select("*")
    .eq("student_id", studentId).in("tryout_id", tryoutIds);
  if (error) throw error;
  return new Map((data as Attempt[]).map((attempt) => [attempt.tryout_id, attempt]));
}

export async function createAttempt(client: SupabaseClient, input: NewAttempt) {
  const { data, error } = await client.from("attempts")
    .insert({
      student_id: input.studentId,
      tryout_id: input.tryoutId,
      subject_id: input.subjectId,
    }).select("*").single();
  if (error?.code === "23505") {
    const existing = await client.from("attempts").select("*")
      .eq("student_id", input.studentId).eq("tryout_id", input.tryoutId).maybeSingle();
    if (existing.error) throw existing.error;
    if (existing.data) return existing.data as Attempt;
  }
  if (error) throw error;
  if (!data) throw new Error("Attempt baru tidak ditemukan setelah dibuat");
  return data as Attempt;
}

export async function saveAnswer(
  client: SupabaseClient, attemptId: string, questionId: string, selectedAnswer: QuestionAnswerValue,
) {
  const { error } = await client.from("attempt_answers").upsert({
    attempt_id: attemptId,
    question_id: questionId,
    selected_answer: selectedAnswer,
    is_correct: null,
    answered_at: new Date().toISOString(),
  }, { onConflict: "attempt_id,question_id" });
  if (error) throw error;
  return { attempt_id: attemptId, question_id: questionId } as Pick<AttemptAnswer, "attempt_id" | "question_id">;
}

export async function finishAttempt(client: SupabaseClient, attemptId: string): Promise<Attempt> {
  const attempt = await getAttemptById(client, attemptId);
  if (!attempt) throw new Error("Attempt tidak ditemukan");
  if (attempt.status === "completed" || attempt.status === "finished") return attempt;
  if (attempt.status !== "in_progress") throw new Error("Attempt tidak dapat diselesaikan");
  const [questions, answers] = await Promise.all([
    getTryoutQuestions(client, attempt.tryout_id), getAttemptAnswers(client, attempt.id),
  ]);
  return persistAttemptScore(client, attempt, questions.map(({ question }) => question), answers);
}
