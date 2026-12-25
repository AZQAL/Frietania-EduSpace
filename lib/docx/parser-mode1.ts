import { detectQuestionType, normalizeDifficultyLabel, parsePassageHeader, splitBlocks } from "./utils";
import type { KeyEntry, ParseResult, ParsedQuestion, PassageBlock } from "./types";
import type { QuestionType } from "@/lib/types";
const questionMarker = /^[ \t]*(?:Nomor[ \t]+\d+\b|\d+[.)])[ \t]*/im;
const tableCells = (line: string) => line.split(/\s*\|\s*|\t+/).map((cell) => cell.trim());

function parseKeys(text: string): KeyEntry[] {
  const entries: KeyEntry[] = [];
  let headers: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const cells = tableCells(line);
    if (cells.some((cell) => /^(?:no\.?|nomor)$/i.test(cell)) && cells.some((cell) => /kunci/i.test(cell))) { headers = cells; continue; }
    const noIndex = headers.findIndex((cell) => /^(?:no\.?|nomor)$/i.test(cell));
    if (headers.length && /^\d+$/.test(cells[noIndex] ?? "")) {
      const value = (pattern: RegExp) => cells[headers.findIndex((cell) => pattern.test(cell))] || undefined;
      entries.push({ no: Number(cells[noIndex]), kunci: value(/kunci/i), pembahasan: value(/pembahasan/i), difficulty_label: value(/tingkat|difficulty/i) });
      continue;
    }
    if (/^\d+$/.test(cells[0] ?? "") && cells.length > 1) { entries.push({ no: Number(cells[0]), kunci: cells[1] || undefined, difficulty_label: cells[2] || undefined }); continue; }
    const row = /^Nomor\s+(\d+)\s*\|\s*Kunci\s*:\s*([^|;]*)(.*)$/i.exec(line);
    if (row) {
      const parts = row[3].split(/[|;]/).map((part) => part.trim());
      entries.push({ no: Number(row[1]), kunci: row[2].trim() || undefined, pembahasan: parts.find((part) => /^pembahasan\s*:/i.test(part))?.replace(/^pembahasan\s*:/i, "").trim(),
        difficulty_label: parts.find((part) => /^tingkat\s*:/i.test(part))?.replace(/^tingkat\s*:/i, "").trim() });
    }
  }
  return entries;
}
function parseAnswer(type: QuestionType, key: string): string[] | Record<string, string> {
  if (type === "true_false" || type === "matching") {
    const result: Record<string, string> = {};
    const pattern = /([A-Z])\s*[:=.)-]?\s*(Tidak\s+Sesuai|Tidak\s+Setuju|Benar|Salah|Sesuai|Setuju)\b/gi;
    for (const match of key.matchAll(pattern)) result[match[1].toUpperCase()] = match[2].replace(/\s+/g, " ");
    return result;
  }
  const letters = [...key.matchAll(/\b([A-D])\b/gi)].map((match) => match[1].toUpperCase());
  return type === "single_choice" ? letters.slice(0, 1) : [...new Set(letters)];
}
function parsePassage(block: string): PassageBlock | undefined {
  const header = parsePassageHeader(block), start = block.search(/Kutipan\s+teks\s+berikut|Bacalah/i);
  if (!header || start < 0) return undefined;
  const lineEnd = block.indexOf("\n", start); if (lineEnd < 0) return { ...header, text: "" };
  const body = block.slice(lineEnd + 1), next = questionMarker.exec(body);
  return { ...header, text: body.slice(0, next?.index ?? body.length).trim() };
}
function parseQuestion(block: { no: number; text: string }) {
  const questionStart = questionMarker.exec(block.text);
  const body = questionStart ? block.text.slice(questionStart.index + questionStart[0].length) : block.text, question_type = detectQuestionType(block.text);
  const options: Record<string, string> = {};
  const lines: string[] = [];
  let statementColumn = -1;
  for (const line of body.split(/\r?\n/)) {
    const cells = tableCells(line);
    const statementIndex = cells.findIndex((cell) => /pernyataan/i.test(cell));
    if (cells.length > 1 && statementIndex >= 0 && cells.some((cell) => /benar|salah|sesuai|setuju/i.test(cell))) {
      statementColumn = statementIndex; continue;
    }
    if (statementColumn >= 0 && cells.length > 1 && cells[statementColumn]) {
      options[String.fromCharCode(65 + Object.keys(options).length)] = cells[statementColumn]; continue;
    }
    const option = /^\s*([A-D])[.)]\s*(.+)$/i.exec(line);
    if (option) { options[option[1].toUpperCase()] = option[2].trim(); continue; }
    lines.push(line);
  }
  return { no: block.no, question_type, question_text: lines.join("\n").trim(), options };
}
export function parseMode1(rawText: string): ParseResult {
  const heading = /^[ \t]*(?:#{1,6}\s*)?KUNCI\s+JAWABAN\b[^\r\n]*/im.exec(rawText);
  const questionText = heading ? rawText.slice(0, heading.index) : rawText, keyText = heading ? rawText.slice(heading.index + heading[0].length) : "";
  const blocks = splitBlocks(questionText);
  const keys = new Map(parseKeys(keyText).map((entry) => [entry.no, entry]));
  const passages = blocks.map((block) => parsePassage(block.text)).filter((item): item is PassageBlock => Boolean(item));
  const questions: ParsedQuestion[] = blocks.map((block) => {
    const parsed = parseQuestion(block);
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
