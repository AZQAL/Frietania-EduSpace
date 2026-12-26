"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/queries/students-server";
import { createClass, deleteClass, updateClass } from "@/lib/queries/classes";

type Result = { success: true } | { success: false; error: string };
async function run(task: () => Promise<unknown>): Promise<Result> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (!data.user) throw new Error("Sesi guru tidak ditemukan.");
    const { data: teacher, error: roleError } = await supabase.rpc("is_teacher");
    if (roleError) throw roleError;
    if (teacher !== true) throw new Error("Akses hanya untuk guru.");
    await task(); revalidatePath("/guru/master-kelas");
    return { success: true };
  } catch (error) { return { success: false, error: error instanceof Error ? error.message : "Operasi kelas gagal." }; }
}
export async function createMasterClass(name: string) {
  return run(() => createClass(z.string().trim().min(1).parse(name)));
}
export async function updateMasterClass(id: string, name: string, is_active: boolean) {
  return run(() => updateClass(z.guid().parse(id), { name: z.string().trim().min(1).parse(name), is_active }));
}
export async function deleteMasterClass(id: string) {
  return run(() => deleteClass(z.guid().parse(id)));
}
