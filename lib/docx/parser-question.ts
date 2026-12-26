import type { QuestionOption, QuestionType } from "@/lib/types";
import { normalizeDocxText, parsePassageHeader } from "./utils";

type Block = { no: number; text: string };
type OptionMap = Record<string, string>;
const cleanOption = (text: string) => text.replace(/(?:[☐☑□]|\[\s*[x ]?\s*\])/gi, "").trim();
function detectBlockType(text: string): QuestionType {
  const normalized = text.toLocaleLowerCase("id-ID");
  if (/benar\s+(?:atau|\/)\s*salah|benar\s*\/\s*salah|benar[\s\S]*salah/i.test(normalized)) return "true_false";
  if (/sesuai\s*(?:\/|atau)\s*tidak\s+sesuai|setuju\s*(?:\/|atau)\s*tidak\s+setuju/i.test(normalized)) return "matching";
  if (/jawaban\s+benar\s+lebih\s+dari\s+satu|pilih\s+semua|pilih\s+pada\s+setiap\s+pilihan|[☐☑□]/i.test(normalized)) return "multiple_choice";
  return "single_choice";
}
const cleanStem = (text: string) => text.replace(/\bPilih\s+(?:pada\s+setiap\s+pilihan|semua|jawaban\s+yang\s+benar)\b[\s\S]*$/i, "").trim();
function cellsFor(line: string, type: QuestionType) {
  if (line.includes("|")) return line.split("|").map((cell) => cell.trim());
  if (line.includes("\t")) return line.split("\t").map((cell) => cell.trim());
  if (type !== "single_choice" && type !== "multiple_choice" && line.includes("/"))
    return line.split(/\s*\/\s*/).map((cell) => cell.trim());
  return /\s{2,}/.test(line) ? line.trim().split(/\s{2,}/) : [line.trim()];
}

function inlineOptions(line: string) {
  const marks = [...line.matchAll(/(?:^|[ \t])([A-D])[.)][ \t]*/gi)];
  if (marks.length < 2) return null;
  const prefix = cleanStem(line.slice(0, (marks[0].index ?? 0) + marks[0][0].search(/[A-D]/i)));
  const options = marks.map((mark, index) => {
    const start = (mark.index ?? 0) + mark[0].length, next = marks[index + 1];
    const end = next ? (next.index ?? line.length) + next[0].search(/[A-D]/i) : line.length;
    return [(mark[1] ?? "").toUpperCase(), cleanOption(line.slice(start, end))] as const;
  });
  return { prefix, options };
}

function tableStatements(cells: string[], options: OptionMap) {
  const header = cells.findIndex((cell) => /^pernyataan\b/i.test(cell));
  const hasLabels = cells.some((cell) => /\b(?:benar|salah|sesuai|setuju)\b/i.test(cell));
  if (header < 0 || !hasLabels) return false;
  const tail = cells.slice(header + 1);
  for (let index = 0; index < tail.length; index++) {
    const key = /^([A-D])[.)]?$/i.exec(tail[index]);
    if (key && tail[index + 1]) options[key[1].toUpperCase()] = cleanOption(tail[++index]);
  }
  return true;
}

export function parseQuestionBlock(block: Block) {
  const text = normalizeDocxText(block.text);
  const passageHeader = parsePassageHeader(text);
  const passageStart = /Kutipan\s+teks\s+berikut|Bacalah/i.exec(text);
  const questionSource = passageHeader && passageStart && block.no < passageHeader.range[0]
    ? text.slice(0, passageStart.index) : text;
  const marker = /^[ \t]*(?:[-*•▪◦][ \t]*)?(?:Nomor[ \t]+\d{1,3}\b|\d{1,3}(?:[.)][ \t]*|[ \t]*$))/im.exec(questionSource);
  const body = marker ? questionSource.slice(marker.index + marker[0].length) : questionSource;
  const question_type = detectBlockType(questionSource), options: OptionMap = {}, lines: string[] = [];
  const isStatements = question_type === "true_false" || question_type === "matching";
  let statementColumn = -1, tableMode = false, autoKey = 0;
  const add = (key: string, value: string) => { if (value.trim()) options[key] = cleanOption(value); };
  const addAuto = (value: string) => add(String.fromCharCode(65 + autoKey++), value);
  const sourceLines = body.split("\n");
  for (let index = 0; index < sourceLines.length; index++) {
    const line = sourceLines[index].trim(), cells = cellsFor(line, question_type);
    if (isStatements && /^pernyataan$/i.test(line)) { tableMode = true; continue; }
    if (isStatements && tableMode && /^(?:no\.?|benar|salah|sesuai|tidak\s+sesuai|setuju|tidak\s+setuju)$/i.test(line)) continue;
    if (isStatements && tableMode && /^[A-D][.)]?$/i.test(line) && sourceLines[index + 1]?.trim()) {
      add(line[0].toUpperCase(), sourceLines[++index].trim()); continue;
    }
    const header = cells.findIndex((cell) => /^pernyataan\b/i.test(cell));
    const labels = cells.some((cell) => /\b(?:benar|salah|sesuai|setuju)\b/i.test(cell));
    if (isStatements && cells.length > 1 && header >= 0 && labels) {
      tableMode = true; statementColumn = header; tableStatements(cells, options); continue;
    }
    const keyedCell = isStatements ? cells.findIndex((cell) => /^[A-D][.)]?$/i.test(cell)) : -1;
    if (keyedCell >= 0 && cells[keyedCell + 1]) { add(cells[keyedCell][0].toUpperCase(), cells[keyedCell + 1]); continue; }
    if (statementColumn >= 0 && cells.length > 1) { addAuto(cells[statementColumn]); continue; }
    if (isStatements && /^no\.?$/i.test(line)) { tableMode = true; continue; }
    const option = /^\s*(?:[-*•▪◦]\s*)?(?:[☐☑□]|\[\s*[x ]?\s*\])?\s*([A-D])[.)]\s*(.*)$/i.exec(line);
    if (option) { add(option[1].toUpperCase(), option[2]); continue; }
    const inline = inlineOptions(line);
    if (inline) { if (inline.prefix) lines.push(inline.prefix); inline.options.forEach(([key, value]) => add(key, value)); continue; }
    const checkbox = [...line.matchAll(/(?:☐|□|☑|\[\s*[x ]?\s*\])/gi)];
    if (question_type === "multiple_choice" && checkbox.length) {
      const prefix = line.slice(0, checkbox[0].index).trim();
      if (cleanStem(prefix)) lines.push(cleanStem(prefix));
      for (let part = 0; part < checkbox.length; part++) {
        const start = (checkbox[part].index ?? 0) + checkbox[part][0].length;
        const end = checkbox[part + 1]?.index ?? line.length;
        const value = cleanOption(line.slice(start, end).replace(/^[A-D][.)]\s*/i, ""));
        if (value) addAuto(value);
      }
      continue;
    }
    const stem = cleanStem(line);
    if (stem) lines.push(stem);
  }
  const question_text = lines.filter(Boolean).join("\n").trim();
  const optionList: QuestionOption[] = Object.entries(options).map(([key, value]) => ({ key, text: value }));
  return { no: block.no, question_type, question_text, options: optionList };
}
