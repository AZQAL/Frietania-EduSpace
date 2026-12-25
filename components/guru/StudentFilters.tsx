"use client";

import { StudentClassSelect } from "@/components/guru/StudentClassSelect";
import { StudentSearchInput } from "@/components/guru/StudentSearchInput";

type StudentFiltersProps = {
  search: string;
  classFilter: string;
  classes: string[];
  onSearchChange: (value: string) => void;
  onClassChange: (value: string) => void;
};

export function StudentFilters({
  search,
  classFilter,
  classes,
  onSearchChange,
  onClassChange,
}: StudentFiltersProps) {
  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
      <div className="w-full min-w-0 flex-1">
        <StudentSearchInput value={search} onChange={onSearchChange} />
      </div>
      <div className="w-full sm:w-48 sm:flex-none">
        <StudentClassSelect
          classes={classes}
          value={classFilter}
          onChange={onClassChange}
        />
      </div>
    </div>
  );
}
