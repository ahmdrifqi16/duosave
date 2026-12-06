import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Judul target wajib diisi'],
      trim: true,
      minlength: [3, 'Judul target minimal 3 karakter'],
      maxlength: [60, 'Judul target maksimal 60 karakter'],
    },
    targetAmount: {
      type: Number,
      required: [true, 'Nominal target wajib diisi'],
      validate: {
        validator: (value) => typeof value === 'number' && Number.isFinite(value) && value > 0,
        message: 'Nominal target harus lebih dari 0',
      },
    },
    deadline: {
      type: Date,
      required: [true, 'Tanggal target wajib diisi'],
    },
  },
  { timestamps: true }
);

const Goal = mongoose.model('Goal', goalSchema);

export default Goal;
