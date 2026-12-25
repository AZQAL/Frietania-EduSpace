"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getStudentSession } from "@/lib/auth/session";
import type { QuestionAnswerValue } from "@/lib/types";
import { actionError, type ActionError } from "./action-result";
import { finishStudentAttempt } from "./finish-attempt";
import { saveStudentAnswer } from "./save-answer";
import { createStudentAttempt } from "./start-attempt";

async function run<T>(name: string, action: (studentId: string) => Promise<T | ActionError>) {
  try {
    const session = await getStudentSession();
    if (!session) return actionError("UNAUTHENTICATED", "Sesi siswa tidak valid");
    return await action(session.sub);
  } catch (error) {
    console.error(`Student ${name} failed:`, error);
    return actionError("INTERNAL", "Terjadi kesalahan. Silakan coba lagi.");
  }
}

export async function startAttempt(tryoutId: string) {
  const parsed = z.string().guid().safeParse(tryoutId);
  if (!parsed.success) return actionError("INVALID_INPUT", "ID tryout tidak valid");
  return run("startAttempt", async (studentId) => {
    const result = await createStudentAttempt(studentId, parsed.data);
    if (!("error" in result)) revalidatePath("/siswa/pilih-mapel");
    return result;
  });
}

export async function saveAnswer(input: {
  attemptId: string; questionId: string; selectedAnswer: QuestionAnswerValue;
}) {
  const parsed = z.object({
    attemptId: z.string().guid(), questionId: z.string().guid(),
    selectedAnswer: z.union([
      z.array(z.string()),
      z.record(z.string(), z.string()),
      z.null(),
    ]),
  }).safeParse(input);
  if (!parsed.success) return actionError("INVALID_INPUT", "Data jawaban tidak valid");
  return run("saveAnswer", (studentId) => saveStudentAnswer(studentId, parsed.data));
}

export async function finishAttempt(attemptId: string) {
  const parsed = z.string().uuid().safeParse(attemptId);
  if (!parsed.success) return actionError("INVALID_INPUT", "ID attempt tidak valid");
  return run("finishAttempt", async (studentId) => {
    const result = await finishStudentAttempt(studentId, parsed.data);
    if (!("error" in result)) {
      revalidatePath(`/siswa/rekap/${result.attemptId}`);
      revalidatePath("/siswa/pilih-mapel");
    }
    return result;
  });
}
