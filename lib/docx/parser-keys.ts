import type { QuestionType } from "@/lib/types";
import type { KeyEntry } from "./types";
import { normalizeDocxText } from "./utils";

function cellsFor(line: string) {
  if (line.includes("|")) return line.split("|").map((cell) => cell.trim());
  if (line.includes("\t")) return line.split("\t").map((cell) => cell.trim());
  return /\s{2,}/.test(line) ? line.trim().split(/\s{2,}/) : [line.trim()];
}

function metadata(parts: string[], entry: KeyEntry) {
  for (const part of parts) {
    const match = /^(pembahasan|tingkat|difficulty)\s*[:=]\s*(.*)$/i.exec(part.trim());
    if (!match) continue;
    if (/pembahasan/i.test(match[1])) entry.pembahasan = match[2].trim();
    else entry.difficulty_label = match[2].trim();
  }
}

export function parseKeyEntries(rawText: string): KeyEntry[] {
  const entries: KeyEntry[] = [];
  let headers: string[] = [], current: KeyEntry | undefined;
  for (const line of normalizeDocxText(rawText).split("\n")) {
    const cells = cellsFor(line);
    const noColumn = cells.findIndex((cell) => /^(?:no\.?|nomor)$/i.test(cell));
    const keyColumn = cells.findIndex((cell) => /kunci/i.test(cell));
    if (noColumn >= 0 && keyColumn >= 0) { headers = cells; current = undefined; continue; }
    if (headers.length && /^\d{1,3}\.?$/.test(cells[noColumn] ?? "")) {
      const value = (pattern: RegExp) => cells[headers.findIndex((cell) => pattern.test(cell))]?.trim() || undefined;
      entries.push({ no: Number(cells[noColumn].replace(/\.$/, "")), kunci: cells[keyColumn] || undefined,
        difficulty_label: value(/tingkat|difficulty/i), pembahasan: value(/pembahasan/i) });
      continue;
    }
    const row = /^\s*(?:Nomor\s*|No\.?\s*)?(\d{1,3})\s*(?:[|:]|[.)])\s*(.*)$/i.exec(line);
    if (row) {
      const parts = row[2].split(/[|;]/).map((part) => part.trim());
      const keyPart = parts.find((part) => /^kunci(?:\s+jawaban)?\s*[:=]/i.test(part)) ?? parts[0] ?? "";
      current = { no: Number(row[1]), kunci: keyPart.replace(/^kunci(?:\s+jawaban)?\s*[:=]\s*/i, "").trim() || undefined };
      metadata(parts, current); entries.push(current); continue;
    }
    if (current && line.trim()) {
      const discussion = line.trim().replace(/^pembahasan(?:\s+nomor\s+\d+)?\s*[:|]?\s*/i, "");
      const level = /^tingkat\s*[:=]\s*(.+)$/i.exec(line.trim());
      if (level) current.difficulty_label = level[1].trim();
      else current.pembahasan = [current.pembahasan, discussion].filter(Boolean).join("\n");
    }
  }
  return entries;
}

export function parseAnswer(type: QuestionType, key: string): string[] | Record<string, string> {
  if (type === "true_false" || type === "matching") {
    const result: Record<string, string> = {};
    for (const match of key.matchAll(/([A-Z])\s*[:=.)-]?\s*(Tidak\s+Sesuai|Tidak\s+Setuju|Benar|Salah|Sesuai|Setuju)\b/gi))
      result[match[1].toUpperCase()] = match[2].replace(/\s+/g, " ");
    return result;
  }
  const letters = [...key.matchAll(/\b([A-D])\b/gi)].map((match) => match[1].toUpperCase());
  return type === "single_choice" ? letters.slice(0, 1) : [...new Set(letters)];
}
