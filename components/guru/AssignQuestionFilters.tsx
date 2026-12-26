"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type AssignQuestionFilterValue = { search: string; type: string; difficulty: string };
type Props = {
  value: AssignQuestionFilterValue;
  onChange: (value: AssignQuestionFilterValue) => void;
  onReset: () => void;
};

export function AssignQuestionFilters({ value, onChange, onReset }: Props) {
  const [search, setSearch] = useState(value.search);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (search !== value.search) onChange({ ...value, search });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search, value, onChange]);
  return (
    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
      <div className="space-y-1">
        <Label htmlFor="assign-search">Cari soal</Label>
        <Input id="assign-search" placeholder="Cari teks soal..." value={search}
          onChange={(event) => setSearch(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label>Tipe soal</Label>
        <Select value={value.type} onValueChange={(type) => onChange({ ...value, type: type ?? "all" })}>
          <SelectTrigger aria-label="Tipe soal" className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua tipe</SelectItem>
            <SelectItem value="single_choice">Pilihan tunggal</SelectItem>
            <SelectItem value="multiple_choice">Pilihan ganda</SelectItem>
            <SelectItem value="true_false">Benar/Salah</SelectItem>
            <SelectItem value="matching">Matching</SelectItem>
            <SelectItem value="essay">Esai</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label>Tingkat kesulitan</Label>
        <Select value={value.difficulty} onValueChange={(difficulty) => onChange({ ...value, difficulty: difficulty ?? "all" })}>
          <SelectTrigger aria-label="Tingkat kesulitan" className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua kesulitan</SelectItem>
            <SelectItem value="easy">Mudah</SelectItem>
            <SelectItem value="medium">Sedang</SelectItem>
            <SelectItem value="hard">Sulit</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Button type="button" variant="outline" className="self-end" onClick={() => { setSearch(""); onReset(); }}>Reset</Button>
    </div>
  );
}
