import { Suspense } from "react";
import { connection } from "next/server";
import { MapelClient } from "@/components/guru/MapelClient";
import { Skeleton } from "@/components/ui/skeleton";
import { listSubjects } from "@/lib/queries/subjects";
import { createSubjectAction, deleteSubjectAction, updateSubjectAction } from "./actions";

async function MapelContent() {
  await connection();
  const subjects = await listSubjects();
  return (
    <MapelClient subjects={subjects} createAction={createSubjectAction}
      updateAction={updateSubjectAction} deleteAction={deleteSubjectAction} />
  );
}

export default function MapelPage() {
  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8">
      <Suspense fallback={
        <div className="mx-auto max-w-7xl space-y-4" role="status" aria-label="Memuat mapel">
          <Skeleton className="h-11 w-48" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      }>
        <MapelContent />
      </Suspense>
    </main>
  );
}
