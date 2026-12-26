"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { RankingTableProps } from "../RankingTable";

type RankingFiltersProps = Pick<RankingTableProps, "classFilter" | "search" | "subjectId" | "tryoutId" | "classes" | "subjects" | "tryouts"> & {
  onChange: (key: string, value: string, resetPage?: boolean) => void;
  onReset: () => void;
};

export function RankingFilters({ classFilter, search, subjectId, tryoutId, classes, subjects, tryouts, onChange, onReset }: RankingFiltersProps) {
  const [searchState, setSearchState] = useState({ source: search, value: search ?? "" });
  const searchText = searchState.source === search ? searchState.value : search ?? "";

  useEffect(() => {
    if (searchText === (search ?? "")) return;
    const timer = window.setTimeout(() => onChange("search", searchText, true), 300);
    return () => window.clearTimeout(timer);
  }, [onChange, search, searchText]);

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <Select value={classFilter || "all"} onValueChange={(value) => onChange("class", value === "all" ? "" : value ?? "", true)}>
        <SelectTrigger aria-label="Filter kelas" className="h-11 min-h-11 w-full"><SelectValue placeholder="Semua Kelas" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua Kelas</SelectItem>
          {classes.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
        </SelectContent>
      </Select>
      <div className="relative min-w-0">
        <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <Input aria-label="Cari nama siswa" className="h-11 min-h-11 pl-9" placeholder="Cari nama siswa..." value={searchText} onChange={(event) => setSearchState({ source: search, value: event.target.value })} />
      </div>
      {subjects?.length ? (
        <Select value={subjectId || "all"} onValueChange={(value) => onChange("subject", value === "all" ? "" : value ?? "", true)}>
          <SelectTrigger aria-label="Filter mapel" className="h-11 min-h-11 w-full"><SelectValue placeholder="Semua Mapel" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua Mapel</SelectItem>{subjects.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent>
        </Select>
      ) : null}
      {tryouts?.length ? (
        <Select value={tryoutId || "all"} onValueChange={(value) => onChange("tryout", value === "all" ? "" : value ?? "", true)}>
          <SelectTrigger aria-label="Filter try out" className="h-11 min-h-11 w-full"><SelectValue placeholder="Semua Try Out" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Semua Try Out</SelectItem>{tryouts.map((item) => <SelectItem key={item.id} value={item.id}>{item.title}</SelectItem>)}</SelectContent>
        </Select>
      ) : null}
      <Button className="h-11 min-h-11" onClick={onReset} variant="outline"><RotateCcw aria-hidden="true" />Reset</Button>
    </div>
  );
}
