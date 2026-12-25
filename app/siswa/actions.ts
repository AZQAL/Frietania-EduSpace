"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStudentSession } from "@/lib/auth/session";
import { createStudentAdminClient } from "./supabase-admin";

export async function startAttempt(tryoutId: string) {
  const session = await requireStudentSession();
  const parsedId = z.string().uuid().safeParse(tryoutId);
  if (!parsedId.success) throw new Error("ID tryout tidak valid");
  const client = createStudentAdminClient();
  const { data: tryout, error: tryoutError } = await client.from("tryouts")
    .select("id, subject_id").eq("id", parsedId.data)
    .eq("is_published", true).maybeSingle();
  if (tryoutError) throw tryoutError;
  if (!tryout) redirect("/siswa/pilih-mapel");
  const { count, error: countError } = await client.from("tryout_questions")
    .select("question_id", { count: "exact", head: true })
    .eq("tryout_id", parsedId.data);
  if (countError) throw countError;
  if (!count) throw new Error("Tryout tidak memiliki soal");

  const { data, error } = await client.from("attempts").insert({
    student_id: session.sub,
    tryout_id: tryout.id,
    subject_id: tryout.subject_id,
    total_count: count,
  }).select("*").single();
  let attempt = data;
  if (error?.code === "23505") {
    const existing = await client.from("attempts").select("*")
      .eq("student_id", session.sub).eq("tryout_id", tryout.id).maybeSingle();
    if (existing.error) throw existing.error;
    attempt = existing.data;
  } else if (error) {
    throw error;
  }
  if (!attempt) throw new Error("Attempt tidak ditemukan setelah dibuat");
  if (attempt.status === "completed" || attempt.status === "finished") {
    redirect(`/siswa/rekap/${attempt.id}`);
  }
  redirect(`/siswa/tka/${attempt.id}`);
}
