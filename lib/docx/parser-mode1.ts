import { extractPassage, normalizeDocxText, normalizeDifficultyLabel, splitBlocks } from "./utils";
import { mergeKeyEntries, parseAnswer, parseKeyEntries } from "./parser-keys";
import { parseQuestionBlock } from "./parser-question";
import type { ParseResult, ParsedQuestion, PassageBlock } from "./types";
export function parseMode1(rawText: string): ParseResult {
  const text = normalizeDocxText(rawText);
  const heading = /^[ \t]*(?:#{1,6}\s*)?KUNCI\s+JAWABAN\b[^\r\n]*/im.exec(text);
  const questionText = heading ? text.slice(0, heading.index) : text, keyText = heading ? text.slice(heading.index + heading[0].length) : "";
  const blocks = splitBlocks(questionText);
  const keys = mergeKeyEntries(parseKeyEntries(keyText));
  const passages = blocks.map((block) => extractPassage(block.text)).filter((item): item is PassageBlock => Boolean(item));
  const questions: ParsedQuestion[] = blocks.map((block) => {
    const parsed = parseQuestionBlock(block), entry = keys.get(block.no);
    const question_type = entry?.question_type ?? parsed.question_type;
    const errors: string[] = [];
    if (!parsed.question_text) errors.push("Teks soal tidak ditemukan.");
    if (["single_choice", "multiple_choice"].includes(question_type)) {
      for (const letter of ["A", "B", "C", "D"]) if (!parsed.options.some((option) => option.key === letter)) errors.push(`Opsi ${letter} tidak ditemukan.`);
    } else if (!parsed.options.length) errors.push("Pernyataan soal tidak ditemukan.");
    if (!entry?.kunci) errors.push(heading ? "Kunci jawaban tidak ditemukan." : "Heading KUNCI JAWABAN tidak ditemukan.");
    const answer = entry?.kunci ? parseAnswer(question_type, entry.kunci, parsed.options) : undefined;
    const correct_answer = answer ?? (question_type === "true_false" || question_type === "matching" ? {} : []);
    const hasAnswer = Array.isArray(correct_answer) ? correct_answer.length > 0 : Object.keys(correct_answer).length > 0;
    if (entry?.kunci && !hasAnswer) errors.push("Format kunci jawaban tidak dikenali.");
    if (question_type === "single_choice" && Array.isArray(correct_answer) && correct_answer.length > 1) errors.push("Soal pilihan tunggal harus memiliki satu kunci.");
    if (question_type === "multiple_choice" && Array.isArray(correct_answer) && correct_answer.length < 2) errors.push("Kunci pilihan ganda kompleks minimal dua jawaban.");
    if (!Array.isArray(correct_answer)) for (const { key } of parsed.options) if (!correct_answer[key]) errors.push(`Kunci pernyataan ${key} tidak ditemukan.`);
    const difficulty_label = entry?.difficulty_label?.trim();
    const normalizedDifficulty = normalizeDifficultyLabel(difficulty_label ?? "");
    const difficulty = normalizedDifficulty ?? "medium";
    if (difficulty_label && !normalizedDifficulty) errors.push(`Tingkat kesulitan "${difficulty_label}" tidak dikenali.`);
    const passage = passages.find((item) => block.no >= item.range[0] && block.no <= item.range[1]);
    return { ...parsed, question_type, correct_answer, explanation: entry?.pembahasan, difficulty_label, difficulty,
      passage: passage?.text || undefined, passage_group: passage?.group, errors };
  });
  const errors = questions.flatMap((question) => question.errors.map((message) => ({ no: question.no, message })));
  if (!questions.length) errors.push({ no: 0, message: "Blok soal tidak ditemukan." });
  const total_valid = questions.filter((question) => question.errors.length === 0).length, total_error = questions.length ? questions.length - total_valid : 1;
  return { questions, errors, summary: { total_parsed: questions.length, total_valid, total_error } };
}
