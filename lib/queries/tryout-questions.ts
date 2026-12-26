import "server-only";
import type { Question, Tryout } from "@/lib/types";
import { createSupabaseServerClient, throwSupabaseError } from "./students-server";

export type AssignableQuestion = Question & { sudah_ada: boolean };

export async function listQuestionsForAssign(tryoutId: string): Promise<AssignableQuestion[]> {
  const supabase = await createSupabaseServerClient();
  const tryoutResult = await supabase.from("tryouts").select("subject_id").eq("id", tryoutId).maybeSingle();
  if (tryoutResult.error) throwSupabaseError(tryoutResult.error);
  const tryout = tryoutResult.data as Pick<Tryout, "subject_id"> | null;
  if (!tryout) throw new Error("Try out tidak ditemukan.");
  const [questionsResult, assignedResult] = await Promise.all([
    supabase.from("questions").select("*").eq("subject_id", tryout.subject_id).order("created_at", { ascending: false }),
    supabase.from("tryout_questions").select("question_id").eq("tryout_id", tryoutId),
  ]);
  if (questionsResult.error) throwSupabaseError(questionsResult.error);
  if (assignedResult.error) throwSupabaseError(assignedResult.error);
  const assigned = new Set((assignedResult.data ?? []).map(({ question_id }) => question_id));
  return (questionsResult.data as Question[]).map((question) => ({ ...question, sudah_ada: assigned.has(question.id) }));
}

export async function assignQuestions(tryoutId: string, questionIds: string[]): Promise<void> {
  if (!questionIds.length) return;
  const supabase = await createSupabaseServerClient();
  const current = await supabase.from("tryout_questions").select("order_no")
    .eq("tryout_id", tryoutId).order("order_no", { ascending: false }).limit(1).maybeSingle();
  if (current.error) throwSupabaseError(current.error);
  const start = (current.data?.order_no ?? 0) + 1;
  const rows = questionIds.map((question_id, index) => ({
    tryout_id: tryoutId, question_id, order_no: start + index,
  }));
  const { error } = await supabase.from("tryout_questions")
    .upsert(rows, { onConflict: "tryout_id,question_id", ignoreDuplicates: true });
  if (error) throwSupabaseError(error);
}

export async function removeQuestion(tryoutId: string, questionId: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("tryout_questions")
    .delete().eq("tryout_id", tryoutId).eq("question_id", questionId);
  if (error) throwSupabaseError(error);
}
