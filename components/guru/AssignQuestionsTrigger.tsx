"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AssignQuestionsDialog } from "@/components/guru/assign-questions-dialog";
import type { Question } from "@/lib/types";

type Props = { tryoutId: string; bankQuestions: Question[]; assignedIds: string[] };

export function AssignQuestionsTrigger(props: Props) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Assign Soal</Button>
      <AssignQuestionsDialog {...props} open={open} onOpenChange={setOpen} />
    </>
  );
}
