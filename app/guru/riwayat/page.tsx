import { Suspense } from "react";
import { connection } from "next/server";
import { HistoryTable } from "@/components/guru/HistoryTable";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getAttemptHistory } from "@/lib/queries/history";
import { listClasses } from "@/lib/queries/classes";
import { listSubjects } from "@/lib/queries/subjects";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type HistoryPageProps = { searchParams: SearchParams };

function param(params: Record<string, string | string[] | undefined>, key: string) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

async function HistoryContent({ searchParams }: HistoryPageProps) {
  await connection();
  const params = await searchParams;
  const classFilter = param(params, "class") || undefined;
  const subjectValue = param(params, "subject");
  const subjectId = subjectValue && subjectValue !== "all" ? subjectValue : undefined;
  const dateFrom = param(params, "dateFrom");
  const dateTo = param(params, "dateTo");
  const search = param(params, "search");
  const statusValue = param(params, "status");
  const status = statusValue === "finished" || statusValue === "in_progress" ? statusValue : "all";
  const pageValue = Number(param(params, "page") ?? "1");
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;

  let loaded: {
    history: Awaited<ReturnType<typeof getAttemptHistory>>;
    classes: string[];
    subjects: Awaited<ReturnType<typeof listSubjects>>;
  } | null = null;
  let errorMessage: string | null = null;
  try {
    const [history, classes, subjects] = await Promise.all([
      getAttemptHistory({ classFilter, subjectId, dateFrom, dateTo, search, status, page, pageSize: 10 }),
      listClasses(true).then((items) => items.map((item) => item.name)),
      listSubjects(),
    ]);
    loaded = { history, classes, subjects };
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : "Kesalahan tidak diketahui";
    console.error("Gagal memuat halaman riwayat nilai:", error);
  }
  if (errorMessage) return (
    <Card role="alert" className="border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardContent className="p-6 text-sm text-red-700">Gagal memuat riwayat nilai: {errorMessage}</CardContent>
    </Card>
  );
  if (!loaded) throw new Error("Data riwayat nilai tidak tersedia setelah proses muat");
  return (
    <HistoryTable
      {...loaded.history}
      classFilter={classFilter ?? "all"}
      subjectId={subjectId}
      dateFrom={dateFrom}
      dateTo={dateTo}
      search={search}
      status={status}
      classes={loaded.classes}
      subjects={loaded.subjects.map(({ id, name }) => ({ id, name }))}
    />
  );
}

function HistoryTableSkeleton() {
  return (
    <Card className="min-w-0 border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardHeader><Skeleton className="h-6 w-48" /><Skeleton className="h-4 w-72" /></CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 7 }, (_, index) => <Skeleton key={index} className="h-11 w-full" />)}
        </div>
        <Skeleton className="h-72 w-full" />
      </CardContent>
    </Card>
  );
}

export default function HistoryPage({ searchParams }: HistoryPageProps) {
  return (
    <section className="mx-auto w-full max-w-7xl min-w-0">
      <Suspense fallback={<HistoryTableSkeleton />}>
        <HistoryContent searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
