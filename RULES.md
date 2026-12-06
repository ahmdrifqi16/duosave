# RULES.md — DuoSave Master Brief

## Konteks

Kamu membangun **DuoSave**, aplikasi web full-stack untuk tugas UTS mata kuliah Pemrograman Berbasis Platform. Dua orang (pasangan) mencatat pengeluaran harian dan menabung bersama untuk target tertentu (contoh: "Liburan ke Bali").

## Ketentuan tugas yang HARUS dipenuhi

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

## Tech stack (TIDAK BOLEH diganti)

- **Frontend:** React 18, Vite, React Router v6, Axios, Tailwind CSS v3.4 (konfigurasi di `tailwind.config.js`), lucide-react (ikon), Recharts (grafik), react-hot-toast (notifikasi). Bahasa: **JavaScript**, bukan TypeScript.
- **Backend:** Node.js 18+, Express 4, Mongoose 8, cors, dotenv, nodemon (dev). Pakai **ES Modules** (`"type": "module"`) di kedua sisi.
- **Database:** MongoDB (lokal atau Atlas), koneksi lewat `MONGO_URI` di `.env`.

## Dilarang

- Menambah autentikasi/login, Redux, TypeScript, UI kit (MUI, Chakra, Ant, shadcn), atau library di luar daftar di atas tanpa izin.
- Data dummy hardcode di frontend. Semua data harus dari API dan tersimpan di MongoDB.
- `alert()`, `confirm()`, `prompt()` bawaan browser.
- Lorem ipsum atau teks placeholder generik. Semua teks UI berbahasa Indonesia yang natural.
- Fitur di luar scope (investasi, kartu kredit, kirim/terima uang, upload struk, notifikasi push).

## Struktur repo target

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

## Model data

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

## Kontrak API

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/api/transactions` | Query opsional: `type`, `by`, `month` (format `YYYY-MM`), `goal`. Urut `date` desc lalu `createdAt` desc |
| GET | `/api/transactions/:id` | Detail |
| POST | `/api/transactions` | Tambah, status 201 |
| PUT | `/api/transactions/:id` | Ubah, validasi dijalankan (`runValidators: true`) |
| DELETE | `/api/transactions/:id` | Hapus |
| GET | `/api/goals` | Daftar + progres |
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

## Design system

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

## Teks dan format

- Mata uang: `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })`.
- Tanggal: `6 Des 2026`; di daftar transaksi dikelompokkan "Hari ini", "Kemarin", lalu tanggal.
- Nama pelaku: "Aku" dan "Pasangan", ditampilkan sebagai avatar inisial bulat kecil (A / P) dengan warna berbeda.

## Cara kerja agent

1. Kerjakan **hanya tahap yang diminta**. Jangan melompat ke tahap berikutnya.
2. Sebelum menulis kode, sebutkan singkat file apa saja yang akan dibuat/diubah.
3. Setelah selesai, jalankan perintah verifikasi dan laporkan hasilnya apa adanya, termasuk yang gagal.
4. Kode ringkas, penamaan jelas, komentar hanya untuk logika yang tidak jelas. Satu tanggung jawab per file.
