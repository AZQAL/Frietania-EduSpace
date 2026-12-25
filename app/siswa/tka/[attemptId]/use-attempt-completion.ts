"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { finishAttempt } from "../../actions";

type SaveRef = { current: Promise<unknown> | null };

export function useAttemptCompletion(
  attemptId: string,
  saveInFlight: SaveRef,
  recapHref = `/siswa/rekap/${attemptId}`,
) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const finishing = useRef(false);
  const complete = useCallback(async () => {
    if (finishing.current) return;
    if (saveInFlight.current) {
      try {
        await saveInFlight.current;
      } catch {
        // Save failures are already reported; timer expiry must still submit.
      }
    }
    if (finishing.current) return;
    finishing.current = true;
    setPending(true);
    try {
      const result = await finishAttempt(attemptId);
      if ("error" in result) throw new Error(result.error.message);
      router.push(recapHref);
    } catch (error) {
      console.error("Could not finish student attempt:", error);
      toast.error(error instanceof Error ? error.message : "TKA belum dapat diselesaikan.");
      finishing.current = false;
      setPending(false);
    }
  }, [attemptId, recapHref, router, saveInFlight]);
  return { pending, complete };
}
