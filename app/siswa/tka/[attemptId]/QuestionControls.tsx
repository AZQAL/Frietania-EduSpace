"use client";

import { Button } from "@/components/ui/button";
import { FinishDialog } from "@/components/siswa/FinishDialog";

type QuestionControlsProps = {
  index: number;
  total: number;
  answeredCount: number;
  saving: boolean;
  pending: boolean;
  dialogOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onPrevious: () => void;
  onNext: () => void;
  onFinish: () => void;
  onConfirm: () => void | Promise<void>;
};

export function QuestionControls(props: QuestionControlsProps) {
  const unansweredCount = props.total - props.answeredCount;
  return (
    <>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="outline" className="min-h-11"
          disabled={props.index === 0 || props.saving || props.pending}
          onClick={props.onPrevious}>Sebelumnya</Button>
        {props.index < props.total - 1 ? (
          <Button className="min-h-11 bg-[#023E8A] text-white"
            disabled={props.saving || props.pending} onClick={props.onNext}>Berikutnya</Button>
        ) : (
          <Button className="min-h-11 bg-[#023E8A] text-white"
            disabled={props.pending || props.saving} onClick={props.onFinish}>Selesai</Button>
        )}
      </div>
      <FinishDialog
        open={props.dialogOpen}
        onOpenChange={props.onOpenChange}
        total={props.total}
        answeredCount={props.answeredCount}
        unansweredCount={unansweredCount}
        onConfirm={props.onConfirm}
        isPending={props.pending}
      />
    </>
  );
}
