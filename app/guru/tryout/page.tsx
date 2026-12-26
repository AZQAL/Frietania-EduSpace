import { Suspense } from "react";
import { connection } from "next/server";
import { TryoutFormTrigger } from "@/components/guru/TryoutFormTrigger";
import { TryoutTable } from "@/components/guru/tryout-table";
import { listSubjects } from "@/lib/queries/subjects";
import { listTryouts, type TryoutFilters } from "@/lib/queries/tryouts";
import { listClasses } from "@/lib/queries/classes";
import { tryoutTypeEnum } from "@/lib/validators/tryout";
import { z } from "zod";

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };
type FilterValues = { subject_id: string; type: string; publish: string; class: string };

async function TryoutContent({ searchParams }: PageProps) {
  await connection();
  const params = await searchParams;
  const values: FilterValues = {
    subject_id: typeof params.subject_id === "string" ? params.subject_id : "",
    type: typeof params.type === "string" ? params.type : "",
    publish: typeof params.publish === "string" ? params.publish : "all",
    class: typeof params.class === "string" ? params.class : "",
  };
  const subject = z.guid().safeParse(values.subject_id);
  const type = tryoutTypeEnum.safeParse(values.type);
  const filters: TryoutFilters = {};
  if (subject.success) filters.subject_id = subject.data;
  if (type.success) filters.type = type.data;
  if (values.class) filters.class = values.class;
  if (values.publish === "published") filters.is_published = true;
  if (values.publish === "draft") filters.is_published = false;
  const [tryouts, subjects, classRows] = await Promise.all([
    listTryouts(filters), listSubjects(), listClasses(true),
  ]);
  const availableClasses = classRows.map((item) => item.name);

  return (
    <section className="mx-auto w-full max-w-7xl space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-primary">Try Out</h1>
        <TryoutFormTrigger subjects={subjects} availableClasses={availableClasses} />
      </header>
      <form method="get" className="grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-5">
        <label className="space-y-1 text-sm font-medium">Mapel
          <select name="subject_id" defaultValue={values.subject_id} className="h-10 w-full rounded-lg border bg-white px-3 font-normal">
            <option value="">Semua mapel</option>{subjects.map((item) =>
              <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium">Kelas
          <select name="class" defaultValue={values.class} className="h-10 w-full rounded-lg border bg-white px-3 font-normal">
            <option value="">Semua kelas</option>{availableClasses.map((item) => <option key={item} value={item}>Kelas {item}</option>)}
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium">Tipe
          <select name="type" defaultValue={values.type} className="h-10 w-full rounded-lg border bg-white px-3 font-normal">
            <option value="">Semua tipe</option><option value="latihan">Latihan</option>
            <option value="ulangan">Ulangan</option><option value="ujian">Ujian</option>
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium">Publikasi
          <select name="publish" defaultValue={values.publish} className="h-10 w-full rounded-lg border bg-white px-3 font-normal">
            <option value="all">Semua</option><option value="published">Published</option><option value="draft">Draft</option>
          </select>
        </label>
        <button type="submit" className="self-end rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">Filter</button>
      </form>
      <TryoutTable tryouts={tryouts} subjects={subjects} availableClasses={availableClasses} />
    </section>
  );
}

export default function TryoutPage(props: PageProps) {
  return <Suspense fallback={<p className="text-sm text-slate-500">Memuat Try Out...</p>}>
    <TryoutContent searchParams={props.searchParams} />
  </Suspense>;
}
