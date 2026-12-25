import { Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, WidthType } from "docx";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/queries/students-server";

const table = (headers: string[], rows: string[][]) => new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  rows: [headers, ...rows].map((row) => new TableRow({
    children: row.map((text) => new TableCell({ children: [new Paragraph(text)] })),
  })),
});

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error && error.name !== "AuthSessionMissingError") {
    console.error("DOCX template authentication failed:", error);
    return NextResponse.json({ error: "Gagal memeriksa sesi guru." }, { status: 500 });
  }
  if (!user?.email) return NextResponse.json({ error: "Sesi guru tidak ditemukan." }, { status: 401 });
  const { data: teacher, error: teacherError } = await supabase.from("teachers")
    .select("id").eq("email", user.email).maybeSingle();
  if (teacherError) {
    console.error("DOCX template teacher lookup failed:", teacherError);
    return NextResponse.json({ error: "Gagal memeriksa profil guru." }, { status: 500 });
  }
  if (!teacher) return NextResponse.json({ error: "Akses hanya untuk guru." }, { status: 401 });

  const document = new Document({ sections: [{ children: [
    new Paragraph({ text: "TEMPLATE IMPOR SOAL", heading: HeadingLevel.TITLE }),
    new Paragraph("Lengkapi soal dan pilihan, lalu sesuaikan kunci jawaban di bagian akhir."),
    new Paragraph("1. Ibu kota Indonesia adalah ..."),
    new Paragraph("A. Bandung"), new Paragraph("B. Jakarta"),
    new Paragraph("C. Medan"), new Paragraph("D. Surabaya"),
    new Paragraph("2. Pilih semua jawaban yang benar (jawaban yang benar lebih dari satu)."),
    new Paragraph("A. 2 adalah bilangan genap"), new Paragraph("B. 3 adalah bilangan genap"),
    new Paragraph("C. 4 adalah bilangan genap"), new Paragraph("D. 5 adalah bilangan genap"),
    new Paragraph("3. Tentukan benar atau salah untuk setiap pernyataan."),
    table(["Pernyataan", "Benar", "Salah"], [["Bumi mengelilingi Matahari.", "", ""], ["Air membeku pada 0°C.", "", ""]]),
    new Paragraph("4. Tentukan kesesuaian setiap pernyataan."),
    table(["Pernyataan", "Sesuai", "Tidak Sesuai"], [["Mamalia menyusui anaknya.", "", ""], ["Ikan hidup di darat.", "", ""]]),
    new Paragraph({ text: "KUNCI JAWABAN", heading: HeadingLevel.HEADING_1 }),
    new Paragraph("Nomor 1 | Kunci: B | Pembahasan: Jakarta adalah ibu kota Indonesia. | Tingkat: MUDAH"),
    new Paragraph("Nomor 2 | Kunci: A, C | Pembahasan: Bilangan genap habis dibagi dua. | Tingkat: SEDANG"),
    new Paragraph("Nomor 3 | Kunci: A: Benar, B: Benar | Pembahasan: Periksa fakta pada setiap pernyataan. | Tingkat: SEDANG"),
    new Paragraph("Nomor 4 | Kunci: A: Sesuai, B: Tidak Sesuai | Pembahasan: Cocokkan pernyataan dengan konsep. | Tingkat: HOTS"),
  ] }] });
  const buffer = await Packer.toBuffer(document);
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": 'attachment; filename="template-impor-soal.docx"',
    },
  });
}
