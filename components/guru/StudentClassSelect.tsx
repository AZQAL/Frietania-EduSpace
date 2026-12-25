"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type StudentClassSelectProps = {
  classes: string[];
  value: string;
  onChange: (v: string) => void;
};

export function StudentClassSelect({
  classes,
  value,
  onChange,
}: StudentClassSelectProps) {
  return (
    <div className="w-full">
      <Select value={value} onValueChange={(nextValue) => onChange(nextValue ?? "")}>
        <SelectTrigger
          aria-label="Filter Kelas"
          className="h-11 min-h-11 w-full border-[#023E8A]/30 focus-visible:border-[#023E8A] focus-visible:ring-[#023E8A]/30"
        >
          <SelectValue placeholder="Filter Kelas" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="">Semua Kelas</SelectItem>
          {classes.map((studentClass) => (
            <SelectItem key={studentClass} value={studentClass}>
              {studentClass}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
