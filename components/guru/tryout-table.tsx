"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { deleteTryoutAction, togglePublishAction } from "@/app/guru/tryout/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TryoutFormDialog } from "@/components/guru/tryout-form-dialog";
import { TryoutTableMobile } from "@/components/guru/TryoutTableMobile";
import { TryoutTableDialogs } from "@/components/guru/TryoutTableDialogs";
import type { Subject, Tryout } from "@/lib/types";

type Props = { tryouts: Tryout[]; subjects: Subject[]; availableClasses: string[] };

export function TryoutTable({ tryouts, subjects, availableClasses }: Props) {
  const router = useRouter();
  const subjectNames = new Map(subjects.map(({ id, name }) => [id, name]));
  const [deleting, setDeleting] = useState<Tryout | null>(null);
  const [editing, setEditing] = useState<Tryout | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toggling, setToggling] = useState<Tryout | null>(null);
  const [isToggling, setIsToggling] = useState(false);
  async function confirmToggle() {
    if (!toggling) return;
    setIsToggling(true);
    try {
      const result = await togglePublishAction(toggling.id, !toggling.is_published);
      if (!result.success) throw new Error(result.error);
      toast.success(toggling.is_published ? "Try Out dinonaktifkan" : "Try Out diaktifkan");
      setToggling(null); router.refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Gagal mengubah status Try Out."); }
    finally { setIsToggling(false); }
  }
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
        <DropdownMenuItem onClick={() => setToggling(tryout)}>{tryout.is_published ? "Nonaktifkan" : "Aktifkan"}</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setDeleting(tryout)}>Hapus</DropdownMenuItem>
        <DropdownMenuItem render={<Link href={`/guru/tryout/${tryout.id}`} />}>Lihat Detail</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
  const subjectName = (tryout: Tryout) => subjectNames.get(tryout.subject_id) ?? "Mapel tidak ditemukan";
  return (
    <>
      {tryouts.length === 0 ? <p className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Belum ada Try Out.</p> : <>
        <TryoutTableMobile tryouts={tryouts} subjects={subjects} actions={actions} />
        <div className="hidden overflow-hidden rounded-xl border bg-white md:block">
          <Table><TableHeader><TableRow>
            <TableHead>Judul</TableHead><TableHead>Mapel</TableHead><TableHead>Kelas</TableHead><TableHead>Tipe</TableHead>
            <TableHead>Durasi</TableHead><TableHead>Status publish</TableHead><TableHead>Aksi</TableHead>
          </TableRow></TableHeader><TableBody>{tryouts.map((tryout) => (
            <TableRow key={tryout.id}>
              <TableCell><Link className="font-medium text-primary hover:underline" href={`/guru/tryout/${tryout.id}`}>{tryout.title}</Link></TableCell>
              <TableCell>{subjectName(tryout)}</TableCell>
              <TableCell>{tryout.class || "Semua"}</TableCell>
              <TableCell><Badge variant="secondary" className="capitalize">{tryout.type}</Badge></TableCell>
              <TableCell>{tryout.duration_minutes} menit</TableCell>
              <TableCell><Badge variant={tryout.is_published ? "default" : "outline"}>{tryout.is_published ? "Published" : "Draft"}</Badge></TableCell>
              <TableCell>{actions(tryout)}</TableCell>
            </TableRow>
          ))}</TableBody></Table>
        </div>
      </>}
      <TryoutFormDialog open={Boolean(editing)} onOpenChange={(open) => { if (!open) setEditing(null); }}
        subjects={subjects} availableClasses={availableClasses} initial={editing ?? undefined} />
      <TryoutTableDialogs toggling={toggling} isToggling={isToggling}
        deleting={deleting} isDeleting={isDeleting}
        onToggleOpen={(open) => { if (!open && !isToggling) setToggling(null); }}
        onDeleteOpen={(open) => { if (!open && !isDeleting) setDeleting(null); }}
        onToggle={confirmToggle} onDelete={confirmDelete} />
    </>
  );
}
