"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { QuestionType } from "@/lib/types";

type CorrectAnswer = string[] | Record<string, string>;
export type OptionsEditorValue = { options: Record<string, string>; correct_answer: CorrectAnswer };
type Props = {
  questionType: QuestionType;
  options: Record<string, string>;
  correctAnswer: CorrectAnswer;
  onChange: (value: OptionsEditorValue) => void;
};
const choiceLetters = ["A", "B", "C", "D"];
const statementLetters = Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index));

export function QuestionOptionsEditor({ questionType, options, correctAnswer, onChange }: Props) {
  if (questionType === "essay") return null;
  if (questionType === "single_choice" || questionType === "multiple_choice") {
    const selected = Array.isArray(correctAnswer) ? correctAnswer : [];
    return <fieldset className="space-y-3"><legend className="text-sm font-medium">Opsi dan kunci jawaban</legend>
      {choiceLetters.map((letter) => <div key={letter} className="flex items-center gap-2">
        <span className="w-5 text-sm font-medium">{letter}</span>
        <Input aria-label={`Opsi ${letter}`} value={options[letter] ?? ""}
          onChange={(event) => onChange({ options: { ...options, [letter]: event.target.value }, correct_answer: selected })} />
        <label className="flex shrink-0 items-center gap-1 text-sm">
          <input type={questionType === "single_choice" ? "radio" : "checkbox"} name="correct-answer" checked={selected.includes(letter)}
            onChange={(event) => onChange({ options, correct_answer: questionType === "single_choice" ? [letter]
              : event.target.checked ? [...selected, letter] : selected.filter((item) => item !== letter) })} />
          Kunci
        </label>
      </div>)}
      {questionType === "multiple_choice" && selected.length < 2 && <p className="text-sm text-destructive">Pilih minimal dua jawaban benar.</p>}
    </fieldset>;
  }
  const answers = Array.isArray(correctAnswer) ? {} : correctAnswer;
  const answerValues = questionType === "true_false" ? ["Benar", "Salah"] : ["Sesuai", "Tidak Sesuai", "Setuju", "Tidak Setuju"];
  const addStatement = () => {
    const key = statementLetters.find((letter) => !(letter in options));
    if (key) onChange({ options: { ...options, [key]: "" }, correct_answer: { ...answers, [key]: answerValues[0] } });
  };
  return <fieldset className="space-y-3"><legend className="text-sm font-medium">Pernyataan dan kunci jawaban</legend>
    {Object.keys(options).sort().map((key) => <div key={key} className="grid gap-2 sm:grid-cols-[1fr_10rem_auto]">
      <Input aria-label={`Pernyataan ${key}`} value={options[key]}
        onChange={(event) => onChange({ options: { ...options, [key]: event.target.value }, correct_answer: answers })} />
      <Select value={answers[key] ?? null} onValueChange={(value) => onChange({ options, correct_answer: { ...answers, [key]: value ?? "" } })}>
        <SelectTrigger aria-label={`Kunci pernyataan ${key}`} className="w-full"><SelectValue placeholder="Pilih kunci" /></SelectTrigger>
        <SelectContent>{answerValues.map((value) => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent>
      </Select>
      <Button type="button" variant="outline" onClick={() => {
        const nextOptions = { ...options }; delete nextOptions[key];
        const nextAnswers = { ...answers }; delete nextAnswers[key];
        onChange({ options: nextOptions, correct_answer: nextAnswers });
      }}>Hapus</Button>
    </div>)}
    <Button type="button" variant="outline" disabled={Object.keys(options).length >= statementLetters.length} onClick={addStatement}>Tambah pernyataan</Button>
  </fieldset>;
}
