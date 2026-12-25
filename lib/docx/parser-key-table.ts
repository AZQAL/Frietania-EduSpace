import type { QuestionType } from "@/lib/types";
import type { KeyEntry } from "./types";
import { normalizeDocxText } from "./utils";

export function parseKeyType(text: string): Pick<KeyEntry, "question_type" | "difficulty_label"> {
  const normalized = text.toLocaleLowerCase("id-ID");
  const label = /\b(mudah|sedang|sulit|hots)\b/i.exec(text)?.[1];
  let question_type: QuestionType | undefined;
  if (/pilihan\s+ganda\s+kompleks|multiple\s+choice/i.test(normalized)) question_type = "multiple_choice";
  else if (/benar\s*\/\s*salah|salah\s*\/\s*benar/i.test(normalized)) question_type = "true_false";
  else if (/sesuai\s*\/\s*tidak\s+sesuai|setuju\s*\/\s*tidak\s+setuju/i.test(normalized)) question_type = "matching";
  else if (/\bpilihan\s+ganda\b/i.test(normalized)) question_type = "single_choice";
  return { question_type, difficulty_label: label };
}

function isTypeCell(cell: string) {
  return /pilihan\s+ganda|benar\s*\/\s*salah|sesuai\s*\/\s*tidak|setuju\s*\/\s*tidak|\b(mudah|sedang|sulit|hots)\b/i.test(cell);
}

function cellsFor(line: string) {
  if (line.includes("\t")) return line.split("\t").map((cell) => cell.trim());
  if (line.includes("|")) return line.split("|").map((cell) => cell.trim());
  if (line.includes("/")) return line.split(/\s*\/\s*/).map((cell) => cell.trim());
  return /\s{2,}/.test(line) ? line.trim().split(/\s{2,}/) : [line.trim()];
}

function entry(no: number, key: string, detail: string): KeyEntry {
  return { no, kunci: key.trim() || undefined, ...parseKeyType(detail) };
}

export function parseKeyTableRows(rawText: string): KeyEntry[] {
  const entries: KeyEntry[] = [];
  let pendingNo: number | undefined, pendingKey = "";
  const flush = (detail = "") => {
    if (pendingNo !== undefined && pendingKey) entries.push(entry(pendingNo, pendingKey, detail));
    pendingNo = undefined; pendingKey = "";
  };
  for (const line of normalizeDocxText(rawText).split("\n")) {
    const compact = /^\s*(\d{1,3})\s*\/\s*(.*?)\s*\/\s*(.+)$/i.exec(line);
    if (compact) { entries.push(entry(Number(compact[1]), compact[2], compact[3])); continue; }
    const cells = cellsFor(line), noColumn = cells.findIndex((cell) => /^(?:no\.?|nomor)$/i.test(cell));
    const keyColumn = cells.findIndex((cell) => /kunci/i.test(cell));
    if (noColumn >= 0 && keyColumn >= 0) continue;
    if (/^(?:no\.?|nomor|kunci(?:\s+jawaban)?|jenis\s*&?\s*level)$/i.test(line.trim())) continue;
    const rowNo = cells.findIndex((cell) => /^\d{1,3}\.?$/.test(cell));
    const typeColumn = cells.findIndex((cell) => isTypeCell(cell));
    if (rowNo >= 0 && cells.length > 1) {
      const typeIndex = typeColumn > rowNo ? typeColumn : -1;
      const valueIndex = keyColumn > rowNo ? keyColumn : rowNo + 1;
      const answer = cells.slice(valueIndex, typeIndex > valueIndex ? typeIndex : undefined).join(" | ");
      const detail = typeIndex >= 0 ? cells.slice(typeIndex).join(" ") : "";
      entries.push(entry(Number(cells[rowNo].replace(/\.$/, "")), answer, detail));
      continue;
    }
    if (/^\d{1,3}\.?$/.test(line.trim())) {
      flush(); pendingNo = Number(line.trim().replace(/\.$/, "")); continue;
    }
    if (pendingNo === undefined || !line.trim()) continue;
    const detail = parseKeyType(line);
    if (pendingKey && (detail.question_type || detail.difficulty_label)) { flush(line); continue; }
    pendingKey = [pendingKey, line.trim()].filter(Boolean).join(" ");
  }
  flush();
  return entries;
}
