import "server-only";
import { saveAnswer } from "@/lib/queries/attempts";
import type { QuestionAnswerValue } from "@/lib/types";
import { createStudentAdminClient } from "./supabase-admin";
import { actionError } from "./action-result";

export async function saveStudentAnswer(
  studentId: string, input: { attemptId: string; questionId: string; selectedAnswer: QuestionAnswerValue },
) {
  const client = createStudentAdminClient();
  const { data: attempt, error } = await client.from("attempts")
    .select("id,student_id,status").eq("id", input.attemptId).maybeSingle();
  if (error) throw error;
  if (!attempt || attempt.student_id !== studentId) return actionError("NOT_FOUND", "Attempt tidak ditemukan");
  if (attempt.status !== "in_progress") return actionError("ATTEMPT_CLOSED", "Attempt sudah selesai");
  await saveAnswer(client, attempt.id, input.questionId, input.selectedAnswer);
  return { ok: true as const };
}
