import "server-only";
import type { AttemptAnswer, Question, Attempt } from "@/lib/types";
import { createSupabaseServerClient, throwSupabaseError } from "./students-server";

export type AttemptDetail = {
  attempt: Attempt;
  studentName: string;
  studentClass: string;
  tryoutTitle: string;
  subjectName: string;
  items: { question: Question; answer: AttemptAnswer | null; order_no: number }[];
};
type Joined<T> = T | T[] | null;
const one = <T>(value: Joined<T>) => Array.isArray(value) ? value[0] ?? null : value;

export async function getAttemptDetail(attemptId: string): Promise<AttemptDetail | null> {
  const supabase = await createSupabaseServerClient();
  const attemptResult = await supabase.from("attempts").select(
    "*, student:students(name,class), tryout:tryouts(title,subject:subjects(name))",
  ).eq("id", attemptId).maybeSingle();
  if (attemptResult.error) throwSupabaseError(attemptResult.error);
  if (!attemptResult.data) return null;
  const raw = attemptResult.data as typeof attemptResult.data & {
    student: Joined<{ name: string; class: string }>;
    tryout: Joined<{ title: string; subject: Joined<{ name: string }> }>;
  };
  const student = one(raw.student), tryout = one(raw.tryout);
  if (!tryout) throw new Error("Data tryout attempt tidak ditemukan.");
  const [answersResult, orderResult] = await Promise.all([
    supabase.from("attempt_answers").select("*").eq("attempt_id", attemptId),
    supabase.from("tryout_questions").select("question_id,order_no,question:questions(*)").eq("tryout_id", raw.tryout_id),
  ]);
  if (answersResult.error) throwSupabaseError(answersResult.error);
  if (orderResult.error) throwSupabaseError(orderResult.error);
  const answerRows = answersResult.data as unknown as AttemptAnswer[];
  const answers = new Map(answerRows.map((answer) => [answer.question_id, answer]));
  const items = (orderResult.data as unknown as { question_id: string; order_no: number; question: Joined<Question> }[])
    .map((row) => ({
      question: one(row.question),
      answer: answers.get(row.question_id) ?? null,
      order_no: row.order_no,
    }))
    .filter((item): item is { question: Question; answer: AttemptAnswer | null; order_no: number } => Boolean(item.question))
    .sort((a, b) => a.order_no - b.order_no);
  return {
    attempt: raw as unknown as Attempt,
    studentName: student?.name ?? "(Siswa dihapus)",
    studentClass: student?.class ?? "-",
    tryoutTitle: tryout.title,
    subjectName: one(tryout.subject)?.name ?? "-",
    items,
  };
}
