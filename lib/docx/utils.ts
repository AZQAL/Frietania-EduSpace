import type { Difficulty, QuestionType } from "@/lib/types";

export function normalizeDifficultyLabel(label: string): Difficulty | undefined {
  switch (label.trim().toLocaleUpperCase("id-ID")) {
    case "MUDAH": return "easy";
    case "SEDANG": return "medium";
    case "SULIT":
    case "HOTS": return "hard";
    default: return undefined;
  }
}

export function detectQuestionType(blockText: string): QuestionType {
  if (/jawaban yang benar lebih dari satu/i.test(blockText) || /checkbox|\[\s*[x ]?\s*\]|[☐☑□]/i.test(blockText))
    return "multiple_choice";
  if (/\bBenar\b(?:\t+|\s*\|\s*|\s*\/\s*|\s{2,})\bSalah\b|\bSalah\b(?:\t+|\s*\|\s*|\s*\/\s*|\s{2,})\bBenar\b/i.test(blockText))
    return "true_false";
  if (/\b(?:Sesuai|Setuju)(?:\t+|\s*\|\s*|\s*\/\s*|\s{2,})Tidak\s+(?:Sesuai|Setuju)\b/i.test(blockText))
    return "matching";
  return "single_choice";
}

export function parsePassageHeader(text: string): { range: [number, number]; group: string } | null {
  const patterns = [
    /Kutipan\s+teks\s+berikut\s+untuk\s+mengerjakan\s+soal\s+nomor\s+(\d+)\s*[-–]\s*(\d+)/i,
    /Bacalah[\s\S]*?untuk\s+menjawab\s+soal\s+nomor\s+(\d+)\s*[-–]\s*(\d+)/i,
  ];
  const match = patterns.map((pattern) => text.match(pattern)).find(Boolean);
  if (!match) return null;
  const start = Number(match[1]);
  const end = Number(match[2]);
  return { range: [start, end], group: `passage-${start}-${end}` };
}

export function splitBlocks(rawText: string): { no: number; text: string }[] {
  const markers = [...rawText.matchAll(/^[ \t]*(?:Nomor[ \t]+(\d+)\b|(\d+)[.)])[ \t]*/gim)];
  return markers.map((marker, index) => ({
    no: Number(marker[1] ?? marker[2]),
    text: rawText.slice(index === 0 ? 0 : marker.index ?? 0, markers[index + 1]?.index ?? rawText.length).trim(),
  }));
}
