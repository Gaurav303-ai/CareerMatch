import { useState } from 'react'
import {
  BarChart3,
  BriefcaseBusiness,
  ChevronDown,
  FileClock,
  LayoutDashboard,
  Menu,
  Sparkles,
  X,
} from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'

const navigation = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/analysis', label: 'Analysis Results', icon: BarChart3 },
  { to: '/history', label: 'Analysis History', icon: FileClock },
]

function Brand({ onClick }) {
  return (
    <NavLink
      to="/"
      onClick={onClick}
      className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-5"
      aria-label="CareerMatch AI home"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-sm">
        <BriefcaseBusiness size={19} strokeWidth={2.2} />
      </span>
      <span>
        <span className="block font-display text-[17px] font-bold tracking-tight text-slate-900">
          Career<span className="text-indigo-600">Match</span>
        </span>
        <span className="-mt-0.5 block text-[10px] font-medium tracking-wide text-slate-400">
          AI RESUME ANALYZER
        </span>
      </span>
    </NavLink>
  )
}

function Sidebar({ mobile = false, onNavigate }) {
  return (
    <aside
      className={`${mobile ? 'h-full w-[min(18rem,88vw)] shadow-2xl' : 'hidden w-64 shrink-0 border-r border-slate-200/80 lg:flex'} flex flex-col bg-white`}
    >
      <Brand onClick={onNavigate} />
      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Main navigation">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-50 to-violet-50/70 text-indigo-700 ring-1 ring-indigo-100'
                  : 'text-slate-600 hover:bg-slate-50'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={17} className={isActive ? 'text-indigo-600' : 'text-slate-400'} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="mx-3 mb-4 rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50 p-4">
        <div className="mb-2 flex items-center gap-2 text-indigo-700">
          <Sparkles size={15} />
          <span className="text-xs font-semibold">Demo workspace</span>
        </div>
        <p className="text-xs leading-relaxed text-slate-500">
          Resume PDFs are stored in your workspace. Analysis and history are sample data.
        </p>
      </div>
      <div className="flex items-center gap-3 border-t border-slate-100 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
          AM
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-semibold leading-tight text-slate-800">Alex Morgan</p>
          <p className="text-[11px] leading-tight text-slate-500">Job seeker</p>
        </div>
        <ChevronDown size={15} className="text-slate-400" />
      </div>
    </aside>
  )
}

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const pageTitle =
    navigation.find(({ to, end }) =>
      end ? location.pathname === to : location.pathname.startsWith(to),
    )?.label ?? 'CareerMatch'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <Sidebar />
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/35"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex">
            <Sidebar mobile onNavigate={() => setMobileOpen(false)} />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Close menu"
            >
              <X size={19} />
            </button>
          </div>
        </div>
      )}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={20} />
              </button>
              <div>
                <p className="text-xs font-medium text-indigo-600">Welcome back, Alex</p>
                <p className="font-display text-sm font-bold text-slate-900">{pageTitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold text-indigo-700 sm:inline-flex">
                Demo mode
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 lg:hidden">
                AM
              </div>
            </div>
          </div>
        </header>
        <Outlet />
      </div>
    </div>
  )
}
