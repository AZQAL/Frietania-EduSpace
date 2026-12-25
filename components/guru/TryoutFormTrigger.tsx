"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TryoutFormDialog } from "@/components/guru/tryout-form-dialog";
import type { Subject } from "@/lib/types";

export function TryoutFormTrigger({ subjects }: { subjects: Subject[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button className="h-11" onClick={() => setOpen(true)}>Tambah Try Out</Button>
      <TryoutFormDialog open={open} onOpenChange={setOpen} subjects={subjects} />
    </>
  );
}
