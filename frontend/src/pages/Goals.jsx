import { useState } from 'react';
import { AlertCircle, Plus, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/layout/PageHeader';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import Skeleton from '../components/ui/Skeleton';
import GoalCard from '../components/goals/GoalCard';
import GoalForm from '../components/goals/GoalForm';
import TransactionForm from '../components/transactions/TransactionForm';
import useFetch from '../hooks/useFetch';
import goalService from '../services/goalService';

const Goals = () => {
  const [goalFormOpen, setGoalFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [depositGoal, setDepositGoal] = useState(null);
  const [deletingGoal, setDeletingGoal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const {
    data: goals,
    loading,
    error,
    refetch,
  } = useFetch(() => goalService.list(), [], { initialData: [] });

  const openCreateGoal = () => {
    setEditingGoal(null);
    setGoalFormOpen(true);
  };

  const openEditGoal = (goal) => {
    setEditingGoal(goal);
    setGoalFormOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingGoal) return;
    setDeleting(true);
    try {
      await goalService.remove(deletingGoal._id);
      toast.success('Target dihapus');
      setDeletingGoal(null);
      refetch();
    } catch (err) {
      toast.error(err.message || 'Gagal menghapus target');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Target Tabungan"
        subtitle="Rencanakan tujuan keuangan berdua dan pantau progresnya"
        action={
          <Button size="sm" onClick={openCreateGoal}>
            <span className="inline-flex items-center gap-2">
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              <span>Target baru</span>
            </span>
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton.Card />
          <Skeleton.Card />
          <Skeleton.Card />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center rounded-2xl border border-line bg-surface px-6 py-10 text-center shadow-card">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-danger">
            <AlertCircle className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <p className="text-base font-semibold text-ink">Gagal memuat target</p>
          <p className="mt-1 max-w-xs text-sm text-ink-muted">{error.message}</p>
          <div className="mt-5">
            <Button size="sm" variant="secondary" onClick={refetch}>
              Coba lagi
            </Button>
          </div>
        </div>
      ) : goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="Belum ada target tabungan"
          description="Mulai buat target bersama seperti Liburan ke Bali atau Dana Darurat."
          actionLabel="Target baru"
          onAction={openCreateGoal}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {goals.map((goal) => (
            <GoalCard
              key={goal._id}
              goal={goal}
              onDeposit={(selected) => setDepositGoal(selected)}
              onEdit={openEditGoal}
              onDelete={(selected) => setDeletingGoal(selected)}
            />
          ))}
        </div>
      )}

      {/* Modal tambah / edit target */}
      <Modal
        open={goalFormOpen}
        onClose={() => {
          setGoalFormOpen(false);
          setEditingGoal(null);
        }}
        title={editingGoal ? 'Edit target' : 'Target tabungan baru'}
      >
        <GoalForm
          key={editingGoal?._id || 'new'}
          initialData={editingGoal}
          onSuccess={() => {
            setGoalFormOpen(false);
            setEditingGoal(null);
            refetch();
          }}
          onCancel={() => {
            setGoalFormOpen(false);
            setEditingGoal(null);
          }}
        />
      </Modal>

      {/* Modal setor cepat ke target */}
      <Modal
        open={Boolean(depositGoal)}
        onClose={() => setDepositGoal(null)}
        title={depositGoal ? `Setor: ${depositGoal.title}` : 'Setor tabungan'}
      >
        {depositGoal && (
          <TransactionForm
            key={`deposit-${depositGoal._id}`}
            defaultType="saving"
            defaultGoalId={depositGoal._id}
            goals={goals}
            onSuccess={() => {
              setDepositGoal(null);
              refetch();
            }}
            onCancel={() => setDepositGoal(null)}
          />
        )}
      </Modal>

      {/* Dialog konfirmasi hapus target */}
      <ConfirmDialog
        open={Boolean(deletingGoal)}
        onClose={() => setDeletingGoal(null)}
        onConfirm={handleDeleteConfirm}
        title="Hapus target ini?"
        description="Setoran yang sudah tercatat tetap tersimpan sebagai tabungan tanpa target."
        confirmLabel="Hapus target"
        loading={deleting}
      />
    </div>
  );
};

export default Goals;
