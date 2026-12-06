# DuoSave: Prompt Bertahap untuk AI Coding Agent

Dokumen ini dipakai untuk membangun **DuoSave** (pencatat pengeluaran + tabungan bersama pasangan) secara bertahap di Antigravity atau AI coding agent lain.

## Cara pakai

1. Simpan **Bagian 0 (Master Brief)** sebagai file aturan proyek (misalnya `RULES.md` di root repo), atau tempel di awal setiap sesi baru. Agent harus selalu membacanya.
2. Jalankan **tahap 1 sampai 11 satu per satu**. Jangan gabungkan tahap. Tempel hanya blok prompt tahap yang sedang dikerjakan.
3. Setelah tiap tahap, jalankan checklist **Verifikasi**. Kalau ada yang gagal, perbaiki dulu sebelum lanjut.
4. Di **tahap 5**, lampirkan gambar referensi desain (kumpulan layar aplikasi keuangan hijau) ke agent.

---

## BAGIAN 0: MASTER BRIEF (wajib dibaca di setiap tahap)

### Konteks

Kamu membangun **DuoSave**, aplikasi web full-stack untuk tugas UTS mata kuliah Pemrograman Berbasis Platform. Dua orang (pasangan) mencatat pengeluaran harian dan menabung bersama untuk target tertentu (contoh: "Liburan ke Bali").

### Ketentuan tugas yang HARUS dipenuhi

| Ketentuan | Implementasi |
|---|---|
| Proyek individu, full-stack sederhana | Satu repo, folder `backend/` dan `frontend/` |
| Front-end React, minimal 3 komponen | React + Vite, 10+ komponen reusable |
| Back-end Express + MongoDB | Express 4 + Mongoose 8 |
| Minimal 3 operasi CRUD pada satu entitas | Entitas utama **Transaction** punya CRUD lengkap (4 operasi). Entitas **Goal** juga CRUD lengkap |
| UI responsif mobile & desktop | Mobile-first, tetap rapi di tablet dan desktop |
| API dikonsumsi dengan fetch/axios | Axios lewat satu instance di `services/api.js` |
| README berisi cara install & run | Dibuat di tahap 11 |

Rubrik penilaian: kelengkapan CRUD 30, integrasi FE-BE 25, UI/UX 20, struktur kode 15, dokumentasi & demo 10. Prioritaskan **stabil, rapi, dan konsisten** di atas fitur banyak.

### Tech stack (TIDAK BOLEH diganti)

**Frontend:** React 18, Vite, React Router v6, Axios, Tailwind CSS v3.4 (konfigurasi di `tailwind.config.js`), lucide-react (ikon), Recharts (grafik), react-hot-toast (notifikasi). Bahasa: **JavaScript**, bukan TypeScript.

**Backend:** Node.js 18+, Express 4, Mongoose 8, cors, dotenv, nodemon (dev). Pakai **ES Modules** (`"type": "module"`) di kedua sisi.

**Database:** MongoDB (lokal atau Atlas), koneksi lewat `MONGO_URI` di `.env`.

### Dilarang

- Menambah autentikasi/login, Redux, TypeScript, UI kit (MUI, Chakra, Ant, shadcn), atau library di luar daftar di atas tanpa izin.
- Data dummy hardcode di frontend. Semua data harus dari API dan tersimpan di MongoDB.
- `alert()`, `confirm()`, `prompt()` bawaan browser.
- Lorem ipsum atau teks placeholder generik. Semua teks UI berbahasa Indonesia yang natural.
- Fitur di luar scope (investasi, kartu kredit, kirim/terima uang, upload struk, notifikasi push).

### Struktur repo target

```
duosave/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── models/        Transaction.js, Goal.js
│   │   ├── controllers/   transactionController.js, goalController.js, summaryController.js
│   │   ├── routes/        transactionRoutes.js, goalRoutes.js, summaryRoutes.js
│   │   ├── middleware/    errorHandler.js, validateObjectId.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/    AppShell.jsx, BottomNav.jsx, SideNav.jsx, PageHeader.jsx
│   │   │   ├── ui/        Button.jsx, Modal.jsx, ConfirmDialog.jsx, Segmented.jsx,
│   │   │   │              ProgressBar.jsx, EmptyState.jsx, Skeleton.jsx, CategoryIcon.jsx
│   │   │   ├── transactions/  TransactionForm.jsx, TransactionList.jsx, TransactionItem.jsx
│   │   │   ├── goals/     GoalCard.jsx, GoalForm.jsx
│   │   │   └── dashboard/ BalanceCard.jsx, StatCard.jsx, CategoryDonut.jsx
│   │   ├── pages/         Dashboard.jsx, Transactions.jsx, Goals.jsx, Insights.jsx
│   │   ├── services/      api.js, transactionService.js, goalService.js, summaryService.js
│   │   ├── hooks/         useFetch.js
│   │   ├── utils/         format.js, constants.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── tailwind.config.js
│   └── package.json
├── README.md
└── RULES.md
```

### Model data

**Transaction**

| Field | Tipe | Aturan |
|---|---|---|
| type | String | enum `expense` \| `saving`, wajib |
| amount | Number | wajib, > 0 |
| category | String | wajib, salah satu dari daftar kategori |
| note | String | opsional, maks 120 karakter, trim |
| date | Date | default hari ini |
| by | String | enum `Aku` \| `Pasangan`, wajib |
| goal | ObjectId (ref Goal) | opsional, hanya bermakna untuk `saving`, untuk `expense` dipaksa `null` |
| timestamps | | createdAt, updatedAt |

**Goal**

| Field | Tipe | Aturan |
|---|---|---|
| title | String | wajib, trim, 3-60 karakter |
| targetAmount | Number | wajib, > 0 |
| deadline | Date | wajib |
| timestamps | | createdAt, updatedAt |

Progres goal **dihitung dari transaksi** (tidak disimpan sebagai field).

**Kategori** (simpan di `constants.js` frontend dan validasi di backend):
`Makan & Minum`, `Transport`, `Belanja`, `Tagihan`, `Hiburan`, `Kesehatan`, `Lainnya` untuk `expense`; `Tabungan` untuk `saving`.

### Kontrak API

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/transactions` | Query opsional: `type`, `by`, `month` (format `YYYY-MM`), `goal`. Urut `date` desc lalu `createdAt` desc |
| GET | `/api/transactions/:id` | Detail |
| POST | `/api/transactions` | Tambah, status 201 |
| PUT | `/api/transactions/:id` | Ubah, validasi dijalankan (`runValidators: true`) |
| DELETE | `/api/transactions/:id` | Hapus |
| GET | `/api/goals` | Daftar + progres (lihat di bawah) |
| POST | `/api/goals` | Tambah, status 201 |
| PUT | `/api/goals/:id` | Ubah |
| DELETE | `/api/goals/:id` | Hapus goal, lalu `updateMany` transaksi terkait menjadi `goal: null` |
| GET | `/api/summary?month=YYYY-MM` | Data agregat dashboard |

Bentuk objek goal di `GET /api/goals`:
```json
{
  "_id": "...", "title": "Liburan ke Bali", "targetAmount": 10000000, "deadline": "2027-03-01T00:00:00.000Z",
  "saved": 4200000, "remaining": 5800000, "percent": 42, "daysLeft": 85,
  "contributions": { "Aku": 2500000, "Pasangan": 1700000 }
}
```

Bentuk `GET /api/summary`:
```json
{
  "month": "2026-12",
  "totalExpense": 1850000, "totalSaving": 700000,
  "totalSavedAllTime": 6900000,
  "savingByPerson": { "Aku": 4000000, "Pasangan": 2900000 },
  "expenseByCategory": [{ "category": "Makan & Minum", "total": 820000, "percent": 44 }]
}
```

Format error seragam: `{ "message": "teks ramah", "errors": { "field": "pesan" } }` dengan status 400/404/500.

### Design system (acuan dari gambar referensi)

Gaya: **aplikasi finansial modern, bersih, dominan hijau zamrud tua**, kartu putih berlekuk lembut, ikon kategori dalam kotak berwarna pastel, navigasi bawah 4 tab. Hindari kesan template AI.

**Warna (daftarkan sebagai token di `tailwind.config.js`)**

| Token | Hex | Pemakaian |
|---|---|---|
| `brand-900` | `#0B3B2E` | Teks di atas mint, gradien kartu saldo (ujung gelap) |
| `brand-700` | `#136149` | Kartu saldo/hero, tombol utama hover |
| `brand-600` | `#1A7A5A` | Tombol utama, tab aktif, link |
| `brand-500` | `#22936B` | Progress bar, grafik |
| `brand-100` | `#DDF1E8` | Chip aktif, tint ikon tabungan |
| `brand-50` | `#EFF8F4` | Kartu tip, latar lembut |
| `canvas` | `#F3F7F5` | Latar aplikasi |
| `surface` | `#FFFFFF` | Kartu |
| `line` | `#E3EBE7` | Border dan pemisah |
| `ink` | `#10211B` | Teks utama |
| `ink-muted` | `#64766E` | Teks sekunder |
| `ink-subtle` | `#93A39C` | Placeholder, label kecil |
| `income` | `#1E9D6B` | Nominal tabungan (+) |
| `danger` | `#D9534F` | Hapus, error |
| `warning` | `#E0A21B` | Peringatan deadline dekat |

Warna kategori (kotak ikon 40px, latar pastel + ikon warna tua): Makan & Minum coral, Transport indigo, Belanja amber, Tagihan teal, Hiburan violet, Kesehatan rose, Lainnya slate, Tabungan hijau brand. Violet/indigo hanya muncul sebagai tint kategori, **bukan** warna UI utama.

**Tipografi:** Plus Jakarta Sans (Google Fonts, bobot 400/500/600/700), fallback `system-ui, sans-serif`. Semua nominal pakai `tabular-nums`. Skala: judul halaman 24/28 semibold, judul kartu 16 semibold, body 14-15, label kecil 12 medium. Nominal besar di kartu saldo 32-36 bold.

**Bentuk & jarak**
- Kartu: `rounded-2xl` (16-20px), padding 16-20px, tanpa border tebal, border `line` 1px tipis atau shadow sangat lembut: `0 1px 2px rgba(16,33,27,.04), 0 8px 24px rgba(16,33,27,.06)`.
- Tombol utama: pill penuh (`rounded-full`), tinggi 48px, hijau `brand-600`, teks putih semibold. Tombol sekunder: outline `line`.
- Kotak ikon: 40x40, `rounded-xl`.
- Skala spasi hanya kelipatan 4 (4, 8, 12, 16, 20, 24, 32). Jangan pakai nilai acak.
- Target sentuh minimal 44x44px.

**Anti "AI slop" (aturan keras)**
- Tidak ada gradien ungu/biru-ungu, glassmorphism berlebihan, glow, atau shadow tebal berlapis.
- Tidak ada emoji sebagai ikon. Pakai lucide-react dengan `strokeWidth={1.75}` konsisten.
- Satu warna aksen (hijau). Jangan tambah warna dekoratif.
- Tidak ada animasi pamer. Transisi hanya 150-200ms untuk hover, tekan, buka/tutup sheet, dan lebar progress bar.
- Teks UI spesifik dan manusiawi ("Belum ada transaksi bulan ini", bukan "No data found"). Tidak ada kata "Welcome to the future of...".
- Hirarki jelas: satu elemen paling menonjol per layar (kartu saldo di Beranda).
- Spacing dan radius konsisten di semua halaman.

**Responsif (mobile-first)**

| Lebar | Layout |
|---|---|
| < 640px (HP, prioritas utama) | Satu kolom, bottom nav 4 tab (tinggi 64px + `env(safe-area-inset-bottom)`), form tampil sebagai **bottom sheet** |
| 640-1023px (tablet) | Konten max 720px terpusat, grid 2 kolom untuk kartu target dan stat, bottom nav tetap, form tampil sebagai dialog terpusat |
| >= 1024px (desktop) | **Sidebar kiri** 248px menggantikan bottom nav, konten max 1120px, Beranda memakai grid 12 kolom (kartu saldo dan stat di atas, transaksi terbaru dan target berdampingan) |

Uji di lebar 360, 390, 768, 1024, 1440. Tidak boleh ada scroll horizontal di halaman mana pun.

### Teks dan format

- Mata uang: `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })`.
- Tanggal: `6 Des 2026`; di daftar transaksi dikelompokkan "Hari ini", "Kemarin", lalu tanggal.
- Nama pelaku: "Aku" dan "Pasangan", ditampilkan sebagai avatar inisial bulat kecil (A / P) dengan warna berbeda.

### Cara kerja agent

1. Kerjakan **hanya tahap yang diminta**. Jangan melompat ke tahap berikutnya.
2. Sebelum menulis kode, sebutkan singkat file apa saja yang akan dibuat/diubah.
3. Setelah selesai, jalankan perintah verifikasi dan laporkan hasilnya apa adanya, termasuk yang gagal.
4. Kode ringkas, penamaan jelas, komentar hanya untuk logika yang tidak jelas. Satu tanggung jawab per file.

---

## TAHAP 1: Setup proyek dan koneksi database

**Tujuan:** kerangka repo, backend bisa jalan dan terhubung ke MongoDB.

**Kerjakan:**
1. Buat struktur folder sesuai Master Brief. Inisialisasi `backend/` (`npm init`, `"type": "module"`), instal `express mongoose cors dotenv` dan `nodemon` (dev). Script: `dev` (nodemon), `start`, `seed`.
2. `config/db.js`: fungsi `connectDB()` memakai `mongoose.connect(process.env.MONGO_URI)`, log sukses/gagal, `process.exit(1)` bila gagal.
3. `server.js`: Express, `cors()`, `express.json()`, route kesehatan `GET /api/health` mengembalikan `{ status: "ok" }`, pasang `errorHandler` di akhir, listen di `PORT` (default 5000).
4. `.env.example`: `PORT=5000` dan `MONGO_URI=mongodb://127.0.0.1:27017/duosave`.
5. `.gitignore` di root (node_modules, .env, dist).

**Verifikasi:**
- [ ] `npm run dev` berjalan tanpa error dan log "MongoDB terhubung".
- [ ] `GET http://localhost:5000/api/health` mengembalikan `{ "status": "ok" }`.

---

## TAHAP 2: Model dan validasi backend

**Tujuan:** skema Mongoose sesuai Master Brief.

**Kerjakan:**
1. `models/Transaction.js` dan `models/Goal.js` sesuai tabel model data, termasuk pesan validasi berbahasa Indonesia ("Nominal harus lebih dari 0").
2. Di Transaction: hook `pre('validate')` yang memaksa `goal = null` jika `type === 'expense'`, dan memvalidasi kategori sesuai tipe (`Tabungan` hanya untuk `saving`).
3. Index pada `date` (desc) dan `goal`.
4. `middleware/validateObjectId.js`: tolak `:id` yang bukan ObjectId valid dengan 400.
5. `middleware/errorHandler.js`: ubah `ValidationError` Mongoose menjadi `{ message, errors }` status 400, `CastError` menjadi 400, sisanya 500 tanpa membocorkan stack di production.

**Verifikasi:**
- [ ] Server tetap jalan. Model bisa diimpor tanpa error.

---

## TAHAP 3: CRUD Transaction dan Goal (backend)

**Tujuan:** seluruh endpoint CRUD berfungsi.

**Kerjakan:**
1. `transactionController.js`: `list` (filter `type`, `by`, `month` dengan rentang tanggal awal-akhir bulan, `goal`), `getOne`, `create`, `update` (`new: true, runValidators: true`), `remove`. Tidak ditemukan mengembalikan 404 `{ message: "Transaksi tidak ditemukan" }`.
2. Saat `create`/`update` transaksi `saving` dengan `goal`, pastikan goal itu ada, jika tidak 400.
3. `goalController.js`: `list` (hitung `saved`, `remaining`, `percent` yang dibatasi 0-100 untuk tampilan tetapi sertakan `saved` apa adanya, `daysLeft` bisa negatif bila lewat, `contributions` per orang, memakai satu `aggregate` atau satu query agregasi, bukan N+1), `create`, `update`, `remove` (lalu `Transaction.updateMany({ goal: id }, { goal: null })`).
4. Routes dengan `validateObjectId` untuk semua route ber-`:id`. Pasang di `server.js` pada `/api/transactions` dan `/api/goals`.

**Verifikasi (Postman/Thunder Client atau curl):**
- [ ] POST transaksi valid mengembalikan 201. Nominal 0 atau negatif mengembalikan 400 dengan pesan.
- [ ] GET daftar dengan `?type=saving&by=Aku&month=2026-12` memfilter benar.
- [ ] PUT mengubah data, DELETE menghapus, ID tidak ada mengembalikan 404.
- [ ] Buat goal, setor 2 transaksi `saving`, `GET /api/goals` menampilkan `saved`, `percent`, `contributions` benar.
- [ ] Hapus goal: transaksi terkait tetap ada dengan `goal: null`.

---

## TAHAP 4: Summary API dan seed data

**Tujuan:** data agregat dashboard dan data demo yang realistis.

**Kerjakan:**
1. `summaryController.js` + route `GET /api/summary?month=YYYY-MM` (default bulan berjalan) sesuai bentuk di Master Brief. Gunakan `aggregate`. `percent` kategori dibulatkan, jumlahnya boleh selisih 1 karena pembulatan.
2. `seed.js` (`npm run seed`): hapus data lama, isi 2 goal ("Liburan ke Bali" target 10.000.000 deadline sekitar 3 bulan dari sekarang; "Dana Darurat" target 15.000.000) dan 25-30 transaksi 2 bulan terakhir dengan nominal realistis rupiah (kopi 22.000-35.000, makan 25.000-90.000, ojek 12.000-40.000, listrik 250.000-450.000, setoran tabungan 250.000-1.000.000 bergantian Aku/Pasangan). Catatan natural: "Kopi pagi", "Token listrik", "Nonton bioskop", dst.

**Verifikasi:**
- [ ] `npm run seed` sukses dan data terlihat di MongoDB Compass.
- [ ] `GET /api/summary` mengembalikan angka yang cocok dengan penjumlahan manual dari data seed.

---

## TAHAP 5: Setup frontend dan design system

> **Lampirkan gambar referensi desain ke agent pada tahap ini.** Ikuti gaya visualnya (warna hijau zamrud, kartu putih lembut, kotak ikon pastel, bottom nav, segmented tabs, donut/bar chart). **Jangan** menyalin fitur yang tidak ada di scope (investasi, kartu, kirim/terima, profil).

**Tujuan:** proyek React siap dengan token desain dan komponen UI dasar.

**Kerjakan:**
1. Buat `frontend/` dengan Vite (template React JavaScript). Instal `react-router-dom axios lucide-react recharts react-hot-toast` dan `tailwindcss@3 postcss autoprefixer`. Inisialisasi Tailwind v3.
2. `tailwind.config.js`: daftarkan seluruh token warna, `fontFamily.sans` Plus Jakarta Sans, `boxShadow.card`, `borderRadius` yang dipakai. Muat font di `index.html`. Di `index.css`: `body` memakai `canvas`, teks `ink`, `antialiased`, utility `.tabular` untuk `tabular-nums`.
3. `.env.example`: `VITE_API_URL=http://localhost:5000/api`.
4. `services/api.js`: instance axios dengan `baseURL` dari env, interceptor respons yang mengubah error menjadi `Error` berisi `message` dari server (atau pesan umum "Tidak dapat terhubung ke server").
5. `utils/format.js`: `formatRupiah`, `formatDate`, `formatDateGroup` ("Hari ini"/"Kemarin"/tanggal), `greeting()` ("Selamat pagi/siang/sore/malam" menurut jam). `utils/constants.js`: daftar kategori, peta kategori ke ikon lucide dan warna tint, daftar pelaku.
6. Komponen `ui/`: `Button` (varian primary pill, secondary, danger, ukuran, state loading), `Modal` (bottom sheet di mobile, dialog terpusat di `md+`, tutup via Esc dan klik latar, fokus terkunci, scroll body terkunci), `ConfirmDialog`, `Segmented` (tab pill seperti "Minggu/Bulan/Tahun" di referensi), `ProgressBar`, `EmptyState`, `Skeleton`, `CategoryIcon`.
7. `hooks/useFetch.js`: mengelola `data`, `loading`, `error`, `refetch`.
8. Halaman `/` sementara menampilkan galeri kecil semua komponen UI untuk dicek visual (hapus di tahap 6).

**Verifikasi:**
- [ ] `npm run dev` jalan. Font, warna, dan radius sesuai token.
- [ ] Modal tampil sebagai bottom sheet di lebar 390 dan dialog di lebar 768.

---

## TAHAP 6: App shell dan navigasi

**Tujuan:** kerangka halaman responsif.

**Kerjakan:**
1. `App.jsx` dengan React Router: `/` Beranda, `/transaksi`, `/target`, `/ringkasan`, dan route 404 yang rapi. `<Toaster />` dari react-hot-toast dengan gaya sesuai token (radius, font, posisi atas tengah).
2. `AppShell`: di bawah 1024px render `BottomNav` (4 tab: Beranda, Transaksi, Target, Ringkasan; ikon lucide + label 11-12px; tab aktif `brand-600` dengan indikator kecil, bukan blok besar). Di `lg+` render `SideNav` (logo teks "DuoSave" dengan ikon daun/dompet sederhana, daftar menu vertikal, item aktif berlatar `brand-50`).
3. Konten memakai padding bawah cukup agar tidak tertutup bottom nav. Hormati `safe-area-inset-bottom`.
4. `PageHeader`: judul halaman, subjudul opsional, slot aksi di kanan.

**Verifikasi:**
- [ ] Navigasi antar 4 halaman bekerja di semua lebar. Tidak ada scroll horizontal.
- [ ] Bottom nav hilang dan sidebar muncul di >= 1024px.

---

## TAHAP 7: Halaman Transaksi (CRUD penuh)

**Tujuan:** Create, Read, Update, Delete transaksi dari UI, terhubung ke API.

**Kerjakan:**
1. `transactionService.js`: `list(params)`, `getOne`, `create`, `update`, `remove`.
2. `Transactions.jsx`: `PageHeader` dengan tombol "Tambah" (di mobile berupa tombol bulat melayang di atas bottom nav, di desktop tombol biasa di header). Filter: `Segmented` Semua / Pengeluaran / Tabungan, dropdown orang (Semua/Aku/Pasangan), pemilih bulan (`input type="month"` bergaya konsisten). Filter mengubah query ke API.
3. `TransactionList` mengelompokkan per tanggal. `TransactionItem`: kotak ikon kategori, catatan (atau nama kategori jika catatan kosong), kategori + avatar pelaku, nominal di kanan (`-Rp...` hitam untuk pengeluaran, `+Rp...` hijau untuk tabungan), menu aksi Edit dan Hapus (ikon pensil dan tempat sampah, target sentuh 44px; jangan hanya mengandalkan hover).
4. `TransactionForm` (satu komponen, mode tambah/edit): toggle tipe (Pengeluaran/Tabungan), input nominal besar dengan pemformatan ribuan saat mengetik (nilai yang dikirim tetap angka), kategori sebagai grid chip berikon (kategori `Tabungan` otomatis untuk tipe tabungan), pilih target (hanya tampil untuk tabungan, ambil dari `GET /api/goals`), tanggal, catatan, pilih pelaku (2 tombol segmented dengan avatar). Validasi sisi klien dengan pesan di bawah field dan tombol simpan menampilkan loading. Mode edit mengisi form dari data transaksi.
5. Hapus lewat `ConfirmDialog` ("Hapus transaksi ini? Tindakan ini tidak bisa dibatalkan.").
6. Toast sukses/gagal untuk setiap aksi. Daftar memakai `Skeleton` saat loading, `EmptyState` saat kosong ("Belum ada transaksi bulan ini" + tombol tambah), dan pesan error dengan tombol "Coba lagi".

**Verifikasi (jalankan manual, semua harus lolos):**
- [ ] Tambah transaksi, muncul di daftar, dan ada di MongoDB.
- [ ] Edit mengubah data. Hapus meminta konfirmasi lalu data hilang.
- [ ] Filter tipe, orang, bulan memberi hasil benar. Refresh halaman: data tetap ada.
- [ ] Matikan backend: muncul pesan error ramah, bukan layar kosong.
- [ ] Form dan daftar nyaman dipakai di lebar 360.

---

## TAHAP 8: Halaman Target Tabungan (CRUD penuh)

**Tujuan:** CRUD goal plus setoran cepat.

**Kerjakan:**
1. `goalService.js`: `list`, `create`, `update`, `remove`.
2. `Goals.jsx`: header dengan tombol "Target baru". Grid 1 kolom (mobile), 2 kolom (`md`), 2-3 kolom (`lg`).
3. `GoalCard`: judul, ikon tabungan, `ProgressBar` dengan persentase, "Terkumpul Rp X dari Rp Y", sisa hari ("85 hari lagi", merah/kuning bila kurang dari 14 hari, "Lewat 3 hari" bila lewat), kontribusi Aku dan Pasangan (dua avatar + nominal), label "Tercapai" bila `saved >= targetAmount` (bar tetap maksimum 100%). Tombol utama "Setor" membuka `TransactionForm` dengan tipe tabungan dan goal terisi otomatis. Menu Edit dan Hapus.
4. `GoalForm` (tambah/edit): judul, target (diformat ribuan), deadline. Deadline tidak boleh lampau saat membuat baru.
5. Hapus goal lewat `ConfirmDialog` dengan teks yang menjelaskan: "Setoran yang sudah tercatat tetap tersimpan sebagai tabungan tanpa target."
6. Setelah setor/edit/hapus, data kartu diperbarui tanpa reload halaman.

**Verifikasi:**
- [ ] Buat, edit, hapus goal berhasil dan persisten.
- [ ] Setor sebagai Aku dan Pasangan: progress dan kontribusi bertambah benar.
- [ ] Edit target lebih kecil dari yang terkumpul: tampil "Tercapai", bar 100%.
- [ ] Hapus goal: transaksi tetap ada di halaman Transaksi.

---

## TAHAP 9: Beranda (Dashboard)

**Tujuan:** ringkasan yang jadi layar pertama dan paling mengesankan, mengikuti gaya referensi.

**Kerjakan:**
1. `summaryService.js` dan `Dashboard.jsx` memakai `GET /api/summary` (bulan berjalan) + `GET /api/transactions?month=...` (5 terbaru) + `GET /api/goals`.
2. Header: sapaan `greeting()` dan judul "Keuangan Kita", di kanan dua avatar inisial (Aku, Pasangan) bertumpuk.
3. `BalanceCard` (elemen paling menonjol, kartu hijau gelap `brand-700` ke `brand-900` gradien halus, sudut 20px): label "Total tabungan bersama", nominal besar `totalSavedAllTime`, baris kecil "+Rp X bulan ini", lalu dua chip kontribusi (Aku: Rp ..., Pasangan: Rp ...). Tanpa gambar kartu kredit.
4. Baris aksi cepat 4 tombol bulat berlabel (seperti referensi): "Pengeluaran" (membuka form tipe pengeluaran), "Setor" (form tabungan), "Target baru", "Ringkasan" (ke halaman Ringkasan).
5. Dua `StatCard`: "Pengeluaran bulan ini" dan "Tabungan bulan ini".
6. Bagian "Transaksi terbaru" (5 item memakai `TransactionItem`, link "Lihat semua") dan "Target tabungan" (kartu ringkas dengan progress, scroll horizontal di mobile dengan `snap`, grid di desktop).
7. Layout desktop (>= 1024px): grid 12 kolom, `BalanceCard` + stat di kiri atas, transaksi terbaru dan target berdampingan di bawahnya.
8. Setelah menambah transaksi lewat aksi cepat, seluruh data Beranda diperbarui.

**Verifikasi:**
- [ ] Angka di Beranda cocok dengan data di halaman Transaksi dan Target.
- [ ] Tampilan mengikuti nuansa referensi di 390px dan tertata baik di 1440px.
- [ ] State loading (skeleton), kosong, dan error semuanya ada.

---

## TAHAP 10: Halaman Ringkasan (analitik)

> Tahap ini bernilai tambah. Kalau waktu mepet, **lewati** dan hapus tab "Ringkasan" dari nav (atau arahkan aksi cepat ke Transaksi).

**Kerjakan:**
1. `Insights.jsx` dengan `Segmented` pemilih bulan (bulan ini / bulan lalu / pilih bulan).
2. `CategoryDonut` (Recharts `PieChart` donat): pengeluaran per kategori memakai warna tint kategori, nominal total di tengah, daftar legenda di bawah berisi ikon kategori, nama, persen, dan nominal (seperti "Spending Breakdown" di referensi).
3. Kartu "Kontribusi tabungan": dua bar horizontal Aku vs Pasangan dengan persentase.
4. Kartu tip hijau lembut (`brand-50`) berisi satu kalimat yang dihitung dari data, misalnya kategori terbesar bulan ini ("Pengeluaran terbesar bulan ini: Makan & Minum, 44%"). Teks dihasilkan dari data, bukan tulisan statis.
5. Grafik responsif (`ResponsiveContainer`), tooltip berformat rupiah, tanpa animasi berlebihan.

**Verifikasi:**
- [ ] Angka donat sama dengan `GET /api/summary`.
- [ ] Bulan tanpa data menampilkan `EmptyState`, bukan grafik rusak.

---

## TAHAP 11: Polesan, uji responsif, dan README

**Tujuan:** siap dikumpulkan.

**Kerjakan:**
1. **Audit responsif** di 360, 390, 768, 1024, 1440: tidak ada scroll horizontal, teks tidak terpotong, tombol >= 44px, modal bisa discroll bila panjang, bottom nav tidak menutupi konten.
2. **Audit konsistensi**: semua radius, spasi, ukuran font, dan warna hanya dari token. Hapus warna/hardcode di luar token.
3. **Aksesibilitas dasar**: `aria-label` pada tombol ikon, fokus terlihat, kontras teks memadai, modal punya `role="dialog"` dan `aria-modal`.
4. **Pembersihan**: hapus galeri komponen sementara, `console.log`, file tak terpakai, dan impor yang tidak dipakai.
5. **README.md** (bahasa Indonesia) berisi: deskripsi singkat, daftar fitur, tech stack, struktur folder, prasyarat (Node 18+, MongoDB), langkah instalasi dan menjalankan (clone, `cd backend && npm install`, salin `.env.example` ke `.env` dan isi `MONGO_URI`, `npm run seed`, `npm run dev`; lalu `cd frontend && npm install`, salin `.env.example`, `npm run dev`), tabel endpoint API, catatan keputusan (penghapusan goal melepas transaksi, progres dihitung dari transaksi, tanpa autentikasi), dan bagian "Cara demo".
6. Tambahkan skrip root opsional: `README` menyebut dua terminal (backend `:5000`, frontend `:5173`).

**Verifikasi akhir (checklist rubrik):**
- [ ] **CRUD (30):** Transaction dan Goal masing-masing Create, Read, Update, Delete berfungsi dari UI.
- [ ] **Integrasi (25):** semua data lewat axios ke Express, tersimpan di MongoDB, tidak ada data hardcode.
- [ ] **UI/UX (20):** responsif HP/tablet/desktop, loading, error, kosong, toast, konfirmasi hapus, konsisten.
- [ ] **Struktur kode (15):** routes/controllers/models terpisah, components/pages/services terpisah.
- [ ] **Dokumentasi & demo (10):** README bisa diikuti dari nol di mesin bersih.
- [ ] Clone ulang ke folder baru, ikuti README apa adanya: aplikasi berjalan.

---

## Naskah video demo (target 2:30, maksimal 3:00)

| Waktu | Isi |
|---|---|
| 0:00-0:10 | Nama proyek, tech stack (React, Express, MongoDB) |
| 0:10-0:30 | Tur Beranda: saldo, kontribusi, target, transaksi terbaru |
| 0:30-1:10 | Transaksi: **tambah**, lihat daftar + filter, **edit**, **hapus** (tunjukkan konfirmasi) |
| 1:10-1:50 | Target: **buat** target, **setor** sebagai Aku lalu Pasangan, progress naik, **edit** target, **hapus** target |
| 1:50-2:10 | Ringkasan: donat kategori dan kontribusi |
| 2:10-2:25 | Mode HP lewat DevTools responsive (390px), lalu lebar desktop |
| 2:25-2:30 | Sekilas MongoDB Compass sebagai bukti data tersimpan |

Siapkan data seed dan latihan sekali sebelum merekam.

---

## Prompt perbaikan (pakai bila hasil agent melenceng)

- **Terlalu generik:** "Tampilan terlihat seperti template umum. Cocokkan dengan gambar referensi: hijau zamrud `brand-700`, kartu putih `rounded-2xl` bershadow lembut, kotak ikon kategori pastel, tipografi Plus Jakarta Sans. Hapus semua gradien dan warna di luar token."
- **Tidak responsif:** "Di lebar 360 ada elemen yang terpotong/scroll horizontal. Perbaiki dengan layout mobile-first, jangan pakai lebar tetap dalam px untuk kontainer."
- **Keluar scope:** "Hapus fitur X. Ikuti Master Brief, bagian Dilarang."
- **Kode berantakan:** "Pisahkan logika ke `services/` dan `hooks/`, komponen hanya mengurus tampilan. Satu tanggung jawab per file sesuai struktur repo target."
