import Link from "next/link";
import { Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FooterYear } from "@/components/footer-year";

const steps = [
  "Unduh template DOCX.",
  "Buka template di Microsoft Word atau Google Docs.",
  "Isi soal, pilihan jawaban, dan pernyataan sesuai tipe soal.",
  "Tulis kunci jawaban dan pembahasan pada bagian KUNCI JAWABAN.",
  "Simpan sebagai DOCX, lalu impor melalui halaman Bank Soal.",
];

export default function PanduanImporPage() {
  return (
    <section className="mx-auto max-w-4xl space-y-5">
      <header><h1 className="text-2xl font-semibold text-[#023E8A]">Panduan Impor Soal DOCX</h1>
        <p className="mt-1 text-sm text-slate-600">Gunakan template agar format soal terbaca dengan benar.</p></header>
      <div className="flex flex-wrap gap-2">
        <Button nativeButton={false} render={<a href="/api/guru/questions/template-docx" download />}><Download />Unduh Template DOCX</Button>
        <Button nativeButton={false} variant="outline" render={<Link href="/guru/bank-soal" />}>Impor Sekarang<ExternalLink /></Button>
      </div>
      <Card className="gap-0 py-0"><CardHeader><CardTitle>Langkah impor</CardTitle></CardHeader><CardContent>
        <ol className="space-y-3">{steps.map((step, index) =>
          <li key={step} className="flex gap-3"><span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#023E8A] text-xs font-semibold text-white">{index + 1}</span>
            <span className="pt-1 text-sm">{step}</span></li>)}</ol>
      </CardContent></Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="gap-0 border-emerald-200 py-0"><CardHeader><CardTitle className="text-emerald-700">Contoh benar</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm"><p>1. Ibu kota Indonesia adalah...</p><p>A. Bandung<br />B. Jakarta<br />C. Medan<br />D. Surabaya</p>
            <p className="rounded-md bg-emerald-50 p-2">KUNCI JAWABAN<br />Nomor 1 | Kunci: B</p></CardContent></Card>
        <Card className="gap-0 border-red-200 py-0"><CardHeader><CardTitle className="text-red-700">Contoh salah</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm"><p>Jangan menulis pilihan tanpa nomor soal atau memisahkan heading kunci dengan format sembarang.</p>
            <p className="rounded-md bg-red-50 p-2">Soal tanpa nomor — opsi A/B/C/D tidak lengkap — kunci tanpa heading.</p></CardContent></Card>
      </div>
      <div className="md:hidden"><Button nativeButton={false} className="w-full" render={<Link href="/guru/bank-soal" />}>Impor Sekarang</Button></div>
      <footer className="py-6 text-center text-xs text-muted-foreground">
        © <FooterYear />{" "}
        <a
          href="mailto:azqalrpl@gmail.com"
          title="Kirim email ke Azqal A.F."
          aria-label="Kirim email ke Azqal A.F."
          className="underline underline-offset-2 hover:text-[#023E8A]"
        >
          Azqal A.F.
        </a>{" "}
        All Rights Reserved.
      </footer>
    </section>
  );
}
