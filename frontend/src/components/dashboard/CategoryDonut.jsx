import { PieChart as PieChartIcon } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import CategoryIcon from '../ui/CategoryIcon';
import EmptyState from '../ui/EmptyState';
import { CATEGORY_META } from '../../utils/constants';
import { formatRupiah } from '../../utils/format';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-card">
      <p className="font-semibold text-ink">{item.category}</p>
      <p className="tabular mt-1 font-medium text-ink-muted">
        {formatRupiah(item.total)} ({item.percent}%)
      </p>
    </div>
  );
};

const CategoryDonut = ({ data = [], totalExpense = 0 }) => {
  if (!data || data.length === 0 || totalExpense <= 0) {
    return (
      <EmptyState
        icon={PieChartIcon}
        title="Belum ada pengeluaran bulan ini"
        description="Catat pengeluaran pada bulan yang dipilih untuk melihat rincian per kategori."
      />
    );
  }

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
      <h2 className="text-base font-semibold text-ink">Rincian pengeluaran</h2>
      <p className="mt-1 text-xs text-ink-muted">Distribusi per kategori bulan terpilih</p>

      <div className="relative mx-auto mt-4 h-[220px] w-full max-w-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="total"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={64}
              outerRadius={92}
              paddingAngle={2}
              stroke="none"
              isAnimationActive={false}
            >
              {data.map((entry) => {
                const color = CATEGORY_META[entry.category]?.chartColor || '#64748B';
                return <Cell key={entry.category} fill={color} />;
              })}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <span className="text-[11px] font-medium text-ink-muted">Total</span>
          <span className="tabular mt-1 text-sm font-bold text-ink sm:text-base">
            {formatRupiah(totalExpense)}
          </span>
        </div>
      </div>

      <ul className="mt-4 divide-y divide-line">
        {data.map((item) => (
          <li key={item.category} className="flex items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <CategoryIcon category={item.category} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{item.category}</p>
                <p className="tabular text-xs text-ink-muted">{item.percent}%</p>
              </div>
            </div>
            <span className="tabular shrink-0 text-sm font-semibold text-ink">
              {formatRupiah(item.total)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default CategoryDonut;
