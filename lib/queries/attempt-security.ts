import "server-only";
import { createStudentAdminClient } from "@/app/siswa/supabase-admin";
import type { Attempt, Student, Tryout } from "@/lib/types";

export type BlockedAttempt = Attempt & {
  student: Pick<Student, "name" | "class"> | null;
  tryout: Pick<Tryout, "title"> | null;
};

function supabaseDetail(error: { message?: string; code?: string; details?: string; hint?: string }) {
  return [error.message, error.code ? `code=${error.code}` : "", error.details, error.hint].filter(Boolean).join(" | ");
}

export async function getAttemptSecurityStatus(attemptId: string) {
  const client = createStudentAdminClient();
  const { data, error } = await client.from("attempts")
    .select("is_blocked,violation_count").eq("id", attemptId).maybeSingle();
  if (error) {
    const detail = supabaseDetail(error);
    console.error("[exam-security] status query failed:", detail);
    throw new Error(detail);
  }
  if (!data) throw new Error("Attempt tidak ditemukan.");
  return { is_blocked: Boolean(data.is_blocked), violation_count: data.violation_count ?? 0 };
}

export async function recordViolation(attemptId: string, type: string) {
  const client = createStudentAdminClient();
  const { data: attempt, error } = await client.from("attempts")
    .select("violation_count").eq("id", attemptId).maybeSingle();
  if (error) {
    const detail = supabaseDetail(error);
    console.error("[exam-security] select attempt failed:", detail);
    throw new Error(detail);
  }
  if (!attempt) throw new Error("Attempt tidak ditemukan.");
  const violationCount = (attempt.violation_count ?? 0) + 1;
  const violation = await client.from("attempt_violations")
    .insert({ attempt_id: attemptId, type, occurred_at: new Date().toISOString() });
  if (violation.error) {
    const detail = supabaseDetail(violation.error);
    console.error("[exam-security] insert attempt_violations failed:", detail);
    throw new Error(detail);
  }
  const blocked = violationCount >= 3;
  const update = await client.from("attempts").update({
    violation_count: violationCount,
    ...(blocked ? { is_blocked: true, blocked_at: new Date().toISOString(), blocked_reason: "3x pelanggaran" } : {}),
  }).eq("id", attemptId);
  if (update.error) {
    const detail = supabaseDetail(update.error);
    console.error("[exam-security] update attempts violation failed:", detail);
    throw new Error(detail);
  }
  return { violation_count: violationCount, is_blocked: blocked };
}

export async function blockAttempt(attemptId: string, reason: string) {
  const client = createStudentAdminClient();
  const now = new Date().toISOString();
  const { error } = await client.from("attempts").update({
    is_blocked: true, blocked_at: now, blocked_reason: reason,
  }).eq("id", attemptId);
  if (error) {
    const detail = supabaseDetail(error);
    console.error("[exam-security] block attempt failed:", detail);
    throw new Error(detail);
  }
  return { ok: true as const };
}

export async function unblockAttempt(attemptId: string, teacherId: string) {
  const client = createStudentAdminClient();
  const now = new Date().toISOString();
  const { error } = await client.from("attempts").update({
    is_blocked: false, violation_count: 0, unblocked_by: teacherId,
    unblocked_at: now, blocked_at: null, blocked_reason: null,
  }).eq("id", attemptId);
  if (error) {
    const detail = supabaseDetail(error);
    console.error("[exam-security] unblock attempt failed:", detail);
    throw new Error(detail);
  }
  return { ok: true as const };
}

export async function listBlockedAttempts(): Promise<BlockedAttempt[]> {
  const client = createStudentAdminClient();
  const { data, error } = await client.from("attempts")
    .select("*, student:students(name,class), tryout:tryouts(title)")
    .eq("is_blocked", true).order("blocked_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as BlockedAttempt[];
}
