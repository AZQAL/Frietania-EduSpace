"use client";

import { LoaderCircle } from "lucide-react";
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

type FinishDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  total: number;
  answeredCount: number;
  unansweredCount: number;
  onConfirm: () => void | Promise<void>;
  isPending: boolean;
};

export function FinishDialog({
  open,
  onOpenChange,
  answeredCount,
  unansweredCount,
  onConfirm,
  isPending,
}: FinishDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-[#023E8A]">Selesaikan TKA?</AlertDialogTitle>
          <AlertDialogDescription>
            {answeredCount} terjawab, {unansweredCount} belum dijawab. Soal belum dijawab
            dihitung salah.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Batal</AlertDialogCancel>
          <AlertDialogAction
            disabled={isPending}
            className="h-11 bg-[#023E8A] text-white hover:bg-[#023E8A]/90"
            onClick={() => void onConfirm()}
          >
            {isPending && <LoaderCircle className="animate-spin" aria-hidden="true" />}
            Selesai &amp; Lihat Nilai
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
