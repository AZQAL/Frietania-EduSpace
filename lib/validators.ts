import { z } from "zod";

export const studentLoginSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter."),
  class: z.string().trim().min(1, "Kelas wajib diisi."),
  token: z.string().trim().length(6, "Token siswa harus 6 karakter.")
    .regex(/^[A-HJ-NP-Z2-9]+$/, "Format token siswa tidak valid."),
});

export const teacherLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const studentSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi").max(100),
  class: z.string().trim().min(1, "Kelas wajib diisi").max(50),
  token: z.string().trim().max(6).optional(),
});

export type StudentInput = z.infer<typeof studentSchema>;
