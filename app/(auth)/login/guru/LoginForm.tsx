"use client";

import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!url || !anonKey) {
        throw new Error("Supabase browser environment variables are required");
      }
      const supabase = createBrowserClient(url, anonKey);
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError("Email atau password salah");
        return;
      }

      router.push("/guru");
      router.refresh();
    } catch (cause) {
      console.error("Teacher login failed:", cause);
      setError("Terjadi kesalahan saat masuk. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="teacher-email">Email</Label>
        <Input
          id="teacher-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="teacher-password">Password</Label>
        <Input
          id="teacher-password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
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
