"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { HistoryAttemptRow, AttemptHistoryParams } from "@/lib/queries/history";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { HistoryFilters } from "./history/HistoryFilters";
import { HistoryPagination } from "./history/HistoryPagination";
import { HistoryRow } from "./history/HistoryRow";

export type HistoryTableProps = {
  rows: HistoryAttemptRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  classFilter?: string;
  subjectId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  status?: NonNullable<AttemptHistoryParams["status"]>;
  classes: string[];
  subjects: { id: string; name: string }[];
  isLoading?: boolean;
};

export function HistoryTable(props: HistoryTableProps) {
  const router = useRouter(), pathname = usePathname(), searchParams = useSearchParams();
  const updateUrl = useCallback((key: string, value: string, resetPage = false) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    if (resetPage) params.delete("page");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);
  const changePage = (page: number) => updateUrl("page", page > 1 ? String(page) : "");
  const resetFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    ["class", "subject", "dateFrom", "dateTo", "search", "status", "page"].forEach((key) => params.delete(key));
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <Card className="min-w-0 border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardHeader>
        <CardTitle className="text-xl text-[#0F172A]">Riwayat Nilai</CardTitle>
        <CardDescription>Riwayat pengerjaan try out, status, dan hasil siswa.</CardDescription>
      </CardHeader>
      <CardContent className="min-w-0 space-y-5">
        <HistoryFilters {...props} onChange={updateUrl} onReset={resetFilters} />
        <div className="overflow-x-auto rounded-lg border">
          <Table className="min-w-[1320px]">
            <TableHeader className="bg-slate-50"><TableRow>
              {["Nama Siswa", "Kelas", "Try Out", "Mapel", "Status", "Skor", "Kategori", "Benar/Total", "Mulai", "Selesai", "Aksi"].map((label) => <TableHead key={label}>{label}</TableHead>)}
            </TableRow></TableHeader>
            <TableBody>
              {props.isLoading ? Array.from({ length: 5 }, (_, row) => <TableRow key={row}>
                {Array.from({ length: 11 }, (_, cell) => <td className="p-3" key={cell}><Skeleton className="h-4 w-20" /></td>)}
              </TableRow>) : props.rows.length ? props.rows.map((row) => <HistoryRow key={row.id} row={row} />) : (
                <TableRow><td className="p-8 text-center text-sm text-slate-500" colSpan={11}>Belum ada riwayat nilai</td></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <HistoryPagination page={props.page} totalPages={props.totalPages} total={props.total} onPageChange={changePage} />
      </CardContent>
    </Card>
  );
}
