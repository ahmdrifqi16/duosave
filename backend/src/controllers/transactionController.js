import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import Goal from '../models/Goal.js';

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;
const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

const isValidObjectId = (value) =>
  typeof value === 'string' && OBJECT_ID_REGEX.test(value) && mongoose.isValidObjectId(value);

const ensureGoalExists = async (goalId) => {
  if (!isValidObjectId(goalId)) {
    const err = new Error('Target tabungan tidak valid');
    err.statusCode = 400;
    err.errors = { goal: 'Format ID target tidak valid' };
    throw err;
  }

  const exists = await Goal.exists({ _id: goalId });
  if (!exists) {
    const err = new Error('Target tabungan tidak ditemukan');
    err.statusCode = 400;
    err.errors = { goal: 'Target tabungan tidak ditemukan' };
    throw err;
  }
};

export const list = async (req, res, next) => {
  try {
    const { type, by, month, goal } = req.query;
    const filter = {};

    if (type) filter.type = type;
    if (by) filter.by = by;

    if (goal) {
      if (!isValidObjectId(goal)) {
        return res.status(400).json({
          message: 'ID target tidak valid',
          errors: { goal: 'Format ID target tidak valid' },
        });
      }
      filter.goal = goal;
    }

    if (month) {
      if (!MONTH_REGEX.test(month)) {
        return res.status(400).json({
          message: 'Format bulan tidak valid (gunakan YYYY-MM)',
          errors: { month: 'Format bulan harus YYYY-MM' },
        });
      }
      const [yearStr, monthStr] = month.split('-');
      const year = Number(yearStr);
      const monthIndex = Number(monthStr) - 1;
      const start = new Date(Date.UTC(year, monthIndex, 1));
      const end = new Date(Date.UTC(year, monthIndex + 1, 1));
      filter.date = { $gte: start, $lt: end };
    }

    const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 });
    return res.json(transactions);
  } catch (err) {
    return next(err);
  }
};

export const getOne = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    }
    return res.json(transaction);
  } catch (err) {
    return next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const { type, amount, category, note, date, by, goal } = req.body;

    if (type === 'saving' && goal !== undefined && goal !== null && goal !== '') {
      await ensureGoalExists(String(goal));
    }

    const transaction = await Transaction.create({
      type,
      amount,
      category,
      note,
      date,
      by,
      goal: goal || null,
    });

    return res.status(201).json(transaction);
  } catch (err) {
    return next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    }

    const fields = ['type', 'amount', 'category', 'note', 'date', 'by', 'goal'];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        transaction[field] = field === 'goal' && req.body[field] === '' ? null : req.body[field];
      }
    }

    if (transaction.type === 'saving' && transaction.goal) {
      await ensureGoalExists(String(transaction.goal));
    }

    const updated = await transaction.save();
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
};

export const remove = async (req, res, next) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    }
    return res.json({ message: 'Transaksi berhasil dihapus' });
  } catch (err) {
    return next(err);
  }
};
