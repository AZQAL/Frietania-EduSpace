import { Document, Packer, Paragraph, TextRun } from "docx";
import fs from "fs";

const p = (text) => new Paragraph({ children: [new TextRun(text)] });

// Passage per kelompok soal
const passages = {
  "1-3": `Babirusa: Hewan Unik dari Sulawesi

Mengenal Babirusa
Indonesia memiliki banyak flora dan fauna yang unik. Salah satunya adalah babirusa. Hewan ini hanya bisa ditemukan di Pulau Sulawesi dan sekitarnya. Babirusa adalah babi liar yang hidup di hutan tropis. Mereka sering ditemukan di sekitar sungai, rawa, dan kubangan air.

Tempat Hidup dan Makanan
Babirusa hidup di hutan hujan dataran rendah Pulau Sulawesi. Mereka dapat ditemukan di daerah seperti Togean, Sulu, dan Buru. Makanan mereka meliputi buah-buahan, umbi-umbian seperti kilo, tunas globa, dan rebung. Selain itu, mereka juga memakan rumput dan daun. Terkadang mereka mencari ulat atau cacing di lubang pohon yang busuk.

Ciri-ciri Unik
Babirusa jantan memiliki ciri khas yang unik. Mereka memiliki dua taring besar yang menembus kulit moncongnya. Taring tersebut melengkung ke belakang hingga di depan mata. Ukuran taringnya bisa mencapai 30 cm. Pada betina, taring jauh lebih pendek dibanding jantan. Beberapa betina bahkan tidak memiliki taring yang mencuat. Selain itu, babirusa hampir tidak memiliki rambut di tubuhnya. Rambut hanya tumbuh di sepanjang tulang belakang dan ujung ekor. Kulit mereka tebal, keras, dan kasar dengan keriput di sekitar wajah, telinga, dan leher. Babirusa sering mengeluarkan suara khas yang terdengar seperti "Suiiri... suuuuuiiri...".

Babirusa termasuk hewan yang terancam punah. Ancaman utamanya berasal dari perburuan dan alih fungsi hutan menjadi lahan pertanian.`,

  "4-6": `Pemerintah Kabupaten Bantul semakin gencar memperkuat upaya pencegahan stunting melalui peningkatan konsumsi ikan di tengah masyarakat. Langkah nyata ini diwujudkan dalam kegiatan Safari Gerakan Memasyarakatkan Makan Ikan (Gemarikan) yang diselenggarakan pada Sabtu (13/12/2025) di Balai Kelurahan Trimurti, Kapanewon Srandakan. Kegiatan ini dihadiri oleh Ketua Komisi IV DPR RI, Siti Hediati Suharto, dan Bupati Bantul, Abdul Halim Muslih.

Bupati Bantul menekankan bahwa Safari Gemarikan bertujuan mendorong masyarakat untuk membiasakan konsumsi ikan karena kandungan gizinya yang tinggi. Menurutnya, ikan kaya akan omega 3 yang penting bagi kecerdasan otak, serta protein yang mendukung kesehatan dan kelincahan anak-anak. Bupati Bantul juga mengapresiasi dukungan semua pihak dalam pengembangan sektor kelautan dan perikanan di Kabupaten Bantul.

Sementara itu, Siti Hediati Suharto menyatakan bahwa program Gemarikan sejalan dengan Program Makan Bergizi Gratis (MBG) dari pemerintah pusat. Ikan, baik jenis air tawar maupun laut, dinilai sebagai sumber protein yang sangat baik untuk memperkuat daya tahan tubuh dan mendukung pertumbuhan anak agar terhindar dari stunting. Ia mengingatkan bahwa stunting bukan sekadar masalah fisik, melainkan juga menghambat kemampuan belajar anak di masa depan.

Dalam kegiatan ini, pemerintah menyalurkan 500 paket bantuan berupa ikan segar dan olahan ikan kepada masyarakat sekitar. Bantuan tersebut diharapkan mampu membantu meningkatkan kebiasaan baru di lingkungan keluarga untuk menjadikan ikan sebagai menu rutin harian. Dengan mengolah ikan secara kreatif, potensi laut Indonesia dapat dimanfaatkan secara optimal sebagai sumber gizi keluarga dan peningkatan kesejahteraan masyarakat Bantul.`,

  "7-9": `Fenomena Pelari Kalcer: Transformasi Gaya Hidup Sehat di Era Modern

Fenomena pelari kalcer mengubah citra olahraga lari dari sekadar aktivitas fisik menjadi sebuah identitas budaya yang kental. Kata kalcer sendiri sebenarnya plesetan dari kata culture yang sering dipakai anak muda untuk menyebut sesuatu yang keren atau kekinian. Fenomena ini muncul seiring makin banyaknya orang yang gemar berlari. Bagi sebagian orang, lari bukan sekadar olahraga, tetapi juga bagian dari gaya hidup yang bisa ditunjukkan lewat pakaian, perlengkapan, hingga unggahan di media sosial.

Dampak positif dari fenomena ini adalah meningkatnya kesadaran masyarakat akan hidup sehat. Kehadiran komunitas lari juga dapat memberikan dukungan sosial emosional yang kuat sehingga seseorang lebih konsisten berolahraga demi menjaga kebugaran jantung dan kesehatan mental. Selain itu, fenomena ini mendorong pertumbuhan ekonomi kreatif lokal di bidang pakaian olahraga yang kian modis dan inovatif.

Namun, fenomena ini juga membawa dampak negatif jika tidak disikapi dengan bijak. Fokus yang berlebihan pada estetika dan validasi di media sosial sering kali memicu perilaku konsumtif seseorang. Selain itu, risiko cedera fisik mengintai para pemula yang memaksakan diri mengejar jarak atau kecepatan demi tuntutan konten tanpa dibekali teknik lari yang benar.

Budaya pelari kalcer menjadi simbol transformasi gaya hidup sehat di masyarakat. Aktivitas lari ini dapat meningkatkan kesadaran berolahraga di masyarakat. Meski demikian, para pelaku olahraga harus tetap bijak dalam menyeimbangkan antara gaya dan fungsi. Lari kalcer ini dapat menjadi investasi jangka panjang yang bermanfaat bagi kesehatan fisik maupun kesejahteraan sosial masyarakat Indonesia.`,

  "10-11": `Ulasan Konser NDX A.K.A di Mandala Krida Yogyakarta

Konser NDX A.K.A yang digelar di Stadion Mandala Krida, Yogyakarta, menjadi salah satu acara musik yang sangat dinantikan oleh para penggemar. Grup musik asal Yogyakarta ini dikenal dengan lagu-lagu beraliran hip hop dangdut yang dekat dengan kehidupan anak muda. Konser ini berlangsung meriah dan dihadiri oleh ribuan penonton dari berbagai daerah.

Pada awal konser, suasana stadion sudah ramai sejak sore hari. Lampu panggung yang berwarna-warni dan suara musik pembuka berhasil menarik perhatian penonton. Ketika NDX A.K.A naik ke atas panggung, sorak sorai penonton langsung memenuhi stadion. Mereka membawakan lagu-lagu populer seperti Nemen, Kimcil Kepolen, dan Sayang. Penonton terlihat ikut bernyanyi dan bergoyang bersama mengikuti irama musik.

Penampilan NDX A.K.A dinilai sangat energik dan menghibur. Interaksi antara personel band dan penonton juga terjalin dengan baik. Mereka beberapa kali menyapa penonton dan mengajak bernyanyi bersama. Namun, kondisi penonton yang sangat padat membuat sebagian orang merasa kurang nyaman, terutama di bagian depan panggung.

Secara keseluruhan, konser NDX A.K.A di Mandala Krida Yogyakarta memberikan kesan yang positif. Acara ini tidak hanya menghibur, tetapi juga menjadi ajang kebersamaan bagi para penggemar. Konser ini layak diapresiasi karena mampu menghadirkan hiburan yang meriah dan berkesan bagi penonton, khususnya anak muda. Namun, di kalangan lansia konser seperti ini kurang diminati.`,

  "12-13": `Kesatuan dan kekompakan tim menjadi kunci utama keberhasilan Spanyol. Kesatuan dan kekompakan itu pula yang membuat Spanyol menjuarai Piala Eropa 2008. Kejuaraan itu berlangsung di Stadion Ernst Happel, Vienna, Austria. Mereka bermain dengan semangat kesatuan dan kekompakan. Pernyataan itu ditegaskan oleh Luis Aragones, pelatih Spanyol, saat jumpa pers usai pertandingan.

(1) Konflik dan kekerasan dalam tujuh tahun terakhir ini di Indonesia telah meluluhlantakkan banyak hal, ikatan kekerabatan, persaudaraan dan solidaritas sosial. (2) Belum lagi ribuan nyawa yang melayang sia-sia. (3) Harta benda yang terjarah dan hangus terbakar, ikut serta meninggalkan pemiliknya. (4) Tidak sedikit di antara mereka yang menjadi korban.`,

  "14": `Para petani mengeluhkan mahalnya harga benih tanaman pangan seperti benih padi, jagung, dan kedelai. Sejak musim tanam, harga benih padi naik sekitar 60 persen, sementara harga benih jagung dan kedelai mulai musim tanam kali ini naik 75 persen dan 90 persen. Kenaikan harga benih tanaman pangan yang tertinggi kedelai.`,

  "15-16": `Novel Ronggeng Dukuh Paruk karya Ahmad Tohari terbit tahun 1982 dan bercerita tentang Srintil, seorang ronggeng di desa kecil. Ia dipuja masyarakat, tetapi hidupnya penuh penderitaan karena dianggap milik bersama. Keunggulan novel ini ada pada bahasa yang indah dan gambaran budaya Jawa yang kuat. Kekurangannya, ada bagian cerita yang lambat dan dialog berbahasa daerah cukup sulit dipahami. Secara keseluruhan, novel ini menarik karena memadukan budaya tradisi dengan tragedi politik Indonesia.

Kebiasaan menyontek justru akan memadamkan semangat belajar. Para penyontek biasa berpikir untuk menyiapkan bahan-bahan untuk membuat sontekan, nilai yang diperoleh pun kadang lebih bagus dari siswa yang jujur. Nilai boleh saja bagus, tetapi sebenarnya ia tidak tahu apa-apa dan tidak ada apa-apanya. Ilmu pengetahuannya tidak pernah bertambah karena rajin menyontek. Lalu apa bedanya dengan mereka yang tidak pernah sekolah?`,

  "17": `Pada seleksi POPDA 2008 tingkat kota, OSIS sekolah kami mengirimkan atlet untuk nomor bola voli, bola basket, bulu tangkis, tenis meja, dan renang. Prestasi yang diperoleh yaitu juara I bola voli putra, juara III bulu tangkis tunggal putra, juara II tenis meja tunggal putri, dan juara III renang gaya kupu-kupu putri.`,

  "18-20": `Kehadiran taman dalam sebuah hunian sangat penting. Keberadaannya mampu memberikan elemen penyejuk dan penyegar. Seberapa pun luas ukurannya, jika taman ditata apik, tentu akan sedap dipandang mata. Selain itu, tentu saja dapat menambah nilai estetika sebuah hunian.

Dengan semakin terbatasnya lahan terbuka bukan berarti membuat taman menjadi hal yang mustahil. Kita dapat menyiasatinya dengan berbagai cara. Kita dapat memanfaatkan pot-pot cantik dan menyesuaikan jenis tanaman dengan kondisi taman. Penyusunan pot-pot tanaman yang tepat akan memberikan efek yang sangat baik sehingga tidak memberi kesan tanaman di taman itu berjubel.`,

  "21": `Sifat manusia yang kurang baik seperti pemarah, penghasut, iri dengki, dan tabiat negatif lainnya akan menjadi kotoran batin. Jika tidak ada upaya perbaikan, efek yang bakal ditimbulkan akan menjadi sangat berbahaya. Fisik kita sangat dipengaruhi oleh batin kita. Tubuh yang terserang penyakit batiniah pada akhirnya akan mengimbas pada penyakit lahiriah.`,

  "22": `(1) Apabila kita masuk ke ruangan perpustakaan tersebut kesan pertama yang terasa adalah bersih, teratur, dan menyenangkan. (2) Pengaturan buku-buku maupun dekorasi ruangannya serba baik. (3) Buku-bukunya relatif lengkap dan terawat rapi. (4) Semua ini menjadi alasan mengapa perpustakaan sekolah itu dinobatkan sebagai perpustakaan teladan tingkat nasional.`,

  "23": `Teks 1: Yogyakarta kembali diguyur hujan selama 6 jam yang menyebabkan beberapa wilayah dilanda banjir. Jalan Kolombo tergenang air setinggi paha orang dewasa. Sedangkan di Janti lalu lintas macet total akibat ketinggian air mencapai 50 cm.

Teks 2: Jumat (3/12) sore, Pulau Sumbawa kembali diguncang gempa dengan amplitudo 5,6. Sejak tiga hari terakhir gempa terus terjadi dengan kekuatan yang tidak sama. Sejak gempa yang memakan banyak korban pekan lalu, masyarakat terus merasa khawatir.`,

  "24": `Presiden Joko Widodo menetapkan pandemi virus Corona sebagai bencana nasional.`,

  "25": `Di era digital ini, semua orang bisa menjadi reporter walaupun tidak berprofesi sebagai wartawan. Setiap orang dapat mengunggah berita di media sosial. Redaksi dan penyuntingnya adalah diri sendiri. Peristiwa demi peristiwa dapat dilaporkan secara langsung dari lapangan oleh pengguna telepon pintar yang akan terus meningkat.

Berbagai informasi dapat diwartakan terutama hal-hal positif yang unik, khas, dan menarik dari berbagai daerah di Indonesia. Cara mengirimkan warta dapat melalui foto, video, atau tulisan ringan yang singkat. Informasi bisa sangat beragam. Laporan tentang kuliner yang khas di suatu tempat atau melaporkan peristiwa terjadinya bencana alam seperti letusan gunung api.`,
};

const questions = [
  { no: 1, text: "Apa jenis umbi-umbian yang menjadi makanan babirusa? Pilih semua jawaban yang benar.", options: ["Kilo.", "Rebung.", "Ulat.", "Tunas globa."] },
  { no: 2, text: "Babirusa adalah hewan unik yang ditemukan di Pulau Sulawesi. Pernyataan mana yang mendukung kalimat tersebut?", options: ["Babirusa betina di Pulau Sulawesi memiliki taring seperti babirusa jantan.", "Babirusa hidup di hutan hujan dataran rendah di Pulau Sulawesi.", "Babirusa di Pulau Sulawesi memiliki suara yang sangat khas.", "Babirusa hanya hidup di dataran tinggi."] },
  { no: 3, text: "Apa dampak yang terjadi jika habitat babirusa terus terancam? Pilih semua jawaban yang benar.", options: ["Populasi babirusa akan berkurang akibat aktivitas manusia.", "Babirusa akan pindah ke dataran tinggi yang lebih aman.", "Flora yang menjadi makanan utama babirusa bisa terpengaruh.", "Terjadi peningkatan konflik antara manusia dan babirusa."] },
  { no: 4, text: "Informasi yang tepat berdasarkan teks berita tersebut adalah ... Pilih semua jawaban yang benar.", options: ["Program Safari Gemarikan digalakkan sebagai upaya mencegah stunting melalui konsumsi ikan.", "Kegiatan Gemarikan diselenggarakan pada Sabtu, 12 Desember 2025 di Balai Kelurahan Trimurti.", "Masyarakat perlu mengonsumsi ikan karena memiliki sumber protein yang bagus untuk pertumbuhan anak.", "Pemerintah menyalurkan 500 paket bantuan berupa makanan yang mengandung protein dan karbohidrat."] },
  { no: 5, text: "Apabila anak-anak rajin mengonsumsi ikan, maka hal yang akan terjadi adalah ... Tentukan benar atau salah pada setiap pernyataan berikut!", options: ["Penglihatan mata anak menjadi lebih tajam dan sehat.", "Kecerdasan dan daya tahan tubuh anak mengalami peningkatan.", "Pertumbuhan psikis anak meningkat secara signifikan.", "Anak menjadi lebih pendek."] },
  { no: 6, text: "Penilaian yang tepat terhadap berita tersebut adalah ...", options: ["Teks tersebut mengandung kalimat langsung untuk memperkuat keaslian informasi.", "Teks tersebut memiliki relevansi dengan isu stunting yang sudah tidak menjadi masalah.", "Teks tersebut menyebutkan pihak-pihak yang hadir sebagai bentuk dukungan pemenuhan gizi masyarakat.", "Teks tersebut tidak menjelaskan alasan pemerintah menyelenggarakan kegiatan."] },
  { no: 7, text: "Bagan yang tepat sesuai pokok-pokok isi teks tersebut adalah ...", options: ["Fenomena Pelari Kalcer | 1) Perubahan fenomena lari; 2) Dampak positif; 3) Dampak negatif; 4) Aktivitas meningkatkan kesadaran", "Fenomena Pelari Kalcer | 1) Perubahan fenomena lari; 2) Dampak positif; 3) Dampak negatif; 4) Pelari kalcer menjadi simbol transformasi gaya hidup sehat", "Fenomena Pelari Modern | 1) Kata kalcer berasal dari culture; 2) Dampak positif; 3) Dampak negatif; 4) Pelari kalcer menjadi simbol transformasi", "Fenomena Pelari Modern | 1) Perubahan fenomena lari; 2) Dampak positif; 3) Dampak negatif; 4) Aktivitas meningkatkan kesadaran"] },
  { no: 8, text: "Ide pokok paragraf pertama teks tersebut adalah ...", options: ["pandangan olahraga lari bagi sebagian orang", "fenomena pelari yang sedang menjamur di Indonesia", "asal usul kata kalcer yang sering digunakan anak muda", "perubahan citra olahraga lari dari adanya fenomena pelari kalcer"] },
  { no: 9, text: "Berdasarkan teks tersebut, manakah fenomena yang relevan menggambarkan seseorang termasuk kategori pelari kalcer? Pilih semua jawaban yang benar.", options: ["Seorang atlet lari profesional melakukan latihan fisik di lapangan.", "Bella bergabung ke komunitas lari untuk memperluas pertemanan sambil mengenakan pakaian olahraga kekinian.", "Andi membeli sepatu lari terbaru dan mengunggah foto penampilannya saat berlari di Car Free Day (CFD) ke media sosial.", "Shafa rutin lari setiap pagi di dalam rumah menggunakan treadmill tanpa pakaian olahraga."] },
  { no: 10, text: "Fakta dalam teks tersebut adalah ... Pilih semua jawaban yang benar.", options: ["Konser NDX A.K.A berlangsung di Stadion Mandala Krida pada Sabtu malam, Desember 2025.", "Penampilan NDX A.K.A dinilai sangat energik dan menghibur seluruh penonton.", "Lagu-lagu yang dibawakan dalam konser di antaranya adalah Nemen dan Sayang.", "Konser tersebut memberikan kesan yang positif dan sangat layak untuk diapresiasi."] },
  { no: 11, text: "Simpulan yang paling tepat mengenai jalannya acara tersebut adalah ...", options: ["Konser NDX A.K.A hanya dinikmati oleh warga Yogyakarta.", "Penampilan NDX A.K.A kurang maksimal karena interaksi tidak terjalin baik.", "Meskipun kondisi penonton sangat padat, konser tersebut secara keseluruhan memberikan kesan positif dan menghibur.", "Konser tersebut dianggap gagal karena ribuan penonton merasa tidak puas."] },
  { no: 12, text: "Gagasan utama paragraf tersebut adalah ...", options: ["juara Piala Eropa 2008 di Austria", "kunci utama keberhasilan Spanyol", "soal jumpa pers usai perlombaan", "tempat kejuaraan Piala Eropa 2008"] },
  { no: 13, text: "Kalimat utama paragraf tersebut terdapat pada kalimat nomor ...", options: ["(1)", "(2)", "(3)", "(4)"] },
  { no: 14, text: "Pernyataan yang merupakan isi berita tersebut adalah ... (jawaban benar lebih dari satu)", options: ["Harga benih tanaman padi mengalami kenaikan 60 persen.", "Sejak musim tanam harga benih tanaman naik terus.", "Kenaikan harga benih tanaman pangan relatif sama.", "Petani mengeluh harga benih tanaman jagung naik hingga 75 persen."] },
  { no: 15, text: "Tentukan pernyataan berikut benar atau salah berdasarkan teks resensi!", options: ["Kalimat \"Novel Ronggeng Dukuh Paruk karya Ahmad Tohari terbit tahun 1982\" termasuk fakta.", "Kalimat \"Keunggulan novel ini ada pada bahasa yang indah dan gambaran budaya Jawa yang kuat\" termasuk opini.", "Kalimat \"Secara keseluruhan, novel ini menarik karena memadukan budaya tradisi dengan tragedi politik Indonesia\" termasuk fakta.", "Kalimat \"Ia dipuja masyarakat, tetapi hidupnya penuh penderitaan karena dianggap milik bersama\" termasuk opini."] },
  { no: 16, text: "Tentukan Setuju atau Tidak Setuju untuk setiap pernyataan berikut berdasarkan teks!", options: ["Dina karena simpulannya sesuai isi teks.", "Mira karena pendapatnya tepat sesuai kalimat utama simpulan teks.", "Tika karena pendapatnya benar, menyontek membuat ilmu pengetahuan tidak bertambah.", "Roni karena pendapatnya sesuai dengan simpulan teks yang membenarkan menyontek."] },
  { no: 17, text: "Paragraf laporan yang sesuai dengan data tersebut adalah ...", options: ["Kita patut berbangga karena sekolah kita berhasil mengalahkan sekolah lain. Juara I bola voli putra, juara III bulu tangkis tunggal putra, juara II tenis meja tunggal putri, juara III renang gaya kupu-kupu putra.", "Seleksi POPDA 2008 tingkat kota hasilnya cukup menggembirakan. Dari lima nomor lomba, empat berprestasi: juara I bola voli putra, juara III bulu tangkis tunggal putra, juara II tenis meja tunggal putri, juara III renang gaya kupu-kupu putri.", "Prestasi sekolah kita tidak diragukan lagi. Atlet kita merebut juara I bola voli putra, juara III bulu tangkis tunggal putri, juara II tenis meja tunggal putri, juara III renang gaya kupu-kupu putri.", "Seleksi POPDA 2008 merupakan ajang unjuk prestasi. Atlet kita menggondol juara I bola voli putri, juara III bulu tangkis tunggal putra, juara II tenis meja tunggal putri, juara III renang gaya kupu-kupu putri."] },
  { no: 18, text: "Pertanyaan yang jawabannya terdapat pada paragraf pertama teks tersebut adalah ...", options: ["Bagaimana menyiasati taman agar dapat menambah nilai ekonomis?", "Mengapa taman sangat penting bagi sebuah hunian?", "Di mana pot-pot tanaman diletakkan dalam taman yang sempit?", "Siapa saja yang bertanggung jawab merawat taman?"] },
  { no: 19, text: "Pernyataan yang sesuai dengan isi paragraf kedua teks tersebut adalah ...", options: ["Lahan terbuka yang terbatas membuat taman menjadi hal yang mustahil.", "Lahan yang terbatas dapat diatasi dengan pemilihan jenis tanaman.", "Keberadaan taman akan menambah nilai estetika sebuah hunian.", "Nilai estetika taman ditentukan oleh luas, letak, dan isi tanamannya."] },
  { no: 20, text: "Makna kata elemen dalam teks tersebut adalah ...", options: ["bagian penting", "fungsi", "manfaat", "nilai tambah"] },
  { no: 21, text: "Gagasan utama paragraf di atas adalah ...", options: ["Iri dan dengki merupakan sifat yang perlu diabaikan", "Pemarah dan penghasut merupakan penyakit lahiriah", "Sifat negatif manusia dapat menjadi kotoran batin", "Penyakit lahiriah selalu berimbas pada penyakit batiniah"] },
  { no: 22, text: "Kalimat utama paragraf tersebut ditandai dengan nomor ...", options: ["(1)", "(2)", "(3)", "(4)"] },
  { no: 23, text: "Perbedaan pola penyajian kedua teks tersebut adalah ...", options: ["urutan tempat / urutan waktu", "urutan umum / urutan ruang", "urutan peristiwa / urutan khusus", "urutan pelaku / urutan peristiwa"] },
  { no: 24, text: "Makna kata pandemi adalah ...", options: ["wabah yang menular dengan sangat cepat", "wabah yang menjangkiti warga di suatu daerah tertentu", "wabah yang diprediksi menyebar luas di kalangan tertentu", "wabah yang berjangkit serempak di mana-mana mencakup daerah yang luas"] },
  { no: 25, text: "Ide pokok paragraf kedua pada teks tersebut adalah ...", options: ["cara mengirimkan warta di media sosial", "laporan peristiwa terjadinya bencana alam", "berbagai cara mewartakan informasi yang positif", "laporan tentang kuliner yang khas di suatu tempat"] },
];

// Peta nomor -> key passage
const groupOf = (no) => {
  if (no >= 1 && no <= 3) return "1-3";
  if (no >= 4 && no <= 6) return "4-6";
  if (no >= 7 && no <= 9) return "7-9";
  if (no >= 10 && no <= 11) return "10-11";
  if (no >= 12 && no <= 13) return "12-13";
  if (no === 14) return "14";
  if (no >= 15 && no <= 16) return "15-16";
  if (no === 17) return "17";
  if (no >= 18 && no <= 20) return "18-20";
  if (no === 21) return "21";
  if (no === 22) return "22";
  if (no === 23) return "23";
  if (no === 24) return "24";
  if (no === 25) return "25";
  return null;
};

const keys = [
  "Nomor 1 | Kunci: A, B, D | Pembahasan: Makanan babirusa meliputi buah-buahan, umbi seperti kilo, tunas globa, dan rebung. | Tingkat: MUDAH",
  "Nomor 2 | Kunci: A: Salah, B: Benar, C: Benar, D: Salah | Pembahasan: Taring betina lebih pendek; habitat hutan hujan dataran rendah; suara khas. | Tingkat: SEDANG",
  "Nomor 3 | Kunci: A, C, D | Pembahasan: Perburuan dan alih fungsi hutan berdampak pada populasi, flora, dan konflik. | Tingkat: SEDANG",
  "Nomor 4 | Kunci: A, C | Pembahasan: Sesuai teks berita Safari Gemarikan. | Tingkat: SULIT",
  "Nomor 5 | Kunci: A: Salah, B: Benar, C: Salah, D: Salah | Pembahasan: Omega 3 dan protein mendukung kecerdasan & daya tahan. | Tingkat: SEDANG",
  "Nomor 6 | Kunci: C | Pembahasan: Kehadiran Ketua Komisi IV DPR RI dan Bupati Bantul sebagai dukungan. | Tingkat: MUDAH",
  "Nomor 7 | Kunci: B | Pembahasan: Opsi B sesuai isi keempat paragraf. | Tingkat: SULIT",
  "Nomor 8 | Kunci: D | Pembahasan: Ide pokok kalimat pertama paragraf pertama. | Tingkat: MUDAH",
  "Nomor 9 | Kunci: B, C | Pembahasan: Pelari kalcer ditunjukkan lewat komunitas, pakaian, dan unggahan media sosial. | Tingkat: SULIT",
  "Nomor 10 | Kunci: A, C | Pembahasan: Fakta: waktu, tempat, daftar lagu. | Tingkat: SULIT",
  "Nomor 11 | Kunci: C | Pembahasan: Konser positif meski penonton padat. | Tingkat: MUDAH",
  "Nomor 12 | Kunci: B | Pembahasan: Kalimat utama di awal paragraf: kunci utama keberhasilan Spanyol. | Tingkat: MUDAH",
  "Nomor 13 | Kunci: A | Pembahasan: Paragraf deduktif, kalimat (1) pernyataan umum. | Tingkat: MUDAH",
  "Nomor 14 | Kunci: A, D | Pembahasan: Benih padi naik 60%, jagung 75%. | Tingkat: SEDANG",
  "Nomor 15 | Kunci: A: Benar, B: Benar, C: Salah, D: Salah | Pembahasan: Fakta tahun terbit & pengarang; opini penilaian. | Tingkat: SULIT",
  "Nomor 16 | Kunci: A: Setuju, B: Setuju, C: Setuju, D: Tidak Setuju | Pembahasan: Dina, Mira, Tika sejalan; Roni bertentangan. | Tingkat: SULIT",
  "Nomor 17 | Kunci: B | Pembahasan: 5 nomor diikuti, 4 berprestasi sesuai opsi B. | Tingkat: SULIT",
  "Nomor 18 | Kunci: B | Pembahasan: Paragraf pertama menjelaskan alasan pentingnya taman. | Tingkat: MUDAH",
  "Nomor 19 | Kunci: B | Pembahasan: Keterbatasan lahan disiasati dengan pot dan jenis tanaman. | Tingkat: MUDAH",
  "Nomor 20 | Kunci: A | Pembahasan: Elemen = bagian penting / unsur. | Tingkat: MUDAH",
  "Nomor 21 | Kunci: C | Pembahasan: Gagasan utama: sifat negatif manusia menjadi kotoran batin. | Tingkat: MUDAH",
  "Nomor 22 | Kunci: D | Pembahasan: Paragraf induktif, kesimpulan di kalimat (4). | Tingkat: MUDAH",
  "Nomor 23 | Kunci: A | Pembahasan: Teks 1 urutan tempat, Teks 2 urutan waktu. | Tingkat: MUDAH",
  "Nomor 24 | Kunci: D | Pembahasan: Menurut KBBI, pandemi = wabah berjangkit serempak di mana-mana. | Tingkat: MUDAH",
  "Nomor 25 | Kunci: C | Pembahasan: Paragraf kedua: informasi positif & cara mengirimkannya. | Tingkat: MUDAH",
];

const children = [
  p("TEMPLATE IMPOR SOAL"),
  p("Lengkapi soal dan pilihan, lalu sesuaikan kunci jawaban di bagian akhir."),
];

const L = ["A", "B", "C", "D"];

questions.forEach((q) => {
  const g = groupOf(q.no);
  const passage = g ? passages[g] : null;

  // Teks soal digabung dengan passage (jika ada) di depan
  const combined = passage
    ? `TEKS BACAAN:\n${passage}\n\nSOAL:\n${q.text}`
    : q.text;

  // Tulis per baris agar parser membaca question_text dengan benar
  const lines = combined.split("\n");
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
  fs.writeFileSync("SOAL_TO2_SMP_TEMPLATE_V2.docx", buf);
  console.log("Berhasil dibuat: SOAL_TO2_SMP_TEMPLATE_V2.docx");
});