"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim().length < 2 || !studentClass.trim() || token.trim().length !== 6) {
      const message = "Nama, kelas, dan token 6 karakter wajib diisi.";
      setError(message); toast.error(message); return;
    }
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/auth/student", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), class: studentClass.trim(), token: token.trim().toUpperCase() }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) { setError(result.error ?? "Nama, kelas, atau token tidak valid"); toast.error(result.error ?? "Nama, kelas, atau token tidak valid"); return; }
      router.refresh();
      router.push("/siswa/pilih-mapel");
    } catch {
      setError("Terjadi kesalahan saat masuk. Coba lagi."); toast.error("Terjadi kesalahan saat masuk.");
    } finally { setLoading(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2"><Label htmlFor="student-name">Nama Siswa</Label>
        <Input id="student-name" required minLength={2} placeholder="Masukkan nama lengkap" value={name}
          onChange={(event) => setName(event.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor="student-class">Kelas</Label>
        <Input id="student-class" required placeholder="Contoh: 6" value={studentClass}
          onChange={(event) => setStudentClass(event.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor="student-token">Token Siswa</Label>
        <Input id="student-token" name="token" required maxLength={6} placeholder="Masukkan 6 karakter token dari guru"
          value={token} onChange={(event) => setToken(event.target.value.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, ""))}
          className="h-11 text-center text-lg tracking-widest" /></div>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <Button type="submit" disabled={loading} className="h-11 w-full bg-[#023E8A] text-white hover:bg-[#023E8A]/90">
        {loading ? "Memproses..." : "Masuk"}
      </Button>
      <p className="text-center text-sm text-slate-600"><Link href="/login" className="text-[#023E8A] hover:underline">Kembali ke login</Link></p>
    </form>
  );
}
