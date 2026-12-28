import Link from "next/link";
import { LoginForm } from "./LoginForm";
import { Card } from "@/components/ui/card";

export default function StudentLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <Card className="w-full max-w-105 p-6 md:p-8">
        <div className="mb-6 space-y-2">
          <h1 className="text-xl font-semibold text-[#023E8A]">Masuk Siswa</h1>
          <p className="text-sm text-slate-600">
            Masukkan nama, kelas, dan token siswa Anda
          </p>
        </div>
        <LoginForm />
        <p className="mt-5 text-center text-sm text-slate-600">
          <Link href="/login/guru" className="text-[#023E8A] hover:underline">
            Masuk sebagai Guru
          </Link>
        </p>
      </Card>
    </main>
  );
}
