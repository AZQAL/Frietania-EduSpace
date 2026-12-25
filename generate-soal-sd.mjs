import { Document, Packer, Paragraph, TextRun } from "docx";
import fs from "fs";

const p = (text) => new Paragraph({ children: [new TextRun(text)] });

const passages = {
  "1-3": `Rahasia Kue Bolu Bu Lulu. Di sudut pasar tradisional, berdiri kios kecil milik Bu Lulu yang terkenal dengan kue bolu kukusnya. Setiap hari, antrean pembeli selalu mengular sejak pukul enam pagi. Banyak warga penasaran mengapa kue buatan Bu Lulu tetap lembut meski sudah disimpan hingga sore hari. Suatu pagi, Tia membantu Bu Lulu menata kue di rak. Ia melihat Bu Lulu tidak hanya mengandalkan bahan berkualitas, tetapi juga selalu menyisihkan waktu untuk memeriksa suhu kukusan setiap sepuluh menit. "Kunci makanan yang enak itu bukan resep rahasia, Tia, melainkan kesabaran dan ketelitian," kata Bu Lulu sambil tersenyum. Mendengar hal itu, Tia menyadari bahwa keberhasilan tidak datang secara instan. Diperlukan ketekunan dalam menjalani setiap proses agar hasilnya maksimal.`,

  "4-5": `Mengapa Kita Perlu Memilah Sampah dari Rumah? Setiap hari, satu keluarga rata-rata menghasilkan dua hingga tiga kilogram sampah rumah tangga. Jika seluruh sampah tersebut dicampur menjadi satu, proses penguraiannya di tempat pembuangan akhir akan memakan waktu sangat lama dan menimbulkan bau tidak sedap. Dengan memilah sampah menjadi tiga jenis—organik (sisa makanan dan daun), anorganik (plastik, kertas, kaca), serta bahan berbahaya dan beracun atau B3 (baterai bekas, lampu pecah)—banyak manfaat yang dapat diperoleh. Sampah organik dapat diolah menjadi pupuk kompos untuk menyuburkan tanaman, sedangkan sampah anorganik dapat didaur ulang menjadi barang baru yang bernilai ekonomi.`,

  "9-10": `Panduan Singkat Membuat Pupuk Kompos Sederhana. 1) Siapkan wadah tertutup yang memiliki beberapa lubang kecil di bagian samping. 2) Masukkan lapisan tanah tipis setinggi 5 cm di dasar wadah. 3) Masukkan potongan sisa sayuran dan daun kering secara merata. 4) Siram dengan sedikit air agar campuran tetap lembap, tetapi tidak tergenang. 5) Tutup rapat wadah dan simpan di tempat yang teduh. 6) Aduk isi wadah seminggu sekali agar proses penguraian berjalan merata.`,

  "15-16": `B.J. Habibie, Bapak Teknologi Indonesia. Bacharuddin Jusuf Habibie lahir di Parepare, Sulawesi Selatan, pada 25 Juni 1936. Sejak kecil, ia dikenal sebagai anak yang gemar membaca dan memiliki rasa ingin tahu yang sangat tinggi, terutama di bidang ilmu pengetahuan dan teknologi. Berkat ketekunannya, ia berhasil meraih gelar doktor di bidang teknik penerbangan di Jerman. Salah satu karyanya yang paling membanggakan adalah pesawat terbang N-250 Gatotkaca yang dirancang langsung oleh putra-putri Indonesia. Dedikasi beliau menjadikannya inspirasi bagi generasi muda untuk terus berkarya.`,

  "17-18": `Teks 1: Hujan deras yang mengguyur wilayah pegunungan sejak dini hari menyebabkan debit air sungai meningkat drastis. Petugas mengimbau warga di bantaran sungai untuk meningkatkan kewaspadaan terhadap potensi banjir kiriman. Teks 2: Musim kemarau panjang mengakibatkan beberapa sumur warga di daerah perbukitan mulai mengering. Pemerintah daerah segera menyalurkan bantuan air bersih menggunakan mobil tangki ke desa-desa yang terdampak.`,

  "19-20": `Pantun Nasihat. Pergi ke taman memetik melati, Bunga harum di pagi hari. Belajarlah dengan sepenuh hati, Agar tercapai cita-cita diri.`,
};

const groupOf = (no) => {
  if (no >= 1 && no <= 3) return "1-3";
  if (no >= 4 && no <= 5) return "4-5";
  if (no >= 9 && no <= 10) return "9-10";
  if (no >= 15 && no <= 16) return "15-16";
  if (no >= 17 && no <= 18) return "17-18";
  if (no >= 19 && no <= 20) return "19-20";
  return null;
};

const questions = [
  { no: 1, text: "Di mana lokasi kios kue bolu milik Bu Lulu?", options: ["Di dalam pusat perbelanjaan modern.", "Di sudut pasar tradisional.", "Di pinggir jalan tol.", "Di depan gedung sekolah."] },
  { no: 2, text: "Berdasarkan teks tersebut, apa saja faktor yang membuat kue bolu Bu Lulu disukai pembeli? Pilih semua jawaban yang benar.", options: ["Kue bolunya tetap lembut meski disimpan hingga sore hari.", "Bu Lulu menggunakan bahan yang berkualitas dan teliti mengatur suhu kukusan.", "Bu Lulu menjual kuenya dengan harga yang sangat mahal.", "Bu Lulu tidak memeriksa suhu kukusan."] },
  { no: 3, text: "Tentukan Sesuai atau Tidak Sesuai untuk setiap pernyataan mengenai pesan teks!", options: ["Kesabaran dan ketelitian sangat berperan penting dalam menentukan kualitas hasil kerja.", "Keberhasilan dapat diraih secara instan asalkan memiliki resep rahasia.", "Sikap tekun dalam menjalani proses perlu dimiliki untuk mendapatkan hasil maksimal.", "Kesabaran tidak diperlukan dalam bekerja."] },
  { no: 4, text: "Manakah contoh sampah yang termasuk kategori organik berdasarkan teks?", options: ["Baterai bekas dan lampu pecah.", "Botol plastik dan kaleng minuman.", "Sisa makanan dan daun.", "Pecahan kaca dan kertas kardus."] },
  { no: 5, text: "Apa manfaat dari kegiatan memilah sampah dari rumah? Pilih semua jawaban yang benar.", options: ["Sampah organik dapat diolah menjadi pupuk kompos.", "Sampah anorganik dapat didaur ulang menjadi barang bernilai ekonomi.", "Menambah tumpukan sampah yang menimbulkan bau tidak sedap.", "Semua sampah dibuang ke sungai."] },
  // No. 6 dikecualikan (ditambahkan manual setelah impor)
  { no: 7, text: "Kaki Gunung Bromo diselimuti kabut tipis saat matahari mulai terbit. Kalimat tersebut termasuk jenis kalimat ...", options: ["Fiksi imajinatif.", "Deskripsi suasana alam.", "Perintah atau larangan.", "Tanya."] },
  { no: 8, text: "Pernyataan yang tepat tentang makna kata dalam kedua kalimat tersebut adalah ...", options: ["Kalimat (1) denotasi, kalimat (2) konotasi.", "Kalimat (1) konotasi, kalimat (2) denotasi.", "Keduanya konotasi.", "Keduanya denotasi."] },
  { no: 9, text: "Tujuan mengaduk isi wadah seminggu sekali pada langkah ke-6 adalah ...", options: ["Agar wadah tidak rusak terkena sinar matahari.", "Agar proses penguraian bahan kompos berjalan merata.", "Agar tanah di dasar wadah berubah menjadi kering.", "Agar sisa sayuran bisa langsung dimakan kembali."] },
  { no: 10, text: "Tentukan Sesuai atau Tidak Sesuai untuk setiap pernyataan mengenai panduan tersebut!", options: ["Wadah kompos sebaiknya diletakkan di tempat terkena panas matahari langsung setiap hari.", "Air ditambahkan secukupnya agar bahan tetap lembap, bukan sampai tergenang.", "Langkah pertama adalah menyiapkan wadah tertutup berlubang kecil.", "Wadah tidak perlu ditutup."] },
  { no: 11, text: "Ide pokok paragraf tersebut adalah ...", options: ["Harga tiket bus listrik yang sangat terjangkau.", "Keuntungan menggunakan transportasi umum bagi masyarakat dan lingkungan.", "Penyebab utama kemacetan di jalan raya kota besar.", "Perbedaan antara bus listrik dan kereta api."] },
  { no: 12, text: "Manakah kelompok kata berikut yang merupakan contoh hubungan hipernim dan hiponim yang tepat?", options: ["Hewan : kucing, kelinci, kupu-kupu.", "Sepatu : kaos kaki, tali, tas.", "Meja : kayu, paku, cat.", "Rajin : malas, tekun, giat."] },
  { no: 13, text: "Sinonim kata indah pada kalimat tersebut adalah ... Pilih semua jawaban yang benar.", options: ["Elok.", "Kusam.", "Cantik.", "Buruk."] },
  { no: 14, text: "Kalimat berikut yang mengandung pasangan kata berantonim adalah ...", options: ["Adik selalu rajin dan tekun belajar setiap malam.", "Walaupun cuaca di luar panas, ruangan di dalam kelas tetap terasa sejuk.", "Suara petir yang keras dan menggelegar membuat burung-burung terbang.", "Ayah membawa tas berat yang penuh dengan buku pelajaran."] },
  { no: 15, text: "Apa nama pesawat terbang rancangan putra-putri Indonesia yang menjadi karya membanggakan B.J. Habibie?", options: ["Boeing 737.", "N-250 Gatotkaca.", "Airbus A320.", "Fokker 100."] },
  { no: 16, text: "Pilihlah pernyataan yang merupakan fakta berdasarkan teks biografi! Pilih semua jawaban yang benar.", options: ["B.J. Habibie lahir di Parepare, Sulawesi Selatan, pada 25 Juni 1936.", "Semua anak yang gemar membaca pasti menjadi ahli pesawat terbang.", "Beliau meraih gelar doktor di bidang teknik penerbangan di Jerman.", "B.J. Habibie lahir di Jakarta."] },
  { no: 17, text: "Persamaan isi dari kedua kutipan teks tersebut adalah ...", options: ["Keduanya membahas kerusakan jalan akibat gempa bumi.", "Keduanya menceritakan dampak kondisi cuaca/iklim terhadap kehidupan masyarakat.", "Keduanya menjelaskan cara menanam padi saat musim kemarau.", "Keduanya berisi iklan penjualan air bersih."] },
  { no: 18, text: "Tentukan Benar atau Salah untuk setiap pernyataan perbandingan kedua teks!", options: ["Teks 1 membahas dampak curah hujan tinggi, sedangkan Teks 2 membahas dampak musim kemarau panjang.", "Kedua teks sama-sama menyarankan warga pindah ke kota besar.", "Pemerintah daerah dalam Teks 2 membantu warga dengan menyalurkan air bersih.", "Teks 1 tidak membahas cuaca."] },
  { no: 19, text: "Baris yang merupakan isi pada pantun tersebut ditunjukkan oleh baris ke-...", options: ["1 dan 2.", "2 dan 3.", "3 dan 4.", "1 dan 4."] },
  { no: 20, text: "Manakah pernyataan yang sesuai dengan makna dan struktur pantun tersebut? Pilih semua jawaban yang benar.", options: ["Pantun tersebut memiliki pola rima akhir a-b-a-b.", "Pesan pantun mengajak pembaca agar giat belajar demi meraih cita-cita.", "Baris pertama dan kedua merupakan inti pesan.", "Pantun tidak memiliki rima."] },
];

const keys = [
  "Nomor 1 | Kunci: B | Pembahasan: Kios Bu Lulu berada di sudut pasar tradisional. | Tingkat: MUDAH",
  "Nomor 2 | Kunci: A, B | Pembahasan: Kue lembut dan bahan berkualitas dengan pemantauan suhu. | Tingkat: SEDANG",
  "Nomor 3 | Kunci: A: Sesuai, B: Tidak Sesuai, C: Sesuai, D: Tidak Sesuai | Pembahasan: Kesabaran dan ketekunan penting; keberhasilan tidak instan. | Tingkat: HOTS",
  "Nomor 4 | Kunci: C | Pembahasan: Sisa makanan dan daun termasuk organik. | Tingkat: MUDAH",
  "Nomor 5 | Kunci: A, B | Pembahasan: Organik jadi kompos; anorganik didaur ulang. | Tingkat: SEDANG",
  "Nomor 7 | Kunci: B | Pembahasan: Kalimat deskripsi suasana alam. | Tingkat: MUDAH",
  "Nomor 8 | Kunci: B | Pembahasan: Ringan tangan = konotasi; bayam segar = denotasi. | Tingkat: SEDANG",
  "Nomor 9 | Kunci: B | Pembahasan: Mengaduk agar penguraian merata. | Tingkat: SEDANG",
  "Nomor 10 | Kunci: A: Tidak Sesuai, B: Sesuai, C: Sesuai, D: Tidak Sesuai | Pembahasan: Tempat teduh, air secukupnya, wadah tertutup berlubang. | Tingkat: HOTS",
  "Nomor 11 | Kunci: B | Pembahasan: Keuntungan transportasi umum bagi masyarakat dan lingkungan. | Tingkat: SULIT",
  "Nomor 12 | Kunci: A | Pembahasan: Hewan = hipernim; kucing, kelinci, kupu-kupu = hiponim. | Tingkat: SULIT",
  "Nomor 13 | Kunci: A, C | Pembahasan: Sinonim indah = elok, cantik. | Tingkat: MUDAH",
  "Nomor 14 | Kunci: B | Pembahasan: Panas vs sejuk = antonim. | Tingkat: SEDANG",
  "Nomor 15 | Kunci: B | Pembahasan: N-250 Gatotkaca. | Tingkat: MUDAH",
  "Nomor 16 | Kunci: A, C | Pembahasan: Lahir 25 Juni 1936 di Parepare; doktor di Jerman. | Tingkat: SULIT",
  "Nomor 17 | Kunci: B | Pembahasan: Keduanya dampak cuaca/iklim terhadap masyarakat. | Tingkat: HOTS",
  "Nomor 18 | Kunci: A: Benar, B: Salah, C: Benar, D: Salah | Pembahasan: Teks 1 hujan, Teks 2 kemarau; bantuan air bersih. | Tingkat: SULIT",
  "Nomor 19 | Kunci: C | Pembahasan: Baris 3 dan 4 adalah isi pantun. | Tingkat: MUDAH",
  "Nomor 20 | Kunci: A, B | Pembahasan: Rima a-b-a-b; pesan giat belajar. | Tingkat: HOTS",
];

const children = [
  p("TEMPLATE IMPOR SOAL"),
  p("Lengkapi soal dan pilihan, lalu sesuaikan kunci jawaban di bagian akhir."),
];

const L = ["A", "B", "C", "D"];

questions.forEach((q) => {
  const g = groupOf(q.no);
  const passage = g ? passages[g] : null;
  // Gabungkan passage + soal dalam SATU baris (newline diganti spasi)
  const combined = passage
    ? `TEKS BACAAN: ${passage.replace(/\s+/g, " ").trim()} SOAL: ${q.text}`
    : q.text;

  children.push(p(`${q.no}. ${combined}`));
  q.options.forEach((o, i) => children.push(p(`${L[i]}. ${o}`)));
});

children.push(p("KUNCI JAWABAN"));
keys.forEach((k) => children.push(p(k)));

const doc = new Document({ sections: [{ children }] });
Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync("SOAL_TO2_SD_TEMPLATE_V3.docx", buf);
  console.log("Berhasil dibuat: SOAL_TO2_SD_TEMPLATE_V3.docx");
});