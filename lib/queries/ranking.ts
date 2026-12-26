import "server-only";
import { createSupabaseServerClient, throwSupabaseError } from "./students-server";

export type SubjectRankingRow = { student_id: string; name: string; class: string; score: number };
export type ClassRankingRow = { student_id: string; name: string; class: string; scores: Record<string, number>; total: number };
export type TotalSubjectRow = { subject_id: string; subject_name: string; top: { student_id: string; name: string; total: number }[] };

function avg(values: number[]) {
  const valid = values.filter(Number.isFinite);
  return valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : 0;
}

export async function getRankingBySubject(subjectId: string, studentClass?: string): Promise<SubjectRankingRow[]> {
  const supabase = await createSupabaseServerClient();
  let studentsQuery = supabase.from("students").select("id,name,class");
  if (studentClass) studentsQuery = studentsQuery.eq("class", studentClass);
  const [studentsResult, attemptsResult] = await Promise.all([
    studentsQuery,
    supabase.from("attempts").select("student_id,score").eq("status", "completed").eq("subject_id", subjectId).not("score", "is", null),
  ]);
  if (studentsResult.error) throwSupabaseError(studentsResult.error);
  if (attemptsResult.error) throwSupabaseError(attemptsResult.error);
  const scores = new Map<string, number[]>();
  for (const row of attemptsResult.data ?? []) scores.set(row.student_id, [...(scores.get(row.student_id) ?? []), Number(row.score)]);
  return (studentsResult.data ?? []).map((student) => ({
    student_id: student.id, name: student.name, class: student.class,
    score: Number(avg(scores.get(student.id) ?? []).toFixed(2)),
  })).filter((row) => scores.has(row.student_id)).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, "id"));
}

export async function getRankingByClass(studentClass: string): Promise<{ subjects: { id: string; name: string }[]; rows: ClassRankingRow[] }> {
  const supabase = await createSupabaseServerClient();
  const [studentsResult, subjectsResult, attemptsResult] = await Promise.all([
    supabase.from("students").select("id,name,class").eq("class", studentClass),
    supabase.from("subjects").select("id,name").eq("is_active", true).order("name"),
    supabase.from("attempts").select("student_id,subject_id,score").eq("status", "completed").not("score", "is", null),
  ]);
  if (studentsResult.error) throwSupabaseError(studentsResult.error);
  if (subjectsResult.error) throwSupabaseError(subjectsResult.error);
  if (attemptsResult.error) throwSupabaseError(attemptsResult.error);
  const studentIds = new Set((studentsResult.data ?? []).map((student) => student.id));
  const values = new Map<string, Map<string, number[]>>();
  for (const attempt of attemptsResult.data ?? []) {
    if (!studentIds.has(attempt.student_id)) continue;
    const subjectValues = values.get(attempt.student_id) ?? new Map();
    subjectValues.set(attempt.subject_id, [...(subjectValues.get(attempt.subject_id) ?? []), Number(attempt.score)]);
    values.set(attempt.student_id, subjectValues);
  }
  const rows = (studentsResult.data ?? []).map((student) => {
    const subjectValues = values.get(student.id) ?? new Map();
    const scores: Record<string, number> = Object.fromEntries((subjectsResult.data ?? []).map((subject) =>
      [subject.id, Number(avg(subjectValues.get(subject.id) ?? []).toFixed(2))]));
    const total = Number(Object.values(scores).reduce((a, b) => a + b, 0).toFixed(2));
    return { student_id: student.id, name: student.name, class: student.class, scores, total };
  }).filter((row) => row.total > 0).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, "id"));
  return { subjects: subjectsResult.data ?? [], rows };
}

export async function getRankingTotalBySubject(studentClass: string): Promise<TotalSubjectRow[]> {
  const supabase = await createSupabaseServerClient();
  const [studentsResult, subjectsResult, attemptsResult] = await Promise.all([
    supabase.from("students").select("id,name,class").eq("class", studentClass),
    supabase.from("subjects").select("id,name").eq("is_active", true).order("name"),
    supabase.from("attempts").select("student_id,subject_id,score").eq("status", "completed").not("score", "is", null),
  ]);
  if (studentsResult.error || subjectsResult.error || attemptsResult.error) throw new Error("Gagal mengambil ranking per mapel");
  const students = new Map((studentsResult.data ?? []).map((student) => [student.id, student.name]));
  return (subjectsResult.data ?? []).map((subject) => {
    const totals = new Map<string, number>();
    for (const attempt of attemptsResult.data ?? []) {
      if (attempt.subject_id !== subject.id || !students.has(attempt.student_id)) continue;
      totals.set(attempt.student_id, (totals.get(attempt.student_id) ?? 0) + Number(attempt.score));
    }
    const top = [...totals].map(([student_id, total]) => ({
      student_id, name: students.get(student_id) ?? "-", total: Number(total.toFixed(2)),
    })).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name, "id")).slice(0, 5);
    return { subject_id: subject.id, subject_name: subject.name, top };
  });
}
