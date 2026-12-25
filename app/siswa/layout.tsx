import { Suspense } from "react";
import type { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { requireStudentSession } from "@/lib/auth/session";

function StudentLayoutFallback() {
  return (
    <>
      <header className="sticky top-0 z-30 h-14 border-b bg-white shadow-sm" />
      <main className="min-h-screen bg-[#F8FAFC]">
        <div className="mx-auto max-w-4xl p-4 md:p-6">
          <div className="h-7 w-48 animate-pulse rounded bg-slate-200" />
        </div>
      </main>
    </>
  );
}

async function StudentLayoutContent({
  children,
}: {
  children: ReactNode;
}) {
  const session = await requireStudentSession();

  return (
    <>
      <Header
        title="Frietania EduSpace"
        subtitle={`${session.name} · ${session.class}`}
      />
      <main className="min-h-screen bg-[#F8FAFC]">
        <div className="mx-auto max-w-4xl p-4 md:p-6">{children}</div>
      </main>
    </>
  );
}

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<StudentLayoutFallback />}>
      <StudentLayoutContent>{children}</StudentLayoutContent>
    </Suspense>
  );
}
