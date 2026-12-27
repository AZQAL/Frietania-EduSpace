import { Suspense } from "react";
import {
  BookOpen,
  CircleHelp,
  FileText,
  History,
  LayoutDashboard,
  MessageSquare,
  School,
  ShieldAlert,
  Trophy,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { connection } from "next/server";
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
const panduan = {
  href: "/guru/panduan-impor",
  label: "Panduan",
  icon: <CircleHelp aria-hidden="true" />,
};
const masterKelas = {
  href: "/guru/master-kelas",
  label: "Master Kelas",
  icon: <School aria-hidden="true" />,
};
const pengawasan = {
  href: "/guru/pengawasan",
  label: "Pengawasan",
  icon: <ShieldAlert aria-hidden="true" />,
};

const mapel = {
  href: "/guru/mapel",
  label: "Mapel",
  icon: <BookOpen aria-hidden="true" />,
};
const primary = [dashboard, kelas, tryout, ranking, bankSoal, pembahasan, riwayat, masterKelas, mapel, pengawasan, panduan];
const more = [bankSoal, pembahasan, riwayat, mapel, masterKelas, pengawasan, panduan];
async function GuruLayoutContent({
  children,
}: { children: ReactNode }) {
  await connection();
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

export default function GuruLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={<main className="min-h-screen flex-1 bg-[#F8FAFC] p-4 md:pl-64 md:p-6"><p className="text-sm text-slate-500">Memuat sesi guru...</p></main>}
    >
      <GuruLayoutContent>{children}</GuruLayoutContent>
    </Suspense>
  );
}
