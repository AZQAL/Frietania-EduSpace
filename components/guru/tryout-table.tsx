"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { deleteTryoutAction } from "@/app/guru/tryout/actions";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TryoutFormDialog } from "@/components/guru/tryout-form-dialog";
import type { Subject, Tryout } from "@/lib/types";

type Props = { tryouts: Tryout[]; subjects: Subject[] };

export function TryoutTable({ tryouts, subjects }: Props) {
  const subjectNames = new Map(subjects.map(({ id, name }) => [id, name]));
  const [deleting, setDeleting] = useState<Tryout | null>(null);
  const [editing, setEditing] = useState<Tryout | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  async function confirmDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      const result = await deleteTryoutAction(deleting.id);
      if (!result.success) throw new Error(result.error);
      toast.success("Try Out berhasil dihapus");
      setDeleting(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghapus Try Out.");
    } finally {
      setIsDeleting(false);
    }
  }
  const actions = (tryout: Tryout) => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="sm">Aksi</Button>} />
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setEditing(tryout)}>Edit</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setDeleting(tryout)}>Hapus</DropdownMenuItem>
        <DropdownMenuItem render={<Link href={`/guru/tryout/${tryout.id}`} />}>Lihat Detail</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
  const subjectName = (tryout: Tryout) => subjectNames.get(tryout.subject_id) ?? "Mapel tidak ditemukan";
  return (
    <>
      {tryouts.length === 0 ? <p className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Belum ada Try Out.</p> : <>
        <div className="space-y-3 md:hidden">{tryouts.map((tryout) => (
          <article key={tryout.id} className="space-y-3 rounded-xl border bg-white p-4">
            <header className="flex items-start justify-between gap-2">
              <Link className="font-semibold text-primary hover:underline" href={`/guru/tryout/${tryout.id}`}>{tryout.title}</Link>
              {actions(tryout)}
            </header>
            <p className="text-sm text-slate-600">{subjectName(tryout)}</p>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Badge variant="secondary" className="capitalize">{tryout.type}</Badge>
              <span>{tryout.duration_minutes} menit</span>
              <Badge variant={tryout.is_published ? "default" : "outline"}>{tryout.is_published ? "Published" : "Draft"}</Badge>
            </div>
          </article>
        ))}</div>
        <div className="hidden overflow-hidden rounded-xl border bg-white md:block">
          <Table><TableHeader><TableRow>
            <TableHead>Judul</TableHead><TableHead>Mapel</TableHead><TableHead>Tipe</TableHead>
            <TableHead>Durasi</TableHead><TableHead>Status publish</TableHead><TableHead>Aksi</TableHead>
          </TableRow></TableHeader><TableBody>{tryouts.map((tryout) => (
            <TableRow key={tryout.id}>
              <TableCell><Link className="font-medium text-primary hover:underline" href={`/guru/tryout/${tryout.id}`}>{tryout.title}</Link></TableCell>
              <TableCell>{subjectName(tryout)}</TableCell>
              <TableCell><Badge variant="secondary" className="capitalize">{tryout.type}</Badge></TableCell>
              <TableCell>{tryout.duration_minutes} menit</TableCell>
              <TableCell><Badge variant={tryout.is_published ? "default" : "outline"}>{tryout.is_published ? "Published" : "Draft"}</Badge></TableCell>
              <TableCell>{actions(tryout)}</TableCell>
            </TableRow>
          ))}</TableBody></Table>
        </div>
      </>}
      <TryoutFormDialog open={Boolean(editing)} onOpenChange={(open) => { if (!open) setEditing(null); }}
        subjects={subjects} initial={editing ?? undefined} />
      <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => { if (!open && !isDeleting) setDeleting(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Hapus Try Out?</AlertDialogTitle>
            <AlertDialogDescription>Try Out &quot;{deleting?.title}&quot; dan data terkait akan dihapus.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
            <AlertDialogAction disabled={isDeleting} onClick={confirmDelete}>
              {isDeleting ? "Menghapus..." : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
