const Segmented = ({ options = [], value, onChange, fullWidth = false, ariaLabel = 'Pilihan' }) => {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'inline-flex items-center rounded-full border border-line bg-canvas p-1',
        fullWidth ? 'w-full' : '',
      ].join(' ')}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={[
              'min-h-[44px] rounded-full px-4 text-sm transition-colors duration-150',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
              fullWidth ? 'flex-1' : '',
              isActive
                ? 'bg-surface font-semibold text-ink shadow-sm'
                : 'font-medium text-ink-muted hover:text-ink',
            ].join(' ')}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};

export default Segmented;
