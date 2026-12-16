import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Sparkles,
  Sun,
  Bookmark,
  ShieldCheck,
  FlaskConical,
  CalendarDays,
  BarChart3,
  Luggage,
  CloudSun,
  CheckCircle2,
} from 'lucide-react';

export default function Home({
  wardrobe,
  wardrobeCount,
  savedCount,
  todayPick,
  weatherState,
  insights,
  isDemoMode,
  onEnableDemo,
  onMarkWorn,
  onSaveLook,
}) {
  const wardrobeMap = useMemo(
    () => new Map((wardrobe || []).map((i) => [i.id, i])),
    [wardrobe]
  );

  const todayPickItems = useMemo(
    () => (todayPick?.item_ids || []).map((id) => wardrobeMap.get(id)).filter(Boolean),
    [todayPick, wardrobeMap]
  );

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="card p-6 sm:p-10 lg:p-12 border-rose/70">
        <div className="max-w-3xl space-y-5">
          <div className="ai-pill px-3 py-1">
            <ShieldCheck className="h-3.5 w-3.5 text-sage-dark" />
            <span>Personal Fashion Assistant · Private &amp; Browser-Stored</span>
          </div>

          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl leading-[1.06] text-burgundy">
            Style what you already own—for every occasion, weather, and Indian festival.
          </h1>

          <p className="text-base sm:text-lg text-muted leading-relaxed max-w-2xl">
            VESH learns your taste, tracks outfit rotation, syncs with live weather, auto-schedules
            your week, and packs smart travel capsules—powered by Gemini Flash and zero-cost local
            intelligence.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link to="/wardrobe" className="btn-primary px-5 py-3">
              <Camera className="h-4 w-4" />
              <span>{wardrobeCount > 0 ? 'Manage My Wardrobe' : 'Add Your First Piece'}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {!isDemoMode && wardrobeCount === 0 && (
              <button
                type="button"
                onClick={onEnableDemo}
                className="btn-secondary px-5 py-3"
              >
                <FlaskConical className="h-4 w-4 text-sage-dark" />
                <span>Try Demo Wardrobe (8 pieces)</span>
              </button>
            )}

            {wardrobeCount >= 2 && (
              <Link to="/planner" className="btn-secondary px-5 py-3">
                <CalendarDays className="h-4 w-4 text-wine" />
                <span>Open Smart Planner</span>
              </Link>
            )}
          </div>
        </div>

        {/* Quick stats bar */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-rose/60">
          <div className="rounded-xl bg-ivory p-3.5 border border-rose/50">
            <p className="text-xs font-medium text-muted">In Your Closet</p>
            <p className="mt-1 font-editorial text-3xl text-burgundy">{wardrobeCount}</p>
          </div>
          <div className="rounded-xl bg-ivory p-3.5 border border-rose/50">
            <p className="text-xs font-medium text-muted">Saved Looks</p>
            <p className="mt-1 font-editorial text-3xl text-burgundy">{savedCount}</p>
          </div>
          <div className="rounded-xl bg-ivory p-3.5 border border-rose/50">
            <p className="text-xs font-medium text-muted">Closet Utilization</p>
            <p className="mt-1 font-editorial text-3xl text-burgundy">
              {insights?.utilizationPct ?? 0}%
            </p>
          </div>
          <div className="rounded-xl bg-sage-soft p-3.5 border border-sage/50">
            <p className="text-xs font-medium text-sage-dark">Weather Sync</p>
            <p className="mt-1 font-editorial text-2xl sm:text-3xl text-ink truncate">
              {weatherState ? `${weatherState.tempC}°C` : 'Ready'}
            </p>
          </div>
        </div>
      </section>

      {/* #1 Smart Daily Outfit Suggestion Card */}
      {todayPick && todayPickItems.length >= 2 && (
        <section className="card border-sage/60 bg-surface p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="ai-pill text-[11px]">
                <CloudSun className="h-3.5 w-3.5" />
                <span>
                  Today&apos;s Automatic Smart Pick · {weatherState?.veshWeather || 'Mild Weather'}
                </span>
              </p>
              <h2 className="font-editorial text-3xl text-burgundy">{todayPick.title}</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onMarkWorn && onMarkWorn(todayPick, 'Today')}
                className="btn-primary text-xs"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Wear Today</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onSaveLook &&
                  onSaveLook({
                    ...todayPick,
                    savedId: `look-${Date.now()}`,
                    savedAt: new Date().toISOString(),
                    mode: 'standard',
                    occasion: 'Daily Smart Pick',
                    weather: weatherState?.veshWeather || 'Mild Evening',
                    mood: 'Effortless & Minimal',
                  })
                }
                className="btn-secondary text-xs"
              >
                <Bookmark className="h-3.5 w-3.5 text-wine" />
                <span>Save Look</span>
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3 items-center">
            <div className="flex gap-2.5">
              {todayPickItems.map((item) => (
                <div key={item.id} className="w-20 sm:w-24 space-y-1">
                  <img
                    src={item.image}
                    alt={item.name || item.type}
                    className="aspect-square w-full rounded-xl object-cover border border-border bg-ivory"
                  />
                  <p className="text-[11px] font-medium text-ink truncate">
                    {item.name || item.type}
                  </p>
                </div>
              ))}
            </div>
            <p className="md:col-span-2 text-sm text-ink/85 leading-relaxed rounded-xl bg-sage-soft/60 border border-sage/40 p-4">
              {todayPick.why}
            </p>
          </div>
        </section>
      )}

      {/* Automation Destinations */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link to="/outfits" className="card p-5 hover:border-wine/60 transition-colors group">
          <Sparkles className="h-5 w-5 text-sage-dark" />
          <h3 className="mt-3 text-base font-semibold text-ink group-hover:text-wine transition-colors">
            Smart Outfit Generator
          </h3>
          <p className="mt-1 text-xs text-muted leading-relaxed">
            Context-aware looks (College, Office, Party, Wedding) with live weather sync, AI learning, and instant replace.
          </p>
        </Link>

        <Link to="/culture" className="card p-5 hover:border-burgundy/60 transition-colors group">
          <Sun className="h-5 w-5 text-wine" />
          <h3 className="mt-3 text-base font-semibold text-ink group-hover:text-burgundy transition-colors">
            Culture Mode
          </h3>
          <p className="mt-1 text-xs text-muted leading-relaxed">
            Indian festival styling for Diwali, Holi, Navratri, Eid, Onam &amp; more with cultural notes.
          </p>
        </Link>

        <Link to="/planner?tab=calendar" className="card p-5 hover:border-wine/60 transition-colors group">
          <CalendarDays className="h-5 w-5 text-burgundy" />
          <h3 className="mt-3 text-base font-semibold text-ink group-hover:text-burgundy transition-colors">
            Outfit Calendar
          </h3>
          <p className="mt-1 text-xs text-muted leading-relaxed">
            Auto-schedule 7 days of non-repeating outfits tailored to each day&apos;s event and weather.
          </p>
        </Link>

        <Link to="/planner?tab=insights" className="card p-5 hover:border-sage transition-colors group">
          <BarChart3 className="h-5 w-5 text-sage-dark" />
          <h3 className="mt-3 text-base font-semibold text-ink group-hover:text-burgundy transition-colors">
            Wardrobe Insights
          </h3>
          <p className="mt-1 text-xs text-muted leading-relaxed">
            Spot unworn clothes, most-worn favourites, learned taste profile, and fresh unexplored combos.
          </p>
        </Link>

        <Link to="/planner?tab=travel" className="card p-5 hover:border-rose transition-colors group">
          <Luggage className="h-5 w-5 text-wine" />
          <h3 className="mt-3 text-base font-semibold text-ink group-hover:text-burgundy transition-colors">
            Travel Packing Automation
          </h3>
          <p className="mt-1 text-xs text-muted leading-relaxed">
            Generate a mix-and-match capsule packing list and day-by-day outfit plan for any trip.
          </p>
        </Link>

        <Link to="/saved" className="card p-5 hover:border-rose transition-colors group">
          <Bookmark className="h-5 w-5 text-burgundy" />
          <h3 className="mt-3 text-base font-semibold text-ink group-hover:text-burgundy transition-colors">
            Saved Looks
          </h3>
          <p className="mt-1 text-xs text-muted leading-relaxed">
            Your personal lookbook stored privately in your browser—ready whenever you need it.
          </p>
        </Link>
      </section>
    </div>
  );
}
