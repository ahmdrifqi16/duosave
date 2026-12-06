import { CheckCircle2, Clock, Pencil, Trash2 } from 'lucide-react';
import CategoryIcon from '../ui/CategoryIcon';
import ProgressBar from '../ui/ProgressBar';
import Button from '../ui/Button';
import { ACTORS } from '../../utils/constants';
import { formatRupiah } from '../../utils/format';

const getDeadlineMeta = (daysLeft, isAchieved) => {
  if (isAchieved) {
    return {
      text: daysLeft >= 0 ? `${daysLeft} hari lagi` : `Lewat ${Math.abs(daysLeft)} hari`,
      className: 'text-ink-muted',
    };
  }
  if (daysLeft < 0) {
    return {
      text: `Lewat ${Math.abs(daysLeft)} hari`,
      className: 'font-medium text-danger',
    };
  }
  if (daysLeft === 0) {
    return {
      text: 'Hari ini jatuh tempo',
      className: 'font-medium text-warning',
    };
  }
  if (daysLeft < 14) {
    return {
      text: `${daysLeft} hari lagi`,
      className: 'font-medium text-warning',
    };
  }
  return {
    text: `${daysLeft} hari lagi`,
    className: 'text-ink-muted',
  };
};

const GoalCard = ({ goal, onDeposit, onEdit, onDelete }) => {
  const isAchieved = goal.saved >= goal.targetAmount;
  const deadlineMeta = getDeadlineMeta(goal.daysLeft, isAchieved);
  const progressTone = isAchieved
    ? 'brand'
    : goal.daysLeft < 0
      ? 'danger'
      : goal.daysLeft < 14
        ? 'warning'
        : 'brand';

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-card">
      <div>
        {/* Header kartu */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-start gap-3">
            <CategoryIcon category="Tabungan" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-base font-semibold text-ink">{goal.title}</h2>
                {isAchieved && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-900">
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    Tercapai
                  </span>
                )}
              </div>
              <p className={`mt-1 inline-flex items-center gap-1 text-xs ${deadlineMeta.className}`}>
                <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{deadlineMeta.text}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => onEdit(goal)}
              aria-label={`Edit target ${goal.title}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted transition-colors duration-150 hover:bg-canvas hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
            >
              <Pencil className="h-4 w-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => onDelete(goal)}
              aria-label={`Hapus target ${goal.title}`}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted transition-colors duration-150 hover:bg-rose-50 hover:text-danger focus:outline-none focus-visible:ring-2 focus-visible:ring-danger"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Progres */}
        <div className="mt-4 space-y-2">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="tabular text-ink-muted">
              Terkumpul <strong className="font-semibold text-ink">{formatRupiah(goal.saved)}</strong>{' '}
              dari {formatRupiah(goal.targetAmount)}
            </span>
            <span className="tabular shrink-0 font-semibold text-brand-700">{goal.percent}%</span>
          </div>
          <ProgressBar value={goal.percent} tone={progressTone} label={`Progres ${goal.title}`} />
        </div>

        {/* Kontribusi Aku dan Pasangan */}
        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-canvas p-3">
          {ACTORS.map((actor) => (
            <div key={actor.value} className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${actor.avatarBg} ${actor.avatarText}`}
                >
                  {actor.initial}
                </span>
                <span className="truncate text-xs text-ink-muted">{actor.label}</span>
              </div>
              <p className="tabular mt-1 truncate text-xs font-semibold text-ink">
                {formatRupiah(goal.contributions?.[actor.value] || 0)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Aksi Setor */}
      <div className="mt-4">
        <Button fullWidth size="sm" onClick={() => onDeposit(goal)}>
          Setor
        </Button>
      </div>
    </article>
  );
};

export default GoalCard;
