import type { Question } from "@/lib/types";

export function normalizeQuestionAnswer(question: Question): string[] | Record<string, string> | string {
  const answer = question.correct_answer;
  if (question.question_type === "essay" && !Array.isArray(answer)) return answer.rubric ?? "";
  if (!["matching", "true_false"].includes(question.question_type) || Array.isArray(answer)) return answer;
  const choices = question.question_type === "true_false" ? ["Benar", "Salah"] : ["Sesuai", "Tidak Sesuai", "Setuju", "Tidak Setuju"];
  return Object.fromEntries(Object.entries(answer).map(([key, value]) => {
    const normalized = value.replaceAll("_", " ").toLowerCase();
    return [key, choices.find((choice) => choice.toLowerCase() === normalized) ?? value.replaceAll("_", " ")];
  }));
}

export function normalizeDifficultyLabel(value: string | null) {
  return ["MUDAH", "SEDANG", "SULIT", "HOTS"].find((label) => label.toLowerCase() === value?.toLowerCase()) ?? "";
}
