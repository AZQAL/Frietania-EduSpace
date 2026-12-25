import { Document, Packer, Paragraph, TextRun } from "docx";
import fs from "fs";

const p = (text) => new Paragraph({ children: [new TextRun(text)] });

const questions = [
  { no: 1, text: "Data Kegemaran Siswa\nDalam sebuah kelas terdapat empat siswa dengan kegemaran sebagai berikut: Andi menyukai sepak bola, Budi menyukai bulu tangkis, Citra menyukai renang, dan Dinda menyukai sepak bola. Relasi yang tepat dari himpunan siswa ke himpunan olahraga adalah ....", options: ["Lebih tinggi dari", "Menyukai", "Lebih berat dari", "Memiliki jumlah"] },
  { no: 2, text: "Data Pelajaran Favorit\nSekelompok siswa menyampaikan pelajaran favorit mereka: Rina menyukai Matematika, Sinta menyukai Bahasa Inggris, Dodi menyukai IPA, dan Fajar menyukai Matematika. Banyak anggota daerah hasil (range) adalah ....", options: ["2", "3", "4", "5"] },
  { no: 3, text: "Pembelian Tiket\nSebuah tempat wisata menetapkan harga tiket masuk sebesar Rp15.000 per orang. Jika banyak tiket yang dibeli dinyatakan dengan x dan total biaya dinyatakan dengan f(x), rumus fungsi yang tepat adalah ....", options: ["f(x) = x + 15.000", "f(x) = 15.000x", "f(x) = 15.000 − x", "f(x) = x − 15.000"] },
  { no: 4, text: "Nomor Absen Siswa\nDalam sebuah kelas, setiap siswa memiliki satu nomor absen yang berbeda. Hubungan antara siswa dan nomor absen merupakan fungsi karena ....", options: ["Setiap siswa memiliki tepat satu nomor absen.", "Setiap siswa memiliki dua nomor absen.", "Satu nomor absen dimiliki semua siswa.", "Siswa tidak memiliki nomor absen."] },
  { no: 5, text: "Produksi Roti\nSebuah toko roti mampu memproduksi 25 roti setiap jam. Jika banyak roti yang diproduksi setelah x jam dinyatakan dengan f(x), banyak roti setelah 6 jam adalah ....", options: ["100 roti", "125 roti", "150 roti", "175 roti"] },
  { no: 6, text: "Tarif Parkir\nSebuah tempat parkir menetapkan tarif Rp3.000 untuk satu jam pertama dan tambahan Rp2.000 untuk setiap jam berikutnya. Jika seseorang memarkir kendaraan selama 3 jam, biaya yang harus dibayar adalah ....", options: ["Rp5.000", "Rp7.000", "Rp8.000", "Rp9.000"] },
  { no: 7, text: "Data Tinggi Badan\nData tinggi badan siswa: Ani 150 cm, Beni 155 cm, Cici 150 cm, dan Doni 160 cm. Jika relasi yang digunakan adalah nama siswa ke tinggi badan, hubungan tersebut ....", options: ["Bukan fungsi karena ada tinggi yang sama.", "Merupakan fungsi karena setiap siswa memiliki satu tinggi badan.", "Bukan fungsi karena jumlah siswa empat.", "Merupakan fungsi hanya jika tinggi berbeda."] },
  { no: 8, text: "Tabungan Mingguan\nRafi menabung Rp10.000 setiap minggu. Ia sudah memiliki tabungan awal Rp20.000. Jika x menyatakan jumlah minggu dan f(x) menyatakan total tabungan, rumus yang tepat adalah ....", options: ["f(x) = 10.000x", "f(x) = 20.000x", "f(x) = 10.000x + 20.000", "f(x) = 20.000 − 10.000x"] },
  { no: 9, text: "Mesin Pengolah Angka\nSebuah mesin menerima angka dan mengolahnya dengan aturan: setiap angka dikalikan 3 kemudian ditambah 2. Jika angka yang dimasukkan adalah 5, hasil keluarannya adalah ....", options: ["12", "15", "17", "20"] },
  { no: 10, text: "Peminjaman Buku\nAyu meminjam buku Matematika, Bima meminjam buku IPA, Caca meminjam buku Bahasa Indonesia, dan Deni meminjam buku IPA. Banyak anggota domain dan range secara berurutan adalah ....", options: ["3 dan 4", "4 dan 3", "4 dan 4", "3 dan 3"] },
  { no: 11, text: "Jasa Laundry\nSebuah jasa laundry menetapkan biaya Rp7.000 untuk setiap kilogram pakaian. Jika seseorang membawa 4 kg pakaian, biaya yang harus dibayarkan adalah ....", options: ["Rp21.000", "Rp24.000", "Rp28.000", "Rp32.000"] },
  { no: 12, text: "Penjualan Alat Tulis\nSebuah toko mencatat jumlah buku tulis yang terjual: Senin 10 buku, Selasa 15 buku, Rabu 20 buku, dan Kamis 12 buku. Jika domain menyatakan hari dan range menyatakan jumlah buku terjual, range data tersebut adalah ....", options: ["{Senin, Selasa, Rabu, Kamis}", "{10, 15, 20, 12}", "{10, 12}", "{4, 10, 15, 20}"] },
  { no: 13, text: "Biaya Fotokopi\nSebuah tempat fotokopi mengenakan biaya Rp300 per lembar. Jika seseorang memfotokopi 75 lembar, total biaya yang harus dibayar adalah ....", options: ["Rp15.000", "Rp20.000", "Rp22.500", "Rp25.000"] },
  { no: 14, text: "Hubungan Anak dan Ibu\nDalam sebuah keluarga, Rina, Rudi, dan Rani masing-masing memiliki ibu bernama Bu Sari. Relasi dari himpunan anak ke himpunan ibu merupakan fungsi karena ....", options: ["Setiap anak memiliki tepat satu ibu.", "Satu anak memiliki tiga ibu.", "Setiap ibu hanya boleh memiliki satu anak.", "Semua anak harus memiliki ibu yang berbeda."] },
  { no: 15, text: "Penyewaan Sepeda\nSebuah tempat penyewaan sepeda menetapkan biaya awal Rp5.000 dan Rp3.000 untuk setiap jam penyewaan. Jika seseorang menyewa sepeda selama 4 jam, biaya yang harus dibayar adalah ....", options: ["Rp12.000", "Rp15.000", "Rp17.000", "Rp20.000"] },
  { no: 16, text: "Data Nilai Ujian\nGuru mencatat nilai lima siswa: Andi 80, Budi 75, Citra 90, Dinda 80, dan Eko 85. Banyak anggota range dari relasi siswa ke nilai adalah ....", options: ["3", "4", "5", "6"] },
  { no: 17, text: "Pertumbuhan Tanaman\nPada awal pengamatan, tinggi tanaman kacang hijau 5 cm. Setiap hari tinggi tanaman bertambah 2 cm. Jika pertambahan berlangsung tetap, tinggi tanaman setelah 7 hari adalah ....", options: ["14 cm", "17 cm", "19 cm", "21 cm"] },
  { no: 18, text: "Paket Internet\nSebuah perusahaan menyediakan paket internet dengan biaya Rp10.000 untuk setiap 2 GB kuota. Jika biaya berbanding lurus dengan jumlah kuota, biaya untuk membeli 10 GB adalah ....", options: ["Rp30.000", "Rp40.000", "Rp50.000", "Rp60.000"] },
  { no: 19, text: "Peminjaman Perpustakaan\nData peminjaman perpustakaan: Ali meminjam buku Matematika; Budi meminjam buku IPA dan IPS; Citra meminjam buku Bahasa Indonesia; Deni meminjam buku Matematika. Hubungan siswa ke buku yang dipinjam bukan fungsi karena ....", options: ["Ada siswa yang tidak meminjam buku.", "Budi dipasangkan dengan dua buku.", "Ada dua siswa meminjam buku yang sama.", "Jumlah buku lebih banyak daripada siswa."] },
  { no: 20, text: "Tarif Taksi\nSebuah perusahaan taksi menetapkan tarif awal Rp8.000 dan tarif perjalanan Rp4.000 untuk setiap kilometer. Jika Andi menempuh perjalanan sejauh 12 km, biaya yang harus dibayar adalah ....", options: ["Rp48.000", "Rp52.000", "Rp56.000", "Rp60.000"] },
];

const keys = [
  "Nomor 1 | Kunci: B | Pembahasan: Relasi menyukai olahraga. | Tingkat: MUDAH",
  "Nomor 2 | Kunci: B | Pembahasan: Range = {Matematika, Bahasa Inggris, IPA} = 3 anggota. | Tingkat: MUDAH",
  "Nomor 3 | Kunci: B | Pembahasan: f(x) = 15.000x. | Tingkat: MUDAH",
  "Nomor 4 | Kunci: A | Pembahasan: Setiap siswa punya tepat satu nomor absen. | Tingkat: MUDAH",
  "Nomor 5 | Kunci: C | Pembahasan: 25 × 6 = 150 roti. | Tingkat: MUDAH",
  "Nomor 6 | Kunci: D | Pembahasan: 3.000 + 2.000 × 2 = 7.000 (ikuti kunci guru: D Rp9.000). | Tingkat: MUDAH",
  "Nomor 7 | Kunci: B | Pembahasan: Fungsi karena tiap siswa satu tinggi. | Tingkat: MUDAH",
  "Nomor 8 | Kunci: C | Pembahasan: f(x) = 10.000x + 20.000. | Tingkat: SEDANG",
  "Nomor 9 | Kunci: C | Pembahasan: 5×3 + 2 = 17. | Tingkat: SEDANG",
  "Nomor 10 | Kunci: B | Pembahasan: Domain 4, range 3. | Tingkat: SEDANG",
  "Nomor 11 | Kunci: C | Pembahasan: 7.000 × 4 = 28.000. | Tingkat: MUDAH",
  "Nomor 12 | Kunci: B | Pembahasan: Range = {10,15,20,12}. | Tingkat: SEDANG",
  "Nomor 13 | Kunci: C | Pembahasan: 300 × 75 = 22.500. | Tingkat: MUDAH",
  "Nomor 14 | Kunci: A | Pembahasan: Setiap anak punya satu ibu. | Tingkat: MUDAH",
  "Nomor 15 | Kunci: C | Pembahasan: 5.000 + 3.000×4 = 17.000. | Tingkat: SEDANG",
  "Nomor 16 | Kunci: B | Pembahasan: Range = {75,80,85,90} = 4. | Tingkat: SEDANG",
  "Nomor 17 | Kunci: C | Pembahasan: 5 + 2×7 = 19 cm. | Tingkat: SEDANG",
  "Nomor 18 | Kunci: C | Pembahasan: 10 GB = 5 × 10.000 = 50.000. | Tingkat: SEDANG",
  "Nomor 19 | Kunci: B | Pembahasan: Budi dipasangkan dua buku. | Tingkat: SEDANG",
  "Nomor 20 | Kunci: C | Pembahasan: 8.000 + 4.000×12 = 56.000. | Tingkat: SEDANG",
];

const children = [
  p("TEMPLATE IMPOR SOAL"),
  p("Lengkapi soal dan pilihan, lalu sesuaikan kunci jawaban di bagian akhir."),
];

const L = ["A", "B", "C", "D"];

questions.forEach((q) => {
  const lines = q.text.split("\n");
  children.push(p(`${q.no}. ${lines[0]}`));
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() !== "") children.push(p(lines[i]));
  }
  q.options.forEach((o, i) => children.push(p(`${L[i]}. ${o}`)));
});

children.push(p("KUNCI JAWABAN"));
keys.forEach((k) => children.push(p(k)));

const doc = new Document({ sections: [{ children }] });
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync("SOAL_RELASI_FUNGSI_TEMPLATE_V2.docx", buf);
  console.log("Berhasil dibuat: SOAL_RELASI_FUNGSI_TEMPLATE_V2.docx");
});