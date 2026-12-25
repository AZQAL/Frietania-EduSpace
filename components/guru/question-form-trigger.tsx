"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { QuestionFormDialog } from "@/components/guru/question-form-dialog";
import type { Subject } from "@/lib/types";

export function QuestionFormTrigger({ subjects }: { subjects: Subject[] }) {
  const [open, setOpen] = useState(false);
  return <>
    <Button onClick={() => setOpen(true)}>Tambah Soal</Button>
    <QuestionFormDialog open={open} onOpenChange={setOpen} subjects={subjects} />
  </>;
}
