"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImportResultSummary } from "@/components/guru/import-result-summary";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Subject, Tryout } from "@/lib/types";

type Props = { open: boolean; onOpenChange: (open: boolean) => void; subjects: Subject[]; tryouts?: Tryout[] };
type Result = { summary: { total_parsed: number; total_inserted: number; total_error: number }; errors: { no: number; message: string }[] };
type ApiResult = { success?: boolean; error?: string; summary?: Result["summary"]; errors?: Result["errors"] };
const maxFileSize = 2 * 1024 * 1024;
const validDocx = (file: File) => file.size > 0 && file.size <= maxFileSize && file.name.toLowerCase().endsWith(".docx");
const formatError = (messages: string[]) => messages.some((message) =>
  /heading kunci jawaban|opsi [a-d]|format kunci|pernyataan soal|tidak ditemukan/i.test(message));
const formatMessage = "Format DOCX belum sesuai template. Silakan unduh Template DOCX, lalu salin soal Anda ke dalam template tersebut.";

export function ImportDocxDialog({ open, onOpenChange, subjects, tryouts }: Props) {
  const router = useRouter();
  const [subjectId, setSubjectId] = useState("");
  const [tryoutId, setTryoutId] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [formatNotice, setFormatNotice] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const availableTryouts = tryouts?.filter((tryout) => tryout.subject_id === subjectId) ?? [];
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget), soal = form.get("file_soal"), kunci = form.get("file_kunci");
    if (!subjectId) { setError("Pilih mapel terlebih dahulu."); return; }
    if (!(soal instanceof File) || !validDocx(soal)) { setError("File soal wajib berupa .docx dan maksimal 2MB."); return; }
    if (kunci instanceof File && kunci.name && !validDocx(kunci)) { setError("File kunci harus .docx dan maksimal 2MB."); return; }
    if (!(kunci instanceof File) || !kunci.name) form.delete("file_kunci");
    form.set("subject_id", subjectId);
    if (tryoutId) form.set("tryout_id", tryoutId); else form.delete("tryout_id");
    setError(""); setFormatNotice(false); setResult(null); setPending(true);
    try {
      const response = await fetch("/api/guru/questions/import-docx", { method: "POST", body: form });
      const body = await response.json() as ApiResult;
      if (!response.ok || !body.success || !body.summary || !body.errors) throw new Error(body.error ?? "Impor soal gagal.");
      setResult({ summary: body.summary, errors: body.errors });
      if (formatError(body.errors.map((item) => item.message))) setFormatNotice(true);
      toast.success("Impor soal selesai.");
      router.refresh();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Impor soal gagal.";
      setError(formatError([message]) ? formatMessage : message);
      toast.error(formatError([message]) ? formatMessage : message);
    }
    finally { setPending(false); }
  }
  return <Dialog open={open} onOpenChange={(next) => { if (!pending) onOpenChange(next); }}>
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
      <form onSubmit={submit} className="space-y-4">
        <DialogHeader><DialogTitle>Impor Soal (.docx)</DialogTitle><DialogDescription>Unggah soal, pilih mapel, dan sesuaikan kunci jika tersedia.</DialogDescription></DialogHeader>
        <label className="block space-y-1 text-sm">File Soal (.docx) wajib<Input name="file_soal" type="file" accept=".docx" /></label>
        <label className="block space-y-1 text-sm">File Kunci &amp; Pembahasan (.docx, opsional)<Input name="file_kunci" type="file" accept=".docx" /></label>
        <Select value={subjectId || null} onValueChange={(value) => { setSubjectId(value ?? ""); setTryoutId(""); }}>
          <SelectTrigger aria-label="Mapel" className="w-full"><SelectValue placeholder="Pilih mapel" /></SelectTrigger>
          <SelectContent>{subjects.map((subject) => <SelectItem key={subject.id} value={subject.id}>{subject.name}</SelectItem>)}</SelectContent>
        </Select>
        {tryouts && <Select value={tryoutId || "none"} onValueChange={(value) => setTryoutId(value === "none" ? "" : value ?? "")}>
          <SelectTrigger aria-label="Try Out (opsional)" className="w-full"><SelectValue placeholder="Tanpa Try Out" /></SelectTrigger>
          <SelectContent><SelectItem value="none">Tanpa Try Out</SelectItem>{availableTryouts.map((tryout) =>
            <SelectItem key={tryout.id} value={tryout.id}>{tryout.title}</SelectItem>)}</SelectContent>
        </Select>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {formatNotice && <div role="alert" className="space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <p>{formatMessage}</p><a className="font-medium text-[#023E8A] underline" href="/api/guru/questions/template-docx">Unduh Template DOCX</a>
        </div>}
        {result && <ImportResultSummary result={result} />}
        <DialogFooter className="flex-wrap sm:justify-between">
          <a className="text-sm text-primary underline" href="/api/guru/questions/template-docx">Unduh Template DOCX</a>
          <div className="flex gap-2"><Button type="button" variant="outline" disabled={pending} onClick={() => onOpenChange(false)}>Tutup</Button>
            <Button type="submit" disabled={pending}>{pending ? "Mengimpor..." : "Impor"}</Button></div>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>;
}

export function ImportDocxDialogTrigger(props: Pick<Props, "subjects" | "tryouts">) {
  const [open, setOpen] = useState(false);
  return <><Button type="button" onClick={() => setOpen(true)}>Impor Soal (.docx)</Button>
    <ImportDocxDialog {...props} open={open} onOpenChange={setOpen} /></>;
}
