import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { RecapList } from "@/components/siswa/RecapList";
import { requireStudentSession } from "@/lib/auth/session";
import { getAttemptAnswers, getAttemptById, getTryoutQuestions } from "@/lib/queries/attempts";
import { formatScore } from "@/lib/utils";
import { createStudentAdminClient } from "../../supabase-admin";

type PageProps = { params: Promise<{ attemptId: string }> };

async function RecapContent({ params }: PageProps) {
  await connection();
  const [{ attemptId }, session] = await Promise.all([params, requireStudentSession()]);
  const client = createStudentAdminClient();
  const attempt = await getAttemptById(client, attemptId);
  if (!attempt || attempt.student_id !== session.sub) redirect("/siswa/pilih-mapel");
  if (attempt.status !== "completed" && attempt.status !== "finished") {
    redirect(`/siswa/tka/${attempt.id}`);
  }
  const [questions, answers] = await Promise.all([
    getTryoutQuestions(client, attempt.tryout_id),
    getAttemptAnswers(client, attempt.id),
  ]);
  const answerByQuestion = new Map(answers.map((answer) => [answer.question_id, answer]));
  const items = questions.map(({ order_no, question }) => {
    const answer = answerByQuestion.get(question.id);
    const selectedAnswer = answer?.selected_answer ?? null;
    const answered = Array.isArray(selectedAnswer)
      ? selectedAnswer.some((value) => value.trim())
      : selectedAnswer !== null && Object.values(selectedAnswer).some((value) => value.trim());
    return {
      orderNo: order_no,
      questionText: question.question_text,
      questionType: question.question_type,
      selectedAnswer,
      correctAnswer: question.correct_answer,
      answered,
      isCorrect: answered && (answer?.is_correct ??
        selectedAnswer === question.correct_answer),
    };
  });
  const progress = attempt.total_count > 0
    ? Math.min(100, (attempt.correct_count / attempt.total_count) * 100)
    : 0;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold text-[#023E8A] sm:text-3xl">Rekap TKA</h1>
        <p className="mt-1 text-sm text-slate-600">{attempt.tryout?.title ?? "Hasil tryout"}</p>
      </header>
      <section className="space-y-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <p className="text-sm font-medium text-slate-600">Nilai Akhir</p>
        <p className="text-4xl font-bold tabular-nums text-[#023E8A]">
          {formatScore(attempt.score ?? 0)}
        </p>
        <p className="text-sm font-medium text-[#0F172A]">
          Benar {attempt.correct_count}/{attempt.total_count}
        </p>
        <Progress value={progress} aria-label="Progres nilai TKA"
          className="h-2 **:data-[slot=progress-indicator]:bg-[#00B4D8]" />
      </section>
      <RecapList items={items} />
      <Button render={<Link href="/siswa/pilih-mapel" />}
        className="min-h-11 bg-[#023E8A] text-white hover:bg-[#023E8A]/90">
        Kembali ke Pilih Mapel
      </Button>
    </div>
  );
}

function RecapFallback() {
  return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-36 w-full" /><Skeleton className="h-24 w-full" /></div>;
}

export default function RecapPage(props: PageProps) {
  return (
    <section className="mx-auto w-full max-w-3xl space-y-5 py-4">
      <Suspense fallback={<RecapFallback />}>
        <RecapContent params={props.params} />
      </Suspense>
    </section>
  );
}
