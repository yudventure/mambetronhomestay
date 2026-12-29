# Situs pemesanan Mambetron Homestay

Situs ini dibuat dengan Next.js 16.5, Tailwind CSS 4, dan database MySQL. Isinya halaman utama, daftar bungalow, pemesanan dengan kalender tanggal kosong, halaman pesanan untuk tamu, dan panel pengelola di `/admin`. Bahasa Indonesia dan Inggris.

Situs tetap bisa dibangun dan dibuka walau environment variables masih kosong. Tanpa database, situs tampil dengan isi bawaan dan tombol kirim pesanan belum aktif. Setelah database diisi, tabel dan isi awal dibuat sendiri pada kunjungan pertama.

## Isi folder

Bagian penting di folder ini sebagai berikut.

| Folder atau berkas | Isi |
| --- | --- |
| `app/(situs)` | Halaman untuk tamu |
| `app/admin` | Panel pengelola dan semua aksi simpan |
| `app/api/foto/[id]` | Mengirim foto yang tersimpan di database |
| `app/api/sehat` | Cek cepat apakah database dan panel sudah siap |
| `components` | Bagian tampilan, termasuk kalender dan formulir pesan |
| `lib/bawaan.mjs` | Isi bawaan dan daftar semua teks yang bisa diubah dari panel |
| `lib/kamus.ts` | Teks tombol dan label dalam dua bahasa |
| `lib/skema.mjs` | Tabel database |
| `database/skema.sql` | Salinan skema untuk diimpor lewat phpMyAdmin bila perlu |
| `public/merek` | Logo dan ilustrasi dari folder `brand`. Situs memakai logo Mambetron, tidak memakai maskot kuskus. |
| `.env.example` | Daftar environment variables dengan nilai bawaan |

Aset di `public/merek` dan huruf di `app/fonts` dibuat dari folder `brand` dengan perintah `npm run build` di akar repo, jadi jangan diubah tangan.

## Deploy ke Hostinger

Langkahnya sebagai berikut. Nama menu di hPanel bisa sedikit berbeda karena Hostinger sering memperbarui tampilannya.

1. Buat database di hPanel, menu Databases lalu MySQL Databases. Catat nama database, nama pengguna, dan kata sandinya. Hostinger biasanya menambahkan awalan seperti `u123456789_` pada nama database dan pengguna.
2. Buat aplikasi Node.js di hPanel, lalu hubungkan repo GitHub ini atau unggah isi repo sebagai zip.
3. Isi pengaturan build seperti tabel di bawah.
4. Isi environment variables. Salin daftar dari `.env.example`, lalu isi nilainya. Minimal isi `DB_NAME`, `DB_USER`, `DB_PASSWORD`, dan `ADMIN_PASSWORD`.
5. Jalankan deploy. Setelah selesai, buka `https://domainmu/api/sehat`. Bila tertulis `"database":"terhubung"` dan `"panelPengelola":"siap"`, situs sudah siap.
6. Buka `https://domainmu/admin`, masuk dengan `ADMIN_PASSWORD`, lalu ikuti daftar di dasbor. Isi nomor WhatsApp, rekening, foto bungalow, dan periksa semua teks bawaan.

| Isian di hPanel | Nilai |
| --- | --- |
| Preset framework | Next.js. Bila tidak ada di daftar, biarkan Other |
| Branch | Branch yang berisi kode ini |
| Versi node | 22.x atau 20.x |
| Root directory | `./website` |
| Build command | `npm run build` |
| Package manager | npm |
| Direktori output | `.next` |
| Entry file | `server.js` |

Root directory wajib diubah ke `./website`. Bila dibiarkan `./`, Hostinger akan membangun alat pembuat berkas merek di akar repo, bukan situsnya.

Berkas `server.js` menjalankan hasil build sama seperti `npm start`. Berkas ini dipakai bila Hostinger menjalankan aplikasi dengan `node server.js`, misalnya saat preset Other dipilih.

Port diatur Hostinger sendiri lewat variabel `PORT`, tidak perlu diisi.

### Catatan versi Next.js

Versi Next.js dikunci persis di `package.json` (sekarang 16.5.3). Mulai versi 16.3, mesin kompilasi Next.js butuh pustaka sistem glibc 2.30. Dulu server build Hostinger memakai versi yang lebih lama, sehingga build gagal dengan pesan tentang `GLIBC_2.29` atau `@next/swc-linux-x64-gnu`. Next.js 16.4.6 sudah terbangun dan berjalan di Hostinger (November 2026), jadi server build sekarang mendukungnya. Kalau pesan itu muncul lagi setelah menaikkan versi, periksa versi Node dan server build di hPanel lebih dulu. Next.js 16.5 menambah pemroses gambar `@next/safe-image-optimization` (cukup glibc 2.28), yang hanya dipakai kalau `experimental.imgOptSafeMode` dinyalakan.

Perintah build juga sengaja memakai webpack (`next build --webpack`), bukan Turbopack bawaan Next.js 16. Turbopack memanggil perintah `node` dari PATH sistem untuk memproses CSS, dan di server build Hostinger perintah itu tidak menjalankan Node yang sama, sehingga build gagal dengan pesan `node process exited before we could connect to it` pada `/icon.svg/route`. Webpack memproses CSS di dalam proses Node yang sedang berjalan, jadi tidak terkena masalah ini. Saat mencoba di komputer sendiri, `npm run dev` tetap memakai Turbopack.

### Environment variables

Semua nilai dibaca saat aplikasi berjalan. Bila nilai diubah di hPanel, mulai ulang aplikasi supaya terbaca.

| Nama | Wajib | Keterangan |
| --- | --- | --- |
| `DB_HOST` | Tidak | Bawaan `localhost`. Pakai host yang tertulis di hPanel bila berbeda |
| `DB_PORT` | Tidak | Bawaan `3306` |
| `DB_NAME` | Ya | Nama database dari hPanel |
| `DB_USER` | Ya | Pengguna database dari hPanel |
| `DB_PASSWORD` | Ya | Kata sandi pengguna database |
| `ADMIN_PASSWORD` | Ya | Kata sandi awal semua akun panel `/admin`. Pakai minimal 10 karakter |
| `SESSION_SECRET` | Tidak | 32 karakter acak untuk menandatangani sesi masuk |
| `SITE_URL` | Tidak | Alamat lengkap situs, contoh `https://mambetronhomestay.com` |
| `SMTP_HOST` | Tidak | Server surel keluar. Untuk surel Hostinger `smtp.hostinger.com` |
| `SMTP_PORT` | Tidak | Bawaan `465` |
| `SMTP_USER` | Tidak | Alamat kotak surel pengirim, contoh `halo@mambetronhomestay.com` |
| `SMTP_PASSWORD` | Tidak | Kata sandi kotak surel itu |
| `EMAIL_FROM` | Tidak | Nama dan alamat pengirim, contoh `Mambetron Homestay <halo@mambetronhomestay.com>`. Alamatnya harus sama dengan `SMTP_USER` |
| `EMAIL_ADMIN` | Tidak | Surel pemilik untuk masuk panel, sekaligus penerima pemberitahuan pesanan baru. Bila kosong, dipakai `SMTP_USER`, lalu `halo@mambetronhomestay.com` |
| `EMAIL_DEVELOPER` | Tidak | Surel pengembang yang juga boleh masuk panel. Boleh lebih dari satu, dipisah koma |
| `MIDTRANS_SERVER_KEY` | Tidak | Server Key Midtrans. Biasanya diisi di panel, menu Pembayaran. Bila diisi di sini, yang di panel tidak dipakai |
| `MIDTRANS_CLIENT_KEY` | Tidak | Client Key Midtrans, pasangan `MIDTRANS_SERVER_KEY` dari mode yang sama |

Untuk host `localhost`, aplikasi mencoba soket MySQL lebih dulu, lalu `127.0.0.1`, lalu nama host itu sendiri. Node bisa membaca `localhost` sebagai alamat IPv6 `::1`, padahal MySQL di hosting bersama biasanya hanya mendengar di IPv4 atau soket. Jalur soket tertentu bisa dipaksa dengan `DB_SOCKET`.

Variabel database juga terbaca dengan nama lain yang sering dipakai, yaitu `DB_DATABASE`, `DB_USERNAME`, `DB_PASS`, awalan `MYSQL_`, atau satu `DATABASE_URL` berbentuk `mysql://pengguna:sandi@host:3306/nama`. Selama database belum terhubung, panel menampilkan nilai mana yang terbaca dan mana yang kosong tanpa menampilkan kata sandinya, jawaban server untuk tiap alamat yang dicoba, dan arti jawaban itu, misalnya kata sandi database ditolak.

Berkas `.env` berisi kata sandi tidak boleh masuk GitHub. Berkas itu sudah ada di `.gitignore`.

### Google Search Console

Permintaan pemilik, November 2026: "okee sekarang siapkan googlesearch consolenya". Yang sudah disiapkan situs (`lib/seo.ts`):
- `/sitemap.xml` berisi beranda, halaman bungalow, Ketentuan menginap, Syarat dan ketentuan, dan Kebijakan privasi. Daftar bungalow ikut begitu bungalownya lebih dari satu.
- `/robots.txt` membolehkan semua halaman dan menunjuk sitemap. Panel, halaman pesanan tamu, dan formulir pesan tidak diblokir di sana, tapi memakai noindex, supaya Google benar-benar membaca larangannya.
- Tiap halaman punya alamat canonical tanpa tanggal dan jumlah tamu di alamatnya. Bahasanya dari kuki, jadi Google membaca versi bahasa Inggris.
- Beranda membawa data penginapan (schema.org LodgingBusiness) dari isian panel, yaitu nama, deskripsi Google, foto, WhatsApp, surel, lokasi, alamat, titik peta, jam check-in dan check-out, rentang harga per bungalow, jumlah bungalow, fasilitas, dan media sosial.
- Isian Kode verifikasi Google Search Console di Isi situs, bagian Identitas. Tag meta itu tampil di semua halaman, juga di halaman tutup Mode pengembang, jadi situs bisa diverifikasi sebelum dibuka.

Panduannya juga ada di panel, menu Situs web, Google Search Console (`app/admin/(panel)/google/page.tsx`, permintaan pemilik, November 2026, "bisa buatkan panduan setting google search consolenya di admin"). Halaman itu menunjukkan keadaan sekarang (Mode pengembang, SITE_URL, rekaman TXT Google di DNS domain, tag verifikasi, peta situs), tujuh langkah bernomor dengan setiap alamat yang perlu ditempel di samping tombol Salin, dan isian kode verifikasi yang hanya mengubah kode itu tanpa menyentuh isian Identitas lain. Rekaman TXT dibaca server lewat DNS dengan batas 3 detik, dan tidak diperiksa saat panel dibuka dari alamat lokal.

Langkah pemilik di Search Console (search.google.com/search-console).
1. Tambahkan properti. Pilihan yang disarankan Domain, `mambetronhomestay.com`, yang mencakup www dan http. Salin data TXT dari Google ke hPanel, Domain, DNS, tambah rekaman TXT dengan nama `@`, lalu tekan Verifikasi (bisa butuh beberapa jam). Pilihan lain Awalan URL, `https://mambetronhomestay.com`, metode Tag HTML, tempel tagnya di isian panel tadi, simpan, lalu tekan Verifikasi.
2. Di menu Sitemap, kirim `sitemap.xml`.
3. Selama Mode pengembang menyala, semua halaman bertanda noindex dan tidak akan masuk Google. Setelah dimatikan, buka Inspeksi URL untuk beranda dan halaman bungalow, lalu tekan Minta pengindeksan.
4. Isi `SITE_URL` di hPanel dengan `https://mambetronhomestay.com`, supaya alamat di sitemap dan canonical selalu alamat utama.

### Keamanan dependensi

Pemindai hPanel (Hosting Security, Vulnerabilities) membaca paket yang terpasang di server. Laporan 22 November 2026 berisi 21 temuan di next 16.2.12, sharp 0.34.5, postcss 8.4.31, dan nodemailer 10.1.0. Semuanya ditambal dengan next 16.4.6 (rilis 16.x terbaru, tidak ada tambalan untuk jalur 16.2), nodemailer 10.6.1, dan `overrides` di `package.json` yang menjaga postcss minimal 8.5.23 dan sharp minimal 0.35.5, supaya keduanya tidak bisa turun ke versi rentan lewat paket lain. `npm audit` harus bersih sebelum dikirim, lalu Redeploy di hPanel supaya server memasang ulang paketnya dari `package-lock.json`.

Laporan 29 Desember 2026 berisi 33 temuan di next 16.4.6 (8, tambalan di 16.5.2), nodemailer 10.6.1 (15, tambalan terakhir di 11.4.1), dan mysql2 3.24.5 (10, termasuk SQL injection kritis GHSA-jxvc-9hcf-fw42, tambalan terakhir di 3.26.5). Ditambal dengan next 16.5.3, nodemailer 11.4.1, dan mysql2 3.27.0. Daftar Hostinger (data Patchstack) bisa lebih cepat dari `npm audit`, jadi yang dipakai acuan daftar di hPanel. Tiga hal ikut berubah karenanya.
- Nodemailer 11 menolak alamat surel yang dulu dibetulkan sendiri, misalnya dua titik berurutan atau titik di awal. Formulir pesan dan pesanan manual di panel memeriksa bentuk yang sama (`lib/surel-sah.mjs`), jadi tamu diminta membetulkan alamatnya, bukan surel konfirmasinya hilang diam-diam. `npm run uji` memastikan setiap alamat yang lolos memang terkirim nodemailer ke kotak surel yang sama.
- Surel lewat port selain 465 (STARTTLS, misalnya 587) wajib terenkripsi (`requireTLS`), supaya kata sandi kotak surel tidak pernah terkirim terbuka. Server surel uji di mesin sendiri (localhost, 127.0.0.1) dikecualikan (`lib/lokal.mjs`).
- Mulai mysql2 3.26, kunci RSA MySQL 8 (caching_sha2_password) tidak diambil lewat sambungan tanpa TLS. Untuk database di mesin yang sama (soket, 127.0.0.1, localhost) tidak ada yang bisa menyela, jadi kunci itu tetap boleh diambil (`allowPublicKeyRetrieval` di `lib/db.ts` dan `scripts/migrasi.mjs`). MySQL 8 di alamat lain yang meminta kunci itu tanpa TLS ditolak, dan panel menjelaskan artinya. Hostinger memakai MariaDB di 127.0.0.1, yang tidak memakai cara masuk itu.

Pengoptimal gambar Next tetap aktif walau situs memakai `<img>` biasa, dan hanya menyajikan WebP atau gambar aslinya (AVIF tidak dinyalakan).

## Mencoba di komputer sendiri

Butuh Node.js 20.9 atau lebih baru dan MySQL atau MariaDB.

```bash
cd website
npm install
cp .env.example .env      # lalu isi DB_NAME, DB_USER, DB_PASSWORD, ADMIN_PASSWORD
npm run dev               # buka http://localhost:3000
```

Perintah lain yang tersedia sebagai berikut.

| Perintah | Guna |
| --- | --- |
| `npm run build` lalu `npm start` | Menjalankan versi produksi |
| `npm run start:node` | Sama dengan `npm start`, lewat `server.js` |
| `npm run db:migrasi` | Membuat tabel dan isi awal dengan nilai dari `.env` |
| `npm run db:sql` | Menulis ulang `database/skema.sql` dari `lib/skema.mjs` |
| `npm run cek` | Memeriksa tipe TypeScript |

## Cara kerja pemesanan

Setiap jenis bungalow punya jumlah unit. Mambetron punya satu jenis, Bungalow Tepi Pantai (Beachfront Bungalow), dengan tujuh unit yang sama tipe dan ukurannya dan semuanya menghadap pantai. Satu malam penuh bila unit yang terpesan di situs ini, unit yang terisi dari OTA lewat sinkron kalender, dan tanggal tutup sudah sama dengan jumlah unit. Pesanan berstatus apa pun kecuali Dibatalkan ikut menahan bungalow. Saat tamu mengirim pesanan, baris bungalow dikunci di database selama pemeriksaan, jadi dua tamu tidak bisa mendapat unit terakhir di malam yang sama.

Harga dihitung per orang per malam atau per bungalow per malam, sesuai pilihan di panel.

Harga per bungalow dan tamu sendiri (permintaan pemilik, November 2026). Bungalow Tepi Pantai Rp 1.200.000 per bungalow per malam untuk dua orang, dan tamu yang sendirian di bungalow membayar Rp 850.000. Harga satu orang diatur per bungalow di menu Bungalow, isian Harga untuk 1 orang (kosong berarti tamu sendiri membayar penuh), dan hanya berlaku untuk harga per bungalow yang muat dua orang atau lebih. Tamu yang membayar (dewasa dan anak sejak usia gratis) dibagi rata ke bungalow yang dipesan, dan bungalow yang diisi satu orang memakai harga satu orang, jadi tiga orang di dua bungalow Rp 1.200.000 ditambah Rp 850.000 per malam. Anak di bawah usia gratis tidak dihitung. Kenaikan paket harga (Comfort, Flexible) dihitung dari jumlah itu. Halaman dan kartu bungalow menulis Untuk 2 orang, harganya, lalu 1 orang Rp 850.000 per malam. Ringkasan formulir, halaman pesanan, surel, dan panel pesanan menulis baris bungalownya, misalnya 1 bungalow untuk 1 orang, Rp 850.000 per malam. Harga satu orang dibekukan di pesanan (`harga_sendiri`), jadi pesanan lama tidak berubah kalau harganya diganti. Pesanan dari rilis pertama aturan ini menyimpan persen (`persen_sendiri`, 30%) dan tetap dibaca dengan persen itu. Hitungannya `hargaSendiri`, `isiPondok`, dan `hitungHarga` di `lib/harga.ts`, dipakai formulir, kartu pilih tanggal, server, dan ubah pesanan di panel. Situs yang sudah jalan memakai harga ini sekali saat pertama terhubung setelah pembaruan (`hargaBungalow` di `lib/db.ts`, kunci `harga-bungalow-2026-11b`), dan perubahan di panel sesudahnya tidak ditimpa lagi.

Bertiga sekamar atau tambah satu bungalow (permintaan pemilik, November 2026). Setiap bungalow punya kasur king dan kasur single, jadi muat tiga orang, dan orang ketiga membayar Rp 600.000 seperti dua lainnya, Rp 1.800.000 untuk bertiga. Harganya isian Harga orang ketiga dan seterusnya di menu Bungalow (kosong berarti harga bungalow sama berapa pun isinya, `harga_tambah`, dibekukan di pesanan). Harga satu bungalow menurut isinya ada di `hargaIsiPondok`, `lib/harga.ts`. Begitu satu bungalow akan berisi tiga orang, kartu pilih tanggal menawarkan dua pilihan di bawah jumlah tamu, Bertiga sekamar (Rp 1.800.000) atau Tambah satu bungalow (Rp 1.200.000 ditambah Rp 850.000, Rp 2.050.000), masing-masing dengan harga per malamnya. Bungalow tambahan ikut ke formulir pesan (`pondok`), ke lembar bayar DAMPIER (`kamar`), dan ke pesan WhatsApp Hubungi kami. Bila malam yang dipilih tidak punya bungalow untuk tambahan itu, kartu memberi tahu dan pilihan tetap bertiga. Situs yang sudah jalan memakai muat tiga orang dan Rp 600.000 sekali setelah pembaruan, dan kalimat bungalow yang masih menulis untuk dua orang diganti (`tigaOrang` di `lib/db.ts`).

Di layar lebar kartu pilih tanggal dua kolom (permintaan pemilik, November 2026). Kolom kiri berisi kalender, pilihan bungalow, fasilitas, dan transport perahu. Kolom kanan berisi tanggal tiba dan pulang, jumlah tamu tepat di bawahnya dan di atas harga (pemilik, November 2026, "pemesanan jumlah tamu dipindah dibawah cekin cekout tanggal diatas harga"), lalu harga, tombol, dan jam check-in. Kolom kanan tidak menempel saat digulir. Di HP urutannya judul, kalender, tamu, pilihan bungalow, fasilitas, transport perahu, harga, lalu tombol.

Kartu pilih tanggal di beranda dan halaman bungalow menulis harga per malam untuk jumlah tamu yang dipilih (misalnya 1 bungalow untuk 2 orang), dan total harga begitu tanggal tiba dan pulang terpilih, dengan perkiraan mata uang pilihan tamu. Harganya paket harga pertama (Standar), sama dengan yang terpilih di formulir dan lembar bayar DAMPIER. Di beranda harga ini hanya tampil selama situs punya satu jenis bungalow.

Lembar bayar DAMPIER menghitung dari listing Mambetron di DAMPIER, jadi listing itu diatur sama di Listing mitra. Tamu per kamar 3, harganya Rp 600.000 per orang per malam, lalu centang Harga menurut jumlah tamu sekamar dan isi 1 tamu sekamar Rp 850.000. Baris 2 dan 3 tamu sekamar dibiarkan kosong supaya ikut harga biasa, jadi bertiga Rp 1.800.000. Pilihan Tambah satu bungalow sampai di DAMPIER sebagai `kamar=2` dan baru dihitung setelah perubahan lembar bayar di DAMPIER yang menerima jumlah kamar dari website mitra tayang. Tanpa isian 1 tamu sekamar, DAMPIER memakai aturan tamu sendiri di Komisi & tarif (bawaan 20% lebih mahal per orang, Rp 720.000), bukan Rp 850.000.

Tamu membayar penuh setelah memesan, tanpa uang muka. Isian Dibayar di muka dalam persen di Isi situs, bagian Pemesanan dan pembayaran, bawaannya 100. Bila suatu saat ingin memakai uang muka lagi, isi angka lebih kecil, misalnya 30. Formulir, halaman pesanan, dan surel lalu kembali menampilkan uang muka dan sisa yang dibayar saat tiba.

### Paket harga

Di halaman pesan tamu memilih satu paket harga. Bawaannya tiga paket.

| Paket | Harga bungalow | Syarat bawaan |
|---|---|---|
| Standar | harga dasar | tanggal tidak bisa diganti, pembayaran tidak dikembalikan bila batal |
| Comfort | +10% | ganti tanggal paling lambat 7 hari sebelum tiba, pembayaran tidak dikembalikan bila batal |
| Flexible | +20% | ganti tanggal kapan saja sampai hari kedatangan, batal gratis dengan uang kembali penuh sampai 7 hari sebelum tiba |

Nama, syarat (Indonesia dan Inggris), dan persen tiap paket diubah di Isi situs, bagian Pemesanan dan pembayaran, isian Paket harga. Paket bisa ditambah atau dihapus di sana. Persen hanya menambah harga bungalow, harga kegiatan tidak berubah, dan hasilnya dibulatkan ke ribuan rupiah. Paket pertama terpilih lebih dulu. Server menghitung ulang harga dari paket yang tersimpan, dan menolak pesanan bila paket berubah saat tamu sedang mengisi formulir.

Nama, syarat, dan persen paket ikut tersimpan di pesanan (kolom `paket` di tabel `pesanan`, ditambahkan otomatis saat situs pertama terhubung ke database). Pesanan lama tetap memakai syarat saat dipesan walau paketnya diubah kemudian. Paket tampil di ringkasan formulir, halaman pesanan tamu, surel, halaman pesanan di panel, dan halaman ketentuan menginap. Saat pengelola mengubah jadwal pesanan dari panel, harga dihitung ulang dengan persen paket pesanan itu.

Tamu memesan dan membayar di situs ini sendiri, tanpa pindah ke situs lain. Tamu mendapat halaman pesanan dengan tautan rahasia. Dari sana tamu melihat rekening, menyalin nomor, dan mengirim bukti transfer lewat WhatsApp. Rekening diisi di Isi situs, bagian Pemesanan dan pembayaran, lengkap dengan kode SWIFT untuk tamu yang mentransfer dari luar negeri. Kode SWIFT tampil di bawah nama pemilik rekening dengan tombol salinnya sendiri, dan rekening tanpa nomor tidak ditampilkan. Selama belum ada rekening, tamu membaca bahwa nomornya akan dikirim lewat WhatsApp, dan panel menampilkan peringatan. Pengelola menandai lunas atau selesai dari panel. Tombol Uang muka diterima hanya muncul bila uang muka dipakai lagi.

Foto disimpan di database supaya tidak hilang saat deploy ulang. Foto diperkecil di peramban menjadi paling lebar 1800 piksel sebelum diunggah.

Halaman utama punya beberapa tempat foto di menu Foto situs. Foto utama tampil penuh di belakang judul besar di komputer dan tablet, foto utama untuk ponsel menggantikannya di layar di bawah 768 piksel, foto kartu keunggulan mengisi kartu foto di bawah foto utama sesuai urutannya, dan foto tentang kami tampil di samping teks tentang kami bila belum ada video. Selama belum ada foto unggahan, foto utama memakai foto mendatar bungalow di tepi pantai (`public/foto/pondok-tepi-air.jpg`) dan ponsel memakai foto tegak dermaga bungalow (`public/foto/dermaga-pondok.jpg`). Bila foto bawaan ini diganti, beri nama berkas baru. CDN Hostinger dan peramban bisa terus menampilkan foto lama selama namanya sama. Bila hanya foto utama yang diunggah, ponsel ikut memakainya. Foto tentang kami memakai ilustrasi siang di Raja Ampat yang dibuat oleh `scripts/desain/situs.mjs`, dan kartu keunggulan tanpa foto memakai ilustrasi laut `public/merek/kamar-1.svg` sampai `kamar-3.svg`.

Kartu keunggulan adalah kartu foto polos, tanpa judul, teks, atau nomor, dan tidak bisa diklik. Satu foto di Foto situs, bagian Foto kartu keunggulan, menjadi satu kartu, urutannya mengikuti urutan foto. Keterangan foto dipakai sebagai teks pengganti untuk pembaca layar. Kartu menumpang sedikit di bagian bawah foto utama. Di samping kartu tampil nilai ulasan dari Booking.com (bawaannya 8,7 dari 10), lingkaran wajah para tamu yang mengulas, dan tombol Lihat di Booking.com. Tombol itu membuka halaman Mambetron di Booking.com (`https://www.booking.com/hotel/id/mambetron-homestay.html`), tanpa kode pelacak sehingga Booking.com memilih bahasa sesuai peramban pengunjung. Nilai, nama situs ulasan, tautan tombol, dan daftar tamunya diubah di bagian yang sama.

Lingkaran wajah memakai foto asli bila ada foto di Foto situs, bagian Foto wajah tamu. Unggah foto tamu yang sudah memberi izin, paling banyak enam, lalu isi nama tamu di samping fotonya. Nama itu muncul saat lingkaran disentuh. Foto dipotong persegi di bagian atas tengah dan diperkecil menjadi 480 piksel di peramban sebelum diunggah, jadi foto dari dada ke atas paling pas. Selama bagian itu kosong, lingkaran memakai gambar wajah ilustrasi yang dipilih per tamu di Isi situs. Situs tidak memasang foto orang asing atau wajah buatan AI sebagai tamu, karena pengunjung akan mengira orang itu benar-benar pernah menginap dan mengulas.

Bagian Cara ke sini memakai peta rute bergambar dari Bandara Sorong, kapal cepat ke Waisai, sampai perahu ke Pulau Kri, dengan kartu langkah bernomor di sampingnya. Label kecil, judul, teks pembuka, langkah perjalanan beserta keterangan singkatnya (misalnya Sekitar 2 jam), kartu info di bawah peta, dan catatan perjalanan diubah di Isi situs, bagian Halaman utama. Tiga langkah pertama juga bernomor di peta, berurutan di Bandara Sorong, di kapal cepat, dan di Pulau Kri, jadi urutan itu sebaiknya dipertahankan. Di bawah catatan ada tautan Tanya rute lewat WhatsApp, dan tautan Buka di Google Maps bila Tautan Google Maps atau Titik peta di Kontak dan lokasi diisi. Mulai lebar 1280 piksel peta dan kartu langkah berdampingan, di bawahnya kartu langkah berjajar di bawah peta.

Laut dan daratan peta ada di `public/merek/peta-rute.svg`, digambar oleh `scripts/desain/peta-rute.mjs` di akar repo dari garis pantai GSHHG resolusi penuh (Wessel & Smith, LGPL), digeser ke OpenStreetMap dengan cara yang sama seperti peta Raja Ampat di DAMPIER. Cara mengunduh datanya tertulis di kepala skrip. Rute, nomor, dan nama tempat di atasnya digambar oleh `components/PetaRute.tsx`, dengan bingkai dan letak tempat di `lib/peta-rute.mjs`. Keterangan sumber Garis pantai GSHHG selalu tampil di pojok peta.

## Pembayaran online lewat Midtrans

Selain transfer manual, tamu bisa membayar online lewat Midtrans dengan kartu, QRIS, virtual account bank, GoPay, ShopeePay, dan cara lain yang aktif di akun Midtrans. Tombol Bayar online ada di halaman pesanan tamu selama pesanan menunggu pembayaran. Jendela pembayaran Midtrans (Snap) terbuka di atas halaman itu, jadi tamu tidak pindah ke situs lain. Rekening transfer manual tetap tampil di bawahnya.

Kunci dipasang di panel, menu Pembayaran. Server Key dan Client Key disalin dari Dashboard Midtrans, menu Settings, Access Keys, lalu diuji ke Midtrans sebelum disimpan. Mode Sandbox atau Produksi terbaca dari kuncinya sendiri, kunci sandbox diawali `SB-`. Server Key disimpan di baris `midtrans` tabel `pengaturan`, terpisah dari pengaturan situs yang dibaca halaman, dan panel hanya menampilkan empat huruf terakhirnya. Bila `MIDTRANS_SERVER_KEY` dan `MIDTRANS_CLIENT_KEY` diisi di environment variables hPanel, keduanya yang dipakai. Tombol Bayar online bisa disembunyikan dari tamu tanpa melepas kuncinya.

Alamat notifikasi di halaman Pembayaran (`https://domainmu/api/midtrans/notifikasi`) ditempel di Dashboard Midtrans, Settings, Payment, Notification URL, di Sandbox dan di Production masing-masing. Kabar dari Midtrans hanya dipercaya bila tanda tangannya cocok dengan Server Key, lalu statusnya ditanyakan ulang langsung ke Midtrans. Selain itu, situs ikut memeriksa status ke Midtrans setiap kali tamu menutup jendela pembayaran atau membuka lagi halaman pesanannya, jadi pesanan tetap berubah walau kabar terlambat. Kabar terakhir dan artinya tampil di halaman Pembayaran.

Setiap pembayaran online membuat order Midtrans bernomor kode pesanan dan nomor urut, misalnya `MB49PG9F-1`. Selama order itu masih bisa dibayar, membuka jendela pembayaran lagi memakai order yang sama, jadi nomor virtual account tamu tidak berubah. Order baru dibuat bila yang lama kedaluwarsa, ditolak, atau dibatalkan. Batas bayar tiap order 24 jam. Setelah uang masuk, pesanan menjadi Lunas, uang muka yang terbayar menjadi Dikonfirmasi, dan tamu serta pemilik mendapat surel bila SMTP diisi. Uang yang masuk untuk pesanan yang sudah dibatalkan tetap dicatat, status pesanannya tidak berubah, dan surel ke pemilik meminta dana dikembalikan. Riwayat order tiap pesanan tersimpan di kolom `bayar_online` tabel `pesanan` dan tampil di rincian pesanan panel.

Pengembalian dana (refund) belum lewat situs. Lakukan dari Dashboard Midtrans, lalu ubah status pesanan di panel.

## Bungalow bawaan

Database baru langsung berisi Bungalow Tepi Pantai dengan tujuh unit. Harga bawaannya Rp 1.200.000 per bungalow per malam untuk dua orang, dan Rp 850.000 untuk tamu sendiri. Ganti di menu Bungalow kalau harganya berubah, begitu juga foto dan teksnya.

Database yang masih berisi tiga bungalow contoh dari versi lama (Pondok Laguna, Pondok Senja, Pondok Keluarga) dipindah sekali secara otomatis saat situs pertama terhubung. Pondok Laguna menjadi Bungalow Tepi Pantai lengkap dengan foto dan pesanannya, dua contoh lainnya dihapus. Pemindahan ini dilewati bila contoh itu sudah diganti namanya, ditambah bungalow lain, atau Pondok Senja dan Pondok Keluarga sudah punya pesanan atau foto. Dalam keadaan itu ubah bungalownya sendiri di menu Bungalow.

Teks bungalow dan bagian tentang kami di halaman utama mengikuti deskripsi Mambetron di DAMPIER (tujuh bungalow di sisi barat Pulau Kri dekat dermaga Yenkoranu, makan dari dapur keluarga, listrik genset sore dan malam, internet terbatas, jemputan perahu dari Waisai). Teks yang masih sama dengan teks bawaan versi sebelumnya diganti sekali secara otomatis, teks yang sudah diubah di panel tidak disentuh. Di deskripsi bungalow, baris yang diawali `## ` menjadi subjudul dan kata yang diapit `**` dicetak tebal.

Sebutan pondok dan hut di situs, panel, dan surel diganti bungalow, mengikuti DAMPIER. Nama bungalow bawaan yang belum diubah (Pondok Tepi Pantai, Beachfront Hut) ikut berganti sekali secara otomatis, alamat halamannya tidak berubah supaya tautan lama tetap bekerja. Teks pengaturan bawaan yang masih memakai kata lama juga berganti, teks yang ditulis sendiri di panel tidak disentuh.

Selama hanya ada satu bungalow, menu Akomodasi langsung membuka halaman bungalow itu, dan alamat `/kamar` dialihkan ke sana. Daftar bungalow kembali tampil begitu bungalow kedua ditambahkan. Halaman bungalow memuat deskripsi lengkap, kartu fasilitas dan jam check-in yang ikut turun saat digulir, lalu kartu Pilih tanggal menginap dengan kalender, jumlah tamu, dan tombol Pesan bungalow ini yang membawa tanggal dan tamunya ke formulir pesan.

Teks yang disimpan dari panel ditulis dengan pindah baris Windows (CRLF), jadi deskripsi dan fasilitas bawaan lama sempat tidak dikenali dan tidak ikut diganti. Pindah baris kini diseragamkan saat disimpan, dan teks bawaan lama yang tersimpan dengan CRLF diganti sekali secara otomatis setelah Redeploy (tanda `kamar-teks-3` di tabel `pengaturan`). Teks yang sudah diubah sendiri tetap tidak disentuh.

## Sinkron iCal langsung tanpa DAMPIER

Untuk homestay yang tidak memakai DAMPIER, menu Channel manager di panel, bagian Tanpa DAMPIER, menghubungkan kalender setiap unit dengan Booking.com, Airbnb, Agoda, Google Calendar, atau agen perjalanan lewat tautan iCal. Begitu DAMPIER tersambung (bagian berikut), bagian ini tidak dipakai lagi. Kalender iCal hanya tahu terisi atau kosong, jadi setiap sambungan dipasang untuk satu unit. Unit yang dijual di dua situs mendapat dua sambungan.

Setiap sambungan menukar dua tautan. Tautan dari panel (berakhiran `.ics`) ditempel di menu sinkron kalender situs itu, supaya situs itu menutup malam yang sudah terisi di sini. Tautan ekspor iCal dari situs itu ditempel di kolom tautan kalender di panel, supaya malam yang terjual di sana tertutup di sini. Untuk agen perjalanan cukup tautan dari panel saja, agen bisa membukanya di Google Calendar.

Pemesanan di situs ini tidak membawa nomor unit. Situs membaginya ke unit yang kosong, menghindari malam yang sudah terisi dari OTA, lalu menutup unit itu di tautan ekspornya. Tautan setiap sambungan tidak memuat malam yang datang dari sambungan itu sendiri, jadi blokir tidak memantul bolak-balik. Tautan ekspor hanya berisi malam yang terisi, tanpa nama tamu, harga, atau kontak.

Kalender situs lain dibaca setiap 15 menit selama aplikasi menyala, setiap kali halaman pesan atau kalender dibuka bila bacaan terakhir sudah lewat 15 menit, dan sekali lagi sebelum pesanan baru disimpan. Tombol Sinkronkan sekarang membaca semuanya saat itu juga. Situs pemesanan membaca tautan kita sesuai jadwal mereka sendiri, biasanya 30 menit sampai beberapa jam, jadi masih ada jeda kecil. Bila malam yang sama terjual di dua tempat melebihi tujuh unit, halaman Channel manager dan kotak Perlu perhatian di Ringkasan menandainya supaya tamunya bisa dihubungi.

Tautan yang gagal dibaca (situs tidak menjawab, tautan sudah diganti, atau isinya bukan kalender) diberi pesan di sambungannya, dan malam dari bacaan terakhir yang berhasil tetap ditutup. Bila tautan dari panel tersebar ke orang yang salah, pakai Buat tautan baru lalu tempel tautan baru di situs itu.

Hal yang perlu diketahui tentang tiap situs, sesuai keadaan Oktober 2026.

- Booking.com hanya menyinkronkan tipe kamar yang berisi satu unit. Bila tujuh bungalow dijual sebagai satu tipe berisi tujuh, iklannya perlu dipecah menjadi tujuh tipe satu unit, atau pakai channel manager. Tanyakan ke Booking.com dulu.
- Airbnb menyinkronkan per iklan, satu iklan untuk satu unit.
- Agoda Homes punya impor dan ekspor iCal. Untuk Agoda YCS tanyakan ke Agoda.
- Traveloka dan Tiket.com tidak memakai iCal. Tanggalnya ditutup manual di sana atau lewat channel manager.

Tabelnya `kalender_sambungan` (tautan per unit) dan `kalender_luar` (malam yang terbaca dari situs lain). Pembaca iCal ada di `lib/ical.mjs` dengan uji `npm run uji`, aturan sinkron di `lib/sinkron.ts`, tautan ekspor di `app/ical/[berkas]/route.ts`.

## Channel manager DAMPIER

Kalender mitra Mambetron di DAMPIER memuat ketujuh kamar dengan pesanan Booking.com, tamu yang memesan di DAMPIER, dan pesanan yang dicatat sendiri di sana. DAMPIER menjadi channel manager. Booking.com, Airbnb, Agoda, Traveloka, tiket.com, atau channel manager lain disambungkan per kamar di kalender mitra DAMPIER (Sambungkan OTA), dan situs ini tersambung ke kalender yang sama lewat API, sekali untuk semua kamar, seperti satu OTA lagi. Tamu tetap memesan di situs ini, tidak dibawa ke halaman thedampier.com. Pembayarannya lewat lembar bayar DAMPIER yang terbuka di situs ini (bagian berikut), atau lewat formulir dan Midtrans situs ini selama lembar itu dimatikan.

Cara menyambung. Buka kalender mitra Mambetron di DAMPIER, ketuk Sambungkan website di kartu Sambungkan OTA, lalu salin alamat API di kotak Untuk programmer website (diawali `https://thedampier.com/api/kamar/`). Tempel di panel situs ini, menu Channel manager, kartu Kalender mitra DAMPIER, lalu ketuk Sambungkan. Situs membaca DAMPIER sekali sebelum menyimpan alamatnya, jadi alamat yang salah langsung ditolak. Tautan iCal per kamar dari kotak yang sama juga diterima dan diubah menjadi alamat API. Begitu juga tautan kamar DAMPIER (`/api/kamar/<kunci>/<nomor>.ics`) yang ditempel di formulir sambungan iCal per unit, atau yang sudah tersimpan di sana sebelum versi ini (misalnya The Dampier di unit 1). Kuncinya membuka semua kamar, jadi situs langsung tersambung ke DAMPIER untuk ketujuh kamar dan malam yang penuh di DAMPIER tampil penuh di kalender tamu dan kalender panel. Tautan itu tetap tersimpan tapi tidak dibaca lagi, dan ekspornya kosong supaya DAMPIER tidak menerima pesanan dua kali. Putuskan ikut menghapusnya. Tautan ekspor satu kamar dari kartu Sambungkan OTA DAMPIER (`/api/kalender-mitra/ics/…`) tidak memuat kunci itu, jadi kartu DAMPIER memberi tahu supaya alamat API ditempel.

Yang dikirim ke DAMPIER. Semua pesanan bungalow itu yang belum batal dan belum lewat, dengan kode pesanan sebagai pengenal, tanggal tiba dan pulang, jumlah bungalow, jumlah tamu, nama, negara, total, status bayar, dan rencana tiba. Nomor WhatsApp dan surel tamu tidak dikirim. Tanggal tutup dikirim sebagai Tanggal tutup untuk semua kamar. Daftarnya dikirim utuh setiap kali berubah (pesanan baru, dibayar, diubah, dibatalkan, dihapus, tanggal tutup ditambah atau dihapus), sekali lagi setiap 6 jam, dan sekali lagi bila jumlah pesanan website di DAMPIER berbeda dengan yang dikirim. Di DAMPIER pesanan ini tampil sebagai Website sendiri dan ikut menutup kamarnya untuk Booking.com dan tamu DAMPIER. Pesanan situs ini yang dulu dicatat manual di kalender DAMPIER perlu dihapus di sana supaya tidak tercatat dua kali.

Yang dibaca dari DAMPIER. Jumlah kamar yang terisi setiap malam untuk 400 hari ke depan, dikurangi pesanan situs ini sendiri, disimpan di tabel `kalender_dampier`. Jumlah itu menutup bungalow di situs ini seperti malam dari OTA, dan tampil di kalender panel sebagai DAMPIER dengan jumlah kamarnya. Malam yang semua bungalownya terisi diberi latar merah muda dan label Penuh merah di kalender panel, dan tertulis Penuh di kalender tamu. DAMPIER dibaca setiap 15 menit selama aplikasi menyala, paling sering tiap 5 menit saat halaman pesan atau panel dibuka, sebelum pesanan baru disimpan, dan saat Sinkronkan sekarang diketuk. Bila DAMPIER tidak bisa dihubungi atau kuncinya sudah diganti, kartunya memberi tahu dan malam dari bacaan terakhir tetap ditutup.

Bila DAMPIER melaporkan pesanan situs ini bertemu pesanan lain di malam yang sama, kodenya tampil merah di kartu Kalender mitra DAMPIER. Pindahkan pesanan lain ke kamar yang kosong di kalender DAMPIER, atau hubungi tamunya.

Selama DAMPIER tersambung, sambungan iCal situs ini sendiri tidak dipakai, tanpa perlu dibereskan dulu. Malam yang pernah terbaca lewat iCal dihapus saat menyambung, tautannya tidak dibaca lagi, dan tautan ekspor untuk OTA yang juga dibaca (dua arah) menjadi kosong, jadi setiap OTA hanya mendengar dari DAMPIER dan tidak ada pesanan yang terhitung dua kali. Tautan untuk agen perjalanan tetap bekerja dan membawa malam dari DAMPIER. Bila masih ada sambungan lama, kartu DAMPIER menyebut jumlahnya dengan tombol Hapus sambungan lama. Halaman Channel manager tidak lagi menampilkan pengaturan iCal per unit.

Alamat API memuat kunci kalender Mambetron, jadi disimpan sendiri di baris `dampier` tabel `pengaturan`, tidak di repo atau environment, hanya dipakai server situs, dan panel hanya menampilkan ujungnya. Bila kunci diganti di DAMPIER, tempel alamat baru lewat Ganti alamat. Putuskan menghapus alamat dan malam dari DAMPIER di situs ini, pesanan yang sudah terkirim tetap ada di DAMPIER sampai dihapus di sana, dan sambungan iCal situs ini yang masih ada dibaca lagi saat itu juga. `SINKRON_IZINKAN_LOKAL=1` hanya untuk mencoba di komputer sendiri dengan DAMPIER tiruan, jangan diisi di hPanel.

## Lembar bayar DAMPIER di situs ini

Permintaan pemilik, November 2026, dengan persetujuan pemilik Mambetron. Begitu tamu memilih tanggal dan jumlah tamu di kartu Pilih tanggal menginap (halaman utama atau halaman bungalow), lembar Pembayaran DAMPIER langsung terbuka di atas halaman situs ini. Tamu tidak dibawa ke halaman listing di thedampier.com. DAMPIER menerima pesanan dan pembayarannya lewat akun Midtrans DAMPIER, jadi pembayaran dikelola DAMPIER. Lembarnya menulis tanggal dan jumlah tamu yang dipilih, dan kalimat Pemesanan online Mambetron Homestay dikelola oleh DAMPIER.

Halaman bayar Midtrans dan PayPal tidak boleh tampil di dalam situs lain, jadi tombol bayar membuka halaman Midtrans di jendela yang sama. Setelah membayar, Midtrans mengantar tamu kembali ke situs ini, dan status pesanannya (kode DMP, pembayaran diterima, konfirmasi pemilik) terbuka di lembar yang sama. Tautan pesanan itu ditaruh setelah tanda # di alamat, jadi tidak tercatat di server situs ini, dan langsung dihapus dari bilah alamat. Lembar pesanan punya tautan Buka halaman pesanan untuk menyimpannya.

Cara kerjanya. Setiap kali situs membaca DAMPIER, situs mengirim alamatnya sendiri, yaitu `SITE_URL`, atau alamat yang dipakai membuka panel, atau alamat pertama yang dipakai pengunjung. DAMPIER hanya mengizinkan lembarnya tampil di alamat itu, dengan atau tanpa www, dan menjawab dengan jalur lembar bayar listing Mambetron. Lembar baru dipakai setelah DAMPIER menjawab begitu, jadi selama DAMPIER belum diperbarui, situs tetap memakai formulir pesannya sendiri. Situs yang dibuka lewat alamat lain (domain sementara hosting, misalnya) juga tetap memakai formulir sendiri. Kartu halaman utama ikut membuka lembar karena situs hanya punya satu jenis bungalow. Tautan ke /pesan diantar ke halaman bungalow dan membuka lembar yang sama, dengan tanggalnya kalau tautannya membawa tanggal.

Di panel, menu Channel manager, kartu Kalender mitra DAMPIER, bagian Lembar bayar DAMPIER di situs ini menulis keadaannya dengan tombol Matikan dan Nyalakan. Selama mati, tamu memesan lewat formulir situs ini dan membayar lewat Midtrans situs ini seperti sebelumnya. Pesanan dari lembar DAMPIER tidak masuk Pesanan di panel ini. Pesanan itu ada di Meja permintaan DAMPIER dan kalender mitra Mambetron, dan malamnya ikut tertutup di situs ini lewat kalender DAMPIER.

Isi `SITE_URL` di hPanel dengan alamat situs, `https://mambetronhomestay.com`, supaya alamat yang dikirim ke DAMPIER pasti benar.

Lembar bayar memakai harga situs ini, bukan harga listing di thedampier.com (permintaan pemilik, November 2026, saat longboat yang dicentang tidak ikut di lembar bayar, keterangan perahu belum termasuk tetap tampil, "dan untuk harga juga masih ngikut yang the dampier"). Setiap sinkron, situs mengirim daftar harganya bersama pesanannya (`lib/harga-dampier.ts`). Isinya harga per orang untuk 1, 2, dan 3 tamu sebungalow dari harga bungalow, harga sendiri, dan harga orang ketiga, ditambah persen paket harga pertama seperti di kartu, serta setiap kegiatan per perahu yang aktif (Longboat Waisai, Speedboat Waisai) dengan muat per perahu, harganya sekali jalan dan bisa pulang pergi. DAMPIER menyimpannya dan memakainya hanya untuk lembar yang terbuka di situs ini, jadi perahu yang dicentang di kartu ikut tercentang dengan nama yang sama, keterangan perahu belum termasuk hilang, dan total di lembar sama dengan total di kartu. Daftar harga ikut sidik kiriman, dan menyimpan bungalow, kegiatan, atau Paket harga langsung memicu sinkron, jadi harga baru sampai ke DAMPIER beberapa detik kemudian. Kartu Kalender mitra DAMPIER di panel menulis apakah DAMPIER sudah memakai harga situs ini. DAMPIER versi lama mengabaikan daftar harga dan lembarnya tetap memakai harga listing di DAMPIER, jadi pembaruan DAMPIER harus tayang juga.

## Video tentang kami

Foto di samping teks tentang kami bisa diganti video. Isi tautannya di Isi situs, bagian halaman utama, isian Video tentang kami, paling banyak tiga. Tautan yang dikenali adalah YouTube (video biasa dan Shorts), Instagram (post dan Reels), dan TikTok, termasuk tautan pendek `vm.tiktok.com`. Di atas isian itu panel menulis platform tiap tautan, atau memberi tahu bila tautannya belum dikenali. Bawaannya satu video TikTok dari DAMPIER media yang dikirim pemilik. Video itu dipasang sekali pada situs yang belum punya tautan video, dan bila semua video dihapus di panel, bagian ini kembali memakai foto.

Tautan Facebook, TikTok, dan YouTube di bagian Kontak dan lokasi hanya untuk ikon di kaki halaman. Bila tautan Facebook atau YouTube bukan alamat platform itu, atau tautan TikTok berisi satu video dan bukan akun, panel memberi peringatan merah di bagian itu beserta tautan ke isian Video tentang kami.

Di layar lebar video pertama tampil paling tinggi di tengah, video kedua di kiri dan ketiga di kanan lebih pendek. Video yang disentuh kursor membesar, dan saat kursor pergi video tengah kembali paling tinggi. Di HP dan tablet video berjajar dan bisa digeser, video di tengah layar besar dan tetangganya lebih kecil di kiri dan kanan. Ketukan pada video samping membawanya ke tengah, titik di bawahnya juga bisa diketuk.

Video YouTube dan TikTok berjalan sendiri tanpa suara dan berulang begitu bagian ini terlihat di layar, lalu dijeda saat bagian ini digulir lewat. Di HP hanya video di tengah yang berjalan. Pemutarnya baru dimuat saat bagian ini pertama kali terlihat, sampul tetap tampil sampai pemutar siap, lalu video muncul perlahan di atasnya. Videonya berulang tanpa pemutar (permintaan pemilik, November 2026). Semua tombol pemutar dimatikan lewat alamat sematannya, bingkainya diperbesar 140% di dalam kartu supaya bilah akun, jumlah suka, dan kepala Shorts dari platformnya terpotong di luar kartu, dan bingkai itu tidak menerima ketukan, arahan tetikus, atau fokus, jadi pemutarnya tidak pernah muncul dan suaranya tetap mati. Logo atau putaran memuat dari platform bisa sesekali tampak saat video kembali ke awal, karena perulangannya dikerjakan pemutar YouTube atau TikTok sendiri. Instagram tidak punya pemutar yang bisa berjalan sendiri, jadi video Instagram tetap tampil sebagai sampul dengan tombol putar. Pengunjung yang meminta gerakan dikurangi atau mode hemat data di peramban juga melihat sampul dengan tombol putar. Sampul YouTube diambil dari YouTube, sampul TikTok dari layanan oEmbed TikTok (disimpan enam jam), dan Instagram tidak memberi sampul tanpa kunci API, jadi video Instagram memakai foto tentang kami dari Foto situs sebagai sampul. Bingkai video tegak, jadi Shorts, Reels, dan TikTok paling pas. Video YouTube mendatar tetap bisa diputar, dengan bidang hitam di atas dan bawah. Tanpa tautan video, bagian ini memakai foto seperti sebelumnya.

## Tanggal yang dibawa dan foto besar

Kotak Rencanakan liburanmu di halaman utama, di bawah teks dan foto tentang kami, langsung berisi kalender Mambetron yang sama dengan halaman pesan, tanpa pemilih tanggal bawaan peramban. Di layar lebar kalender menampilkan dua bulan, di HP satu bulan. Malam yang penuh tercoret merah dan tidak bisa dipilih, jadi tamu langsung melihat tanggal yang kosong. Tanggal tiba dan pulang wajib diisi. Di layar lebar, kolom di samping kalender menulis tanggal tiba, tanggal pulang, dan jumlah malamnya.

Kartu itu punya dua tombol (permintaan pemilik, November 2026). Bayar sekarang langsung ke pembayaran, yaitu lembar Pembayaran DAMPIER selama lembar bayar DAMPIER menyala, atau formulir pesan situs ini selama mati. Hubungi kami (dulu Cek ketersediaan, diganti atas permintaan pemilik, November 2026, "tombol cek availibilty ganti dengan hubungi kami saja") membuka WhatsApp di jendela baru ke nomor WhatsApp di Isi situs. Setelah tanggal dipilih, pesannya berisi bungalow, jumlah tamu, tanggal tiba, tanggal pulang, dan jumlah malamnya. Kalimatnya diatur di Isi situs, bagian Kontak dan lokasi, isian Pesan WhatsApp tombol Hubungi kami, dalam bahasa Indonesia dan Inggris, dengan `{bungalow}`, `{tamu}`, `{tiba}`, `{pulang}`, dan `{malam}` yang diganti pilihan tamu. Sebelum tanggal dipilih, tombol itu tetap bisa diketuk dan membuka WhatsApp dengan sapaan biasa (`pesanWaUmum`). Bayar sekarang tetap meminta tanggal dipilih dulu.

Sisa bungalow (permintaan pemilik, November 2026, "coba tambahkan ketersediaan pada hari yang dipilih sisa kamar berapa"). Begitu tanggal tiba diketuk, kartu itu menulis berapa bungalow yang masih kosong, misalnya 5 dari 7 bungalow, di bawah tanggal dan di atas jumlah tamu, juga di HP. Selama tanggal pulang belum dipilih angkanya untuk malam tiba, setelah itu angka terkecil dari semua malam yang dipilih. Angkanya dari kalender yang sama dengan tanggal penuh (pesanan, tanggal tutup, dan sinkron OTA), di beranda semua tipe bungalow dijumlah, di halaman bungalow hanya tipe itu. Bila tinggal dua atau kurang, angkanya merah. Di tablet keduanya berdampingan, di HP dan di kolom sempit layar lebar bertumpuk.

Harga anak (permintaan pemilik, November 2026). Anak di bawah 5 tahun menginap gratis dan tidur bersama orang tuanya, dan anak sejak 5 tahun membayar penuh seperti dewasa. Usianya diatur di Isi situs, bagian Pemesanan dan pembayaran, isian Anak gratis di bawah usia, dan berapa anak gratis yang boleh ikut di satu bungalow di isian Anak gratis per bungalow (bawaan 1). Kartu pilih tanggal dan formulir pesan punya dua baris, Tamu (dewasa dan anak 5 tahun ke atas) dan Anak di bawah 5 tahun (gratis), dan pesan WhatsApp Hubungi kami ikut menyebut anaknya. Halaman bungalow menulis aturannya di bawah harga. Kolom Harga anak di editor bungalow tidak dipakai lagi. Untuk harga per bungalow, anak sejak 5 tahun dihitung sebagai tamu yang mengisi bungalow. Di lembar bayar DAMPIER anak gratis dikirim sebagai bayi, dan kepala lembar itu menulis rinciannya, misalnya 2 dewasa, 1 bayi, sebelum tamu membayar. Supaya DAMPIER menghitung sama, listing Mambetron di DAMPIER diatur di Listing mitra, bagian Anak dan bayi, dengan bayi di bawah 5 tahun 0% dan anak 100%.

Di halaman pesan, tanggal yang sudah dipilih tampil sebagai tulisan, tanggal tiba dan pulang dengan jumlah malam, ditambah tombol Ganti tanggal. Kalender besar baru muncul setelah tombol itu ditekan, dibuka di bulan tanggal yang lama. Setelah tanggal pulang baru diketuk, kalender kembali menjadi tulisan. Bila belum ada tanggal, atau tanggal dari halaman utama ternyata sudah penuh, kalender langsung tampil.

Jumlah tamu diubah dengan tombol − dan +, paling banyak sebanyak kapasitas semua bungalow (7 bungalow kali 2 orang, jadi 14). Kalender menghitung berapa bungalow yang dibutuhkan, misalnya 5 tamu butuh 3 bungalow, dan malam yang sisa bungalownya kurang ikut tercoret. Bila jumlah tamu dinaikkan sampai tanggal yang sudah dipilih tidak cukup lagi, kotak memberi tahu dan meminta tanggal lain. Halaman pesan lalu terbuka dengan tanggal, jumlah tamu, dan jumlah bungalow itu.

Tanggal yang dipilih di halaman utama, di kalender halaman bungalow, atau di formulir pesan disimpan di peramban pengunjung itu saja (selama 14 hari), jadi halaman berikutnya sudah membuka tanggal yang sama tanpa perlu memilih ulang. Bila malam yang dipilih ternyata sudah penuh, formulir pesan memberi tahu dan meminta tanggal lain.

Galeri foto di halaman utama menjadi bagian dari Tentang, tepat di bawah teks dan videonya dan di atas kartu pilih tanggal, tanpa judul sendiri (permintaan pemilik, November 2026). Lima foto dalam kisi, satu besar dan sisanya kecil tanpa sel kosong berapa pun jumlahnya, dan foto kelima membuka semuanya. HP memakai kisi yang sama dengan ukuran lebih kecil, dua banding satu, dengan jarak dan sudut lebih rapat dan +N di foto kelima, bukan deretan yang digeser (permintaan pemilik, November 2026, "buat tampilan galeri di handhone sama dengan tampilan di desktop walaupun lebih kecil yang penting ketika di pencet bisa membuka galeri dalam ukuran normal"). Setiap foto yang diketuk membuka penampil layar penuh di foto itu. Fotonya diunggah di menu Foto, bagian galeri, dan selama kosong foto bungalow yang tampil. Isian Nama galeri foto di Isi situs tidak tampil, hanya dibacakan pembaca layar.

Foto bungalow dan foto galeri di halaman utama bisa diketuk untuk dibuka layar penuh. Tombol Ukuran asli menampilkan foto dengan ukuran sebenarnya untuk digeser, panah atau usapan pindah ke foto lain, Esc atau ketukan di samping foto menutupnya. Kartu foto di bawah foto utama tetap tidak bisa diklik.

## Bahasa dan mata uang

Tombol berikon bola dunia di kepala halaman membuka pilihan bahasa, Indonesia atau Inggris. Pilihan disimpan di kuki peramban pengunjung. Kaki halaman tidak punya tombol bahasa lagi.

Bahasa Inggris bawaan untuk semua pengunjung pertama, apa pun bahasa perambannya, dan alamat situs tidak pernah memuat kode bahasa, jadi tidak ada /en (permintaan pemilik, November 2026, "untuk bahasa default bahasa inggris yaa tanpa tambahan en dibelakang url karena itu yang default", `lib/bahasa.ts`). Tamu yang memilih Indonesia mendapatnya di semua halaman sesudahnya dari kuki. Lembar bayar DAMPIER juga dibuka di alamat polosnya untuk bahasa Inggris (`thedampier.com/bayar-mitra/...`), sama dengan thedampier.com yang tidak memakai /en.

Kegiatan dan antar jemput (permintaan pemilik, November 2026). Longboat Waisai Rp 1.250.000 per perahu untuk paling banyak 5 orang (mesin 15 PK), Speedboat Waisai Rp 1.750.000 per perahu untuk paling banyak 6 orang (mesin 2 × 40 PK), snorkeling mulai Rp 400.000 per orang, dan melihat cenderawasih Rp 2.500.000 per rombongan untuk paling banyak 4 orang. Kegiatan bisa dihitung per perahu sekali jalan atau per rombongan (menu Kegiatan, Dihitung, isian Muat berapa orang per perahu atau rombongan). Harga per perahu adalah harga sekali jalan (pemilik, November 2026, "harga longboat dan speedboat sekali jalan"). Tamu memilih Pulang pergi, bawaannya, atau Sekali jalan di kartu pilih tanggal dan di formulir pesan, dan pulang pergi menghitung perahunya dua kali. Pesanan menyimpan arahnya di rinciannya (`pp` dan `perahu`), dan halaman pesanan serta email menulis nama perahu dengan pulang pergi. Di pesanan manual panel arahnya dipilih di Perjalanan perahu. Ubah tanggal pesanan mempertahankan arah perahunya. Per rombongan dihitung seperti perahu tanpa arah, jadi 5 sampai 8 orang membayar melihat cenderawasih dua kali (pemilik, November 2026, "bir watching per rombongan maksimal 4 orang"), dan situs yang sudah jalan mendapat pengaturan itu sekali setelah pembaruan (`burungRombongan` di `lib/db.ts`). Tamu yang membayar yang dihitung, anak di bawah usia gratis dipangku seperti di DAMPIER, jadi 7 orang memakai 2 speedboat. Centang Harga mulai menulis Mulai di depan harga di kartu dan formulir. Kartu kegiatan di halaman utama hanya pemberitahuan, tanpa tautan dan tanpa panah.

Transport perahu dipilih bersama pesanan bungalow (permintaan pemilik, November 2026). Kartu pilih tanggal menulis Transport perahu dari Waisai di bawah kalender dan fasilitas, dengan pilihan Tidak perlu dan setiap kegiatan yang dihitung per perahu (Longboat Waisai, Speedboat Waisai), lengkap dengan jumlah perahu untuk rombongan itu dan harganya. Perahu yang dipilih masuk ke total di kartu, tercentang di formulir pesan (`layanan`, dan `arah=sekali` kalau sekali jalan), dan dikirim ke lembar bayar DAMPIER dengan namanya (`tambahan`, dan `arah=sekali` kalau sekali jalan). DAMPIER mencentang tambahan listing Mambetron yang namanya sama, jadi di Listing mitra listing Mambetron perlu dua tambahan Lainnya, Longboat Waisai Rp 1.250.000 dan Speedboat Waisai Rp 1.750.000, dengan dasar hitung Per perahu, muat per perahu 5 dan 6, dan centang Harga sekali jalan, tamu bisa memilih pulang pergi. Melihat cenderawasih di DAMPIER memakai dasar hitung Per rombongan dengan paling banyak 4 orang. Dasar hitung per perahu dan nama tambahan dari website mitra baru ada di DAMPIER setelah perubahan lembar bayar website mitra tayang. Situs yang sudah jalan mendapat harga ini sekali setelah pembaruan, hanya di kegiatan yang namanya masih bawaan (`layananBaru` di `lib/db.ts`).

Harga selalu diisi, ditampilkan, dan dibayar dalam rupiah. Di bawah harga bungalow, harga kegiatan, total di formulir pesan, serta total yang dibayar di halaman pesanan ada satu baris kecil berisi perkiraannya dalam satu mata uang saja, misalnya ≈ $1,429.

Mata uang itu dipilih lewat tombol berikon uang kertas di samping tombol bahasa. Pilihannya dolar Amerika, euro, yen, yuan, atau rupiah saja. Bila rupiah yang dipilih, baris perkiraan tidak tampil. Pilihan pengunjung disimpan di kuki perangkatnya selama setahun. Pengunjung yang belum memilih melihat mata uang bawaan dari Isi situs, bagian Mata uang (bawaannya dolar Amerika). Di HP tombol itu hanya menampilkan kodenya, misalnya USD, supaya muat di samping logo.

Kurs diambil dari kurs acuan Bank Sentral Eropa lewat Frankfurter (`api.frankfurter.app`, tanpa kunci API) dan disimpan 12 jam. Bila server tidak bisa mengambilnya, situs memakai kurs yang diisi di Isi situs, bagian Mata uang, lalu mencoba lagi setelah 30 menit. Kurs otomatis bisa dimatikan di bagian yang sama. Alamat sumber kurs bisa diganti lewat environment variable `KURS_URL` bila perlu.

## Kaki halaman

Kaki halaman punya tiga kolom. Kolom kiri berisi logo dan teks singkat, kolom tengah tautan pemesanan, dan kolom kanan Hubungi kami dengan nomor WhatsApp, surel, dan ikon Instagram, Facebook, TikTok, serta YouTube. Semuanya diisi di Isi situs, bagian Kontak dan lokasi. Ikon yang kolomnya dikosongkan tidak tampil.

Nomor WhatsApp dan surel punya isian bawaan, jadi tampil walau kolomnya di panel masih kosong. Facebook, TikTok, dan YouTube untuk sementara membuka halaman depan masing-masing sampai tautan akun asli diisi.

Di pita paling bawah ada hak cipta, tulisan Dikelola oleh thedampier.com (Managed by di bahasa Inggris) yang membuka situs DAMPIER di tab baru, dan tombol Masuk operator yang membuka `/admin`. Atas persetujuan pemilik Mambetron, tulisan yang sama juga tampil di bawah kartu pilih tanggal (beranda dan halaman bungalow), di bawah tombol Kirim pesanan, di bagian bayar halaman pesanan, dan di kaki surel. Tulisan dan alamat situs pengelola diubah di Isi situs, bagian Identitas, dan barisnya hilang di semua tempat itu bila Situs pengelola dikosongkan. Operator yang belum masuk diarahkan ke halaman masuk.

## Masuk panel, surel pemberitahuan, dan ganti kata sandi

Panel dibuka dengan surel dan kata sandi. Surel yang boleh masuk hanya `EMAIL_ADMIN` milik pemilik dan `EMAIL_DEVELOPER` milik pengembang, keduanya diisi di hPanel, tidak bisa ditambah dari panel. Semua akun mula-mula memakai `ADMIN_PASSWORD`, lalu masing-masing bisa membuat kata sandi sendiri lewat kode surel. Akun yang sedang masuk tertulis di menu akun di pojok kanan atas panel.

Bila `SMTP_HOST`, `SMTP_USER`, dan `SMTP_PASSWORD` terisi, setiap pesanan baru dikirimkan ke `EMAIL_ADMIN`, dan tamu yang mengisi surel mendapat salinan pesanannya. Surel dikirim setelah halaman pesanan tampil, jadi tamu tidak ikut menunggu, dan pesanan tetap tersimpan walau surel gagal.

Semua surel (pesanan baru, pembayaran masuk, kode dan pemberitahuan kata sandi) berupa HTML dengan logo putih di kepala biru laut, kotak kode pesanan, rincian menginap dan harga, cara membayar dengan rekening dan SWIFT, tombol ke halaman pesanan, dan kaki berisi kontak dari Isi situs. Tata letaknya di `lib/surel-html.ts`, dibangun dari tabel dengan gaya di tiap elemen supaya tetap rapi di Gmail, Outlook, dan Apple Mail, dan setiap surel juga membawa versi teks biasa. Logo surel adalah `public/merek/logo-surel.png` yang dimuat dari alamat situs, jadi aplikasi surel yang memblokir gambar menampilkan nama homestay sebagai gantinya.

Kata sandi diganti di `/admin/sandi`, lewat menu Ganti kata sandi di panel atau tautan Lupa kata sandi di halaman masuk. Tulis surel akun, lalu kode 6 angka dikirim ke surel itu bila terdaftar. Jawabannya sama walau surel tidak terdaftar, supaya daftar akun tidak bisa ditebak. Kode berlaku 10 menit, gugur setelah 5 kali salah, dan tiap akun paling banyak meminta tiga kode sejam dengan jeda satu menit.

Kata sandi baru disimpan sebagai hash scrypt di tabel `admin_akun` dan menggantikan `ADMIN_PASSWORD` untuk akun itu saja. Setelah diganti, perangkat lain yang masih masuk dengan akun itu ikut keluar, dan surel pemberitahuan dikirim ke surel akun itu. Bila kotak surel tidak bisa dibuka, ubah `ADMIN_PASSWORD` di hPanel lalu mulai ulang aplikasi. Kata sandi dari hPanel itu langsung berlaku lagi, dan kata sandi yang disimpan lewat kode diabaikan.

## Mode pengembang

Mode pengembang menutup situs sementara, misalnya selama situs masih disiapkan atau sedang diperbaiki. Nyalakan dan matikan dari kartu Status situs di Ringkasan, atau dari bagian Mode pengembang di Isi situs. Situs tetap tertutup sampai ada yang membukanya lagi dari panel.

Selama mode ini menyala, pengunjung hanya melihat halaman segera dibuka dengan tombol WhatsApp dan Instagram. Judul dan teksnya bisa diubah di Isi situs. Pemesanan dari pengunjung ditolak, dan halaman diberi tanda supaya tidak masuk Google.

Pengelola yang sudah masuk ke panel tetap melihat situs seperti biasa dan bisa mencoba memesan. Pita jingga di pojok kiri bawah mengingatkan bahwa situs sedang tertutup untuk pengunjung.

Halaman cek pesanan dan halaman pesanan tamu tetap terbuka, supaya tamu yang sudah memesan masih bisa melihat rekening dan status pesanannya.

Status buka dan tutup disimpan di database. Kalau database sedang tidak bisa dibaca, situs memakai isi bawaan dan tampil terbuka, tetapi pemesanan tetap tidak bisa dikirim.

## Tampilan panel dan statistik pengunjung

Panel mengikuti gaya meja pengelola DAMPIER. Bilah atas putih dengan lonceng pesanan menunggu dan menu akun, menu samping putih dengan kartu HARI INI, lalu halaman Ringkasan berisi kartu sapaan dengan jam WIT, enam angka bulan ini, statistik pengunjung, pesanan yang perlu dikejar, tamu yang akan tiba, dan meja pesanan. Kalender menampilkan tamu dan tanggal tutup per hari. Di ponsel menu samping menjadi lembar dari bawah.

Warna panel diatur enam token `--color-panel-*` di `app/globals.css`. Homestay lain cukup mengganti enam nilai itu, logo, dan isi pengaturan. Caranya dibukukan sebagai skill di `.claude/skills/panel-homestay/` di akar repo, lengkap dengan salinan kode, pemeriksa warna (`scripts/cek-token.mjs`), dan langkah memasang.

Statistik pengunjung dihitung situs sendiri di tabel `kunjungan`, tanpa layanan luar. Tidak ada cookie dan alamat IP tidak disimpan. Setiap pengunjung dicatat sebagai sidik acak yang berganti tiap hari, jadi satu orang dihitung sekali sehari dan tidak bisa dilacak dari hari ke hari. Pengunjung yang menyalakan Do Not Track atau GPC, robot, dan pengelola yang sedang masuk panel tidak dihitung. Negara diambil dari header hosting bila tersedia, bila tidak ditebak dari bahasa peramban, jadi angkanya perkiraan. Data lebih tua dari 400 hari dihapus sendiri.

## Yang bisa diubah dari panel

Semua yang tampil di situs bisa diubah dari panel, yaitu teks setiap bagian halaman utama, bungalow beserta harga dan fotonya, kegiatan tambahan, ulasan, foto situs, kontak, titik peta, rekening, pembayaran dan paket harga, jam check-in dan check-out, serta ketentuan menginap.

Pengecualiannya teks tombol dan label formulir, misalnya Pesan sekarang, Rencanakan liburanmu, atau Nomor WhatsApp. Teks itu ada di `lib/kamus.ts` dan perlu diubah lewat kode. Hiasan merek seperti logo di kotak rencana menginap juga tetap. Nama tempat di peta rute (Pulau Waigeo, Selat Dampier, Waisai, Sorong, Pulau Kri) dan gambar perahu serta pesawatnya juga ada di kode.

## Efek gulir

Permintaan pemilik, November 2026: "buatkan scroll effect yang profesional sehingga lebih enak diliat". Saat halaman dibuka, foto hero perlahan tenang dari sedikit membesar dan kata-katanya naik bergantian. Saat digulir, foto hero bergerak sedikit lebih lambat dari halaman, dan judul bagian, kolom tentang kami, galeri, kartu pilih tanggal, kartu kegiatan, ulasan, peta dan langkah perjalanan, kartu info, pertanyaan, dan kartu bungalow naik pelan begitu terlihat, yang sederet bergantian. Blok yang sudah terlihat saat halaman dibuka tidak ikut disembunyikan, jadi tidak ada yang berkedip. Semuanya di `components/GerakGulir.tsx` dan kelas `siap-muncul`, `tampak`, `pahlawan-foto`, dan `pahlawan-isi` di `app/globals.css`. Blok baru cukup diberi `data-muncul`, atau `data-muncul-anak` pada daftarnya supaya isinya bergantian. Kelasnya dilepas setelah blok naik, jadi tidak ada transform yang tertinggal, panel `fixed` di dalamnya (penampil foto, lembar DAMPIER) tetap menutup seluruh layar, dan efek arahkan kursornya kembali. Perangkat yang meminta gerak dikurangi tidak melihat gerak apa pun. Diuji di Chromium Linux, belum diperiksa di Safari iPhone, Android, Windows, dan Mac.

## Fasilitas bungalow

Fasilitas dari pemilik, November 2026: kamar mandi dalam, makan tiga kali sehari, wifi internet Starlink gratis selama listrik menyala, dan listrik menyala 12 jam, pukul 18.00 sampai 06.00. Daftarnya tampil di halaman utama di kartu pilih tanggal, di bawah kalender dan di atas transport perahu (pemilik, November 2026, "masih masuk di seksi kalender bukan terpisah", "hapus tulisan what you get", dan "tambahkan fasilitasnya diatas addon boat transfer", `components/FasilitasBeranda.tsx`, dua kali dua mulai tablet, bersusun di ponsel, ikon menurut katanya), di halaman bungalow (Yang kamu dapat), kalimat listriknya di deskripsi bungalow, dan tanya jawab Bagaimana listrik, wifi, dan sinyal di halaman utama. Situs yang sudah jalan mendapatnya sekali setelah pembaruan, hanya di daftar fasilitas yang masih bawaan lama dan di kalimat listrik yang belum diubah (`fasilitasPemilik` di `lib/db.ts`, `KAMAR_FASILITAS_LAMA` dan `KALIMAT_LISTRIK` di `lib/bawaan.mjs`). Tanya jawab lama yang masih bawaan ikut berganti (`LISTRIK_LAMA`). Fasilitas yang sudah diubah di panel tidak disentuh dan diubah lewat menu Bungalow.

## Kebijakan privasi dan syarat

Permintaan pemilik, November 2026: "buatkan juga halaman privacy policy dan kebijakan, tulis di footer bagian paling bawah seperti layaknya website profesional". Halaman `/kebijakan-privasi` dan `/syarat-ketentuan` (`components/HalamanKebijakan.tsx`) ditautkan di baris paling bawah footer, sebaris dengan hak cipta, dan di persetujuan formulir pesan bersama Ketentuan menginap. Isinya diatur di Isi situs, Kebijakan privasi dan syarat, dalam bahasa Indonesia dan Inggris, dengan tanggal Terakhir diperbarui. Tulisan {nama}, {lokasi}, {kontak}, {checkIn}, {checkOut}, dan {usiaGratis} diganti otomatis dari isian Identitas, Kontak dan lokasi, dan Pemesanan, jadi halamannya tetap benar saat nomor WhatsApp atau jam check-in berubah. Baris yang diawali `## ` menjadi subjudul dan baris yang diawali `- ` menjadi daftar (`components/TeksPanjang.tsx`). Kebijakan privasinya mengikuti keadaan situs sekarang. Situs tidak memakai cookie iklan atau pelacak pihak ketiga, statistik pengunjungnya tanpa cookie, ekspor kalender ke Booking.com hanya menulis Tidak tersedia tanpa nama, dan pembayaran online lewat Midtrans atau PayPal, langsung atau lewat DAMPIER. Kalau cara kerja situs berubah, misalnya memasang Meta Pixel atau Google Analytics, teks kebijakannya ikut diubah.
