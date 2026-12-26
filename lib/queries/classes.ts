import "server-only";
import type { Class } from "@/lib/types";
import { createSupabaseServerClient, throwSupabaseError } from "./students-server";

export async function listClasses(activeOnly = false): Promise<Class[]> {
  const supabase = await createSupabaseServerClient();
  let query = supabase.from("classes").select("id,name,is_active,created_at");
  if (activeOnly) query = query.eq("is_active", true);
  const { data, error } = await query.order("name", { ascending: true });
  if (error) throwSupabaseError(error);
  return (data ?? []) as Class[];
}

export async function createClass(name: string): Promise<Class> {
  const value = name.trim();
  if (!value) throw new Error("Nama kelas wajib diisi.");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("classes").insert({ name: value, is_active: true }).select().single();
  if (error) throwSupabaseError(error);
  return data as Class;
}

export async function updateClass(id: string, input: { name: string; is_active: boolean }): Promise<Class> {
  const value = input.name.trim();
  if (!value) throw new Error("Nama kelas wajib diisi.");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("classes").update({ name: value, is_active: input.is_active }).eq("id", id).select().single();
  if (error) throwSupabaseError(error);
  return data as Class;
}

export async function deleteClass(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("classes").delete().eq("id", id);
  if (error) throwSupabaseError(error);
}
