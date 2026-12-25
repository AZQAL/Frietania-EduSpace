import type { Student } from "@/lib/types";
import { studentSchema, type StudentInput } from "@/lib/validators";
import { createSupabaseServerClient, throwSupabaseError, StudentQueryError } from "./students-server";

export type StudentListParams = {
  search?: string;
  classFilter?: string;
  page: number;
  pageSize: 10 | 25 | 50;
};

export type StudentListResult = { data: Student[]; total: number };

export async function listStudents({
  search,
  classFilter,
  page,
  pageSize,
}: StudentListParams): Promise<StudentListResult> {
  if (!Number.isInteger(page) || page < 1 || ![10, 25, 50].includes(pageSize)) {
    throw new StudentQueryError("Parameter pagination tidak valid", "INVALID_PAGINATION");
  }

  const supabase = await createSupabaseServerClient();
  let query = supabase.from("students").select("*", { count: "exact" });
  if (search?.trim()) query = query.ilike("name", `%${search.trim()}%`);
  if (classFilter) query = query.eq("class", classFilter);

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);
  if (error) throwSupabaseError(error);
  if (!data || count === null) {
    throw new StudentQueryError("Respons daftar siswa tidak lengkap", "EMPTY_RESPONSE");
  }
  return { data: data as Student[], total: count };
}

export async function listClasses(): Promise<string[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("students")
    .select("class")
    .order("class", { ascending: true });
  if (error) throwSupabaseError(error);
  if (!data) throw new StudentQueryError("Respons daftar kelas kosong", "EMPTY_RESPONSE");
  return [...new Set(data.map((row) => row.class))];
}

export async function createStudent(input: StudentInput): Promise<Student> {
  const values = studentSchema.parse(input);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("students").insert(values).select().single();
  if (error) throwSupabaseError(error);
  if (!data) throw new StudentQueryError("Respons siswa baru kosong", "EMPTY_RESPONSE");
  return data as Student;
}

export async function updateStudent(id: string, input: StudentInput): Promise<Student> {
  const values = studentSchema.parse(input);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("students")
    .update(values)
    .eq("id", id)
    .select()
    .single();
  if (error) throwSupabaseError(error);
  if (!data) throw new StudentQueryError("Respons pembaruan siswa kosong", "EMPTY_RESPONSE");
  return data as Student;
}

export async function deleteStudent(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("students").delete().eq("id", id);
  if (error) throwSupabaseError(error);
}
