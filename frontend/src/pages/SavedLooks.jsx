import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Sparkles, Sun, Trash2 } from 'lucide-react';
import OutfitCard from '../components/OutfitCard';

export default function SavedLooks({
  wardrobe,
  savedLooks,
  onRemoveLook,
  onClearSaved,
}) {
  const [filter, setFilter] = useState('all');

  const wardrobeMap = useMemo(
    () => new Map(wardrobe.map((item) => [item.id, item])),
    [wardrobe]
  );

  const filteredLooks = useMemo(() => {
    if (filter === 'culture') return savedLooks.filter((l) => l.mode === 'culture' || l.culture_note);
    if (filter === 'standard') return savedLooks.filter((l) => l.mode !== 'culture');
    return savedLooks;
  }, [savedLooks, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-wine">
            Personal Lookbook
          </p>
          <h1 className="font-editorial text-4xl text-burgundy mt-1">Saved Looks</h1>
          <p className="text-sm text-muted mt-1">
            Your favourite generated outfits, stored privately in your browser.
          </p>
        </div>

        {savedLooks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-rose bg-surface p-1">
              {[
                { id: 'all', label: `All (${savedLooks.length})` },
                { id: 'standard', label: 'Everyday' },
                { id: 'culture', label: 'Culture Mode' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    filter === tab.id ? 'bg-burgundy text-ivory' : 'text-muted hover:text-burgundy'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClearSaved}
              className="btn-secondary text-xs text-wine hover:bg-wine-soft"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Saved</span>
            </button>
          </div>
        )}
      </div>

      {savedLooks.length === 0 ? (
        <div className="card p-10 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-soft text-burgundy">
            <Bookmark className="h-6 w-6" />
          </div>
          <p className="font-editorial text-2xl text-burgundy">No saved looks yet</p>
          <p className="text-sm text-muted max-w-md mx-auto">
            Generate outfits in Outfit Generator or Culture Mode and tap Save on any look you want
            to keep for later.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <Link to="/outfits" className="btn-primary">
              <Sparkles className="h-4 w-4" />
              <span>Open Outfit Generator</span>
            </Link>
            <Link to="/culture" className="btn-burgundy">
              <Sun className="h-4 w-4" />
              <span>Explore Culture Mode</span>
            </Link>
          </div>
        </div>
      ) : filteredLooks.length === 0 ? (
        <p className="text-center text-sm text-muted py-10">
          No saved looks in this category yet.
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredLooks.map((look) => (
            <OutfitCard
              key={look.savedId}
              outfit={look}
              wardrobeMap={wardrobeMap}
              onRemove={() => onRemoveLook(look.savedId)}
              meta={{
                festival: look.festival,
                occasion: look.occasion,
                weather: look.weather,
                mood: look.mood,
                isDemoPreview: look.isDemoPreview,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
