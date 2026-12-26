"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/queries/students-server";
import {
  createTryout, deleteTryout, reorderTryoutQuestions, updateTryout,
} from "@/lib/queries/tryouts";
import { assignQuestions, removeQuestion } from "@/lib/queries/tryout-questions";
import {
  assignQuestionsSchema, createTryoutSchema, reorderSchema, updateTryoutSchema,
} from "@/lib/validators/tryout";
import { z } from "zod";

type ActionResult = { success: true } | { success: false; error: string };
const guid = z.guid();
const removeQuestionSchema = z.object({ tryout_id: guid, question_id: guid });
const publishSchema = z.object({ id: guid, is_published: z.boolean() });

async function requireTeacher() {
  const supabase = await createSupabaseServerClient();
  const { data: auth, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!auth.user) throw new Error("Sesi guru tidak ditemukan.");
  const { data: isTeacher, error: roleError } = await supabase.rpc("is_teacher");
  if (roleError) throw roleError;
  if (isTeacher !== true) throw new Error("Akses hanya untuk guru.");
}

async function run(task: () => Promise<unknown>, paths: string[] = []): Promise<ActionResult> {
  try {
    await requireTeacher();
    await task();
    paths.forEach((path) => revalidatePath(path));
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Operasi Try Out gagal." };
  }
}

function formValues(formData: FormData) {
  const duration = formData.get("duration_minutes");
  const published = formData.get("is_published");
  return {
    title: formData.get("title"),
    subject_id: formData.get("subject_id"),
    class: (formData.get("class") as string | null)?.trim() || null,
    type: formData.get("type"),
    duration_minutes: typeof duration === "string" && duration.trim() ? Number(duration) : Number.NaN,
    is_published: published === null || published === "false"
      ? false : published === "true" || published === "on" ? true : published,
  };
}

export async function createTryoutAction(formData: FormData): Promise<ActionResult> {
  return run(() => createTryout(createTryoutSchema.parse(formValues(formData))), ["/guru/tryout"]);
}

export async function updateTryoutAction(formData: FormData): Promise<ActionResult> {
  return run(async () => {
    const { id, ...values } = updateTryoutSchema.parse({ ...formValues(formData), id: formData.get("id") });
    await updateTryout(id, values);
  }, ["/guru/tryout"]);
}

export async function deleteTryoutAction(id: string): Promise<ActionResult> {
  return run(() => deleteTryout(guid.parse(id)), ["/guru/tryout"]);
}

export async function togglePublishAction(id: string, is_published: boolean): Promise<ActionResult> {
  return run(async () => {
    const values = publishSchema.parse({ id, is_published });
    await updateTryout(values.id, { is_published: values.is_published });
  }, ["/guru/tryout"]);
}

export async function assignQuestionsAction(tryout_id: string, question_ids: string[]): Promise<ActionResult> {
  return run(async () => {
    const values = assignQuestionsSchema.parse({ tryout_id, question_ids });
    await assignQuestions(values.tryout_id, values.question_ids);
  }, [`/guru/tryout/${tryout_id}`]);
}

export async function removeQuestionAction(tryout_id: string, question_id: string): Promise<ActionResult> {
  return run(async () => {
    const values = removeQuestionSchema.parse({ tryout_id, question_id });
    await removeQuestion(values.tryout_id, values.question_id);
  }, [`/guru/tryout/${tryout_id}`]);
}

export async function reorderQuestionsAction(tryout_id: string, ordered_ids: string[]): Promise<ActionResult> {
  return run(async () => {
    const values = reorderSchema.parse({ tryout_id, ordered_question_ids: ordered_ids });
    await reorderTryoutQuestions(values.tryout_id, values.ordered_question_ids);
  }, [`/guru/tryout/${tryout_id}`]);
}
