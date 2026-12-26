"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { RankingStudentRow } from "@/lib/queries/ranking";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RankingFilters } from "./ranking/RankingFilters";
import { RankingPagination } from "./ranking/RankingPagination";
import { RankingRow } from "./ranking/RankingRow";
import { Skeleton } from "@/components/ui/skeleton";

export type RankingTableProps = {
  rows: RankingStudentRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  classFilter?: string;
  search?: string;
  subjectId?: string;
  tryoutId?: string;
  classes: string[];
  subjects?: { id: string; name: string }[];
  tryouts?: { id: string; title: string }[];
  isLoading?: boolean;
};

export function RankingTable(props: RankingTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const updateUrl = useCallback((key: string, value: string, resetPage = false) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    if (resetPage) params.delete("page");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);
  const navigatePage = (page: number) => updateUrl("page", page > 1 ? String(page) : "");
  const resetFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    ["class", "search", "subject", "tryout", "page"].forEach((key) => params.delete(key));
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <Card className="min-w-0 border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardHeader>
        <CardTitle className="text-xl text-[#0F172A]">Ranking Siswa</CardTitle>
        <CardDescription>Urutan berdasarkan rata-rata nilai dan jumlah TKA selesai.</CardDescription>
      </CardHeader>
      <CardContent className="min-w-0 space-y-5">
        <RankingFilters {...props} onChange={updateUrl} onReset={resetFilters} />
        <div className="overflow-x-auto rounded-lg border">
          <Table className="min-w-[1120px]">
            <TableHeader className="bg-slate-50">
              <TableRow>
                {["#", "Nama Siswa", "Kelas", "Try Out", "Mapel", "Rata-rata", "Benar/Total", "TKA Selesai", "Selesai Pada"].map((label) => (
                  <TableHead key={label}>{label}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {props.isLoading ? Array.from({ length: 5 }, (_, index) => (
                <TableRow key={index}>{Array.from({ length: 9 }, (_, cell) => (
                  <td className="p-3" key={cell}><Skeleton className="h-4 w-20" /></td>
                ))}</TableRow>
              )) : props.rows.length ? props.rows.map((row, index) => (
                <RankingRow key={row.id} row={row} rank={(props.page - 1) * props.pageSize + index + 1} />
              )) : (
                <TableRow><td className="p-8 text-center text-sm text-slate-500" colSpan={9}>Belum ada data ranking</td></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <RankingPagination page={props.page} totalPages={props.totalPages} total={props.total} onPageChange={navigatePage} />
      </CardContent>
    </Card>
  );
}
