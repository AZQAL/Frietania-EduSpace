import "server-only";
import type { Attempt, Student, Subject, Tryout } from "@/lib/types";
import { createSupabaseServerClient } from "./students-server";

export type RankingStudentRow = {
  id: string;
  student_id: string;
  name: string;
  class: string;
  score: number;
  correct_count: number;
  total_count: number;
  finished_at: string;
  tryout_title: string;
  subject_name: string;
};

export type RankingStudentsParams = {
  classFilter?: string | "all";
  search?: string;
  page?: number;
  pageSize?: number;
  subjectId?: string;
  tryoutId?: string;
};

export type RankingStudentsResult = {
  rows: RankingStudentRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

type Joined<T> = T | T[] | null;
type RankingQueryRow = Pick<Attempt, "id" | "student_id" | "correct_count" | "total_count" | "finished_at"> & {
  score: number | string;
  student: Joined<Pick<Student, "name" | "class">>;
  tryout: Joined<Pick<Tryout, "title">>;
  subject: Joined<Pick<Subject, "name">>;
};

function relationOne<T>(relation: Joined<T>): T | null {
  return Array.isArray(relation) ? relation[0] ?? null : relation;
}

export async function getRankingStudents(
  params: RankingStudentsParams = {},
): Promise<RankingStudentsResult> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 10;
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(pageSize) || pageSize < 1) {
    throw new RangeError("Parameter pagination ranking tidak valid");
  }
  const start = (page - 1) * pageSize;
  const end = start + pageSize - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) {
    throw new RangeError("Rentang pagination ranking terlalu besar");
  }

  const supabase = await createSupabaseServerClient();
  let query = supabase.from("attempts").select(
    "id, student_id, score, correct_count, total_count, finished_at, student:students(name,class), tryout:tryouts(title), subject:subjects(name)",
    { count: "exact" },
  ).eq("status", "completed").not("finished_at", "is", null).not("score", "is", null);
  if (params.classFilter && params.classFilter !== "all") query = query.eq("student.class", params.classFilter);
  if (params.search?.trim()) query = query.ilike("student.name", `%${params.search.trim()}%`);
  if (params.subjectId) query = query.eq("subject_id", params.subjectId);
  if (params.tryoutId) query = query.eq("tryout_id", params.tryoutId);

  const { data, error, count } = await query
    .order("score", { ascending: false })
    .order("finished_at", { ascending: true })
    .order("name", { ascending: true, referencedTable: "student" })
    .range(start, end);
  if (error) throw new Error(`Gagal mengambil ranking siswa: ${error.message}`);
  if (!data || count === null) throw new Error("Respons ranking siswa tidak lengkap");

  const rows = (data as unknown as RankingQueryRow[]).map((item): RankingStudentRow => {
    const student = relationOne(item.student);
    const tryout = relationOne(item.tryout);
    const subject = relationOne(item.subject);
    const score = Number(item.score);
    if (!student || !tryout || !subject || !Number.isFinite(score) || !item.finished_at) {
      throw new Error(`Data ranking attempt ${item.id} tidak lengkap atau tidak valid`);
    }
    return {
      id: item.id,
      student_id: item.student_id,
      name: student.name,
      class: student.class,
      score: Number(score.toFixed(2)),
      correct_count: item.correct_count,
      total_count: item.total_count,
      finished_at: item.finished_at,
      tryout_title: tryout.title,
      subject_name: subject.name,
    };
  });

  return { rows, total: count, page, pageSize, totalPages: Math.ceil(count / pageSize) };
}
