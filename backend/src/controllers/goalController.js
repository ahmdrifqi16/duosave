import Goal from '../models/Goal.js';
import Transaction from '../models/Transaction.js';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const calculateDaysLeft = (deadline) => {
  const target = new Date(deadline);
  const now = new Date();
  const targetUtcDay = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate());
  const todayUtcDay = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((targetUtcDay - todayUtcDay) / MS_PER_DAY);
};

export const list = async (_req, res, next) => {
  try {
    const goals = await Goal.aggregate([
      { $sort: { deadline: 1, createdAt: -1 } },
      {
        $lookup: {
          from: Transaction.collection.name,
          let: { goalId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$goal', '$$goalId'] },
                    { $eq: ['$type', 'saving'] },
                  ],
                },
              },
            },
            {
              $group: {
                _id: '$by',
                total: { $sum: '$amount' },
              },
            },
          ],
          as: 'stats',
        },
      },
    ]);

    const result = goals.map((goal) => {
      const contributions = { Aku: 0, Pasangan: 0 };
      for (const item of goal.stats) {
        if (item._id === 'Aku' || item._id === 'Pasangan') {
          contributions[item._id] = item.total;
        }
      }

      const saved = contributions.Aku + contributions.Pasangan;
      const remaining = Math.max(0, goal.targetAmount - saved);
      const rawPercent = goal.targetAmount > 0 ? Math.round((saved / goal.targetAmount) * 100) : 0;
      const percent = Math.min(100, Math.max(0, rawPercent));

      return {
        _id: goal._id,
        title: goal.title,
        targetAmount: goal.targetAmount,
        deadline: goal.deadline,
        createdAt: goal.createdAt,
        updatedAt: goal.updatedAt,
        saved,
        remaining,
        percent,
        daysLeft: calculateDaysLeft(goal.deadline),
        contributions,
      };
    });

    return res.json(result);
  } catch (err) {
    return next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const { title, targetAmount, deadline } = req.body;
    const goal = await Goal.create({ title, targetAmount, deadline });
    return res.status(201).json(goal);
  } catch (err) {
    return next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: 'Target tidak ditemukan' });
    }

    const fields = ['title', 'targetAmount', 'deadline'];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        goal[field] = req.body[field];
      }
    }

    const updated = await goal.save();
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
};

export const remove = async (req, res, next) => {
  try {
    const goal = await Goal.findByIdAndDelete(req.params.id);
    if (!goal) {
      return res.status(404).json({ message: 'Target tidak ditemukan' });
    }

    await Transaction.updateMany({ goal: req.params.id }, { goal: null });
    return res.json({ message: 'Target berhasil dihapus' });
  } catch (err) {
    return next(err);
  }
};
