import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../../utils/constants';

const BottomNav = () => {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm lg:hidden"
    >
      <div className="mx-auto flex h-16 max-w-[720px] items-center justify-around px-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              [
                'flex min-h-[44px] min-w-[64px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-1 text-[11px] transition-colors duration-150',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
                isActive ? 'font-semibold text-brand-600' : 'font-medium text-ink-muted hover:text-ink',
              ].join(' ')
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`h-0.5 w-5 rounded-full transition-colors duration-150 ${
                    isActive ? 'bg-brand-600' : 'bg-transparent'
                  }`}
                  aria-hidden="true"
                />
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
