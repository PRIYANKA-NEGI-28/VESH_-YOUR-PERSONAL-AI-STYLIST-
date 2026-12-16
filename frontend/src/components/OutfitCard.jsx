import {
  Bookmark,
  BookmarkCheck,
  Trash2,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';

export default function OutfitCard({
  outfit,
  index,
  wardrobeMap,
  isSaved = false,
  isLiked = false,
  isWornToday = false,
  onSave,
  onRemove,
  onLike,
  onDislikeReplace,
  onMarkWorn,
  meta,
}) {
  const matchedItems = (outfit.item_ids || [])
    .map((id) => wardrobeMap.get(id))
    .filter(Boolean);

  return (
    <article className="card p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {typeof index === 'number' && (
              <span className="inline-flex items-center rounded-full bg-ivory border border-rose/60 px-2.5 py-0.5 text-[11px] font-semibold text-burgundy">
                Look 0{index + 1}
              </span>
            )}
            {meta?.festival && (
              <span className="inline-flex items-center rounded-full bg-rose-soft border border-rose px-2.5 py-0.5 text-[11px] font-semibold text-burgundy">
                {meta.festival}
              </span>
            )}
            {meta?.context && !meta?.festival && (
              <span className="inline-flex items-center rounded-full bg-ivory border border-rose/60 px-2.5 py-0.5 text-[11px] font-semibold text-wine">
                {meta.context}
              </span>
            )}
            {(meta?.isDemoPreview || outfit.isSmartLocal) && (
              <span className="ai-pill text-[11px]">
                {outfit.isSmartLocal ? 'Smart Match' : 'Demo preview'}
              </span>
            )}
          </div>
          <h3 className="font-editorial text-2xl leading-tight text-ink">
            {outfit.title}
          </h3>
        </div>

        {onSave && (
          <button
            type="button"
            onClick={() => onSave(outfit)}
            disabled={isSaved}
            className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              isSaved
                ? 'border-sage bg-sage-soft text-sage-dark cursor-default'
                : 'border-rose bg-surface text-ink hover:bg-rose-soft hover:border-wine/40'
            }`}
            aria-label={isSaved ? 'Saved to Saved Looks' : `Save ${outfit.title}`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="h-4 w-4" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4 text-wine" />
                <span>Save</span>
              </>
            )}
          </button>
        )}

        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-rose text-wine hover:bg-wine-soft transition-colors"
            aria-label={`Delete saved look ${outfit.title}`}
            title="Remove saved look"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Garment thumbnails */}
      <div className="grid grid-cols-3 gap-2.5">
        {matchedItems.map((item) => (
          <div key={item.id} className="space-y-1">
            <div className="aspect-square overflow-hidden rounded-xl border border-border bg-ivory">
              <img
                src={item.image}
                alt={item.name || item.type}
                className="h-full w-full object-cover"
              />
            </div>
            <p className="text-[11px] font-medium text-ink line-clamp-1">
              {item.name || item.type}
            </p>
            <p className="text-[10px] text-muted line-clamp-1">{item.colour}</p>
          </div>
        ))}
        {matchedItems.length === 0 && (
          <p className="col-span-3 text-xs text-muted italic">
            Some items from this look are no longer in your wardrobe.
          </p>
        )}
      </div>

      {/* Why it works (AI rationale accented with Muted Sage) */}
      <div className="rounded-xl border border-sage/45 bg-sage-soft/75 p-3.5 space-y-1">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sage-dark">
          <Sparkles className="h-3.5 w-3.5 text-sage-dark" />
          <span>AI Stylist Note</span>
        </p>
        <p className="text-sm leading-relaxed text-ink/90">{outfit.why}</p>
      </div>

      {/* Cultural Note (Culture Mode accented with Dusty Rose & Deep Burgundy) */}
      {outfit.culture_note && (
        <div className="rounded-xl border border-rose bg-rose-soft p-3.5 space-y-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-burgundy">
            <Sparkles className="h-3.5 w-3.5 text-wine" />
            <span>Cultural Note</span>
          </p>
          <p className="text-xs leading-relaxed text-ink/90">{outfit.culture_note}</p>
        </div>
      )}

      {/* Feedback & Outfit Rotation Automation bar */}
      {(onLike || onDislikeReplace || onMarkWorn) && (
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
          <div className="flex items-center gap-1.5">
            {onLike && (
              <button
                type="button"
                onClick={() => onLike(outfit)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  isLiked
                    ? 'border-sage bg-sage-soft text-sage-dark'
                    : 'border-border bg-ivory text-muted hover:text-ink hover:border-sage'
                }`}
                title="Like this look to train AI preferences"
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                <span>{isLiked ? 'Liked' : 'Like'}</span>
              </button>
            )}
            {onDislikeReplace && (
              <button
                type="button"
                onClick={() => onDislikeReplace(outfit)}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-ivory px-2.5 py-1.5 text-xs font-semibold text-muted hover:text-wine hover:border-wine/40 transition-colors"
                title="Dislike & replace with a fresh non-repetitive combination"
              >
                <ThumbsDown className="h-3.5 w-3.5" />
                <RefreshCw className="h-3 w-3" />
                <span>Replace</span>
              </button>
            )}
          </div>

          {onMarkWorn && (
            <button
              type="button"
              onClick={() => onMarkWorn(outfit)}
              disabled={isWornToday}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                isWornToday
                  ? 'border-sage bg-sage-soft text-sage-dark cursor-default'
                  : 'border-rose bg-surface text-burgundy hover:bg-rose-soft'
              }`}
              title="Log as worn today for automatic outfit rotation"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isWornToday ? 'Worn Today' : 'Wear Today'}</span>
            </button>
          )}
        </div>
      )}

      {/* Optional context metadata on Saved Looks */}
      {meta && (meta.occasion || meta.weather || meta.mood) && (
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
          {meta.occasion && <span className="tag-pill">{meta.occasion}</span>}
          {meta.weather && <span className="tag-pill">{meta.weather}</span>}
          {meta.mood && <span className="tag-pill">{meta.mood}</span>}
        </div>
      )}
    </article>
  );
}
