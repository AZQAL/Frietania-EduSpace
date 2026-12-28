export type Difficulty = "easy" | "medium" | "hard";
export type TryoutType = "latihan" | "ulangan" | "ujian";
export type AttemptStatus = "in_progress" | "completed";
export type QuestionType =
  | "single_choice" | "multiple_choice" | "true_false" | "matching" | "essay";
export type QuestionAnswerValue = string[] | Record<string, string> | null;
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
  access_token_hash?: string | null;
  token_updated_at?: string | null;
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

export interface Class {
  id: string;
  name: string;
  is_active: boolean;
  created_at: string;
}

export interface QuestionOption { key: string; text: string; }

export interface Question {
  id: string;
  subject_id: string;
  question_type: QuestionType;
  question_text: string;
  passage: string | null;
  passage_group: string | null;
  options: QuestionOption[] | Record<string, string>;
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
  class?: string | null;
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
  violation_count: number;
  is_blocked: boolean;
  blocked_at: string | null;
  blocked_reason: string | null;
  unblocked_by: string | null;
  unblocked_at: string | null;
}

export interface AttemptAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_answer: QuestionAnswerValue;
  is_correct: boolean | null;
  answered_at: string | null;
}
export interface DocxImportError { nomor: number; message: string; }
export interface DocxImportResult {
  total_parsed: number;
  total_inserted: number;
  errors: DocxImportError[];
}