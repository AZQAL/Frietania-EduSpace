"use server";

import { revalidatePath } from "next/cache";
import {
  createStudent,
  deleteStudent,
  updateStudent,
  updateStudentToken,
} from "@/lib/queries/students";
import { createSupabaseServerClient } from "@/lib/queries/students-server";
import type { StudentInput } from "@/lib/validators";

export type StudentMutationResult =
  | { ok: true; token?: string }
  | { ok: false; message: string; code?: string; flag?: "DUPLICATE" };

async function runMutation(mutation: () => Promise<unknown>): Promise<StudentMutationResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (!data.user) throw new Error("Sesi guru tidak ditemukan.");
    const { data: isTeacher, error: roleError } = await supabase.rpc("is_teacher");
    if (roleError) throw roleError;
    if (isTeacher !== true) throw new Error("Akses hanya untuk guru.");
    await mutation();
    revalidatePath("/guru/kelas");
    return { ok: true };
  } catch (error) {
    const details = error && typeof error === "object"
      ? error as { message?: unknown; code?: unknown; flag?: unknown }
      : {};
    return {
      ok: false,
      message: typeof details.message === "string" ? details.message : "Operasi siswa gagal.",
      code: typeof details.code === "string" ? details.code : undefined,
      flag: details.flag === "DUPLICATE" ? "DUPLICATE" : undefined,
    };
  }
}

export async function createStudentAction(input: StudentInput) {
  let token = "";
  const result = await runMutation(async () => { const created = await createStudent(input); token = created.token; });
  return result.ok ? { ok: true as const, token } : result;
}

export async function updateStudentAction(id: string, input: StudentInput) {
  let token = "";
  const result = await runMutation(async () => { const updated = await updateStudent(id, input); token = updated.token; });
  return result.ok ? { ok: true as const, token: token || undefined } : result;
}

export async function deleteStudentAction(id: string) {
  return runMutation(() => deleteStudent(id));
}

export async function generateStudentTokenAction(id: string, newToken?: string) {
  let token = "";
  const result = await runMutation(async () => { const updated = await updateStudentToken(id, newToken); token = updated.token; });
  return result.ok ? { ok: true as const, token } : result;
}
