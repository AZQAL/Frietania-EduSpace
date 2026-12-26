"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type RankingPaginationProps = {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function RankingPagination({ page, totalPages, total, onPageChange }: RankingPaginationProps) {
  const pages = Math.max(totalPages, 1);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p aria-live="polite" className="text-sm text-slate-600">Halaman {page} dari {pages} (total {total})</p>
      <div className="flex gap-2">
        <Button className="h-11 min-h-11 flex-1 sm:flex-none" disabled={page <= 1} onClick={() => onPageChange(page - 1)} variant="outline">
          <ChevronLeft aria-hidden="true" />Sebelumnya
        </Button>
        <Button className="h-11 min-h-11 flex-1 sm:flex-none" disabled={page >= pages} onClick={() => onPageChange(page + 1)} variant="outline">
          Berikutnya<ChevronRight aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
