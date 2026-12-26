import "server-only";
import type { Subject } from "@/lib/types";
import { subjectIdSchema, subjectSchema, updateSubjectSchema, type SubjectInput, type UpdateSubjectInput } from "./subjects.schema";
import { createSupabaseServerClient, StudentQueryError, throwSupabaseError } from "./students-server";

export type SubjectDeleteResult =
  | { success: true }
  | { success: false; code: "INVALID_ID" | "SUBJECT_IN_USE" | "DELETE_FAILED"; message: string };

export async function listSubjects(): Promise<Subject[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("subjects")
    .select("id, name, code, is_active, created_at")
    .order("name", { ascending: true });
  if (error) throwSupabaseError(error);
  if (!data) throw new Error("Daftar mapel tidak ditemukan setelah dimuat");
  return data as Subject[];
}

export async function createSubject(input: SubjectInput): Promise<Subject> {
  const values = subjectSchema.parse(input);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("subjects")
    .insert({ ...values, is_active: true }).select().single();
  if (error) throwSupabaseError(error);
  if (!data) throw new StudentQueryError("Mapel baru tidak ditemukan setelah dibuat", "EMPTY_RESPONSE");
  return data as Subject;
}

export async function updateSubject(id: string, input: UpdateSubjectInput): Promise<Subject> {
  const subjectId = subjectIdSchema.parse(id);
  const values = updateSubjectSchema.parse(input);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("subjects")
    .update(values).eq("id", subjectId).select().single();
  if (error) throwSupabaseError(error);
  if (!data) throw new StudentQueryError("Mapel tidak ditemukan setelah diperbarui", "EMPTY_RESPONSE");
  return data as Subject;
}

export async function deleteSubject(id: string): Promise<SubjectDeleteResult> {
  const parsedId = subjectIdSchema.safeParse(id);
  if (!parsedId.success) return { success: false, code: "INVALID_ID", message: "ID mapel tidak valid." };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("subjects").delete().eq("id", parsedId.data);
  if (!error) return { success: true };
  if (error.code === "23503") return {
    success: false,
    code: "SUBJECT_IN_USE",
    message: "Mapel tidak dapat dihapus karena masih digunakan oleh tryout atau soal.",
  };
  return { success: false, code: "DELETE_FAILED", message: error.message || "Gagal menghapus mapel." };
}
