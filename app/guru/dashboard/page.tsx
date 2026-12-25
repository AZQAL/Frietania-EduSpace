import { Suspense } from "react";
import { connection } from "next/server";
import { Award, BookOpen, ClipboardList, FileText, UsersRound } from "lucide-react";
import { GreetingBanner } from "@/components/guru/GreetingBanner";
import { RecentAttemptsCard } from "@/components/guru/RecentAttemptsCard";
import { RecentQuestionsTable } from "@/components/guru/RecentQuestionsTable";
import { StatCard } from "@/components/guru/StatCard";
import { TopRankingCard } from "@/components/guru/TopRankingCard";
import { Skeleton } from "@/components/ui/skeleton";
import { requireTeacherSession } from "@/lib/auth/session";
import {
  getDashboardStats,
  getRecentAttempts,
  getRecentQuestions,
  getTopRanking,
} from "@/lib/queries/dashboard";
async function DashboardContent() {
  await connection();
  const teacher = await requireTeacherSession();
  const [stats, questions, ranking, attempts] = await Promise.all([
    getDashboardStats(),
    getRecentQuestions(),
    getTopRanking(),
    getRecentAttempts(),
  ]);
  const date = new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  }).format(new Date());
  return (
    <section className="mx-auto w-full max-w-7xl space-y-5">
      <GreetingBanner name={teacher.name} date={date} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatCard label="Total Siswa" value={stats.totalStudents} icon={UsersRound} />
        <StatCard label="Total Mapel" value={stats.totalSubjects} icon={BookOpen} />
        <StatCard label="Total Soal" value={stats.totalQuestions} icon={FileText} />
        <StatCard label="Try Out Aktif" value={stats.activeTryouts} icon={ClipboardList} />
        <StatCard label="Rata-rata Nilai" value={stats.averageScore.toFixed(2)} icon={Award} />
      </div>
      <div className="grid min-w-0 gap-4 md:grid-cols-2">
        <div className="min-w-0 md:col-span-2">
          <RecentQuestionsTable
            items={questions.map((question) => ({
              id: question.id,
              questionText: question.question_text,
              subjectName: question.subject?.name ?? "Mapel tidak diketahui",
              difficulty: question.difficulty,
              createdAt: question.created_at,
            }))}
          />
        </div>
        <TopRankingCard
          items={ranking.map((student, index) => ({
            rank: index + 1,
            studentName: student.name,
            className: student.class,
            score: student.score,
          }))}
        />
        <RecentAttemptsCard
          items={attempts.map((attempt) => {
            if (!attempt.student || !attempt.tryout || attempt.score === null || !attempt.finished_at) {
              throw new Error("Dashboard recent attempt data is incomplete");
            }
            return {
              id: attempt.id,
              studentName: attempt.student.name,
              tryoutTitle: attempt.tryout.title,
              score: attempt.score,
              finishedAt: attempt.finished_at,
            };
          })}
        />
      </div>
    </section>
  );
}
function DashboardSkeleton() {
  return (
    <section className="mx-auto w-full max-w-7xl space-y-5">
      <Skeleton className="h-32 w-full" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-28" />)}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-64 md:col-span-2" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </section>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
