"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { blockExamAttempt, recordExamViolation } from "@/app/siswa/exam-security-actions";

type Props = { attemptId: string; initialViolationCount: number; initialBlocked: boolean };

export function ExamSecurityGuard({ attemptId, initialViolationCount, initialBlocked }: Props) {
  const router = useRouter();
  const lastEvent = useRef(0);
  const count = useRef(initialViolationCount);
  const [warning, setWarning] = useState<number | null>(null);
  const [blocked, setBlocked] = useState(initialBlocked);
  const trigger = useCallback((type: string) => {
    const now = Date.now();
    if (now - lastEvent.current < 1000 || blocked) return;
    lastEvent.current = now;
    void (async () => {
      const result = await recordExamViolation(attemptId, type);
      if ("error" in result) return;
      count.current = result.violation_count;
      if (result.is_blocked) {
        await blockExamAttempt(attemptId);
        setBlocked(true);
        router.refresh();
      } else setWarning(result.violation_count);
    })();
  }, [attemptId, blocked, router]);

  useEffect(() => {
    if (initialBlocked) return;
    const visibility = () => { if (document.visibilityState !== "visible") trigger("tab_hidden"); };
    const blur = () => trigger("window_blur");
    const pagehide = () => trigger("pagehide");
    let width = window.innerWidth;
    const resize = () => {
      if (Math.abs(window.innerWidth - width) > 160) trigger("split_screen");
      width = window.innerWidth;
    };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("blur", blur); window.addEventListener("pagehide", pagehide); window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("blur", blur); window.removeEventListener("pagehide", pagehide); window.removeEventListener("resize", resize);
    };
  }, [initialBlocked, trigger]);

  if (blocked) return (
    <AlertDialog open>
      <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Ujian Ditutup</AlertDialogTitle>
        <AlertDialogDescription>Ujian ditutup karena 3 pelanggaran. Hubungi guru.</AlertDialogDescription>
      </AlertDialogHeader><AlertDialogFooter><AlertDialogAction onClick={() => router.push("/siswa/pilih-mapel")}>Kembali</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
    </AlertDialog>
  );
  return <Dialog open={warning !== null} onOpenChange={(open) => { if (!open) setWarning(null); }}>
    <DialogContent showCloseButton={false}><DialogHeader><DialogTitle>Peringatan Pelanggaran</DialogTitle></DialogHeader>
      <p className="text-sm">Jangan keluar dari halaman ujian. Pelanggaran ke-{warning} dari 3.</p>
      <DialogFooter><Button onClick={() => setWarning(null)}>Saya Mengerti</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
