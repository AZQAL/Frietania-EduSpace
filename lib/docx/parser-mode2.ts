import { detectQuestionType, normalizeDifficultyLabel, parsePassageHeader, splitBlocks } from "./utils";
import type { KeyEntry, ParseResult, ParsedQuestion, PassageBlock } from "./types";
import type { QuestionType } from "@/lib/types";

const marker = /^[ \t]*(?:Nomor[ \t]+\d+\b|\d+[.)])[ \t]*/im;
const cells = (line: string) => line.split(/\s*\|\s*|\t+/).map((cell) => cell.trim());

function parseKeys(text: string): KeyEntry[] {
  const entries: KeyEntry[] = [];
  let headers: string[] = [], current: KeyEntry | undefined;
  for (const line of text.split(/\r?\n/)) {
    const row = cells(line);
    if (row.some((cell) => /^(?:no\.?|nomor)$/i.test(cell)) && row.some((cell) => /kunci/i.test(cell))) {
      headers = row; current = undefined; continue;
    }
    const noIndex = headers.findIndex((cell) => /^(?:no\.?|nomor)$/i.test(cell));
    if (headers.length && /^\d+$/.test(row[noIndex] ?? "")) {
      const value = (pattern: RegExp) => row[headers.findIndex((cell) => pattern.test(cell))] || undefined;
      entries.push({ no: Number(row[noIndex]), kunci: value(/kunci/i), difficulty_label: value(/tingkat|difficulty/i), pembahasan: value(/pembahasan/i) });
      current = undefined; continue;
    }
    const keyRow = /^Nomor\s+(\d+)\s*\|\s*Kunci\s*:\s*([^|]*)(.*)$/i.exec(line);
    if (keyRow) {
      const parts = [keyRow[2], ...keyRow[3].split("|")].map((part) => part.trim());
      current = { no: Number(keyRow[1]), kunci: parts[0] || undefined };
      for (const part of parts.slice(1)) {
        if (/^tingkat\s*:/i.test(part)) current.difficulty_label = part.replace(/^tingkat\s*:/i, "").trim();
        if (/^pembahasan\s*:/i.test(part)) current.pembahasan = part.replace(/^pembahasan\s*:/i, "").trim();
      }
      entries.push(current); continue;
    }
    if (current && line.trim()) {
      const label = /^tingkat\s*:\s*(.+)$/i.exec(line.trim());
      if (label) current.difficulty_label = label[1].trim();
      else current.pembahasan = [current.pembahasan, line.replace(/^Pembahasan\s*:\s*/i, "").trim()].filter(Boolean).join("\n");
    }
  }
  return entries;
}
function parseAnswer(type: QuestionType, key: string): string[] | Record<string, string> {
  if (type === "true_false" || type === "matching") {
    const result: Record<string, string> = {};
    for (const match of key.matchAll(/([A-Z])\s*[:=.)-]?\s*(Tidak\s+Sesuai|Tidak\s+Setuju|Benar|Salah|Sesuai|Setuju)\b/gi))
      result[match[1].toUpperCase()] = match[2].replace(/\s+/g, " ");
    return result;
  }
  const letters = [...key.matchAll(/\b([A-D])\b/gi)].map((match) => match[1].toUpperCase());
  return type === "single_choice" ? letters.slice(0, 1) : [...new Set(letters)];
}
function parsePassage(text: string): PassageBlock | undefined {
  const header = parsePassageHeader(text), start = /Kutipan\s+teks\s+berikut|Bacalah/i.exec(text)?.index;
  if (!header || start === undefined) return undefined;
  const end = text.indexOf("\n", start);
  if (end < 0) return { ...header, text: "" };
  const body = text.slice(end + 1), next = marker.exec(body);
  return { ...header, text: body.slice(0, next?.index ?? body.length).trim() };
}
function parseQuestion(block: { no: number; text: string }) {
  const start = marker.exec(block.text), body = start ? block.text.slice(start.index + start[0].length) : block.text;
  const question_type = detectQuestionType(block.text), options: Record<string, string> = {}, textLines: string[] = [];
  let statementColumn = -1;
  for (const line of body.split(/\r?\n/)) {
    const row = cells(line), column = row.findIndex((cell) => /pernyataan/i.test(cell));
    if (row.length > 1 && column >= 0 && row.some((cell) => /benar|salah|sesuai|setuju/i.test(cell))) { statementColumn = column; continue; }
    if (statementColumn >= 0 && row.length > 1 && row[statementColumn]) {
      options[String.fromCharCode(65 + Object.keys(options).length)] = row[statementColumn]; continue;
    }
    const option = /^\s*([A-D])[.)]\s*(.+)$/i.exec(line);
    if (option) { options[option[1].toUpperCase()] = option[2].trim(); continue; }
    textLines.push(line);
  }
  return { no: block.no, question_type, question_text: textLines.join("\n").trim(), options };
}
export function parseMode2(rawSoal: string, rawKunci: string): ParseResult {
  const blocks = splitBlocks(rawSoal), keys = new Map(parseKeys(rawKunci).map((entry) => [entry.no, entry]));
  const passages = blocks.map((block) => parsePassage(block.text)).filter((item): item is PassageBlock => Boolean(item));
  const questions: ParsedQuestion[] = blocks.map((block) => {
    const parsed = parseQuestion(block), entry = keys.get(block.no), errors: string[] = [];
    if (!parsed.question_text) errors.push("Teks soal tidak ditemukan.");
    if (["single_choice", "multiple_choice"].includes(parsed.question_type)) {
      for (const letter of ["A", "B", "C", "D"]) if (!parsed.options[letter]) errors.push(`Opsi ${letter} tidak ditemukan.`);
    } else if (!Object.keys(parsed.options).length) errors.push("Pernyataan soal tidak ditemukan.");
    if (!entry?.kunci) errors.push("Kunci jawaban tidak ditemukan.");
    const answer = entry?.kunci ? parseAnswer(parsed.question_type, entry.kunci) : undefined;
    const hasAnswer = Array.isArray(answer) ? answer.length > 0 : Boolean(answer && Object.keys(answer).length);
    if (entry?.kunci && !hasAnswer) errors.push("Format kunci jawaban tidak dikenali.");
    if (parsed.question_type === "single_choice" && Array.isArray(answer) && answer.length > 1) errors.push("Soal pilihan tunggal harus memiliki satu kunci.");
    if (parsed.question_type === "multiple_choice" && Array.isArray(answer) && answer.length < 2) errors.push("Kunci pilihan ganda kompleks minimal dua jawaban.");
    if (answer && !Array.isArray(answer)) for (const key of Object.keys(parsed.options)) if (!answer[key]) errors.push(`Kunci pernyataan ${key} tidak ditemukan.`);
    const difficulty_label = entry?.difficulty_label?.trim().toUpperCase(), difficulty = difficulty_label ? normalizeDifficultyLabel(difficulty_label) : undefined;
    if (difficulty_label && !difficulty) errors.push(`Tingkat kesulitan "${difficulty_label}" tidak dikenali.`);
    const passage = passages.find((item) => block.no >= item.range[0] && block.no <= item.range[1]);
    return { ...parsed, options: Object.keys(parsed.options).length ? parsed.options : undefined, correct_answer: hasAnswer ? answer : undefined,
      explanation: entry?.pembahasan, difficulty_label, difficulty, passage: passage?.text || undefined, passage_group: passage?.group, errors };
  });
  const errors = questions.flatMap((question) => question.errors.map((message) => ({ no: question.no, message })));
  if (!questions.length) errors.push({ no: 0, message: "Blok soal tidak ditemukan." });
  const total_valid = questions.filter((question) => question.errors.length === 0).length;
  return { questions, errors, summary: { total_parsed: questions.length, total_valid, total_error: questions.length ? questions.length - total_valid : 1 } };
}
