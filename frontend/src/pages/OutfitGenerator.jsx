import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  CloudSun,
  Smile,
  Calendar,
  FlaskConical,
  ArrowRight,
  LocateFixed,
  Compass,
  Brain,
} from 'lucide-react';
import { generateOutfits } from '../api/client';
import { buildDemoPreviewOutfits } from '../data/demoWardrobe';
import {
  STYLING_CONTEXTS,
  generateSmartLocalOutfits,
} from '../utils/wardrobeIntelligence';
import OutfitCard from '../components/OutfitCard';
import { OutfitCardSkeleton } from '../components/Skeletons';
import ErrorBanner from '../components/ErrorBanner';

const WEATHER_PRESETS = [
  'Warm & Sunny',
  'Mild Evening',
  'Humid / Monsoon',
  'Cool & Breezy',
  'Chilly Winter',
];

const MOOD_PRESETS = [
  'Effortless & Minimal',
  'Sharp & Confident',
  'Warm & Artisanal',
  'Playful & Relaxed',
  'Polished & Elevated',
];

function comboKey(ids) {
  return [...(ids || [])].sort().join('|');
}

export default function OutfitGenerator({
  wardrobe,
  savedLooks,
  feedback,
  preferences,
  weatherState,
  onSyncBrowserWeather,
  onSyncCityWeather,
  weatherLoading,
  weatherError,
  onSaveLook,
  onLikeLook,
  onDislikeLook,
  onMarkWorn,
  onEnableDemo,
}) {
  const [context, setContext] = useState('Casual');
  const [customOccasion, setCustomOccasion] = useState('');
  const [weather, setWeather] = useState(weatherState?.veshWeather || WEATHER_PRESETS[0]);
  const [mood, setMood] = useState(MOOD_PRESETS[0]);
  const [cityInput, setCityInput] = useState('');
  const [outfits, setOutfits] = useState([]);
  const [hasAiResults, setHasAiResults] = useState(false);
  const [isDemoPreview, setIsDemoPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState('');

  // #6 Weather Automation: automatically update weather & local suggestions when live weather changes
  useEffect(() => {
    if (weatherState?.veshWeather) {
      setWeather(weatherState.veshWeather);
    }
  }, [weatherState?.veshWeather]);

  const effectiveOccasion = customOccasion.trim() || context;

  // #1 Smart Outfit Suggestions: auto-populate & reactively refresh when weather/context/wardrobe changes (zero API cost)
  useEffect(() => {
    if (wardrobe.length < 2) {
      setOutfits([]);
      return;
    }
    if (!hasAiResults) {
      const smart = generateSmartLocalOutfits(wardrobe, {
        context,
        occasion: effectiveOccasion,
        weather,
        mood,
        preferences,
        count: 3,
      });
      setOutfits(smart);
    }
  }, [wardrobe, context, effectiveOccasion, weather, mood, preferences, hasAiResults]);

  const wardrobeMap = useMemo(
    () => new Map(wardrobe.map((item) => [item.id, item])),
    [wardrobe]
  );

  const savedKeys = useMemo(
    () => new Set(savedLooks.map((l) => `${l.title}::${(l.item_ids || []).join(',')}`)),
    [savedLooks]
  );

  const likedKeys = useMemo(
    () => new Set((feedback?.liked || []).map((l) => comboKey(l.item_ids))),
    [feedback?.liked]
  );

  const todayIso = new Date().toISOString().slice(0, 10);
  const wornTodayKeys = useMemo(
    () =>
      new Set(
        (feedback?.wornHistory || [])
          .filter((w) => String(w.wornAt || '').startsWith(todayIso))
          .map((w) => comboKey(w.item_ids))
      ),
    [feedback?.wornHistory, todayIso]
  );

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handleSelectContext = (ctx) => {
    setContext(ctx.id);
    setMood(ctx.defaultMood);
    setHasAiResults(false);
  };

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    if (wardrobe.length < 2) return;

    setIsLoading(true);
    setError(null);
    setIsDemoPreview(false);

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
        occasion: effectiveOccasion,
        context,
        weather,
        mood,
        culture_mode: false,
        preferences,
      };
      const result = await generateOutfits(payload);
      setOutfits(result.outfits || []);
      setHasAiResults(true);
      showToast('Generated 3 Gemini AI outfits using your learned taste & rotation.');
    } catch (err) {
      setError({
        title: err.isRateLimited
          ? 'Rate limit reached'
          : err.isConfigError
          ? 'Gemini API key not configured'
          : 'Could not generate AI outfits',
        message: err.message,
        allowDemoPreview: Boolean(err.isConfigError || err.status === 0),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoPreview = () => {
    setError(null);
    setIsDemoPreview(true);
    setHasAiResults(true);
    setOutfits(
      buildDemoPreviewOutfits(wardrobe, {
        occasion: effectiveOccasion,
        weather,
        mood,
        cultureMode: false,
      })
    );
  };

  // #12 Feedback Automation: Dislike & immediately replace that single card with a fresh non-repetitive combo
  const handleDislikeReplace = (outfit, idx) => {
    onDislikeLook(outfit);
    const excludeKeys = outfits.map((o) => comboKey(o.item_ids));
    const replacements = generateSmartLocalOutfits(wardrobe, {
      context,
      occasion: effectiveOccasion,
      weather,
      mood,
      preferences,
      excludeKeys,
      count: 1,
    });
    if (replacements.length > 0) {
      setOutfits((prev) => prev.map((o, i) => (i === idx ? replacements[0] : o)));
      showToast('Feedback saved — replaced with a fresh combination.');
    } else {
      showToast('Feedback saved — AI will avoid this combination.');
    }
  };

  const handleSave = (outfit) => {
    onSaveLook({
      ...outfit,
      savedId: `look-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
      mode: 'standard',
      context,
      occasion: effectiveOccasion,
      weather,
      mood,
      isDemoPreview,
    });
  };

  const handleCitySubmit = (e) => {
    e.preventDefault();
    if (cityInput.trim()) {
      onSyncCityWeather(cityInput.trim());
    }
  };

  const learnedCount =
    (feedback?.liked?.length || 0) +
    (feedback?.disliked?.length || 0) +
    savedLooks.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sage-dark">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Context-Aware &amp; Weather-Synced AI Stylist</span>
          </p>
          <h1 className="font-editorial text-4xl text-burgundy mt-1">Outfit Generator</h1>
          <p className="text-sm text-muted mt-1">
            Automatically adapts to your context, live weather, learned likes, and outfit rotation.
          </p>
        </div>

        <Link to="/culture" className="btn-secondary self-start sm:self-auto">
          <span>Indian festivals? Try Culture Mode</span>
          <ArrowRight className="h-4 w-4 text-wine" />
        </Link>
      </div>

      {/* #6 Weather Automation + #3 AI Learning Status Bar */}
      <section className="card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-surface">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="ai-pill px-3 py-1">
            <CloudSun className="h-3.5 w-3.5" />
            <span>
              {weatherState
                ? `${weatherState.location}: ${weatherState.tempC}°C · ${weatherState.condition} (${weatherState.veshWeather})`
                : `Weather: ${weather}`}
            </span>
          </span>
          <button
            type="button"
            onClick={onSyncBrowserWeather}
            disabled={weatherLoading}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose bg-ivory px-3 py-1 text-xs font-semibold text-burgundy hover:bg-rose-soft transition-colors disabled:opacity-50"
          >
            <LocateFixed className="h-3.5 w-3.5 text-wine" />
            <span>{weatherLoading ? 'Syncing…' : 'Auto-Detect Weather'}</span>
          </button>
          <form onSubmit={handleCitySubmit} className="inline-flex items-center gap-1.5">
            <input
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="Or city (e.g. Mumbai)"
              className="w-36 sm:w-44 rounded-full border border-rose bg-canvas px-3 py-1 text-xs text-ink placeholder:text-muted/70 focus:border-wine focus:outline-none"
            />
            <button
              type="submit"
              disabled={weatherLoading || !cityInput.trim()}
              className="rounded-full bg-burgundy px-3 py-1 text-xs font-semibold text-ivory hover:bg-wine disabled:opacity-40 transition-colors"
            >
              Sync
            </button>
          </form>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs text-muted">
          <Brain className="h-4 w-4 text-sage-dark shrink-0" />
          <span>
            AI Learning: <strong className="text-ink">{learnedCount}</strong> taste signals ·{' '}
            <strong className="text-ink">{preferences?.recently_worn_item_ids?.length || 0}</strong>{' '}
            items in rotation cooldown
          </span>
        </div>
      </section>

      {weatherError && (
        <p className="text-xs text-wine font-medium px-1">{weatherError}</p>
      )}

      {wardrobe.length < 2 ? (
        <div className="card p-8 text-center space-y-3">
          <p className="font-editorial text-2xl text-burgundy">
            Add at least 2 garments to start styling
          </p>
          <p className="text-sm text-muted max-w-md mx-auto">
            Your wardrobe currently has {wardrobe.length} item{wardrobe.length === 1 ? '' : 's'}.
            Upload photos in My Wardrobe or load the 8-piece Demo Wardrobe.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <Link to="/wardrobe" className="btn-primary">
              Go to My Wardrobe
            </Link>
            <button type="button" onClick={onEnableDemo} className="btn-secondary">
              <FlaskConical className="h-4 w-4 text-sage-dark" />
              <span>Load Demo Wardrobe</span>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleGenerate} className="card p-5 sm:p-6 space-y-6">
          {/* #11 Context-Aware Styling */}
          <div className="space-y-2.5">
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
              <Compass className="h-3.5 w-3.5 text-wine" />
              <span>1. Styling Context</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {STYLING_CONTEXTS.map((ctx) => (
                <button
                  key={ctx.id}
                  type="button"
                  onClick={() => handleSelectContext(ctx)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors ${
                    context === ctx.id
                      ? 'border-burgundy bg-burgundy text-ivory'
                      : 'border-rose bg-ivory text-ink hover:bg-rose-soft'
                  }`}
                >
                  {ctx.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Calendar className="h-4 w-4 text-muted shrink-0" />
              <input
                type="text"
                value={customOccasion}
                onChange={(e) => {
                  setCustomOccasion(e.target.value);
                  setHasAiResults(false);
                }}
                placeholder="Optional specific event (e.g. Client pitch, Sangeet night, Campus fest)…"
                className="w-full max-w-md rounded-xl border border-rose bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-wine focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Weather */}
            <div className="space-y-2.5">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                <CloudSun className="h-3.5 w-3.5 text-wine" />
                <span>2. Weather (auto-updates outfits)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {WEATHER_PRESETS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => {
                      setWeather(w);
                      setHasAiResults(false);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                      weather === w
                        ? 'border-burgundy bg-burgundy text-ivory'
                        : 'border-rose bg-ivory text-ink hover:bg-rose-soft'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            {/* Mood */}
            <div className="space-y-2.5">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                <Smile className="h-3.5 w-3.5 text-wine" />
                <span>3. Mood</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {MOOD_PRESETS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMood(m);
                      setHasAiResults(false);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                      mood === m
                        ? 'border-burgundy bg-burgundy text-ivory'
                        : 'border-rose bg-ivory text-ink hover:bg-rose-soft'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
            <p className="text-xs text-muted">
              Instant smart suggestions update automatically below—or use Gemini AI for deeper styling notes.
            </p>
            <button type="submit" disabled={isLoading} className="btn-primary px-6 py-3">
              <Sparkles className="h-4 w-4" />
              <span>{isLoading ? 'Curating with Gemini AI…' : 'Generate 3 Gemini AI Outfits'}</span>
            </button>
          </div>
        </form>
      )}

      {toast && (
        <div className="ai-pill px-4 py-2 text-xs">{toast}</div>
      )}

      {error && (
        <ErrorBanner
          title={error.title}
          message={error.message}
          onRetry={handleGenerate}
          demoFallbackAction={error.allowDemoPreview ? handleDemoPreview : undefined}
          demoFallbackLabel="Preview Demo Outfits (Offline)"
        />
      )}

      {isLoading && <OutfitCardSkeleton count={3} />}

      {!isLoading && outfits.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial text-3xl text-burgundy">
                {hasAiResults ? `Gemini AI Looks for ${effectiveOccasion}` : `Smart Auto-Suggestions for ${effectiveOccasion}`}
              </h2>
              <p className="text-xs text-muted">
                {context} · {weather} · {mood} — Like, Replace, or mark Worn Today to train VESH.
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {outfits.map((outfit, idx) => {
              const saveKey = `${outfit.title}::${(outfit.item_ids || []).join(',')}`;
              const cKey = comboKey(outfit.item_ids);
              return (
                <OutfitCard
                  key={`${saveKey}-${idx}`}
                  outfit={outfit}
                  index={idx}
                  wardrobeMap={wardrobeMap}
                  isSaved={savedKeys.has(saveKey)}
                  isLiked={likedKeys.has(cKey)}
                  isWornToday={wornTodayKeys.has(cKey)}
                  onSave={handleSave}
                  onLike={(o) => {
                    onLikeLook(o);
                    showToast('Liked! VESH learned your colour & style preference.');
                  }}
                  onDislikeReplace={(o) => handleDislikeReplace(o, idx)}
                  onMarkWorn={(o) => {
                    onMarkWorn(o, effectiveOccasion);
                    showToast('Logged as worn today — outfit rotation updated.');
                  }}
                  meta={{ context, isDemoPreview }}
                />
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
