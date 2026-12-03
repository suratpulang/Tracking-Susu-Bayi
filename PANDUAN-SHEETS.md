# Panduan: sinkron antar HP lewat Google Sheets

Hasilnya: link web yang bisa dibuka di HP mana pun, dan semua catatan tersimpan di Google Sheets milikmu. Setup sekitar 10 menit.

## A. Pasang penyimpanan di Google Sheets

1. Buka spreadsheet [Catatan Minum Bayi](https://docs.google.com/spreadsheets/d/1LpLJS8foUSHNj3boob3ZWfnsRwvLHS0X60IwPtJp5qI/edit).
2. Klik **Extensions > Apps Script**.
3. Hapus semua kode lama. Tempel seluruh isi file `Code.gs` (versi baru ini).
4. Ganti `ganti-kode-ini-12` di baris `const KODE = ...` dengan kode rahasiamu. Minimal 12 huruf atau angka, tanpa spasi. Contoh: `bayiAhmad2026kita`. Catat kode ini.
5. Klik ikon simpan.
6. Klik **Deploy > New deployment**. Pilih jenis **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Klik **Deploy**, izinkan akses (Advanced > Go to ... > Allow). Salin **Web app URL** yang berakhiran `/exec`.

Kalau kamu sudah pernah deploy sebelumnya, jangan buat deployment baru. Pakai **Deploy > Manage deployments > ikon pensil > Version: New version > Deploy** supaya URL tetap sama dan kode baru aktif. Ini langkah yang paling sering terlewat.

**Tes cepat:** buka di browser `URL-kamu/exec?action=ping&kode=KODEMU`. Kalau muncul `{"ok":true,...}`, penyimpanan siap. Kalau muncul `"error":"kode"`, kode di URL beda dengan di skrip. Kalau muncul halaman login Google, akses deployment belum **Anyone**.

## B. Sambungkan aplikasi

1. Buka link web aplikasi. Pilih tab **Profil**, lalu turun ke kartu **Sinkron antar HP**.
2. Tempel Web app URL dan kode rahasiamu, lalu tekan **Sambungkan**. Data yang sudah ada di HP ikut masuk ke Sheets.
3. Tekan **Kirim link undangan** dan kirim ke pasangan atau pengasuh. Di HP mereka, buka link itu lalu tekan **Sambungkan**.

Catatan dari satu HP muncul di HP lain dalam sekitar 6 detik.

## Melihat data sebagai tabel

Di spreadsheet, data asli ada di lembar **Data** (jangan diubah manual). Untuk tabel yang mudah dibaca, klik menu **Catatan Bayi > Buat tabel ringkas**. Akan muncul lembar Profil, Minum, Berat, dan Tinggi. Klik lagi kapan saja untuk memperbarui.

## Hal yang perlu diketahui

- **Keamanan:** siapa pun yang punya URL dan kode bisa membaca dan mengubah data. Jangan bagikan di tempat umum.
- **Perlu sinyal:** tanpa internet, data terakhir tetap tampil, tapi catatan baru gagal disimpan dan aplikasi memberi tahu.
- **Lebih lambat dari database biasa:** menyimpan butuh sekitar 1 sampai 3 detik. Itu normal untuk Google Sheets.
- **Cadangan:** unduh Excel dari tab Bagikan sesekali.
