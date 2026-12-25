import { Suspense } from "react";
import { connection } from "next/server";
import { Skeleton } from "@/components/ui/skeleton";
import { SubjectCard } from "@/components/siswa/SubjectCard";
import { getStudentAttemptsForTryouts } from "@/lib/queries/attempts";
import type { Subject, Tryout } from "@/lib/types";
import { requireStudentSession } from "@/lib/auth/session";
import { startAttempt } from "../actions";
import { createStudentAdminClient } from "../supabase-admin";

async function SubjectGrid() {
  await connection();
  const session = await requireStudentSession();
  const client = createStudentAdminClient();
  const { data: subjectRows, error: subjectError } = await client.from("subjects")
    .select("*").eq("is_active", true).order("name");
  if (subjectError) throw subjectError;
  const subjects = (subjectRows ?? []) as Subject[];
  const subjectIds = subjects.map((subject) => subject.id);
  if (!subjectIds.length) return <p className="text-sm text-slate-600">Belum ada mapel aktif.</p>;

  const { data: tryoutRows, error: tryoutError } = await client.from("tryouts")
    .select("*").eq("is_published", true).in("subject_id", subjectIds);
  if (tryoutError) throw tryoutError;
  const tryouts = (tryoutRows ?? []) as Tryout[];
  const attempts = await getStudentAttemptsForTryouts(
    client, session.sub, tryouts.map((tryout) => tryout.id),
  );
  const cards = tryouts.map((tryout) => {
    const subject = subjects.find((item) => item.id === tryout.subject_id);
    return subject ? { subject, tryout, attempt: attempts.get(tryout.id) ?? null } : null;
  }).filter((card) => card !== null);

  if (!cards.length) return <p className="text-sm text-slate-600">Belum ada tryout tersedia.</p>;
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {cards.map(({ subject, tryout, attempt }) => (
        <SubjectCard
          key={tryout.id}
          subject={subject}
          tryout={tryout}
          attempt={attempt}
          status={!attempt ? "not_started" : attempt.status === "in_progress" ? "in_progress" : "finished"}
          onStart={startAttempt}
        />
      ))}
    </div>
  );
}

function SubjectGridFallback() {
  return <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-40 w-full" />)}
  </div>;
}

export default function ChooseSubjectPage() {
  return (
    <section className="space-y-5 py-4">
      <h1 className="text-2xl font-semibold text-[#023E8A] sm:text-3xl">Pilih Mapel</h1>
      <Suspense fallback={<SubjectGridFallback />}>
        <SubjectGrid />
      </Suspense>
    </section>
  );
}
