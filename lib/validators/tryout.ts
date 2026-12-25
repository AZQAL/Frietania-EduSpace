import { z } from "zod";

export const tryoutTypeEnum = z.enum(["latihan", "ulangan", "ujian"]);

export const createTryoutSchema = z.object({
  title: z.string().trim().min(3).max(200),
  subject_id: z.string().uuid(),
  type: tryoutTypeEnum,
  duration_minutes: z.number().int().min(0).max(300),
  is_published: z.boolean().default(false),
});

export const updateTryoutSchema = createTryoutSchema.partial().extend({
  id: z.string().uuid(),
});

export const assignQuestionsSchema = z.object({
  tryout_id: z.string().uuid(),
  question_ids: z.array(z.string().uuid()).min(1),
});

export const reorderSchema = z.object({
  tryout_id: z.string().uuid(),
  ordered_question_ids: z.array(z.string().uuid()).min(1),
});

export type TryoutTypeInput = z.infer<typeof tryoutTypeEnum>;
export type CreateTryoutInput = z.infer<typeof createTryoutSchema>;
export type UpdateTryoutInput = z.infer<typeof updateTryoutSchema>;
export type AssignQuestionsInput = z.infer<typeof assignQuestionsSchema>;
export type ReorderInput = z.infer<typeof reorderSchema>;
