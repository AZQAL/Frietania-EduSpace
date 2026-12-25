import type { SupabaseClient } from "@supabase/supabase-js";
import type { Attempt, AttemptAnswer, Question, QuestionAnswerValue, QuestionType } from "@/lib/types";

function sameSet(left: string[], right: string[]) {
  const leftSet = new Set(left);
  const rightSet = new Set(right);
  return leftSet.size > 0 && leftSet.size === rightSet.size &&
    [...leftSet].every((value) => rightSet.has(value));
}

export function isAnswerCorrect(
  type: QuestionType, selected: QuestionAnswerValue, correct: QuestionAnswerValue,
) {
  if (type === "essay" || selected === null || correct === null) return false;
  if (type === "single_choice") {
    return Array.isArray(selected) && Array.isArray(correct) &&
      selected[0] !== undefined && selected[0] === correct[0];
  }
  if (type === "multiple_choice") {
    return Array.isArray(selected) && Array.isArray(correct) && sameSet(selected, correct);
  }
  if (Array.isArray(selected) || Array.isArray(correct)) {
    return Array.isArray(selected) && Array.isArray(correct) &&
      selected.length === 1 && correct.length === 1 && selected[0] === correct[0];
  }
  const expected = Object.entries(correct);
  return expected.length > 0 && expected.every(([key, value]) => selected[key] === value);
}

export async function persistAttemptScore(
  client: SupabaseClient, attempt: Attempt, questions: Question[], answers: AttemptAnswer[],
): Promise<Attempt> {
  const answerByQuestion = new Map(answers.map((answer) => [answer.question_id, answer]));
  let correctCount = 0;
  const updates = questions.flatMap((question) => {
    const answer = answerByQuestion.get(question.id);
    const isCorrect = isAnswerCorrect(
      question.question_type, answer?.selected_answer ?? null, question.correct_answer,
    );
    if (isCorrect) correctCount += 1;
    return answer ? [{
      attempt_id: attempt.id,
      question_id: question.id,
      selected_answer: answer.selected_answer,
      answered_at: answer.answered_at ?? new Date().toISOString(),
      is_correct: isCorrect,
    }] : [];
  });
  if (updates.length) {
    const { error } = await client.from("attempt_answers").upsert(updates, {
      onConflict: "attempt_id,question_id",
    });
    if (error) throw error;
  }
  const totalCount = questions.length;
  const score = totalCount ? Number(((correctCount / totalCount) * 100).toFixed(2)) : 0;
  const { data, error } = await client.from("attempts").update({
    status: "completed", finished_at: new Date().toISOString(), score,
    correct_count: correctCount, total_count: totalCount,
  }).eq("id", attempt.id).eq("status", "in_progress").select("*").maybeSingle();
  if (error) throw error;
  if (data) return data as Attempt;
  const latest = await client.from("attempts").select("*").eq("id", attempt.id).maybeSingle();
  if (latest.error) throw latest.error;
  if (latest.data?.status === "completed" || latest.data?.status === "finished") {
    return latest.data as Attempt;
  }
  throw new Error("Attempt berubah status sebelum selesai");
}
