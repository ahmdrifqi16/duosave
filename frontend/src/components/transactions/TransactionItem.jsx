import { Pencil, Trash2 } from 'lucide-react';
import CategoryIcon from '../ui/CategoryIcon';
import { formatRupiah } from '../../utils/format';
import { getActorMeta } from '../../utils/constants';

const TransactionItem = ({ transaction, onEdit, onDelete }) => {
  const isSaving = transaction.type === 'saving';
  const actor = getActorMeta(transaction.by);
  const titleText = transaction.note?.trim() || transaction.category;
  const amountPrefix = isSaving ? '+' : '-';
  const hasActions = Boolean(onEdit || onDelete);

  return (
    <div className="flex items-start gap-3 px-4 py-3 sm:items-center">
      <CategoryIcon category={transaction.category} />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2 sm:items-center">
          <p className="truncate text-sm font-semibold text-ink">{titleText}</p>
          <span
            className={`tabular shrink-0 text-sm font-semibold sm:hidden ${
              isSaving ? 'text-income' : 'text-ink'
            }`}
          >
            {amountPrefix}
            {formatRupiah(transaction.amount)}
          </span>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 text-xs text-ink-muted">
            <span className="truncate">{transaction.category}</span>
            <span aria-hidden="true">•</span>
            <span className="inline-flex shrink-0 items-center gap-1">
              <span
                className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold ${actor.avatarBg} ${actor.avatarText}`}
              >
                {actor.initial}
              </span>
              <span className="font-medium text-ink-muted">{actor.label}</span>
            </span>
          </div>

          {hasActions && (
            <div className="flex shrink-0 items-center gap-1 sm:hidden">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(transaction)}
                  aria-label="Edit transaksi"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted transition-colors duration-150 hover:bg-canvas hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                >
                  <Pencil className="h-4 w-4" strokeWidth={1.75} />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(transaction)}
                  aria-label="Hapus transaksi"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted transition-colors duration-150 hover:bg-rose-50 hover:text-danger focus:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="hidden shrink-0 items-center gap-2 sm:flex">
        <span
          className={`tabular text-sm font-semibold ${
            isSaving ? 'text-income' : 'text-ink'
          }`}
        >
          {amountPrefix}
          {formatRupiah(transaction.amount)}
        </span>

        {hasActions && (
          <div className="flex items-center">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(transaction)}
                aria-label="Edit transaksi"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted transition-colors duration-150 hover:bg-canvas hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              >
                <Pencil className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(transaction)}
                aria-label="Hapus transaksi"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted transition-colors duration-150 hover:bg-rose-50 hover:text-danger focus:outline-none focus-visible:ring-2 focus-visible:ring-danger"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionItem;
