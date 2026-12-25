import type { AttemptAnswer, Question } from "@/lib/types";
import { RecapItem } from "./RecapItem";

type RecapListProps = {
  items: Array<{ question: Question; answer: AttemptAnswer | null }>;
};

export function RecapList({ items }: RecapListProps) {
  if (!items.length) {
    return <p className="rounded-xl border border-dashed p-6 text-center text-slate-500">Belum ada soal</p>;
  }

  return (
    <div className="space-y-3">
      {items.map(({ question, answer }) => (
        <RecapItem key={question.id} question={question} answer={answer} />
      ))}
    </div>
  );
}
