import { Suspense } from "react";
import { connection } from "next/server";
import { Skeleton } from "@/components/ui/skeleton";
import { requireTeacherSession } from "@/lib/auth/session";
import { listBlockedAttempts } from "@/lib/queries/attempt-security";
import { BlockedAttemptsTable } from "@/components/guru/BlockedAttemptsTable";

async function PengawasanContent() {
  await connection();
  await requireTeacherSession();
  const items = await listBlockedAttempts();
  return (
    <section className="mx-auto w-full max-w-6xl space-y-5">
      <h1 className="text-2xl font-semibold text-[#023E8A]">Pengawasan Ujian</h1>
      <BlockedAttemptsTable items={items} />
    </section>
  );
}

export default function PengawasanPage() {
  return <main className="py-4"><Suspense fallback={<div className="space-y-3"><Skeleton className="h-10 w-48" /><Skeleton className="h-64 w-full" /></div>}>
    <PengawasanContent />
  </Suspense></main>;
}
