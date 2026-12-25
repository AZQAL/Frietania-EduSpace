"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStudentSession } from "@/lib/auth/session";
import {
  finishAttempt as updateAttempt,
  getAttemptAnswers,
  getAttemptById,
  getTryoutQuestions,
} from "@/lib/queries/attempts";
import { createStudentAdminClient } from "../../supabase-admin";

export async function finishAttempt(attemptId: string) {
  const session = await requireStudentSession();
  const parsedId = z.string().uuid().safeParse(attemptId);
  if (!parsedId.success) throw new Error("ID attempt tidak valid");
  const client = createStudentAdminClient();
  const attempt = await getAttemptById(client, parsedId.data);
  if (!attempt || attempt.student_id !== session.sub) redirect("/siswa/pilih-mapel");
  if (attempt.status === "completed" || attempt.status === "finished") {
    redirect(`/siswa/rekap/${attempt.id}`);
  }
  if (attempt.status !== "in_progress") redirect("/siswa/pilih-mapel");

  const [questions, answers] = await Promise.all([
    getTryoutQuestions(client, attempt.tryout_id),
    getAttemptAnswers(client, attempt.id),
  ]);
  if (!questions.length) throw new Error("Attempt tidak memiliki soal");
  const questionById = new Map(questions.map(({ question }) => [question.id, question]));
  const gradedAnswers = answers.flatMap((answer) => {
    const question = questionById.get(answer.question_id);
    return question
      ? [{
          ...answer,
          is_correct: answer.selected_answer !== null &&
            answer.selected_answer === question.correct_answer,
        }]
      : [];
  });
  if (gradedAnswers.length) {
    const { error } = await client.from("attempt_answers")
      .upsert(gradedAnswers, { onConflict: "attempt_id,question_id" });
    if (error) throw error;
  }
  const correctCount = questions.filter(({ question }) =>
    answers.some((answer) => answer.question_id === question.id &&
      answer.selected_answer === question.correct_answer),
  ).length;
  await updateAttempt(client, {
    attemptId: attempt.id,
    correctCount,
    totalCount: questions.length,
    score: (correctCount / questions.length) * 100,
  });
  redirect(`/siswa/rekap/${attempt.id}`);
}
