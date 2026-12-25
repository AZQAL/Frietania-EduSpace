import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RecapList } from "@/components/siswa/RecapList";
import { requireStudentSession } from "@/lib/auth/session";
import {
  getAttemptAnswers,
  getStudentAttemptsForTryouts,
  getTryoutQuestions,
} from "@/lib/queries/attempts";
import { formatScore } from "@/lib/utils";
import { createStudentAdminClient } from "../../supabase-admin";

type PageProps = { params: Promise<{ tryoutId: string }> };

async function TryoutRecap({ params }: PageProps) {
  await connection();
  const [{ tryoutId }, session] = await Promise.all([params, requireStudentSession()]);
  const client = createStudentAdminClient();
  const attempt = (await getStudentAttemptsForTryouts(client, session.sub, [tryoutId])).get(tryoutId);
  if (!attempt) redirect("/siswa/pilih-mapel");
  if (attempt.status !== "completed" && attempt.status !== "finished") {
    redirect(`/siswa/tka/${attempt.id}`);
  }
  const [questions, answers] = await Promise.all([
    getTryoutQuestions(client, tryoutId),
    getAttemptAnswers(client, attempt.id),
  ]);
  const answerByQuestion = new Map(answers.map((answer) => [answer.question_id, answer]));
  const items = questions.map(({ question }) => ({
    question,
    answer: answerByQuestion.get(question.id) ?? null,
  }));

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold text-[#023E8A] sm:text-3xl">Rekap TKA</h1>
      </header>
      <section className="space-y-2 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <p className="text-sm font-medium text-slate-600">Nilai Akhir</p>
        <p className="text-4xl font-bold tabular-nums text-[#023E8A]">{formatScore(attempt.score)}</p>
        <p className="text-sm font-medium text-[#0F172A]">
          Benar {attempt.correct_count}/{attempt.total_count}
        </p>
        <p className="text-sm text-slate-600">Status: Selesai</p>
      </section>
      <RecapList items={items} />
      <Button render={<Link href="/siswa/pilih-mapel" />} className="min-h-11 bg-[#023E8A] text-white">
        Kembali ke Pilih Mapel
      </Button>
    </div>
  );
}

function RecapFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}

export default function TryoutRecapPage(props: PageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-5 py-4">
      <Suspense fallback={<RecapFallback />}>
        <TryoutRecap params={props.params} />
      </Suspense>
    </main>
  );
}
