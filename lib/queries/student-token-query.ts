import type { SupabaseClient } from "@supabase/supabase-js";
import type { Student } from "@/lib/types";
import { generateStudentToken, hashStudentToken } from "@/lib/auth/student-token";
import { createSupabaseServerClient, StudentQueryError, throwSupabaseError } from "./students-server";

async function uniqueToken(supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const token = generateStudentToken(6), hash = hashStudentToken(token);
    const existing = await supabase.from("students").select("id").eq("access_token_hash", hash).maybeSingle();
    if (!existing.error && !existing.data) return { token, hash };
  }
  throw new StudentQueryError("Token unik tidak dapat dibuat", "TOKEN_GENERATION_FAILED");
}
export async function updateStudentToken(id: string, newToken?: string) {
  const supabase = await createSupabaseServerClient();
  const value = newToken?.trim().toUpperCase();
  const generated = value ? { token: value, hash: hashStudentToken(value) } : await uniqueToken(supabase);
  const { data, error } = await supabase.from("students").update({
    access_token_hash: generated.hash, token_updated_at: new Date().toISOString(),
  }).eq("id", id).select().single();
  if (error) throwSupabaseError(error);
  if (!data) throw new StudentQueryError("Siswa tidak ditemukan", "EMPTY_RESPONSE");
  return { student: data as Student, token: generated.token };
}
export async function findStudentByToken(token: string, client?: SupabaseClient, name?: string, studentClass?: string): Promise<Student | null> {
  const supabase = client ?? await createSupabaseServerClient();
  let query = supabase.from("students").select("*").eq("access_token_hash", hashStudentToken(token));
  if (name) query = query.ilike("name", name.trim());
  if (studentClass) query = query.eq("class", studentClass.trim());
  const { data, error } = await query.maybeSingle();
  if (error) throwSupabaseError(error);
  return data as Student | null;
}
