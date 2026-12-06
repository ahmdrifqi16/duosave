# DuoSave — Pencatat Pengeluaran & Tabungan Bersama

**DuoSave** adalah aplikasi web full-stack untuk mencatat pengeluaran harian dan mengelola tabungan bersama pasangan secara transparan dan terstruktur.

---

## Daftar Fitur

- **Beranda (Dashboard):** Ringkasan total tabungan bersama sepanjang waktu, kontribusi masing-masing (*Aku* & *Pasangan*), pengeluaran & tabungan bulan berjalan, 4 tombol aksi cepat, 5 transaksi terbaru, dan ringkasan progres target tabungan.
- **Transaksi (CRUD Lengkap):** Tambah, lihat daftar terkelompok per tanggal (*Hari ini*, *Kemarin*, tanggal), ubah, dan hapus transaksi dengan konfirmasi. Mendukung filter berdasarkan tipe (`Semua` / `Pengeluaran` / `Tabungan`), pelaku (`Aku` / `Pasangan`), dan bulan (`YYYY-MM`).
- **Target Tabungan (CRUD Lengkap):** Buat, lihat progres, ubah, dan hapus target bersama (contoh: *Liburan ke Bali*, *Dana Darurat*). Dilengkapi kontribusi per pelaku, indikator sisa hari / status *Tercapai*, serta tombol **Setor** cepat.
- **Ringkasan Analitik:** Grafik donat pengeluaran per kategori, perbandingan kontribusi tabungan *Aku* vs *Pasangan*, pemilih periode (*Bulan ini* / *Bulan lalu* / *Pilih bulan*), dan ringkasan otomatis berdasarkan data.
- **Desain Responsif Mobile-First:** Navigasi bawah (*BottomNav*) + *bottom sheet* di ponsel, dialog terpusat di tablet, dan sidebar kiri (*SideNav*) + grid 12 kolom di desktop.

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router v6, Axios, Tailwind CSS v3.4, `lucide-react`, Recharts, `react-hot-toast` (JavaScript ES Modules)
- **Backend:** Node.js 18+, Express 4, Mongoose 8, `cors`, `dotenv`, `nodemon` (JavaScript ES Modules)
- **Database:** MongoDB (lokal atau MongoDB Atlas)

---

## Struktur Folder

```text
duosave/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── controllers/
│   │   │   ├── goalController.js
│   │   │   ├── summaryController.js
│   │   │   └── transactionController.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── validateObjectId.js
│   │   ├── models/
│   │   │   ├── Goal.js
│   │   │   └── Transaction.js
│   │   ├── routes/
│   │   │   ├── goalRoutes.js
│   │   │   ├── summaryRoutes.js
│   │   │   └── transactionRoutes.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── dashboard/   (BalanceCard.jsx, CategoryDonut.jsx, StatCard.jsx)
│   │   │   ├── goals/       (GoalCard.jsx, GoalForm.jsx)
│   │   │   ├── layout/      (AppShell.jsx, BottomNav.jsx, PageHeader.jsx, SideNav.jsx)
│   │   │   ├── transactions/(TransactionForm.jsx, TransactionItem.jsx, TransactionList.jsx)
│   │   │   └── ui/          (Button.jsx, CategoryIcon.jsx, ConfirmDialog.jsx, EmptyState.jsx,
│   │   │                     Modal.jsx, ProgressBar.jsx, Segmented.jsx, Skeleton.jsx)
│   │   ├── hooks/
│   │   │   └── useFetch.js
│   │   ├── pages/           (Dashboard.jsx, Transactions.jsx, Goals.jsx, Insights.jsx)
│   │   ├── services/        (api.js, goalService.js, summaryService.js, transactionService.js)
│   │   ├── utils/           (constants.js, format.js)
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── package.json
├── .gitignore
├── README.md
└── RULES.md
```

---

## Prasyarat

- **Node.js** versi 18 atau lebih baru (disertai `npm`)
- **MongoDB** aktif secara lokal (`mongodb://127.0.0.1:27017`) atau akun **MongoDB Atlas**

---

## Langkah Instalasi & Menjalankan

Aplikasi dijalankan menggunakan **2 terminal** terpisah (backend di port `5000` dan frontend di port `5173`).

> **Catatan untuk pengguna Windows PowerShell:** jika `npm` diblokir oleh Execution Policy (`npm.ps1 cannot be loaded`), gunakan `npm.cmd` (misal: `npm.cmd install`, `npm.cmd run dev`).

### Terminal 1 — Backend (`:5000`)

```bash
git clone <url-repo-anda>
cd duosave/backend
npm install
```

Salin file contoh environment lalu sesuaikan `MONGO_URI` bila perlu:

```bash
# Linux / macOS / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Isi `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/duosave
```

Isi data awal (2 target tabungan + 28 transaksi realistis) lalu jalankan server backend:

```bash
npm run seed
npm run dev
```

Backend siap bila muncul log `MongoDB terhubung` dan `Server berjalan di port 5000` (cek `GET http://localhost:5000/api/health` -> `{"status":"ok"}`).

### Terminal 2 — Frontend (`:5173`)

```bash
cd duosave/frontend
npm install
```

Salin `.env.example` ke `.env`:

```bash
# Linux / macOS / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Pastikan isi `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Jalankan server pengembangan Vite:

```bash
npm run dev
```

Buka browser ke `http://localhost:5173`.

---

## Daftar Endpoint API

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `/api/health` | Cek status server (`{ "status": "ok" }`) |
| `GET` | `/api/transactions` | Daftar transaksi. Query opsional: `type`, `by`, `month` (`YYYY-MM`), `goal` |
| `GET` | `/api/transactions/:id` | Detail satu transaksi |
| `POST` | `/api/transactions` | Tambah transaksi baru (`201`) |
| `PUT` | `/api/transactions/:id` | Ubah transaksi dengan validasi skema |
| `DELETE` | `/api/transactions/:id` | Hapus transaksi |
| `GET` | `/api/goals` | Daftar target lengkap dengan `saved`, `remaining`, `percent`, `daysLeft`, `contributions` |
| `POST` | `/api/goals` | Tambah target baru (`201`) |
| `PUT` | `/api/goals/:id` | Ubah judul, nominal target, atau deadline |
| `DELETE` | `/api/goals/:id` | Hapus target dan set `goal: null` pada transaksi terkait |
| `GET` | `/api/summary?month=YYYY-MM` | Agregat total pengeluaran, tabungan bulanan/kumulatif, & rincian kategori |

---

## Catatan Keputusan Arsitektur

1. **Penghapusan target melepas transaksi terkait:** Saat `DELETE /api/goals/:id` dijalankan, riwayat setoran tidak ikut terhapus; field `goal` pada transaksi terkait diubah menjadi `null` agar saldo tabungan historis tetap akurat.
2. **Progres goal dihitung dari transaksi:** Nilai `saved`, `remaining`, `percent`, dan `contributions` tidak disimpan sebagai field terpisah di dokumen `Goal`, melainkan dihitung langsung melalui agregasi `Transaction` (`$lookup`) agar tidak pernah tidak sinkron.
3. **Tanpa autentikasi/login:** Fokus proyek diarahkan ke pengalaman pencatatan berdua (*Aku* dan *Pasangan*) serta kelengkapan CRUD dan integrasi penuh React–Express–MongoDB sesuai cakupan tugas.

---

## Cara Demo

1. Jalankan `npm run seed` di folder `backend/` sebelum demo agar data contoh 2 bulan terakhir tersedia.
2. Buka **Beranda** (`/`): tunjukkan kartu saldo hijau (*Total tabungan bersama*), kontribusi *Aku* & *Pasangan*, statistik bulan ini, target tabungan, dan 5 transaksi terbaru.
3. Buka **Transaksi** (`/transaksi`): tambah pengeluaran baru (perhatikan *bottom sheet* di mobile / dialog di desktop), uji filter tipe/pelaku/bulan, ubah salah satu transaksi, lalu hapus transaksi uji melalui dialog konfirmasi.
4. Buka **Target** (`/target`): buat target baru, klik **Setor** sebagai *Aku* lalu *Pasangan* dan lihat progres & kontribusi bertambah otomatis, ubah nominal target, lalu hapus target uji dan tunjukkan transaksi setorannya tetap ada di halaman **Transaksi**.
5. Buka **Ringkasan** (`/ringkasan`): tunjukkan grafik donat kategori pengeluaran, perbandingan kontribusi tabungan, dan kartu catatan otomatis.
6. Buka DevTools mode responsif (`390px` vs `1440px`) serta MongoDB Compass untuk membuktikan seluruh data tersimpan di database.
