import "server-only";
import type { Question } from "@/lib/types";
import { createSupabaseServerClient, throwSupabaseError } from "./students-server";

export async function listQuestionsBySubject(subject_id: string): Promise<Question[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("questions").select("*")
    .eq("subject_id", subject_id).order("created_at", { ascending: false });
  if (error) throwSupabaseError(error);
  if (!data) throw new Error("Daftar bank soal tidak ditemukan setelah dimuat");
  return data as Question[];
}
