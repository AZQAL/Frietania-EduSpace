import "server-only";
import {
  finishAttempt as updateAttempt,
  getAttemptAnswers,
  getAttemptById,
  getTryoutQuestions,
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
  const [questions, answers] = await Promise.all([
    getTryoutQuestions(client, attempt.tryout_id), getAttemptAnswers(client, attempt.id),
  ]);
  if (!questions.length) return actionError("EMPTY_TRYOUT", "Attempt tidak memiliki soal");
  const questionById = new Map(questions.map(({ question }) => [question.id, question]));
  const graded = answers.flatMap((answer) => {
    const question = questionById.get(answer.question_id);
    return question ? [{
      ...answer,
      is_correct: answer.selected_answer !== null && answer.selected_answer === question.correct_answer,
    }] : [];
  });
  if (graded.length) {
    const { error } = await client.from("attempt_answers").upsert(graded, {
      onConflict: "attempt_id,question_id",
    });
    if (error) throw error;
  }
  const correctCount = questions.filter(({ question }) =>
    answers.some((answer) => answer.question_id === question.id &&
      answer.selected_answer === question.correct_answer)).length;
  await updateAttempt(client, {
    attemptId: attempt.id, correctCount, totalCount: questions.length,
    score: Number(((correctCount / questions.length) * 100).toFixed(2)),
  });
  return { attemptId: attempt.id };
}
