import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireStudentSession } from "@/lib/auth/session";
import {
  getAttemptAnswers,
  getAttemptById,
  getTryoutQuestions,
} from "@/lib/queries/attempts";
import { createStudentAdminClient } from "../../supabase-admin";
import { QuestionRunner } from "./QuestionRunner";
import { getRemainingSeconds } from "./request-time";

type PageProps = { params: Promise<{ attemptId: string }> };

async function AttemptContent({ params }: PageProps) {
  await connection();
  const [{ attemptId }, session] = await Promise.all([params, requireStudentSession()]);
  const client = createStudentAdminClient();
  const attempt = await getAttemptById(client, attemptId);
  if (!attempt || attempt.student_id !== session.sub) redirect("/siswa/pilih-mapel");
  if (attempt.status === "completed" || attempt.status === "finished") {
    redirect(`/siswa/rekap/${attempt.id}`);
  }
  if (attempt.status !== "in_progress") redirect("/siswa/pilih-mapel");
  if (attempt.is_blocked) return (
    <main className="mx-auto max-w-lg py-8">
      <section className="space-y-4 rounded-xl border bg-white p-6">
        <h1 className="text-xl font-semibold text-[#023E8A]">Ujian Ditutup</h1>
        <p className="text-sm text-slate-600">Ujian ditutup karena 3 pelanggaran. Hubungi guru.</p>
        <Button render={<Link href="/siswa/pilih-mapel" />}>Kembali ke Pilih Mapel</Button>
      </section>
    </main>
  );

  const [questions, answers] = await Promise.all([
    getTryoutQuestions(client, attempt.tryout_id),
    getAttemptAnswers(client, attempt.id),
  ]);
  if (!questions.length) redirect("/siswa/pilih-mapel");
  const duration = attempt.tryout?.duration_minutes ?? 0;
  const remaining = duration > 0 ? getRemainingSeconds(attempt.started_at, duration) : null;
  const safeQuestions = questions.map(({ order_no, question }) => ({
    order_no,
    question: {
      id: question.id,
      question_type: question.question_type,
      question_text: question.question_text,
      passage: question.passage,
      passage_group: question.passage_group,
      options: question.options,
    },
  }));
  const safeAnswers = answers.map(({ question_id, selected_answer }) => ({
    question_id,
    selected_answer,
  }));

  return (
    <QuestionRunner
      attemptId={attempt.id}
      title={attempt.tryout?.title ?? "TKA"}
      questions={safeQuestions}
      initialAnswers={safeAnswers}
      initialRemainingSeconds={remaining}
      violationCount={attempt.violation_count ?? 0}
      isBlocked={attempt.is_blocked ?? false}
    />
  );
}

function AttemptFallback() {
  return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-20 w-full" /><Skeleton className="h-64 w-full" /></div>;
}

export default function AttemptPage(props: PageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-5 py-4">
      <Suspense fallback={<AttemptFallback />}>
        <AttemptContent params={props.params} />
      </Suspense>
    </main>
  );
}
