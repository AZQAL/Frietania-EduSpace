import type { Difficulty, Question, QuestionOption, QuestionType } from "@/lib/types";

export type ParsedQuestion = {
  no: number;
  question_type: QuestionType;
  question_text: string;
  options: QuestionOption[];
  correct_answer: Question["correct_answer"];
  explanation?: string;
  difficulty: Difficulty;
  difficulty_label?: string;
  passage?: string;
  passage_group?: string;
  errors: string[];
};

export type ParseResult = {
  questions: ParsedQuestion[];
  errors: { no: number; message: string }[];
  summary: { total_parsed: number; total_valid: number; total_error: number };
};

export type KeyEntry = {
  no: number;
  kunci?: string;
  pembahasan?: string;
  difficulty_label?: string;
  question_type?: QuestionType;
};

export type PassageBlock = {
  group: string;
  range: [number, number];
  text: string;
};
