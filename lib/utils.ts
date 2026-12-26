// lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format tanggal ke format Indonesia.
 * Contoh: 2025-01-15T10:30:00Z -> "15 Jan 2025 10:30"
 */
export function formatDate(
  input: string | number | Date | null | undefined,
  opts?: Intl.DateTimeFormatOptions
): string {
  if (!input) return "-";
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return "-";

  const defaultOpts: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    ...opts,
  };

  return new Intl.DateTimeFormat("id-ID", defaultOpts).format(date);
}

/**
 * Format skor ke 2 desimal.
 * Contoh: 87.5 -> "87.50", null -> "-"
 */
export function formatScore(score: number | null | undefined): string {
  if (score === null || score === undefined || Number.isNaN(score)) return "-";
  return score.toFixed(2);
}

export function getKategoriTka(score: number | null): { label: string; colorClass: string } {
  if (score === null || !Number.isFinite(score)) {
    return { label: "-", colorClass: "bg-muted text-muted-foreground" };
  }
  if (score >= 95) return { label: "Istimewa", colorClass: "bg-yellow-100 text-yellow-800" };
  if (score >= 75) return { label: "Baik", colorClass: "bg-green-100 text-green-700" };
  if (score >= 60) return { label: "Memadai", colorClass: "bg-amber-100 text-amber-700" };
  return { label: "Kurang", colorClass: "bg-red-100 text-red-700" };
}