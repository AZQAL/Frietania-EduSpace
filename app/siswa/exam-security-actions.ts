"use server";

import { z } from "zod";
import { getStudentSession } from "@/lib/auth/session";
import { blockAttempt, getAttemptSecurityStatus, recordViolation } from "@/lib/queries/attempt-security";
import { createStudentAdminClient } from "./supabase-admin";

function detail(error: unknown) {
  if (error && typeof error === "object") {
    const value = error as { message?: string; code?: string; details?: string; hint?: string };
    return [value.message, value.code ? `code=${value.code}` : "", value.details, value.hint].filter(Boolean).join(" | ");
  }
  return error instanceof Error ? error.message : "Gagal mencatat pelanggaran";
}

async function ownsAttempt(attemptId: string, studentId: string) {
  const client = createStudentAdminClient();
  const { data, error } = await client.from("attempts").select("student_id").eq("id", attemptId).maybeSingle();
  if (error) throw error;
  return data?.student_id === studentId;
}

export async function recordExamViolation(attemptId: string, type: string) {
  const attempt = z.string().guid().safeParse(attemptId);
  if (!attempt.success) return { error: "Attempt tidak valid" };
  const session = await getStudentSession();
  if (!session) return { error: "Sesi siswa tidak valid" };
  try {
    if (!(await ownsAttempt(attempt.data, session.sub))) return { error: "Attempt bukan milik siswa" };
    return await recordViolation(attempt.data, type.slice(0, 50));
  }
  catch (error) {
    const message = detail(error);
    console.error("[recordExamViolation] failed:", message);
    return { error: message };
  }
}

export async function blockExamAttempt(attemptId: string) {
  const attempt = z.string().guid().safeParse(attemptId);
  if (!attempt.success) return { error: "Attempt tidak valid" };
  const session = await getStudentSession();
  if (!session) return { error: "Sesi siswa tidak valid" };
  try {
    if (!(await ownsAttempt(attempt.data, session.sub))) return { error: "Attempt bukan milik siswa" };
    await blockAttempt(attempt.data, "3x pelanggaran"); return { ok: true as const };
  }
  catch (error) { return { error: error instanceof Error ? error.message : "Gagal memblokir attempt" }; }
}

export async function getExamSecurityStatus(attemptId: string) {
  const attempt = z.string().guid().safeParse(attemptId);
  if (!attempt.success) return { error: "Attempt tidak valid" };
  const session = await getStudentSession();
  if (!session) return { error: "Sesi siswa tidak valid" };
  try {
    if (!(await ownsAttempt(attempt.data, session.sub))) return { error: "Attempt bukan milik siswa" };
    return await getAttemptSecurityStatus(attempt.data);
  } catch (error) {
    return { error: detail(error) };
  }
}
