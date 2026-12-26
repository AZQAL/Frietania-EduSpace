"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { HistoryTableProps } from "../HistoryTable";

type FilterProps = Pick<HistoryTableProps, "classFilter" | "subjectId" | "dateFrom" | "dateTo" | "search" | "status" | "classes" | "subjects"> & {
  onChange: (key: string, value: string, resetPage?: boolean) => void;
  onReset: () => void;
};

export function HistoryFilters({ classFilter, subjectId, dateFrom, dateTo, search, status, classes, subjects, onChange, onReset }: FilterProps) {
  const [searchState, setSearchState] = useState({ source: search, value: search ?? "" });
  const searchText = searchState.source === search ? searchState.value : search ?? "";
  useEffect(() => {
    if (searchText === (search ?? "")) return;
    const timer = window.setTimeout(() => onChange("search", searchText, true), 300);
    return () => window.clearTimeout(timer);
  }, [onChange, search, searchText]);

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Select value={classFilter || "all"} onValueChange={(value) => onChange("class", value === "all" ? "" : value ?? "", true)}>
        <SelectTrigger aria-label="Filter kelas" className="h-11 min-h-11 w-full"><SelectValue placeholder="Semua Kelas" /></SelectTrigger>
        <SelectContent><SelectItem value="all">Semua Kelas</SelectItem>{classes.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent>
      </Select>
      <Select value={subjectId || "all"} onValueChange={(value) => onChange("subject", value === "all" ? "" : value ?? "", true)}>
        <SelectTrigger aria-label="Filter mapel" className="h-11 min-h-11 w-full"><SelectValue placeholder="Semua Mapel" /></SelectTrigger>
        <SelectContent><SelectItem value="all">Semua Mapel</SelectItem>{subjects.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent>
      </Select>
      <Input aria-label="Tanggal dari" className="h-11 min-h-11" type="date" value={dateFrom ?? ""} onChange={(event) => onChange("dateFrom", event.target.value, true)} />
      <Input aria-label="Tanggal sampai" className="h-11 min-h-11" type="date" value={dateTo ?? ""} onChange={(event) => onChange("dateTo", event.target.value, true)} />
      <div className="relative min-w-0">
        <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <Input aria-label="Cari nama siswa atau try out" className="h-11 min-h-11 pl-9" placeholder="Cari siswa / try out..." value={searchText} onChange={(event) => setSearchState({ source: search, value: event.target.value })} />
      </div>
      <Select value={status ?? "all"} onValueChange={(value) => onChange("status", value === "all" ? "" : value ?? "", true)}>
        <SelectTrigger aria-label="Filter status" className="h-11 min-h-11 w-full"><SelectValue placeholder="Semua Status" /></SelectTrigger>
        <SelectContent><SelectItem value="all">Semua Status</SelectItem><SelectItem value="finished">Selesai</SelectItem><SelectItem value="in_progress">Berlangsung</SelectItem></SelectContent>
      </Select>
      <Button className="h-11 min-h-11 sm:col-span-2 lg:col-span-3" onClick={onReset} variant="outline"><RotateCcw aria-hidden="true" />Reset Filter</Button>
    </div>
  );
}
