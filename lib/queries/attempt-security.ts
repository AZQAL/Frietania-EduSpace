import "server-only";
import { createStudentAdminClient } from "@/app/siswa/supabase-admin";
import type { Attempt, Student, Tryout } from "@/lib/types";

export type BlockedAttempt = Attempt & {
  student: Pick<Student, "name" | "class"> | null;
  tryout: Pick<Tryout, "title"> | null;
};

export async function recordViolation(attemptId: string, type: string) {
  const client = createStudentAdminClient();
  const { data: attempt, error } = await client.from("attempts")
    .select("violation_count").eq("id", attemptId).maybeSingle();
  if (error) throw error;
  if (!attempt) throw new Error("Attempt tidak ditemukan.");
  const violationCount = (attempt.violation_count ?? 0) + 1;
  const violation = await client.from("attempt_violations")
    .insert({ attempt_id: attemptId, violation_type: type });
  if (violation.error) throw violation.error;
  const blocked = violationCount >= 3;
  const update = await client.from("attempts").update({
    violation_count: violationCount,
    ...(blocked ? { is_blocked: true, blocked_at: new Date().toISOString(), blocked_reason: "3x pelanggaran" } : {}),
  }).eq("id", attemptId);
  if (update.error) throw update.error;
  return { violation_count: violationCount, is_blocked: blocked };
}

export async function blockAttempt(attemptId: string, reason: string) {
  const client = createStudentAdminClient();
  const now = new Date().toISOString();
  const { error } = await client.from("attempts").update({
    is_blocked: true, blocked_at: now, blocked_reason: reason,
  }).eq("id", attemptId);
  if (error) throw error;
  return { ok: true as const };
}

export async function unblockAttempt(attemptId: string, teacherId: string) {
  const client = createStudentAdminClient();
  const now = new Date().toISOString();
  const { error } = await client.from("attempts").update({
    is_blocked: false, violation_count: 0, unblocked_by: teacherId,
    unblocked_at: now, blocked_at: null, blocked_reason: null,
  }).eq("id", attemptId);
  if (error) throw error;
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
