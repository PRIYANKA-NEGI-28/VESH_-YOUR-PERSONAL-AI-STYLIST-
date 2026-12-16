import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Sun, Sparkles, FlaskConical, Palette } from 'lucide-react';
import { fetchFestivals, generateOutfits } from '../api/client';
import { buildDemoPreviewOutfits } from '../data/demoWardrobe';
import OutfitCard from '../components/OutfitCard';
import { FestivalGridSkeleton, OutfitCardSkeleton } from '../components/Skeletons';
import ErrorBanner from '../components/ErrorBanner';

const WEATHER_OPTIONS = ['Warm & Sunny', 'Mild Evening', 'Warm & Humid', 'Cool & Breezy'];
const MOOD_OPTIONS = [
  'Festive & Radiant',
  'Graceful & Classic',
  'Playful & Relaxed',
  'Minimal & Elegant',
  'Glamorous & Confident',
];

export default function CultureMode({
  wardrobe,
  savedLooks,
  feedback,
  preferences,
  onSaveLook,
  onLikeLook,
  onDislikeLook,
  onMarkWorn,
  onEnableDemo,
}) {
  const [festivals, setFestivals] = useState([]);
  const [loadingFestivals, setLoadingFestivals] = useState(true);
  const [festivalError, setFestivalError] = useState(null);

  const [selectedFestival, setSelectedFestival] = useState(null);
  const [weather, setWeather] = useState('Mild Evening');
  const [mood, setMood] = useState('Festive & Radiant');

  const [outfits, setOutfits] = useState([]);
  const [isDemoPreview, setIsDemoPreview] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState(null);

  const loadFestivals = async () => {
    setLoadingFestivals(true);
    setFestivalError(null);
    try {
      const data = await fetchFestivals();
      const list = data.festivals || [];
      setFestivals(list);
      if (list.length > 0) {
        setSelectedFestival(list[0]);
        setWeather(list[0].default_weather || 'Mild Evening');
        setMood(list[0].default_mood || 'Festive & Radiant');
      }
    } catch (err) {
      setFestivalError(err.message);
    } finally {
      setLoadingFestivals(false);
    }
  };

  useEffect(() => {
    loadFestivals();
  }, []);

  const wardrobeMap = useMemo(
    () => new Map(wardrobe.map((item) => [item.id, item])),
    [wardrobe]
  );

  const savedKeys = useMemo(
    () => new Set(savedLooks.map((l) => `${l.title}::${(l.item_ids || []).join(',')}`)),
    [savedLooks]
  );

  const handleSelectFestival = (fest) => {
    setSelectedFestival(fest);
    setWeather(fest.default_weather || 'Mild Evening');
    setMood(fest.default_mood || 'Festive & Radiant');
    setOutfits([]);
    setGenError(null);
  };

  const handleGenerate = async () => {
    if (!selectedFestival || wardrobe.length < 2) return;
    setIsGenerating(true);
    setGenError(null);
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
        occasion: selectedFestival.name,
        context: 'Festival',
        festival: selectedFestival.id,
        weather,
        mood,
        culture_mode: true,
        preferences,
      };
      const result = await generateOutfits(payload);
      setOutfits(result.outfits || []);
    } catch (err) {
      setGenError({
        title: err.isRateLimited
          ? 'Rate limit reached'
          : err.isConfigError
          ? 'Gemini API key not configured'
          : 'Could not generate festival looks',
        message: err.message,
        allowDemoPreview: Boolean(err.isConfigError || err.status === 0),
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDemoPreview = () => {
    if (!selectedFestival) return;
    setGenError(null);
    setIsDemoPreview(true);
    setOutfits(
      buildDemoPreviewOutfits(wardrobe, {
        occasion: selectedFestival.name,
        festival: selectedFestival.name,
        weather,
        mood,
        cultureMode: true,
      })
    );
  };

  const handleSave = (outfit) => {
    onSaveLook({
      ...outfit,
      savedId: `look-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
      mode: 'culture',
      festival: selectedFestival?.name,
      occasion: selectedFestival?.name,
      weather,
      mood,
      isDemoPreview,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-burgundy bg-burgundy p-6 sm:p-8 text-ivory shadow-sm">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose">
            <Sun className="h-4 w-4" />
            <span>Culture Mode · Indian Festivals</span>
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl text-ivory">
            Dress with cultural context and craft
          </h1>
          <p className="text-sm text-ivory/85 max-w-2xl leading-relaxed">
            Select a festival to style 3 outfits from your existing wardrobe, each accompanied by
            a short cultural note on palette symbolism, regional weaves, and celebration comfort.
          </p>
        </div>
      </div>

      {/* Festival Picker */}
      {loadingFestivals && <FestivalGridSkeleton />}

      {festivalError && (
        <ErrorBanner
          title="Could not load festivals"
          message={festivalError}
          onRetry={loadFestivals}
        />
      )}

      {!loadingFestivals && festivals.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted">
            1. Choose an Indian Festival
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {festivals.map((fest) => {
              const active = selectedFestival?.id === fest.id;
              return (
                <button
                  key={fest.id}
                  type="button"
                  onClick={() => handleSelectFestival(fest)}
                  className={`text-left rounded-2xl border p-4 transition-all ${
                    active
                      ? 'border-wine bg-rose-soft ring-2 ring-wine/20'
                      : 'border-border bg-surface hover:border-rose'
                  }`}
                >
                  <h3 className="font-editorial text-2xl leading-tight text-burgundy">
                    {fest.name}
                  </h3>
                  <p className="text-[11px] font-semibold text-wine mt-0.5">
                    {fest.season}
                  </p>
                  <p className="text-xs text-muted mt-2 line-clamp-2 leading-relaxed">
                    {fest.vibe}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Selected Festival Context + Controls */}
      {selectedFestival && (
        <section className="card p-5 sm:p-6 space-y-5">
          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-2">
              <h2 className="font-editorial text-3xl text-burgundy">{selectedFestival.name}</h2>
              <p className="text-sm text-ink/85 leading-relaxed">
                {selectedFestival.cultural_summary}
              </p>
              <p className="text-xs text-muted pt-1">
                <strong className="text-ink">Typical attire:</strong>{' '}
                {selectedFestival.typical_attire}
              </p>
            </div>

            <div className="rounded-xl bg-ivory border border-rose/70 p-4 space-y-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-burgundy">
                <Palette className="h-3.5 w-3.5 text-wine" />
                <span>Traditional Palette</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedFestival.palette.map((colour) => (
                  <span key={colour} className="tag-pill bg-surface">
                    {colour}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {wardrobe.length < 2 ? (
            <div className="rounded-xl border border-rose bg-ivory p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Add at least 2 garments to style for {selectedFestival.name}
                </p>
                <p className="text-xs text-muted mt-0.5">
                  Upload photos or try our 8-piece Demo Wardrobe (includes kurtas, dupatta, skirt &amp; juttis).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={onEnableDemo} className="btn-burgundy text-xs">
                  <FlaskConical className="h-4 w-4" />
                  <span>Load Demo Wardrobe</span>
                </button>
                <Link to="/wardrobe" className="btn-secondary text-xs">
                  Open Wardrobe
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 pt-4 border-t border-border sm:grid-cols-3 items-end">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Weather
                </label>
                <select
                  value={weather}
                  onChange={(e) => setWeather(e.target.value)}
                  className="w-full rounded-xl border border-rose bg-canvas px-3 py-2.5 text-sm text-ink focus:border-wine focus:outline-none"
                >
                  {WEATHER_OPTIONS.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Mood
                </label>
                <select
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  className="w-full rounded-xl border border-rose bg-canvas px-3 py-2.5 text-sm text-ink focus:border-wine focus:outline-none"
                >
                  {MOOD_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="btn-burgundy py-2.5 w-full"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {isGenerating
                    ? 'Styling Festival Looks…'
                    : `Style 3 ${selectedFestival.name} Outfits`}
                </span>
              </button>
            </div>
          )}
        </section>
      )}

      {genError && (
        <ErrorBanner
          title={genError.title}
          message={genError.message}
          onRetry={handleGenerate}
          demoFallbackAction={genError.allowDemoPreview ? handleDemoPreview : undefined}
          demoFallbackLabel={`Preview ${selectedFestival?.name || 'Festival'} Demo Looks`}
        />
      )}

      {isGenerating && <OutfitCardSkeleton count={3} />}

      {!isGenerating && outfits.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-3xl text-burgundy">
              3 Curated {selectedFestival?.name} Outfits
            </h2>
            <span className="text-xs text-muted">
              {weather} · {mood}
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {outfits.map((outfit, idx) => {
              const key = `${outfit.title}::${(outfit.item_ids || []).join(',')}`;
              const cKey = [...(outfit.item_ids || [])].sort().join('|');
              const isLiked = (feedback?.liked || []).some(
                (l) => [...(l.item_ids || [])].sort().join('|') === cKey
              );
              const todayIso = new Date().toISOString().slice(0, 10);
              const isWornToday = (feedback?.wornHistory || []).some(
                (w) =>
                  String(w.wornAt || '').startsWith(todayIso) &&
                  [...(w.item_ids || [])].sort().join('|') === cKey
              );
              return (
                <OutfitCard
                  key={key}
                  outfit={outfit}
                  index={idx}
                  wardrobeMap={wardrobeMap}
                  isSaved={savedKeys.has(key)}
                  isLiked={isLiked}
                  isWornToday={isWornToday}
                  onSave={handleSave}
                  onLike={onLikeLook}
                  onDislikeReplace={onDislikeLook}
                  onMarkWorn={(o) => onMarkWorn && onMarkWorn(o, selectedFestival?.name)}
                  meta={{ festival: selectedFestival?.name, isDemoPreview }}
                />
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
