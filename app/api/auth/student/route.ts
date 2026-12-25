import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { studentLoginSchema } from "@/lib/validators";
import {
  getStudentCookieOptions,
  signStudentToken,
  STUDENT_COOKIE,
} from "@/lib/auth/student-token";

function escapeIlikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

export async function POST(request: Request) {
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
    const { data: student, error } = await supabase
      .from("students")
      .select("id, name, class")
      .eq("class", validation.data.class)
      .ilike("name", escapeIlikePattern(validation.data.name))
      .maybeSingle();

    if (error) throw error;
    if (!student) {
      return NextResponse.json(
        { error: "Nama atau kelas tidak ditemukan" },
        { status: 401 },
      );
    }

    const token = await signStudentToken({
      sub: student.id,
      name: student.name,
      class: student.class,
      role: "student",
    });
    const response = NextResponse.json({
      ok: true,
      student: { id: student.id, name: student.name, class: student.class },
    });
    response.cookies.set(STUDENT_COOKIE, token, getStudentCookieOptions());
    return response;
  } catch (error) {
    console.error("Student login failed:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan" },
      { status: 500 },
    );
  }
}
