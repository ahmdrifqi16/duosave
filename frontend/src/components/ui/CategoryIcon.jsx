import { CATEGORY_META } from '../../utils/constants';

const CategoryIcon = ({ category, size = 'md' }) => {
  const meta = CATEGORY_META[category] || CATEGORY_META.Lainnya;
  const Icon = meta.icon;
  const boxSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <div
      className={[
        'inline-flex shrink-0 items-center justify-center rounded-xl',
        boxSize,
        meta.bgClass,
        meta.textClass,
      ].join(' ')}
      aria-hidden="true"
    >
      <Icon className={iconSize} strokeWidth={1.75} />
    </div>
  );
};

export default CategoryIcon;
