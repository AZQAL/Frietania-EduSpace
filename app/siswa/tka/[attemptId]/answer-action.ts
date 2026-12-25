"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStudentSession } from "@/lib/auth/session";
import { getAttemptById, upsertAnswer } from "@/lib/queries/attempts";
import { createStudentAdminClient } from "../../supabase-admin";

export async function saveAnswer(attemptId: string, questionId: string, selectedAnswer: string) {
  const session = await requireStudentSession();
  const input = z.object({
    attemptId: z.string().uuid(),
    questionId: z.string().uuid(),
    selectedAnswer: z.string().min(1),
  }).safeParse({ attemptId, questionId, selectedAnswer });
  if (!input.success) throw new Error("Jawaban tidak valid");
  const client = createStudentAdminClient();
  const attempt = await getAttemptById(client, input.data.attemptId);
  if (!attempt || attempt.student_id !== session.sub) redirect("/siswa/pilih-mapel");
  if (attempt.status !== "in_progress") redirect(`/siswa/rekap/${attempt.id}`);

  const [{ data: link, error: linkError }, { data: question, error: questionError }] =
    await Promise.all([
      client.from("tryout_questions").select("question_id")
        .eq("tryout_id", attempt.tryout_id).eq("question_id", input.data.questionId).maybeSingle(),
      client.from("questions").select("options").eq("id", input.data.questionId).maybeSingle(),
    ]);
  if (linkError) throw linkError;
  if (questionError) throw questionError;
  if (!link || !question) throw new Error("Soal tidak ditemukan dalam tryout");
  const options = question.options as { key: string }[] | Record<string, string>;
  const keys = Array.isArray(options) ? options.map((option) => option.key) : Object.keys(options);
  if (!keys.includes(input.data.selectedAnswer)) throw new Error("Pilihan jawaban tidak valid");
  await upsertAnswer(client, {
    attemptId: attempt.id,
    questionId: input.data.questionId,
    selectedAnswer: input.data.selectedAnswer,
    isCorrect: null,
  });
}
