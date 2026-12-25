import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Attempt, Question, Student, Subject, Tryout } from "@/lib/types";
import { throwSupabaseError } from "./students-server";

export type DashboardStats = {
  totalStudents: number; totalSubjects: number; totalQuestions: number;
  activeTryouts: number; averageScore: number;
};
type Joined<T> = T | T[] | null;
export type RecentQuestion = Question & { subject: Pick<Subject, "name"> | null };
type RecentQuestionRow = Omit<RecentQuestion, "subject"> & {
  subject: Joined<Pick<Subject, "name">>;
};
export type RankingStudent = Pick<Student, "id" | "name" | "class"> & {
  score: number; attemptCount: number;
};
export type RankingRow = {
  student_id: string; score: number | string;
  student: Joined<Pick<Student, "id" | "name" | "class">>;
};
export type RankingGroup = {
  student: Pick<Student, "id" | "name" | "class">; total: number; count: number;
};
export type RecentAttempt = Pick<Attempt, "id" | "score" | "finished_at"> & {
  student: Pick<Student, "name" | "class"> | null; tryout: Pick<Tryout, "title"> | null;
};
type RecentAttemptRow = Omit<RecentAttempt, "student" | "tryout"> & {
  student: Joined<Pick<Student, "name" | "class">>;
  tryout: Joined<Pick<Tryout, "title">>;
};

export function one<T>(relation: Joined<T>): T | null {
  return Array.isArray(relation) ? relation[0] ?? null : relation;
}
export function countOrThrow(count: number | null, label: string) {
  if (count === null) throw new Error(`Dashboard ${label} count is missing`);
  return count;
}
export function validateLimit(limit: number) {
  if (!Number.isSafeInteger(limit) || limit < 1) throw new RangeError("Limit must be a positive integer");
}
export async function getFinishedAttemptRows(client: SupabaseClient): Promise<RankingRow[]> {
  const rows: RankingRow[] = [];
  for (let start = 0; ; start += 1000) {
    const { data, error } = await client.from("attempts")
      .select("student_id, score, student:students(id,name,class)")
      .eq("status", "completed").not("score", "is", null)
      .order("id", { ascending: true }).range(start, start + 999);
    if (error) throwSupabaseError(error);
    if (!data) throw new Error("Dashboard finished attempts query returned no data");
    const batch = data as RankingRow[];
    rows.push(...batch);
    if (batch.length < 1000) return rows;
  }
}
export function recentQuestionRows(data: unknown): RecentQuestion[] {
  return (data as RecentQuestionRow[]).map((row) => ({ ...row, subject: one(row.subject) }));
}
export function recentAttemptRows(data: unknown): RecentAttempt[] {
  return (data as RecentAttemptRow[]).map((row) => ({
    ...row, student: one(row.student), tryout: one(row.tryout),
  }));
}
