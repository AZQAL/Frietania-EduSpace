import "server-only";
import type { Attempt, Student, Subject, Tryout } from "@/lib/types";
import { createSupabaseServerClient } from "./students-server";

export type RankingStudentRow = {
  id: string; student_id: string; name: string; class: string; score: number;
  correct_count: number; total_count: number; attempt_count: number; finished_at: string | null;
  tryout_title: string; subject_name: string;
};
export type RankingStudentsParams = {
  classFilter?: string | "all"; search?: string; page?: number; pageSize?: number;
  subjectId?: string; tryoutId?: string;
};
export type RankingStudentsResult = {
  rows: RankingStudentRow[]; total: number; page: number; pageSize: number; totalPages: number;
};
type Joined<T> = T | T[] | null;
type RankingQueryRow = Pick<Attempt, "id" | "student_id" | "correct_count" | "total_count" | "finished_at"> & {
  subject_id: string | null;
  score: number | string | null;
  student: Joined<Pick<Student, "name" | "class">>;
  tryout: Joined<Pick<Tryout, "title"> & { subject: Joined<Pick<Subject, "name">> }>;
};
function one<T>(relation: Joined<T>): T | null {
  return Array.isArray(relation) ? relation[0] ?? null : relation;
}

export async function getRankingStudents(params: RankingStudentsParams = {}): Promise<RankingStudentsResult> {
  const page = params.page ?? 1, pageSize = params.pageSize ?? 10;
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(pageSize) || pageSize < 1) {
    throw new RangeError("Parameter pagination ranking tidak valid");
  }
  const start = (page - 1) * pageSize;
  const supabase = await createSupabaseServerClient();
  let studentQuery = supabase.from("students").select("id,name,class");
  if (params.classFilter && params.classFilter !== "all") studentQuery = studentQuery.eq("class", params.classFilter);
  if (params.search?.trim()) studentQuery = studentQuery.ilike("name", `%${params.search.trim()}%`);
  const studentResult = await studentQuery;
  if (studentResult.error) throw new Error(`Gagal memfilter siswa ranking: ${studentResult.error.message}`);
  const matchedStudents = studentResult.data ?? [];
  if (!matchedStudents.length) return { rows: [], total: 0, page, pageSize, totalPages: 0 };

  let attemptQuery = supabase.from("attempts").select(
    "id,student_id,subject_id,score,correct_count,total_count,finished_at,status,student:students(name,class),tryout:tryouts(title,subject:subjects(name))",
  ).eq("status", "completed").not("finished_at", "is", null).not("score", "is", null)
    .in("student_id", matchedStudents.map(({ id }) => id));
  if (params.subjectId) attemptQuery = attemptQuery.eq("subject_id", params.subjectId);
  if (params.tryoutId) attemptQuery = attemptQuery.eq("tryout_id", params.tryoutId);
  const attemptResult = await attemptQuery.order("finished_at", { ascending: false });
  if (attemptResult.error) throw new Error(`Gagal mengambil ranking siswa: ${attemptResult.error.message}`);

  const source = (attemptResult.data ?? []) as unknown as RankingQueryRow[];
  const grouped = new Map<string, { student: Pick<Student, "name" | "class">; scores: number[]; correct: number; total: number; latest: RankingQueryRow }>();
  for (const item of source) {
    const student = one(item.student), tryout = one(item.tryout);
    if (!student || !tryout) continue;
    const value = Number(item.score);
    if (!Number.isFinite(value)) continue;
    const current = grouped.get(item.student_id);
    if (current) {
      current.scores.push(value); current.correct += item.correct_count; current.total += item.total_count;
    } else grouped.set(item.student_id, { student, scores: [value], correct: item.correct_count, total: item.total_count, latest: item });
  }
  const rows = [...grouped.entries()].map(([studentId, item]): RankingStudentRow => {
    const tryout = one(item.latest.tryout);
    const average = item.scores.reduce((sum, value) => sum + value, 0) / item.scores.length;
    return {
      id: item.latest.id, student_id: studentId, name: item.student.name, class: item.student.class,
      score: Number(average.toFixed(2)), correct_count: item.correct, total_count: item.total,
      attempt_count: item.scores.length, finished_at: item.latest.finished_at,
      tryout_title: tryout?.title ?? "Try Out tidak diketahui",
      subject_name: tryout ? one(tryout.subject)?.name ?? "Mapel tidak diketahui" : "Mapel tidak diketahui",
    };
  }).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, "id"));
  const total = rows.length;
  return { rows: rows.slice(start, start + pageSize), total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}
