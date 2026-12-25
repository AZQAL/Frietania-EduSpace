import "server-only";
import {
  createAttempt,
} from "@/lib/queries/attempts";
import { createStudentAdminClient } from "./supabase-admin";
import { actionError } from "./action-result";

export async function createStudentAttempt(studentId: string, tryoutId: string) {
  const client = createStudentAdminClient();
  const { data: tryout, error } = await client.from("tryouts").select("id, subject_id")
    .eq("id", tryoutId).eq("is_published", true).maybeSingle();
  if (error) throw error;
  if (!tryout) return actionError("NOT_FOUND", "Tryout tidak tersedia");
  const { data: subject, error: subjectError } = await client.from("subjects")
    .select("id").eq("id", tryout.subject_id).eq("is_active", true).maybeSingle();
  if (subjectError) throw subjectError;
  if (!subject) return actionError("NOT_FOUND", "Mapel tidak tersedia");
  const { count, error: countError } = await client.from("tryout_questions")
    .select("question_id", { count: "exact", head: true }).eq("tryout_id", tryout.id);
  if (countError) throw countError;
  if (!count) return actionError("EMPTY_TRYOUT", "Tryout belum memiliki soal");
  const attempt = await createAttempt(client, { studentId, tryoutId, subjectId: tryout.subject_id });
  if (attempt.status === "in_progress" && attempt.total_count !== count) {
    const { error: updateError } = await client.from("attempts")
      .update({ total_count: count }).eq("id", attempt.id);
    if (updateError) throw updateError;
  }
  return { attemptId: attempt.id };
}
