import { useState } from 'react';
import { Trash2, Pencil, Check, X, Sparkles } from 'lucide-react';
import { WARDROBE_CATEGORIES, inferCategory } from '../data/demoWardrobe';

export default function WardrobeCard({ item, wearCount = 0, onDelete, onUpdate, onFindMatches }) {
  const category = inferCategory(item);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    name: item.name || item.type,
    category,
    type: item.type,
    colour: item.colour,
    pattern: item.pattern || 'Solid',
    style: item.style,
    occasionsText: (item.occasions || []).join(', '),
  });

  const handleSave = (e) => {
    e.preventDefault();
    const occasions = draft.occasionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onUpdate(item.id, {
      name: draft.name.trim() || draft.type.trim() || item.type,
      category: draft.category || category,
      type: draft.type.trim() || item.type,
      colour: draft.colour.trim() || item.colour,
      pattern: draft.pattern.trim() || 'Solid',
      style: draft.style.trim() || item.style,
      occasions: occasions.length ? occasions : item.occasions,
    });
    setEditing(false);
  };

  return (
    <article className="card overflow-hidden flex flex-col group hover:border-rose transition-colors">
      <div className="relative aspect-square w-full overflow-hidden bg-ivory">
        <img
          src={item.image}
          alt={item.name || `${item.colour} ${item.type}`}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          loading="lazy"
        />
        {item.isDemo && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-surface/95 px-2.5 py-0.5 text-[11px] font-semibold text-sage-dark border border-sage/60">
            Demo
          </span>
        )}
        <div className="absolute right-2.5 top-2.5 flex gap-1.5">
          {!editing && onUpdate && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-surface/95 text-ink border border-rose shadow-sm hover:bg-rose-soft transition-colors"
              aria-label={`Edit tags for ${item.name || item.type}`}
              title="Edit tags"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-surface/95 text-wine border border-rose shadow-sm hover:bg-wine-soft transition-colors"
              aria-label={`Remove ${item.name || item.type}`}
              title="Remove item"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="p-4 space-y-2.5 flex-1 flex flex-col">
          <div>
            <label className="block text-[11px] font-semibold text-muted uppercase tracking-wide">
              Name
            </label>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="mt-0.5 w-full rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-sm text-ink focus:border-wine focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted uppercase tracking-wide">
              Category
            </label>
            <select
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              className="mt-0.5 w-full rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs text-ink focus:border-wine focus:outline-none"
            >
              {WARDROBE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-muted uppercase tracking-wide">
                Type
              </label>
              <input
                type="text"
                value={draft.type}
                onChange={(e) => setDraft({ ...draft, type: e.target.value })}
                className="mt-0.5 w-full rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs text-ink focus:border-wine focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted uppercase tracking-wide">
                Colour
              </label>
              <input
                type="text"
                value={draft.colour}
                onChange={(e) => setDraft({ ...draft, colour: e.target.value })}
                className="mt-0.5 w-full rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs text-ink focus:border-wine focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] font-semibold text-muted uppercase tracking-wide">
                Pattern
              </label>
              <input
                type="text"
                value={draft.pattern}
                onChange={(e) => setDraft({ ...draft, pattern: e.target.value })}
                className="mt-0.5 w-full rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs text-ink focus:border-wine focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-muted uppercase tracking-wide">
                Style
              </label>
              <input
                type="text"
                value={draft.style}
                onChange={(e) => setDraft({ ...draft, style: e.target.value })}
                className="mt-0.5 w-full rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs text-ink focus:border-wine focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted uppercase tracking-wide">
              Occasions (comma-separated)
            </label>
            <input
              type="text"
              value={draft.occasionsText}
              onChange={(e) => setDraft({ ...draft, occasionsText: e.target.value })}
              className="mt-0.5 w-full rounded-lg border border-border bg-canvas px-2.5 py-1.5 text-xs text-ink focus:border-wine focus:outline-none"
            />
          </div>
          <div className="flex gap-2 pt-1 mt-auto">
            <button type="submit" className="btn-primary flex-1 py-1.5 text-xs">
              <Check className="h-3.5 w-3.5" /> Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      ) : (
        <div className="p-4 flex flex-col flex-1 gap-2">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-1">
              <span className="ai-pill text-[10px] px-2 py-0.5">{category}</span>
              {wearCount > 0 && (
                <span className="text-[10px] font-semibold text-muted">
                  Worn {wearCount}×
                </span>
              )}
            </div>
            <h3 className="text-sm font-semibold text-ink line-clamp-1">
              {item.name || item.type}
            </h3>
            <p className="text-xs text-muted">
              {item.colour}
              {item.pattern && item.pattern !== 'Solid' ? ` · ${item.pattern}` : ''} · {item.style}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {(item.occasions || []).slice(0, 3).map((occ) => (
              <span key={occ} className="tag-pill">
                {occ}
              </span>
            ))}
          </div>
          {onFindMatches && (
            <button
              type="button"
              onClick={() => onFindMatches(item)}
              className="mt-auto pt-2 inline-flex items-center justify-center gap-1.5 w-full rounded-xl border border-sage/60 bg-sage-soft/70 px-3 py-1.5 text-xs font-semibold text-sage-dark hover:bg-sage/25 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Smart Match</span>
            </button>
          )}
        </div>
      )}
    </article>
  );
}
