// lib/types.ts
// Kontrak tipe bersama — Frietania EduSpace (Revisi Fase 3)

export type Difficulty = "easy" | "medium" | "hard";

// Sesuaikan dengan constraint DB: gunakan "latihan" | "ulangan" | "ujian"
export type TryoutType = "latihan" | "ulangan" | "ujian";

// Sesuaikan dengan constraint DB: "in_progress" | "completed"
export type AttemptStatus = "in_progress" | "completed";

export type QuestionType =
  | "single_choice"
  | "multiple_choice"
  | "true_false"
  | "matching"
  | "essay";

export type QuestionAnswerValue =
  | string[]                      // single_choice, multiple_choice
  | Record<string, string>        // true_false, matching
  | null;

export interface Teacher {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface Student {
  id: string;
  name: string;
  class: string;
  created_at: string;
  updated_at: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  is_active: boolean;
  created_at: string;
}

export interface QuestionOption {
  key: string; // "A", "B", "C", "D", dst.
  text: string;
}

export interface Question {
  id: string;
  subject_id: string;
  question_type: QuestionType;
  question_text: string;
  passage: string | null;
  passage_group: string | null;
  options: QuestionOption[];
  correct_answer: string[] | Record<string, string>;
  explanation: string | null;
  difficulty: Difficulty | string | null;
  difficulty_label: string | null; // MUDAH | SEDANG | SULIT | HOTS
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Tryout {
  id: string;
  title: string;
  subject_id: string;
  type: TryoutType | string;
  duration_minutes: number;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Attempt {
  id: string;
  student_id: string;
  tryout_id: string;
  subject_id: string;
  started_at: string;
  finished_at: string | null;
  status: AttemptStatus | string;
  score: number | null;
  correct_count: number;
  total_count: number;
}

export interface AttemptAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_answer: QuestionAnswerValue;
  is_correct: boolean | null;
  answered_at: string | null;
}

// (Opsional, untuk Fase 3 impor DOCX)
export interface DocxImportError {
  nomor: number;
  message: string;
}

export interface DocxImportResult {
  total_parsed: number;
  total_inserted: number;
  errors: DocxImportError[];
}