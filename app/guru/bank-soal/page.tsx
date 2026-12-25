import { Suspense } from "react";
import { connection } from "next/server";
import { z } from "zod";
import { QuestionTable } from "@/components/guru/question-table";
import { QuestionFormTrigger } from "@/components/guru/question-form-trigger";
import type { Subject } from "@/lib/types";
import { listQuestions, type QuestionFilters } from "@/lib/queries/questions";
import { listSubjects } from "@/lib/queries/subjects";

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const pageSize = 10;
const firstValue = (value: string | string[] | undefined) => typeof value === "string" ? value : "";

async function BankSoalContent({ searchParams }: PageProps) {
  await connection();
  const params = await searchParams;
  const subject_id = firstValue(params.subject_id);
  const difficulty = firstValue(params.difficulty);
  const question_type = firstValue(params.question_type);
  const search = firstValue(params.search).trim();
  const requestedPage = Number(firstValue(params.page));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const filters: QuestionFilters = {};
  const subject = z.string().uuid().safeParse(subject_id);
  const level = z.enum(["easy", "medium", "hard"]).safeParse(difficulty);
  const type = z.enum(["single_choice", "multiple_choice", "true_false", "matching", "essay"]).safeParse(question_type);
  if (subject.success) filters.subject_id = subject.data;
  if (level.success) filters.difficulty = level.data;
  if (type.success) filters.question_type = type.data;
  if (search) filters.search = search;
  const [subjects, questions] = await Promise.all([listSubjects(), listQuestions(filters)]);
  const totalPages = Math.max(1, Math.ceil(questions.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const rows = questions.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const query = new URLSearchParams();
  for (const key of ["subject_id", "difficulty", "question_type", "search"]) {
    const value = firstValue(params[key]);
    if (value) query.set(key, value);
  }
  const pageLink = (number: number) => `/guru/bank-soal?${query.toString()}${query.size ? "&" : ""}page=${number}`;

  return <section className="mx-auto w-full max-w-7xl space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold text-primary">Bank Soal</h1>
      <div className="flex gap-2">
        <QuestionFormTrigger subjects={subjects} />
        <ImportDocxDialog subjects={subjects} />
      </div>
    </header>
    <form method="get" className="grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-5">
      <select name="subject_id" defaultValue={subject_id} className="h-10 rounded-lg border bg-white px-3">
        <option value="">Semua mapel</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <select name="difficulty" defaultValue={difficulty} className="h-10 rounded-lg border bg-white px-3">
        <option value="">Semua kesulitan</option><option value="easy">Mudah</option><option value="medium">Sedang</option><option value="hard">Sulit</option>
      </select>
      <select name="question_type" defaultValue={question_type} className="h-10 rounded-lg border bg-white px-3">
        <option value="">Semua tipe</option>{["single_choice", "multiple_choice", "true_false", "matching", "essay"].map((type) => <option key={type}>{type}</option>)}
      </select>
      <input name="search" defaultValue={search} placeholder="Cari soal..." className="h-10 rounded-lg border px-3" />
      <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">Filter</button>
    </form>
    <QuestionTable questions={rows} subjects={subjects} />
    <nav aria-label="Pagination bank soal" className="flex justify-end gap-3 text-sm">
      {currentPage > 1 && <a href={pageLink(currentPage - 1)}>Sebelumnya</a>}
      <span>Halaman {currentPage} dari {totalPages}</span>
      {currentPage < totalPages && <a href={pageLink(currentPage + 1)}>Berikutnya</a>}
    </nav>
  </section>;
}

function ImportDocxDialog({ subjects }: { subjects: Subject[] }) {
  return <div>
    <button type="button" popoverTarget="import-docx" className="rounded-lg border px-4 py-2 text-sm font-medium">Impor Soal (.docx)</button>
    <dialog id="import-docx" popover="auto" className="m-auto w-[min(92vw,32rem)] rounded-xl border p-6 shadow-xl">
      <h2 className="text-lg font-semibold">Impor Soal (.docx)</h2>
      <label className="mt-4 block text-sm">Mapel<select className="mt-1 h-10 w-full rounded-lg border px-3">
        {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
      </select></label>
      <label className="mt-4 block text-sm">File soal<input type="file" accept=".docx" className="mt-1 block w-full" /></label>
      <button type="button" popoverTarget="import-docx" popoverTargetAction="hide" className="mt-4 rounded-lg border px-4 py-2 text-sm">Tutup</button>
    </dialog>
  </div>;
}

export default function BankSoalPage(props: PageProps) {
  return <Suspense fallback={<p className="text-sm text-slate-500">Memuat bank soal...</p>}>
    <BankSoalContent searchParams={props.searchParams} />
  </Suspense>;
}
