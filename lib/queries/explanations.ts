import "server-only";
import type { Question, Subject, Tryout } from "@/lib/types";
import { createSupabaseServerClient } from "./students-server";

export type QuestionExplanationRow = Pick<Question,
  "id" | "subject_id" | "question_text" | "question_type" | "options" | "correct_answer" |
  "explanation" | "difficulty" | "difficulty_label" | "passage" | "passage_group" | "created_at"
> & { subject_name: string; tryout_title?: string };
export type ExplanationParams = {
  subjectId?: string | "all"; tryoutId?: string | "all";
  difficulty?: "all" | "easy" | "medium" | "hard"; search?: string;
  page?: number; pageSize?: number;
};
export type ExplanationResult = {
  rows: QuestionExplanationRow[]; total: number; page: number; pageSize: number; totalPages: number;
};
type Joined<T> = T | T[] | null;
type QueryRow = Question & {
  subject: Joined<Pick<Subject, "name">>;
  tryout_questions?: Joined<{ tryout: Joined<Pick<Tryout, "title">> }>;
};

function one<T>(value: Joined<T>): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

export async function getQuestionsWithExplanation(params: ExplanationParams = {}): Promise<ExplanationResult> {
  const page = params.page ?? 1, pageSize = params.pageSize ?? 10;
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(pageSize) || pageSize < 1) {
    throw new RangeError("Parameter pagination pembahasan tidak valid");
  }
  const start = (page - 1) * pageSize, end = start + pageSize - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) throw new RangeError("Rentang pagination pembahasan terlalu besar");
  const subjectId = params.subjectId && params.subjectId !== "all" ? params.subjectId : undefined;
  const tryoutId = params.tryoutId && params.tryoutId !== "all" ? params.tryoutId : undefined;
  const supabase = await createSupabaseServerClient();
  const tryoutJoin = tryoutId ? ", tryout_questions!inner(tryout_id, tryout:tryouts(title))" : "";
  let query = supabase.from("questions").select(
    `id, subject_id, question_text, question_type, options, correct_answer, explanation, difficulty, difficulty_label, passage, passage_group, created_at, subject:subjects!inner(name)${tryoutJoin}`,
    { count: "exact" },
  );
  if (subjectId) query = query.eq("subject_id", subjectId);
  if (tryoutId) query = query.eq("tryout_questions.tryout_id", tryoutId);
  if (params.search?.trim()) query = query.ilike("question_text", `%${params.search.trim()}%`);
  if (params.difficulty && params.difficulty !== "all") {
    const labels = { easy: ["MUDAH"], medium: ["SEDANG"], hard: ["SULIT", "HOTS"] }[params.difficulty];
    query = query.or([`difficulty.eq.${params.difficulty}`, ...labels.map((label) => `difficulty_label.ilike.${label}`)].join(","));
  }
  // Keep a consistent subject-first, newest-question order, including tryout-filtered results.
  const { data, error, count } = await query.order("name", { ascending: true, referencedTable: "subject" })
    .order("created_at", { ascending: false }).range(start, end);
  if (error) throw new Error(`Gagal mengambil pembahasan soal: ${error.message}`);
  if (!data || count === null) throw new Error("Respons pembahasan soal tidak lengkap");
  const rows = (data as unknown as QueryRow[]).map((item): QuestionExplanationRow => {
    const { subject: subjectRelation, tryout_questions: links, ...question } = item;
    const subject = one(subjectRelation);
    const link = one(links);
    const tryout = link ? one(link.tryout) : null;
    if (!subject || (tryoutId && !tryout)) throw new Error(`Relasi pembahasan soal ${item.id} tidak lengkap`);
    return { ...question, subject_name: subject.name, ...(tryout ? { tryout_title: tryout.title } : {}) };
  });
  return { rows, total: count, page, pageSize, totalPages: Math.ceil(count / pageSize) };
}
