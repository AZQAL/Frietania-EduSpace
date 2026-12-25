"use server";

import { revalidatePath } from "next/cache";
import { createTryout, deleteTryout, updateTryout } from "@/lib/queries/tryouts";
import { createTryoutSchema, updateTryoutSchema } from "@/lib/validators/tryout";

export async function createTryoutAction(input: unknown): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    const values = createTryoutSchema.parse(input);
    await createTryout(values);
    revalidatePath("/guru/tryout");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Gagal membuat Try Out.",
    };
  }
}

export async function deleteTryoutAction(id: string): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    await deleteTryout(id);
    revalidatePath("/guru/tryout");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Gagal menghapus Try Out.",
    };
  }
}

export async function updateTryoutAction(input: unknown): Promise<{ ok: true } | { ok: false; message: string }> {
  try {
    const { id, ...values } = updateTryoutSchema.parse(input);
    await updateTryout(id, values);
    revalidatePath("/guru/tryout");
    revalidatePath(`/guru/tryout/${id}`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Gagal memperbarui Try Out.",
    };
  }
}
