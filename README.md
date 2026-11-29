# Pijarumi ✳

**A little practice. A brighter you.** Belajar bahasa Inggris bersama Lumi si kunang-kunang.

[Buka aplikasi](https://adityanurarif9-ai.github.io/pijarumi/)

## Fitur

- Halaman login muncul pertama sebelum ruang belajar. Sesi aktif langsung membuka ruang belajar; keluar akun kembali ke login.
- Tampilan taman Lumi pada halaman sambutan, formulir yang lebih lega, kartu progres/pelajaran yang lebih jelas, dan navigasi sentuh untuk HP. Ilustrasi memakai SVG lokal agar tetap ringan dan tersedia offline.
- Identitas Pijarumi memakai simbol kunang-kunang sederhana pada logo dan ikon aplikasi. Halaman login HP diringkas: logo, tombol pasang, lalu formulir berbahasa Indonesia.
- 5 pelajaran / 25 soal: sapaan, perkenalan, warna, angka, makanan dan minuman.
- Minimal 3 jawaban benar membuka pelajaran berikutnya. XP, target 30 XP harian, streak, koleksi kata, dan lencana.
- Login, daftar, dan pemulihan kata sandi melalui Supabase Auth. Kata sandi dikirim langsung ke Supabase dan tidak disimpan oleh kode aplikasi.
- Pendaftaran selalu menampilkan langkah verifikasi email, bukan membuka halaman belajar. Akun yang belum memiliki `email_confirmed_at` tetap tertahan. Ada kirim ulang email verifikasi dan tombol lupa kata sandi di halaman login.
- Progres masing-masing akun dipisahkan. Progres tamu dari versi terdahulu tetap bisa dibawa ke akun lewat pilihan saat login.
- Hasil latihan offline disimpan sebagai event dengan UUID; sinkronisasi menggabungkan event tanpa menghitung ulang event yang sama.
- PWA dengan manifest, ikon, mode standalone, dan cache materi offline. Pengucapan mengikuti ketersediaan suara perangkat.
- Tombol Pasang aplikasi tersedia sejak halaman login. Android memakai prompt instal saat browser mendukungnya; iPhone dan browser lain mendapat petunjuk pemasangan. Setelah login terverifikasi, Lumi menyambut dengan animasi yang bisa dilewati dan menghormati reduced motion.

## Menjalankan di komputer

Gunakan Node.js 24. Jalankan:

```sh
npm ci
npm run dev
```

Buka http://127.0.0.1:5187. Port alternatif di PowerShell: `$env:PORT='5190'; npm run dev`.

Gunakan server HTTP, bukan membuka file HTML langsung, untuk login, service worker, dan instalasi PWA. `cloud.bundle.js` disertakan agar pratinjau lokal juga bisa dimulai langsung dengan `node server.cjs`.

```sh
npm run build   # bundle SDK + ekspor static ke dist/
npm run check   # pemeriksaan sintaks
npm test        # tes progres, isolasi akun, dan PWA (jalankan build dahulu)
npm run icons   # buat ulang ikon dari SVG Lumi
```

## Pasang di HP

1. Buka alamat HTTPS aplikasi dari browser HP, lalu tunggu pemuatan pertama selesai.
2. Android / Chrome: ketuk **Pasang aplikasi**, atau menu ⋮ → **Instal aplikasi / Tambahkan ke layar utama**.
3. iPhone / Safari: **Bagikan → Tambah ke Layar Utama**, lalu aktifkan **Buka sebagai App Web** jika ditampilkan.

Setelah pertama kali terbuka online, materi bisa dibuka lagi saat offline. Login, verifikasi email, pemulihan kata sandi, dan sinkronisasi membutuhkan internet. Menghapus data situs juga menghapus progres tamu dan perubahan akun yang belum tersinkron.

## Backend Supabase

Sesuai pilihan pemilik, Pijarumi memakai Auth dari proyek **Saku_Pintar** (`muclpkrlxcvfypibjjgz`) dengan tabel tersendiri `public.pijarumi_events`. Layanan akun berbagi dengan Saku_Pintar; tabel aplikasi lain tidak diubah.

`config.js` hanya berisi URL dan **publishable key**, yang memang digunakan browser. Jangan pernah memasukkan secret/service-role key. Kebijakan SELECT dan INSERT membatasi baris ke `auth.uid() = user_id`; UPDATE/DELETE tidak diberikan. Event pembelajaran bersifat immutable. Ini aplikasi latihan pribadi, bukan penilaian resmi dengan verifikasi skor server.

Skema yang sudah diterapkan tersedia di [`database/schema.sql`](database/schema.sql). Jangan menerapkannya ulang ke proyek yang sama tanpa memeriksa nama kebijakan yang sudah ada.

### Pengaturan tautan email

Di [Supabase Auth → URL Configuration](https://supabase.com/dashboard/project/muclpkrlxcvfypibjjgz/auth/url-configuration), **tambahkan** URL berikut ke daftar Redirect URLs. Pertahankan Site URL dan redirect milik Saku_Pintar:

```text
https://adityanurarif9-ai.github.io/pijarumi/
http://127.0.0.1:5187/
```

Pengaturan ini diperlukan agar tautan verifikasi dan pemulihan kembali ke Pijarumi. Login dengan email/kata sandi akun yang sudah terverifikasi tidak memerlukan redirect. Untuk pengguna umum, atur SMTP sendiri; pengirim email bawaan Supabase punya batas pengiriman dan penerima.

## Deployment

GitHub Pages menggunakan workflow `.github/workflows/pages.yml`. Setiap push ke `main` menjalankan instalasi dependensi, pemeriksaan, tes, build, lalu deployment. Pull request hanya menjalankan verifikasi. Seluruh URL aset, manifest, dan service worker bersifat relatif agar bekerja di subpath `/pijarumi/`.

Tidak ada token rahasia yang diperlukan di workflow ini. Perubahan kode Auth memerlukan `npm run build` agar `cloud.bundle.js` dan ekspor `dist/` diperbarui.

## Batas dan verifikasi

Tanggal harian mengikuti tanggal perangkat. Latihan ulang memberi XP lagi; latihan yang ditutup sebelum hasil akhir belum tersimpan. Font Google dimuat saat online dengan font sistem sebagai cadangan offline.

Lihat [`VERIFICATION.md`](VERIFICATION.md) untuk hasil pemeriksaan dan pengujian perangkat nyata yang masih perlu dilakukan pemilik akun.
