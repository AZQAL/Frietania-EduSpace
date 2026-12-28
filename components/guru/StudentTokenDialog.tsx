"use client";

import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type Props = { name: string; token: string; open: boolean; onOpenChange: (open: boolean) => void };

export function StudentTokenDialog({ name, token, open, onOpenChange }: Props) {
  async function copy() {
    try { await navigator.clipboard.writeText(token); toast.success("Token disalin"); }
    catch { toast.error("Gagal menyalin token"); }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent><DialogHeader><DialogTitle>Token Siswa</DialogTitle></DialogHeader>
        <p className="text-sm text-slate-600">Token untuk <strong>{name}</strong></p>
        <code className="rounded-lg border bg-slate-50 p-3 text-center text-xl font-bold tracking-widest text-[#023E8A]">{token}</code>
        <DialogFooter><Button type="button" onClick={copy}>Copy</Button><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Tutup</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
