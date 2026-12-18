import { NavLink, Link } from 'react-router-dom';
import {
  Home,
  Shirt,
  Sparkles,
  Sun,
  CalendarDays,
  Bookmark,
  BookOpen,
  FlaskConical,
  UserCircle2,
} from 'lucide-react';
import NotificationCenter from './NotificationCenter';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/wardrobe', label: 'My Wardrobe', shortLabel: 'Wardrobe', icon: Shirt },
  { to: '/outfits', label: 'Outfits', shortLabel: 'Outfits', icon: Sparkles },
  { to: '/culture', label: 'Culture Mode', shortLabel: 'Culture', icon: Sun },
  { to: '/planner', label: 'Smart Planner', shortLabel: 'Planner', icon: CalendarDays },
  { to: '/saved', label: 'Saved Looks', shortLabel: 'Saved', icon: Bookmark },
  { to: '/case-study', label: 'Case Study', shortLabel: 'Case Study', icon: BookOpen },
];

const MOBILE_TABS = NAV_ITEMS.slice(0, 5);

export default function Layout({
  children,
  wardrobeCount,
  savedCount,
  isDemoMode,
  onToggleDemo,
  apiHealth,
  notifications,
  onDismissNotification,
  currentUser,
  onOpenAuth,
}) {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-rose/60 bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-burgundy text-ivory font-editorial text-xl leading-none shadow-sm">
              V
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-wide text-burgundy">
                VESH
              </span>
              <span className="block text-[11px] font-medium text-muted">
                AI Wardrobe Stylist
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            {NAV_ITEMS.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-burgundy text-ivory'
                      : 'text-muted hover:text-burgundy hover:bg-rose-soft'
                  }`
                }
              >
                {label}
                {to === '/wardrobe' && wardrobeCount > 0 && (
                  <span className="ml-1.5 text-xs opacity-80">({wardrobeCount})</span>
                )}
                {to === '/saved' && savedCount > 0 && (
                  <span className="ml-1.5 text-xs opacity-80">({savedCount})</span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right controls: Notifications, Demo mode pill & Account / Style Profile */}
          <div className="flex items-center gap-2">
            <NotificationCenter
              notifications={notifications}
              onDismiss={onDismissNotification}
            />

            <button
              type="button"
              onClick={onOpenAuth}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                currentUser
                  ? 'border-burgundy/40 bg-rose-soft text-burgundy hover:bg-rose/40'
                  : 'border-burgundy bg-burgundy text-ivory hover:bg-wine'
              }`}
              title={
                currentUser
                  ? `Signed in as ${currentUser.name} (${currentUser.fashionCategory}). Click to edit style preference.`
                  : 'Sign up or log in to personalize your fashion category.'
              }
            >
              <UserCircle2 className="h-3.5 w-3.5" />
              <span className="max-w-[110px] truncate">
                {currentUser
                  ? `${currentUser.name} · ${currentUser.fashionCategory}`
                  : 'Sign Up / Log In'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleDemo}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                isDemoMode
                  ? 'border-sage bg-sage-soft text-sage-dark'
                  : 'border-rose bg-surface text-ink hover:bg-rose-soft'
              }`}
              title={
                isDemoMode
                  ? 'Demo wardrobe is loaded. Click to clear demo clothes.'
                  : 'Load 8 pre-tagged sample clothes to explore immediately.'
              }
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span>{isDemoMode ? 'Demo Active' : 'Demo Mode'}</span>
            </button>

            <NavLink
              to="/case-study"
              className={({ isActive }) =>
                `lg:hidden inline-flex items-center justify-center rounded-xl border p-2 text-xs font-medium ${
                  isActive
                    ? 'border-burgundy bg-burgundy text-ivory'
                    : 'border-rose bg-surface text-ink'
                }`
              }
              aria-label="Case Study"
              title="Case Study"
            >
              <BookOpen className="h-4 w-4" />
            </NavLink>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 sm:px-6 lg:pb-12">
        {children}
      </main>

      {/* Subtle Footer (Desktop) */}
      <footer className="hidden lg:block border-t border-rose/60 bg-surface/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-xs text-muted">
          <p>
            <strong className="font-semibold text-burgundy">VESH</strong> · AI Wardrobe Stylist ·
            Full-stack React, FastAPI, PostgreSQL/SQLite &amp; Gemini Flash.
          </p>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  apiHealth?.status === 'ok'
                    ? apiHealth.ai_configured
                      ? 'bg-sage'
                      : 'bg-rose'
                    : apiHealth?.status === 'offline'
                    ? 'bg-wine'
                    : 'bg-rose/60'
                }`}
              />
              {apiHealth?.status === 'ok'
                ? apiHealth.ai_configured
                  ? `AI Ready · ${apiHealth.model} · DB: ${apiHealth.database || 'sqlite'}`
                  : `API Connected · DB: ${apiHealth.database || 'sqlite'} · Add GEMINI_API_KEY`
                : apiHealth?.status === 'offline'
                ? 'Backend offline · Start FastAPI on port 8000'
                : 'Checking backend…'}
            </span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="fixed bottom-0 inset-x-0 z-30 border-t border-rose/60 bg-surface/95 backdrop-blur-sm lg:hidden"
        aria-label="Mobile navigation"
      >
        <div className="grid grid-cols-5 px-1 py-1.5">
          {MOBILE_TABS.map(({ to, shortLabel, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-wine font-semibold' : 'text-muted hover:text-burgundy'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span>{shortLabel || label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
