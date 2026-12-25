"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

type StudentSearchInputProps = {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
};

export function StudentSearchInput({
  value,
  onChange,
  placeholder = "Cari nama siswa...",
}: StudentSearchInputProps) {
  const [searchValue, setSearchValue] = useState(value);
  const [previousValue, setPreviousValue] = useState(value);

  if (value !== previousValue) {
    setPreviousValue(value);
    setSearchValue(value);
  }

  useEffect(() => {
    if (searchValue === value) return;
    const timer = window.setTimeout(() => onChange(searchValue), 300);
    return () => window.clearTimeout(timer);
  }, [searchValue, value, onChange]);

  return (
    <div className="relative w-full">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        value={searchValue}
        onChange={(event) => setSearchValue(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 min-h-10 w-full border-[#023E8A]/30 pl-9 focus-visible:border-[#023E8A] focus-visible:ring-[#023E8A]/30"
      />
    </div>
  );
}
