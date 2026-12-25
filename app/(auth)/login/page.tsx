import Link from "next/link";
import { GraduationCap, School } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#F8FAFC] to-white px-4 py-10">
      <Card className="w-full max-w-[420px] p-6 md:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-[#023E8A]">
            Frietania{" "}
            <span className="font-semibold text-[#00B4D8]">EduSpace</span>
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Platform Try Out &amp; Asesmen Siswa
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Button
            render={<Link href="/login/siswa" />}
            variant="default"
            size="lg"
            className="h-12 w-full gap-2 bg-[#023E8A] text-white hover:bg-[#023E8A]/90"
          >
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
            Masuk sebagai Siswa
          </Button>
          <Button
            render={<Link href="/login/guru" />}
            variant="outline"
            size="lg"
            className="h-12 w-full gap-2 border-[#023E8A] text-[#023E8A] hover:bg-[#023E8A]/5 hover:text-[#023E8A]"
          >
            <School className="h-5 w-5" aria-hidden="true" />
            Masuk sebagai Guru
          </Button>
        </div>

        <p className="mt-8 text-center text-xs text-slate-500">
          © Frietania EduSpace
        </p>
      </Card>
    </main>
  );
}
