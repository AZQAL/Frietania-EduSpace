# KONSEP — Frietania EduSpace

## Tujuan
Web TKA untuk siswa & guru. Responsif Android (≥360px) & desktop (≥768px).
Siswa mengerjakan TKA 1 soal per halaman; guru mengelola siswa, bank soal, try out, ranking, pembahasan, riwayat.

## Stack
Next.js 14+ App Router + TypeScript strict + Tailwind CSS + shadcn/ui + lucide-react + Supabase (Postgres, Auth, RLS) + Zod. Deploy Vercel.

## Tema
Primary #023E8A, Accent #00B4D8, Background #FFFFFF / #F8FAFC, Text #0F172A.

## Peran
- Siswa: login nama + kelas (tanpa password), pilih mapel, kerjakan soal 1/halaman, konfirmasi selesai, rekap, mapel selesai tidak bisa diulang.
- Guru: login email + password (Supabase Auth), dashboard, CRUD siswa, CRUD try out & bank soal, ranking, pembahasan, riwayat.

## Aturan kunci
- 1 attempt per siswa per try out — unique (student_id, tryout_id).
- Mapel selesai → tombol mulai disabled, tampilkan nilai.
- Jawaban auto-save; refresh tetap ada.
- Skor = (benar / total) × 100, 2 desimal.
- Belum dijawab = salah untuk skor, ditandai "Belum Dijawab" di rekap.
- Timer jika duration_minutes > 0 → auto-submit saat habis.
- RLS aktif di semua tabel; operasi sensitif via server action + SUPABASE_SERVICE_ROLE_KEY.
- Login siswa: cookie httpOnly `student_session` (JWT signed, exp 7 hari, SameSite=Lax, Secure di prod).

## Skema database (ringkas)
teachers(id, email unique, name, created_at)
students(id, name, class, created_at, updated_at) + unique lower(name), class
subjects(id, name, code unique, is_active, created_at)
questions(id, subject_id, question_text, options jsonb, correct_answer, explanation, difficulty, created_by, created_at, updated_at)
tryouts(id, title, subject_id, type, duration_minutes, is_published, created_by, created_at, updated_at)
tryout_questions(tryout_id, question_id, order_no) PK(tryout_id, question_id)
attempts(id, student_id, tryout_id, subject_id, started_at, finished_at, status, score, correct_count, total_count) unique(student_id, tryout_id)
attempt_answers(id, attempt_id, question_id, selected_answer, is_correct, answered_at) unique(attempt_id, question_id)

## Pembagian kerja
- D1: core, auth, layout global, modul siswa, migration + RLS, scoring, middleware.
- D2: dashboard guru + modul KELAS, TRY OUT, RANKING, PEMBAHASAN, RIWAYAT.
- Shared (PR wajib): lib/types.ts, lib/utils.ts, components/ui/*, middleware.ts, supabase/migrations/*.

## Kontrak tipe bersama (lib/types.ts)
Student, Subject, Question, Tryout, Attempt, AttemptAnswer, Teacher.

## File milik D1
app/(auth)/login/**, app/siswa/**, components/layout/**, components/siswa/**, lib/auth/**, lib/queries/attempts.ts, middleware.ts, supabase/migrations/**

## File milik D2
app/guru/**, components/guru/**, lib/queries/{students,subjects,questions,tryouts,dashboard}.ts

## Komponen shadcn yang dipakai
Button, Card, Input, Label, Select, Table, Dialog, AlertDialog, Badge, Tabs, DropdownMenu, Sonner, Skeleton, Avatar, Progress, Sheet, Separator.