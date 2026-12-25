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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim().length < 2 || !studentClass.trim()) {
      const message = "Masukkan nama minimal 2 karakter dan kelas.";
      setError(message);
      toast.error(message);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, class: studentClass }),
      });
      if (!response.ok) {
        const result: unknown = await response.json();
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Login gagal. Periksa nama dan kelas.";
        setError(message);
        toast.error(message);
        return;
      }

      router.push("/siswa");
      router.refresh();
    } catch {
      const message = "Terjadi kesalahan saat masuk. Coba lagi.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="student-name">Nama</Label>
        <Input
          id="student-name"
          autoComplete="name"
          minLength={2}
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="student-class">Kelas</Label>
        <Input
          id="student-class"
          required
          value={studentClass}
          onChange={(event) => setStudentClass(event.target.value)}
        />
      </div>
      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
      <Button
        type="submit"
        disabled={loading}
        className="h-11 w-full bg-[#023E8A] text-white hover:bg-[#023E8A]/90"
      >
        {loading ? "Memproses..." : "Masuk"}
      </Button>
      <p className="text-center text-sm text-slate-600">
        <Link href="/login" className="text-[#023E8A] hover:underline">
          Kembali ke login
        </Link>
      </p>
    </form>
  );
}
