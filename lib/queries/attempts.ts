import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Attempt, AttemptAnswer, Question, Student, Subject, Tryout } from "@/lib/types";

type AttemptDetails = Attempt & { tryout: (Tryout & { subject: Subject }) | null; subject: Subject | null; student: Student | null };
type TryoutQuestion = { order_no: number; question: Question };
type NewAttempt = { studentId: string; tryoutId: string; subjectId: string };
type AnswerInput = { attemptId: string; questionId: string; selectedAnswer: string | null; isCorrect: boolean | null };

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

export async function upsertAnswer(client: SupabaseClient, input: AnswerInput) {
  const { data, error } = await client.from("attempt_answers").upsert({
    attempt_id: input.attemptId,
    question_id: input.questionId,
    selected_answer: input.selectedAnswer,
    is_correct: input.isCorrect,
  }, { onConflict: "attempt_id,question_id" }).select("*").single();
  if (error) throw error;
  if (!data) throw new Error("Jawaban tidak ditemukan setelah disimpan");
  return data as AttemptAnswer;
}

export async function finishAttempt(
  client: SupabaseClient,
  input: { attemptId: string; score: number; correctCount: number; totalCount: number },
) {
  if (!Number.isFinite(input.score)) throw new Error("Skor attempt tidak valid");
  const { data, error } = await client.from("attempts").update({
    status: "completed",
    finished_at: new Date().toISOString(),
    score: Number(input.score.toFixed(2)),
    correct_count: input.correctCount,
    total_count: input.totalCount,
  }).eq("id", input.attemptId).select("*").single();
  if (error) throw error;
  if (!data) throw new Error("Attempt tidak ditemukan setelah diselesaikan");
  return data as Attempt;
}
