import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { studentLoginSchema } from "@/lib/validators";
import { findStudentByToken } from "@/lib/queries/students";

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
function isRateLimited(ip: string) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) { loginAttempts.set(ip, { count: 1, resetAt: now + 5 * 60 * 1000 }); return false; }
  if (entry.count >= 10) return true;
  entry.count++; return false;
}
import {
  getStudentCookieOptions,
  signStudentToken,
  STUDENT_COOKIE,
} from "@/lib/auth/student-token";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) return NextResponse.json({ error: "Terlalu banyak percobaan. Coba lagi 5 menit." }, { status: 429 });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Data tidak valid", details: "Body harus berupa JSON valid" },
      { status: 400 },
    );
  }

  const validation = studentLoginSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { error: "Data tidak valid", details: validation.error.issues },
      { status: 400 },
    );
  }

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("Supabase URL and service role key are required");
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const student = await findStudentByToken(
      validation.data.token,
      supabase,
      validation.data.name,
      validation.data.class,
    );
    if (!student) {
      return NextResponse.json(
        { error: "Nama, kelas, atau token tidak valid" },
        { status: 401 },
      );
    }

    const token = await signStudentToken({
      sub: student.id,
      name: student.name,
      class: student.class,
      token_updated_at: student.token_updated_at
        ? new Date(student.token_updated_at).toISOString()
        : null,
      role: "student",
    });
    const response = NextResponse.json({
      ok: true,
      student: { id: student.id, name: student.name, class: student.class },
    }, { status: 200 });
    response.cookies.set(STUDENT_COOKIE, token, getStudentCookieOptions());
    console.log("Student login response: 200; student_session cookie set");
    return response;
  } catch (error) {
    console.error("Student login failed:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 },
    );
  }
}
