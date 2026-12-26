import "server-only";
import type { Attempt, Student, Subject, Tryout } from "@/lib/types";
import { createSupabaseServerClient } from "./students-server";
export type HistoryAttemptRow = {
  id: string;
  student_name: string;
  class: string;
  tryout_title: string;
  subject_name: string;
  status: "completed" | "in_progress";
  score: number | null;
  correct_count: number;
  total_count: number;
  started_at: string;
  finished_at: string | null;
};
export type AttemptHistoryResult = {
  rows: HistoryAttemptRow[]; total: number; page: number; pageSize: number; totalPages: number;
};
export type AttemptHistoryParams = {
  classFilter?: string | "all"; subjectId?: string | "all";
  dateFrom?: string; dateTo?: string; search?: string;
  page?: number; pageSize?: number; status?: "all" | "finished" | "in_progress";
};
type Joined<T> = T | T[] | null;
type QueryRow = Pick<Attempt, "id" | "started_at" | "finished_at" | "status" | "correct_count" | "total_count"> & {
  score: number | string | null;
  student: Joined<Pick<Student, "name" | "class">>;
  tryout: Joined<Pick<Tryout, "title">>;
  subject: Joined<Pick<Subject, "name">>;
};

function one<T>(value: Joined<T>): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}
function dateBound(value: string, end: boolean) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T${end ? "23:59:59.999" : "00:00:00.000"}Z` : value;
}
function safeScore(value: number | string | null) {
  if (value === null) return null;
  const score = Number(value); return Number.isFinite(score) ? Number(score.toFixed(2)) : 0;
}
export async function getAttemptHistory(params: AttemptHistoryParams = {}): Promise<AttemptHistoryResult> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 10;
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(pageSize) || pageSize < 1) throw new RangeError("Parameter pagination riwayat tidak valid");
  const start = (page - 1) * pageSize, end = start + pageSize - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) throw new RangeError("Rentang pagination riwayat terlalu besar");
  const supabase = await createSupabaseServerClient();
  let query = supabase.from("attempts").select(
    "id, student_id, tryout_id, subject_id, started_at, finished_at, status, score, correct_count, total_count, student:students(name,class), tryout:tryouts(title), subject:subjects(name)",
    { count: "exact" },
  );
  if (params.classFilter && params.classFilter !== "all") {
    const classStudents = await supabase.from("students").select("id").eq("class", params.classFilter);
    if (classStudents.error) throw new Error(`Gagal memfilter kelas riwayat: ${classStudents.error.message}`);
    const classStudentIds = (classStudents.data ?? []).map(({ id }) => id);
    if (!classStudentIds.length) return { rows: [], total: 0, page, pageSize, totalPages: 0 }; query = query.in("student_id", classStudentIds);
  }
  if (params.subjectId && params.subjectId !== "all") query = query.eq("subject_id", params.subjectId);
  if (params.dateFrom) query = query.gte("finished_at", dateBound(params.dateFrom, false));
  if (params.dateTo) query = query.lte("finished_at", dateBound(params.dateTo, true));
  if (params.status === "finished") query = query.eq("status", "completed").not("finished_at", "is", null);
  if (params.status === "in_progress") query = query.eq("status", "in_progress");

  if (params.search?.trim()) {
    const pattern = `%${params.search.trim()}%`;
    const [students, tryouts] = await Promise.all([
      supabase.from("students").select("id").ilike("name", pattern),
      supabase.from("tryouts").select("id").ilike("title", pattern),
    ]);
    if (students.error) throw new Error(`Gagal mencari siswa riwayat: ${students.error.message}`);
    if (tryouts.error) throw new Error(`Gagal mencari tryout riwayat: ${tryouts.error.message}`);
    const studentIds = (students.data ?? []).map(({ id }) => id);
    const tryoutIds = (tryouts.data ?? []).map(({ id }) => id);
    if (!studentIds.length && !tryoutIds.length) return { rows: [], total: 0, page, pageSize, totalPages: 0 };
    if (studentIds.length && tryoutIds.length) query = query.or(`student_id.in.(${studentIds.join(",")}),tryout_id.in.(${tryoutIds.join(",")})`);
    else if (studentIds.length) query = query.in("student_id", studentIds);
    else query = query.in("tryout_id", tryoutIds);
  }

  const { data, error, count } = await query.order("finished_at", { ascending: false, nullsFirst: false })
    .order("started_at", { ascending: false }).range(start, end);
  if (error) throw new Error(`Gagal mengambil riwayat nilai: ${error.message}`);
  if (!data || count === null) throw new Error("Respons riwayat nilai tidak lengkap");
  const source = (data as unknown as QueryRow[]).filter((item) =>
    !params.classFilter || params.classFilter === "all" || Boolean(one(item.student)));
  const rows = source.map((item): HistoryAttemptRow => {
    const student = one(item.student), tryout = one(item.tryout), subject = one(item.subject);
    return {
      id: item.id, student_name: student?.name ?? "(Siswa dihapus)", class: student?.class ?? "-",
      tryout_title: tryout?.title ?? "(Tryout dihapus)", subject_name: subject?.name ?? "-",
      status: item.finished_at && item.status === "completed" ? "completed" : "in_progress",
      score: safeScore(item.score),
      correct_count: item.correct_count, total_count: item.total_count,
      started_at: item.started_at, finished_at: item.finished_at,
    };
  });
  return { rows, total: count, page, pageSize, totalPages: Math.ceil(count / pageSize) };
}
