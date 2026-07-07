/* =========================================================
   Portal Wisata Lokal Aceh Selatan
   script.js - DOM manipulation, event handling, validasi,
   pencarian, filter, dan render data dari JSON lokal
   ========================================================= */

// Path data.json disesuaikan otomatis tergantung kedalaman folder halaman
const DATA_PATH = document.body.dataset.root
  ? `${document.body.dataset.root}data/data-wisata.json`
  : "data/data-wisata.json";

/** Mengambil data wisata dari file JSON lokal */
async function ambilDataWisata() {
  try {
    const res = await fetch(DATA_PATH);
    if (!res.ok) throw new Error("Gagal memuat data wisata");
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

/** Format angka menjadi format Rupiah */
function formatRupiah(angka) {
  if (!angka || angka === 0) return "Gratis";
  return "Rp " + angka.toLocaleString("id-ID");
}

/* ---------------------------------------------------------
   STATUS OPERASIONAL: dihitung otomatis dari jam di laptop/
   perangkat pengunjung, dibandingkan dengan jam buka wisata
--------------------------------------------------------- */
/** Mengubah "07:00 - 18:00" menjadi status Buka/Tutup berdasarkan waktu saat ini */
function hitungStatusJam(jamBuka) {
  if (!jamBuka || !jamBuka.includes("-")) return "Tutup";

  const [jamMulaiStr, jamSelesaiStr] = jamBuka.split("-").map((s) => s.trim());
  const [jamM, menitM] = jamMulaiStr.split(":").map(Number);
  const [jamS, menitS] = jamSelesaiStr.split(":").map(Number);
  if ([jamM, menitM, jamS, menitS].some((n) => Number.isNaN(n))) return "Tutup";

  const sekarang = new Date();
  const menitSekarang = sekarang.getHours() * 60 + sekarang.getMinutes();
  const menitMulai = jamM * 60 + menitM;
  const menitSelesai = jamS * 60 + menitS;

  // jam operasional normal dalam 1 hari (mis. 07:00 - 18:00)
  if (menitSelesai > menitMulai) {
    return menitSekarang >= menitMulai && menitSekarang < menitSelesai ? "Buka" : "Tutup";
  }
  // jam operasional melewati tengah malam (mis. 20:00 - 02:00)
  return menitSekarang >= menitMulai || menitSekarang < menitSelesai ? "Buka" : "Tutup";
}

/** Status akhir: destinasi dengan statusOverride (perbaikan/tutup musiman)
 *  selalu Tutup apa pun jamnya; selain itu dihitung otomatis dari jam. */
function tentukanStatus(item) {
  if (item.statusOverride === "Tutup") return "Tutup";
  return hitungStatusJam(item.jamBuka);
}

/* ---------------------------------------------------------
   RATING BINTANG
--------------------------------------------------------- */
function buatRatingHTML(rating) {
  const nilai = Number(rating) || 0;
  const bulat = Math.round(nilai);
  let bintang = "";
  for (let i = 1; i <= 5; i++) {
    bintang += i <= bulat ? "★" : "☆";
  }
  return `
    <span class="rating" title="Rating ${nilai.toFixed(1)} dari 5">
      <span class="rating-stars">${bintang}</span>
      <span class="rating-number">${nilai.toFixed(1)}</span>
    </span>`;
}

/* ---------------------------------------------------------
   NAVBAR: toggle menu mobile + tandai link aktif
--------------------------------------------------------- */
function initNavbar() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
  }

  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const href = a.getAttribute("href").split("/").pop();
    if (href === current) a.classList.add("active");
  });
}

/* ---------------------------------------------------------
   DARK MODE TOGGLE
--------------------------------------------------------- */
function initDarkMode() {
  // Terapkan tema tersimpan di SEMUA halaman, bukan cuma yang punya tombolnya
  const isDark = localStorage.getItem("wisata-theme") === "dark";
  document.body.classList.toggle("dark", isDark);

  const btn = document.querySelector(".dark-toggle");
  if (!btn) return;
  btn.textContent = isDark ? "☀️" : "🌙";

  btn.addEventListener("click", () => {
    const sekarangDark = document.body.classList.toggle("dark");
    btn.textContent = sekarangDark ? "☀️" : "🌙";
    localStorage.setItem("wisata-theme", sekarangDark ? "dark" : "light");
  });
}

/* ---------------------------------------------------------
   KARTU WISATA (dipakai di beranda & daftar)
--------------------------------------------------------- */
/** Menentukan URL gambar: jika sudah berupa link http(s) pakai langsung,
 *  jika path lokal maka digabung dengan basePath folder proyek. */
function resolveGambar(item, basePath = "") {
  if (!item.gambar) return "";
  const isUrlAbsolut = /^https?:\/\//i.test(item.gambar);
  return isUrlAbsolut ? item.gambar : `${basePath}${item.gambar}`;
}

function buatKartuWisata(item, basePath = "") {
  const statusSaatIni = tentukanStatus(item);
  const statusClass = statusSaatIni === "Buka" ? "status-buka" : "status-tutup";
  const srcGambar = resolveGambar(item, basePath);
  return `
    <article class="card">
      <div class="card-media">
        ${item.populer ? '<span class="badge">Populer</span>' : ""}
        ${
          srcGambar
            ? `<img src="${srcGambar}" alt="Foto ${item.namaWisata}"
                 onerror="this.replaceWith(Object.assign(document.createElement('span'), {textContent: '${item.ikon}'}))" />`
            : `<span>${item.ikon}</span>`
        }
      </div>
      <div class="card-body">
        <h3>${item.namaWisata}</h3>
        <div class="tag-row">
          <span class="tag">${item.kategori}</span>
          <span class="tag ${statusClass}">${statusSaatIni}</span>
        </div>
        ${buatRatingHTML(item.rating)}
        <p class="card-desc">${item.deskripsi}</p>
        <div class="card-meta">
          <span>📍 ${item.lokasi}</span>
          <span>${formatRupiah(item.hargaTiket)}</span>
        </div>
        <a class="card-link" href="${basePath}pages/detail.html?id=${item.id}">Lihat Detail</a>
      </div>
    </article>
  `;
}

/* ---------------------------------------------------------
   HALAMAN BERANDA: tampilkan destinasi populer + statistik
--------------------------------------------------------- */
async function initBeranda() {
  const grid = document.getElementById("populer-grid");
  if (!grid) return;
  const data = await ambilDataWisata();

  const populer = data.filter((item) => item.populer === true);
  grid.innerHTML = populer.length
    ? populer.map((item) => buatKartuWisata(item)).join("")
    : "<p>Belum ada destinasi populer.</p>";

  const totalWisata = document.getElementById("stat-total");
  const totalBuka = document.getElementById("stat-buka");
  const totalKategori = document.getElementById("stat-kategori");
  if (totalWisata) totalWisata.textContent = data.length;
  if (totalBuka) totalBuka.textContent = data.filter((i) => tentukanStatus(i) === "Buka").length;
  if (totalKategori) {
    const kategoriUnik = [...new Set(data.map((i) => i.kategori))];
    totalKategori.textContent = kategoriUnik.length;
  }
}

/* ---------------------------------------------------------
   HALAMAN DAFTAR: pencarian, filter kategori & status
--------------------------------------------------------- */
async function initDaftar() {
  const grid = document.getElementById("wisata-grid");
  if (!grid) return;

  const data = await ambilDataWisata();
  const inputCari = document.getElementById("cari-wisata");
  const filterKategori = document.getElementById("filter-kategori");
  const filterStatus = document.getElementById("filter-status");
  const resultCount = document.getElementById("result-count");

  function tampilkanData(list) {
    grid.innerHTML = "";
    if (list.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <span class="ikon">🗺️</span>
          <p>Tidak ada destinasi yang cocok dengan pencarian atau filter Anda.</p>
        </div>`;
    } else {
      grid.innerHTML = list.map((item) => buatKartuWisata(item, "../")).join("");
    }
    if (resultCount) {
      resultCount.textContent = `Menampilkan ${list.length} dari ${data.length} destinasi wisata`;
    }
  }

  function terapkanFilter() {
    const kataKunci = inputCari.value.trim().toLowerCase();
    const kategori = filterKategori.value;
    const status = filterStatus.value;

    const hasil = data.filter((item) => {
      const cocokKata =
        item.namaWisata.toLowerCase().includes(kataKunci) ||
        item.lokasi.toLowerCase().includes(kataKunci);
      const cocokKategori = kategori === "semua" || item.kategori === kategori;
      const cocokStatus = status === "semua" || tentukanStatus(item) === status;
      return cocokKata && cocokKategori && cocokStatus;
    });

    tampilkanData(hasil);
  }

  inputCari.addEventListener("input", terapkanFilter);
  filterKategori.addEventListener("change", terapkanFilter);
  filterStatus.addEventListener("change", terapkanFilter);

  tampilkanData(data);
}

/* ---------------------------------------------------------
   HALAMAN DETAIL: ambil id dari query string
--------------------------------------------------------- */
async function initDetail() {
  const wrap = document.getElementById("detail-wrap");
  if (!wrap) return;

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  const data = await ambilDataWisata();
  const item = data.find((w) => w.id === id);

  if (!item) {
    wrap.innerHTML = `
      <div class="empty-state">
        <span class="ikon">😕</span>
        <p>Destinasi wisata tidak ditemukan. Silakan kembali ke
          <a href="daftar.html" style="color:var(--teal); font-weight:600;">daftar wisata</a>.</p>
      </div>`;
    return;
  }

  document.title = `${item.namaWisata} - Portal Wisata Aceh Selatan`;

  const statusSaatIni = tentukanStatus(item);
  const statusClass = statusSaatIni === "Buka" ? "status-buka" : "status-tutup";

  const gambarUtama = resolveGambar(item, "../");
  const mediaHero = gambarUtama
    ? `<img class="detail-hero-media" src="${gambarUtama}" alt="Foto ${item.namaWisata}"
         onerror="this.replaceWith(Object.assign(document.createElement('span'), {className:'ikon-big', textContent:'${item.ikon}'}))" />`
    : `<span class="ikon-big">${item.ikon}</span>`;

  wrap.innerHTML = `
    <div class="detail-hero">
      ${mediaHero}
      <div>
        <h1>${item.namaWisata}</h1>
        <div class="tag-row">
          <span class="tag" style="background:rgba(255,255,255,0.2); color:#fff;">${item.kategori}</span>
          <span class="tag ${statusClass}">${statusSaatIni}</span>
          ${item.populer ? '<span class="tag" style="background:var(--gold); color:var(--navy-deep);">⭐ Populer</span>' : ""}
        </div>
        <div style="margin-top:10px;">${buatRatingHTML(item.rating)}</div>
      </div>
    </div>

    <div class="detail-grid">
      <div>
        <h2>Tentang Destinasi</h2>
        <p>${item.deskripsi}</p>

        <h2>Galeri Sederhana</h2>
        <div class="gallery">
          ${
            Array.isArray(item.galeri) && item.galeri.length > 0
              ? item.galeri
                  .map((foto) => {
                    const srcFoto = resolveGambar({ gambar: foto }, "../");
                    return `<img src="${srcFoto}" alt="Foto ${item.namaWisata}"
                       onerror="this.replaceWith(Object.assign(document.createElement('div'), {textContent:'${item.ikon}'}))" />`;
                  })
                  .join("")
              : gambarUtama
              ? `<img src="${gambarUtama}" alt="Foto ${item.namaWisata}"
                   onerror="this.replaceWith(Object.assign(document.createElement('div'), {textContent:'${item.ikon}'}))" />`
              : `<div>${item.ikon}</div>`
          }
        </div>
      </div>

      <div>
        <h2>Informasi</h2>
        <ul class="info-list">
          <li><span>Lokasi</span><span>${item.lokasi}</span></li>
          <li><span>Jam Buka</span><span>${item.jamBuka}</span></li>
          <li><span>Harga Tiket</span><span>${formatRupiah(item.hargaTiket)}</span></li>
          <li><span>Status Saat Ini</span><span>${statusSaatIni}</span></li>
          <li><span>Rating</span><span>${buatRatingHTML(item.rating)}</span></li>
        </ul>

        <h2 style="margin-top:24px;">Estimasi Biaya</h2>
        <div class="calc-box">
          <div class="field">
            <label for="jumlah-orang">Jumlah Pengunjung</label>
            <input type="number" id="jumlah-orang" min="1" value="1" />
          </div>
          <div class="calc-result" id="calc-result">${formatRupiah(item.hargaTiket)}</div>
        </div>
      </div>
    </div>
  `;

  const inputOrang = document.getElementById("jumlah-orang");
  const hasilCalc = document.getElementById("calc-result");
  inputOrang.addEventListener("input", () => {
    const jumlah = Math.max(1, Number(inputOrang.value) || 1);
    hasilCalc.textContent = formatRupiah(item.hargaTiket * jumlah);
  });
}

/* ---------------------------------------------------------
   HALAMAN FORM: validasi rekomendasi wisata
--------------------------------------------------------- */
function initFormRekomendasi() {
  const form = document.getElementById("form-rekomendasi");
  if (!form) return;

  const deskripsiInput = document.getElementById("deskripsi");
  const charCount = document.getElementById("char-count");

  if (deskripsiInput && charCount) {
    deskripsiInput.addEventListener("input", () => {
      charCount.textContent = `${deskripsiInput.value.trim().length} / 20 karakter minimum`;
    });
  }

  function tampilkanError(fieldId, pesan) {
    const field = document.getElementById(fieldId);
    const errorEl = document.getElementById(`error-${fieldId}`);
    field.closest(".field").classList.toggle("has-error", Boolean(pesan));
    if (errorEl) errorEl.textContent = pesan || "";
  }

  function validasiForm() {
    let valid = true;

    const nama = document.getElementById("nama-pengirim").value.trim();
    const namaWisata = document.getElementById("nama-wisata").value.trim();
    const kategori = document.getElementById("kategori-wisata").value;
    const lokasi = document.getElementById("lokasi-wisata").value.trim();
    const deskripsi = document.getElementById("deskripsi").value.trim();

    if (!nama) {
      tampilkanError("nama-pengirim", "Nama pengirim wajib diisi.");
      valid = false;
    } else {
      tampilkanError("nama-pengirim", "");
    }

    if (!namaWisata) {
      tampilkanError("nama-wisata", "Nama wisata wajib diisi.");
      valid = false;
    } else {
      tampilkanError("nama-wisata", "");
    }

    if (!kategori) {
      tampilkanError("kategori-wisata", "Kategori wisata wajib dipilih.");
      valid = false;
    } else {
      tampilkanError("kategori-wisata", "");
    }

    if (!lokasi) {
      tampilkanError("lokasi-wisata", "Lokasi wajib diisi.");
      valid = false;
    } else {
      tampilkanError("lokasi-wisata", "");
    }

    if (deskripsi.length < 20) {
      tampilkanError("deskripsi", `Deskripsi minimal 20 karakter (saat ini ${deskripsi.length}).`);
      valid = false;
    } else {
      tampilkanError("deskripsi", "");
    }

    return { valid, nama, namaWisata, kategori, lokasi, deskripsi };
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const hasil = validasiForm();
    const confirmationBox = document.getElementById("confirmation-box");

    if (!hasil.valid) {
      confirmationBox.classList.remove("show");
      return;
    }

    document.getElementById("conf-nama").textContent = hasil.nama;
    document.getElementById("conf-wisata").textContent = hasil.namaWisata;
    document.getElementById("conf-kategori").textContent = hasil.kategori;
    document.getElementById("conf-lokasi").textContent = hasil.lokasi;
    document.getElementById("conf-deskripsi").textContent = hasil.deskripsi;

    confirmationBox.classList.add("show");
    confirmationBox.scrollIntoView({ behavior: "smooth", block: "center" });
    form.reset();
    if (charCount) charCount.textContent = "0 / 20 karakter minimum";
  });
}

/* ---------------------------------------------------------
   HALAMAN GALERI: tampilan galeri sederhana seluruh destinasi
--------------------------------------------------------- */
async function initGaleri() {
  const wrap = document.getElementById("galeri-wisata");
  if (!wrap) return;

  const data = await ambilDataWisata();

  wrap.innerHTML = data
    .map((item) => {
      const srcGambar = resolveGambar(item, "../");
      const media = srcGambar
        ? `<img src="${srcGambar}" alt="Foto ${item.namaWisata}"
             onerror="this.replaceWith(Object.assign(document.createElement('div'), {className:'galeri-fallback', textContent:'${item.ikon}'}))" />`
        : `<div class="galeri-fallback">${item.ikon}</div>`;

      return `
        <a href="detail.html?id=${item.id}" class="galeri-item">
          ${media}
          <span class="galeri-caption">${item.namaWisata}</span>
        </a>`;
    })
    .join("");
}

/* ---------------------------------------------------------
   INISIALISASI
--------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initDarkMode();
  initBeranda();
  initDaftar();
  initDetail();
  initFormRekomendasi();
  initGaleri();
});