"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MasterClassDialog } from "@/components/guru/MasterClassDialog";
import { MasterClassTable } from "@/components/guru/MasterClassTable";
import type { Class } from "@/lib/types";
import { createMasterClass, updateMasterClass, deleteMasterClass } from "@/app/guru/master-kelas/actions";

export function MasterClassManager({ initialItems }: { initialItems: Class[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Class | null>(null);
  const [deleting, setDeleting] = useState<Class | null>(null);
  const [loading, setLoading] = useState(false);
  const filtered = useMemo(() => items.filter((item) => item.name.toLowerCase().includes(search.toLowerCase().trim())), [items, search]);
  async function submit(name: string, isActive: boolean) {
    setLoading(true);
    try {
      const result = editing ? await updateMasterClass(editing.id, name, isActive) : await createMasterClass(name);
      if (!result.success) throw new Error(result.error);
      toast.success(editing ? "Kelas berhasil diperbarui" : "Kelas berhasil ditambahkan");
      setOpen(false); setEditing(null); router.refresh();
    } finally { setLoading(false); }
  }
  async function remove() {
    if (!deleting) return;
    setLoading(true);
    try {
      const result = await deleteMasterClass(deleting.id);
      if (!result.success) throw new Error(result.error);
      setItems((current) => current.filter((item) => item.id !== deleting.id));
      toast.success("Kelas berhasil dihapus"); setDeleting(null); router.refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Gagal menghapus kelas."); }
    finally { setLoading(false); }
  }
  return <section className="space-y-5"><header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><h1 className="text-2xl font-semibold text-[#023E8A]">Master Kelas</h1><Button className="min-h-11" onClick={() => { setEditing(null); setOpen(true); }}>Tambah Kelas</Button></header>
    <Input aria-label="Cari kelas" placeholder="Cari nama kelas..." value={search} onChange={(event) => setSearch(event.target.value)} className="min-h-11" />
    <MasterClassTable items={filtered} onEdit={(item) => { setEditing(item); setOpen(true); }} onDelete={setDeleting} />
    <MasterClassDialog open={open} onOpenChange={setOpen} item={editing} onSubmit={submit} loading={loading} />
    <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => { if (!open) setDeleting(null); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Hapus kelas {deleting?.name}?</AlertDialogTitle></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={loading}>Batal</AlertDialogCancel><AlertDialogAction variant="destructive" disabled={loading} onClick={() => void remove()}>{loading ? "Menghapus..." : "Hapus"}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </section>;
}
