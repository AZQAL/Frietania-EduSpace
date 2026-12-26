import { Suspense } from "react";
import { connection } from "next/server";
import { RankingTable } from "@/components/guru/RankingTable";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { listClasses } from "@/lib/queries/students";
import { getRankingStudents } from "@/lib/queries/ranking";
import { listSubjects } from "@/lib/queries/subjects";
import { listTryouts } from "@/lib/queries/tryouts";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type RankingPageProps = { searchParams: SearchParams };

function param(params: Record<string, string | string[] | undefined>, key: string) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

async function RankingContent({ searchParams }: RankingPageProps) {
  await connection();
  const params = await searchParams;
  const classFilter = param(params, "class") || undefined;
  const search = param(params, "search");
  const pageValue = Number(param(params, "page") ?? "1");
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  const subjectValue = param(params, "subject");
  const tryoutValue = param(params, "tryout");
  const subjectId = subjectValue && subjectValue !== "all" ? subjectValue : undefined;
  const tryoutId = tryoutValue && tryoutValue !== "all" ? tryoutValue : undefined;

  let loaded: {
    ranking: Awaited<ReturnType<typeof getRankingStudents>>;
    classes: string[];
    subjects: Awaited<ReturnType<typeof listSubjects>>;
    tryouts: Awaited<ReturnType<typeof listTryouts>>;
  } | null = null;
  let errorMessage: string | null = null;
  try {
    const [ranking, classes, subjects, tryouts] = await Promise.all([
      getRankingStudents({ classFilter, search, page, pageSize: 10, subjectId, tryoutId }),
      listClasses(),
      listSubjects(),
      listTryouts(),
    ]);
    loaded = { ranking, classes, subjects, tryouts };
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : "Kesalahan tidak diketahui";
    console.error("Gagal memuat halaman ranking siswa:", error);
  }
  if (errorMessage) return (
    <Card role="alert" className="border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardContent className="p-6 text-sm text-red-700">Gagal memuat ranking siswa: {errorMessage}</CardContent>
    </Card>
  );
  if (!loaded) throw new Error("Data ranking tidak tersedia setelah proses muat");
  const { ranking, classes, subjects, tryouts } = loaded;
  return (
    <RankingTable
      {...ranking}
      classFilter={classFilter ?? "all"}
      search={search}
      subjectId={subjectId}
      tryoutId={tryoutId}
      classes={classes}
      subjects={subjects.map(({ id, name }) => ({ id, name }))}
      tryouts={tryouts.map(({ id, title }) => ({ id, title }))}
    />
  );
}

function RankingTableSkeleton() {
  return (
    <Card className="min-w-0 border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardHeader><Skeleton className="h-6 w-48" /><Skeleton className="h-4 w-72" /></CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-11 w-full" />)}
        </div>
        <Skeleton className="h-72 w-full" />
      </CardContent>
    </Card>
  );
}

export default function RankingPage({ searchParams }: RankingPageProps) {
  return (
    <section className="mx-auto w-full max-w-7xl min-w-0">
      <Suspense fallback={<RankingTableSkeleton />}>
        <RankingContent searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
