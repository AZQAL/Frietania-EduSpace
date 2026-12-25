"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { deleteQuestion } from "@/lib/queries/questions";
import { createSupabaseServerClient } from "@/lib/queries/students-server";

export type DeleteQuestionResult = { success: true } | { success: false; error: string };

export async function deleteQuestionAction(id: string): Promise<DeleteQuestionResult> {
  try {
    const questionId = z.string().uuid().parse(id);
    const supabase = await createSupabaseServerClient();
    const { data: auth, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (!auth.user) throw new Error("Sesi guru tidak ditemukan.");
    const { data: isTeacher, error: roleError } = await supabase.rpc("is_teacher");
    if (roleError) throw roleError;
    if (isTeacher !== true) throw new Error("Akses hanya untuk guru.");
    await deleteQuestion(questionId);
    revalidatePath("/guru/bank-soal");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Gagal menghapus soal." };
  }
}
