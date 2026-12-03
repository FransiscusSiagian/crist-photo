# Crist Photo, situs statis

Tanpa proses build. Unggah seluruh isi folder ini ke GitHub Pages (cabang main, folder root).

## Yang perlu diisi pemilik
Teks bertanda `[isi ...]` di index.html dan foto di folder `img/`:
- Foto hero (4 sampai 6) dan foto galeri: edit `HERO` dan `KARYA` di bagian atas `script.js`, contoh `{src:"img/karya-01.webp", alt:"...", cat:"adat"}`. Kategori: adat, studio, outdoor.
- Foto fotografer (bagian Tentang): isi `FOTOGRAFER` di bagian atas `script.js`, contoh `"img/fotografer.webp"`, rasio 4:5.
- Rincian layanan, isi dan harga paket, nama dan cerita di bagian Tentang, testimoni, jawaban FAQ (di array `FAQ` dan teks jawabannya), waktu penyelesaian hasil, 3 sampai 6 foto Instagram.
- Setelah domain final, ganti alamat `https://fransiscussiagian.github.io/crist-photo/` di index.html, robots.txt, dan sitemap.xml.

## Catatan teknis
- Kamera 3D memakai three.js r128 dari cdnjs. Jika gagal dimuat, versi 2D tampil.
- Pengaturan "kurangi gerakan" dan mode tanpa JavaScript menampilkan semua bagian berurutan.
