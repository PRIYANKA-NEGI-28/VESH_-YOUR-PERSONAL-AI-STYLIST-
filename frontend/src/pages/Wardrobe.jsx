import { useState, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  Search,
  FlaskConical,
  Sparkles,
  CheckCircle2,
  Trash2,
  Plus,
  Copy,
  X,
  Bookmark,
} from 'lucide-react';
import { prepareClothingImage } from '../utils/imageResize';
import { tagItemImage } from '../api/client';
import { WARDROBE_CATEGORIES, inferCategory } from '../data/demoWardrobe';
import { findPotentialDuplicates, findSmartMatches } from '../utils/wardrobeIntelligence';
import WardrobeCard from '../components/WardrobeCard';
import { WardrobeCardSkeleton } from '../components/Skeletons';
import ErrorBanner from '../components/ErrorBanner';

export default function Wardrobe({
  wardrobe,
  wearCountMap,
  preferences,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onClearWardrobe,
  onSaveLook,
  isDemoMode,
  onEnableDemo,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState(null);
  const [pendingDuplicate, setPendingDuplicate] = useState(null);
  const [pendingManualPhoto, setPendingManualPhoto] = useState(null);
  const [manualForm, setManualForm] = useState({
    name: '',
    category: 'Tops & Kurtas',
    type: '',
    colour: '',
    pattern: 'Solid',
    style: '',
    occasions: 'Casual, Everyday',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [matchAnchor, setMatchAnchor] = useState(null);
  const [savedMatchToast, setSavedMatchToast] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts = new Map();
    for (const item of wardrobe) {
      const cat = inferCategory(item);
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return counts;
  }, [wardrobe]);

  const activeCategories = useMemo(
    () => WARDROBE_CATEGORIES.filter((cat) => (categoryCounts.get(cat) || 0) > 0),
    [categoryCounts]
  );

  const filteredWardrobe = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wardrobe.filter((item) => {
      const cat = inferCategory(item);
      if (selectedCategory !== 'All' && cat !== selectedCategory) return false;
      if (!q) return true;
      const haystack = [
        item.name,
        cat,
        item.type,
        item.colour,
        item.pattern,
        item.style,
        ...(item.occasions || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [wardrobe, searchQuery, selectedCategory]);

  const groupedByCategory = useMemo(() => {
    const groups = new Map();
    for (const cat of WARDROBE_CATEGORIES) {
      const items = filteredWardrobe.filter((item) => inferCategory(item) === cat);
      if (items.length > 0) {
        groups.set(cat, items);
      }
    }
    return Array.from(groups.entries());
  }, [filteredWardrobe]);

  const smartMatchResult = useMemo(() => {
    if (!matchAnchor) return null;
    return findSmartMatches(matchAnchor, wardrobe, preferences);
  }, [matchAnchor, wardrobe, preferences]);

  const commitItem = (newItem) => {
    onAddItem(newItem);
    setStatusMessage(`Added to ${newItem.category}: ${newItem.name}`);
    setTimeout(() => setStatusMessage(''), 5000);
  };

  const processFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError({
        title: 'Unsupported file type',
        message: 'Please select a JPEG, PNG, or WebP photo of a clothing item.',
      });
      return;
    }

    setError(null);
    setPendingManualPhoto(null);
    setPendingDuplicate(null);
    setIsUploading(true);
    setStatusMessage('Resizing photo to ≤1024px in your browser…');

    let prepared;
    try {
      prepared = await prepareClothingImage(file, 1024);
    } catch (err) {
      setIsUploading(false);
      setStatusMessage('');
      setError({ title: 'Could not read image', message: err.message });
      return;
    }

    setStatusMessage(
      `Resized to ${prepared.dimensions.width}×${prepared.dimensions.height}px. AI is detecting category, colour, pattern & duplicates…`
    );

    try {
      const tags = await tagItemImage(prepared.uploadBlob, prepared.uploadFilename);
      const detectedCategory = inferCategory(tags);
      const newItem = {
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: `${tags.colour} ${tags.type}`,
        category: detectedCategory,
        type: tags.type,
        colour: tags.colour,
        pattern: tags.pattern || 'Solid',
        style: tags.style,
        occasions: tags.occasions,
        image: prepared.thumbnailDataUrl,
        isDemo: false,
        createdAt: new Date().toISOString(),
      };

      // #4 Automatic Duplicate Detection
      const dupes = findPotentialDuplicates(newItem, wardrobe);
      if (dupes.length > 0) {
        setPendingDuplicate({ candidate: newItem, existing: dupes[0].item });
        setStatusMessage('');
      } else {
        commitItem(newItem);
      }
    } catch (err) {
      setStatusMessage('');
      setError({
        title: err.isRateLimited
          ? 'Rate limit reached'
          : err.isConfigError
          ? 'AI tagging not configured yet'
          : 'Could not auto-tag item',
        message: err.message,
      });
      setPendingManualPhoto(prepared.thumbnailDataUrl);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!pendingManualPhoto || !manualForm.type.trim() || !manualForm.colour.trim()) return;
    const occasions = manualForm.occasions
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: manualForm.name.trim() || `${manualForm.colour.trim()} ${manualForm.type.trim()}`,
      category: manualForm.category,
      type: manualForm.type.trim(),
      colour: manualForm.colour.trim(),
      pattern: manualForm.pattern.trim() || 'Solid',
      style: manualForm.style.trim() || 'Everyday',
      occasions: occasions.length ? occasions : ['Casual'],
      image: pendingManualPhoto,
      isDemo: false,
      createdAt: new Date().toISOString(),
    };

    const dupes = findPotentialDuplicates(newItem, wardrobe);
    if (dupes.length > 0) {
      setPendingDuplicate({ candidate: newItem, existing: dupes[0].item });
    } else {
      commitItem(newItem);
    }

    setPendingManualPhoto(null);
    setError(null);
    setManualForm({
      name: '',
      category: 'Tops & Kurtas',
      type: '',
      colour: '',
      pattern: 'Solid',
      style: '',
      occasions: 'Casual, Everyday',
    });
  };

  const handleSaveSmartMatch = () => {
    if (!smartMatchResult?.suggestedOutfit || !onSaveLook) return;
    onSaveLook({
      ...smartMatchResult.suggestedOutfit,
      savedId: `look-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      savedAt: new Date().toISOString(),
      mode: 'standard',
      occasion: 'Smart Match',
      weather: 'Versatile',
      mood: 'Balanced',
    });
    setSavedMatchToast(true);
    setTimeout(() => setSavedMatchToast(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-wine">
            Digital Closet · Auto-Categorized &amp; Smart-Matched
          </p>
          <h1 className="font-editorial text-4xl text-burgundy mt-1">My Wardrobe</h1>
          <p className="text-sm text-muted mt-1">
            Upload a flat-lay or worn photo—AI detects category, colour, pattern, and duplicates
            automatically. Tap <strong>Smart Match</strong> on any piece to see instant pairings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {wardrobe.length >= 2 && (
            <Link to="/outfits" className="btn-primary">
              <Sparkles className="h-4 w-4" />
              <span>Style {wardrobe.length} Pieces</span>
            </Link>
          )}
          {wardrobe.length > 0 && (
            <button
              type="button"
              onClick={onClearWardrobe}
              className="btn-secondary text-wine hover:bg-wine-soft"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {/* Upload Dropzone */}
      <section
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`card border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
          isDragging ? 'border-wine bg-rose-soft' : 'border-rose bg-surface'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          id="garment-upload"
        />

        <div className="mx-auto max-w-md space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-soft border border-sage/50 text-sage-dark">
            <Upload className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-sans text-base font-semibold text-ink">
              Upload a photo of your clothes (or yourself wearing them)
            </h2>
            <p className="text-xs text-muted mt-1">
              JPG, PNG, or WebP · Resized to ≤1024px in your browser, then auto-tagged by category,
              colour, pattern, and checked for duplicates.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="btn-primary"
            >
              <Plus className="h-4 w-4" />
              <span>{isUploading ? 'AI Recognizing Garment…' : 'Choose Photo'}</span>
            </button>

            {!isDemoMode && (
              <button
                type="button"
                onClick={onEnableDemo}
                className="btn-secondary"
              >
                <FlaskConical className="h-4 w-4 text-sage-dark" />
                <span>Load Demo Wardrobe</span>
              </button>
            )}
          </div>

          {statusMessage && (
            <p className="ai-pill px-3 py-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{statusMessage}</span>
            </p>
          )}
        </div>
      </section>

      {/* #4 Duplicate Detection Alert */}
      {pendingDuplicate && (
        <section className="rounded-2xl border border-wine/40 bg-rose-soft p-5 space-y-4" role="alert">
          <div className="flex items-start gap-3">
            <Copy className="h-5 w-5 text-wine shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <h3 className="text-sm font-bold text-burgundy">
                Possible Duplicate Detected
              </h3>
              <p className="text-xs text-ink/90">
                Your new upload (<strong>{pendingDuplicate.candidate.name}</strong> ·{' '}
                {pendingDuplicate.candidate.pattern}) looks very similar to{' '}
                <strong>{pendingDuplicate.existing.name}</strong> already in{' '}
                <strong>{inferCategory(pendingDuplicate.existing)}</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5 bg-surface rounded-xl border border-rose p-2.5">
              <img
                src={pendingDuplicate.candidate.image}
                alt="New upload"
                className="h-12 w-12 rounded-lg object-cover"
              />
              <div className="text-xs">
                <p className="font-semibold text-ink">New Upload</p>
                <p className="text-muted">{pendingDuplicate.candidate.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 bg-surface rounded-xl border border-rose p-2.5">
              <img
                src={pendingDuplicate.existing.image}
                alt="Existing item"
                className="h-12 w-12 rounded-lg object-cover"
              />
              <div className="text-xs">
                <p className="font-semibold text-ink">Already in Closet</p>
                <p className="text-muted">{pendingDuplicate.existing.name}</p>
              </div>
            </div>
            <div className="flex gap-2 ml-auto">
              <button
                type="button"
                onClick={() => {
                  commitItem(pendingDuplicate.candidate);
                  setPendingDuplicate(null);
                }}
                className="btn-primary text-xs"
              >
                Keep Both
              </button>
              <button
                type="button"
                onClick={() => setPendingDuplicate(null)}
                className="btn-secondary text-xs"
              >
                Discard Duplicate
              </button>
            </div>
          </div>
        </section>
      )}

      {/* #5 Smart Matching Drawer / Panel */}
      {matchAnchor && smartMatchResult && (
        <section className="card border-sage bg-sage-soft/50 p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src={matchAnchor.image}
                alt={matchAnchor.name || matchAnchor.type}
                className="h-16 w-16 rounded-xl object-cover border border-sage/60 bg-surface"
              />
              <div>
                <p className="ai-pill text-[11px] mb-1">
                  <Sparkles className="h-3 w-3" />
                  <span>Smart Matching · Zero-Cost Local Engine</span>
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl text-burgundy leading-tight">
                  Best Matches for {matchAnchor.name || matchAnchor.type}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMatchAnchor(null)}
              className="rounded-xl border border-rose bg-surface p-2 text-muted hover:text-ink"
              aria-label="Close smart matches"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {smartMatchResult.matchesByCategory.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {smartMatchResult.matchesByCategory.map(({ category, matches }) => (
                <div key={category} className="rounded-xl bg-surface border border-border p-3.5 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-burgundy">
                    {category}
                  </p>
                  <div className="space-y-2">
                    {matches.slice(0, 2).map(({ item, score, reason }) => (
                      <div key={item.id} className="flex items-center gap-2.5">
                        <img
                          src={item.image}
                          alt={item.name || item.type}
                          className="h-12 w-12 rounded-lg object-cover border border-border bg-ivory shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="text-xs font-semibold text-ink truncate">
                              {item.name || item.type}
                            </p>
                            <span className="shrink-0 text-[10px] font-bold text-sage-dark bg-sage-soft px-1.5 py-0.5 rounded-full">
                              {score}% match
                            </span>
                          </div>
                          <p className="text-[11px] text-muted truncate">{reason}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted">
              Add pieces in complementary categories (e.g. Bottoms, Footwear, or Dupattas) to unlock
              automatic smart matches.
            </p>
          )}

          {smartMatchResult.suggestedOutfit && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-sage/40">
              <p className="text-xs text-ink/85">
                <strong>Complete Matched Look:</strong> {smartMatchResult.suggestedOutfit.why}
              </p>
              <button
                type="button"
                onClick={handleSaveSmartMatch}
                className="btn-primary text-xs"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span>{savedMatchToast ? 'Saved to Lookbook!' : 'Save Matched Look'}</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* Error & Optional Manual Tagging Fallback */}
      {error && (
        <div className="space-y-4">
          <ErrorBanner
            title={error.title}
            message={error.message}
            onRetry={() => fileInputRef.current?.click()}
          />

          {pendingManualPhoto && (
            <form onSubmit={handleManualSubmit} className="card p-5 space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={pendingManualPhoto}
                  alt="Uploaded garment preview"
                  className="h-20 w-20 rounded-xl object-cover border border-rose"
                />
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Add this item manually while AI is unavailable
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    Your photo is already resized and ready. Fill in quick tags to save it to your closet.
                  </p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <select
                  value={manualForm.category}
                  onChange={(e) => setManualForm({ ...manualForm, category: e.target.value })}
                  className="rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-wine focus:outline-none"
                >
                  {WARDROBE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  placeholder="Type (e.g. Linen Kurta)"
                  value={manualForm.type}
                  onChange={(e) => setManualForm({ ...manualForm, type: e.target.value })}
                  className="rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-wine focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Colour (e.g. Indigo Blue)"
                  value={manualForm.colour}
                  onChange={(e) => setManualForm({ ...manualForm, colour: e.target.value })}
                  className="rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-wine focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Pattern (e.g. Solid, Striped)"
                  value={manualForm.pattern}
                  onChange={(e) => setManualForm({ ...manualForm, pattern: e.target.value })}
                  className="rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-wine focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Occasions (comma-separated)"
                  value={manualForm.occasions}
                  onChange={(e) => setManualForm({ ...manualForm, occasions: e.target.value })}
                  className="rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-ink focus:border-wine focus:outline-none"
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary text-xs">
                  Save to Wardrobe
                </button>
                <button
                  type="button"
                  onClick={() => setPendingManualPhoto(null)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Search & Category Tabs */}
      {wardrobe.length > 0 && (
        <div className="space-y-3">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by garment, category, colour, pattern, or occasion…"
              className="w-full rounded-xl border border-rose bg-surface pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-wine focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                selectedCategory === 'All'
                  ? 'border-burgundy bg-burgundy text-ivory'
                  : 'border-rose bg-surface text-muted hover:text-burgundy hover:bg-rose-soft'
              }`}
            >
              All ({wardrobe.length})
            </button>
            {activeCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                  selectedCategory === cat
                    ? 'border-burgundy bg-burgundy text-ivory'
                    : 'border-rose bg-surface text-muted hover:text-burgundy hover:bg-rose-soft'
                }`}
              >
                {cat} ({categoryCounts.get(cat)})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Wardrobe Grouped by Category */}
      {isUploading && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          <WardrobeCardSkeleton />
        </div>
      )}

      {wardrobe.length > 0 ? (
        groupedByCategory.length > 0 ? (
          <div className="space-y-8">
            {groupedByCategory.map(([categoryName, items]) => (
              <section key={categoryName} className="space-y-3">
                <div className="flex items-baseline justify-between border-b border-rose/60 pb-2">
                  <h2 className="font-editorial text-2xl text-burgundy">{categoryName}</h2>
                  <span className="text-xs font-semibold text-muted">
                    {items.length} {items.length === 1 ? 'piece' : 'pieces'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {items.map((item) => (
                    <WardrobeCard
                      key={item.id}
                      item={item}
                      wearCount={wearCountMap?.get(item.id) || 0}
                      onDelete={onDeleteItem}
                      onUpdate={onUpdateItem}
                      onFindMatches={(selected) => {
                        setMatchAnchor(selected);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-muted py-8">
            No garments match &ldquo;{searchQuery}&rdquo;. Try clearing your search or category filter.
          </p>
        )
      ) : (
        !isUploading && (
          <div className="card p-10 text-center space-y-3">
            <p className="font-editorial text-2xl text-burgundy">Your closet is empty</p>
            <p className="text-sm text-muted max-w-md mx-auto">
              Upload at least 2 clothing photos so the AI can recognize, categorize, and start
              styling outfits—or load our 8-piece Demo Wardrobe to explore right away.
            </p>
            <div className="pt-2">
              <button type="button" onClick={onEnableDemo} className="btn-secondary">
                <FlaskConical className="h-4 w-4 text-sage-dark" />
                <span>Load Demo Wardrobe</span>
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}
