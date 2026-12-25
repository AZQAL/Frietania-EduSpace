import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/queries/students-server";
import { createQuestionSchema } from "@/lib/validators/question";
import { parseDocx } from "@/lib/docx/parser";
import { bulkInsertQuestions, type QuestionInsert } from "@/lib/queries/questions";
import { assignQuestionsToTryout } from "@/lib/queries/tryouts";

const maxFileSize = 2 * 1024 * 1024;
const docxFileSchema = z.instanceof(File)
  .refine((file) => file.name.toLowerCase().endsWith(".docx"), "File harus berformat .docx.")
  .refine((file) => file.size > 0 && file.size <= maxFileSize, "Ukuran file harus maksimal 2MB.");
const importSchema = z.object({
  file_soal: docxFileSchema,
  file_kunci: docxFileSchema.optional(),
  subject_id: z.string().uuid(),
  tryout_id: z.string().uuid().optional(),
});

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") {
    console.error("DOCX import authentication failed:", authError);
    return NextResponse.json({ success: false, error: "Gagal memeriksa sesi guru." }, { status: 500 });
  }
  if (!user?.email) return NextResponse.json({ success: false, error: "Sesi guru tidak ditemukan." }, { status: 401 });
  const { data: teacher, error: teacherError } = await supabase.from("teachers")
    .select("id").eq("email", user.email).maybeSingle();
  if (teacherError) {
    console.error("DOCX import teacher lookup failed:", teacherError);
    return NextResponse.json({ success: false, error: "Gagal memeriksa profil guru." }, { status: 500 });
  }
  if (!teacher) return NextResponse.json({ success: false, error: "Akses hanya untuk guru." }, { status: 401 });
  let form: FormData;
  try { form = await request.formData(); }
  catch { return NextResponse.json({ success: false, error: "Multipart form tidak valid." }, { status: 400 }); }
  const validation = importSchema.safeParse({
    file_soal: form.get("file_soal"),
    file_kunci: form.get("file_kunci") || undefined,
    subject_id: form.get("subject_id"),
    tryout_id: form.get("tryout_id") || undefined,
  });
  if (!validation.success) return NextResponse.json(
    { success: false, error: "Data impor tidak valid.", details: validation.error.issues }, { status: 400 },
  );
  let parsed;
  try {
    parsed = await parseDocx(
      Buffer.from(await validation.data.file_soal.arrayBuffer()),
      validation.data.file_kunci ? Buffer.from(await validation.data.file_kunci.arrayBuffer()) : undefined,
    );
  } catch (error) {
    console.error("DOCX import parsing failed:", error);
    return NextResponse.json({ success: false, error: "File DOCX tidak dapat diproses." }, { status: 400 });
  }
  const errors = [...parsed.errors], rows: QuestionInsert[] = [], numbers: number[] = [];
  for (const question of parsed.questions.filter((item) => item.errors.length === 0)) {
    const item = createQuestionSchema.safeParse({
      ...question, subject_id: validation.data.subject_id,
      explanation: question.explanation ?? null, difficulty_label: question.difficulty_label ?? null,
      passage: question.passage ?? null, passage_group: question.passage_group ?? null,
    });
    if (!item.success) {
      for (const issue of item.error.issues) errors.push({ no: question.no, message: issue.message });
      continue;
    }
    if (item.data.question_type === "essay") {
      errors.push({ no: question.no, message: "Impor DOCX tidak mendukung soal essay." });
      continue;
    }
    rows.push(item.data); numbers.push(question.no);
  }
  try {
    const inserted = await bulkInsertQuestions(rows);
    errors.push(...inserted.errors.map(({ index, message }) => ({ no: numbers[index], message })));
    if (validation.data.tryout_id && inserted.insertedIds.length)
      await assignQuestionsToTryout(validation.data.tryout_id, inserted.insertedIds);
    return NextResponse.json({
      success: true,
      summary: { total_parsed: parsed.summary.total_parsed, total_inserted: inserted.inserted,
        total_error: Math.max(parsed.summary.total_error, parsed.summary.total_parsed - inserted.inserted) },
      errors,
    });
  } catch (error) {
    console.error("DOCX import persistence failed:", error);
    return NextResponse.json({ success: false, error: "Gagal menyimpan hasil impor." }, { status: 500 });
  }
}
