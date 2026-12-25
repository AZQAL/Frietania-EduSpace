import mammoth from "mammoth";
import { createQuestionSchema } from "@/lib/validators/question";
import { parseMode1 } from "./parser-mode1";
import { parseMode2 } from "./parser-mode2";
import { normalizeDocxText } from "./utils";
import type { ParseResult } from "./types";

// The importer adds subject_id later, so validate parser-owned fields with a valid placeholder.
const validationSubjectId = "00000000-0000-4000-8000-000000000000";

export async function parseDocx(fileSoal: Buffer, fileKunci?: Buffer): Promise<ParseResult> {
  const rawSoal = normalizeDocxText((await mammoth.extractRawText({ buffer: fileSoal })).value);
  const rawKunci = fileKunci
    ? normalizeDocxText((await mammoth.extractRawText({ buffer: fileKunci })).value)
    : undefined;
  if (process.env.NODE_ENV === "development" && process.env.DOCX_PARSER_DEBUG === "true") {
    console.debug("[DOCX parser] extracted question text:", rawSoal);
    if (rawKunci) console.debug("[DOCX parser] extracted answer-key text:", rawKunci);
  }
  const parsed = fileKunci
    ? parseMode2(rawSoal, rawKunci ?? "")
    : parseMode1(rawSoal);
  const questions = parsed.questions.map((question) => {
    const validation = createQuestionSchema.safeParse({
      ...question,
      subject_id: validationSubjectId,
      explanation: question.explanation ?? null,
      difficulty_label: question.difficulty_label ?? null,
      passage: question.passage ?? null,
      passage_group: question.passage_group ?? null,
    });
    const errors = [...question.errors];
    if (!validation.success) for (const issue of validation.error.issues) {
      const field = issue.path.join(".");
      const message = field ? `${field}: ${issue.message}` : issue.message;
      if (!errors.includes(message)) errors.push(message);
    }
    return { ...question, errors };
  });
  const errors = questions.flatMap((question) => question.errors.map((message) => ({ no: question.no, message })));
  if (!questions.length) errors.push(...parsed.errors);
  const total_valid = questions.filter((question) => question.errors.length === 0).length;
  return { questions, errors, summary: { total_parsed: questions.length, total_valid, total_error: questions.length ? questions.length - total_valid : 1 } };
}
