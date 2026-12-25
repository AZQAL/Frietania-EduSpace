// lib/types.ts
// Kontrak tipe bersama — Frietania EduSpace

export type Difficulty = "easy" | "medium" | "hard";

export type TryoutType = "tryout" | "latihan" | "ujian";

export type AttemptStatus = "in_progress" | "finished";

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
  key: string; // mis. "A", "B", "C", "D"
  text: string;
}

export interface Question {
  id: string;
  subject_id: string;
  question_text: string;
  options: QuestionOption[] | Record<string, string>;
  correct_answer: string;
  explanation: string | null;
  difficulty: Difficulty | string | null;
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
  selected_answer: string | null;
  is_correct: boolean | null;
  answered_at: string;
}