import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createStudentAdminClient } from "@/app/siswa/supabase-admin";
import {
  STUDENT_COOKIE,
  verifyStudentToken,
  type StudentTokenPayload,
} from "./student-token";

export async function getStudentSession(): Promise<StudentTokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(STUDENT_COOKIE)?.value;
  const session = token ? await verifyStudentToken(token) : null;
  if (!session) return null;
  const client = createStudentAdminClient();
  const { data, error } = await client.from("students")
    .select("token_updated_at").eq("id", session.sub).maybeSingle();
  if (error || !data) return null;
  const current = data.token_updated_at ? new Date(data.token_updated_at).toISOString() : null;
  const sessionVersion = session.token_updated_at ? new Date(session.token_updated_at).toISOString() : null;
  if (sessionVersion !== current) return null;
  return session;
}

export async function requireStudentSession(): Promise<StudentTokenPayload> {
  const session = await getStudentSession();
  if (!session) redirect("/login/siswa");
  return session;
}

async function createSupabaseServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase URL and anon key environment variables are required");
  }

  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch (error) {
          if (
            error instanceof Error &&
            error.message.startsWith(
              "Cookies can only be modified in a Server Action or Route Handler.",
            )
          ) {
            console.warn(
              "Supabase refreshed auth cookies in a read-only context; persist refreshes in middleware or a Route Handler.",
            );
            return;
          }
          throw error;
        }
      },
    },
  });
}

export async function getTeacherSession(): Promise<{
  id: string;
  email: string;
  name: string;
} | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) {
    if (error.name === "AuthSessionMissingError") return null;
    throw error;
  }

  const user = data.user;
  if (!user?.email) return null;
  const fullName = user.user_metadata.full_name;
  return {
    id: user.id,
    email: user.email,
    name:
      typeof fullName === "string" && fullName.trim()
        ? fullName.trim()
        : user.email,
  };
}

export async function requireTeacherSession(): Promise<{
  id: string;
  email: string;
  name: string;
}> {
  const session = await getTeacherSession();
  if (!session) redirect("/login/guru");
  return session;
}
