import { useState } from 'react';
import { AlertCircle, Lightbulb, PieChart } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import Segmented from '../components/ui/Segmented';
import ProgressBar from '../components/ui/ProgressBar';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';
import CategoryDonut from '../components/dashboard/CategoryDonut';
import useFetch from '../hooks/useFetch';
import summaryService from '../services/summaryService';
import { ACTORS } from '../utils/constants';
import {
  formatMonthLabel,
  formatRupiah,
  getCurrentMonth,
  getPreviousMonth,
} from '../utils/format';

const PERIOD_OPTIONS = [
  { value: 'current', label: 'Bulan ini' },
  { value: 'prev', label: 'Bulan lalu' },
  { value: 'custom', label: 'Pilih bulan' },
];

const buildTipText = (summary) => {
  const { expenseByCategory = [], totalSaving = 0, totalExpense = 0 } = summary;
  if (expenseByCategory.length > 0 && totalExpense > 0) {
    const top = expenseByCategory[0];
    return `Pengeluaran terbesar bulan ini: ${top.category}, ${top.percent}% (${formatRupiah(top.total)}).`;
  }
  if (totalSaving > 0) {
    return `Belum ada pengeluaran tercatat di bulan ini, dan kalian sudah menabung ${formatRupiah(totalSaving)}.`;
  }
  return 'Catat transaksi pertama di bulan ini untuk melihat pola pengeluaran kalian.';
};

const Insights = () => {
  const currentMonth = getCurrentMonth();
  const prevMonth = getPreviousMonth();

  const [periodMode, setPeriodMode] = useState('current');
  const [customMonth, setCustomMonth] = useState(currentMonth);

  const selectedMonth =
    periodMode === 'current' ? currentMonth : periodMode === 'prev' ? prevMonth : customMonth;

  const { data: summary, loading, error, refetch } = useFetch(
    () => summaryService.get(selectedMonth),
    [selectedMonth],
    {
      initialData: {
        month: selectedMonth,
        totalExpense: 0,
        totalSaving: 0,
        totalSavedAllTime: 0,
        savingByPerson: { Aku: 0, Pasangan: 0 },
        expenseByCategory: [],
      },
    }
  );

  const hasMonthlyActivity = summary.totalExpense > 0 || summary.totalSaving > 0;
  const totalAllTime = summary.totalSavedAllTime || 0;

  return (
    <div>
      <PageHeader
        title="Ringkasan"
        subtitle={`Analisis pengeluaran dan tabungan • ${formatMonthLabel(selectedMonth)}`}
      />

      {/* Pemilih bulan */}
      <section className="mb-6 space-y-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
        <Segmented
          fullWidth
          ariaLabel="Pilih periode ringkasan"
          options={PERIOD_OPTIONS}
          value={periodMode}
          onChange={setPeriodMode}
        />

        {periodMode === 'custom' && (
          <div>
            <label htmlFor="insights-month" className="mb-1 block text-xs font-medium text-ink-muted">
              Pilih bulan
            </label>
            <input
              id="insights-month"
              type="month"
              value={customMonth}
              onChange={(event) => setCustomMonth(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3 text-sm font-medium text-ink focus:border-brand-600 focus:outline-none sm:max-w-xs"
            />
          </div>
        )}
      </section>

      {loading ? (
        <div className="space-y-4 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0">
          <div className="lg:col-span-7">
            <Skeleton className="h-80 w-full rounded-2xl" />
          </div>
          <div className="space-y-4 lg:col-span-5">
            <Skeleton.Card />
            <Skeleton.Card />
          </div>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center rounded-2xl border border-line bg-surface px-6 py-10 text-center shadow-card">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-danger">
            <AlertCircle className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <p className="text-base font-semibold text-ink">Gagal memuat ringkasan</p>
          <p className="mt-1 max-w-xs text-sm text-ink-muted">{error.message}</p>
          <div className="mt-5">
            <Button size="sm" variant="secondary" onClick={refetch}>
              Coba lagi
            </Button>
          </div>
        </div>
      ) : !hasMonthlyActivity && totalAllTime === 0 ? (
        <EmptyState
          icon={PieChart}
          title="Belum ada data pada bulan ini"
          description="Pilih bulan lain atau catat transaksi baru untuk melihat ringkasan."
        />
      ) : (
        <div className="space-y-6 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0">
          {/* Kiri: Donat kategori pengeluaran */}
          <div className="lg:col-span-7">
            <CategoryDonut
              data={summary.expenseByCategory}
              totalExpense={summary.totalExpense}
            />
          </div>

          {/* Kanan: Ringkasan angka, Kontribusi tabungan, dan Tip */}
          <div className="space-y-4 lg:col-span-5">
            <section className="grid grid-cols-2 gap-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
              <div>
                <p className="text-xs font-medium text-ink-muted">Pengeluaran bulan ini</p>
                <p className="tabular mt-1 text-base font-bold text-ink sm:text-lg">
                  {formatRupiah(summary.totalExpense)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-ink-muted">Tabungan bulan ini</p>
                <p className="tabular mt-1 text-base font-bold text-income sm:text-lg">
                  +{formatRupiah(summary.totalSaving)}
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-base font-semibold text-ink">Kontribusi tabungan</h2>
                <span className="tabular text-xs font-semibold text-brand-700">
                  {formatRupiah(totalAllTime)}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Perbandingan akumulasi setoran Aku vs Pasangan
              </p>

              <div className="mt-4 space-y-4">
                {ACTORS.map((actor) => {
                  const amount = summary.savingByPerson?.[actor.value] || 0;
                  const percent = totalAllTime > 0 ? Math.round((amount / totalAllTime) * 100) : 0;

                  return (
                    <div key={actor.value} className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-2 font-medium text-ink">
                          <span
                            className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold ${actor.avatarBg} ${actor.avatarText}`}
                          >
                            {actor.initial}
                          </span>
                          <span>{actor.label}</span>
                        </span>
                        <span className="tabular text-ink-muted">
                          <strong className="font-semibold text-ink">{formatRupiah(amount)}</strong> (
                          {percent}%)
                        </span>
                      </div>
                      <ProgressBar value={percent} label={`Kontribusi ${actor.label}`} />
                    </div>
                  );
                })}
              </div>
            </section>

            <aside className="flex items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <Lightbulb className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-brand-900">Catatan ringkas</p>
                <p className="mt-1 text-sm leading-relaxed text-brand-900">
                  {buildTipText(summary)}
                </p>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
};

export default Insights;
