import { extractPassage, normalizeDocxText, normalizeDifficultyLabel, splitBlocks } from "./utils";
import { parseAnswer, parseKeyEntries } from "./parser-keys";
import { parseQuestionBlock } from "./parser-question";
import type { ParseResult, ParsedQuestion, PassageBlock } from "./types";
export function parseMode1(rawText: string): ParseResult {
  const text = normalizeDocxText(rawText);
  const heading = /^[ \t]*(?:#{1,6}\s*)?KUNCI\s+JAWABAN\b[^\r\n]*/im.exec(text);
  const questionText = heading ? text.slice(0, heading.index) : text, keyText = heading ? text.slice(heading.index + heading[0].length) : "";
  const blocks = splitBlocks(questionText);
  const keys = new Map(parseKeyEntries(keyText).map((entry) => [entry.no, entry]));
  const passages = blocks.map((block) => extractPassage(block.text)).filter((item): item is PassageBlock => Boolean(item));
  const questions: ParsedQuestion[] = blocks.map((block) => {
    const parsed = parseQuestionBlock(block);
    const entry = keys.get(block.no);
    const errors: string[] = [];
    if (!parsed.question_text) errors.push("Teks soal tidak ditemukan.");
    if (["single_choice", "multiple_choice"].includes(parsed.question_type)) {
      for (const letter of ["A", "B", "C", "D"]) if (!parsed.options[letter]) errors.push(`Opsi ${letter} tidak ditemukan.`);
    } else if (!Object.keys(parsed.options).length) errors.push("Pernyataan soal tidak ditemukan.");
    if (!entry?.kunci) errors.push(heading ? "Kunci jawaban tidak ditemukan." : "Heading KUNCI JAWABAN tidak ditemukan.");
    const answer = entry?.kunci ? parseAnswer(parsed.question_type, entry.kunci) : undefined;
    const hasAnswer = Array.isArray(answer) ? answer.length > 0 : Boolean(answer && Object.keys(answer).length);
    if (entry?.kunci && !hasAnswer) errors.push("Format kunci jawaban tidak dikenali.");
    if (parsed.question_type === "single_choice" && Array.isArray(answer) && answer.length > 1) errors.push("Soal pilihan tunggal harus memiliki satu kunci.");
    if (parsed.question_type === "multiple_choice" && Array.isArray(answer) && answer.length < 2) errors.push("Kunci pilihan ganda kompleks minimal dua jawaban.");
    if (answer && !Array.isArray(answer)) for (const key of Object.keys(parsed.options)) if (!answer[key]) errors.push(`Kunci pernyataan ${key} tidak ditemukan.`);
    const difficulty_label = entry?.difficulty_label?.trim().toUpperCase();
    const difficulty = difficulty_label ? normalizeDifficultyLabel(difficulty_label) : undefined;
    if (difficulty_label && !difficulty) errors.push(`Tingkat kesulitan "${difficulty_label}" tidak dikenali.`);
    const passage = passages.find((item) => block.no >= item.range[0] && block.no <= item.range[1]);
    return { ...parsed, options: Object.keys(parsed.options).length ? parsed.options : undefined,
      correct_answer: hasAnswer ? answer : undefined, explanation: entry?.pembahasan, difficulty_label, difficulty,
      passage: passage?.text || undefined, passage_group: passage?.group, errors };
  });
  const errors = questions.flatMap((question) => question.errors.map((message) => ({ no: question.no, message })));
  if (!questions.length) errors.push({ no: 0, message: "Blok soal tidak ditemukan." });
  const total_valid = questions.filter((question) => question.errors.length === 0).length, total_error = questions.length ? questions.length - total_valid : 1;
  return { questions, errors, summary: { total_parsed: questions.length, total_valid, total_error } };
}
