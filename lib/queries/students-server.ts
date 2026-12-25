import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export class StudentQueryError extends Error {
  constructor(message: string, public readonly code: string, public readonly flag?: "DUPLICATE") {
    super(message);
    this.name = "StudentQueryError";
  }
}

export function throwSupabaseError(error: { message: string; code: string | null }): never {
  throw new StudentQueryError(
    error.message,
    error.code ?? "SUPABASE_ERROR",
    error.code === "23505" ? "DUPLICATE" : undefined,
  );
}

export async function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Supabase server configuration is missing");

  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) =>
        cookiesToSet.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options),
        ),
    },
  });
}
