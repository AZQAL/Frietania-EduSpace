import "server-only";
import {
  finishAttempt as updateAttempt,
  getAttemptById,
} from "@/lib/queries/attempts";
import { createStudentAdminClient } from "./supabase-admin";
import { actionError } from "./action-result";

export async function finishStudentAttempt(studentId: string, attemptId: string) {
  const client = createStudentAdminClient();
  const attempt = await getAttemptById(client, attemptId);
  if (!attempt || attempt.student_id !== studentId) return actionError("NOT_FOUND", "Attempt tidak ditemukan");
  if (attempt.status === "completed" || attempt.status === "finished") {
    return { attemptId: attempt.id };
  }
  if (attempt.status !== "in_progress") {
    return actionError("ATTEMPT_CLOSED", "Attempt tidak dapat diselesaikan");
  }
  const finished = await updateAttempt(client, attempt.id);
  return { attemptId: finished.id };
}
