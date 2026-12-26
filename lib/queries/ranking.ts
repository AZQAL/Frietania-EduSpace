import "server-only";
import type { Attempt, Student, Subject, Tryout } from "@/lib/types";
import { createSupabaseServerClient } from "./students-server";

export type RankingStudentRow = {
  id: string; student_id: string; name: string; class: string; score: number;
  correct_count: number; total_count: number; finished_at: string | null;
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
  const start = (page - 1) * pageSize, end = start + pageSize - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) throw new RangeError("Rentang pagination ranking terlalu besar");

  const supabase = await createSupabaseServerClient();
  let query = supabase.from("attempts").select(
    "id, student_id, subject_id, score, correct_count, total_count, finished_at, status, student:students(name,class), tryout:tryouts(title, subject:subjects(name))",
    { count: "exact" },
  ).or("status.eq.finished,status.eq.completed,finished_at.not.is.null,score.not.is.null");
  if (params.classFilter && params.classFilter !== "all") query = query.eq("student.class", params.classFilter);
  if (params.search?.trim()) query = query.ilike("student.name", `%${params.search.trim()}%`);
  if (params.subjectId) query = query.eq("subject_id", params.subjectId);
  if (params.tryoutId) query = query.eq("tryout_id", params.tryoutId);

  const { data, error, count } = await query
    .order("score", { ascending: false, nullsFirst: false })
    .order("finished_at", { ascending: true, nullsFirst: false })
    .order("name", { ascending: true, referencedTable: "student" }).range(start, end);
  if (error) throw new Error(`Gagal mengambil ranking siswa: ${error.message}`);
  if (!data || count === null) throw new Error("Respons ranking siswa tidak lengkap");

  const source = data as unknown as RankingQueryRow[];
  const subjectIds = [...new Set(source.map((row) => row.subject_id).filter((id): id is string => Boolean(id)))];
  const subjectNames = new Map<string, string>();
  if (subjectIds.length) {
    const { data: subjects, error: subjectError } = await supabase.from("subjects").select("id,name").in("id", subjectIds);
    if (subjectError) throw new Error(`Gagal memuat fallback mapel ranking: ${subjectError.message}`);
    for (const subject of subjects ?? []) subjectNames.set(subject.id, subject.name);
  }
  const rows = source.map((item): RankingStudentRow | null => {
    const student = one(item.student), tryout = one(item.tryout);
    if (!student || !tryout) return null;
    const value = Number(item.score);
    return {
      id: item.id, student_id: item.student_id, name: student.name, class: student.class,
      score: Number.isFinite(value) ? Number(value.toFixed(2)) : 0,
      correct_count: item.correct_count, total_count: item.total_count, finished_at: item.finished_at,
      tryout_title: tryout.title,
      subject_name: one(tryout.subject)?.name ?? (item.subject_id ? subjectNames.get(item.subject_id) : undefined) ?? "Mapel tidak diketahui",
    };
  }).filter((row): row is RankingStudentRow => row !== null);
  return { rows, total: count, page, pageSize, totalPages: Math.ceil(count / pageSize) };
}
