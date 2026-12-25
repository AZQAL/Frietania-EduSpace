"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { SubjectCard } from "@/components/siswa/SubjectCard";
import type { Attempt, Subject, Tryout } from "@/lib/types";
import { startAttempt } from "@/app/siswa/actions";

type CardData = {
  subject: Subject;
  tryout: Tryout;
  attempt: Attempt | null;
  status: "not_started" | "in_progress" | "finished";
};

export function SubjectCardGrid({ cards }: { cards: CardData[] }) {
  const router = useRouter();
  const handleStart = async (tryoutId: string) => {
    try {
      const result = await startAttempt(tryoutId);
      if ("error" in result) {
        toast.error(result.error.message);
        return;
      }
      router.push(`/siswa/tka/${result.attemptId}`);
    } catch (error) {
      console.error("Could not start student attempt:", error);
      toast.error("Tryout belum dapat dimulai. Silakan coba lagi.");
    }
  };
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <SubjectCard key={card.tryout.id} {...card} onStart={handleStart} />
      ))}
    </div>
  );
}
