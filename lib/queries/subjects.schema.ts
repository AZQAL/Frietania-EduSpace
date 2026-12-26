import { z } from "zod";

export const subjectSchema = z.object({
  name: z.string().trim().min(2, "Nama mapel minimal 2 karakter."),
  code: z.string().trim().min(1, "Kode mapel wajib diisi.")
    .transform((code) => code.toUpperCase()),
});

export const updateSubjectSchema = subjectSchema.extend({
  is_active: z.boolean(),
});

export const subjectIdSchema = z.guid();

export type SubjectInput = z.infer<typeof subjectSchema>;
export type UpdateSubjectInput = z.infer<typeof updateSubjectSchema>;
