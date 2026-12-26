"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Subject } from "@/lib/types";
import { updateSubjectSchema, type UpdateSubjectInput } from "@/lib/queries/subjects.schema";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject?: Subject | null;
  onSubmit: (input: UpdateSubjectInput) => Promise<void>;
  loading?: boolean;
};
type Values = { name: string; code: string; is_active: boolean };
type Errors = Partial<Record<keyof Values, string>>;

export function SubjectFormDialog({ open, onOpenChange, subject, onSubmit, loading = false }: Props) {
  const resetKey = JSON.stringify([open, subject?.id, subject?.name, subject?.code, subject?.is_active]);
  const initial: Values = { name: subject?.name ?? "", code: subject?.code ?? "", is_active: subject?.is_active ?? true };
  const [previousKey, setPreviousKey] = useState(resetKey);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  if (resetKey !== previousKey) {
    setPreviousKey(resetKey);
    setValues(initial);
    setErrors({});
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = updateSubjectSchema.safeParse(values);
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      setErrors({ name: fields.name?.[0], code: fields.code?.[0], is_active: fields.is_active?.[0] });
      return;
    }
    setErrors({});
    try {
      await onSubmit(parsed.data);
      toast.success(subject ? "Mapel berhasil diperbarui." : "Mapel berhasil ditambahkan.");
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menyimpan mapel.");
    }
  }
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!loading) onOpenChange(next); }}>
      <DialogContent showCloseButton={!loading} className="max-w-[calc(100%-2rem)] sm:max-w-md">
        <form noValidate onSubmit={submit} className="space-y-4">
          <DialogHeader><DialogTitle>{subject ? "Edit Mapel" : "Tambah Mapel"}</DialogTitle></DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="subject-name">Nama Mapel</Label>
            <Input id="subject-name" className="h-10" value={values.name} aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "subject-name-error" : undefined}
              onChange={(event) => setValues({ ...values, name: event.target.value })} />
            {errors.name && <p id="subject-name-error" className="text-sm text-destructive">{errors.name}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="subject-code">Kode Mapel</Label>
            <Input id="subject-code" className="h-10 uppercase" value={values.code} aria-invalid={Boolean(errors.code)}
              aria-describedby={errors.code ? "subject-code-error" : undefined}
              onChange={(event) => setValues({ ...values, code: event.target.value.toUpperCase() })} />
            {errors.code && <p id="subject-code-error" className="text-sm text-destructive">{errors.code}</p>}
          </div>
          <label className="flex min-h-11 items-center gap-3 rounded-lg border px-3 text-sm">
            <input type="checkbox" className="size-4" checked={values.is_active}
              onChange={(event) => setValues({ ...values, is_active: event.target.checked })} />
            Mapel aktif
          </label>
          {errors.is_active && <p className="text-sm text-destructive">{errors.is_active}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={loading} onClick={() => onOpenChange(false)}>Batal</Button>
            <Button type="submit" disabled={loading}>{loading ? "Menyimpan..." : "Simpan"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
