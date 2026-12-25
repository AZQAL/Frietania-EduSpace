import type { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { requireStudentSession } from "@/lib/auth/session";

export default async function StudentLayout({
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
