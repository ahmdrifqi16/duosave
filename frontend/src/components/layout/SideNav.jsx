import { NavLink } from 'react-router-dom';
import { Wallet } from 'lucide-react';
import { ACTORS, NAV_ITEMS } from '../../utils/constants';

const SideNav = () => {
  return (
    <aside className="hidden w-[248px] shrink-0 border-r border-line bg-surface lg:block">
      <div className="sticky top-0 flex h-screen flex-col justify-between px-4 py-6">
        <div>
          <div className="mb-8 flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Wallet className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <span className="block text-lg font-bold leading-tight tracking-tight text-ink">
                DuoSave
              </span>
              <span className="block text-xs font-medium text-ink-muted">Keuangan Bersama</span>
            </div>
          </div>

          <nav aria-label="Navigasi samping" className="space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  [
                    'flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm transition-colors duration-150',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600',
                    isActive
                      ? 'bg-brand-50 font-semibold text-brand-700'
                      : 'font-medium text-ink-muted hover:bg-canvas hover:text-ink',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-5 w-5 ${isActive ? 'text-brand-600' : 'text-ink-muted'}`}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="rounded-2xl border border-line bg-canvas p-3">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {ACTORS.map((actor) => (
                <span
                  key={actor.value}
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-canvas text-xs font-semibold ${actor.avatarBg} ${actor.avatarText}`}
                >
                  {actor.initial}
                </span>
              ))}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">Aku &amp; Pasangan</p>
              <p className="truncate text-[11px] text-ink-muted">Catatan berdua</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default SideNav;
