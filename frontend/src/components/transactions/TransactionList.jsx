import { useMemo } from 'react';
import TransactionItem from './TransactionItem';
import { formatDateGroup, toDateInputValue } from '../../utils/format';

const TransactionList = ({ transactions = [], onEdit, onDelete }) => {
  const groups = useMemo(() => {
    const map = new Map();
    for (const tx of transactions) {
      const key = toDateInputValue(tx.date);
      if (!map.has(key)) {
        map.set(key, { key, rawDate: tx.date, items: [] });
      }
      map.get(key).items.push(tx);
    }
    return Array.from(map.values());
  }, [transactions]);

  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <section key={group.key} className="space-y-2">
          <h2 className="px-1 text-xs font-semibold text-ink-muted">
            {formatDateGroup(group.rawDate)}
          </h2>
          <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
            {group.items.map((tx) => (
              <TransactionItem
                key={tx._id}
                transaction={tx}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default TransactionList;
