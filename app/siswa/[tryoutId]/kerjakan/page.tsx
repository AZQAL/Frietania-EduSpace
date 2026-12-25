import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { requireStudentSession } from "@/lib/auth/session";
import {
  getAttemptAnswers,
  getAttemptById,
  getStudentAttemptsForTryouts,
  getTryoutQuestions,
} from "@/lib/queries/attempts";
import { createStudentAdminClient } from "../../supabase-admin";
import { QuestionRunner } from "../../tka/[attemptId]/QuestionRunner";
import { getRemainingSeconds } from "../../tka/[attemptId]/request-time";

type PageProps = { params: Promise<{ tryoutId: string }> };

async function TryoutContent({ params }: PageProps) {
  await connection();
  const [{ tryoutId }, session] = await Promise.all([params, requireStudentSession()]);
  const client = createStudentAdminClient();
  const attempt = (await getStudentAttemptsForTryouts(client, session.sub, [tryoutId])).get(tryoutId);
  if (!attempt) redirect("/siswa/pilih-mapel");
  if (attempt.status === "completed" || attempt.status === "finished") {
    redirect(`/siswa/${tryoutId}/rekap`);
  }
  if (attempt.status !== "in_progress") redirect("/siswa/pilih-mapel");
  const [details, questions, answers] = await Promise.all([
    getAttemptById(client, attempt.id),
    getTryoutQuestions(client, tryoutId),
    getAttemptAnswers(client, attempt.id),
  ]);
  if (!details || details.student_id !== session.sub) redirect("/siswa/pilih-mapel");
  if (!questions.length) redirect("/siswa/pilih-mapel");
  const duration = details.tryout?.duration_minutes ?? 0;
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
  const initialAnswers = answers.map(({ question_id, selected_answer }) => ({
    question_id,
    selected_answer,
  }));

  return (
    <QuestionRunner
      attemptId={attempt.id}
      title={details.tryout?.title ?? "TKA"}
      questions={safeQuestions}
      initialAnswers={initialAnswers}
      initialRemainingSeconds={duration > 0 ? getRemainingSeconds(attempt.started_at, duration) : null}
      recapHref={`/siswa/${tryoutId}/rekap`}
    />
  );
}

function TryoutFallback() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export default function TryoutPage(props: PageProps) {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-5 py-4">
      <Suspense fallback={<TryoutFallback />}>
        <TryoutContent params={props.params} />
      </Suspense>
    </main>
  );
}
