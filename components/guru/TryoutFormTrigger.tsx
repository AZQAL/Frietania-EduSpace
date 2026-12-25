"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TryoutFormDialog } from "@/components/guru/tryout-form-dialog";
import type { Subject, Tryout } from "@/lib/types";

export function TryoutFormTrigger({ subjects, initial }: { subjects: Subject[]; initial?: Tryout }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button className="h-11" onClick={() => setOpen(true)}>{initial ? "Edit" : "Tambah Try Out"}</Button>
      <TryoutFormDialog open={open} onOpenChange={setOpen} subjects={subjects} initial={initial} />
    </>
  );
}
