import "server-only";
import { getAttemptById, upsertAnswer } from "@/lib/queries/attempts";
import { createStudentAdminClient } from "./supabase-admin";
import { actionError } from "./action-result";

export async function saveStudentAnswer(
  studentId: string, input: { attemptId: string; questionId: string; selectedAnswer: string },
) {
  const client = createStudentAdminClient();
  const attempt = await getAttemptById(client, input.attemptId);
  if (!attempt || attempt.student_id !== studentId) return actionError("NOT_FOUND", "Attempt tidak ditemukan");
  if (attempt.status !== "in_progress") return actionError("ATTEMPT_CLOSED", "Attempt sudah selesai");
  const [{ data: link, error: linkError }, { data: question, error: questionError }] =
    await Promise.all([
      client.from("tryout_questions").select("question_id")
        .eq("tryout_id", attempt.tryout_id).eq("question_id", input.questionId).maybeSingle(),
      client.from("questions").select("options, correct_answer")
        .eq("id", input.questionId).maybeSingle(),
    ]);
  if (linkError) throw linkError;
  if (questionError) throw questionError;
  if (!link || !question) return actionError("NOT_FOUND", "Soal tidak ditemukan");
  const options = question.options as { key: string }[] | Record<string, string>;
  const keys = Array.isArray(options) ? options.map((option) => option.key) : Object.keys(options);
  if (!keys.includes(input.selectedAnswer)) return actionError("INVALID_ANSWER", "Pilihan jawaban tidak valid");
  await upsertAnswer(client, {
    attemptId: attempt.id, questionId: input.questionId,
    selectedAnswer: input.selectedAnswer,
    isCorrect: input.selectedAnswer === question.correct_answer,
  });
  return { ok: true as const };
}
