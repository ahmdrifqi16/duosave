const TONE_CLASSES = {
  brand: 'bg-brand-500',
  warning: 'bg-warning',
  danger: 'bg-danger',
};

const ProgressBar = ({ value = 0, tone = 'brand', label }) => {
  const clamped = Math.min(100, Math.max(0, Number(value) || 0));

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || 'Progres'}
      className="h-2 w-full overflow-hidden rounded-full bg-brand-100"
    >
      <div
        style={{ width: `${clamped}%` }}
        className={[
          'h-full rounded-full transition-[width] duration-200',
          TONE_CLASSES[tone] || TONE_CLASSES.brand,
        ].join(' ')}
      />
    </div>
  );
};

export default ProgressBar;
