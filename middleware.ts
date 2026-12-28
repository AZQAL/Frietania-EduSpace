import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  STUDENT_COOKIE,
  verifyStudentToken,
} from "@/lib/auth/student-token";
import { createClient } from "@supabase/supabase-js";

function redirectWithCookies(
  request: NextRequest,
  path: string,
  response?: NextResponse,
) {
  const redirectResponse = NextResponse.redirect(new URL(path, request.url));
  response?.cookies
    .getAll()
    .forEach((cookie) =>
      redirectResponse.cookies.set(cookie.name, cookie.value, cookie),
    );
  return redirectResponse;
}
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isTeacherLogin = pathname === "/login/guru";
  const isTeacherRoute = pathname === "/guru" || pathname.startsWith("/guru/");
  const isStudentLogin = pathname === "/login/siswa";
  const isStudentRoute = pathname === "/siswa" || pathname.startsWith("/siswa/");
  let response = NextResponse.next({ request });

  if (isTeacherLogin || isTeacherRoute) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("Supabase URL and anon key are required");

    const supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet, headers) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers).forEach(([name, value]) =>
            response.headers.set(name, value),
          );
        },
      },
    });

    const { data, error } = await supabase.auth.getUser();
    if (error && error.name !== "AuthSessionMissingError") throw error;
    let isTeacher = false;
    if (data.user?.email) {
      const { data: profile, error: profileError } = await supabase
        .from("teachers")
        .select("id")
        .eq("email", data.user.email)
        .maybeSingle();
      if (profileError) throw profileError;
      isTeacher = Boolean(profile);
    }

    if (isTeacherLogin && isTeacher) {
      return redirectWithCookies(request, "/guru", response);
    }
    if (isTeacherRoute && !isTeacher) {
      return redirectWithCookies(request, "/login/guru", response);
    }
  }

  if (isStudentLogin || isStudentRoute) {
    const token = request.cookies.get(STUDENT_COOKIE)?.value;
    const student = token ? await verifyStudentToken(token) : null;
    let currentStudent = student;
    if (student) {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
      if (url && key) {
        const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
        const { data } = await admin.from("students").select("token_updated_at").eq("id", student.sub).maybeSingle();
        const current = data?.token_updated_at ? new Date(data.token_updated_at).toISOString() : null;
        const sessionVersion = student.token_updated_at
          ? new Date(student.token_updated_at).toISOString()
          : null;
        if (sessionVersion !== current) currentStudent = null;
      }
    }
    if (isStudentLogin && currentStudent) return NextResponse.redirect(new URL("/siswa", request.url));
    if (isStudentRoute && !currentStudent) return NextResponse.redirect(new URL("/login/siswa", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/guru/:path*", "/siswa/:path*", "/login/guru", "/login/siswa"],
};
