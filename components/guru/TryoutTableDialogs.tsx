"use client";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import type { Tryout } from "@/lib/types";

type Props = {
  toggling: Tryout | null; isToggling: boolean;
  deleting: Tryout | null; isDeleting: boolean;
  onToggleOpen: (open: boolean) => void; onDeleteOpen: (open: boolean) => void;
  onToggle: () => void; onDelete: () => void;
};

export function TryoutTableDialogs(props: Props) {
  return (
    <>
      <AlertDialog open={Boolean(props.toggling)} onOpenChange={props.onToggleOpen}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{props.toggling?.is_published ? "Nonaktifkan Try Out?" : "Aktifkan Try Out?"}</AlertDialogTitle>
          <AlertDialogDescription>Try Out &quot;{props.toggling?.title}&quot; akan {props.toggling?.is_published ? "tidak terlihat oleh siswa" : "ditampilkan sesuai kelas"}.</AlertDialogDescription>
        </AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={props.isToggling}>Batal</AlertDialogCancel>
          <AlertDialogAction disabled={props.isToggling} onClick={props.onToggle}>{props.isToggling ? "Memproses..." : "Lanjut"}</AlertDialogAction>
        </AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={Boolean(props.deleting)} onOpenChange={props.onDeleteOpen}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Hapus Try Out?</AlertDialogTitle>
          <AlertDialogDescription>Try Out &quot;{props.deleting?.title}&quot; dan data terkait akan dihapus.</AlertDialogDescription>
        </AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={props.isDeleting}>Batal</AlertDialogCancel>
          <AlertDialogAction disabled={props.isDeleting} onClick={props.onDelete}>{props.isDeleting ? "Menghapus..." : "Hapus"}</AlertDialogAction>
        </AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </>
  );
}
