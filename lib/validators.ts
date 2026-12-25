import { z } from "zod";

export const studentLoginSchema = z.object({
  name: z.string().trim().min(2).max(100),
  class: z.string().trim().min(1).max(20),
});

export const teacherLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
