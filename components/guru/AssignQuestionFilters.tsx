"use client";

import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Props = {
  search: string;
  type: string;
  difficulty: string;
  onSearch: (value: string) => void;
  onType: (value: string) => void;
  onDifficulty: (value: string) => void;
};

export function AssignQuestionFilters({ search, type, difficulty, onSearch, onType, onDifficulty }: Props) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <Input aria-label="Cari soal" placeholder="Cari teks soal..." value={search} onChange={(event) => onSearch(event.target.value)} />
      <Select value={type} onValueChange={(value) => onType(value ?? "all")}>
        <SelectTrigger aria-label="Filter tipe soal" className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua tipe</SelectItem>
          <SelectItem value="single_choice">Pilihan tunggal</SelectItem>
          <SelectItem value="multiple_choice">Pilihan ganda</SelectItem>
          <SelectItem value="true_false">Benar/Salah</SelectItem>
          <SelectItem value="matching">Matching</SelectItem>
          <SelectItem value="essay">Esai</SelectItem>
        </SelectContent>
      </Select>
      <Select value={difficulty} onValueChange={(value) => onDifficulty(value ?? "all")}>
        <SelectTrigger aria-label="Filter kesulitan" className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Semua kesulitan</SelectItem>
          <SelectItem value="easy">Mudah</SelectItem><SelectItem value="medium">Sedang</SelectItem>
          <SelectItem value="hard">Sulit</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
