"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AssignQuestionDialog } from "@/components/guru/AssignQuestionDialog";
import { assignQuestionsAction } from "@/app/guru/tryout/actions";
import type { Question } from "@/lib/types";

type Props = { tryoutId: string; bankQuestions: Question[]; assignedIds: string[]; subjectId: string };

export function AssignQuestionsTrigger(props: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  async function assign(questionIds: string[], orderNoMap: Record<string, number>) {
    const orderedIds = [...questionIds].sort((a, b) => orderNoMap[a] - orderNoMap[b]);
    const result = await assignQuestionsAction(props.tryoutId, orderedIds);
    if (!result.success) throw new Error(result.error);
    router.refresh();
  }
  return (
    <>
      <Button onClick={() => setOpen(true)}>Assign Soal</Button>
      <AssignQuestionDialog open={open} onOpenChange={setOpen}
        tryout={{ id: props.tryoutId, subject_id: props.subjectId }}
        existingQuestionIds={props.assignedIds} bankQuestions={props.bankQuestions} onAssign={assign} />
    </>
  );
}
