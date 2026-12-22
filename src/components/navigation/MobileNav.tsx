import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Modal } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { MOBILE_PRIMARY_PATHS, NAV_ITEMS } from './navItems';

/** Bottom tab bar for small screens with a "More" sheet for every section. */
export function MobileNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  const primary = NAV_ITEMS.filter((item) => MOBILE_PRIMARY_PATHS.includes(item.to));
  const activeIsPrimary = MOBILE_PRIMARY_PATHS.some((path) => (path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)));

  return (
    <>
      <nav
        aria-label="Primary mobile"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around border-t border-white/[0.06] bg-ink-900/95 px-1 backdrop-blur-xl lg:hidden"
      >
        {primary.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                isActive ? 'text-mist-50' : 'text-mist-500',
              )
            }
          >
            <item.icon className="h-5 w-5" aria-hidden="true" />
            {item.shortLabel}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={cn(
            'flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
            !activeIsPrimary ? 'text-mist-50' : 'text-mist-500',
          )}
          aria-label="More sections"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
          More
        </button>
      </nav>

      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="All sections" size="md" hideClose>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMoreOpen(false)}
              className="flex flex-col gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 transition-colors hover:border-cyan-400/35 hover:bg-cyan-400/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
            >
              <item.icon className="h-5 w-5 text-cyan-300" aria-hidden="true" />
              <span className="text-sm font-semibold leading-tight text-mist-50">{item.label}</span>
              <span className="text-[11px] leading-4 text-mist-500">{item.description}</span>
            </Link>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setMoreOpen(false)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2.5 text-sm text-mist-300 hover:bg-white/[0.05]"
        >
          <X className="h-4 w-4" aria-hidden="true" /> Close
        </button>
      </Modal>
    </>
  );
}
