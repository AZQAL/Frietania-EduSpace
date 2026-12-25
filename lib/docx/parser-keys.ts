import type { QuestionOption, QuestionType } from "@/lib/types";
import type { KeyEntry } from "./types";
import { parseKeyTableRows, parseKeyType } from "./parser-key-table";
import { normalizeDocxText } from "./utils";

function applyDetail(entry: KeyEntry, text: string) {
  const discussion = /^pembahasan(?:\s+nomor\s+\d+)?\s*[:|]?\s*(.*)$/i.exec(text.trim());
  const level = /^(?:jenis(?:\s*&\s*level)?|tingkat|difficulty)\s*[:=]\s*(.*)$/i.exec(text.trim());
  if (discussion) entry.pembahasan = [entry.pembahasan, discussion[1]].filter(Boolean).join("\n");
  const parsed = parseKeyType(level?.[1] ?? text);
  if (parsed.question_type) entry.question_type = parsed.question_type;
  if (parsed.difficulty_label) entry.difficulty_label = parsed.difficulty_label;
}

function directEntry(line: string): KeyEntry | undefined {
  const row = /^\s*(?:Nomor\s*)?(\d{1,3})\s*(?:[|:]|[.)])\s*(.*)$/i.exec(line);
  if (!row || !(/kunci(?:\s+jawaban)?\s*[:=]/i.test(line) || /^\s*Nomor\b/i.test(line))) return undefined;
  const entry: KeyEntry = { no: Number(row[1]) }, answers: string[] = [];
  let afterKey = false;
  for (const part of row[2].split("|").map((value) => value.trim())) {
    const key = /^kunci(?:\s+jawaban)?\s*[:=]\s*(.*)$/i.exec(part);
    if (key) { afterKey = true; if (key[1]) answers.push(key[1]); continue; }
    if (afterKey && (/^(?:pembahasan|tingkat|difficulty|jenis)\b/i.test(part) ||
      parseKeyType(part).question_type || parseKeyType(part).difficulty_label)) applyDetail(entry, part);
    else if (afterKey) answers.push(part);
  }
  entry.kunci = answers.join(" | ").trim() || undefined;
  return entry;
}

export function mergeKeyEntries(entries: KeyEntry[]) {
  const merged = new Map<number, KeyEntry>();
  for (const entry of entries) {
    const previous = merged.get(entry.no);
    merged.set(entry.no, {
      ...previous, ...entry,
      kunci: entry.kunci?.trim() || previous?.kunci,
      pembahasan: entry.pembahasan?.trim() || previous?.pembahasan,
      question_type: entry.question_type ?? previous?.question_type,
      difficulty_label: entry.difficulty_label ?? previous?.difficulty_label,
    });
  }
  return merged;
}

export function parseKeyEntries(rawText: string): KeyEntry[] {
  const entries = parseKeyTableRows(rawText);
  let current: KeyEntry | undefined;
  for (const line of normalizeDocxText(rawText).split("\n")) {
    const parsed = directEntry(line);
    if (parsed) { current = parsed; entries.push(parsed); continue; }
    if (!current || !line.trim() || /^pembahasan\s+lengkap$/i.test(line.trim())) continue;
    applyDetail(current, line.trim());
    if (!current.pembahasan && !/^(?:jenis|tingkat|difficulty)\b/i.test(line.trim()) &&
      !parseKeyType(line).question_type && !parseKeyType(line).difficulty_label) {
      current.pembahasan = line.trim();
    }
  }
  return entries;
}

function normalizeOption(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id-ID").replace(/[^a-z0-9]+/g, " ").trim();
}

function matchTextAnswers(key: string, options: QuestionOption[]) {
  const fragments = key.split(/[;\n]+/).map((part) => normalizeOption(part)).filter(Boolean);
  const matched = fragments.map((fragment) => {
    const candidates = options.filter(({ text }) => {
      const option = normalizeOption(text);
      return option === fragment || option.includes(fragment) || fragment.includes(option);
    });
    return candidates.length === 1 ? candidates[0].key : undefined;
  });
  return matched.every(Boolean) ? [...new Set(matched as string[])] : [];
}

export function parseAnswer(type: QuestionType, key: string, options: QuestionOption[] = []): string[] | Record<string, string> {
  if (type === "true_false" || type === "matching") {
    const result: Record<string, string> = {};
    for (const match of key.matchAll(/([A-Z])\s*[:=.)-]?\s*(Tidak\s+Sesuai|Tidak\s+Setuju|Benar|Salah|Sesuai|Setuju)\b/gi))
      result[match[1].toUpperCase()] = match[2].replace(/\s+/g, " ");
    return result;
  }
  const labelsOnly = /^[A-D](?:\s*[,;|]\s*[A-D])*$/i.test(key.trim());
  if (type === "multiple_choice" && options.length && !labelsOnly) return matchTextAnswers(key, options);
  const letters = [...key.matchAll(/\b([A-D])\b/gi)].map((match) => match[1].toUpperCase());
  return type === "single_choice" ? letters.slice(0, 1) : [...new Set(letters)];
}
