# Pijarumi

Aplikasi web belajar bahasa Inggris untuk pemula dengan antarmuka bahasa Indonesia dan Lumi si kunang-kunang.

## Menjalankan

Pastikan Node.js tersedia. Buka terminal di folder ini, jalankan `npm run dev`, lalu buka http://127.0.0.1:5187. Tidak perlu menginstal dependensi.

`index.html` juga bisa dibuka langsung untuk mencoba. Gunakan server lokal agar penyimpanan progres konsisten.

## Fitur

- Lima pelajaran dengan total 25 soal: sapaan, perkenalan, warna, angka, makanan dan minuman.
- Pelajaran berikutnya terbuka setelah minimal 3 dari 5 jawaban benar.
- XP, target harian 30 XP, streak, koleksi kata, dan empat lencana pencapaian.
- Progres tersimpan di localStorage browser perangkat yang sama. Belum ada akun atau sinkronisasi antarperangkat. Menghapus data situs juga menghapus progres.
- Pengucapan memakai Speech Synthesis bawaan browser; ketersediaan suara bergantung pada browser dan perangkat.
- Tampilan responsif, navigasi keyboard, dan dukungan reduced motion.

Font Google dimuat melalui internet; font sistem menjadi cadangan ketika offline. Tidak memakai API key atau backend. Materi dan progres lokal ada di `app.js`, desain di `style.css`.

Jika keluar sebelum pelajaran selesai, hasil pelajaran tersebut belum tersimpan. Latihan ulang tetap memberikan XP. Target harian dan streak mengikuti tanggal perangkat.
