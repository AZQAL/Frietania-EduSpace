"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Student } from "@/lib/types";

type StudentDeleteDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student | null;
  onConfirm: () => Promise<void>;
  isDeleting?: boolean;
};

export function StudentDeleteDialog({
  open,
  onOpenChange,
  student,
  onConfirm,
  isDeleting = false,
}: StudentDeleteDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Hapus Siswa?</AlertDialogTitle>
          <AlertDialogDescription>
            {student
              ? `Apakah Anda yakin ingin menghapus siswa ${student.name}? Tindakan ini tidak dapat dibatalkan.`
              : "Siswa yang dipilih tidak tersedia."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isDeleting || !student}
            onClick={() => {
              void onConfirm();
            }}
          >
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
