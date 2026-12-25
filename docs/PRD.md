# FULL PRD — Frietania EduSpace

**Versi:** 1.1 (Revisi Fase 3 — Tipe Soal Majemuk & Impor DOCX)  
**Tanggal:** 2026  
**Status:** Ready for Development  
**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Supabase + Zod + mammoth  
**Target Platform:** Mobile (Android ≥360px) & Desktop (≥768px)  
**Tema Warna:** Primary `#023E8A`, Accent `#00B4D8`, Background `#FFFFFF` / `#F8FAFC`, Text `#0F172A`

---

## 1. Latar Belakang & Tujuan Produk

**Frietania EduSpace** adalah aplikasi web Tes Kemampuan Akademik (TKA) yang digunakan oleh siswa dan guru. Aplikasi ini memungkinkan siswa mengerjakan TKA per mata pelajaran dengan alur satu soal per halaman, serta memungkinkan guru mengelola siswa, bank soal, try out, ranking, pembahasan, dan riwayat nilai.

### Tujuan
1. Menyediakan platform TKA yang mudah digunakan di HP Android maupun laptop.
2. Memberikan pengalaman pengerjaan soal yang fokus (1 soal per halaman) dengan dukungan tipe soal majemuk.
3. Memberikan guru kontrol penuh atas data siswa, bank soal, dan evaluasi, termasuk impor soal dari file `.docx`.
4. Menyimpan data secara terpusat di Supabase dengan isolasi akses (RLS).
5. Memungkinkan pengembangan bertahap (Fase 0–5) dengan batas modul yang jelas.

### Non-Goals (Tidak Termasuk)
- Tidak ada fitur pembayaran.
- Tidak ada fitur video conference / live proctoring.
- Tidak ada aplikasi native Android/iOS (hanya web responsif).
- Tidak ada multi-sekolah / multi-tenant (single instance untuk satu sekolah).

---

## 2. Persona & Peran Pengguna

| Peran | Deskripsi | Cara Login |
|---|---|---|
| **Siswa** | Pengguna yang mengerjakan TKA | Nama + Kelas (tanpa password) |
| **Guru** | Pengguna yang mengelola data & soal | Email/akun guru + Password |

### Hak Akses
- **Siswa**: hanya bisa mengakses halaman `/siswa/*`, hanya melihat data attempt miliknya sendiri.
- **Guru**: bisa mengakses `/guru/*`, full CRUD atas siswa, mapel, soal, try out, impor DOCX, dan melihat semua attempt.

---

## 3. Arsitektur Teknis

### 3.1 Stack
| Layer | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Bahasa | TypeScript (strict mode) |
| Styling | Tailwind CSS |
| Komponen UI | shadcn/ui (Base UI) + lucide-react |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (guru) + custom session cookie JWT (siswa) |
| State | Server Components + Server Actions / Route Handlers |
| Validasi | Zod |
| Parsing DOCX | `mammoth` (ekstrak teks .docx) + `docx` (generator template) |
| Deploy | Vercel |

> **Catatan Next.js 16**: `nextConfig.cacheComponents` aktif secara default. Dilarang memakai `export const dynamic`, `revalidate`, atau `fetchCache`. Gunakan `<Suspense>` + `await connection()` dari `next/server` untuk data dinamis/waktu.

### 3.2 Struktur Folder
```
frietania-eduspace/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       ├── page.tsx              # Landing login (pilih guru/siswa)
│   │       ├── guru/page.tsx         # Login guru
│   │       └── siswa/page.tsx        # Login siswa
│   ├── siswa/
│   │   ├── layout.tsx                # Layout siswa (header + auth gate Suspense)
│   │   ├── page.tsx                  # Redirect ke /siswa/pilih-mapel
│   │   ├── pilih-mapel/page.tsx
│   │   ├── tka/[attemptId]/page.tsx
│   │   └── rekap/[attemptId]/page.tsx
│   ├── guru/
│   │   ├── layout.tsx                # Layout guru (sidebar + bottom nav)
│   │   ├── page.tsx                  # Redirect ke /guru/dashboard
│   │   ├── dashboard/page.tsx
│   │   ├── kelas/page.tsx
│   │   ├── tryout/page.tsx
│   │   ├── tryout/[id]/page.tsx
│   │   ├── ranking/page.tsx
│   │   ├── pembahasan/page.tsx
│   │   └── riwayat/page.tsx
│   ├── api/
│   │   ├── auth/student/route.ts          # Login siswa (POST)
│   │   ├── auth/student/logout/route.ts   # Logout siswa (POST)
│   │   └── guru/questions/
│   │       ├── import-docx/route.ts       # Impor DOCX (POST)
│   │       └── template-docx/route.ts     # Unduh template (GET)
│   ├── layout.tsx
│   ├── globals.css
│   └── page.tsx                      # Redirect ke /login
├── components/
│   ├── ui/                           # shadcn components
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── SidebarNav.tsx
│   │   ├── BottomNav.tsx
│   │   ├── Header.tsx
│   │   └── MobileMenu.tsx
│   ├── siswa/
│   │   ├── SubjectCard.tsx
│   │   ├── QuestionCard.tsx
│   │   ├── QuestionSingleChoice.tsx
│   │   ├── QuestionMultipleChoice.tsx
│   │   ├── QuestionTrueFalse.tsx
│   │   ├── QuestionPassage.tsx
│   │   ├── QuestionProgress.tsx
│   │   ├── FinishDialog.tsx
│   │   └── RecapList.tsx
│   └── guru/
│       ├── StatCard.tsx
│       ├── GreetingBanner.tsx
│       ├── RecentQuestionsTable.tsx
│       ├── TopRankingCard.tsx
│       ├── RecentAttemptsCard.tsx
│       ├── StudentTable.tsx
│       ├── StudentFormDialog.tsx
│       ├── StudentFilters.tsx
│       ├── TryoutTable.tsx
│       ├── TryoutFormDialog.tsx
│       ├── QuestionFormDialog.tsx
│       ├── ImportDocxDialog.tsx
│       ├── RankingTable.tsx
│       ├── HistoryTable.tsx
│       └── ExplanationCard.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts                 # Browser client
│   │   ├── server.ts                 # Server client
│   │   └── admin.ts                  # Service role (server only)
│   ├── auth/
│   │   ├── session.ts                # getSession, requireTeacher, requireStudent
│   │   └── student-token.ts          # Sign/verify student JWT cookie
│   ├── queries/
│   │   ├── students.ts
│   │   ├── subjects.ts
│   │   ├── questions.ts
│   │   ├── tryouts.ts
│   │   ├── attempts.ts
│   │   ├── dashboard.ts
│   │   └── ranking.ts
│   ├── docx/
│   │   ├── parser.ts                 # Parser soal+kunci DOCX
│   │   ├── parser-types.ts           # Tipe hasil parsing
│   │   ├── template.ts               # Generator template DOCX
│   │   └── scoring.ts                # Utilitas penilaian per question_type
│   ├── utils.ts                      # cn, formatDate, formatScore
│   ├── types.ts                      # Shared TS types
│   └── validators/
│       ├── auth.ts
│       ├── student.ts
│       ├── question.ts
│       ├── tryout.ts
│       ├── attempt.ts
│       └── index.ts
├── supabase/
│   └── migrations/
│       ├── 001_init.sql
│       ├── 002_rls.sql
│       └── 003_question_types.sql
├── middleware.ts (atau proxy.ts di Next 16)
├── tailwind.config.ts
├── components.json
└── .env.local.example
```

### 3.3 Environment Variables
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
STUDENT_JWT_SECRET=          # untuk sign cookie siswa (wajib di kode saat ini)
```

---

## 4. Skema Database (Supabase / PostgreSQL)

> **Revisi Fase 3 (`003_question_types.sql`)**:
> - `questions.correct_answer` diubah dari `text` menjadi `jsonb` agar mendukung PG kompleks, Benar/Salah, Sesuai/Tidak Sesuai, dan Setuju/Tidak Setuju.
> - Ditambah kolom `question_type`, `passage`, `passage_group`, dan `difficulty_label`.
> - `attempt_answers.selected_answer` diubah dari `text` menjadi `jsonb` agar dapat menyimpan jawaban multi-select dan objek pernyataan.
> - `attempt_answers.is_correct` tetap boolean.
> - Data lama dimigrasi: string `'B'` → `["B"]`; `selected_answer` string → `["B"]`.

### 4.1 `teachers`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | uuid | PK, default gen_random_uuid() |
| email | text | UNIQUE, NOT NULL |
| name | text | NOT NULL |
| created_at | timestamptz | default now() |

> Password dikelola oleh Supabase Auth (`auth.users`). Tabel `teachers` menyimpan profil + role. Role `teacher` disimpan di `raw_user_meta_data`.

### 4.2 `students`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | uuid | PK |
| name | text | NOT NULL |
| class | text | NOT NULL |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | default now() |

- Unique index: `CREATE UNIQUE INDEX students_name_class_unique ON students (lower(name), class);`

### 4.3 `subjects`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | uuid | PK |
| name | text | NOT NULL |
| code | text | UNIQUE |
| is_active | boolean | default true |
| created_at | timestamptz | default now() |

### 4.4 `questions`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | uuid | PK |
| subject_id | uuid | FK subjects(id) ON DELETE CASCADE |
| question_type | text | NOT NULL, CHECK IN ('single_choice','multiple_choice','true_false','matching','essay'), default 'single_choice' |
| question_text | text | NOT NULL |
| passage | text | nullable — teks bacaan/stimulus bersama |
| passage_group | text | nullable — penanda grup soal yang berbagi passage |
| options | jsonb | NOT NULL — format `[{"key":"A","text":"..."},...]` |
| correct_answer | jsonb | NOT NULL — lihat format di bawah |
| explanation | text | nullable — pembahasan |
| difficulty | text | CHECK IN ('easy','medium','hard') |
| difficulty_label | text | nullable — label asli guru: `MUDAH` / `SEDANG` / `SULIT` / `HOTS` |
| created_by | uuid | FK teachers(id) |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | default now() |

**Format `correct_answer` (jsonb):**

| `question_type` | Contoh `correct_answer` |
|---|---|
| `single_choice` | `["B"]` |
| `multiple_choice` | `["A","C"]` |
| `true_false` | `{"A":"Benar","B":"Salah","C":"Benar"}` atau `{"A":"Sesuai","B":"Tidak Sesuai"}` |
| `matching` | `{"A":"Sesuai","B":"Tidak Sesuai","C":"Sesuai"}` (atau `Setuju`/`Tidak Setuju`) |
| `essay` | `{"rubric":"..."}` (opsional, belum dipakai impor DOCX) |

**Catatan `options` untuk `true_false` / `matching`:**
- `options` berisi pernyataan per key, contoh:
  ```json
  [
    {"key":"A","text":"Kesabaran dan ketelitian sangat berperan penting."},
    {"key":"B","text":"Keberhasilan dapat diraih secara instan."},
    {"key":"C","text":"Sikap tekun perlu dimiliki."}
  ]
  ```
- Pilihan jawaban siswa (`Benar/Salah`, `Sesuai/Tidak Sesuai`, `Setuju/Tidak Setuju`) ditentukan oleh `question_type`.

**Mapping difficulty:**
- `MUDAH` / `Mudah` → `easy`
- `SEDANG` / `Sedang` → `medium`
- `SULIT` / `Sulit` / `HOTS` → `hard`

**Index:**
- `(subject_id, question_type)`
- `(subject_id, difficulty)`
- `(passage_group)`

### 4.5 `tryouts`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | uuid | PK |
| title | text | NOT NULL |
| subject_id | uuid | FK subjects(id) ON DELETE CASCADE |
| type | text | CHECK IN ('latihan','ulangan','ujian') |
| duration_minutes | int | default 60 |
| is_published | boolean | default false |
| created_by | uuid | FK teachers(id) |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | default now() |

### 4.6 `tryout_questions`
| Kolom | Tipe | Constraint |
|---|---|---|
| tryout_id | uuid | FK tryouts(id) ON DELETE CASCADE |
| question_id | uuid | FK questions(id) ON DELETE CASCADE |
| order_no | int | NOT NULL |
| PK | (tryout_id, question_id) | |

### 4.7 `attempts`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | uuid | PK |
| student_id | uuid | FK students(id) ON DELETE CASCADE |
| tryout_id | uuid | FK tryouts(id) ON DELETE CASCADE |
| subject_id | uuid | FK subjects(id) |
| started_at | timestamptz | default now() |
| finished_at | timestamptz | |
| status | text | CHECK IN ('in_progress','completed'), default 'in_progress' |
| score | numeric(5,2) | |
| correct_count | int | default 0 |
| total_count | int | default 0 |

- Unique constraint: `UNIQUE (student_id, tryout_id)` → mencegah mulai ulang.
- Index: `(student_id, status)`, `(tryout_id, status)`.

### 4.8 `attempt_answers`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | uuid | PK |
| attempt_id | uuid | FK attempts(id) ON DELETE CASCADE |
| question_id | uuid | FK questions(id) ON DELETE CASCADE |
| selected_answer | jsonb | nullable — lihat format di bawah |
| is_correct | boolean | nullable |
| answered_at | timestamptz | |
| UNIQUE | (attempt_id, question_id) | |

**Format `selected_answer` (jsonb):**

| `question_type` | Contoh `selected_answer` |
|---|---|
| `single_choice` | `["B"]` |
| `multiple_choice` | `["A","C"]` |
| `true_false` | `{"A":"Benar","B":"Salah","C":"Benar"}` |
| `matching` | `{"A":"Sesuai","B":"Tidak Sesuai"}` |

**Cara penilaian (`finishAttempt`):**
- `single_choice`: cocok jika `selected_answer[0] === correct_answer[0]`.
- `multiple_choice`: cocok jika himpunan `selected_answer` sama dengan himpunan `correct_answer` (urutan tidak penting).
- `true_false` / `matching`: cocok jika setiap key di `correct_answer` memiliki nilai yang sama di `selected_answer`; key yang tidak dijawab dianggap salah.
- Jika `selected_answer` null atau kosong → dihitung salah, ditandai "Belum Dijawab" di rekap.
- Skor akhir: `(jumlah soal benar / total_count) * 100`, 2 desimal.

### 4.9 RLS Policy (Ringkas)
| Tabel | Siswa | Guru |
|---|---|---|
| students | read own (via session cookie → server action) | full CRUD |
| subjects | read is_active=true | full CRUD |
| questions | read via tryout published | full CRUD |
| tryouts | read is_published=true | full CRUD |
| tryout_questions | read via tryout published | full CRUD |
| attempts | insert/update own (in_progress only), read own | read all |
| attempt_answers | insert/update via own attempt | read all |
| teachers | none | read own |
| docx_imports | none | insert/read own |

> Semua operasi sensitif (login siswa, scoring, create attempt, impor DOCX) dilakukan via **Server Actions / Route Handlers** dengan `SUPABASE_SERVICE_ROLE_KEY` agar RLS tidak bisa di-bypass dari client. Jangan lupa `GRANT` eksplisit untuk `anon`, `authenticated`, `service_role` di Supabase.

### 4.10 Tabel Pendukung Impor DOCX (opsional, Fase 3)
**`docx_imports`**

| Kolom | Tipe | Constraint / Keterangan |
|---|---|---|
| id | uuid | PK, default gen_random_uuid() |
| teacher_id | uuid | FK teachers(id) ON DELETE SET NULL |
| subject_id | uuid | FK subjects(id) ON DELETE SET NULL |
| tryout_id | uuid | nullable, FK tryouts(id) ON DELETE SET NULL |
| file_name | text | nama file soal |
| file_kunci_name | text | nullable |
| total_parsed | int | default 0 |
| total_inserted | int | default 0 |
| errors | jsonb | default `[]` |
| created_at | timestamptz | default now() |

- Index: `(teacher_id, created_at desc)`.
- RLS: guru hanya bisa insert/read baris miliknya sendiri (`teacher_id = auth.uid()`).
- Contoh `errors`: `[{"nomor":7,"message":"Opsi tidak lengkap"},{"nomor":12,"message":"Kunci tidak ditemukan"}]`.

---

## 5. Spesifikasi Fitur — SISWA

### 5.1 Login Siswa (`/login/siswa`)
- Input: **Nama** (text), **Kelas** (text/select).
- Submit → POST `/api/auth/student`.
- Server: cari di `students` dengan `lower(name) = lower(input) AND class = input`.
- Jika ketemu: buat JWT cookie httpOnly `student_session` (berisi `student_id`, exp 7 hari, signed `STUDENT_JWT_SECRET`), redirect `/siswa/pilih-mapel`.
- Jika tidak: toast error "Nama atau kelas tidak ditemukan".
- Validasi Zod: nama min 2 char, kelas wajib.

### 5.2 Pilih Mapel (`/siswa/pilih-mapel`)
- Grid kartu mapel (`subjects` aktif) yang punya minimal 1 tryout `is_published=true`.
- Status per mapel/tryout:
  - Belum ada attempt → tombol "Mulai TKA".
  - `in_progress` → tombol "Lanjutkan".
  - `completed` → badge "Selesai" + nilai, tombol disabled.
- Klik mulai → `startAttempt(studentId, tryoutId)`: insert `attempts` in_progress (total_count = jumlah soal), insert `attempt_answers` kosong atau on-demand → redirect `/siswa/tka/[attemptId]`.

### 5.3 Halaman Soal (`/siswa/tka/[attemptId]`)
- Guard: attempt milik siswa login & status `in_progress`.
- Layout:
  - Header: nama mapel, progress "Soal X dari N", timer (jika `duration_minutes > 0`).
  - Body:
    - Jika `question.passage` ada → tampilkan teks bacaan di atas soal (komponen `QuestionPassage`).
    - Render sesuai `question_type`:
      - `single_choice` → 4 opsi radio A–D.
      - `multiple_choice` → checkbox A–D (bisa pilih >1).
      - `true_false` → baris pernyataan per key, pilih `Benar`/`Salah`.
      - `matching` → baris pernyataan per key, pilih `Sesuai`/`Tidak Sesuai` atau `Setuju`/`Tidak Setuju` sesuai instruksi soal.
  - Footer: **Sebelumnya** (disabled di soal 1), **Berikutnya**; di soal terakhir berubah jadi **Selesai**.
- State:
  - `selectedAnswer` disimpan sebagai JSON (`["B"]`, `["A","C"]`, atau `{"A":"Benar","B":"Salah"}`) via server action `saveAnswer(attemptId, questionId, selectedAnswer)`.
  - Saat refresh, load jawaban dari `attempt_answers`.
- Navigasi maju/mundur bebas selama `in_progress`.
- Timer countdown; jika habis → auto-submit `finishAttempt`.

### 5.4 Konfirmasi Selesai
- Klik **Selesai** → `AlertDialog`:
  - Title: "Selesaikan TKA?"
  - Description: "Jawaban tidak dapat diubah setelah selesai."
  - Tombol: **Batal**, **Ya, Selesai**.
- Jika Ya → `finishAttempt(attemptId)`:
  1. Ambil `attempt_answers` + `questions` (`question_type`, `correct_answer`).
  2. Hitung penilaian per `question_type` (lihat 4.8).
  3. Update `attempts` (`status=completed`, `finished_at`, `score`, `correct_count`, `total_count`).
  4. Update `attempt_answers.is_correct`.
  5. Redirect `/siswa/rekap/[attemptId]`.

### 5.5 Rekap (`/siswa/rekap/[attemptId]`)
- Guard: attempt milik siswa & status `completed`.
- Menampilkan:
  - Nilai akhir besar warna primary.
  - Jumlah benar / total soal.
  - Progress bar.
  - Daftar soal:
    - Nomor, teks singkat (dan potongan `passage` jika ada).
    - Jawaban siswa sesuai tipe: single (`B`), multiple (`A, C`), true_false/matching (per pernyataan).
    - Jawaban benar sesuai tipe.
    - Status **Dijawab / Belum Dijawab**, badge benar/salah.
- Tombol **Kembali ke Pilih Mapel**.
- Mapel selesai tidak bisa diulang (dicek `status=completed` + unique constraint).

---

## 6. Spesifikasi Fitur — GURU

### 6.1 Login Guru (`/login/guru`)
- Input: email + password.
- Supabase Auth `signInWithPassword`.
- Cek `teachers` table untuk profil; role `teacher` di `raw_user_meta_data`.
- Redirect `/guru/dashboard`.
- Guard middleware: `/guru/*` hanya teacher.

### 6.2 Dashboard Guru (`/guru/dashboard`)
- **Greeting banner**: gradient biru muda → putih, "Good Morning, [Nama Guru]!" + ilustrasi.
- **5 Stat Cards** (desktop 5 kolom, mobile 2 kolom): Total Siswa, Total Mapel, Total Soal, Try Out Aktif, Rata-rata Nilai.
- **Soal Terbaru**: 5 soal terbaru (Mapel, Tipe, Tanggal, Aksi lihat).
- **Ranking Siswa**: top 5 berdasarkan rata-rata nilai.
- **Riwayat Nilai Terbaru**: 5 attempt terakhir.

### 6.3 Navbar Guru
- **Desktop (≥768px)**: sidebar kiri biru `#023E8A`, menu: Dashboard, KELAS, TRY OUT, RANKING SISWA, PEMBAHASAN SOAL, RIWAYAT NILAI, Logout (bawah).
- **Mobile (<768px)**: BottomNav 5 item (Dashboard, Kelas, Try Out, Ranking, Lainnya) + Sheet "Lainnya" berisi Pembahasan, Riwayat, Logout.

### 6.4 Halaman KELAS (`/guru/kelas`)
- Tabel siswa: Nama, Kelas, Aksi (Edit, Hapus).
- Search by nama (debounced), filter by kelas, pagination (10/25/50).
- Tambah/Edit via Dialog + validasi Zod; Hapus via AlertDialog.
- Toast feedback sukses/gagal (termasuk duplikat unique).

### 6.5 Halaman TRY OUT (`/guru/tryout`)
- Struktur: pilih mapel → daftar try out → detail try out (daftar soal).
- **CRUD Try Out**:
  - Create: judul, mapel, tipe (`latihan`/`ulangan`/`ujian`), duration_minutes, is_published.
  - Read: list per mapel, filter tipe & publish.
  - Update/Delete dengan konfirmasi.
- **CRUD Bank Soal**:
  - Create: teks soal, `question_type` (`single_choice`/`multiple_choice`/`true_false`/`matching`), `options` sesuai tipe, `correct_answer` JSON, `explanation`, `difficulty`, `difficulty_label`, `passage` (opsional), `passage_group` (opsional).
  - Read: list per mapel, search, filter `difficulty` & `question_type`.
  - Update/Delete.
- **Assign Soal ke Try Out**: multi-select dari bank, atur `order_no`, hapus dari try out.
- **Impor Soal DOCX**:
  - Tombol **"Impor Soal (.docx)"** di halaman Bank Soal / Try Out.
  - Dialog upload: **File Soal (.docx)** (wajib) + **File Kunci & Pembahasan (.docx, opsional)** + pilih mapel + pilih tryout (opsional).
  - Dua mode:
    1. Mode 1 file: soal + kunci di bagian bawah file (deteksi heading "KUNCI JAWABAN").
    2. Mode 2 file: parse file soal dan file kunci terpisah, cocokkan berdasarkan nomor.
  - Parser mendeteksi: `question_type`, `passage` + `passage_group`, `options`, `correct_answer`, `explanation`, `difficulty_label` → `difficulty`.
  - Validasi per nomor; laporkan ringkasan (total parsed, inserted, errors per nomor). Simpan yang valid ke `questions` (`created_by` guru login); jika `tryout_id` dipilih insert `tryout_questions` dengan `order_no` berurutan.
  - Batas file 2MB, hanya `.docx`.
  - Tombol **"Unduh Template DOCX"** (endpoint `GET /api/guru/questions/template-docx`).

### 6.6 Halaman RANKING SISWA (`/guru/ranking`)
- Tabel ranking: Peringkat, Nama, Kelas, Rata-rata Nilai, Jumlah TKA Selesai.
- Filter kelas, search nama, highlight top 3, pagination.

### 6.7 Halaman PEMBAHASAN SOAL (`/guru/pembahasan`)
- Pilih mapel / try out → daftar soal dengan teks soal, `passage` (jika ada), opsi & jawaban benar (highlight hijau sesuai `question_type`), `explanation`.
- Filter mapel & difficulty, search teks soal.

### 6.8 Halaman RIWAYAT NILAI (`/guru/riwayat`)
- Tabel attempt `completed`: Nama Siswa, Kelas, Mapel/Try Out, Nilai, Tanggal Selesai.
- Filter kelas, mapel, rentang tanggal, search nama, pagination.

---

## 7. Desain & Layout

### 7.1 Referensi Visual
Mengikuti dashboard SRMS:
- Sidebar kiri biru solid `#023E8A`, item aktif `#00B4D8`/putih.
- Header atas: hamburger (mobile), judul, search, notifikasi, avatar + nama + role.
- Konten utama: `#F8FAFC`, kartu putih rounded-xl shadow halus.
- Greeting banner gradient biru muda → putih + ilustrasi.
- Stat cards 5 sejajar (desktop) / 2 kolom (mobile).
- Tabel: header abu muda, hover, badge status berwarna.
- Footer: copyright + "Made with ❤️ for students".

### 7.2 Mobile-Friendly
- Grid 1–2 kolom.
- Tabel scroll horizontal atau card list di mobile.
- Bottom navbar fixed + safe-area padding.
- Tombol ≥44px touch target.
- Dialog responsif (Sheet di mobile bila perlu).
- Font size minimum 14px.

### 7.3 Komponen shadcn yang Dipakai
`Button`, `Card`, `Input`, `Label`, `Select`, `Table`, `Dialog`, `AlertDialog`, `Badge`, `Tabs`, `DropdownMenu`, `Sonner`, `Skeleton`, `Avatar`, `Progress`, `Sheet`, `Separator`, `Checkbox`, `RadioGroup`.

### 7.4 Token Warna Tailwind
```ts
colors: {
  primary: { DEFAULT: '#023E8A', foreground: '#FFFFFF' },
  accent:  { DEFAULT: '#00B4D8', foreground: '#FFFFFF' },
  background: '#FFFFFF',
  muted: '#F8FAFC',
  foreground: '#0F172A',
}
```

---

## 8. Aturan Bisnis Penting

1. **Satu attempt per siswa per try out** — unique `(student_id, tryout_id)`.
2. `status = completed` → tombol mulai disabled, tampilkan nilai.
3. Jawaban auto-save; refresh tetap ada (load `attempt_answers`).
4. **Skor** = `(jumlah soal benar / total soal) * 100`, 2 desimal. Penilaian per `question_type`:
   - `single_choice`: `selected_answer[0] === correct_answer[0]`.
   - `multiple_choice`: himpunan jawaban siswa == himpunan `correct_answer`.
   - `true_false` / `matching`: setiap key `correct_answer` cocok di `selected_answer`; key tidak dijawab = salah.
5. Belum dijawab = salah (0) untuk skor, ditandai "Belum Dijawab" di rekap.
6. Hapus siswa/try out/soal/tryout_questions pakai konfirmasi.
7. Semua query dilindungi RLS; operasi sensitif via service role server-side.
8. Timer `duration_minutes > 0` → auto-submit saat habis.
9. Login siswa tanpa password: verifikasi nama + kelas, cookie httpOnly 7 hari.
10. Semua mutasi menampilkan toast feedback.
11. Impor DOCX hanya `.docx`, maks 2MB; soal gagal validasi dilaporkan per nomor dan tidak disimpan.
12. `difficulty_label` asli (`MUDAH`/`SEDANG`/`SULIT`/`HOTS`) disimpan, dipetakan ke `difficulty` (`easy`/`medium`/`hard`).
13. Untuk `multiple_choice`, jawaban parsial (tidak sama persis dengan kunci) dihitung salah total (tidak ada skor sebagian), kecuali aturan bisnis diubah.

---

## 9. Keamanan & RLS

### 9.1 RLS Supabase
- Aktifkan RLS semua tabel + `GRANT` eksplisit untuk `anon`, `authenticated`, `service_role` (Supabase 2026 tidak otomatis).
- Policy siswa: read own; guru: full access.
- Operasi sensitif via Server Actions/Route Handlers dengan `SUPABASE_SERVICE_ROLE_KEY`.

### 9.2 Session
- Guru: Supabase Auth session.
- Siswa: cookie httpOnly `student_session` JWT signed, SameSite=Lax, Secure di prod.
- Middleware/proxy cek role: `/guru/*` teacher only; `/siswa/*` student only.

### 9.3 Validasi Input
- Semua input via Zod di server action.
- Sanitasi teks soal/opsi.
- Rate limit login siswa (opsional).

---

## 10. Pembagian Kerja & Timeline

> Catatan: Jika dikerjakan 1 orang (D2 tidak tersedia), gabungkan D1 & D2 berurutan pada satu branch `feat/fase-n`.

### Developer 1 — Core, Auth, Layout, Modul Siswa
- Setup proyek, tema, layout, auth guru+siswa, middleware.
- Migration 001–003 + RLS + GRANT.
- Modul siswa (pilih mapel, soal per tipe, rekap, lock) + scoring per `question_type`.

### Developer 2 — Dashboard Guru & Modul Guru
- Dashboard, KELAS, TRY OUT (CRUD tryout & bank soal majemuk, assign, impor DOCX), RANKING, PEMBAHASAN, RIWAYAT.

### Timeline (2 dev / disesuaikan bila 1 dev)
| Fase | D1 | D2 | Deliverable |
|---|---|---|---|
| Fase 0 | Setup + migration + types | Review skema | Repo jalan, DB siap |
| Fase 1 | Layout, auth, middleware | KELAS CRUD siswa | Auth + CRUD siswa |
| Fase 2 | Modul siswa (single choice) | Dashboard guru | Alur siswa + dashboard |
| Fase 3 | Scoring tipe majemuk + testing | TRY OUT + Bank Soal + Impor DOCX | Bank soal majemuk + impor |
| Fase 4 | Polish mobile siswa | R