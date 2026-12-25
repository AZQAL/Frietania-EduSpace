import {
  BookOpen,
  FileText,
  History,
  LayoutDashboard,
  MessageSquare,
  Trophy,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { requireTeacherSession } from "@/lib/auth/session";

const dashboard = {
  href: "/guru/dashboard",
  label: "Dashboard",
  icon: <LayoutDashboard aria-hidden="true" />,
};
const kelas = {
  href: "/guru/kelas",
  label: "Kelas",
  icon: <Users aria-hidden="true" />,
};
const tryout = {
  href: "/guru/tryout",
  label: "Try Out",
  icon: <FileText aria-hidden="true" />,
};
const ranking = {
  href: "/guru/ranking",
  label: "Ranking",
  icon: <Trophy aria-hidden="true" />,
};
const bankSoal = {
  href: "/guru/bank-soal",
  label: "Bank Soal",
  icon: <BookOpen aria-hidden="true" />,
};
const pembahasan = {
  href: "/guru/pembahasan",
  label: "Pembahasan",
  icon: <MessageSquare aria-hidden="true" />,
};
const riwayat = {
  href: "/guru/riwayat",
  label: "Riwayat",
  icon: <History aria-hidden="true" />,
};

const primary = [dashboard, kelas, tryout, ranking, bankSoal, pembahasan, riwayat];
const more = [bankSoal, pembahasan, riwayat];

export default async function GuruLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireTeacherSession();

  return (
    <>
      <Sidebar items={primary} moreItems={more} />
      <main className="min-h-screen flex-1 bg-[#F8FAFC] md:pl-64">
        <div className="p-4 md:p-6">{children}</div>
      </main>
    </>
  );
}
