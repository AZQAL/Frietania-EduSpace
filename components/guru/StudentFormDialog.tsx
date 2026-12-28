"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Student } from "@/lib/types";
import { studentSchema, type StudentInput } from "@/lib/validators";

type StudentFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student?: Student | null;
  onSubmit: (input: StudentInput) => Promise<void>;
  isSubmitting?: boolean;
};

export function StudentFormDialog({ open, onOpenChange, student, onSubmit, isSubmitting = false }: StudentFormDialogProps) {
  const resetKey = JSON.stringify([open, student?.id, student?.name, student?.class]);
  const initialValues = { name: student?.name ?? "", class: student?.class ?? "", token: "" };
  const [previousKey, setPreviousKey] = useState(resetKey);
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<{ name?: string; class?: string; token?: string }>({});
  if (resetKey !== previousKey) {
    setPreviousKey(resetKey);
    setValues(initialValues);
    setErrors({});
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = studentSchema.safeParse(values);
    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;
      setErrors({ name: fields.name?.[0], class: fields.class?.[0], token: fields.token?.[0] });
      return;
    }
    setErrors({});
    try {
      await onSubmit(result.data);
      onOpenChange(false);
    } catch (error) {
      const details =
        error && typeof error === "object"
          ? (error as { code?: unknown; flag?: unknown })
          : {};
      if (details.code === "23505" || details.code === "DUPLICATE" || details.flag === "DUPLICATE") {
        toast.error("Nama + kelas sudah ada");
      } else {
        toast.error(error instanceof Error ? error.message : "Gagal menyimpan siswa");
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!isSubmitting) onOpenChange(nextOpen); }}>
      <DialogContent showCloseButton={!isSubmitting}>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <DialogHeader><DialogTitle>{student ? "Edit Siswa" : "Tambah Siswa"}</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="student-name">Nama</Label>
            <Input id="student-name" value={values.name}
              onChange={(event) => setValues({ ...values, name: event.target.value })}
              aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "student-name-error" : undefined} className="h-10 min-h-10" />
            {errors.name && <p id="student-name-error" className="text-sm text-destructive">{errors.name}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="student-class">Kelas</Label>
            <Input id="student-class" value={values.class}
              onChange={(event) => setValues({ ...values, class: event.target.value })}
              aria-invalid={Boolean(errors.class)} aria-describedby={errors.class ? "student-class-error" : undefined} className="h-10 min-h-10" />
            {errors.class && <p id="student-class-error" className="text-sm text-destructive">{errors.class}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="student-token">Token</Label>
            <Input id="student-token" maxLength={6} placeholder="Kosongkan untuk generate otomatis 6 karakter"
              value={values.token} onChange={(event) => setValues({ ...values, token: event.target.value.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, "") })}
              aria-describedby={errors.token ? "student-token-error" : undefined} className="h-10 min-h-10" />
            {errors.token && <p id="student-token-error" className="text-sm text-destructive">{errors.token}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={isSubmitting}
              onClick={() => onOpenChange(false)}>Batal</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Menyimpan..." : "Simpan"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
