import "server-only";
import type { Difficulty, Question, QuestionType } from "@/lib/types";
import { createSupabaseServerClient, throwSupabaseError } from "./students-server";

export type QuestionFilters = {
  subject_id?: string;
  difficulty?: Difficulty;
  question_type?: QuestionType;
  search?: string;
};
export type QuestionInsert = Pick<Question, "subject_id" | "question_text" | "options" | "correct_answer"> &
  Partial<Pick<Question, "question_type" | "passage" | "passage_group" | "explanation" | "difficulty" | "difficulty_label">>;
export type QuestionInput = QuestionInsert;

async function teacherContext() {
  const supabase = await createSupabaseServerClient();
  const { data: auth, error } = await supabase.auth.getUser();
  if (error) throw error;
  if (!auth.user?.email) throw new Error("Sesi guru tidak ditemukan.");
  const { data: teacher, error: profileError } = await supabase.from("teachers")
    .select("id").eq("email", auth.user.email).maybeSingle();
  if (profileError) throwSupabaseError(profileError);
  if (!teacher) throw new Error("Profil guru tidak ditemukan.");
  return { supabase, teacherId: teacher.id };
}

export async function listQuestions(filters: QuestionFilters = {}): Promise<Question[]> {
  const supabase = await createSupabaseServerClient();
  let query = supabase.from("questions").select("*");
  if (filters.subject_id) query = query.eq("subject_id", filters.subject_id);
  if (filters.difficulty) query = query.eq("difficulty", filters.difficulty);
  if (filters.question_type) query = query.eq("question_type", filters.question_type);
  if (filters.search?.trim()) query = query.ilike("question_text", `%${filters.search.trim()}%`);
  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throwSupabaseError(error);
  if (!data) throw new Error("Daftar bank soal tidak ditemukan setelah dimuat");
  return data as Question[];
}

export async function getQuestionById(id: string): Promise<Question | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("questions").select("*").eq("id", id).maybeSingle();
  if (error) throwSupabaseError(error);
  return data as Question | null;
}

export async function createQuestion(input: QuestionInput): Promise<Question> {
  const { supabase, teacherId } = await teacherContext();
  const { data, error } = await supabase.from("questions")
    .insert({ ...input, created_by: teacherId }).select().single();
  if (error) throwSupabaseError(error);
  if (!data) throw new Error("Soal baru tidak ditemukan setelah dibuat");
  return data as Question;
}

export async function updateQuestion(id: string, input: Partial<QuestionInput>): Promise<Question> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("questions").update(input).eq("id", id).select().single();
  if (error) throwSupabaseError(error);
  if (!data) throw new Error("Soal tidak ditemukan setelah diperbarui");
  return data as Question;
}

export async function deleteQuestion(id: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("questions").delete().eq("id", id);
  if (error) throwSupabaseError(error);
}

export async function listQuestionsBySubject(subject_id: string): Promise<Question[]> {
  return listQuestions({ subject_id });
}

export async function bulkInsertQuestions(rows: QuestionInsert[]): Promise<{
  inserted: number;
  insertedIds: string[];
  errors: { index: number; message: string }[];
}> {
  if (rows.length === 0) return { inserted: 0, insertedIds: [], errors: [] };
  const { supabase, teacherId } = await teacherContext();
  const errors: { index: number; message: string }[] = [];
  const insertedIds: string[] = [];
  for (let index = 0; index < rows.length; index += 8) {
    const results = await Promise.all(rows.slice(index, index + 8).map(async (row, offset) => {
      const { data, error } = await supabase.from("questions")
        .insert({ ...row, created_by: teacherId }).select("id").single();
      if (error) return { index: index + offset, message: error.message };
      if (!data) return { index: index + offset, message: "ID soal tidak ditemukan setelah dibuat." };
      return { id: data.id };
    }));
    for (const result of results) {
      if ("id" in result) insertedIds.push(result.id);
      else errors.push(result);
    }
  }
  return { inserted: insertedIds.length, insertedIds, errors };
}
