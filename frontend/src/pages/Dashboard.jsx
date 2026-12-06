import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  PieChart,
  PiggyBank,
  Target,
} from 'lucide-react';
import BalanceCard from '../components/dashboard/BalanceCard';
import StatCard from '../components/dashboard/StatCard';
import TransactionItem from '../components/transactions/TransactionItem';
import TransactionForm from '../components/transactions/TransactionForm';
import GoalForm from '../components/goals/GoalForm';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import ProgressBar from '../components/ui/ProgressBar';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';
import CategoryIcon from '../components/ui/CategoryIcon';
import useFetch from '../hooks/useFetch';
import summaryService from '../services/summaryService';
import transactionService from '../services/transactionService';
import goalService from '../services/goalService';
import { ACTORS } from '../utils/constants';
import { formatRupiah, getCurrentMonth, greeting } from '../utils/format';

const Dashboard = () => {
  const navigate = useNavigate();
  const currentMonth = getCurrentMonth();

  const [txModalType, setTxModalType] = useState(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);

  const { data, loading, error, refetch } = useFetch(
    async () => {
      const [summary, transactions, goals] = await Promise.all([
        summaryService.get(currentMonth),
        transactionService.list({ month: currentMonth }),
        goalService.list(),
      ]);
      return {
        summary,
        recentTransactions: transactions.slice(0, 5),
        goals,
      };
    },
    [currentMonth],
    {
      initialData: {
        summary: {
          month: currentMonth,
          totalExpense: 0,
          totalSaving: 0,
          totalSavedAllTime: 0,
          savingByPerson: { Aku: 0, Pasangan: 0 },
          expenseByCategory: [],
        },
        recentTransactions: [],
        goals: [],
      },
    }
  );

  const { summary, recentTransactions, goals } = data;

  const quickActions = [
    {
      key: 'expense',
      label: 'Pengeluaran',
      icon: ArrowUpRight,
      onClick: () => setTxModalType('expense'),
    },
    {
      key: 'saving',
      label: 'Setor',
      icon: PiggyBank,
      onClick: () => setTxModalType('saving'),
    },
    {
      key: 'goal',
      label: 'Target baru',
      icon: Target,
      onClick: () => setGoalModalOpen(true),
    },
    {
      key: 'insights',
      label: 'Ringkasan',
      icon: PieChart,
      onClick: () => navigate('/ringkasan'),
    },
  ];

  return (
    <div>
      {/* Header Beranda */}
      <header className="mb-6 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink-muted">{greeting()}</p>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px] sm:leading-tight">
            Keuangan Kita
          </h1>
        </div>
        <div className="flex shrink-0 -space-x-2">
          {ACTORS.map((actor) => (
            <span
              key={actor.value}
              title={actor.label}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-canvas text-sm font-semibold ${actor.avatarBg} ${actor.avatarText}`}
            >
              {actor.initial}
            </span>
          ))}
        </div>
      </header>

      {loading ? (
        <div className="space-y-6 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0">
          <div className="lg:col-span-7">
            <Skeleton className="h-48 w-full rounded-card" />
          </div>
          <div className="space-y-4 lg:col-span-5">
            <Skeleton className="h-20 w-full rounded-2xl" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton.Card />
              <Skeleton.Card />
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="divide-y divide-line rounded-2xl border border-line bg-surface px-4 py-1 shadow-card">
              <Skeleton.Row />
              <Skeleton.Row />
              <Skeleton.Row />
            </div>
          </div>
          <div className="lg:col-span-5">
            <Skeleton.Card />
          </div>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center rounded-2xl border border-line bg-surface px-6 py-10 text-center shadow-card">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-danger">
            <AlertCircle className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <p className="text-base font-semibold text-ink">Gagal memuat ringkasan Beranda</p>
          <p className="mt-1 max-w-xs text-sm text-ink-muted">{error.message}</p>
          <div className="mt-5">
            <Button size="sm" variant="secondary" onClick={refetch}>
              Coba lagi
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6 lg:grid lg:grid-cols-12 lg:gap-6 lg:space-y-0">
          {/* Kiri atas: Kartu saldo */}
          <div className="lg:col-span-7">
            <BalanceCard
              totalSavedAllTime={summary.totalSavedAllTime}
              totalSavingThisMonth={summary.totalSaving}
              savingByPerson={summary.savingByPerson}
            />
          </div>

          {/* Kanan atas: Aksi cepat + dua StatCard */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="grid grid-cols-4 gap-2 rounded-2xl border border-line bg-surface p-3 shadow-card sm:gap-3 sm:p-4">
              {quickActions.map(({ key, label, icon: Icon, onClick }) => (
                <button
                  key={key}
                  type="button"
                  onClick={onClick}
                  className="group flex min-h-[44px] flex-col items-center gap-2 rounded-xl py-1 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-brand-50 text-brand-700 transition-colors duration-150 group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="text-xs font-medium leading-tight text-ink">{label}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <StatCard
                label="Pengeluaran bulan ini"
                value={summary.totalExpense}
                icon={ArrowUpRight}
                tone="expense"
              />
              <StatCard
                label="Tabungan bulan ini"
                value={summary.totalSaving}
                icon={ArrowDownLeft}
                tone="saving"
              />
            </div>
          </div>

          {/* Bawah kiri: Transaksi terbaru */}
          <section className="space-y-3 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-ink">Transaksi terbaru</h2>
              <Link
                to="/transaksi"
                className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs font-semibold text-brand-600 transition-colors duration-150 hover:text-brand-700"
              >
                Lihat semua
              </Link>
            </div>

            {recentTransactions.length === 0 ? (
              <EmptyState
                icon={ArrowLeftRight}
                title="Belum ada transaksi bulan ini"
                description="Mulai catat pengeluaran atau setoran tabungan pertamamu."
                actionLabel="Catat transaksi"
                onAction={() => setTxModalType('expense')}
              />
            ) : (
              <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
                {recentTransactions.map((tx) => (
                  <TransactionItem key={tx._id} transaction={tx} />
                ))}
              </div>
            )}
          </section>

          {/* Bawah kanan: Target tabungan */}
          <section className="space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-ink">Target tabungan</h2>
              <Link
                to="/target"
                className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs font-semibold text-brand-600 transition-colors duration-150 hover:text-brand-700"
              >
                Lihat semua
              </Link>
            </div>

            {goals.length === 0 ? (
              <EmptyState
                icon={Target}
                title="Belum ada target"
                description="Buat target tabungan pertama bersama pasangan."
                actionLabel="Target baru"
                onAction={() => setGoalModalOpen(true)}
              />
            ) : (
              <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-1 lg:overflow-visible lg:pb-0">
                {goals.map((goal) => {
                  const isAchieved = goal.saved >= goal.targetAmount;
                  const daysText =
                    goal.daysLeft < 0
                      ? `Lewat ${Math.abs(goal.daysLeft)} hari`
                      : goal.daysLeft === 0
                        ? 'Hari ini jatuh tempo'
                        : `${goal.daysLeft} hari lagi`;

                  return (
                    <Link
                      key={goal._id}
                      to="/target"
                      className="block w-[264px] shrink-0 snap-start rounded-2xl border border-line bg-surface p-4 shadow-card transition-colors duration-150 hover:border-brand-500 lg:w-full"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <CategoryIcon category="Tabungan" size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink">{goal.title}</p>
                            <p className="text-xs text-ink-muted">
                              {isAchieved ? 'Tercapai' : daysText}
                            </p>
                          </div>
                        </div>
                        <span className="tabular shrink-0 text-xs font-semibold text-brand-700">
                          {goal.percent}%
                        </span>
                      </div>

                      <div className="mt-3 space-y-1.5">
                        <ProgressBar value={goal.percent} label={`Progres ${goal.title}`} />
                        <p className="tabular text-xs text-ink-muted">
                          <span className="font-semibold text-ink">{formatRupiah(goal.saved)}</span>{' '}
                          dari {formatRupiah(goal.targetAmount)}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Modal aksi cepat transaksi */}
      <Modal
        open={Boolean(txModalType)}
        onClose={() => setTxModalType(null)}
        title={txModalType === 'saving' ? 'Setor tabungan' : 'Catat pengeluaran'}
      >
        {txModalType && (
          <TransactionForm
            key={`quick-${txModalType}`}
            defaultType={txModalType}
            goals={goals}
            onSuccess={() => {
              setTxModalType(null);
              refetch();
            }}
            onCancel={() => setTxModalType(null)}
          />
        )}
      </Modal>

      {/* Modal aksi cepat target baru */}
      <Modal
        open={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        title="Target tabungan baru"
      >
        <GoalForm
          onSuccess={() => {
            setGoalModalOpen(false);
            refetch();
          }}
          onCancel={() => setGoalModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default Dashboard;
