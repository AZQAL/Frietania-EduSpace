# FULL PRD — Frietania EduSpace

**Versi:** 1.0 (Final, 2 Developer)  
**Tanggal:** 2024  
**Status:** Ready for Development  
**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui + Supabase  
**Target Platform:** Mobile (Android ≥360px) & Desktop (≥768px)  
**Tema Warna:** Primary `#023E8A`, Accent `#00B4D8`, Background `#FFFFFF` / `#F8FAFC`, Text `#0F172A`

---

## 1. Latar Belakang & Tujuan Produk

**Frietania EduSpace** adalah aplikasi web Tes Kemampuan Akademik (TKA) yang digunakan oleh siswa dan guru. Aplikasi ini memungkinkan siswa mengerjakan TKA per mata pelajaran dengan alur satu soal per halaman, serta memungkinkan guru mengelola siswa, bank soal, try out, ranking, pembahasan, dan riwayat nilai.

### Tujuan
1. Menyediakan platform TKA yang mudah digunakan di HP Android maupun laptop.
2. Memberikan pengalaman pengerjaan soal yang fokus (1 soal per halaman).
3. Memberikan guru kontrol penuh atas data siswa, bank soal, dan evaluasi.
4. Menyimpan data secara terpusat di Supabase dengan isolasi akses (RLS).
5. Memungkinkan 2 developer bekerja paralel dengan batas modul yang jelas.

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
- **Guru**: bisa mengakses `/guru/*`, full CRUD atas siswa, mapel, soal, try out, dan melihat semua attempt.

---

## 3. Arsitektur Teknis

### 3.1 Stack
| Layer | Teknologi |
|---|---|
| Framework | Next.js 14+ (App Router) |
| Bahasa | TypeScript (strict mode) |
| Styling | Tailwind CSS |
| Komponen UI | shadcn/ui + lucide-react |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (guru) + custom session cookie (siswa) |
| State | Server Components + Server Actions / Route Handlers |
| Deploy | Vercel |
| Validasi | Zod |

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
│   │   ├── layout.tsx                # Layout siswa (header + tanpa sidebar)
│   │   ├── pilih-mapel/page.tsx
│   │   ├── tka/[attemptId]/page.tsx
│   │   └── rekap/[attemptId]/page.tsx
│   ├── guru/
│   │   ├── layout.tsx                # Layout guru (sidebar + header)
│   │   ├── dashboard/page.tsx
│   │   ├── kelas/page.tsx
│   │   ├── tryout/page.tsx
│   │   ├── tryout/[id]/page.tsx
│   │   ├── ranking/page.tsx
│   │   ├── pembahasan/page.tsx
│   │   └── riwayat/page.tsx
│   ├── api/
│   │   ├── auth/student/route.ts     # Login siswa (POST)
│   │   └── ...                       # Endpoint tambahan jika perlu
│   ├── layout.tsx                    # Root layout
│   ├── globals.css
│   └── page.tsx                      # Redirect ke /login
├── components/
│   ├── ui/                           # shadcn components
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── BottomNav.tsx
│   │   ├── Header.tsx
│   │   └── MobileMenu.tsx
│   ├── siswa/
│   │   ├── SubjectCard.tsx
│   │   ├── QuestionCard.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── FinishDialog.tsx
│   │   └── RecapList.tsx
│   └── guru/
│       ├── StatCard.tsx
│       ├── StudentTable.tsx
│       ├── StudentFormDialog.tsx
│       ├── QuestionFormDialog.tsx
│       ├── TryoutFormDialog.tsx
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
│   │   └── student-token.ts          # Sign/verify student cookie
│   ├── queries/
│   │   ├── students.ts
│   │   ├── subjects.ts
│   │   ├── questions.ts
│   │   ├── tryouts.ts
│   │   ├── attempts.ts
│   │   └── dashboard.ts
│   ├── utils.ts                      # cn, formatDate, formatScore
│   ├── types.ts                      # Shared TS types
│   └── validators.ts                 # Zod schemas
├── supabase/
│   └── migrations/
│       ├── 001_init.sql
│       └── 002_rls.sql
├── middleware.ts
├── tailwind.config.ts
├── components.json
└── .env.local.example
```

### 3.3 Environment Variables
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
STUDENT_SESSION_SECRET=   # untuk sign cookie siswa
```

---

## 4. Skema Database (Supabase / PostgreSQL)

### 4.1 `teachers`
| Kolom | Tipe | Constraint |
|---|---|---|
| id | uuid | PK, default gen_random_uuid() |
| email | text | UNIQUE, NOT NULL |
| name | text | NOT NULL |
| created_at | timestamptz | default now() |

> Password dikelola oleh Supabase Auth (`auth.users`). Tabel `teachers` menyimpan profil + role.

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
| question_text | text | NOT NULL |
| options | jsonb | NOT NULL, format `[{"key":"A","text":"..."},...]` |
| correct_answer | text | NOT NULL ('A'/'B'/'C'/'D') |
| explanation | text | |
| difficulty | text | CHECK IN ('easy','medium','hard') |
| created_by | uuid | FK teachers(id) |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | default now() |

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
| selected_answer | text | nullable |
| is_correct | boolean | nullable |
| answered_at | timestamptz | |
| UNIQUE | (attempt_id, question_id) | |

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

> Semua operasi sensitif (login siswa, scoring, create attempt) dilakukan via **Server Actions / Route Handlers** dengan `SUPABASE_SERVICE_ROLE_KEY` agar RLS tidak bisa di-bypass dari client.

---

## 5. Spesifikasi Fitur — SISWA

### 5.1 Login Siswa (`/login/siswa`)
- Input: **Nama** (text), **Kelas** (text/select).
- Submit → POST `/api/auth/student`.
- Server: cari di `students` dengan `lower(name) = lower(input) AND class = input`.
- Jika ketemu: buat JWT/cookie httpOnly `student_session` (berisi `student_id`, exp 7 hari, signed dengan `STUDENT_SESSION_SECRET`), redirect `/siswa/pilih-mapel`.
- Jika tidak: toast error "Nama atau kelas tidak ditemukan".
- Validasi Zod: nama min 2 char, kelas wajib.

### 5.2 Pilih Mapel (`/siswa/pilih-mapel`)
- Menampilkan grid kartu mapel (`subjects` aktif) yang memiliki minimal 1 tryout `is_published=true`.
- Untuk setiap mapel, cek apakah siswa punya `attempt` untuk tryout mapel tersebut:
  - **Belum ada** → tombol "Mulai TKA" aktif.
  - **Sudah `completed`** → badge "Selesai" + nilai, tombol disabled.
  - **`in_progress`** → tombol "Lanjutkan".
- Klik "Mulai TKA" → server action `startAttempt(studentId, tryoutId)`:
  - Insert `attempts` (status `in_progress`, total_count = jumlah soal di tryout).
  - Insert `attempt_answers` kosong untuk setiap soal (atau dibuat on-demand).
  - Redirect `/siswa/tka/[attemptId]`.

### 5.3 Halaman Soal (`/siswa/tka/[attemptId]`)
- Guard: attempt harus milik siswa yang login & status `in_progress`; jika tidak, redirect.
- Layout:
  - Header: nama mapel, progress "Soal X dari N", timer (jika `duration_minutes > 0`).
  - Body: teks soal + 4 opsi (card/radio, touch target ≥44px).
  - Footer: tombol **Sebelumnya** (disabled di soal 1), tombol **Berikutnya**; di soal terakhir tombol berubah jadi **Selesai**.
- State:
  - `currentIndex` (0-based).
  - Jawaban disimpan ke `attempt_answers` setiap kali siswa memilih opsi (server action `saveAnswer(attemptId, questionId, selectedAnswer)`).
  - Saat refresh, load jawaban yang sudah tersimpan.
- Navigasi bebas maju/mundur selama `in_progress`.
- Timer (opsional): countdown dari `duration_minutes`; jika habis → auto-submit.

### 5.4 Konfirmasi Selesai
- Klik **Selesai** → `AlertDialog`:
  - Title: "Selesaikan TKA?"
  - Description: "Jawaban tidak dapat diubah setelah selesai."
  - Tombol: **Batal**, **Ya, Selesai**.
- Jika Ya → server action `finishAttempt(attemptId)`:
  1. Ambil semua `attempt_answers` + `questions.correct_answer`.
  2. Hitung `correct_count`, `total_count`, `score = (correct_count/total_count)*100`.
  3. Update `attempts` (status `completed`, finished_at, score, correct_count, total_count).
  4. Update `attempt_answers.is_correct`.
  5. Redirect `/siswa/rekap/[attemptId]`.

### 5.5 Rekap (`/siswa/rekap/[attemptId]`)
- Guard: attempt milik siswa & status `completed`.
- Menampilkan:
  - **Nilai akhir** (besar, warna primary).
  - Jumlah benar / total soal.
  - Progress bar.
  - Daftar soal: nomor, teks singkat, jawaban siswa, status **Dijawab / Belum Dijawab**, benar/salah (badge hijau/merah).
- Tombol **Kembali ke Pilih Mapel** → `/siswa/pilih-mapel`.
- Mapel yang sudah selesai tidak bisa dimulai ulang (dicek dari `attempts` status `completed` + unique constraint).

---

## 6. Spesifikasi Fitur — GURU

### 6.1 Login Guru (`/login/guru`)
- Input: email + password.
- Supabase Auth `signInWithPassword`.
- Setelah sukses, cek `teachers` table untuk profil; set role `teacher` di metadata.
- Redirect `/guru/dashboard`.
- Guard middleware: `/guru/*` hanya untuk role teacher.

### 6.2 Dashboard Guru (`/guru/dashboard`)
Konten (mengikuti referensi gambar):
- **Header**: hamburger (mobile), judul "Dashboard", search bar, notifikasi icon, avatar + nama guru + role.
- **Greeting banner**: gradient biru muda → putih, "Good Morning, [Nama Guru]!" + ilustrasi.
- **5 Stat Cards** (grid 5 kolom desktop, 2 kolom mobile):
  1. Total Siswa
  2. Total Mapel
  3. Total Soal
  4. Try Out Aktif
  5. Rata-rata Nilai
- **Soal Terbaru**: tabel 5 soal terbaru (Mapel, Tipe, Tanggal, Aksi lihat).
- **Ranking Siswa**: top 5 siswa berdasarkan rata-rata nilai.
- **Riwayat Nilai Terbaru**: 5 attempt terakhir.
- **Quick Access** (opsional): shortcut ke Kelas, Try Out, Ranking, Pembahasan, Riwayat.

### 6.3 Navbar Guru
- **Desktop (≥768px)**: sidebar kiri biru `#023E8A`, logo + "Frietania EduSpace" di atas, item menu dengan icon:
  - Dashboard
  - KELAS
  - TRY OUT
  - RANKING SISWA
  - PEMBAHASAN SOAL
  - RIWAYAT NILAI
  - Logout (bawah)
  - Item aktif: background `#00B4D8` / putih transparan, teks putih.
- **Mobile (<768px)**: bottom navigation bar fixed dengan 5 item utama:
  - Dashboard, Kelas, Try Out, Ranking, Lainnya (sheet berisi Pembahasan, Riwayat, Logout).
  - Safe-area padding, touch target ≥44px.

### 6.4 Halaman KELAS (`/guru/kelas`)
- Tabel siswa: Nama, Kelas, Aksi (Edit, Hapus).
- **Search** by nama (debounced).
- **Filter** by kelas (dropdown dari distinct class).
- **Tambah Siswa** → dialog form (nama, kelas).
- **Edit** → dialog prefilled.
- **Hapus** → AlertDialog konfirmasi.
- Pagination (10/25/50 per halaman).
- Semua operasi via server action ke `students`.
- Toast feedback sukses/gagal.

### 6.5 Halaman TRY OUT (`/guru/tryout`)
- Struktur: pilih mapel → daftar try out → detail try out (daftar soal).
- **CRUD Try Out**:
  - Create: judul, mapel, tipe (`latihan`/`ulangan`/`ujian`), durasi, publish toggle.
  - Read: list per mapel dengan filter tipe & status publish.
  - Update: edit metadata.
  - Delete: konfirmasi.
- **CRUD Bank Soal**:
  - Create: teks soal, 4 opsi (A–D), jawaban benar, pembahasan, difficulty.
  - Read: list soal per mapel, search, filter difficulty.
  - Update: edit semua field.
  - Delete: konfirmasi.
- **Assign Soal ke Try Out**:
  - Pilih soal dari bank (multi-select), atur urutan (`order_no`).
  - Hapus soal dari try out.
- Soal tersimpan terstruktur dan **dapat dipakai ulang** untuk latihan/ulangan/ujian.

### 6.6 Halaman RANKING SISWA (`/guru/ranking`)
- Tabel ranking berdasarkan rata-rata nilai TKA (atau total skor).
- Kolom: Peringkat, Nama, Kelas, Rata-rata Nilai, Jumlah TKA Selesai.
- Filter by kelas, search by nama.
- Highlight top 3 (medali/warna: emas, perak, perunggu).
- Pagination.

### 6.7 Halaman PEMBAHASAN SOAL (`/guru/pembahasan`)
- Pilih mapel / try out → tampilkan daftar soal beserta:
  - Teks soal
  - Opsi + jawaban benar (highlight hijau)
  - Pembahasan (`explanation`)
- Filter berdasarkan mapel dan difficulty.
- Search by teks soal.

### 6.8 Halaman RIWAYAT NILAI (`/guru/riwayat`)
- Tabel semua attempt `completed`: Nama Siswa, Kelas, Mapel/Try Out, Nilai, Tanggal Selesai.
- Filter: kelas, mapel, rentang tanggal.
- Search by nama.
- Pagination.
- Klik baris → detail rekap siswa (opsional).

---

## 7. Desain & Layout

### 7.1 Referensi Visual
Mengikuti gambar dashboard SRMS:
- **Sidebar kiri** biru solid `#023E8A` dengan logo + nama aplikasi di atas, item menu dengan icon, item aktif berlatar `#00B4D8`/putih.
- **Header atas**: tombol hamburger (mobile), judul halaman, search bar, notifikasi, avatar + nama + role.
- **Konten utama**: background `#F8FAFC`, kartu putih rounded-xl dengan shadow halus.
- **Greeting banner**: gradient biru muda → putih, ilustrasi di kanan.
- **Stat cards**: 5 kartu sejajar (desktop) / 2 kolom (mobile) dengan icon berwarna.
- **Tabel**: header abu muda, baris hover, badge status berwarna.
- **Footer**: copyright + "Made with ❤️ for students".

### 7.2 Mobile-Friendly
- Semua grid berubah menjadi 1–2 kolom.
- Tabel menjadi scroll horizontal atau card list di mobile.
- Bottom navbar tetap (fixed) dengan safe-area padding.
- Tombol minimal 44px touch target.
- Dialog shadcn responsif (sheet di mobile bila perlu).
- Font size minimum 14px, line-height nyaman.

### 7.3 Komponen shadcn yang Dipakai
`Button`, `Card`, `Input`, `Label`, `Select`, `Table`, `Dialog`, `AlertDialog`, `Badge`, `Tabs`, `DropdownMenu`, `Toast/Sonner`, `Skeleton`, `Avatar`, `Progress`, `Sheet`, `Separator`.

### 7.4 Token Warna Tailwind
```ts
// tailwind.config.ts (extend)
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

1. **Satu attempt per siswa per try out** — constraint unique `(student_id, tryout_id)`.
2. Jika `status = completed`, tombol "Mulai" di halaman pilih mapel **disabled** dan menampilkan nilai.
3. Jawaban tersimpan otomatis; jika siswa refresh, jawaban yang sudah dipilih tetap ada (load dari `attempt_answers`).
4. Skor = `(jumlah benar / total soal) * 100`, dibulatkan 2 desimal.
5. Soal yang belum dijawab dihitung salah (0) dalam skor, tetapi ditandai "Belum Dijawab" di rekap.
6. Guru hanya bisa menghapus siswa/try out/soal dengan konfirmasi.
7. Semua query dilindungi RLS Supabase: siswa hanya akses attempt miliknya; guru akses semua data.
8. Timer (jika `duration_minutes > 0`): countdown di client, auto-submit saat habis.
9. Login siswa tanpa password: verifikasi nama + kelas, session cookie httpOnly 7 hari.
10. Semua mutasi data menampilkan toast feedback.

---

## 9. Keamanan & RLS

### 9.1 RLS Supabase
- Aktifkan RLS di semua tabel.
- Policy: siswa hanya read/insert/update data sendiri (via `student_id` dari session); guru full access.
- Operasi sensitif (login siswa, scoring, create attempt) via **Server Actions** dengan `SUPABASE_SERVICE_ROLE_KEY` (tidak pernah expose ke client).

### 9.2 Session
- Guru: Supabase Auth session (cookie).
- Siswa: cookie httpOnly `student_session` berisi JWT signed (`student_id`, `exp`), `SameSite=Lax`, `Secure` di production.
- Middleware cek role: `/guru/*` → teacher only; `/siswa/*` → student only.

### 9.3 Validasi Input
- Semua input divalidasi dengan Zod di server action.
- Sanitasi teks soal/opsi (escape HTML jika dirender).
- Rate limit login siswa (opsional, via Upstash/edge).

---

## 10. Pembagian Kerja 2 Developer

### Developer 1 — **Core, Auth, Layout & Modul Siswa**
| Area | Detail |
|---|---|
| Setup proyek | Next.js TS + Tailwind + shadcn + Supabase client/server |
| Tema & layout global | Warna `#023E8A`, `#00B4D8`, putih; `Sidebar`, `BottomNav`, `Header` |
| Auth | Login guru + login siswa + middleware guard role |
| Database migration | Semua tabel + RLS policy (shared, dikerjakan di awal) |
| Modul Siswa | Pilih mapel, halaman soal, simpan jawaban, konfirmasi selesai, rekap, lock mapel selesai |
| Scoring logic | Hitung nilai, update `attempts` & `attempt_answers` |

**File milik D1:**
```
app/(auth)/login/**
app/siswa/**
components/layout/**
components/siswa/**
lib/auth/**
lib/queries/attempts.ts
middleware.ts
supabase/migrations/**
```

### Developer 2 — **Dashboard Guru & Semua Modul Guru**
| Area | Detail |
|---|---|
| Dashboard guru | Greeting, 5 stat cards, soal terbaru, ranking top 5, riwayat nilai terbaru |
| Halaman KELAS | CRUD siswa + search + filter kelas + pagination |
| Halaman TRY OUT | CRUD try out per mapel + CRUD bank soal + assign soal + publish |
| Halaman RANKING | Tabel ranking + filter + search + highlight top 3 |
| Halaman PEMBAHASAN | Daftar soal + jawaban benar + explanation, filter mapel/difficulty |
| Halaman RIWAYAT NILAI | Tabel attempt selesai + filter + search + pagination |

**File milik D2:**
```
app/guru/**
components/guru/**
lib/queries/{students,subjects,questions,tryouts,dashboard}.ts
```

### Kontrak Bersama (dibuat di awal, disepakati berdua)
1. **Skema database final** — D1 menulis migration, D2 review sebelum mulai.
2. **Tipe TypeScript bersama** di `lib/types.ts` — `Student`, `Subject`, `Question`, `Tryout`, `Attempt`, `AttemptAnswer`, `Teacher`.
3. **Komponen UI shadcn** — install semua di awal.
4. **Utility bersama** di `lib/utils.ts` — `cn()`, format tanggal, format nilai.
5. **Route guard** — D1 sediakan `middleware.ts` + `getSession()`; D2 pakai helper yang sama.

### Urutan Pengerjaan (Timeline)
| Fase | D1 | D2 | Deliverable |
|---|---|---|---|
| **Fase 0 (Hari 1)** | Setup proyek, install shadcn, setup Supabase, tulis migration + `types.ts` | Review skema, siapkan branch | Repo jalan, DB siap, tipe disepakati |
| **Fase 1 (Hari 2–4)** | Layout global, login guru & siswa, middleware | Mulai halaman KELAS (CRUD siswa) | Auth jalan + CRUD siswa jalan |
| **Fase 2 (Hari 5–8)** | Modul siswa: pilih mapel → soal → konfirmasi → rekap → lock | Dashboard guru + stat cards + soal terbaru | Alur siswa end-to-end + dashboard guru |
| **Fase 3 (Hari 9–12)** | Scoring + RLS finalisasi + testing alur siswa | TRY OUT (CRUD try out + bank soal + assign) | Bank soal bisa dipakai siswa |
| **Fase 4 (Hari 13–15)** | Polish mobile siswa + bugfix | RANKING, PEMBAHASAN, RIWAYAT + polish mobile guru | Semua fitur lengkap |
| **Fase 5 (Hari 16)** | Integrasi akhir, uji lintas role, deploy Vercel | Integrasi akhir, uji lintas role, deploy | Produksi siap |

### Aturan Kolaborasi
- **Branch**: `main` (protected), `feat/d1-auth-siswa`, `feat/d2-guru`. Merge via PR, minimal 1 review.
- **File shared** (`lib/types.ts`, `lib/utils.ts`, `supabase/migrations/*`, `components/ui/*`) — perubahan harus lewat PR dan disetujui keduanya.
- **Konflik komponen**: jika D1 butuh komponen guru, minta D2 buat; jangan duplikasi.
- **Environment**: `.env.local` masing-masing, kunci Supabase dibagikan lewat password manager (bukan chat).
- **Komunikasi harian**: standup singkat 10 menit — apa yang selesai, apa yang blockers, apa yang butuh dari dev lain.
- **Definition of Done per PR**: build sukses, tidak ada error TypeScript, responsif di 360px & desktop, toast feedback untuk CRUD.

---

## 11. Kriteria Penerimaan (Definition of Done)

- [ ] Login guru & siswa berfungsi sesuai aturan.
- [ ] Siswa dapat memilih mapel, mengerjakan soal 1 per halaman, konfirmasi selesai, melihat rekap, dan tidak bisa mengulang mapel yang sudah selesai.
- [ ] Guru dapat CRUD siswa dengan search & filter.
- [ ] Guru dapat CRUD try out dan soal per mapel, serta memakai ulang soal.
- [ ] Dashboard guru menampilkan soal terbaru, ranking, dan riwayat nilai.
- [ ] Navbar guru desktop = sidebar, mobile = bottom nav.
- [ ] Layout mengikuti referensi gambar dengan tema `#023E8A`, `#00B4D8`, putih.
- [ ] Responsif di Android (≥360px) dan desktop (≥768px).
- [ ] Semua fungsi berjalan tanpa error dan data tersimpan di Supabase.
- [ ] Build sukses, tidak ada error TypeScript.
- [ ] RLS aktif dan teruji (siswa tidak bisa akses data siswa lain).

---

## 12. Catatan Implementasi

- Gunakan Server Actions / Route Handlers untuk operasi sensitif (login siswa, scoring) agar tidak expose service key.
- Login siswa tanpa password: tabel `students` + cookie httpOnly berisi `student_id` yang ditandatangani.
- Gunakan `revalidatePath` setelah mutasi data.
- Toast feedback untuk setiap CRUD.
- Guard route: middleware cek role (`teacher` vs `student`).
- Untuk performa: index pada `attempts(student_id, status)`, `attempts(tryout_id, status)`, `questions(subject_id)`.
- Untuk mobile: gunakan `Sheet` shadcn untuk menu "Lainnya" di bottom nav.

---

## 13. Lampiran: Contoh Format Data

### `questions.options` (jsonb)
```json
[
  { "key": "A", "text": "2" },
  { "key": "B", "text": "4" },
  { "key": "C", "text": "6" },
  { "key": "D", "text": "8" }
]
```

### `attempts` row contoh
```json
{
  "id": "uuid",
  "student_id": "uuid",
  "tryout_id": "uuid",
  "subject_id": "uuid",
  "started_at": "2024-05-10T08:00:00Z",
  "finished_at": "2024-05-10T08:45:00Z",
  "status": "completed",
  "score": 87.50,
  "correct_count": 7,
  "total_count": 8
}
```

---

**END OF PRD — Frietania EduSpace v1.0**