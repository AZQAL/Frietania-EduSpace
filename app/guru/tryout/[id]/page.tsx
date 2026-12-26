import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AssignQuestionsTrigger } from "@/components/guru/AssignQuestionsTrigger";
import { TryoutPublishToggle } from "@/components/guru/TryoutPublishToggle";
import { TryoutQuestionList } from "@/components/guru/tryout-question-list";
import { TryoutFormTrigger } from "@/components/guru/TryoutFormTrigger";
import { listQuestionsBySubject } from "@/lib/queries/questions";
import { listSubjects } from "@/lib/queries/subjects";
import { getTryoutById, getTryoutQuestions } from "@/lib/queries/tryouts";
import { z } from "zod";
import { listClasses } from "@/lib/queries/classes";

type PageProps = { params: Promise<{ id: string }> };

async function TryoutDetail({ params }: PageProps) {
  await connection();
  const { id: routeId } = await params;
  const parsedId = z.guid().safeParse(routeId);
  if (!parsedId.success) notFound();
  const id = parsedId.data;
  const tryout = await getTryoutById(id);
  if (!tryout) notFound();
  const [questions, bankQuestions, subjects, classRows] = await Promise.all([
    getTryoutQuestions(id), listQuestionsBySubject(tryout.subject_id), listSubjects(), listClasses(true),
  ]);
  const availableClasses = classRows.map((item) => item.name);
  const assignedIds = questions.map(({ id: questionId }) => questionId);
  const subjectName = subjects.find(({ id: subjectId }) => subjectId === tryout.subject_id)?.name ?? "Mapel tidak aktif";

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6">
      <header className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div><p className="text-sm text-slate-500">{subjectName}</p>
            <h1 className="text-2xl font-semibold text-primary">{tryout.title}</h1></div>
          <div className="flex gap-2"><TryoutFormTrigger subjects={subjects} availableClasses={availableClasses} initial={tryout} />
            <TryoutPublishToggle id={tryout.id} title={tryout.title} published={tryout.is_published} /></div>
        </div>
        <div className="flex flex-wrap gap-2 text-sm text-slate-600">
          <span className="rounded-full bg-slate-100 px-3 py-1 capitalize">{tryout.type}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1">{tryout.duration_minutes > 0 ? `${tryout.duration_minutes} menit` : "Tanpa batas waktu"}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1">{tryout.is_published ? "Published" : "Draft"}</span>
          <span className="rounded-full bg-slate-100 px-3 py-1">Kelas {tryout.class || "Semua"}</span>
        </div>
      </header>
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-semibold">Daftar Soal ({questions.length})</h2>
          <AssignQuestionsTrigger tryoutId={id} subjectId={tryout.subject_id} bankQuestions={bankQuestions} assignedIds={assignedIds} />
        </div>
        <TryoutQuestionList tryoutId={id} questions={questions} />
      </div>
    </section>
  );
}

export default function TryoutDetailPage(props: PageProps) {
  return <Suspense fallback={<p className="text-sm text-slate-500">Memuat detail Try Out...</p>}>
    <TryoutDetail params={props.params} />
  </Suspense>;
}
