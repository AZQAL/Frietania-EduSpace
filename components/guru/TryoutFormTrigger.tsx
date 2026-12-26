"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TryoutFormDialog } from "@/components/guru/tryout-form-dialog";
import type { Subject, Tryout } from "@/lib/types";

export function TryoutFormTrigger({ subjects, availableClasses, initial }: { subjects: Subject[]; availableClasses: string[]; initial?: Tryout }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button className="h-11" onClick={() => setOpen(true)}>{initial ? "Edit" : "Tambah Try Out"}</Button>
      <TryoutFormDialog open={open} onOpenChange={setOpen} subjects={subjects} availableClasses={availableClasses} initial={initial} />
    </>
  );
}
