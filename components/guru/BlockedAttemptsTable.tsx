"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { BlockedAttempt } from "@/lib/queries/attempt-security";
import { unblockBlockedAttempt } from "@/app/guru/pengawasan/actions";

function formatDate(value: string | null) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function BlockedAttemptsTable({ items }: { items: BlockedAttempt[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<BlockedAttempt | null>(null);
  const [pending, setPending] = useState(false);
  async function unblock() {
    if (!selected) return;
    setPending(true);
    try {
      const result = await unblockBlockedAttempt(selected.id);
      if (!result.success) throw new Error(result.error);
      toast.success("Blokir attempt berhasil dibuka");
      setSelected(null); router.refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Gagal membuka blokir."); }
    finally { setPending(false); }
  }
  if (!items.length) return <p className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Tidak ada siswa yang terblokir.</p>;
  return (
    <>
      <div className="overflow-x-auto rounded-xl border bg-white">
        <Table className="min-w-[760px]"><TableHeader className="bg-[#F8FAFC]"><TableRow>
          <TableHead>Nama Siswa</TableHead><TableHead>Kelas</TableHead><TableHead>Try Out</TableHead>
          <TableHead>Pelanggaran</TableHead><TableHead>Waktu Blokir</TableHead><TableHead>Aksi</TableHead>
        </TableRow></TableHeader><TableBody>{items.map((item) =>
          <TableRow key={item.id}><TableCell className="font-medium">{item.student?.name ?? "(Siswa dihapus)"}</TableCell>
            <TableCell>{item.student?.class ?? "-"}</TableCell><TableCell>{item.tryout?.title ?? "-"}</TableCell>
            <TableCell><Badge className="bg-red-100 text-red-700">{item.violation_count}</Badge></TableCell>
            <TableCell>{formatDate(item.blocked_at)}</TableCell><TableCell><Button size="sm" variant="outline" className="min-h-11" onClick={() => setSelected(item)}>Buka Blokir</Button></TableCell>
          </TableRow>)}</TableBody></Table>
      </div>
      <AlertDialog open={Boolean(selected)} onOpenChange={(open) => { if (!open && !pending) setSelected(null); }}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Buka blokir attempt?</AlertDialogTitle>
          <AlertDialogDescription>Attempt siswa {selected?.student?.name ?? ""} akan bisa mengerjakan kembali dan jumlah pelanggaran direset.</AlertDialogDescription>
        </AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={pending}>Batal</AlertDialogCancel>
          <AlertDialogAction disabled={pending} onClick={() => void unblock()}>{pending ? "Memproses..." : "Buka Blokir"}</AlertDialogAction>
        </AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </>
  );
}
