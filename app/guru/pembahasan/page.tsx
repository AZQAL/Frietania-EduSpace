import { Suspense } from "react";
import { connection } from "next/server";
import { ExplanationCard } from "@/components/guru/ExplanationCard";
import { ExplanationFilters, ExplanationPagination } from "@/components/guru/explanations/ExplanationFilters";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getQuestionsWithExplanation } from "@/lib/queries/explanations";
import { listSubjects } from "@/lib/queries/subjects";
import { listTryouts } from "@/lib/queries/tryouts";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type ExplanationPageProps = { searchParams: SearchParams };

function param(params: Record<string, string | string[] | undefined>, key: string) {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

async function ExplanationContent({ searchParams }: ExplanationPageProps) {
  await connection();
  const params = await searchParams;
  const subjectValue = param(params, "subject"), tryoutValue = param(params, "tryout");
  const subjectId = subjectValue && subjectValue !== "all" ? subjectValue : "all";
  const tryoutId = tryoutValue && tryoutValue !== "all" ? tryoutValue : "all";
  const difficultyValue = param(params, "difficulty");
  const difficulty = difficultyValue === "easy" || difficultyValue === "medium" || difficultyValue === "hard" ? difficultyValue : "all";
  const search = param(params, "search") ?? "";
  const pageValue = Number(param(params, "page") ?? "1");
  const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue : 1;

  let loaded: {
    result: Awaited<ReturnType<typeof getQuestionsWithExplanation>>;
    subjects: Awaited<ReturnType<typeof listSubjects>>;
    tryouts: Awaited<ReturnType<typeof listTryouts>>;
  } | null = null;
  let errorMessage: string | null = null;
  try {
    const [result, subjects, tryouts] = await Promise.all([
      getQuestionsWithExplanation({ subjectId, tryoutId, difficulty, search, page, pageSize: 10 }),
      listSubjects(),
      listTryouts(),
    ]);
    loaded = { result, subjects, tryouts };
  } catch (error) {
    errorMessage = error instanceof Error ? error.message : "Kesalahan tidak diketahui";
    console.error("Gagal memuat pembahasan soal:", error);
  }
  if (errorMessage) return (
    <Card role="alert" className="border-0 bg-white shadow-sm ring-1 ring-slate-200">
      <CardContent className="p-6 text-sm text-red-700">Gagal memuat pembahasan soal: {errorMessage}</CardContent>
    </Card>
  );
  if (!loaded) throw new Error("Data pembahasan soal tidak tersedia setelah proses muat");
  const { result, subjects, tryouts } = loaded;
  const filters = {
    subjectId, tryoutId, difficulty, search,
    subjects: subjects.map(({ id, name }) => ({ id, name })),
    tryouts: tryouts.map(({ id, title }) => ({ id, title })),
  };
  return (
    <div className="space-y-5">
      <header><h1 className="text-2xl font-semibold text-[#0F172A]">Pembahasan Soal</h1><p className="mt-1 text-sm text-slate-600">Tinjau soal, kunci jawaban, dan pembahasan berdasarkan mapel atau try out.</p></header>
      <ExplanationFilters {...filters} />
      {result.rows.length ? <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        {result.rows.map((question) => <ExplanationCard key={question.id} question={question} />)}
      </div> : <Card role="status" className="border-0 bg-white shadow-sm ring-1 ring-slate-200">
        <CardContent className="p-8 text-center text-sm text-slate-600">Tidak ada soal dengan pembahasan</CardContent>
      </Card>}
      <ExplanationPagination page={result.page} totalPages={result.totalPages} total={result.total} filters={filters} />
    </div>
  );
}

function ExplanationSkeleton() {
  return <div className="space-y-5"><Skeleton className="h-14 w-full" /><Skeleton className="h-28 w-full" />
    <div className="grid gap-4 lg:grid-cols-2">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-80 w-full" />)}</div>
  </div>;
}

export default function ExplanationPage({ searchParams }: ExplanationPageProps) {
  return <section className="mx-auto w-full max-w-7xl min-w-0">
    <Suspense fallback={<ExplanationSkeleton />}><ExplanationContent searchParams={searchParams} /></Suspense>
  </section>;
}
