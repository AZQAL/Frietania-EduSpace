"use client";

import { useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function useStudentList() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function updateParams(updates: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    const query = params.toString();
    startTransition(() => router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false }));
  }

  return {
    isPending,
    onSearchChange: (search: string) => updateParams({ search, page: "1" }),
    onClassChange: (classFilter: string) => updateParams({ classFilter, page: "1" }),
    onPageChange: (page: number) => updateParams({ page: String(page) }),
    onPageSizeChange: (pageSize: number) => updateParams({ page: "1", pageSize: String(pageSize) }),
  };
}
