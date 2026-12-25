"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type StudentPaginationProps = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (p: number) => void;
  onPageSizeChange: (s: number) => void;
};

const PAGE_SIZES = [10, 25, 50] as const;

export function StudentPagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: StudentPaginationProps) {
  const pageCount = Math.ceil(total / pageSize);
  const firstItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, total);

  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p aria-live="polite" className="text-sm text-muted-foreground">
        Menampilkan {firstItem}–{lastItem} dari {total}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <label className="text-sm whitespace-nowrap" htmlFor="student-page-size">
            Per halaman
          </label>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => {
              const size = Number(value);
              if (PAGE_SIZES.some((allowedSize) => allowedSize === size)) {
                onPageSizeChange(size);
              }
            }}
          >
            <SelectTrigger
              id="student-page-size"
              aria-label="Jumlah per halaman"
              className="h-10 min-h-10 w-full sm:w-24"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZES.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Button
            className="h-10 min-h-10 flex-1 sm:flex-none"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            variant="outline"
          >
            <ChevronLeft aria-hidden="true" />
            Prev
          </Button>
          <span className="min-w-max text-sm" aria-label={`Halaman ${page} dari ${Math.max(1, pageCount)}`}>
            {page} / {Math.max(1, pageCount)}
          </span>
          <Button
            className="h-10 min-h-10 flex-1 sm:flex-none"
            disabled={page >= pageCount}
            onClick={() => onPageChange(page + 1)}
            variant="outline"
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
