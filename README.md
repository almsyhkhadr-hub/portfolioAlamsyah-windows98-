# Portofolio Alamsyah Khadir Ratuloly

Tema: Windows 98 + Frutiger Aero. HTML, CSS, dan JavaScript biasa, tanpa build dan tanpa Tailwind CDN.

- `index.html` halaman utama
- `sertifikat.html` galeri sertifikat penuh
- `style.css` semua gaya (warna dan tema terang/gelap ada di bagian `:root`)
- `font/` huruf Figtree dan Bricolage Grotesque (woff2, subset latin, lisensi OFL), dipasang lewat `@font-face` di awal `style.css`
- `script.js` loader, Paint di foto, galeri proyek, folder sertifikat, menu Start, pemutar musik, tema
- `langit/` awan dan sinar matahari sebagai gambar sekali jadi (siang dan malam)
- `thumb/` gambar kecil untuk kartu proyek (640 x 400) dan sertifikat

## Situs online

https://alamsyah-portofolio.vercel.app (Vercel, proyek `alamsyah-portofolio`). Isinya semua berkas di folder ini kecuali `.git` dan `README.md`. Perubahan di folder ini tidak otomatis ikut online: situsnya harus di-deploy ulang, dari salinan folder tanpa `.git` dan `README.md`:

```
npx vercel link --project alamsyah-portofolio
npx vercel deploy --prod
```

`vercel link` membuat `.env.local` berisi token. Jangan bagikan berkas itu dan jangan masukkan ke git.

## Layar pembuka

`#loader` di `index.html` menghitung 0 sampai 100%: cepat ke 90%, menunggu huruf dan foto, lalu selesai. Totalnya sekitar 1,4 detik dan dipaksa selesai paling lama 2 detik. Waktunya ada di `script.js` bagian "Layar pembuka". Kalau `script.js` gagal dimuat, skrip kecil di `<head>` membuka halaman setelah 5 detik. Setelah itu musik diputar otomatis (lihat "Musik").

## Menambah proyek

Semuanya ada di `index.html`, bagian `#project`. Jumlah di tombol kategori dan status bar dihitung otomatis.

1. Buat thumbnail WebP 640 x 400 di `thumb/`, misalnya `thumb/doc-p21.webp`.
2. Salin satu `<article class="card">` di `#projGrid`, lalu ganti:
   - `data-category`: `algo`, `web`, `hw`, `data`, `desain`, atau `video`
   - `data-doc` dan `href` di `.card-link`: id artikelnya, misalnya `doc-p21`
   - judul, ringkasan (paragraf pertama artikelnya; tampil 2 baris), dan tag
   - badge kalau perlu: `<span class="badge is-live">Live</span>`, `is-video`, atau `is-try` ("Bisa dicoba")
3. Salin satu `<article class="proj-doc" id="doc-p21">` di `#projStore` dan isi penjelasannya. Artikel ini dipindahkan ke dialog saat kartunya dibuka.
4. Video di dalam artikel memakai `preload="none"`, `data-src`, dan `data-poster` (bukan `src` dan `poster`), supaya baru dimuat saat dibuka.
5. Semua `<img>` diberi `width`, `height`, `loading="lazy"`, dan `decoding="async"`.
6. Letakkan kartunya di `<div class="card-group" data-group="...">` sesuai kategorinya. Urutan di HTML adalah urutan tampil.

Keterangan tiap kategori ada di `.cat-note`. Tautan langsung ke satu proyek: `index.html#doc-p12`; kalau bukan unggulan, daftarnya dibuka otomatis.

### Proyek unggulan

Kartu unggulan diberi kelas `is-featured`: `<article class="card is-featured" ...>`. Untuk mengganti, pindahkan kelas itu ke kartu lain di kategori yang sama, lalu taruh kartunya di awal kelompok. Saat ini dua per kategori:

| Kategori | Unggulan |
|---|---|
| Algoritma & Python | doc-p17, doc-p20 |
| Web & Basis Data | doc-p12, doc-p18 |
| Jaringan & Arduino | doc-p5, doc-p7 |
| Data & Keamanan | doc-p8, doc-p10 |
| Desain | doc-d5, doc-d6 |
| Video & 3D | doc-v4, doc-v2 |

Tab menampilkan unggulan saja. Tombol "Lihat semua" (`#projMore`) membuka sisanya, menutup lagi saat pindah kategori, dan disembunyikan kalau semua kartunya unggulan atau saat mencari. Pencarian selalu mencari di semua proyek. Angka di tombol, chip, dan status bar dihitung otomatis; yang ditulis tangan hanya paragraf pembuka, status bar kanan ("20 proyek, 13 karya desain dan video, 2 unggulan per kategori"), dan kotak "Hasil kerja" di Tentang saya.

Tombol bukti magang di Tentang saya memakai kelas `js-doc`: `href` ke artikel pertama, dan `data-docs` berisi daftar artikel yang bisa ditelusuri di dialog.

## Musik

Lagu pertama mulai dimuat selama layar pembuka, sesudah huruf dan foto siap, lalu diputar begitu layar pembuka selesai. Volumenya naik dari hampir 0 ke 0,5 dalam 1,5 detik (di iOS volume tidak bisa diatur). Hanya di `index.html`; `sertifikat.html` tidak memutar otomatis.

- Kalau browser menolak, tidak ada pesan. Musik mulai pada klik, ketukan, atau tombol pertama, lalu pendengarnya dilepas. Tombol musik, jendela pemutar, dan video menangani dirinya sendiri. Kodenya di `script.js`: `autoMusic()` dan `armMusic()`.
- Musik yang dimatikan sendiri diingat (`localStorage` kunci `music` = `off`): kunjungan berikutnya diam dan lagunya tidak dimuat. Menyalakannya lagi mengaktifkan putar otomatis.
- Musik dijeda selama video karya diputar dengan suara, lalu lanjut lagi. Jeda ini tidak disimpan sebagai pilihan pengunjung.
- Di tab belakang, musik menunggu sampai tabnya dilihat.

## Keahlian

Panel `#skills` hanya berisi yang dipakai di proyek, dan `<span>` di tiap item menyebut proyek buktinya. Kalau menambah atau menghapus item, perbarui status bar ("46 item dalam 7 kelompok").

- Frontend: HTML5, CSS3, JavaScript, React.js, Vite, Tailwind CSS, Canvas API, Web Audio API, getUserMedia
- AI, data, dan game: OpenCV, MediaPipe, YOLO dan ByteTrack, NumPy, Text-to-speech, Machine learning, Google Colab, pygame
- Backend dan API: Node.js, Express, Python, PHP, REST API, JWT, Server-Sent Events, Google Sheets API, Apps Script, Midtrans QRIS
- Basis data: PostgreSQL, MySQL, SQLite, ERD, phpMyAdmin dan XAMPP
- Desain dan video: Figma, Canva, CapCut, Motion graphic, Blender
- Keamanan, testing, dan deploy: AES-GCM dan RSA, Hash kata sandi, pytest, Vercel
- Jaringan dan perangkat keras: Cisco Packet Tracer, Subnetting IPv4, Arduino, C++, Tinkercad

## Berkas lain

- `game.js` game "Kaktus Loncat" (dino terbalik). Pixel art digambar dari teks di dalam berkas ini, jadi tidak ada gambar tambahan
- `musik/` file lagu (mp3). Untuk menambah lagu: taruh mp3 di sini lalu tambahkan satu baris di array `TRACKS` pada `script.js`
- `animasi.css` dan `animasi.js` lapisan animasi (semuanya dekorasi, situs tetap jalan tanpa keduanya):
  - Langit hidup: awan melayang, matahari bersinar, burung melintas, gelembung kaca naik. Mode gelap: bulan, bintang berkelip, bintang jatuh. Posisi awan diatur lewat atribut `style` di `<div class="sky">` (`--top`, `--w`, `--o`, `--dur`, `--delay`).
  - Efek klik (ledakan piksel, cincin, gelembung). Kanvasnya baru dibuat saat diklik dan dilepas setelah selesai.
  - Jendela muncul saat digulir: bilah judul terbang dari tombol taskbar, lalu jendela menyusul. Judul bagian naik kata demi kata.
  - Jendela bisa ditarik lewat bilah judulnya dan memantul kembali.
  - Tema berganti dengan efek melingkar dari titik klik (View Transitions API).
  - Hero: baris peran yang diketik (`data-words` di `.typer`), nama 3D yang mengikuti mouse.
  - Menu Start > "Efek animasi" mematikan semua efek dan diingat browser. Sistem dengan "kurangi gerakan" otomatis tenang.

## Supaya tetap ringan

- Animasi yang berjalan terus hanya memakai `transform` dan `opacity`. Jangan menganimasikan `filter`, `box-shadow`, `width`, atau `background-position`.
- Langit diam selama menggulir, saat dialog terbuka, dan saat tab tersembunyi (`holdSky()` di `script.js`).
- Scrollbar halaman utama memakai scrollbar bawaan yang diwarnai. Scrollbar Win98 (`::-webkit-scrollbar`) hanya untuk panel di dalam halaman, karena di halaman utama membuat dokumen dicat ulang di setiap bingkai gulir.
- Hindari selektor seperti `html.kelas *` untuk kelas yang sering berganti: seluruh halaman ikut dihitung ulang.
- Gambar di atas 150 KB disimpan sebagai WebP, dan kartu hanya memuat thumbnail.

## Video dan gambar

Video diperkecil ke 720p dan dikompres supaya paling besar sekitar 10 MB. Versi sebelum dikompres ada di folder `cadangan-media-asli` di luar folder situs. Contoh perintah memakai ffmpeg bawaan CapCut dengan encoder Intel (`h264_qsv`). Ganti nama berkasnya; untuk video vertikal pakai `scale=720:1280` dan beri `class="is-portrait"` pada `<video>`; untuk video tanpa suara ganti bagian audio dengan `-an` dan beri atribut `muted`:

```
"%LOCALAPPDATA%\CapCut\Apps\9.8.0.4213\ffmpeg.exe" -i "D:\vidoe capcut\NAMA.mp4" -vf "scale=1280:720:flags=lanczos,fps=30,format=nv12" -c:v h264_qsv -preset veryslow -b:v 600k -maxrate 1200k -bufsize 2400k -look_ahead 1 -look_ahead_depth 60 -c:a aac -b:a 96k -movflags +faststart video-nama.mp4
```

Kalau `h264_qsv` tidak tersedia, pakai `-c:v h264_mf -b:v 1200k`.

`project17-simbol-jari.mp4` dimulai dari detik 2,5 rekaman asli (saat jendela kamera muncul) dan gambarnya dipotong ke jendela aplikasi saja, mengikuti jendela saat digeser; suaranya tetap ada. Videonya memakai `class="is-screen"`. Kalau videonya diganti, naikkan `?v=` di `data-src` dan `data-poster`-nya.

Desain layar HP dari Figma (`desain-chapter21-*`) ditampilkan berderet dengan `.screen-grid`. Setiap layar adalah tombol `.js-view`; beri atribut `data-tall` pada frame yang lebih panjang dari satu layar supaya di jendela pratinjau tampil selebar HP dan bisa digulir.

Dua proyek web disertakan utuh supaya bisa dicoba langsung dari halaman proyek. Keduanya berdiri sendiri (tidak memakai `style.css` atau `script.js`). Kalau proyek aslinya diperbarui, cukup timpa berkasnya dengan versi baru.
- `project15-makan-apa.html`: "Hari Ini Makan Apa?", dibuka lewat tombol "Coba rodanya". Memuat Tailwind CSS, ikon Lucide, dan hurufnya dari internet.
- `project16-ulang-tahun.html`: "Chapter 21", dibuka lewat tombol "Buka halamannya". Fotonya sudah ada di dalam berkas; hanya hurufnya yang dimuat dari Google Fonts.

Setiap kali mengubah CSS atau JS, naikkan angka `?v=` di tag `<link>` dan `<script>` pada kedua halaman supaya browser pengunjung memuat versi baru.

Buka `index.html` langsung di browser. `index.html` dan `sertifikat.html` tidak mengambil huruf, gaya, atau skrip dari internet, jadi tetap tampil utuh tanpa koneksi. Yang masih butuh internet hanya tautan ke luar dan dua proyek web di atas (huruf, dan untuk `project15` juga Tailwind serta ikonnya).
