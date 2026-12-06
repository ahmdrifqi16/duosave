import { formatRupiah } from '../../utils/format';

const TONE_CLASSES = {
  expense: 'bg-rose-50 text-danger',
  saving: 'bg-brand-100 text-brand-700',
};

const StatCard = ({ label, value = 0, icon: Icon, tone = 'expense' }) => {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 shadow-card">
      <div className="flex items-center gap-3">
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              TONE_CLASSES[tone] || TONE_CLASSES.expense
            }`}
            aria-hidden="true"
          >
            <Icon className="h-5 w-5" strokeWidth={1.75} />
          </div>
        )}
        <p className="text-xs font-medium text-ink-muted">{label}</p>
      </div>
      <p className="tabular mt-3 text-lg font-bold text-ink sm:text-xl">{formatRupiah(value)}</p>
    </div>
  );
};

export default StatCard;
