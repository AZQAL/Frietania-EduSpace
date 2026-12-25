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

export function parseQuestionBlock(block: { no: number; text: string }) {
  const marker = /^[ \t]*(?:Nomor[ \t]+\d+\b|\d+[.)])[ \t]*/im.exec(block.text);
  const body = marker ? block.text.slice(marker.index + marker[0].length) : block.text;
  const question_type = detectQuestionType(block.text), options: Record<string, string> = {}, lines: string[] = [];
  let statementColumn = -1;
  for (const line of body.split(/\r?\n/)) {
    const cells = line.split(/\s*\|\s*|\t+/).map((cell) => cell.trim());
    const column = cells.findIndex((cell) => /pernyataan/i.test(cell));
    if (cells.length > 1 && column >= 0 && cells.some((cell) => /benar|salah|sesuai|setuju/i.test(cell))) { statementColumn = column; continue; }
    if (statementColumn >= 0 && cells.length > 1 && cells[statementColumn]) {
      options[String.fromCharCode(65 + Object.keys(options).length)] = cells[statementColumn]; continue;
    }
    const option = /^\s*([A-D])[.)]\s*(.+)$/i.exec(line);
    if (option) { options[option[1].toUpperCase()] = option[2].trim(); continue; }
    lines.push(line);
  }
  const flattened = lines.map((line) => line.trim()).filter(Boolean);
  const header = flattened.findIndex((line) => /^pernyataan$/i.test(line));
  const labels = flattened.slice(header + 1, header + 3).map((line) => line.toLowerCase());
  const tableHeader = question_type === "true_false" ? labels[0] === "benar" && labels[1] === "salah"
    : question_type === "matching" && (labels[0] === "sesuai" && labels[1] === "tidak sesuai" || labels[0] === "setuju" && labels[1] === "tidak setuju");
  if (!Object.keys(options).length && header >= 0 && tableHeader) {
    for (const statement of flattened.slice(header + 3)) options[String.fromCharCode(65 + Object.keys(options).length)] = statement;
    lines.splice(lines.findIndex((line) => /^pernyataan$/i.test(line.trim())));
  }
  return { no: block.no, question_type, question_text: lines.join("\n").trim(), options };
}
