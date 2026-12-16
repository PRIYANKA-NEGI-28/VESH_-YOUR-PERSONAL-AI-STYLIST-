import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  BarChart3,
  Luggage,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Bookmark,
  FlaskConical,
  Brain,
  CheckSquare,
  Square,
  Wand2,
} from 'lucide-react';
import { generateTravelPlan } from '../api/client';
import { inferCategory } from '../data/demoWardrobe';
import {
  STYLING_CONTEXTS,
  buildAutoWeekCalendar,
  generateSmartLocalOutfits,
  buildSmartTravelPlan,
} from '../utils/wardrobeIntelligence';
import ErrorBanner from '../components/ErrorBanner';

const WEATHER_OPTIONS = [
  'Warm & Sunny',
  'Mild Evening',
  'Humid / Monsoon',
  'Cool & Breezy',
  'Chilly Winter',
];

const TRIP_VIBES = [
  'Casual Sightseeing',
  'Business & Office',
  'Wedding & Festive',
  'Beach & Resort',
  'Weekend City Break',
];

export default function Planner({
  wardrobe,
  calendar,
  setCalendar,
  insights,
  preferences,
  weatherState,
  travelPlan,
  setTravelPlan,
  onMarkWorn,
  onSaveLook,
  onEnableDemo,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'calendar';

  const setTab = (tab) => {
    setSearchParams({ tab });
  };

  const wardrobeMap = useMemo(
    () => new Map(wardrobe.map((item) => [item.id, item])),
    [wardrobe]
  );

  const effectiveWeather = weatherState?.veshWeather || 'Warm & Sunny';

  // Auto-initialize 7-day calendar if wardrobe is ready and calendar is empty
  useEffect(() => {
    if (wardrobe.length >= 2 && (!calendar || calendar.length === 0)) {
      setCalendar(buildAutoWeekCalendar(wardrobe, effectiveWeather, preferences));
    }
  }, [wardrobe, calendar, effectiveWeather, preferences, setCalendar]);

  // Travel form state
  const [destination, setDestination] = useState(travelPlan?.destination || 'Jaipur');
  const [durationDays, setDurationDays] = useState(travelPlan?.duration_days || 4);
  const [tripWeather, setTripWeather] = useState(travelPlan?.weather || effectiveWeather);
  const [tripVibe, setTripVibe] = useState(travelPlan?.trip_vibe || TRIP_VIBES[0]);
  const [travelLoading, setTravelLoading] = useState(false);
  const [travelError, setTravelError] = useState(null);
  const [statusToast, setStatusToast] = useState('');

  const showToast = (msg) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(''), 3500);
  };

  // #7 Calendar actions
  const handleAutoScheduleWeek = () => {
    const fresh = buildAutoWeekCalendar(wardrobe, effectiveWeather, preferences, calendar);
    setCalendar(fresh);
    showToast('Auto-scheduled 7 non-repeating outfits for your upcoming week.');
  };

  const handleChangeDayContext = (isoDate, newContext) => {
    setCalendar((prev) =>
      prev.map((day) => {
        if (day.isoDate !== isoDate) return day;
        const picks = generateSmartLocalOutfits(wardrobe, {
          context: newContext,
          occasion: newContext,
          weather: effectiveWeather,
          mood: STYLING_CONTEXTS.find((c) => c.id === newContext)?.defaultMood || 'Effortless & Minimal',
          preferences,
          count: 1,
        });
        return {
          ...day,
          context: newContext,
          occasion: newContext,
          outfit: picks[0] || day.outfit,
        };
      })
    );
  };

  const handleSwapDayOutfit = (day) => {
    const excludeKey = day.outfit ? [[...day.outfit.item_ids].sort().join('|')] : [];
    const picks = generateSmartLocalOutfits(wardrobe, {
      context: day.context,
      occasion: day.occasion,
      weather: effectiveWeather,
      mood: STYLING_CONTEXTS.find((c) => c.id === day.context)?.defaultMood || 'Effortless & Minimal',
      preferences,
      excludeKeys: excludeKey,
      count: 1,
    });
    if (picks[0]) {
      setCalendar((prev) =>
        prev.map((d) => (d.isoDate === day.isoDate ? { ...d, outfit: picks[0] } : d))
      );
    }
  };

  const handleMarkDayWorn = (day) => {
    if (!day.outfit) return;
    onMarkWorn(day.outfit, day.occasion);
    setCalendar((prev) =>
      prev.map((d) => (d.isoDate === day.isoDate ? { ...d, worn: true } : d))
    );
    showToast(`Logged ${day.dayName}'s outfit as worn — rotation & insights updated.`);
  };

  // #9 Travel Automation actions
  const handleGenerateTravel = async (e) => {
    e.preventDefault();
    if (wardrobe.length < 2 || !destination.trim()) return;

    setTravelLoading(true);
    setTravelError(null);

    try {
      const payload = {
        items: wardrobe.map(({ id, name, category, type, colour, pattern, style, occasions }) => ({
          id,
          name,
          category,
          type,
          colour,
          pattern,
          style,
          occasions: occasions || [],
        })),
        destination: destination.trim(),
        duration_days: Number(durationDays),
        weather: tripWeather,
        trip_vibe: tripVibe,
        preferences,
      };
      const result = await generateTravelPlan(payload);
      setTravelPlan({
        ...result,
        destination: destination.trim(),
        duration_days: Number(durationDays),
        weather: tripWeather,
        trip_vibe: tripVibe,
        checkedItems: [],
        checkedEssentials: [],
      });
      showToast(`Generated AI travel capsule for ${destination.trim()}.`);
    } catch (err) {
      setTravelError({
        title: err.isRateLimited ? 'Rate limit reached' : 'AI travel planner unavailable',
        message: err.message,
      });
    } finally {
      setTravelLoading(false);
    }
  };

  const handleLocalTravelFallback = () => {
    const plan = buildSmartTravelPlan(wardrobe, {
      destination: destination.trim() || 'Jaipur',
      duration_days: Number(durationDays),
      weather: tripWeather,
      trip_vibe: tripVibe,
      preferences,
    });
    setTravelError(null);
    setTravelPlan({
      ...plan,
      destination: destination.trim() || 'Jaipur',
      duration_days: Number(durationDays),
      weather: tripWeather,
      trip_vibe: tripVibe,
      checkedItems: [],
      checkedEssentials: [],
    });
    showToast(`Built instant smart travel capsule for ${destination.trim() || 'Jaipur'}.`);
  };

  const togglePackedItem = (id) => {
    setTravelPlan((prev) => {
      if (!prev) return prev;
      const set = new Set(prev.checkedItems || []);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      return { ...prev, checkedItems: Array.from(set) };
    });
  };

  const toggleEssential = (label) => {
    setTravelPlan((prev) => {
      if (!prev) return prev;
      const set = new Set(prev.checkedEssentials || []);
      if (set.has(label)) set.delete(label);
      else set.add(label);
      return { ...prev, checkedEssentials: Array.from(set) };
    });
  };

  if (wardrobe.length < 2) {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-wine">
            Intelligent Automations
          </p>
          <h1 className="font-editorial text-4xl text-burgundy mt-1">Smart Planner</h1>
        </div>
        <div className="card p-10 text-center space-y-3">
          <p className="font-editorial text-2xl text-burgundy">
            Add at least 2 garments to unlock Smart Planner
          </p>
          <p className="text-sm text-muted max-w-md mx-auto">
            Upload your clothes or load the 8-piece Demo Wardrobe to use Outfit Calendar, Wardrobe
            Insights, and Travel Packing Automation.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <button type="button" onClick={onEnableDemo} className="btn-primary">
              <FlaskConical className="h-4 w-4" />
              <span>Load Demo Wardrobe</span>
            </button>
            <Link to="/wardrobe" className="btn-secondary">
              Go to My Wardrobe
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Sub-tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-wine">
            Personal Fashion Assistant
          </p>
          <h1 className="font-editorial text-4xl text-burgundy mt-1">Smart Planner</h1>
          <p className="text-sm text-muted mt-1">
            Weekly outfit scheduling, closet insights, and capsule travel packing—all powered by your wardrobe.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-rose bg-surface p-1 self-start md:self-auto">
          {[
            { id: 'calendar', label: 'Outfit Calendar', icon: CalendarDays },
            { id: 'insights', label: 'Wardrobe Insights', icon: BarChart3 },
            { id: 'travel', label: 'Travel Packing', icon: Luggage },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeTab === id
                  ? 'bg-burgundy text-ivory'
                  : 'text-muted hover:text-burgundy'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {statusToast && <div className="ai-pill px-4 py-2 text-xs">{statusToast}</div>}

      {/* TAB 1: #7 OUTFIT CALENDAR */}
      {activeTab === 'calendar' && (
        <section className="space-y-5">
          <div className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-2xl text-burgundy">7-Day Auto-Scheduled Outfits</h2>
              <p className="text-xs text-muted mt-0.5">
                Automatically rotates your garments across upcoming days using your weather ({effectiveWeather}) and learned preferences.
              </p>
            </div>
            <button type="button" onClick={handleAutoScheduleWeek} className="btn-primary text-xs">
              <Wand2 className="h-4 w-4" />
              <span>Auto-Schedule Week</span>
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {(calendar || []).map((day) => {
              const items = (day.outfit?.item_ids || [])
                .map((id) => wardrobeMap.get(id))
                .filter(Boolean);
              return (
                <article
                  key={day.isoDate}
                  className={`card p-4 flex flex-col gap-3.5 ${
                    day.worn ? 'border-sage bg-sage-soft/30' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-wine">
                        {day.dayName}
                      </span>
                      <span className="ml-2 text-xs text-muted">{day.dateLabel}</span>
                    </div>
                    <select
                      value={day.context}
                      onChange={(e) => handleChangeDayContext(day.isoDate, e.target.value)}
                      className="rounded-lg border border-rose bg-ivory px-2.5 py-1 text-xs font-semibold text-ink focus:border-wine focus:outline-none"
                      aria-label={`Event context for ${day.dayName}`}
                    >
                      {STYLING_CONTEXTS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {day.outfit ? (
                    <>
                      <h3 className="font-editorial text-2xl leading-tight text-ink">
                        {day.outfit.title}
                      </h3>
                      <div className="grid grid-cols-3 gap-2">
                        {items.map((item) => (
                          <div key={item.id} className="space-y-1">
                            <img
                              src={item.image}
                              alt={item.name || item.type}
                              className="aspect-square w-full rounded-lg object-cover border border-border bg-ivory"
                            />
                            <p className="text-[10px] font-medium text-ink truncate">
                              {item.name || item.type}
                            </p>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-muted leading-relaxed">{day.outfit.why}</p>
                      <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-border">
                        <button
                          type="button"
                          onClick={() => handleSwapDayOutfit(day)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border bg-ivory px-2.5 py-1.5 text-xs font-semibold text-muted hover:text-burgundy"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Swap</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMarkDayWorn(day)}
                          disabled={day.worn}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                            day.worn
                              ? 'border-sage bg-sage-soft text-sage-dark cursor-default'
                              : 'border-rose bg-surface text-burgundy hover:bg-rose-soft'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{day.worn ? 'Worn' : 'Mark Worn'}</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-muted">Click Auto-Schedule Week to generate.</p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: #8 WARDROBE INSIGHTS */}
      {activeTab === 'insights' && insights && (
        <section className="space-y-6">
          {/* Top Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="card p-4">
              <p className="text-xs text-muted">Closet Utilization</p>
              <p className="font-editorial text-3xl text-burgundy mt-1">
                {insights.utilizationPct}%
              </p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-muted">Unworn Pieces</p>
              <p className="font-editorial text-3xl text-wine mt-1">
                {insights.unusedItems.length}
              </p>
            </div>
            <div className="card p-4">
              <p className="text-xs text-muted">Logged Outfits Worn</p>
              <p className="font-editorial text-3xl text-burgundy mt-1">
                {insights.totalWears}
              </p>
            </div>
            <div className="card p-4 bg-sage-soft/50 border-sage/50">
              <p className="text-xs text-sage-dark font-medium">Fresh Combos Found</p>
              <p className="font-editorial text-3xl text-ink mt-1">
                {insights.freshCombinations.length}
              </p>
            </div>
          </div>

          {/* Learned Taste Profile */}
          <div className="card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-sage-dark" />
                <h2 className="font-editorial text-2xl text-burgundy">Learned AI Taste Profile</h2>
              </div>
              {preferences?.fashion_category && (
                <span className="ai-pill px-3 py-1 text-xs">
                  Fashion Category: {preferences.fashion_category}
                </span>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-3 text-xs">
              <div className="rounded-xl bg-ivory border border-rose/50 p-3.5 space-y-2">
                <p className="font-semibold text-ink uppercase tracking-wider text-[11px]">
                  Preferred Colours
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {insights.preferences.liked_colours.length > 0 ? (
                    insights.preferences.liked_colours.map((c) => (
                      <span key={c} className="tag-pill bg-surface">{c}</span>
                    ))
                  ) : (
                    <span className="text-muted">Like or save outfits to teach VESH your colours.</span>
                  )}
                </div>
              </div>
              <div className="rounded-xl bg-ivory border border-rose/50 p-3.5 space-y-2">
                <p className="font-semibold text-ink uppercase tracking-wider text-[11px]">
                  Preferred Styles
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {insights.preferences.liked_styles.length > 0 ? (
                    insights.preferences.liked_styles.map((s) => (
                      <span key={s} className="tag-pill bg-surface">{s}</span>
                    ))
                  ) : (
                    <span className="text-muted">Like or save outfits to teach VESH your style.</span>
                  )}
                </div>
              </div>
              <div className="rounded-xl bg-sage-soft/60 border border-sage/50 p-3.5 space-y-2">
                <p className="font-semibold text-sage-dark uppercase tracking-wider text-[11px]">
                  Rotation Cooldown
                </p>
                <p className="text-ink/85">
                  {insights.preferences.recently_worn_item_ids.length > 0
                    ? `${insights.preferences.recently_worn_item_ids.length} recently worn pieces are currently deprioritized so VESH surfaces fresh looks.`
                    : 'Mark outfits as "Wear Today" to activate automatic rotation.'}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Unused Pieces */}
            <div className="card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl text-burgundy">
                  Unused Pieces ({insights.unusedItems.length})
                </h2>
                <Link to="/wardrobe" className="text-xs font-semibold text-wine hover:underline">
                  Smart Match in Closet →
                </Link>
              </div>
              {insights.unusedItems.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {insights.unusedItems.slice(0, 6).map((item) => (
                    <div key={item.id} className="rounded-xl border border-border p-2 bg-ivory space-y-1.5">
                      <img
                        src={item.image}
                        alt={item.name || item.type}
                        className="aspect-square w-full rounded-lg object-cover bg-surface"
                      />
                      <p className="text-xs font-semibold text-ink truncate">{item.name || item.type}</p>
                      <p className="text-[10px] text-muted">{inferCategory(item)} · 0 wears</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">
                  Every garment in your wardrobe has been worn at least once!
                </p>
              )}
            </div>

            {/* Frequently Worn */}
            <div className="card p-5 space-y-3">
              <h2 className="font-editorial text-2xl text-burgundy">Most Worn Favourites</h2>
              {insights.mostWornItems.length > 0 ? (
                <div className="space-y-2.5">
                  {insights.mostWornItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl border border-border bg-ivory p-2.5"
                    >
                      <img
                        src={item.image}
                        alt={item.name || item.type}
                        className="h-12 w-12 rounded-lg object-cover bg-surface"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink truncate">
                          {item.name || item.type}
                        </p>
                        <p className="text-xs text-muted">
                          {item.colour} · {inferCategory(item)}
                        </p>
                      </div>
                      <span className="ai-pill px-2.5 py-1 text-xs">
                        {item.wearCount}× worn
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted">
                  Tap <strong>Wear Today</strong> on any outfit in Outfit Generator or Calendar to
                  start tracking your most-worn pieces.
                </p>
              )}
            </div>
          </div>

          {/* Fresh Unexplored Combinations */}
          {insights.freshCombinations.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-editorial text-3xl text-burgundy">
                New Combinations You Haven&apos;t Tried Yet
              </h2>
              <div className="grid gap-4 md:grid-cols-3">
                {insights.freshCombinations.map((combo, idx) => {
                  const items = combo.item_ids.map((id) => wardrobeMap.get(id)).filter(Boolean);
                  return (
                    <article key={idx} className="card p-4 flex flex-col gap-3">
                      <h3 className="font-editorial text-2xl text-ink">{combo.title}</h3>
                      <div className="grid grid-cols-3 gap-2">
                        {items.map((item) => (
                          <img
                            key={item.id}
                            src={item.image}
                            alt={item.name || item.type}
                            className="aspect-square w-full rounded-lg object-cover border border-border bg-ivory"
                          />
                        ))}
                      </div>
                      <p className="text-xs text-muted leading-relaxed">{combo.why}</p>
                      <button
                        type="button"
                        onClick={() => {
                          onSaveLook({
                            ...combo,
                            savedId: `look-${Date.now()}-${idx}`,
                            savedAt: new Date().toISOString(),
                            mode: 'standard',
                            occasion: 'Wardrobe Insight Remix',
                            weather: effectiveWeather,
                            mood: 'Fresh',
                          });
                          showToast(`Saved "${combo.title}" to Saved Looks.`);
                        }}
                        className="mt-auto btn-secondary text-xs w-full"
                      >
                        <Bookmark className="h-3.5 w-3.5 text-wine" />
                        <span>Save New Combo</span>
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: #9 TRAVEL AUTOMATION */}
      {activeTab === 'travel' && (
        <section className="space-y-6">
          <form onSubmit={handleGenerateTravel} className="card p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-editorial text-3xl text-burgundy">
                Capsule Travel Packing &amp; Outfit Plan
              </h2>
              <p className="text-xs text-muted mt-0.5">
                Automatically builds a lightweight mix-and-match packing list and daily outfit schedule from your closet.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Destination
                </label>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Jaipur, Goa, London"
                  className="w-full rounded-xl border border-rose bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-wine focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Duration (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full rounded-xl border border-rose bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-wine focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Expected Weather
                </label>
                <select
                  value={tripWeather}
                  onChange={(e) => setTripWeather(e.target.value)}
                  className="w-full rounded-xl border border-rose bg-canvas px-3 py-2.5 text-sm text-ink focus:border-wine focus:outline-none"
                >
                  {WEATHER_OPTIONS.map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Trip Vibe
                </label>
                <select
                  value={tripVibe}
                  onChange={(e) => setTripVibe(e.target.value)}
                  className="w-full rounded-xl border border-rose bg-canvas px-3 py-2.5 text-sm text-ink focus:border-wine focus:outline-none"
                >
                  {TRIP_VIBES.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-border">
              <button
                type="button"
                onClick={handleLocalTravelFallback}
                className="btn-secondary text-xs"
              >
                <Wand2 className="h-4 w-4 text-sage-dark" />
                <span>Instant Smart Capsule (Zero API Cost)</span>
              </button>
              <button type="submit" disabled={travelLoading} className="btn-primary">
                <Sparkles className="h-4 w-4" />
                <span>{travelLoading ? 'Generating Travel Plan…' : 'Generate AI Travel Plan'}</span>
              </button>
            </div>
          </form>

          {travelError && (
            <ErrorBanner
              title={travelError.title}
              message={travelError.message}
              onRetry={handleGenerateTravel}
              demoFallbackAction={handleLocalTravelFallback}
              demoFallbackLabel="Build Instant Smart Capsule"
            />
          )}

          {travelPlan && (
            <div className="space-y-6">
              <div className="card border-sage/60 bg-sage-soft/50 p-5 space-y-1.5">
                <p className="ai-pill text-[11px]">
                  <Luggage className="h-3.5 w-3.5" />
                  <span>
                    {travelPlan.destination} · {travelPlan.duration_days} Days · {travelPlan.weather}
                  </span>
                </p>
                <p className="text-sm text-ink font-medium leading-relaxed">
                  {travelPlan.summary}
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {/* Checkable Capsule Wardrobe Packing List */}
                <div className="card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-editorial text-2xl text-burgundy">
                      Wardrobe Packing List ({travelPlan.packing_item_ids?.length || 0} pieces)
                    </h3>
                    <span className="text-xs text-muted">
                      {(travelPlan.checkedItems || []).length}/{travelPlan.packing_item_ids?.length || 0} packed
                    </span>
                  </div>
                  <div className="space-y-2">
                    {(travelPlan.packing_item_ids || []).map((id) => {
                      const item = wardrobeMap.get(id);
                      if (!item) return null;
                      const checked = (travelPlan.checkedItems || []).includes(id);
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => togglePackedItem(id)}
                          className={`w-full flex items-center gap-3 rounded-xl border p-2.5 text-left transition-colors ${
                            checked
                              ? 'border-sage bg-sage-soft/50 opacity-75'
                              : 'border-border bg-ivory hover:border-rose'
                          }`}
                        >
                          {checked ? (
                            <CheckSquare className="h-4 w-4 text-sage-dark shrink-0" />
                          ) : (
                            <Square className="h-4 w-4 text-muted shrink-0" />
                          )}
                          <img
                            src={item.image}
                            alt={item.name || item.type}
                            className="h-10 w-10 rounded-lg object-cover bg-surface"
                          />
                          <div className="min-w-0 flex-1">
                            <p className={`text-xs font-semibold truncate ${checked ? 'line-through text-muted' : 'text-ink'}`}>
                              {item.name || item.type}
                            </p>
                            <p className="text-[11px] text-muted">
                              {inferCategory(item)} · {item.colour}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Essentials Checklist */}
                <div className="card p-5 space-y-3">
                  <h3 className="font-editorial text-2xl text-burgundy">
                    Weather &amp; Trip Essentials
                  </h3>
                  <div className="space-y-2">
                    {(travelPlan.essentials_checklist || []).map((label) => {
                      const checked = (travelPlan.checkedEssentials || []).includes(label);
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => toggleEssential(label)}
                          className={`w-full flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                            checked
                              ? 'border-sage bg-sage-soft/50 text-muted line-through'
                              : 'border-border bg-ivory text-ink hover:border-rose'
                          }`}
                        >
                          {checked ? (
                            <CheckSquare className="h-4 w-4 text-sage-dark shrink-0" />
                          ) : (
                            <Square className="h-4 w-4 text-muted shrink-0" />
                          )}
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Day-by-Day Outfit Schedule */}
              <div className="space-y-3">
                <h3 className="font-editorial text-3xl text-burgundy">Day-by-Day Outfit Plan</h3>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {(travelPlan.daily_plan || []).map((day) => {
                    const items = (day.item_ids || [])
                      .map((id) => wardrobeMap.get(id))
                      .filter(Boolean);
                    return (
                      <article key={day.day} className="card p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-wine">
                            Day 0{day.day}
                          </span>
                          <span className="text-[11px] text-muted">{day.label}</span>
                        </div>
                        <h4 className="font-editorial text-2xl text-ink">{day.title}</h4>
                        <div className="grid grid-cols-3 gap-2">
                          {items.map((item) => (
                            <img
                              key={item.id}
                              src={item.image}
                              alt={item.name || item.type}
                              className="aspect-square w-full rounded-lg object-cover border border-border bg-ivory"
                            />
                          ))}
                        </div>
                        <p className="text-xs text-muted leading-relaxed">{day.tip}</p>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
