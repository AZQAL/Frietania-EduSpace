export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-16 text-foreground">
      <section className="w-full max-w-2xl space-y-5 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
          Frietania EduSpace
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl">
          Ruang belajar dan evaluasi akademik.
        </h1>
        <p className="mx-auto max-w-xl text-base leading-7 text-slate-600">
          Platform Tes Kemampuan Akademik untuk membantu siswa berlatih dan
          guru mengelola evaluasi.
        </p>
      </section>
    </main>
  );
}
