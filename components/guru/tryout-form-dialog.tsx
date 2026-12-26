"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { createTryoutAction, updateTryoutAction } from "@/app/guru/tryout/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Subject, Tryout } from "@/lib/types";
import { createTryoutSchema, updateTryoutSchema } from "@/lib/validators/tryout";
type Values = { title: string; subject_id: string; class: string; type: string; duration_minutes: number; is_published: boolean };
type Props = { open: boolean; onOpenChange: (open: boolean) => void; subjects: Subject[]; initial?: Tryout };
const emptyValues: Values = { title: "", subject_id: "", class: "", type: "latihan", duration_minutes: 60, is_published: false };
export function TryoutFormDialog({ open, onOpenChange, subjects, initial }: Props) {
  const resetKey = JSON.stringify([open, initial?.id, initial?.title, initial?.subject_id, initial?.class, initial?.type, initial?.duration_minutes, initial?.is_published]);
  const initialValues: Values = initial ? { title: initial.title, subject_id: initial.subject_id, class: initial.class ?? "", type: initial.type, duration_minutes: initial.duration_minutes, is_published: initial.is_published } : emptyValues;
  const [previousKey, setPreviousKey] = useState(resetKey);
  const [values, setValues] = useState<Values>(emptyValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  if (resetKey !== previousKey) {
    setPreviousKey(resetKey);
    setValues(initialValues);
    setErrors({});
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = initial ? updateTryoutSchema.safeParse({ ...values, id: initial.id }) : createTryoutSchema.safeParse(values);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string" && !next[field]) next[field] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    setIsSubmitting(true);
    try {
      const formData = new FormData(); Object.entries(parsed.data).forEach(([key, value]) => formData.set(key, String(value)));
      const result = initial ? await updateTryoutAction(formData) : await createTryoutAction(formData);
      if (!result.success) throw new Error(result.error);
      toast.success(initial ? "Try Out berhasil diperbarui" : "Try Out berhasil ditambahkan");
      onOpenChange(false);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Gagal menyimpan Try Out."); }
    finally { setIsSubmitting(false); }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!isSubmitting) onOpenChange(next); }}>
      <DialogContent>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <DialogHeader><DialogTitle>{initial ? "Edit Try Out" : "Tambah Try Out"}</DialogTitle></DialogHeader>
          <div className="space-y-2"><Label htmlFor="tryout-title">Judul</Label>
            <Input id="tryout-title" className="h-10" value={values.title}
              onChange={(event) => setValues({ ...values, title: event.target.value })} />
            {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}</div>
          <div className="space-y-2"><Label htmlFor="tryout-subject">Mapel</Label>
            <Select value={values.subject_id || null} onValueChange={(value) => setValues({ ...values, subject_id: value ?? "" })}>
              <SelectTrigger id="tryout-subject" className="h-10 w-full"><SelectValue placeholder="Pilih mapel" /></SelectTrigger>
              <SelectContent>{subjects.map((subject) => <SelectItem key={subject.id} value={subject.id}>{subject.name}</SelectItem>)}</SelectContent>
            </Select>
            {errors.subject_id && <p className="text-sm text-destructive">{errors.subject_id}</p>}</div>
          <div className="space-y-2"><Label htmlFor="tryout-class">Kelas</Label>
            <Select value={values.class || "all"} onValueChange={(value) => setValues({ ...values, class: value === "all" ? "" : value ?? "" })}>
              <SelectTrigger id="tryout-class" className="h-10 w-full"><SelectValue placeholder="Semua kelas" /></SelectTrigger>
              <SelectContent><SelectItem value="all">Semua kelas</SelectItem><SelectItem value="6">Kelas 6</SelectItem><SelectItem value="9">Kelas 9</SelectItem></SelectContent>
            </Select>
            {errors.class && <p className="text-sm text-destructive">{errors.class}</p>}</div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label htmlFor="tryout-type">Tipe</Label>
              <Select value={values.type} onValueChange={(type) => setValues({ ...values, type: type ?? "" })}>
                <SelectTrigger id="tryout-type" className="h-10 w-full"><SelectValue /></SelectTrigger><SelectContent>
                  <SelectItem value="latihan">Latihan</SelectItem><SelectItem value="ulangan">Ulangan</SelectItem><SelectItem value="ujian">Ujian</SelectItem>
                </SelectContent>
              </Select>
              {errors.type && <p className="text-sm text-destructive">{errors.type}</p>}</div>
            <div className="space-y-2"><Label htmlFor="tryout-duration">Durasi (menit)</Label>
              <Input id="tryout-duration" type="number" min={0} max={300} className="h-10" value={values.duration_minutes}
                onChange={(event) => setValues({ ...values, duration_minutes: Number(event.target.value) })} />
              {errors.duration_minutes && <p className="text-sm text-destructive">{errors.duration_minutes}</p>}</div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={values.is_published}
              onChange={(event) => setValues({ ...values, is_published: event.target.checked })} />
            Publikasikan Try Out
          </label>
          {errors.is_published && <p className="text-sm text-destructive">{errors.is_published}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => onOpenChange(false)}>Batal</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Menyimpan..." : "Simpan"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
