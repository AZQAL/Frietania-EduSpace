import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { AttemptDetailList } from "@/components/guru/AttemptDetailList";
import { requireTeacherSession } from "@/lib/auth/session";
import { getAttemptDetail } from "@/lib/queries/history-detail";

type Props = { params: Promise<{ attemptId: string }> };

async function DetailContent({ params }: Props) {
  await connection();
  await requireTeacherSession();
  const { attemptId } = await params;
  const parsed = z.guid().safeParse(attemptId);
  if (!parsed.success) return <StatusMessage title="Attempt tidak valid" />;
  const detail = await getAttemptDetail(parsed.data);
  if (!detail) return <StatusMessage title="Attempt tidak ditemukan" />;
  if (detail.attempt.status !== "completed") return <StatusMessage title="Attempt belum selesai" />;
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold text-[#023E8A]">Detail Jawaban Siswa</h1>
      <AttemptDetailList detail={detail} />
      <Button render={<Link href="/guru/riwayat" />} className="min-h-11">Kembali ke Riwayat</Button>
    </div>
  );
}

function StatusMessage({ title }: { title: string }) {
  return (
    <div className="space-y-4 rounded-xl border bg-white p-6">
      <p className="font-medium text-slate-700">{title}</p>
      <Button render={<Link href="/guru/riwayat" />}>Kembali ke Riwayat</Button>
    </div>
  );
}

export default function AttemptDetailPage(props: Props) {
  return (
    <section className="mx-auto w-full max-w-4xl">
      <Suspense fallback={<p className="text-sm text-slate-500">Memuat detail attempt...</p>}>
        <DetailContent params={props.params} />
      </Suspense>
    </section>
  );
}
