import { TrendingUp } from 'lucide-react';
import { ACTORS } from '../../utils/constants';
import { formatRupiah } from '../../utils/format';

const BalanceCard = ({
  totalSavedAllTime = 0,
  totalSavingThisMonth = 0,
  savingByPerson = { Aku: 0, Pasangan: 0 },
}) => {
  return (
    <section className="flex flex-col justify-between rounded-card bg-gradient-to-br from-brand-700 to-brand-900 p-5 text-white shadow-card sm:p-6">
      <div>
        <p className="text-xs font-medium text-brand-100">Total tabungan bersama</p>
        <p className="tabular mt-2 text-[32px] font-bold leading-tight tracking-tight sm:text-4xl">
          {formatRupiah(totalSavedAllTime)}
        </p>
        <p className="tabular mt-2 inline-flex items-center gap-2 text-sm font-medium text-brand-100">
          <TrendingUp className="h-4 w-4 text-brand-100" strokeWidth={1.75} aria-hidden="true" />
          <span>+{formatRupiah(totalSavingThisMonth)} bulan ini</span>
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {ACTORS.map((actor) => (
          <div
            key={actor.value}
            className="rounded-xl border border-white/10 bg-brand-900/50 p-3"
          >
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${actor.avatarBg} ${actor.avatarText}`}
              >
                {actor.initial}
              </span>
              <span className="truncate text-xs font-medium text-brand-100">{actor.label}</span>
            </div>
            <p className="tabular mt-1 truncate text-sm font-semibold text-white">
              {formatRupiah(savingByPerson?.[actor.value] || 0)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default BalanceCard;
