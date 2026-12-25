import type { QuestionType } from "@/lib/types";
import { detectQuestionType, normalizeDocxText } from "./utils";

type Block = { no: number; text: string };
type OptionMap = Record<string, string>;
const cleanOption = (text: string) => text.replace(/(?:[☐☑□]|\[\s*[x ]?\s*\])/gi, "").trim();

function cellsFor(line: string) {
  if (line.includes("|")) return line.split("|").map((cell) => cell.trim());
  if (line.includes("\t")) return line.split("\t").map((cell) => cell.trim());
  return /\s{2,}/.test(line) ? line.trim().split(/\s{2,}/) : [line.trim()];
}

function inlineOptions(line: string) {
  const marks = [...line.matchAll(/(?:^|[ \t])([A-D])[.)][ \t]*/gi)];
  if (marks.length < 2) return null;
  const first = marks[0], firstKey = (first[1] ?? "").toUpperCase();
  const prefix = line.slice(0, (first.index ?? 0) + first[0].search(/[A-D]/i)).trim();
  const options = marks.map((mark, index) => {
    const start = (mark.index ?? 0) + mark[0].length;
    const next = marks[index + 1];
    const end = next ? (next.index ?? line.length) + next[0].search(/[A-D]/i) : line.length;
    return [(mark[1] ?? "").toUpperCase(), cleanOption(line.slice(start, end))] as const;
  });
  return { prefix, options: firstKey ? options : [] };
}

function isAnswerLabel(value: string) {
  return /^(?:☐|☑|□)?\s*(?:benar\s*\/\s*salah|salah\s*\/\s*benar|benar|salah|sesuai|tidak\s+sesuai|setuju|tidak\s+setuju)?\s*$/i.test(value);
}

export function parseQuestionBlock(block: Block) {
  const text = normalizeDocxText(block.text);
  const marker = /^[ \t]*(?:[-*•▪◦][ \t]*)?(?:Nomor[ \t]+\d{1,3}\b|\d{1,3}[.)])[ \t]*/im.exec(text);
  const body = marker ? text.slice(marker.index + marker[0].length) : text;
  const question_type: QuestionType = detectQuestionType(text), options: OptionMap = {}, lines: string[] = [];
  let statementColumn = -1, statementIndex = 0;
  const addStatement = (value: string) => {
    const statement = cleanOption(value.replace(/^\s*[A-D][.)]\s*/i, ""));
    if (statement && !isAnswerLabel(statement)) options[String.fromCharCode(65 + statementIndex++)] = statement;
  };
  for (const line of body.split("\n")) {
    const cells = cellsFor(line);
    const statement = cells.findIndex((cell) => /^pernyataan\b/i.test(cell));
    const hasLabels = cells.some((cell) => /\b(?:benar|salah|sesuai|setuju)\b/i.test(cell));
    if (cells.length > 1 && statement >= 0 && hasLabels) { statementColumn = statement; continue; }
    if (statementColumn >= 0 && cells.length > 1 && cells[statementColumn]) {
      addStatement(cells[statementColumn]); continue;
    }
    const answerColumns = cells.length > 1 && cells.slice(1).some((cell) => isAnswerLabel(cell) && cell);
    if (answerColumns && !cells.every(isAnswerLabel)) { addStatement(cells[0]); continue; }
    const option = /^\s*(?:[-*•▪◦]\s*)?(?:[☐☑□]|\[\s*[x ]?\s*\])?\s*([A-D])[.)]\s*(.*)$/i.exec(line);
    if (option) { options[option[1].toUpperCase()] = cleanOption(option[2]); continue; }
    const inline = inlineOptions(line);
    if (inline) {
      if (inline.prefix) lines.push(inline.prefix);
      inline.options.forEach(([key, value]) => { if (value) options[key] = value; });
      continue;
    }
    lines.push(line);
  }
  return { no: block.no, question_type, question_text: lines.join("\n").trim(), options };
}
