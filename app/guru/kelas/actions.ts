"use server";

import { revalidatePath } from "next/cache";
import {
  createStudent,
  deleteStudent,
  updateStudent,
} from "@/lib/queries/students";
import { createSupabaseServerClient } from "@/lib/queries/students-server";
import type { StudentInput } from "@/lib/validators";

export type StudentMutationResult =
  | { ok: true }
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
  return runMutation(() => createStudent(input));
}

export async function updateStudentAction(id: string, input: StudentInput) {
  return runMutation(() => updateStudent(id, input));
}

export async function deleteStudentAction(id: string) {
  return runMutation(() => deleteStudent(id));
}
