import "server-only";
import { getAttemptById, saveAnswer } from "@/lib/queries/attempts";
import type { QuestionAnswerValue, QuestionType } from "@/lib/types";
import { createStudentAdminClient } from "./supabase-admin";
import { actionError } from "./action-result";

export async function saveStudentAnswer(
  studentId: string, input: { attemptId: string; questionId: string; selectedAnswer: QuestionAnswerValue },
) {
  const client = createStudentAdminClient();
  const attempt = await getAttemptById(client, input.attemptId);
  if (!attempt || attempt.student_id !== studentId) return actionError("NOT_FOUND", "Attempt tidak ditemukan");
  if (attempt.status !== "in_progress") return actionError("ATTEMPT_CLOSED", "Attempt sudah selesai");
  const [{ data: link, error: linkError }, { data: question, error: questionError }] =
    await Promise.all([
      client.from("tryout_questions").select("question_id")
        .eq("tryout_id", attempt.tryout_id).eq("question_id", input.questionId).maybeSingle(),
      client.from("questions").select("options, question_type, question_text")
        .eq("id", input.questionId).maybeSingle(),
    ]);
  if (linkError) throw linkError;
  if (questionError) throw questionError;
  if (!link || !question) return actionError("NOT_FOUND", "Soal tidak ditemukan");
  const options = question.options as { key: string }[] | Record<string, string>;
  const keys = Array.isArray(options) ? options.map((option) => option.key) : Object.keys(options);
  const type = question.question_type as QuestionType;
  if (!isValidAnswer(type, input.selectedAnswer, keys, question.question_text)) {
    return actionError("INVALID_ANSWER", "Pilihan jawaban tidak valid");
  }
  await saveAnswer(client, attempt.id, input.questionId, input.selectedAnswer);
  return { ok: true as const };
}

function isValidAnswer(
  type: QuestionType, value: QuestionAnswerValue, keys: string[], questionText: string,
) {
  if (value === null) return true;
  if (type === "essay") return Array.isArray(value) && value.length <= 1;
  if (type === "single_choice") {
    return Array.isArray(value) && value.length <= 1 && value.every((key) => keys.includes(key));
  }
  if (type === "multiple_choice") {
    return Array.isArray(value) && value.every((key) => keys.includes(key));
  }
  if (Array.isArray(value)) return value.length === 1 && value.every((key) => keys.includes(key));
  const labels = type === "true_false"
    ? ["Benar", "Salah"]
    : /setuju/i.test(questionText)
      ? ["Setuju", "Tidak Setuju"]
      : ["Sesuai", "Tidak Sesuai"];
  return Object.entries(value).every(([key, label]) => keys.includes(key) && labels.includes(label));
}
