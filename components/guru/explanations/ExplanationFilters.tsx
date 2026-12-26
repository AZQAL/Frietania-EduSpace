import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

type ExplanationFiltersProps = {
  subjectId: string;
  tryoutId: string;
  difficulty: string;
  search: string;
  subjects: { id: string; name: string }[];
  tryouts: { id: string; title: string }[];
};

export function ExplanationFilters({ subjectId, tryoutId, difficulty, search, subjects, tryouts }: ExplanationFiltersProps) {
  return (
    <form action="/guru/pembahasan" className="grid min-w-0 grid-cols-1 gap-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2 xl:grid-cols-5">
      <input type="hidden" name="page" value="1" />
      <label className="space-y-1 text-sm font-medium text-[#0F172A]">Mapel
        <select name="subject" defaultValue={subjectId} className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm">
          <option value="all">Semua Mapel</option>{subjects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <label className="space-y-1 text-sm font-medium text-[#0F172A]">Try Out
        <select name="tryout" defaultValue={tryoutId} className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm">
          <option value="all">Semua Try Out</option>{tryouts.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </label>
      <label className="space-y-1 text-sm font-medium text-[#0F172A]">Kesulitan
        <select name="difficulty" defaultValue={difficulty} className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm">
          <option value="all">Semua Tingkat</option><option value="easy">Mudah</option><option value="medium">Sedang</option><option value="hard">Sulit / HOTS</option>
        </select>
      </label>
      <label className="space-y-1 text-sm font-medium text-[#0F172A]">Cari soal
        <input name="search" type="search" defaultValue={search} placeholder="Cari teks soal..." className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm" />
      </label>
      <div className="flex items-end gap-2">
        <Button className="h-11 flex-1" type="submit"><Search aria-hidden="true" />Terapkan</Button>
        <Link className="inline-flex h-11 items-center justify-center rounded-lg border border-slate-300 px-3 text-sm font-medium text-[#023E8A] hover:bg-slate-50" href="/guru/pembahasan">Reset</Link>
      </div>
    </form>
  );
}

function pageHref(filters: ExplanationFiltersProps, page: number) {
  const params = new URLSearchParams();
  if (filters.subjectId !== "all") params.set("subject", filters.subjectId);
  if (filters.tryoutId !== "all") params.set("tryout", filters.tryoutId);
  if (filters.difficulty !== "all") params.set("difficulty", filters.difficulty);
  if (filters.search) params.set("search", filters.search);
  if (page > 1) params.set("page", String(page));
  return `/guru/pembahasan?${params.toString()}`;
}

export function ExplanationPagination({ page, totalPages, total, filters }: {
  page: number; totalPages: number; total: number; filters: ExplanationFiltersProps;
}) {
  const pages = Math.max(1, totalPages);
  return (
    <nav aria-label="Pagination pembahasan" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p aria-live="polite" className="text-sm text-slate-600">Halaman {page} dari {pages} (total {total} soal)</p>
      <div className="flex gap-2">
        <Link aria-disabled={page <= 1} tabIndex={page <= 1 ? -1 : undefined} href={pageHref(filters, Math.max(1, page - 1))}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-medium text-[#023E8A] aria-disabled:pointer-events-none aria-disabled:opacity-50 sm:flex-none">
          <ChevronLeft aria-hidden="true" />Sebelumnya
        </Link>
        <Link aria-disabled={page >= pages} tabIndex={page >= pages ? -1 : undefined} href={pageHref(filters, Math.min(pages, page + 1))}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-medium text-[#023E8A] aria-disabled:pointer-events-none aria-disabled:opacity-50 sm:flex-none">
          Berikutnya<ChevronRight aria-hidden="true" />
        </Link>
      </div>
    </nav>
  );
}
