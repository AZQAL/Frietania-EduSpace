import "server-only";
import { createSupabaseServerClient, throwSupabaseError } from "./students-server";
import {
  countOrThrow, getFinishedAttemptRows, one, recentAttemptRows, recentQuestionRows,
  validateLimit,
  type DashboardStats, type RankingGroup, type RankingStudent, type RecentAttempt, type RecentQuestion,
} from "./dashboard-helpers";

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createSupabaseServerClient();
  const [students, subjects, questions, tryouts, attempts] = await Promise.all([
    supabase.from("students").select("id", { count: "exact", head: true }),
    supabase.from("subjects").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("questions").select("id", { count: "exact", head: true }),
    supabase.from("tryouts").select("id", { count: "exact", head: true }).eq("is_published", true),
    getFinishedAttemptRows(supabase),
  ]);
  for (const result of [students, subjects, questions, tryouts]) {
    if (result.error) throwSupabaseError(result.error);
  }
  const scores = attempts.map((row) => Number(row.score));
  if (scores.some((score) => !Number.isFinite(score))) throw new Error("Dashboard score is invalid");
  const averageScore = scores.length
    ? Number((scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(2))
    : 0;
  return {
    totalStudents: countOrThrow(students.count, "students"),
    totalSubjects: countOrThrow(subjects.count, "subjects"),
    totalQuestions: countOrThrow(questions.count, "questions"),
    activeTryouts: countOrThrow(tryouts.count, "tryouts"),
    averageScore,
  };
}

export async function getRecentQuestions(limit = 5): Promise<RecentQuestion[]> {
  validateLimit(limit);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("questions")
    .select("*, subject:subjects(name)").order("created_at", { ascending: false }).limit(limit);
  if (error) throwSupabaseError(error);
  if (!data) throw new Error("Dashboard recent questions query returned no data");
  return recentQuestionRows(data);
}

export async function getTopRanking(limit = 5): Promise<RankingStudent[]> {
  validateLimit(limit);
  const supabase = await createSupabaseServerClient();
  const rows = await getFinishedAttemptRows(supabase);
  const groups = new Map<string, RankingGroup>();
  for (const row of rows) {
    const student = one(row.student);
    if (!student) continue;
    const score = Number(row.score);
    if (!Number.isFinite(score)) throw new Error("Dashboard ranking score is invalid");
    const group = groups.get(row.student_id) ?? { student, total: 0, count: 0 };
    group.total += score;
    group.count += 1;
    groups.set(row.student_id, group);
  }
  return Array.from(groups.values())
    .sort((a, b) => b.total / b.count - a.total / a.count ||
      a.student.name.localeCompare(b.student.name))
    .slice(0, limit)
    .map(({ student, total, count }) => ({
      ...student, score: Number((total / count).toFixed(2)), attemptCount: count,
    }));
}

export async function getRecentAttempts(limit = 5): Promise<RecentAttempt[]> {
  validateLimit(limit);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("attempts")
    .select("id, score, finished_at, student:students(name,class), tryout:tryouts(title)")
    .eq("status", "completed").not("finished_at", "is", null)
    .order("finished_at", { ascending: false }).limit(limit);
  if (error) throwSupabaseError(error);
  if (!data) throw new Error("Dashboard recent attempts query returned no data");
  return recentAttemptRows(data);
}
