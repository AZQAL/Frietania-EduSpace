import "server-only";
import type { Question, Subject, Tryout, TryoutType } from "@/lib/types";
import { createSupabaseServerClient, throwSupabaseError } from "./students-server";

export type TryoutInput = Pick<Tryout, "title" | "subject_id" | "type" | "duration_minutes" | "is_published" | "class">;
export type TryoutListItem = Tryout & { subject: Pick<Subject, "name"> | null };
export type TryoutFilters = {
  subject_id?: string;
  class?: string;
  type?: TryoutType;
  is_published?: boolean;
};

export async function listTryouts(filters: TryoutFilters = {}): Promise<TryoutListItem[]> {
  const supabase = await createSupabaseServerClient();
  let query = supabase.from("tryouts").select("*, subject:subjects(name)");
  if (filters.subject_id) query = query.eq("subject_id", filters.subject_id);
  if (filters.class) query = query.eq("class", filters.class);
  if (filters.type) query = query.eq("type", filters.type);
  if (filters.is_published !== undefined) query = query.eq("is_published", filters.is_published);
  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throwSupabaseError(error);
  if (!data) throw new Error("Daftar try out tidak ditemukan setelah dimuat");
  return data as TryoutListItem[];
}
export async function getTryoutById(id: string): Promise<Tryout | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("tryouts").select("*").eq("id", id).maybeSingle();
  if (error) throwSupabaseError(error);
  return data as Tryout | null;
}
export async function createTryout(input: TryoutInput): Promise<Tryout> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("tryouts").insert(input).select().single();
  if (error) throwSupabaseError(error);
  if (!data) throw new Error("Try out baru tidak ditemukan setelah dibuat");
  return data as Tryout;
}
export async function updateTryout(id: string, input: Partial<TryoutInput>): Promise<Tryout> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("tryouts").update(input).eq("id", id).select().single();
  if (error) throwSupabaseError(error);
  if (!data) throw new Error("Try out tidak ditemukan setelah diperbarui");
  return data as Tryout;
}
export async function deleteTryout(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("tryouts").delete().eq("id", id);
  if (error) throwSupabaseError(error);
}

export async function getTryoutQuestions(tryout_id: string): Promise<(Question & { order_no: number })[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("tryout_questions")
    .select("order_no, question:questions(*)").eq("tryout_id", tryout_id)
    .order("order_no", { ascending: true });
  if (error) throwSupabaseError(error);
  if (!data) throw new Error("Soal try out tidak ditemukan setelah dimuat");
  return (data as unknown as { order_no: number; question: Question | Question[] | null }[]).map(({ order_no, question }) => {
    const item = Array.isArray(question) ? question[0] : question;
    if (!item) throw new Error(`Soal tidak ditemukan pada try out ${tryout_id}`);
    return { ...item, order_no };
  });
}

export async function assignQuestionsToTryout(
  tryout_id: string, question_ids: string[],
): Promise<void> {
  if (question_ids.length === 0) return;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("tryout_questions").select("order_no")
    .eq("tryout_id", tryout_id).order("order_no", { ascending: false }).limit(1).maybeSingle();
  if (error) throwSupabaseError(error);
  const firstOrder = (data?.order_no ?? 0) + 1;
  const rows = question_ids.map((question_id, index) => ({ tryout_id, question_id, order_no: firstOrder + index }));
  const { error: insertError } = await supabase.from("tryout_questions").insert(rows);
  if (insertError) throwSupabaseError(insertError);
}

export async function removeQuestionFromTryout(tryout_id: string, question_id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("tryout_questions").delete()
    .eq("tryout_id", tryout_id).eq("question_id", question_id);
  if (error) throwSupabaseError(error);
}

export async function reorderTryoutQuestions(tryout_id: string, ordered_question_ids: string[]): Promise<void> {
  if (new Set(ordered_question_ids).size !== ordered_question_ids.length) {
    throw new Error("Daftar soal untuk pengurutan tidak boleh berisi duplikat");
  }
  const supabase = await createSupabaseServerClient();
  const results = await Promise.all(ordered_question_ids.map((question_id, order_no) =>
    supabase.from("tryout_questions").update({ order_no: order_no + 1 })
      .eq("tryout_id", tryout_id).eq("question_id", question_id).select("question_id").single(),
  ));
  const failed = results.find(({ error }) => error);
  if (failed?.error) throwSupabaseError(failed.error);
}
