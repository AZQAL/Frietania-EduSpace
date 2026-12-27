import { memo, type ReactNode } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type QuestionPassageProps = {
  passage: string | null;
  passageGroup?: string | null;
  children: ReactNode;
};

export const QuestionPassage = memo(function QuestionPassage({
  passage,
  passageGroup,
  children,
}: QuestionPassageProps) {
  if (!passage?.trim()) return children;

  return (
    <div className="min-w-0 space-y-4">
      <Card className="border-0 bg-white shadow-sm ring-1 ring-slate-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-[#023E8A]">
            {passageGroup?.trim() || "Teks Bacaan"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-[#0F172A] sm:text-base">
            {passage}
          </p>
        </CardContent>
      </Card>
      {children}
    </div>
  );
});
