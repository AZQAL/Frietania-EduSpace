"use server";

import { z } from "zod";
import { getStudentSession } from "@/lib/auth/session";
import { blockAttempt, recordViolation } from "@/lib/queries/attempt-security";

export async function recordExamViolation(attemptId: string, type: string) {
  const attempt = z.string().guid().safeParse(attemptId);
  if (!attempt.success) return { error: "Attempt tidak valid" };
  const session = await getStudentSession();
  if (!session) return { error: "Sesi siswa tidak valid" };
  try { return await recordViolation(attempt.data, type.slice(0, 50)); }
  catch (error) { return { error: error instanceof Error ? error.message : "Gagal mencatat pelanggaran" }; }
}

export async function blockExamAttempt(attemptId: string) {
  const attempt = z.string().guid().safeParse(attemptId);
  if (!attempt.success) return { error: "Attempt tidak valid" };
  const session = await getStudentSession();
  if (!session) return { error: "Sesi siswa tidak valid" };
  try { await blockAttempt(attempt.data, "3x pelanggaran"); return { ok: true as const }; }
  catch (error) { return { error: error instanceof Error ? error.message : "Gagal memblokir attempt" }; }
}
