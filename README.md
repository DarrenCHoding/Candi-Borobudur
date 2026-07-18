# Candi Borobudur · Mandala Batu di Jantung Jawa

Situs one-page imersif bertema Candi Borobudur, terinspirasi pola UI/UX
situs-situs 3D scroll-driven modern: preloader berhitung, objek 3D di pusat
layar yang berputar dan mendaki mengikuti gulir, HUD monospace di empat sudut,
gulir halus berinersia, kursor kustom, dan grain overlay.

Seluruhnya dibangun dengan **HTML, CSS, dan JavaScript murni**, tanpa pustaka
eksternal. Candinya sendiri adalah *point-cloud* 3D yang digenerate secara
prosedural (kaki candi, lima teras persegi Rupadhatu, tiga pelataran melingkar
dengan stupa terawang, dan stupa induk) lalu dirender dengan proyeksi
perspektif di atas `<canvas>` 2D.

## Struktur

```
index.html      : markup dan konten (Bahasa Indonesia)
css/style.css   : gaya, palet andesit/pasir/emas, animasi
js/main.js      : point-cloud 3D, kamera orbit, gulir halus, preloader, HUD
```

## Menjalankan

Tidak perlu build. Buka langsung, atau lewat server statis:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Perjalanan gulir

1. **Hero**, yaitu CANDI BOROBUDUR dengan pandangan rendah dari kejauhan
2. **Pendahuluan** tentang gunung buatan dari sekitar 2 juta blok andesit
3. **Kamadhatu**, kaki candi menyala saat seksi aktif
4. **Rupadhatu**, lima teras persegi disorot
5. **Arupadhatu**, pelataran melingkar dan 72 stupa disorot
6. **Stupa Induk**, puncak disorot sementara kamera kian meninggi
7. **Lini Masa**, dua belas abad sejarah dari pembangunan hingga UNESCO
8. **Angka dan Penutup**, kamera nyaris tegak lurus sehingga candi tampak
   sebagai mandala

## Aksesibilitas dan detail teknis

- Tautan lewati konten (skip link) dan gaya `:focus-visible` untuk pengguna
  papan ketik
- Menghormati `prefers-reduced-motion`
- Tetap terbaca tanpa JavaScript lewat fallback `<noscript>`
- Metadata Open Graph dan data terstruktur schema.org
