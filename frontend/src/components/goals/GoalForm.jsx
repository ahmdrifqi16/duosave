import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import goalService from '../../services/goalService';
import { formatThousands, toDateInputValue } from '../../utils/format';

const GoalForm = ({ initialData = null, onSuccess, onCancel }) => {
  const isEdit = Boolean(initialData?._id);

  const [title, setTitle] = useState(initialData?.title || '');
  const [targetDigits, setTargetDigits] = useState(
    initialData?.targetAmount ? String(initialData.targetAmount) : ''
  );
  const [deadline, setDeadline] = useState(
    initialData?.deadline ? toDateInputValue(initialData.deadline) : ''
  );
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const todayStr = toDateInputValue(null);

  const validate = () => {
    const nextErrors = {};
    const trimmedTitle = title.trim();
    const numericTarget = Number(targetDigits);

    if (trimmedTitle.length < 3) {
      nextErrors.title = 'Judul target minimal 3 karakter';
    } else if (trimmedTitle.length > 60) {
      nextErrors.title = 'Judul target maksimal 60 karakter';
    }

    if (!targetDigits || Number.isNaN(numericTarget) || numericTarget <= 0) {
      nextErrors.targetAmount = 'Nominal target harus lebih dari 0';
    }

    if (!deadline) {
      nextErrors.deadline = 'Tanggal target wajib diisi';
    } else if (!isEdit && deadline < todayStr) {
      nextErrors.deadline = 'Deadline tidak boleh di masa lalu';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      title: title.trim(),
      targetAmount: Number(targetDigits),
      deadline,
    };

    setSubmitting(true);
    try {
      const saved = isEdit
        ? await goalService.update(initialData._id, payload)
        : await goalService.create(payload);

      toast.success(isEdit ? 'Target diperbarui' : 'Target baru ditambahkan');
      onSuccess?.(saved);
    } catch (err) {
      if (err.errors) {
        setErrors((prev) => ({ ...prev, ...err.errors }));
      }
      toast.error(err.message || 'Gagal menyimpan target');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="goal-title" className="mb-1.5 block text-xs font-medium text-ink-muted">
          Judul target
        </label>
        <input
          id="goal-title"
          type="text"
          maxLength={60}
          placeholder="Contoh: Liburan ke Bali"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
          }}
          className={`min-h-[44px] w-full rounded-xl border bg-surface px-3 text-sm text-ink placeholder:text-ink-subtle focus:outline-none ${
            errors.title ? 'border-danger' : 'border-line focus:border-brand-600'
          }`}
        />
        {errors.title && <p className="mt-1 text-xs font-medium text-danger">{errors.title}</p>}
      </div>

      <div>
        <label htmlFor="goal-amount" className="mb-1.5 block text-xs font-medium text-ink-muted">
          Nominal target
        </label>
        <div
          className={`flex min-h-[52px] items-center gap-2 rounded-2xl border bg-canvas px-4 ${
            errors.targetAmount ? 'border-danger' : 'border-line focus-within:border-brand-600'
          }`}
        >
          <span className="text-base font-semibold text-ink-muted">Rp</span>
          <input
            id="goal-amount"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            value={formatThousands(targetDigits)}
            onChange={(event) => {
              setTargetDigits(event.target.value.replace(/\D/g, ''));
              if (errors.targetAmount) {
                setErrors((prev) => ({ ...prev, targetAmount: undefined }));
              }
            }}
            className="tabular w-full bg-transparent text-xl font-bold text-ink placeholder:text-ink-subtle focus:outline-none"
          />
        </div>
        {errors.targetAmount && (
          <p className="mt-1 text-xs font-medium text-danger">{errors.targetAmount}</p>
        )}
      </div>

      <div>
        <label htmlFor="goal-deadline" className="mb-1.5 block text-xs font-medium text-ink-muted">
          Target tercapai (deadline)
        </label>
        <input
          id="goal-deadline"
          type="date"
          min={!isEdit ? todayStr : undefined}
          value={deadline}
          onChange={(event) => {
            setDeadline(event.target.value);
            if (errors.deadline) setErrors((prev) => ({ ...prev, deadline: undefined }));
          }}
          className={`min-h-[44px] w-full rounded-xl border bg-surface px-3 text-sm text-ink focus:outline-none ${
            errors.deadline ? 'border-danger' : 'border-line focus:border-brand-600'
          }`}
        />
        {errors.deadline && (
          <p className="mt-1 text-xs font-medium text-danger">{errors.deadline}</p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Batal
          </Button>
        )}
        <Button type="submit" loading={submitting} className="sm:min-w-[160px]">
          {isEdit ? 'Simpan perubahan' : 'Simpan target'}
        </Button>
      </div>
    </form>
  );
};

export default GoalForm;
