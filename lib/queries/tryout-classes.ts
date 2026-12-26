import "server-only";
import { createSupabaseServerClient, throwSupabaseError } from "./students-server";

export async function listAvailableClasses(): Promise<string[]> {
  const supabase = await createSupabaseServerClient();
  const [students, tryouts] = await Promise.all([
    supabase.from("students").select("class").not("class", "is", null),
    supabase.from("tryouts").select("class").not("class", "is", null),
  ]);
  if (students.error) throwSupabaseError(students.error);
  if (tryouts.error) throwSupabaseError(tryouts.error);
  const values = new Set<string>();
  for (const row of students.data ?? []) {
    const value = row.class?.trim();
    if (value) values.add(value);
  }
  for (const row of tryouts.data ?? []) {
    const value = row.class?.trim();
    if (value) values.add(value);
  }
  return [...values].sort((a, b) => {
    const left = Number(a), right = Number(b);
    return Number.isFinite(left) && Number.isFinite(right)
      ? left - right : a.localeCompare(b, "id");
  });
}
