import mongoose from 'mongoose';

export const EXPENSE_CATEGORIES = [
  'Makan & Minum',
  'Transport',
  'Belanja',
  'Tagihan',
  'Hiburan',
  'Kesehatan',
  'Lainnya',
];

export const SAVING_CATEGORIES = ['Tabungan'];
export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...SAVING_CATEGORIES];
export const ACTOR_OPTIONS = ['Aku', 'Pasangan'];

const transactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: {
        values: ['expense', 'saving'],
        message: 'Tipe transaksi harus expense atau saving',
      },
      required: [true, 'Tipe transaksi wajib diisi'],
    },
    amount: {
      type: Number,
      required: [true, 'Nominal wajib diisi'],
      validate: {
        validator: (value) => typeof value === 'number' && Number.isFinite(value) && value > 0,
        message: 'Nominal harus lebih dari 0',
      },
    },
    category: {
      type: String,
      required: [true, 'Kategori wajib diisi'],
      enum: {
        values: ALL_CATEGORIES,
        message: 'Kategori tidak valid',
      },
    },
    note: {
      type: String,
      trim: true,
      maxlength: [120, 'Catatan maksimal 120 karakter'],
      default: '',
    },
    date: {
      type: Date,
      default: Date.now,
    },
    by: {
      type: String,
      enum: {
        values: ACTOR_OPTIONS,
        message: 'Pelaku harus Aku atau Pasangan',
      },
      required: [true, 'Pelaku transaksi wajib diisi'],
    },
    goal: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Goal',
      default: null,
    },
  },
  { timestamps: true }
);

transactionSchema.pre('validate', function () {
  if (this.type === 'expense' || this.goal === '') {
    this.goal = null;
  }

  if (this.type === 'saving' && this.category && this.category !== 'Tabungan') {
    this.invalidate('category', 'Kategori untuk tabungan harus Tabungan');
  }

  if (this.type === 'expense' && this.category && !EXPENSE_CATEGORIES.includes(this.category)) {
    this.invalidate('category', 'Kategori pengeluaran tidak sesuai');
  }
});

transactionSchema.index({ date: -1 });
transactionSchema.index({ goal: 1 });

const Transaction = mongoose.model('Transaction', transactionSchema);

export default Transaction;
