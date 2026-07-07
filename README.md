# 🧭 Jelajah Selatan — Portal Wisata Lokal Aceh Selatan

Proyek Akhir mata kuliah **Pemrograman Web 1** — Program Studi Teknik Informatika, Politeknik Aceh Selatan.

Jelajah Selatan adalah katalog digital destinasi wisata lokal Kabupaten Aceh Selatan. Website ini membantu wisatawan, mahasiswa, dan masyarakat menemukan informasi destinasi wisata (pantai, alam, sejarah, dan kuliner) secara cepat, sekaligus membuka ruang bagi masyarakat untuk merekomendasikan destinasi baru yang belum terdaftar.

## ✨ Fitur

### Fitur Wajib
- Menampilkan daftar destinasi wisata dari data JSON lokal (`data/data-wisata.json`).
- Pencarian destinasi berdasarkan nama atau lokasi (real-time saat mengetik).
- Filter berdasarkan kategori: **Pantai, Alam, Sejarah, Kuliner**.
- Filter berdasarkan status: **Buka, Tutup**.
- Form rekomendasi wisata dengan validasi JavaScript (nama pengirim, nama wisata, kategori, lokasi wajib diisi; deskripsi minimal 20 karakter, dengan penghitung karakter real-time).
- Manipulasi DOM untuk menampilkan data secara dinamis di setiap halaman.
- Event handling: `input`, `change`, `submit`, dan `click`.
- Layout responsive (mobile, tablet, desktop) dengan CSS murni (tanpa framework).

### Fitur Tambahan
- **Status buka/tutup otomatis** — dihitung dari jam operasional destinasi dibandingkan waktu saat ini, dengan opsi status tetap tutup (`statusOverride`) untuk destinasi yang sedang perbaikan/musim tertentu.
- **Badge "Populer"** untuk destinasi unggulan.
- **Estimasi biaya wisata** — kalkulator harga tiket dikali jumlah pengunjung di halaman detail.
- **Galeri sederhana** — halaman galeri seluruh destinasi, serta galeri multi-foto per destinasi di halaman detail.
- **Mode gelap/terang** (dark mode) yang tersimpan di seluruh halaman.

## 🗂️ Struktur Halaman

| Halaman | File | Deskripsi |
|---|---|---|
| Beranda | `index.html` | Destinasi populer & statistik ringkas |
| Daftar Wisata | `pages/daftar.html` | Pencarian & filter seluruh destinasi |
| Detail Wisata | `pages/detail.html` | Informasi lengkap, galeri, estimasi biaya |
| Galeri | `pages/galeri.html` | Galeri foto seluruh destinasi |
| Rekomendasi | `pages/form.html` | Form rekomendasi wisata + validasi |
| Tentang Kami | `pages/tentang.html` | Latar belakang proyek & anggota kelompok |

## 🛠️ Teknologi yang Digunakan

- HTML5 & CSS3 (responsive manual, tanpa framework)
- JavaScript (Vanilla JS — DOM manipulation, event handling, `fetch` API)
- JSON lokal sebagai sumber data
- Git & GitHub untuk version control

## 🚀 Cara Menjalankan

Karena data destinasi dimuat menggunakan `fetch()` dari file JSON lokal, buka project ini melalui **local server**, bukan langsung membuka file `index.html` (protokol `file://` akan memblokir `fetch` karena kebijakan CORS browser).

**Opsi 1 — VS Code Live Server**
1. Buka folder proyek ini di VS Code.
2. Install ekstensi **Live Server**.
3. Klik kanan `index.html` → **Open with Live Server**.

**Opsi 2 — Python HTTP Server**
```bash
# Masuk ke folder proyek
cd portal-wisata-aceh-selatan

# Jalankan server lokal
python -m http.server 8000

# Buka di browser
http://localhost:8000
```

**Opsi 3 — Node.js (http-server)**
```bash
npx http-server . -p 8000
```

## 📁 Struktur Folder

```
portal-wisata-aceh-selatan/
├── index.html
├── script.js
├── .gitignore
├── data/
│   └── data-wisata.json
├── assets/
│   ├── css/
│   │   └── style.css
│   └── img/
│       └── wisata/
└── pages/
    ├── daftar.html
    ├── detail.html
    ├── form.html
    ├── galeri.html
    └── tentang.html
```

## 👥 Anggota Kelompok 5

| Nama | NIM | Peran |
|---|---|---|
| Annisa Puteri | 2502002 | Project Leader & JavaScript Developer — mengelola logika interaktif, validasi form, pencarian, dan filter data wisata |
| Raisah Marfirah | 2502020 | Frontend HTML/CSS & UI/UX Designer — merancang tampilan, warna, layout, dan memastikan tampilan responsive |
| Aulia Gusti Rahman | 2502025 | Data & Git Manager — mengelola data JSON, repository GitHub, commit, branch, dan dokumentasi README |

---

© 2026 Kelompok 5 — Mini Project Pemrograman Web 1, Politeknik Aceh Selatan.
