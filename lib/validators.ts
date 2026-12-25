import { z } from "zod";

export const studentLoginSchema = z.object({
  name: z.string().trim().min(2).max(100),
  class: z.string().trim().min(1).max(20),
});

export const teacherLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const studentSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(100),
  class: z.string().trim().min(1, "Kelas wajib diisi").max(50),
});

export type StudentInput = z.infer<typeof studentSchema>;
