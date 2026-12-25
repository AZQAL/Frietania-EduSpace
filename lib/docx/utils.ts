import type { Difficulty } from "@/lib/types";
import type { PassageBlock } from "./types";

export function normalizeDocxText(text: string) {
  return text.replace(/\r\n?/g, "\n").replace(/[\u00a0\u2007\u202f]/g, " ")
    .replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").trim();
}

export function normalizeDifficultyLabel(label: string): Difficulty | undefined {
  switch (label.trim().toLocaleUpperCase("id-ID")) {
    case "MUDAH": return "easy";
    case "SEDANG": return "medium";
    case "SULIT":
    case "HOTS": return "hard";
    default: return undefined;
  }
}

export function detectQuestionType(text: string) {
  const normalized = text.toLocaleLowerCase("id-ID");
  if (/\bpernyataan\b[\s\S]*\bbenar\b[\s\S]*\bsalah\b/i.test(normalized)) return "true_false" as const;
  if (/\bpernyataan\b[\s\S]*\bsesuai\b[\s\S]*\btidak\s+(?:sesuai|setuju)\b/i.test(normalized)) return "matching" as const;
  if (/jawaban yang benar lebih dari satu|pilih semua|pilih pada setiap pilihan|checkbox|[☐☑□]|\[\s*[x ]?\s*\]/i.test(normalized))
    return "multiple_choice" as const;
  if (/\bbenar\b[\s\S]*\bsalah\b|\bsalah\b[\s\S]*\bbenar\b/i.test(normalized)) return "true_false" as const;
  if (/\b(?:sesuai|setuju)\b[\s\S]*\btidak\s+(?:sesuai|setuju)\b/i.test(normalized)) return "matching" as const;
  return "single_choice" as const;
}

export function parsePassageHeader(text: string): { range: [number, number]; group: string } | null {
  const patterns = [
    /Kutipan\s+teks\s+berikut\s+untuk\s+mengerjakan\s+soal\s+nomor\s+(\d+)\s*[-–]\s*(\d+)/i,
    /Bacalah[\s\S]*?untuk\s+menjawab\s+soal\s+nomor\s+(\d+)\s*[-–]\s*(\d+)/i,
  ];
  const match = patterns.map((pattern) => text.match(pattern)).find(Boolean);
  if (!match) return null;
  const start = Number(match[1]), end = Number(match[2]);
  return { range: [start, end], group: `passage-${start}-${end}` };
}

export function splitBlocks(rawText: string): { no: number; text: string }[] {
  const text = normalizeDocxText(rawText);
  const markers = [...text.matchAll(/^[ \t]*(?:[-*•▪◦][ \t]*)?(?:Nomor[ \t]+(\d{1,3})\b|(\d{1,3})(?:[.)][ \t]*|[ \t]*$))/gim)];
  return markers.map((marker, index) => ({
    no: Number(marker[1] ?? marker[2]),
    text: text.slice(index === 0 ? 0 : marker.index ?? 0, markers[index + 1]?.index ?? text.length).trim(),
  }));
}

export function extractPassage(text: string): PassageBlock | undefined {
  const normalized = normalizeDocxText(text), header = parsePassageHeader(normalized);
  if (!header) return undefined;
  const start = /Kutipan\s+teks\s+berikut|Bacalah/i.exec(normalized);
  if (!start) return undefined;
  const lineEnd = normalized.indexOf("\n", start.index);
  const body = lineEnd < 0 ? "" : normalized.slice(lineEnd + 1);
  const next = /^[ \t]*(?:[-*•▪◦][ \t]*)?(?:Nomor[ \t]+\d{1,3}\b|\d{1,3}(?:[.)][ \t]*|[ \t]*$))/im.exec(body);
  return { ...header, text: body.slice(0, next?.index ?? body.length).trim() };
}
