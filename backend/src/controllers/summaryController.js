import Transaction from '../models/Transaction.js';

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

const getCurrentMonthString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

export const getSummary = async (req, res, next) => {
  try {
    const month = req.query.month || getCurrentMonthString();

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

    const [aggregated] = await Transaction.aggregate([
      {
        $facet: {
          monthlyTotals: [
            { $match: { date: { $gte: start, $lt: end } } },
            { $group: { _id: '$type', total: { $sum: '$amount' } } },
          ],
          expenseByCategory: [
            { $match: { type: 'expense', date: { $gte: start, $lt: end } } },
            { $group: { _id: '$category', total: { $sum: '$amount' } } },
            { $sort: { total: -1, _id: 1 } },
          ],
          allTimeSavings: [
            { $match: { type: 'saving' } },
            { $group: { _id: '$by', total: { $sum: '$amount' } } },
          ],
        },
      },
    ]);

    let totalExpense = 0;
    let totalSaving = 0;
    for (const row of aggregated.monthlyTotals) {
      if (row._id === 'expense') totalExpense = row.total;
      if (row._id === 'saving') totalSaving = row.total;
    }

    const savingByPerson = { Aku: 0, Pasangan: 0 };
    for (const row of aggregated.allTimeSavings) {
      if (row._id === 'Aku' || row._id === 'Pasangan') {
        savingByPerson[row._id] = row.total;
      }
    }
    const totalSavedAllTime = savingByPerson.Aku + savingByPerson.Pasangan;

    const expenseByCategory = aggregated.expenseByCategory.map((row) => ({
      category: row._id,
      total: row.total,
      percent: totalExpense > 0 ? Math.round((row.total / totalExpense) * 100) : 0,
    }));

    return res.json({
      month,
      totalExpense,
      totalSaving,
      totalSavedAllTime,
      savingByPerson,
      expenseByCategory,
    });
  } catch (err) {
    return next(err);
  }
};
