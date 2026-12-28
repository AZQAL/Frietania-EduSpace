import { SignJWT, jwtVerify } from "jose";
import { generateStudentToken as createToken, sha256Hex } from "./student-token-crypto";

export const STUDENT_COOKIE = "student_session";
export const STUDENT_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

export type StudentTokenPayload = {
  sub: string;
  name: string;
  class: string;
  token_updated_at?: string | null;
  role: "student";
};

export const generateStudentToken = createToken;
export function hashStudentToken(token: string): string { return sha256Hex(token.trim().toUpperCase()); }

function getSecret(): Uint8Array {
  const secret = process.env.STUDENT_JWT_SECRET;
  if (!secret) {
    throw new Error("STUDENT_JWT_SECRET environment variable is required");
  }
  return new TextEncoder().encode(secret);
}

export async function signStudentToken(
  payload: StudentTokenPayload,
): Promise<string> {
  const { sub, name, class: studentClass, role, token_updated_at } = payload;
  return new SignJWT({ name, class: studentClass, role, token_updated_at: token_updated_at ?? null })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(sub)
    .setIssuedAt()
    .setExpirationTime(`${STUDENT_TOKEN_TTL_SECONDS}s`)
    .sign(getSecret());
}

export async function verifyStudentToken(
  token: string,
): Promise<StudentTokenPayload | null> {
  const { payload } = await jwtVerify(token, getSecret(), {
    algorithms: ["HS256"],
  }).catch(() => ({ payload: null }));

  if (
    !payload ||
    typeof payload.sub !== "string" ||
    typeof payload.name !== "string" ||
    typeof payload.class !== "string" ||
    ("token_updated_at" in payload && payload.token_updated_at !== null && typeof payload.token_updated_at !== "string") ||
    payload.role !== "student" ||
    typeof payload.iat !== "number" ||
    typeof payload.exp !== "number"
  ) {
    return null;
  }

  return {
    sub: payload.sub,
    name: payload.name,
    class: payload.class,
    token_updated_at: typeof payload.token_updated_at === "string" ? payload.token_updated_at : null,
    role: "student",
  };
}

export function getStudentCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: STUDENT_TOKEN_TTL_SECONDS,
  };
}
