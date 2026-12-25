"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { createTryoutAction } from "@/app/guru/tryout/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Subject } from "@/lib/types";
import { createTryoutSchema, tryoutTypeEnum, type CreateTryoutInput } from "@/lib/validators/tryout";

const initialValues: CreateTryoutInput = {
  title: "", subject_id: "", type: "latihan", duration_minutes: 60, is_published: false,
};

export function TryoutFormDialog({ subjects }: { subjects: Subject[] }) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(initialValues);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = createTryoutSchema.safeParse(values);
    if (!parsed.success) return toast.error(parsed.error.issues[0]?.message ?? "Data Try Out tidak valid.");
    setIsSubmitting(true);
    try {
      const result = await createTryoutAction(parsed.data);
      if (!result.ok) throw new Error(result.message);
      toast.success("Try Out berhasil ditambahkan");
      setValues(initialValues);
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal membuat Try Out.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => { if (!isSubmitting) setOpen(nextOpen); }}>
      <Button className="h-11" onClick={() => setOpen(true)}>Tambah Try Out</Button>
      <DialogContent>
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <DialogHeader><DialogTitle>Tambah Try Out</DialogTitle></DialogHeader>
          <div className="space-y-2"><Label htmlFor="tryout-title">Judul</Label>
            <Input id="tryout-title" value={values.title} className="h-10"
              onChange={(event) => setValues({ ...values, title: event.target.value })} /></div>
          <div className="space-y-2"><Label htmlFor="tryout-subject">Mapel</Label>
            <select id="tryout-subject" required value={values.subject_id} className="h-10 w-full rounded-lg border bg-white px-3"
              onChange={(event) => setValues({ ...values, subject_id: event.target.value })}>
              <option value="">Pilih mapel</option>{subjects.map((subject) =>
                <option key={subject.id} value={subject.id}>{subject.name}</option>)}
            </select></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label htmlFor="tryout-type">Tipe</Label>
              <select id="tryout-type" value={values.type} className="h-10 w-full rounded-lg border bg-white px-3"
                onChange={(event) => {
                  const type = tryoutTypeEnum.safeParse(event.target.value);
                  if (type.success) setValues({ ...values, type: type.data });
                }}>
                <option value="latihan">Latihan</option><option value="ulangan">Ulangan</option><option value="ujian">Ujian</option>
              </select></div>
            <div className="space-y-2"><Label htmlFor="tryout-duration">Durasi (menit)</Label>
              <Input id="tryout-duration" type="number" min={0} max={300} value={values.duration_minutes} className="h-10"
                onChange={(event) => setValues({ ...values, duration_minutes: Number(event.target.value) })} /></div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={values.is_published}
              onChange={(event) => setValues({ ...values, is_published: event.target.checked })} />
            Publikasikan Try Out
          </label>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => setOpen(false)}>Batal</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Menyimpan..." : "Simpan"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
