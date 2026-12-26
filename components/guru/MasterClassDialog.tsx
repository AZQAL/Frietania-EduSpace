"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Class } from "@/lib/types";

type Props = { open: boolean; onOpenChange: (open: boolean) => void; item?: Class | null;
  onSubmit: (name: string, isActive: boolean) => Promise<void>; loading: boolean };

export function MasterClassDialog({ open, onOpenChange, item, onSubmit, loading }: Props) {
  const [name, setName] = useState(item?.name ?? "");
  const [active, setActive] = useState(item?.is_active ?? true);
  async function submit(event: FormEvent) {
    event.preventDefault(); if (!name.trim()) { toast.error("Nama kelas wajib diisi."); return; }
    try { await onSubmit(name.trim(), active); onOpenChange(false); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Gagal menyimpan kelas."); }
  }
  return <Dialog open={open} onOpenChange={(next) => { if (!loading) onOpenChange(next); }}>
    <DialogContent><form onSubmit={submit} className="space-y-4"><DialogHeader><DialogTitle>{item ? "Edit Kelas" : "Tambah Kelas"}</DialogTitle></DialogHeader>
      <div className="space-y-2"><Label htmlFor="master-class-name">Nama Kelas</Label><Input id="master-class-name" value={name} onChange={(event) => setName(event.target.value)} /></div>
      <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />Aktif</label>
      <DialogFooter><Button type="button" variant="outline" disabled={loading} onClick={() => onOpenChange(false)}>Batal</Button><Button type="submit" disabled={loading || !name.trim()}>{loading ? "Menyimpan..." : "Simpan"}</Button></DialogFooter>
    </form></DialogContent>
  </Dialog>;
}
