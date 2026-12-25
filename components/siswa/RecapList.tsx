"use client";

import { Check, MinusCircle, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { QuestionAnswerValue, QuestionType } from "@/lib/types";

type RecapItem = {
  orderNo: number;
  questionText: string;
  questionType: QuestionType;
  selectedAnswer: QuestionAnswerValue;
  correctAnswer: QuestionAnswerValue;
  isCorrect: boolean;
  answered: boolean;
};

type RecapListProps = { items: RecapItem[] };

function formatAnswer(type: QuestionType, value: QuestionAnswerValue) {
  if (value === null) return "Belum Dijawab";
  if (Array.isArray(value)) {
    const keys = value.filter((answer) => answer.trim());
    if (!keys.length) return "Belum Dijawab";
    return type === "single_choice" ? keys[0] : keys.join(", ");
  }
  const answers = Object.entries(value).filter(([, answer]) => answer.trim());
  return answers.length
    ? answers.map(([key, answer]) => `${key}: ${answer}`).join(", ")
    : "Belum Dijawab";
}

export function RecapList({ items }: RecapListProps) {
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const status = !item.answered
          ? {
              label: "Belum Dijawab",
              Icon: MinusCircle,
              style: "bg-slate-100 text-slate-600",
            }
          : item.isCorrect
            ? { label: "Benar", Icon: Check, style: "bg-emerald-50 text-emerald-700" }
            : { label: "Salah", Icon: X, style: "bg-red-50 text-red-700" };
        const StatusIcon = status.Icon;

        return (
          <Card key={item.orderNo} className="border-0 bg-white shadow-sm ring-1 ring-slate-200">
            <CardContent className="flex min-w-0 flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0 space-y-1">
                <p className="truncate text-sm font-medium text-[#0F172A]">
                  <span className="mr-2 text-[#023E8A]">{item.orderNo}.</span>
                  {item.questionText}
                </p>
                <p className="truncate text-sm text-slate-600">
                  Jawaban Anda: {formatAnswer(item.questionType, item.selectedAnswer)}
                  {!item.isCorrect && (
                    <span className="ml-2 text-slate-500">
                      · Kunci: {formatAnswer(item.questionType, item.correctAnswer)}
                    </span>
                  )}
                </p>
              </div>
              <Badge className={`w-fit shrink-0 gap-1 ${status.style}`}>
                <StatusIcon aria-hidden="true" />
                {status.label}
              </Badge>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
