import { Suspense } from "react";
import { connection } from "next/server";
import { Skeleton } from "@/components/ui/skeleton";
import { listClasses } from "@/lib/queries/classes";
import { MasterClassManager } from "@/components/guru/MasterClassManager";

async function MasterClassContent() {
  await connection();
  const items = await listClasses(false);
  return <MasterClassManager initialItems={items} />;
}
export default function MasterKelasPage() {
  return <main className="mx-auto w-full max-w-5xl py-4">
    <Suspense fallback={<div className="space-y-3"><Skeleton className="h-11 w-48" /><Skeleton className="h-64 w-full" /></div>}>
      <MasterClassContent />
    </Suspense>
  </main>;
}
