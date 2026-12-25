import "server-only";
import type { Subject } from "@/lib/types";
import { createSupabaseServerClient, throwSupabaseError } from "./students-server";

export async function listSubjects(): Promise<Subject[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("subjects").select("*")
    .eq("is_active", true).order("name", { ascending: true });
  if (error) throwSupabaseError(error);
  if (!data) throw new Error("Daftar mapel tidak ditemukan setelah dimuat");
  return data as Subject[];
}
