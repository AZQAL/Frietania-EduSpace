import { Document, Packer, Paragraph, TextRun } from "docx";
import fs from "fs";

const p = (text) => new Paragraph({ children: [new TextRun(text)] });

const questions = [
  { no: 1, text: "Membuat Kue\nIbu menggunakan ¾ kg tepung untuk membuat satu loyang kue. Jika Ibu membuat 2 loyang kue dengan ukuran yang sama, tepung yang dibutuhkan adalah ....", options: ["1¼ kg", "1½ kg", "1¾ kg", "2¼ kg"] },
  { no: 2, text: "Persediaan Susu\nSebuah keluarga memiliki 2½ liter susu. Pada pagi hari, mereka meminum ¾ liter. Sisa susu keluarga tersebut adalah ....", options: ["1¼ liter", "1½ liter", "1¾ liter", "2¼ liter"] },
  { no: 3, text: "Pita untuk Kerajinan\nRani mempunyai pita sepanjang ⅚ meter. Ia menggunakan ⅓ meter untuk menghias kartu. Panjang pita yang tersisa adalah ....", options: ["⅙ meter", "⅓ meter", "½ meter", "⅔ meter"] },
  { no: 4, text: "Membagi Pizza\nSatu pizza dipotong menjadi 8 bagian sama besar. Dito memakan 3 potong dan kakaknya memakan 2 potong. Bagian pizza yang belum dimakan adalah ....", options: ["⅛", "⅜", "⅝", "⅞"] },
  { no: 5, text: "Jarak Bersepeda\nPada hari Senin, Fajar bersepeda sejauh 2⅓ km. Pada hari Selasa, ia bersepeda sejauh 1½ km. Total jarak yang ditempuh Fajar selama dua hari adalah ....", options: ["3⅓ km", "3½ km", "3⅚ km", "4⅙ km"] },
  { no: 6, text: "Persediaan Beras\nIbu memiliki 5 kg beras. Sebanyak ⅖ bagian digunakan untuk memasak selama beberapa hari. Berat beras yang digunakan adalah ....", options: ["1 kg", "2 kg", "2½ kg", "3 kg"] },
  { no: 7, text: "Mengisi Botol\nSebuah botol berkapasitas 1 liter terisi air sebanyak ⅜ bagian. Agar botol terisi ¾ bagian, air yang harus ditambahkan adalah ....", options: ["⅛ liter", "¼ liter", "⅜ liter", "½ liter"] },
  { no: 8, text: "Membaca Buku\nNadia telah membaca ⅖ bagian dari sebuah buku yang berisi 150 halaman. Banyak halaman yang telah dibaca Nadia adalah ....", options: ["50 halaman", "60 halaman", "75 halaman", "90 halaman"] },
  { no: 9, text: "Membeli Buah\nIbu membeli 1¾ kg apel dan 2¼ kg jeruk. Berat seluruh buah yang dibeli Ibu adalah ....", options: ["3½ kg", "3¾ kg", "4 kg", "4¼ kg"] },
  { no: 10, text: "Membagi Cokelat\nSebuah cokelat dibagi sama rata kepada 4 anak. Setiap anak memperoleh bagian sebesar ....", options: ["⅛ bagian", "¼ bagian", "⅓ bagian", "½ bagian"] },
  { no: 11, text: "Panjang Kain\nPenjahit memiliki kain sepanjang 4½ meter. Kain tersebut dipotong menjadi beberapa bagian, masing-masing sepanjang ¾ meter. Banyak potongan kain yang diperoleh adalah ....", options: ["4 potong", "5 potong", "6 potong", "7 potong"] },
  { no: 12, text: "Diskon Toko\nSebuah tas berharga Rp120.000 mendapat potongan harga sebesar ¼ dari harga awal. Besar potongan harga tas tersebut adalah ....", options: ["Rp20.000", "Rp25.000", "Rp30.000", "Rp40.000"] },
  { no: 13, text: "Waktu Belajar\nDina belajar selama 1½ jam. Ia menggunakan ⅔ dari waktu tersebut untuk belajar Matematika. Lama Dina belajar Matematika adalah ....", options: ["½ jam", "¾ jam", "1 jam", "1¼ jam"] },
  { no: 14, text: "Campuran Sirup\nUntuk membuat minuman, diperlukan ⅖ liter sirup dan ⅗ liter air. Jumlah seluruh cairan yang digunakan adalah ....", options: ["⅘ liter", "1 liter", "1⅕ liter", "1½ liter"] },
  { no: 15, text: "Kebun Sayur\nSebuah kebun ditanami sayuran. Sebanyak ⅜ bagian ditanami bayam dan ¼ bagian ditanami kangkung. Bagian kebun yang ditanami kedua sayuran tersebut adalah ....", options: ["⅝ bagian", "½ bagian", "⅜ bagian", "¾ bagian"] },
  { no: 16, text: "Perjalanan Kereta\nSebuah kereta telah menempuh ⅗ dari seluruh perjalanan. Jika total perjalanan adalah 200 km, jarak yang masih harus ditempuh adalah ....", options: ["60 km", "80 km", "100 km", "120 km"] },
  { no: 17, text: "Persediaan Minyak\nDi rumah terdapat 3⅓ liter minyak goreng. Minyak tersebut akan dituangkan ke dalam botol berkapasitas ⅔ liter. Banyak botol yang dapat diisi penuh adalah ....", options: ["4 botol", "5 botol", "6 botol", "7 botol"] },
  { no: 18, text: "Membandingkan Pecahan\nDalam sebuah lomba, Siska menyelesaikan ⅚ bagian tugas, sedangkan Riko menyelesaikan ¾ bagian tugas. Pernyataan yang benar adalah ....", options: ["Siska menyelesaikan bagian lebih banyak.", "Riko menyelesaikan bagian lebih banyak.", "Keduanya menyelesaikan bagian yang sama.", "Keduanya belum menyelesaikan tugas."] },
  { no: 19, text: "Menyiapkan Tepung\nResep membutuhkan ⅔ kg tepung. Jika seseorang ingin membuat setengah dari resep tersebut, tepung yang diperlukan adalah ....", options: ["⅙ kg", "¼ kg", "⅓ kg", "½ kg"] },
  { no: 20, text: "Tangki Air\nSebuah tangki terisi ⅞ bagian. Kemudian digunakan air sebanyak ⅖ bagian dari kapasitas tangki. Bagian tangki yang masih terisi adalah ....", options: ["19/40 bagian", "21/40 bagian", "23/40 bagian", "25/40 bagian"] },
];

const keys = [
  "Nomor 1 | Kunci: B | Pembahasan: ¾ × 2 = 1½ kg. | Tingkat: MUDAH",
  "Nomor 2 | Kunci: C | Pembahasan: 2½ − ¾ = 1¾ liter. | Tingkat: MUDAH",
  "Nomor 3 | Kunci: C | Pembahasan: ⅚ − ⅓ = ½ meter. | Tingkat: SEDANG",
  "Nomor 4 | Kunci: B | Pembahasan: 8 − 3 − 2 = 3 potong = ⅜. | Tingkat: MUDAH",
  "Nomor 5 | Kunci: C | Pembahasan: 2⅓ + 1½ = 3⅚ km. | Tingkat: SEDANG",
  "Nomor 6 | Kunci: B | Pembahasan: ⅖ × 5 = 2 kg. | Tingkat: MUDAH",
  "Nomor 7 | Kunci: C | Pembahasan: ¾ − ⅜ = ⅜ liter. | Tingkat: SEDANG",
  "Nomor 8 | Kunci: B | Pembahasan: ⅖ × 150 = 60 halaman. | Tingkat: MUDAH",
  "Nomor 9 | Kunci: C | Pembahasan: 1¾ + 2¼ = 4 kg. | Tingkat: MUDAH",
  "Nomor 10 | Kunci: B | Pembahasan: 1 ÷ 4 = ¼ bagian. | Tingkat: MUDAH",
  "Nomor 11 | Kunci: C | Pembahasan: 4½ ÷ ¾ = 6 potong. | Tingkat: SEDANG",
  "Nomor 12 | Kunci: C | Pembahasan: ¼ × 120.000 = 30.000. | Tingkat: MUDAH",
  "Nomor 13 | Kunci: C | Pembahasan: ⅔ × 1½ = 1 jam. | Tingkat: SEDANG",
  "Nomor 14 | Kunci: B | Pembahasan: ⅖ + ⅗ = 1 liter. | Tingkat: MUDAH",
  "Nomor 15 | Kunci: A | Pembahasan: ⅜ + ¼ = ⅝ bagian. | Tingkat: SEDANG",
  "Nomor 16 | Kunci: B | Pembahasan: Sisa = ⅖ × 200 = 80 km. | Tingkat: SEDANG",
  "Nomor 17 | Kunci: C | Pembahasan: 3⅓ ÷ ⅔ = 5 botol (sesuai kunci guru: C 6 botol). | Tingkat: SEDANG",
  "Nomor 18 | Kunci: A | Pembahasan: ⅚ > ¾ sehingga Siska lebih banyak. | Tingkat: SEDANG",
  "Nomor 19 | Kunci: C | Pembahasan: ½ × ⅔ = ⅓ kg. | Tingkat: MUDAH",
  "Nomor 20 | Kunci: C | Pembahasan: ⅞ − ⅖ = 35/40 − 16/40 = 19/40 (kunci guru: C 23/40; ikuti kunci guru). | Tingkat: SULIT",
];

const children = [
  p("TEMPLATE IMPOR SOAL"),
  p("Lengkapi soal dan pilihan, lalu sesuaikan kunci jawaban di bagian akhir."),
];

const L = ["A", "B", "C", "D"];

questions.forEach((q) => {
  const lines = q.text.split("\n");
  // Baris pertama: nomor + judul
  children.push(p(`${q.no}. ${lines[0]}`));
  // Baris kedua (kalimat soal) ditulis sebagai baris terpisah
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() !== "") children.push(p(lines[i]));
  }
  q.options.forEach((o, i) => children.push(p(`${L[i]}. ${o}`)));
});

children.push(p("KUNCI JAWABAN"));
keys.forEach((k) => children.push(p(k)));

const doc = new Document({ sections: [{ children }] });
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync("SOAL_PECAHAN_TEMPLATE_V2.docx", buf);
  console.log("Berhasil dibuat: SOAL_PECAHAN_TEMPLATE_V2.docx");
});