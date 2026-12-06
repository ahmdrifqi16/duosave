import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import Segmented from '../ui/Segmented';
import CategoryIcon from '../ui/CategoryIcon';
import goalService from '../../services/goalService';
import transactionService from '../../services/transactionService';
import { ACTORS, EXPENSE_CATEGORIES } from '../../utils/constants';
import { formatThousands, toDateInputValue } from '../../utils/format';

const TYPE_OPTIONS = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'saving', label: 'Tabungan' },
];

const TransactionForm = ({
  initialData = null,
  defaultType = 'expense',
  defaultGoalId = '',
  goals: externalGoals = null,
  onSuccess,
  onCancel,
}) => {
  const isEdit = Boolean(initialData?._id);

  const [type, setType] = useState(initialData?.type || defaultType);
  const [amountDigits, setAmountDigits] = useState(
    initialData?.amount ? String(initialData.amount) : ''
  );
  const [category, setCategory] = useState(
    initialData?.category || (defaultType === 'saving' ? 'Tabungan' : 'Makan & Minum')
  );
  const [goalId, setGoalId] = useState(initialData?.goal || defaultGoalId || '');
  const [date, setDate] = useState(toDateInputValue(initialData?.date));
  const [note, setNote] = useState(initialData?.note || '');
  const [by, setBy] = useState(initialData?.by || 'Aku');

  const [goals, setGoals] = useState(externalGoals || []);
  const [goalsLoading, setGoalsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (externalGoals) {
      setGoals(externalGoals);
      return;
    }
    if (type !== 'saving') return;

    let active = true;
    setGoalsLoading(true);
    goalService
      .list()
      .then((list) => {
        if (active) setGoals(list);
      })
      .catch(() => {
        // Biarkan opsi tetap "Tanpa target khusus" bila daftar target gagal dimuat
      })
      .finally(() => {
        if (active) setGoalsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [type, externalGoals]);

  const handleTypeChange = (nextType) => {
    setType(nextType);
    setErrors((prev) => ({ ...prev, category: undefined, goal: undefined }));
    if (nextType === 'saving') {
      setCategory('Tabungan');
    } else {
      setCategory((prev) => (EXPENSE_CATEGORIES.includes(prev) ? prev : 'Makan & Minum'));
      setGoalId('');
    }
  };

  const handleAmountChange = (event) => {
    const raw = event.target.value.replace(/\D/g, '');
    setAmountDigits(raw);
    if (errors.amount) {
      setErrors((prev) => ({ ...prev, amount: undefined }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const numericAmount = Number(amountDigits);

    if (!amountDigits || Number.isNaN(numericAmount) || numericAmount <= 0) {
      nextErrors.amount = 'Nominal harus lebih dari 0';
    }
    if (!category) {
      nextErrors.category = 'Pilih kategori transaksi';
    }
    if (!by) {
      nextErrors.by = 'Pilih pelaku transaksi';
    }
    if (!date) {
      nextErrors.date = 'Tanggal wajib diisi';
    }
    if (note.trim().length > 120) {
      nextErrors.note = 'Catatan maksimal 120 karakter';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      type,
      amount: Number(amountDigits),
      category: type === 'saving' ? 'Tabungan' : category,
      note: note.trim(),
      date,
      by,
      goal: type === 'saving' && goalId ? goalId : null,
    };

    setSubmitting(true);
    try {
      const saved = isEdit
        ? await transactionService.update(initialData._id, payload)
        : await transactionService.create(payload);

      toast.success(isEdit ? 'Transaksi diperbarui' : 'Transaksi ditambahkan');
      onSuccess?.(saved);
    } catch (err) {
      if (err.errors) {
        setErrors((prev) => ({ ...prev, ...err.errors }));
      }
      toast.error(err.message || 'Gagal menyimpan transaksi');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <Segmented
          fullWidth
          ariaLabel="Tipe transaksi"
          options={TYPE_OPTIONS}
          value={type}
          onChange={handleTypeChange}
        />
      </div>

      <div>
        <label htmlFor="tx-amount" className="mb-1.5 block text-xs font-medium text-ink-muted">
          Nominal
        </label>
        <div
          className={`flex min-h-[56px] items-center gap-2 rounded-2xl border bg-canvas px-4 ${
            errors.amount ? 'border-danger' : 'border-line focus-within:border-brand-600'
          }`}
        >
          <span className="text-lg font-semibold text-ink-muted">Rp</span>
          <input
            id="tx-amount"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            value={formatThousands(amountDigits)}
            onChange={handleAmountChange}
            className="tabular w-full bg-transparent text-2xl font-bold text-ink placeholder:text-ink-subtle focus:outline-none"
          />
        </div>
        {errors.amount && <p className="mt-1 text-xs font-medium text-danger">{errors.amount}</p>}
      </div>

      <div>
        <span className="mb-1.5 block text-xs font-medium text-ink-muted">Kategori</span>
        {type === 'saving' ? (
          <div className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-brand-600 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-900">
            <CategoryIcon category="Tabungan" size="sm" />
            <span>Tabungan</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {EXPENSE_CATEGORIES.map((cat) => {
              const selected = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    if (errors.category) setErrors((prev) => ({ ...prev, category: undefined }));
                  }}
                  className={[
                    'flex min-h-[44px] items-center gap-2 rounded-xl border p-2 text-left text-xs transition-colors duration-150',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
                    selected
                      ? 'border-brand-600 bg-brand-50 font-semibold text-brand-900'
                      : 'border-line bg-surface font-medium text-ink hover:bg-canvas',
                  ].join(' ')}
                >
                  <CategoryIcon category={cat} size="sm" />
                  <span className="truncate">{cat}</span>
                </button>
              );
            })}
          </div>
        )}
        {errors.category && (
          <p className="mt-1 text-xs font-medium text-danger">{errors.category}</p>
        )}
      </div>

      {type === 'saving' && (
        <div>
          <label htmlFor="tx-goal" className="mb-1.5 block text-xs font-medium text-ink-muted">
            Target Tabungan (opsional)
          </label>
          <select
            id="tx-goal"
            value={goalId}
            onChange={(event) => setGoalId(event.target.value)}
            disabled={goalsLoading}
            className="min-h-[44px] w-full rounded-xl border border-line bg-surface px-3 text-sm text-ink focus:border-brand-600 focus:outline-none"
          >
            <option value="">Tanpa target khusus</option>
            {goals.map((goal) => (
              <option key={goal._id} value={goal._id}>
                {goal.title}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <span className="mb-1.5 block text-xs font-medium text-ink-muted">Oleh</span>
        <div className="grid grid-cols-2 gap-2">
          {ACTORS.map((actor) => {
            const selected = by === actor.value;
            return (
              <button
                key={actor.value}
                type="button"
                onClick={() => {
                  setBy(actor.value);
                  if (errors.by) setErrors((prev) => ({ ...prev, by: undefined }));
                }}
                className={[
                  'flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 text-sm transition-colors duration-150',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
                  selected
                    ? 'border-brand-600 bg-brand-50 font-semibold text-brand-900'
                    : 'border-line bg-surface font-medium text-ink-muted hover:bg-canvas hover:text-ink',
                ].join(' ')}
              >
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${actor.avatarBg} ${actor.avatarText}`}
                >
                  {actor.initial}
                </span>
                <span>{actor.label}</span>
              </button>
            );
          })}
        </div>
        {errors.by && <p className="mt-1 text-xs font-medium text-danger">{errors.by}</p>}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="tx-date" className="mb-1.5 block text-xs font-medium text-ink-muted">
            Tanggal
          </label>
          <input
            id="tx-date"
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
            }}
            className={`min-h-[44px] w-full rounded-xl border bg-surface px-3 text-sm text-ink focus:outline-none ${
              errors.date ? 'border-danger' : 'border-line focus:border-brand-600'
            }`}
          />
          {errors.date && <p className="mt-1 text-xs font-medium text-danger">{errors.date}</p>}
        </div>

        <div>
          <label htmlFor="tx-note" className="mb-1.5 block text-xs font-medium text-ink-muted">
            Catatan (opsional)
          </label>
          <input
            id="tx-note"
            type="text"
            maxLength={120}
            placeholder="Contoh: Kopi pagi"
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              if (errors.note) setErrors((prev) => ({ ...prev, note: undefined }));
            }}
            className={`min-h-[44px] w-full rounded-xl border bg-surface px-3 text-sm text-ink placeholder:text-ink-subtle focus:outline-none ${
              errors.note ? 'border-danger' : 'border-line focus:border-brand-600'
            }`}
          />
          {errors.note && <p className="mt-1 text-xs font-medium text-danger">{errors.note}</p>}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Batal
          </Button>
        )}
        <Button type="submit" loading={submitting} className="sm:min-w-[160px]">
          {isEdit ? 'Simpan perubahan' : 'Simpan transaksi'}
        </Button>
      </div>
    </form>
  );
};

export default TransactionForm;
