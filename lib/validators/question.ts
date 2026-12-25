import { z } from "zod";

const answerOption = z.enum(["A", "B", "C", "D"]);
const optionRecord = z.record(answerOption, z.string());
const optionList = z.array(z.object({ key: z.string().min(1), text: z.string() }));
const questionOptions = z.union([optionRecord, optionList]);
const statementOptions = z.union([z.record(z.string().min(1), z.string()), optionList])
  .refine((options) => (Array.isArray(options) ? options.map(({ text }) => text) : Object.values(options))
    .filter((text) => text.trim()).length >= 2, "Minimal dua pernyataan harus diisi.");
const commonQuestionSchema = z.object({
  subject_id: z.guid(),
  question_text: z.string().trim().min(5),
  explanation: z.string().nullable(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  difficulty_label: z.enum(["MUDAH", "SEDANG", "SULIT", "HOTS"]).nullable(),
  passage: z.string().nullable(),
  passage_group: z.string().nullable(),
});

const singleChoiceSchema = commonQuestionSchema.extend({
  question_type: z.literal("single_choice"),
  options: questionOptions,
  correct_answer: z.tuple([answerOption]),
});
const multipleChoiceSchema = commonQuestionSchema.extend({
  question_type: z.literal("multiple_choice"),
  options: questionOptions,
  correct_answer: z.array(answerOption).min(2),
});
const trueFalseSchema = commonQuestionSchema.extend({
  question_type: z.literal("true_false"),
  options: statementOptions,
  correct_answer: z.record(z.string(), z.enum(["Benar", "Salah"])),
});
const matchingSchema = commonQuestionSchema.extend({
  question_type: z.literal("matching"),
  options: statementOptions,
  correct_answer: z.record(z.string(), z.enum(["Sesuai", "Tidak Sesuai", "Setuju", "Tidak Setuju"])),
});
const essaySchema = commonQuestionSchema.extend({
  question_type: z.literal("essay"),
  correct_answer: z.string().optional(),
});

export const createQuestionSchema = z.discriminatedUnion("question_type", [
  singleChoiceSchema, multipleChoiceSchema, trueFalseSchema, matchingSchema, essaySchema,
]);
export const updateQuestionSchema = z.discriminatedUnion("question_type", [
  singleChoiceSchema.partial().extend({ id: z.guid(), question_type: z.literal("single_choice") }),
  multipleChoiceSchema.partial().extend({ id: z.guid(), question_type: z.literal("multiple_choice") }),
  trueFalseSchema.partial().extend({ id: z.guid(), question_type: z.literal("true_false") }),
  matchingSchema.partial().extend({ id: z.guid(), question_type: z.literal("matching") }),
  essaySchema.partial().extend({ id: z.guid(), question_type: z.literal("essay") }),
]);

export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
export type UpdateQuestionInput = z.infer<typeof updateQuestionSchema>;
