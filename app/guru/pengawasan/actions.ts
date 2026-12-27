"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireTeacherSession } from "@/lib/auth/session";
import { unblockAttempt } from "@/lib/queries/attempt-security";

export async function unblockBlockedAttempt(attemptId: string) {
  const parsed = z.string().guid().safeParse(attemptId);
  if (!parsed.success) return { success: false, error: "Attempt tidak valid." };
  try {
    const teacher = await requireTeacherSession();
    await unblockAttempt(parsed.data, teacher.id);
    revalidatePath("/guru/pengawasan");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Gagal membuka blokir." };
  }
}
