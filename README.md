# Universitas Pertamina — Energizing Future Leaders (Situs Konsep)

Situs one-page imersif bertema **Universitas Pertamina**, dibangun dengan
bahasa desain situs-situs award-winning modern (à la zero.university):
tema gelap, tipografi display raksasa, label monospace, preloader
berhitung, kursor kustom, gulir halus berinersia, marquee, dan latar
partikel 3D yang **bermetamorfosis** mengikuti seksi yang sedang dibaca.

> Catatan: ini situs **konsep / tidak resmi**, bukan milik Universitas
> Pertamina. Seluruh kode ditulis orisinal — tidak ada kode pihak lain
> yang disalin.

Seluruhnya **HTML, CSS, dan JavaScript murni** — tanpa pustaka eksternal.
Visual "3D" bukan gambar statis, melainkan **1.500 partikel** yang
digenerate prosedural dan dirender dengan proyeksi perspektif di atas
`<canvas>` 2D, dengan enam wujud:

| Seksi            | Wujud partikel                    |
|------------------|-----------------------------------|
| Hero & Footer    | `core` — torus energi berputar    |
| Tentang & Angka  | `wave` — bidang gelombang         |
| Fakultas         | `grid` — kisi kristal 3D          |
| Mengapa UPer     | `orbit` — cincin orbital          |
| Kampus           | `city` — siluet kota dari kolom   |
| PMB              | `flare` — bola energi berdenyut   |

Palet mengambil tri-warna Pertamina: biru `#0aa4e8`, hijau `#00c07a`,
merah `#ff3b3b` di atas malam biru pekat `#070a10`.

## Struktur

```
index.html      — markup & konten (Bahasa Indonesia)
css/style.css   — gaya, palet tri-warna energi, animasi
js/main.js      — partikel 3D, gulir halus, preloader, HUD, akordeon
```

## Menjalankan

Tidak perlu build. Buka langsung, atau lewat server statis:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Perjalanan gulir

1. **Hero** — ENERGI MASA DEPAN, torus energi tri-warna
2. **Marquee** — Energizing Future Leaders
3. **Tentang** — lahir dari energi, dibesarkan untuk melampauinya
4. **Angka** — 6 fakultas · 18 program studi · 2016 · 100+ mitra
5. **Fakultas** — akordeon 6 fakultas beserta program studinya
6. **Mengapa UPer** — ekosistem Pertamina, dosen praktisi, riset, Jakarta
7. **Kampus** — Simprug, Jakarta Selatan
8. **PMB** — ajakan mendaftar ke pmb.universitaspertamina.ac.id
9. **Footer** — alamat, tautan, jam WIB langsung
