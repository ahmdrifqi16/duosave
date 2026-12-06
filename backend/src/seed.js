import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Goal from './models/Goal.js';
import Transaction from './models/Transaction.js';

const utcDate = (year, monthIndex, day) => new Date(Date.UTC(year, monthIndex, day));

const addMonthsUtc = (year, monthIndex, day, offset) => {
  const target = new Date(Date.UTC(year, monthIndex + offset, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  return utcDate(target.getUTCFullYear(), target.getUTCMonth(), Math.min(day, lastDay));
};

const seed = async () => {
  try {
    await connectDB();

    await Transaction.deleteMany({});
    await Goal.deleteMany({});

    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();
    const curDay = now.getDate();

    const prevDate = new Date(Date.UTC(curYear, curMonth - 1, 1));
    const prevYear = prevDate.getUTCFullYear();
    const prevMonth = prevDate.getUTCMonth();

    const dayInCurrentMonth = (daysAgo) => {
      const targetDay = Math.max(1, curDay - daysAgo);
      return utcDate(curYear, curMonth, targetDay);
    };

    const [baliGoal, emergencyGoal] = await Goal.create([
      {
        title: 'Liburan ke Bali',
        targetAmount: 10000000,
        deadline: addMonthsUtc(curYear, curMonth, curDay, 3),
      },
      {
        title: 'Dana Darurat',
        targetAmount: 15000000,
        deadline: addMonthsUtc(curYear, curMonth, curDay, 6),
      },
    ]);

    const transactionsData = [
      // Bulan lalu (14 transaksi)
      { type: 'expense', amount: 28000, category: 'Makan & Minum', note: 'Kopi pagi', date: utcDate(prevYear, prevMonth, 3), by: 'Aku' },
      { type: 'expense', amount: 65000, category: 'Makan & Minum', note: 'Makan siang berdua', date: utcDate(prevYear, prevMonth, 5), by: 'Pasangan' },
      { type: 'expense', amount: 24000, category: 'Transport', note: 'Ojek ke stasiun', date: utcDate(prevYear, prevMonth, 6), by: 'Aku' },
      { type: 'saving', amount: 750000, category: 'Tabungan', note: 'Setoran Bali bulan lalu', date: utcDate(prevYear, prevMonth, 7), by: 'Aku', goal: baliGoal._id },
      { type: 'expense', amount: 315000, category: 'Tagihan', note: 'Token listrik', date: utcDate(prevYear, prevMonth, 9), by: 'Pasangan' },
      { type: 'expense', amount: 185000, category: 'Belanja', note: 'Belanja dapur mingguan', date: utcDate(prevYear, prevMonth, 12), by: 'Pasangan' },
      { type: 'saving', amount: 650000, category: 'Tabungan', note: 'Setoran Dana Darurat', date: utcDate(prevYear, prevMonth, 14), by: 'Pasangan', goal: emergencyGoal._id },
      { type: 'expense', amount: 110000, category: 'Hiburan', note: 'Nonton bioskop', date: utcDate(prevYear, prevMonth, 16), by: 'Aku' },
      { type: 'expense', amount: 35000, category: 'Transport', note: 'Bensin motor', date: utcDate(prevYear, prevMonth, 18), by: 'Aku' },
      { type: 'expense', amount: 78000, category: 'Kesehatan', note: 'Vitamin dan obat flu', date: utcDate(prevYear, prevMonth, 20), by: 'Pasangan' },
      { type: 'saving', amount: 500000, category: 'Tabungan', note: 'Nabung rutin Bali', date: utcDate(prevYear, prevMonth, 22), by: 'Pasangan', goal: baliGoal._id },
      { type: 'expense', amount: 48000, category: 'Makan & Minum', note: 'Makan malam soto', date: utcDate(prevYear, prevMonth, 24), by: 'Aku' },
      { type: 'expense', amount: 340000, category: 'Tagihan', note: 'Paket internet rumah', date: utcDate(prevYear, prevMonth, 26), by: 'Aku' },
      { type: 'saving', amount: 800000, category: 'Tabungan', note: 'Sisihan gaji Dana Darurat', date: utcDate(prevYear, prevMonth, 28), by: 'Aku', goal: emergencyGoal._id },

      // Bulan berjalan (14 transaksi, termasuk hari ini dan kemarin)
      { type: 'expense', amount: 32000, category: 'Makan & Minum', note: 'Kopi susu pagi', date: dayInCurrentMonth(5), by: 'Pasangan' },
      { type: 'expense', amount: 18000, category: 'Transport', note: 'Ojek pulang kerja', date: dayInCurrentMonth(5), by: 'Aku' },
      { type: 'saving', amount: 1000000, category: 'Tabungan', note: 'Setoran gajian Bali', date: dayInCurrentMonth(4), by: 'Aku', goal: baliGoal._id },
      { type: 'expense', amount: 275000, category: 'Tagihan', note: 'Token listrik', date: dayInCurrentMonth(4), by: 'Aku' },
      { type: 'expense', amount: 85000, category: 'Makan & Minum', note: 'Makan malam bakmi', date: dayInCurrentMonth(3), by: 'Aku' },
      { type: 'expense', amount: 145000, category: 'Belanja', note: 'Sabun dan perlengkapan rumah', date: dayInCurrentMonth(3), by: 'Pasangan' },
      { type: 'saving', amount: 750000, category: 'Tabungan', note: 'Setoran Bali berdua', date: dayInCurrentMonth(2), by: 'Pasangan', goal: baliGoal._id },
      { type: 'expense', amount: 38000, category: 'Transport', note: 'Isi bensin dan parkir', date: dayInCurrentMonth(2), by: 'Pasangan' },
      { type: 'expense', amount: 55000, category: 'Lainnya', note: 'Laundri mingguan', date: dayInCurrentMonth(2), by: 'Aku' },
      { type: 'expense', amount: 95000, category: 'Hiburan', note: 'Nonton bioskop akhir pekan', date: dayInCurrentMonth(1), by: 'Pasangan' },
      { type: 'expense', amount: 42000, category: 'Makan & Minum', note: 'Sarapan bubur ayam', date: dayInCurrentMonth(1), by: 'Aku' },
      { type: 'saving', amount: 600000, category: 'Tabungan', note: 'Tabungan Dana Darurat', date: dayInCurrentMonth(1), by: 'Aku', goal: emergencyGoal._id },
      { type: 'expense', amount: 25000, category: 'Makan & Minum', note: 'Kopi pagi', date: dayInCurrentMonth(0), by: 'Aku' },
      { type: 'saving', amount: 450000, category: 'Tabungan', note: 'Setoran akhir pekan', date: dayInCurrentMonth(0), by: 'Pasangan', goal: baliGoal._id },
    ];

    const createdTransactions = await Transaction.create(transactionsData);
    console.log(`Seed selesai: 2 goal dan ${createdTransactions.length} transaksi berhasil diisi.`);
  } catch (error) {
    console.error(`Seed gagal: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seed();
