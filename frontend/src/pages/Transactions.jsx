import { useState } from 'react';
import { AlertCircle, ArrowLeftRight, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/layout/PageHeader';
import Button from '../components/ui/Button';
import Segmented from '../components/ui/Segmented';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';
import TransactionList from '../components/transactions/TransactionList';
import TransactionForm from '../components/transactions/TransactionForm';
import useFetch from '../hooks/useFetch';
import transactionService from '../services/transactionService';
import { getCurrentMonth } from '../utils/format';

const TYPE_FILTER_OPTIONS = [
  { value: 'all', label: 'Semua' },
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'saving', label: 'Tabungan' },
];

const Transactions = () => {
  const [typeFilter, setTypeFilter] = useState('all');
  const [byFilter, setByFilter] = useState('all');
  const [month, setMonth] = useState(getCurrentMonth);

  const [formOpen, setFormOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deletingTx, setDeletingTx] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const {
    data: transactions,
    loading,
    error,
    refetch,
  } = useFetch(
    () => transactionService.list({ type: typeFilter, by: byFilter, month }),
    [typeFilter, byFilter, month],
    { initialData: [] }
  );

  const openCreateModal = () => {
    setEditingTx(null);
    setFormOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTx(tx);
    setFormOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTx) return;
    setDeleting(true);
    try {
      await transactionService.remove(deletingTx._id);
      toast.success('Transaksi dihapus');
      setDeletingTx(null);
      refetch();
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus transaksi');
    } finally {
      setDeleting(false);
    }
  };

  const hasActiveFilter = typeFilter !== 'all' || byFilter !== 'all';

  return (
    <div>
      <PageHeader
        title="Transaksi"
        subtitle="Catat pengeluaran harian dan setoran tabungan berdua"
        action={
          <Button size="sm" onClick={openCreateModal} className="hidden sm:inline-flex">
            <span className="inline-flex items-center gap-2">
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              <span>Tambah</span>
            </span>
          </Button>
        }
      />

      {/* Filter */}
      <section className="mb-6 space-y-3 rounded-2xl border border-line bg-surface p-4 shadow-card">
        <Segmented
          fullWidth
          ariaLabel="Filter tipe transaksi"
          options={TYPE_FILTER_OPTIONS}
          value={typeFilter}
          onChange={setTypeFilter}
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="filter-by" className="mb-1 block text-xs font-medium text-ink-muted">
              Pelaku
            </label>
            <select
              id="filter-by"
              value={byFilter}
              onChange={(event) => setByFilter(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3 text-sm font-medium text-ink focus:border-brand-600 focus:outline-none"
            >
              <option value="all">Semua</option>
              <option value="Aku">Aku</option>
              <option value="Pasangan">Pasangan</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-month" className="mb-1 block text-xs font-medium text-ink-muted">
              Bulan
            </label>
            <input
              id="filter-month"
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-line bg-canvas px-3 text-sm font-medium text-ink focus:border-brand-600 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Konten daftar */}
      {loading ? (
        <div className="divide-y divide-line rounded-2xl border border-line bg-surface px-4 py-1 shadow-card">
          <Skeleton.Row />
          <Skeleton.Row />
          <Skeleton.Row />
          <Skeleton.Row />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center rounded-2xl border border-line bg-surface px-6 py-10 text-center shadow-card">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-danger">
            <AlertCircle className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <p className="text-base font-semibold text-ink">Gagal memuat transaksi</p>
          <p className="mt-1 max-w-xs text-sm text-ink-muted">{error.message}</p>
          <div className="mt-5">
            <Button size="sm" variant="secondary" onClick={refetch}>
              Coba lagi
            </Button>
          </div>
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title={hasActiveFilter ? 'Tidak ada transaksi yang cocok' : 'Belum ada transaksi bulan ini'}
          description={
            hasActiveFilter
              ? 'Ubah filter tipe, pelaku, atau bulan untuk melihat catatan lainnya.'
              : 'Tambahkan pengeluaran harian atau setoran tabungan pertamamu bulan ini.'
          }
          actionLabel="Tambah transaksi"
          onAction={openCreateModal}
        />
      ) : (
        <TransactionList
          transactions={transactions}
          onEdit={openEditModal}
          onDelete={(tx) => setDeletingTx(tx)}
        />
      )}

      {/* Tombol melayang di mobile */}
      <button
        type="button"
        onClick={openCreateModal}
        aria-label="Tambah transaksi"
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-card transition-colors duration-150 hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 sm:hidden"
      >
        <Plus className="h-6 w-6" strokeWidth={2} />
      </button>

      {/* Modal tambah / edit */}
      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTx(null);
        }}
        title={editingTx ? 'Edit transaksi' : 'Catat transaksi'}
      >
        <TransactionForm
          key={editingTx?._id || 'new'}
          initialData={editingTx}
          onSuccess={() => {
            setFormOpen(false);
            setEditingTx(null);
            refetch();
          }}
          onCancel={() => {
            setFormOpen(false);
            setEditingTx(null);
          }}
        />
      </Modal>

      {/* Dialog konfirmasi hapus */}
      <ConfirmDialog
        open={Boolean(deletingTx)}
        onClose={() => setDeletingTx(null)}
        onConfirm={handleDeleteConfirm}
        title="Hapus transaksi?"
        description="Hapus transaksi ini? Tindakan ini tidak bisa dibatalkan."
        confirmLabel="Hapus"
        loading={deleting}
      />
    </div>
  );
};

export default Transactions;
