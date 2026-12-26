"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/queries/students-server";
import { createSubject, deleteSubject, updateSubject } from "@/lib/queries/subjects";
import type { UpdateSubjectInput } from "@/lib/queries/subjects.schema";

export type SubjectMutationResult =
  | { ok: true }
  | { ok: false; code?: "SUBJECT_IN_USE" | "INVALID_ID" | "DELETE_FAILED"; message: string };

async function runMutation(mutation: () => Promise<unknown>): Promise<SubjectMutationResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (!data.user) throw new Error("Sesi guru tidak ditemukan.");
    const { data: isTeacher, error: roleError } = await supabase.rpc("is_teacher");
    if (roleError) throw roleError;
    if (isTeacher !== true) throw new Error("Akses hanya untuk guru.");
    await mutation();
    revalidatePath("/guru/mapel");
    return { ok: true };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Operasi mapel gagal." };
  }
}

export async function createSubjectAction(input: UpdateSubjectInput) {
  return runMutation(() => createSubject({ name: input.name, code: input.code }));
}

export async function updateSubjectAction(id: string, input: UpdateSubjectInput) {
  return runMutation(() => updateSubject(id, input));
}

export async function deleteSubjectAction(id: string): Promise<SubjectMutationResult> {
  const result = await runMutation(async () => {
    const deleted = await deleteSubject(id);
    if (!deleted.success) throw Object.assign(new Error(deleted.message), { code: deleted.code });
  });
  if (!result.ok) {
    const code = /23503|SUBJECT_IN_USE|masih dipakai/i.test(result.message) ? "SUBJECT_IN_USE" : undefined;
    return { ok: false, code, message: code === "SUBJECT_IN_USE" ? "Mapel masih dipakai tryout/soal." : result.message };
  }
  return result;
}
