"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { QuestionType } from "@/lib/types";

type Answer = string[] | Record<string, string> | string;
type Props = {
  questionType: QuestionType;
  options: Record<string, string>;
  correctAnswer: Answer;
  onOptionsChange: (options: Record<string, string>) => void;
  onCorrectAnswerChange: (answer: Answer) => void;
  error?: string;
};
const letters = ["A", "B", "C", "D"];

export function QuestionOptionsEditor({ questionType, options, correctAnswer, onOptionsChange, onCorrectAnswerChange, error }: Props) {
  if (questionType === "essay") return null;
  if (questionType === "single_choice" || questionType === "multiple_choice") {
    const selected = Array.isArray(correctAnswer) ? correctAnswer : [];
    return <fieldset className="space-y-3"><legend className="text-sm font-medium">Opsi dan kunci jawaban</legend>
      {letters.map((letter) => <div key={letter} className="flex items-center gap-2">
        <span className="w-5 text-sm font-medium">{letter}</span>
        <Input aria-label={`Opsi ${letter}`} value={options[letter] ?? ""} onChange={(event) => onOptionsChange({ ...options, [letter]: event.target.value })} />
        <label className="flex shrink-0 items-center gap-1 text-sm">
          <input type={questionType === "single_choice" ? "radio" : "checkbox"} name="correct-answer"
            checked={selected.includes(letter)} onChange={(event) => onCorrectAnswerChange(questionType === "single_choice"
              ? [letter] : event.target.checked ? [...selected, letter] : selected.filter((item) => item !== letter))} />
          Kunci
        </label>
      </div>)}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </fieldset>;
  }
  const answers = !Array.isArray(correctAnswer) && typeof correctAnswer === "object" ? correctAnswer : {};
  const values = questionType === "true_false" ? ["Benar", "Salah"] : ["Sesuai", "Tidak Sesuai", "Setuju", "Tidak Setuju"];
  const addStatement = () => {
    const key = letters.find((letter) => !(letter in options));
    if (key) onOptionsChange({ ...options, [key]: "" });
  };
  return <fieldset className="space-y-3"><legend className="text-sm font-medium">Pernyataan dan kunci jawaban</legend>
    {Object.keys(options).sort().map((key) => <div key={key} className="grid gap-2 sm:grid-cols-[1fr_10rem_auto]">
      <Input aria-label={`Pernyataan ${key}`} value={options[key]} onChange={(event) => onOptionsChange({ ...options, [key]: event.target.value })} />
      <Select value={answers[key] ?? null} onValueChange={(value) => onCorrectAnswerChange({ ...answers, [key]: value ?? "" })}>
        <SelectTrigger className="w-full"><SelectValue placeholder="Pilih kunci" /></SelectTrigger>
        <SelectContent>{values.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent>
      </Select>
      <Button type="button" variant="outline" onClick={() => {
        const nextOptions = { ...options }; delete nextOptions[key]; onOptionsChange(nextOptions);
        const nextAnswers = { ...answers }; delete nextAnswers[key]; onCorrectAnswerChange(nextAnswers);
      }}>Hapus</Button>
    </div>)}
    <Button type="button" variant="outline" disabled={Object.keys(options).length >= letters.length} onClick={addStatement}>Tambah pernyataan</Button>
    {error && <p className="text-sm text-destructive">{error}</p>}
  </fieldset>;
}
