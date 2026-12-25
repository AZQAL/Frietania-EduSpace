"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { createQuestionAction, updateQuestionAction } from "@/app/guru/bank-soal/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { QuestionOptionsEditor } from "@/components/guru/question-options-editor";
import { normalizeDifficultyLabel, normalizeQuestionAnswer } from "@/components/guru/question-form-utils";
import type { Difficulty, Question, QuestionType, Subject } from "@/lib/types";
import { createQuestionSchema, updateQuestionSchema } from "@/lib/validators/question";
type Answer = string[] | Record<string, string> | string; type Values = { subject_id: string; question_type: QuestionType; question_text: string; passage: string; passage_group: string; explanation: string; difficulty: Difficulty; difficulty_label: string; options: Record<string, string>; correct_answer: Answer };
type Props = { open: boolean; onOpenChange: (open: boolean) => void; subjects: Subject[]; initial?: Question };
const labels = ["MUDAH", "SEDANG", "SULIT", "HOTS"] as const;
const questionTypes: QuestionType[] = ["single_choice", "multiple_choice", "true_false", "matching", "essay"];
function isDifficulty(value: string | null): value is Difficulty { return value === "easy" || value === "medium" || value === "hard"; }
function defaults(type: QuestionType = "single_choice"): Values {
  return { subject_id: "", question_type: type, question_text: "", passage: "", passage_group: "", explanation: "", difficulty: "medium", difficulty_label: "",
    options: type === "single_choice" || type === "multiple_choice" ? { A: "", B: "", C: "", D: "" } : type === "essay" ? {} : { A: "" },
    correct_answer: type === "single_choice" ? ["A"] : type === "multiple_choice" ? [] : type === "essay" ? "" : {} };
}
function fromQuestion(question: Question): Values {
  const options = Array.isArray(question.options) ? Object.fromEntries(question.options.map(({ key, text }) => [key, text])) : question.options;
  const answer = normalizeQuestionAnswer(question);
  return { ...defaults(question.question_type), question_type: question.question_type, subject_id: question.subject_id, question_text: question.question_text,
    passage: question.passage ?? "", passage_group: question.passage_group ?? "", explanation: question.explanation ?? "",
    difficulty: isDifficulty(question.difficulty) ? question.difficulty : "medium",
    difficulty_label: normalizeDifficultyLabel(question.difficulty_label), options, correct_answer: answer };
}
function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return <div className="space-y-1"><Label>{label}</Label>{children}{error && <p className="text-sm text-destructive">{error}</p>}</div>;
}
export function QuestionFormDialog({ open, onOpenChange, subjects, initial }: Props) {
  const resetKey = JSON.stringify([open, initial?.id, initial?.updated_at]);
  const [previousKey, setPreviousKey] = useState(resetKey);
  const [values, setValues] = useState(() => initial ? fromQuestion(initial) : defaults());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  if (resetKey !== previousKey) { setPreviousKey(resetKey); setValues(initial ? fromQuestion(initial) : defaults()); setErrors({}); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const common = { ...values, passage: values.passage || null, passage_group: values.passage_group || null,
      explanation: values.explanation || null, difficulty_label: values.difficulty_label || null };
    const raw = values.question_type === "essay" ? { ...common, correct_answer: String(values.correct_answer) }
      : { ...common, correct_answer: values.correct_answer };
    const parsed = initial ? updateQuestionSchema.safeParse({ ...raw, id: initial.id }) : createQuestionSchema.safeParse(raw);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      parsed.error.issues.forEach(({ path, message }) => { const key = String(path[0] ?? "form"), detail = `${path.map(String).join(".") || "form"}: ${message}`;
        next[key] = next[key] ? `${next[key]}; ${detail}` : detail; });
      setErrors(next); return;
    }
    setErrors({}); setPending(true);
    try {
      const formData = new FormData(); formData.set("payload", JSON.stringify(parsed.data));
      const result = initial ? await updateQuestionAction(formData) : await createQuestionAction(formData);
      if (!result.success) throw new Error(result.error);
      toast.success(initial ? "Soal berhasil diperbarui" : "Soal berhasil ditambahkan");
      onOpenChange(false);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Gagal menyimpan soal."); } finally { setPending(false); }
  }
  function changeType(type: string | null) {
    const selected = questionTypes.find((item) => item === type);
    if (selected && selected !== values.question_type) setValues({ ...defaults(selected), subject_id: values.subject_id,
      question_text: values.question_text, passage: values.passage, passage_group: values.passage_group, explanation: values.explanation,
      difficulty: values.difficulty, difficulty_label: values.difficulty_label });
  }
  function changeDifficulty(value: string | null) { if (isDifficulty(value)) setValues({ ...values, difficulty: value }); }
  function changeLabel(value: string | null) {
    const selected = labels.find((label) => label === value) ?? "";
    const difficulty = selected === "MUDAH" ? "easy" : selected === "SEDANG" ? "medium" : selected ? "hard" : values.difficulty;
    setValues({ ...values, difficulty_label: selected, difficulty });
  }
  const editorAnswer = typeof values.correct_answer === "string" ? [] : values.correct_answer;
  return <Dialog open={open} onOpenChange={(next) => { if (!pending) onOpenChange(next); }}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
    <form onSubmit={submit} noValidate className="space-y-4"><DialogHeader><DialogTitle>{initial ? "Edit Soal" : "Tambah Soal"}</DialogTitle></DialogHeader>
      <Field label="Mapel" error={errors.subject_id}><Select value={values.subject_id || null} onValueChange={(subject_id) => setValues({ ...values, subject_id: subject_id ?? "" })}>
        <SelectTrigger aria-label="Mapel" className="w-full"><SelectValue placeholder="Pilih mapel" /></SelectTrigger><SelectContent>{subjects.map((subject) => <SelectItem key={subject.id} value={subject.id}>{subject.name}</SelectItem>)}</SelectContent></Select></Field>
      <Field label="Tipe soal" error={errors.question_type}><Select value={values.question_type} onValueChange={changeType}>
        <SelectTrigger aria-label="Tipe soal" className="w-full"><SelectValue /></SelectTrigger><SelectContent>{questionTypes.map((type) => <SelectItem key={type} value={type}>{type.replaceAll("_", " ")}</SelectItem>)}</SelectContent></Select></Field>
      <Field label="Teks soal" error={errors.question_text}><textarea aria-label="Teks soal" className="min-h-24 w-full rounded-lg border bg-transparent p-2 text-sm" value={values.question_text} onChange={(event) => setValues({ ...values, question_text: event.target.value })} /></Field>
      <Field label="Passage" error={errors.passage}><textarea aria-label="Passage" className="min-h-20 w-full rounded-lg border bg-transparent p-2 text-sm" value={values.passage} onChange={(event) => setValues({ ...values, passage: event.target.value })} /></Field>
      <Field label="Passage group" error={errors.passage_group}><Input aria-label="Passage group" value={values.passage_group} onChange={(event) => setValues({ ...values, passage_group: event.target.value })} /></Field>
      <div className="grid gap-3 sm:grid-cols-2"><Field label="Kesulitan" error={errors.difficulty}><Select value={values.difficulty} onValueChange={changeDifficulty}>
        <SelectTrigger aria-label="Kesulitan" className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="easy">Mudah</SelectItem><SelectItem value="medium">Sedang</SelectItem><SelectItem value="hard">Sulit</SelectItem></SelectContent></Select></Field>
        <Field label="Label kesulitan" error={errors.difficulty_label}><Select value={values.difficulty_label || "none"} onValueChange={(value) => changeLabel(value === "none" ? null : value)}>
          <SelectTrigger aria-label="Label kesulitan" className="w-full"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Tanpa label</SelectItem>{labels.map((label) => <SelectItem key={label} value={label}>{label}</SelectItem>)}</SelectContent></Select></Field></div>
      {values.question_type === "essay" ? <Field label="Rubrik jawaban" error={errors.correct_answer}><textarea aria-label="Rubrik jawaban" className="min-h-20 w-full rounded-lg border p-2 text-sm" value={String(values.correct_answer)} onChange={(event) => setValues({ ...values, correct_answer: event.target.value })} /></Field>
        : <div><QuestionOptionsEditor questionType={values.question_type} options={values.options} correctAnswer={editorAnswer}
          onChange={({ options, correct_answer }) => setValues({ ...values, options, correct_answer })} />
          {(errors.correct_answer ?? errors.options) && <p className="text-sm text-destructive">{errors.correct_answer ?? errors.options}</p>}
        </div>}
      <Field label="Pembahasan" error={errors.explanation}><textarea aria-label="Pembahasan" className="min-h-20 w-full rounded-lg border bg-transparent p-2 text-sm" value={values.explanation} onChange={(event) => setValues({ ...values, explanation: event.target.value })} /></Field>
      <DialogFooter><Button type="button" variant="outline" disabled={pending} onClick={() => onOpenChange(false)}>Batal</Button>
        <Button type="submit" disabled={pending}>{pending ? "Menyimpan..." : "Simpan"}</Button></DialogFooter>
    </form>
  </DialogContent></Dialog>;
}
