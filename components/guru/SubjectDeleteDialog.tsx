"use client";

import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Subject } from "@/lib/types";

type DeleteResult = void | {
  success: boolean;
  code?: "INVALID_ID" | "SUBJECT_IN_USE" | "DELETE_FAILED";
  message?: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject: Subject | null;
  onConfirm: () => Promise<DeleteResult>;
  loading: boolean;
};

const inUseMessage = "Mapel masih dipakai tryout/soal.";

export function SubjectDeleteDialog({ open, onOpenChange, subject, onConfirm, loading }: Props) {
  async function confirm() {
    try {
      const result = await onConfirm();
      if (result && result.success === false) {
        toast.error(result.code === "SUBJECT_IN_USE" || /23503|foreign key|masih dipakai/i.test(result.message ?? "")
          ? inUseMessage : result.message || "Gagal menghapus mapel.");
        return;
      }
      toast.success("Mapel berhasil dihapus.");
      onOpenChange(false);
    } catch (error) {
      const details = error && typeof error === "object" ? error as { code?: string; message?: string } : {};
      toast.error(details.code === "23503" || /23503|foreign key|masih dipakai/i.test(details.message ?? "")
        ? inUseMessage : error instanceof Error ? error.message : "Gagal menghapus mapel.");
    }
  }
  return (
    <AlertDialog open={open} onOpenChange={(next) => { if (!loading) onOpenChange(next); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus Mapel?</AlertDialogTitle>
          <AlertDialogDescription>
            {subject
              ? `Mapel "${subject.name}" (${subject.code}) akan dihapus permanen.`
              : "Mapel yang dipilih tidak tersedia."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Batal</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={loading || !subject}
            onClick={() => { void confirm(); }}>
            {loading ? "Menghapus..." : "Hapus"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
