"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createQuestion, deleteQuestion, updateQuestion, type QuestionInput } from "@/lib/queries/questions";
import { createSupabaseServerClient } from "@/lib/queries/students-server";
import { createQuestionSchema, updateQuestionSchema, type CreateQuestionInput, type UpdateQuestionInput } from "@/lib/validators/question";

type ActionResult = { success: true } | { success: false; error: string };

function readPayload(formData: FormData): { success: true; value: unknown } | { success: false; error: string } {
  const payload = formData.get("payload");
  if (typeof payload !== "string") return { success: false, error: "Data soal tidak ditemukan." };
  try {
    const value: unknown = JSON.parse(payload);
    return { success: true, value };
  } catch {
    return { success: false, error: "Data soal tidak valid." };
  }
}

async function runMutation(mutation: () => Promise<unknown>): Promise<ActionResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: auth, error } = await supabase.auth.getUser();
    if (error) throw error;
    if (!auth.user) throw new Error("Sesi guru tidak ditemukan.");
    const { data: isTeacher, error: roleError } = await supabase.rpc("is_teacher");
    if (roleError) throw roleError;
    if (isTeacher !== true) throw new Error("Akses hanya untuk guru.");
    await mutation();
    revalidatePath("/guru/bank-soal");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Operasi soal gagal." };
  }
}

function createInput(input: CreateQuestionInput): QuestionInput {
  if (input.question_type === "essay") {
    const { correct_answer, ...fields } = input;
    return { ...fields, options: {}, correct_answer: correct_answer ? { rubric: correct_answer } : {} };
  }
  return input;
}

function updateInput(input: UpdateQuestionInput): { id: string; fields: Partial<QuestionInput> } {
  const { id, ...fields } = input;
  if (fields.question_type === "essay") {
    return { id, fields: { ...fields, options: {}, correct_answer: { rubric: fields.correct_answer ?? "" } } };
  }
  return { id, fields };
}

export async function createQuestionAction(formData: FormData): Promise<ActionResult> {
  const payload = readPayload(formData);
  if (!payload.success) return { success: false, error: payload.error };
  const parsed = createQuestionSchema.safeParse(payload.value);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Data soal tidak valid." };
  return runMutation(() => createQuestion(createInput(parsed.data)));
}

export async function updateQuestionAction(formData: FormData): Promise<ActionResult> {
  const payload = readPayload(formData);
  if (!payload.success) return { success: false, error: payload.error };
  const parsed = updateQuestionSchema.safeParse(payload.value);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Data soal tidak valid." };
  const { id, fields } = updateInput(parsed.data);
  return runMutation(() => updateQuestion(id, fields));
}

export async function deleteQuestionAction(id: string): Promise<ActionResult> {
  const parsed = z.string().uuid().safeParse(id);
  if (!parsed.success) return { success: false, error: "ID soal tidak valid." };
  return runMutation(() => deleteQuestion(parsed.data));
}
