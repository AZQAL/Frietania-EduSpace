"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { togglePublishAction } from "@/app/guru/tryout/actions";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export function TryoutPublishToggle({ id, title, published }: { id: string; title: string; published: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  async function toggle() {
    setPending(true);
    try {
      const result = await togglePublishAction(id, !published);
      if (!result.success) throw new Error(result.error);
      toast.success(published ? "Try Out dinonaktifkan" : "Try Out diaktifkan");
      setOpen(false); router.refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Gagal mengubah status Try Out."); }
    finally { setPending(false); }
  }
  return (
    <>
      <Button type="button" variant={published ? "outline" : "default"} onClick={() => setOpen(true)}>
        {published ? "Nonaktifkan" : "Aktifkan"}
      </Button>
      <AlertDialog open={open} onOpenChange={(next) => { if (!pending) setOpen(next); }}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{published ? "Nonaktifkan Try Out?" : "Aktifkan Try Out?"}</AlertDialogTitle>
          <AlertDialogDescription>Try Out &quot;{title}&quot; akan {published ? "tidak terlihat oleh siswa" : "ditampilkan kepada siswa sesuai kelas"}.</AlertDialogDescription>
        </AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={pending}>Batal</AlertDialogCancel>
          <AlertDialogAction disabled={pending} onClick={toggle}>{pending ? "Memproses..." : published ? "Nonaktifkan" : "Aktifkan"}</AlertDialogAction>
        </AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </>
  );
}
