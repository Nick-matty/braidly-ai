import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../lib/store.tsx'
import { GridIcon, HeartIcon, HomeIcon, PaletteIcon, ScanIcon, UserIcon } from './Icons.tsx'
import { cx } from './ui.tsx'

const NAV = [
  { to: '/', label: 'Home', icon: HomeIcon },
  { to: '/scan', label: 'AI Scan', icon: ScanIcon },
  { to: '/explore', label: 'Explore', icon: GridIcon },
  { to: '/colour', label: 'Colour', icon: PaletteIcon },
  { to: '/saved', label: 'Saved', icon: HeartIcon },
  { to: '/profile', label: 'Profile', icon: UserIcon },
]

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

export function Layout() {
  const { signedIn, me, toast } = useApp()

  return (
    <div className="min-h-dvh bg-cream text-espresso">
      <ScrollTop />
      <header className="sticky top-0 z-40 border-b border-espresso/8 bg-cream/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link to="/" className="flex items-baseline gap-1.5">
            <span className="font-display text-[22px] tracking-tight text-espresso">Braidly</span>
            <span className="rounded-full bg-espresso px-1.5 py-0.5 text-[9px] font-medium tracking-[0.14em] text-cream uppercase">
              AI
            </span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {NAV.slice(0, 5).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cx(
                    'rounded-full px-3.5 py-2 text-sm transition',
                    isActive ? 'bg-sand text-espresso' : 'text-mocha hover:bg-sand/60 hover:text-espresso',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <Link
            to={signedIn ? '/profile' : '/signin'}
            className="flex items-center gap-2 rounded-full border border-espresso/15 px-3 py-1.5 text-xs font-medium text-espresso transition hover:border-espresso/30"
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-sand text-[11px] uppercase">
              {signedIn ? me?.profile?.display_name?.slice(0, 1) || me?.user?.email.slice(0, 1) : <UserIcon className="h-3.5 w-3.5" />}
            </span>
            <span className="hidden sm:inline">{signedIn ? 'My profile' : 'Sign in'}</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 pt-6 pb-28 md:pb-16">
        <Outlet />
      </main>

      <nav
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-espresso/10 bg-cream/95 pt-2 backdrop-blur-xl md:hidden"
        aria-label="Main"
      >
        <div className="mx-auto grid max-w-lg grid-cols-6">
          {NAV.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cx(
                    'flex flex-col items-center gap-1 px-1 py-1 text-[10px] transition',
                    isActive ? 'text-espresso' : 'text-mocha/70',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={cx('grid h-8 w-8 place-items-center rounded-full', isActive && 'bg-sand')}>
                      <Icon className="h-[19px] w-[19px]" />
                    </span>
                    <span className="leading-none">{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </div>
      </nav>

      {toast ? (
        <div
          className={cx(
            'fade-in fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-3 text-sm shadow-lg md:bottom-8',
            toast.tone === 'error' ? 'bg-rose-deep text-white' : 'bg-espresso text-cream',
          )}
          role="status"
        >
          {toast.message}
        </div>
      ) : null}

      <footer className="hidden border-t border-espresso/8 px-5 py-8 text-center text-xs text-mocha/70 md:block">
        Braidly AI gives estimates to help you choose a style. It does not judge faces or measure beauty.
      </footer>
    </div>
  )
}
