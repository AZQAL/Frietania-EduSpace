import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  getStudentCookieOptions,
  STUDENT_COOKIE,
} from "@/lib/auth/student-token";

export async function POST() {
  const cookieStore = await cookies();
  cookieStore.set(STUDENT_COOKIE, "", {
    ...getStudentCookieOptions(),
    maxAge: 0,
  });

  return NextResponse.json({ ok: true });
}
