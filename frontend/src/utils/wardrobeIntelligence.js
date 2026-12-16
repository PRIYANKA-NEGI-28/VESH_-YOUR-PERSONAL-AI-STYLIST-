/**
 * Local Wardrobe Intelligence Engine for VESH Automations.
 * Powers duplicate detection, AI preference learning, outfit rotation,
 * smart matching, context-aware local suggestions, calendar scheduling,
 * wardrobe insights, offline travel capsules, and smart notifications —
 * with zero extra API cost.
 */

import { inferCategory } from '../data/demoWardrobe';

export const STYLING_CONTEXTS = [
  { id: 'College', label: 'College', defaultMood: 'Playful & Relaxed', keywords: ['casual', 'everyday', 'denim', 'cotton', 'linen', 'college', 'coffee', 'relaxed'] },
  { id: 'Office', label: 'Office', defaultMood: 'Sharp & Confident', keywords: ['work', 'office', 'tailored', 'trousers', 'shirt', 'minimal', 'smart casual', 'classic'] },
  { id: 'Party', label: 'Party', defaultMood: 'Polished & Elevated', keywords: ['evening', 'dinner', 'party', 'statement', 'art', 'silk', 'bold', 'glamorous'] },
  { id: 'Festival', label: 'Festival', defaultMood: 'Warm & Artisanal', keywords: ['diwali', 'holi', 'navratri', 'eid', 'onam', 'pongal', 'durga', 'festive', 'ethnic', 'kurta', 'zari', 'dupatta'] },
  { id: 'Wedding', label: 'Wedding', defaultMood: 'Polished & Elevated', keywords: ['wedding', 'sangeet', 'silk', 'banarasi', 'zari', 'festive', 'heritage', 'ethnic', 'embroidered'] },
  { id: 'Casual', label: 'Casual', defaultMood: 'Effortless & Minimal', keywords: ['casual', 'weekend', 'brunch', 'travel', 'everyday', 'relaxed', 'cotton', 'linen'] },
];

const NEUTRAL_COLOURS = ['ivory', 'white', 'cream', 'beige', 'black', 'charcoal', 'grey', 'gray', 'tan', 'brown', 'navy', 'indigo', 'denim', 'khaki', 'olive', 'gold'];

function normalizeTokens(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

function isNeutralColour(colour) {
  const c = String(colour || '').toLowerCase();
  return NEUTRAL_COLOURS.some((n) => c.includes(n));
}

function comboKey(itemIds) {
  return [...itemIds].sort().join('|');
}

/**
 * #4 Automatic Wardrobe Organisation — Duplicate Detection
 */
export function findPotentialDuplicates(candidate, wardrobe) {
  const candCat = inferCategory(candidate);
  const candType = normalizeTokens(candidate.type);
  const candColour = normalizeTokens(candidate.colour);
  const candPattern = normalizeTokens(candidate.pattern || 'solid');

  const matches = [];
  for (const item of wardrobe) {
    if (item.id === candidate.id) continue;
    const itemCat = inferCategory(item);
    if (itemCat !== candCat) continue;

    const itemType = normalizeTokens(item.type);
    const itemColour = normalizeTokens(item.colour);
    const itemPattern = normalizeTokens(item.pattern || 'solid');

    const typeOverlap = candType.some((t) => itemType.includes(t));
    const colourOverlap = candColour.some((c) => itemColour.includes(c));
    const patternOverlap = candPattern.some((p) => itemPattern.includes(p));

    let score = 0;
    if (typeOverlap) score += 0.5;
    if (colourOverlap) score += 0.35;
    if (patternOverlap) score += 0.15;

    if (score >= 0.8) {
      matches.push({ item, score });
    }
  }
  return matches.sort((a, b) => b.score - a.score);
}

/**
 * #3 AI Learning & #2 Outfit Rotation — Derive User Preferences
 */
export function deriveUserPreferences(wardrobe, feedback, savedLooks = []) {
  const wardrobeMap = new Map(wardrobe.map((i) => [i.id, i]));
  const colourScores = new Map();
  const styleScores = new Map();

  const bump = (map, key, delta) => {
    if (!key) return;
    const k = key.trim();
    if (!k) return;
    map.set(k, (map.get(k) || 0) + delta);
  };

  // Positive signals from liked outfits and saved looks
  const positiveLooks = [...(feedback?.liked || []), ...savedLooks];
  for (const look of positiveLooks) {
    for (const id of look.item_ids || []) {
      const item = wardrobeMap.get(id);
      if (!item) continue;
      bump(colourScores, item.colour, 2);
      bump(styleScores, item.style, 2);
    }
  }

  // Negative signals from disliked outfits
  const dislikedCombos = [];
  for (const look of feedback?.disliked || []) {
    if (look.item_ids?.length) {
      dislikedCombos.push(look.item_ids);
    }
    for (const id of look.item_ids || []) {
      const item = wardrobeMap.get(id);
      if (!item) continue;
      bump(colourScores, item.colour, -1.5);
      bump(styleScores, item.style, -1);
    }
  }

  const liked_colours = Array.from(colourScores.entries())
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k]) => k);

  const liked_styles = Array.from(styleScores.entries())
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k]) => k);

  const disliked_colours = Array.from(colourScores.entries())
    .filter(([, score]) => score < -1)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 5)
    .map(([k]) => k);

  // Recently worn item IDs (last 5 days or last 3 worn events)
  const fiveDaysAgo = Date.now() - 5 * 24 * 60 * 60 * 1000;
  const recentHistory = (feedback?.wornHistory || []).slice(0, 5);
  const recentSet = new Set();
  recentHistory.forEach((entry, idx) => {
    const ts = new Date(entry.wornAt).getTime();
    if (idx < 2 || (!Number.isNaN(ts) && ts >= fiveDaysAgo)) {
      (entry.item_ids || []).forEach((id) => recentSet.add(id));
    }
  });

  return {
    liked_colours,
    liked_styles,
    disliked_colours,
    disliked_combinations: dislikedCombos.slice(0, 10),
    recently_worn_item_ids: Array.from(recentSet),
  };
}

/**
 * #5 Smart Matching — Find best matching items across complementary categories
 */
export function findSmartMatches(anchorItem, wardrobe, preferences = null) {
  if (!anchorItem) return { matchesByCategory: [], suggestedOutfit: null };
  const anchorCat = inferCategory(anchorItem);

  const complementaryOrder = {
    'Tops & Kurtas': ['Bottoms', 'Outerwear & Layers', 'Dupattas & Drapes', 'Footwear', 'Accessories'],
    'Bottoms': ['Tops & Kurtas', 'Outerwear & Layers', 'Dupattas & Drapes', 'Footwear', 'Accessories'],
    'Dresses & Sets': ['Dupattas & Drapes', 'Outerwear & Layers', 'Footwear', 'Accessories'],
    'Outerwear & Layers': ['Tops & Kurtas', 'Bottoms', 'Footwear', 'Accessories'],
    'Dupattas & Drapes': ['Tops & Kurtas', 'Bottoms', 'Dresses & Sets', 'Footwear'],
    'Footwear': ['Tops & Kurtas', 'Bottoms', 'Dresses & Sets', 'Dupattas & Drapes'],
    'Accessories': ['Tops & Kurtas', 'Bottoms', 'Dresses & Sets', 'Footwear'],
  };

  const targets = complementaryOrder[anchorCat] || ['Tops & Kurtas', 'Bottoms', 'Footwear'];
  const anchorOccs = new Set((anchorItem.occasions || []).map((o) => o.toLowerCase()));
  const anchorIsNeutral = isNeutralColour(anchorItem.colour);
  const likedStyles = new Set((preferences?.liked_styles || []).map((s) => s.toLowerCase()));
  const recentIds = new Set(preferences?.recently_worn_item_ids || []);

  const scoreCandidate = (cand) => {
    let score = 50;
    const reasons = [];

    // Colour harmony: neutral + statement or tonal contrast
    const candIsNeutral = isNeutralColour(cand.colour);
    if (anchorIsNeutral !== candIsNeutral) {
      score += 22;
      reasons.push('balanced neutral-accent colour contrast');
    } else if (anchorIsNeutral && candIsNeutral) {
      score += 16;
      reasons.push('clean tonal neutral harmony');
    } else if (cand.colour.toLowerCase() !== anchorItem.colour.toLowerCase()) {
      score += 10;
      reasons.push('rich colour pairing');
    }

    // Shared occasions
    const sharedOccs = (cand.occasions || []).filter((o) => anchorOccs.has(o.toLowerCase()));
    if (sharedOccs.length > 0) {
      score += Math.min(20, sharedOccs.length * 10);
      reasons.push(`shared ${sharedOccs[0]} versatility`);
    }

    // Style synergy
    if (cand.style && anchorItem.style) {
      const aTokens = normalizeTokens(anchorItem.style);
      const cTokens = normalizeTokens(cand.style);
      if (aTokens.some((t) => cTokens.includes(t))) {
        score += 12;
        reasons.push('cohesive style aesthetic');
      }
    }

    // Learned preference bonus & rotation bonus
    if (likedStyles.has(String(cand.style || '').toLowerCase())) {
      score += 8;
    }
    if (recentIds.has(cand.id)) {
      score -= 10;
    }

    return { item: cand, score: Math.min(99, Math.max(40, Math.round(score))), reason: reasons[0] || 'versatile closet pairing' };
  };

  const matchesByCategory = [];
  const outfitIds = [anchorItem.id];

  for (const cat of targets) {
    const candidates = wardrobe
      .filter((i) => i.id !== anchorItem.id && inferCategory(i) === cat)
      .map(scoreCandidate)
      .sort((a, b) => b.score - a.score);

    if (candidates.length > 0) {
      matchesByCategory.push({ category: cat, matches: candidates.slice(0, 3) });
      if (outfitIds.length < 4 && (cat === 'Tops & Kurtas' || cat === 'Bottoms' || cat === 'Footwear' || cat === 'Dupattas & Drapes' || cat === 'Outerwear & Layers')) {
        outfitIds.push(candidates[0].item.id);
      }
    }
  }

  const suggestedOutfit =
    outfitIds.length >= 2
      ? {
          title: `Smart Match: ${anchorItem.name || anchorItem.type}`,
          item_ids: outfitIds,
          why: `Auto-matched from your closet around your ${anchorItem.colour} ${anchorItem.type} using colour harmony and shared occasion versatility.`,
          culture_note: null,
        }
      : null;

  return { matchesByCategory, suggestedOutfit };
}

/**
 * #1 Smart Outfit Suggestions + #2 Rotation + #11 Context-Aware Styling (Zero-API Local Engine)
 */
export function generateSmartLocalOutfits(
  wardrobe,
  {
    context = 'Casual',
    occasion = 'Everyday',
    weather = 'Warm & Sunny',
    mood = 'Effortless & Minimal',
    preferences = null,
    excludeKeys = [],
    count = 3,
  } = {}
) {
  if (!wardrobe || wardrobe.length < 2) return [];

  const ctxObj = STYLING_CONTEXTS.find((c) => c.id.toLowerCase() === String(context).toLowerCase()) || STYLING_CONTEXTS[5];
  const likedColours = new Set((preferences?.liked_colours || []).map((c) => c.toLowerCase()));
  const likedStyles = new Set((preferences?.liked_styles || []).map((s) => s.toLowerCase()));
  const dislikedColours = new Set((preferences?.disliked_colours || []).map((c) => c.toLowerCase()));
  const recentIds = new Set(preferences?.recently_worn_item_ids || []);
  const blockedCombos = new Set([
    ...excludeKeys,
    ...(preferences?.disliked_combinations || []).map(comboKey),
  ]);

  const weatherLower = String(weather).toLowerCase();
  const isWarm = weatherLower.includes('warm') || weatherLower.includes('humid') || weatherLower.includes('sunny');
  const isCool = weatherLower.includes('cool') || weatherLower.includes('chilly') || weatherLower.includes('winter');

  const scoreItem = (item) => {
    let score = 50;
    const blob = [item.name, item.type, item.colour, item.style, item.pattern, ...(item.occasions || [])]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    // Context matching
    for (const kw of ctxObj.keywords) {
      if (blob.includes(kw)) score += 7;
    }
    if (occasion && blob.includes(occasion.toLowerCase())) score += 10;

    // Weather adaptation
    if (isWarm && /(cotton|linen|chikankari|breezy|kurta|skirt|light)/.test(blob)) score += 10;
    if (isCool && /(silk|overshirt|jacket|layer|denim|trouser|dupatta|wool|knit)/.test(blob)) score += 12;

    // Learned taste profile
    if (likedColours.has(String(item.colour || '').toLowerCase())) score += 10;
    if (likedStyles.has(String(item.style || '').toLowerCase())) score += 10;
    if (dislikedColours.has(String(item.colour || '').toLowerCase())) score -= 14;

    // Outfit rotation penalty for recently worn pieces
    if (recentIds.has(item.id)) score -= 18;

    return score;
  };

  const tops = wardrobe.filter((i) => inferCategory(i) === 'Tops & Kurtas').sort((a, b) => scoreItem(b) - scoreItem(a));
  const bottoms = wardrobe.filter((i) => inferCategory(i) === 'Bottoms').sort((a, b) => scoreItem(b) - scoreItem(a));
  const dresses = wardrobe.filter((i) => inferCategory(i) === 'Dresses & Sets').sort((a, b) => scoreItem(b) - scoreItem(a));
  const layers = wardrobe.filter((i) => ['Outerwear & Layers', 'Dupattas & Drapes'].includes(inferCategory(i))).sort((a, b) => scoreItem(b) - scoreItem(a));
  const footwear = wardrobe.filter((i) => inferCategory(i) === 'Footwear').sort((a, b) => scoreItem(b) - scoreItem(a));

  const candidateSets = [];

  // Build combinations of Tops + Bottoms (+ Layer/Footwear)
  for (const top of tops) {
    for (const bot of bottoms) {
      const ids = [top.id, bot.id];
      if (layers.length > 0 && (isCool || ctxObj.id === 'Festival' || ctxObj.id === 'Wedding' || ctxObj.id === 'Office')) {
        ids.push(layers[0].id);
      } else if (footwear.length > 0) {
        ids.push(footwear[0].id);
      }
      const total = scoreItem(top) + scoreItem(bot) + (isNeutralColour(top.colour) !== isNeutralColour(bot.colour) ? 14 : 6);
      candidateSets.push({ ids, score: total, primary: top, secondary: bot });
    }
  }

  // Layer-as-top + Bottom combinations (e.g. Linen Overshirt + Trousers)
  for (const layer of layers) {
    if (inferCategory(layer) === 'Outerwear & Layers') {
      for (const bot of bottoms) {
        const ids = [layer.id, bot.id];
        if (footwear.length > 0) ids.push(footwear[0].id);
        candidateSets.push({ ids, score: scoreItem(layer) + scoreItem(bot) + 8, primary: layer, secondary: bot });
      }
    }
  }

  // Dresses & Sets + Layer/Footwear
  for (const dress of dresses) {
    const ids = [dress.id];
    if (layers.length > 0) ids.push(layers[0].id);
    if (footwear.length > 0) ids.push(footwear[0].id);
    if (ids.length >= 2) {
      candidateSets.push({ ids, score: scoreItem(dress) * 2, primary: dress, secondary: layers[0] || footwear[0] });
    }
  }

  // Fallback if wardrobe only has 1 category
  if (candidateSets.length === 0) {
    const sorted = [...wardrobe].sort((a, b) => scoreItem(b) - scoreItem(a));
    for (let i = 0; i < sorted.length - 1; i++) {
      candidateSets.push({
        ids: [sorted[i].id, sorted[i + 1].id],
        score: scoreItem(sorted[i]) + scoreItem(sorted[i + 1]),
        primary: sorted[i],
        secondary: sorted[i + 1],
      });
    }
  }

  candidateSets.sort((a, b) => b.score - a.score);

  const titles = [
    `${ctxObj.label} Signature Edit`,
    `Fresh ${weather.split(' ')[0]} Pairing`,
    `Curated ${mood.split(' ')[0]} Look`,
    `Effortless ${ctxObj.label} Rotation`,
    `Modern ${ctxObj.label} Contrast`,
  ];

  const results = [];
  const usedKeys = new Set(blockedCombos);
  const usedPrimaries = new Set();

  for (const cand of candidateSets) {
    if (results.length >= count) break;
    const key = comboKey(cand.ids);
    if (usedKeys.has(key)) continue;
    // Prefer distinct primary pieces across the 3 suggestions when possible
    if (usedPrimaries.has(cand.primary.id) && candidateSets.length > count + 1 && results.length < count - 1) {
      continue;
    }

    usedKeys.add(key);
    usedPrimaries.add(cand.primary.id);

    const rotationNote = recentIds.size > 0 && !cand.ids.some((id) => recentIds.has(id))
      ? ' Prioritizes unworn rotation pieces.'
      : '';

    results.push({
      title: titles[results.length % titles.length],
      item_ids: cand.ids,
      why: `Pairs your ${cand.primary.colour} ${cand.primary.type} with ${cand.secondary.colour} ${cand.secondary.type} for ${ctxObj.label.toLowerCase()} styling in ${weather.toLowerCase()} weather.${rotationNote}`,
      culture_note:
        ctxObj.id === 'Festival' || ctxObj.id === 'Wedding'
          ? `Balances heritage colour warmth with breathable movement suited to ${occasion || ctxObj.label} celebrations.`
          : null,
      isSmartLocal: true,
    });
  }

  return results;
}

/**
 * #7 Outfit Calendar — Auto-schedule 7 upcoming days with rotation
 */
export function buildAutoWeekCalendar(wardrobe, weather = 'Warm & Sunny', preferences = null, existingDays = []) {
  const defaultSchedule = [
    { context: 'Office', occasion: 'Work / Studio' },
    { context: 'College', occasion: 'Classes & Campus' },
    { context: 'Office', occasion: 'Meetings & Studio' },
    { context: 'Casual', occasion: 'Coffee & Errands' },
    { context: 'Party', occasion: 'Friday Evening Out' },
    { context: 'Casual', occasion: 'Weekend Brunch' },
    { context: 'Festival', occasion: 'Family Gathering' },
  ];

  const today = new Date();
  const usedKeys = [];
  const rollingRecent = [...(preferences?.recently_worn_item_ids || [])];

  return Array.from({ length: 7 }).map((_, offset) => {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    const isoDate = date.toISOString().slice(0, 10);
    const dayName = offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : date.toLocaleDateString('en-US', { weekday: 'short' });
    const dateLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const existing = existingDays.find((d) => d.isoDate === isoDate);
    const context = existing?.context || defaultSchedule[offset % defaultSchedule.length].context;
    const occasion = existing?.occasion || defaultSchedule[offset % defaultSchedule.length].occasion;

    const picks = generateSmartLocalOutfits(wardrobe, {
      context,
      occasion,
      weather,
      mood: STYLING_CONTEXTS.find((c) => c.id === context)?.defaultMood || 'Effortless & Minimal',
      preferences: {
        ...(preferences || {}),
        recently_worn_item_ids: rollingRecent.slice(-4),
      },
      excludeKeys: usedKeys,
      count: 1,
    });

    const outfit = picks[0] || null;
    if (outfit) {
      usedKeys.push(comboKey(outfit.item_ids));
      if (outfit.item_ids[0]) rollingRecent.push(outfit.item_ids[0]);
    }

    return {
      isoDate,
      dayName,
      dateLabel,
      context,
      occasion,
      outfit,
      worn: Boolean(existing?.worn),
    };
  });
}

/**
 * #8 Wardrobe Insights — Unused items, most worn, fresh combinations, learned taste
 */
export function computeWardrobeInsights(wardrobe, feedback, savedLooks = []) {
  const wearCounts = new Map(wardrobe.map((i) => [i.id, 0]));
  const lastWornMap = new Map();
  const wornComboKeys = new Set();

  for (const entry of feedback?.wornHistory || []) {
    wornComboKeys.add(comboKey(entry.item_ids || []));
    for (const id of entry.item_ids || []) {
      if (wearCounts.has(id)) {
        wearCounts.set(id, (wearCounts.get(id) || 0) + 1);
        if (!lastWornMap.has(id)) {
          lastWornMap.set(id, entry.wornAt);
        }
      }
    }
  }

  for (const saved of savedLooks) {
    wornComboKeys.add(comboKey(saved.item_ids || []));
  }

  const enriched = wardrobe.map((item) => ({
    ...item,
    wearCount: wearCounts.get(item.id) || 0,
    lastWornAt: lastWornMap.get(item.id) || null,
  }));

  const unusedItems = enriched.filter((i) => i.wearCount === 0);
  const mostWornItems = [...enriched]
    .filter((i) => i.wearCount > 0)
    .sort((a, b) => b.wearCount - a.wearCount)
    .slice(0, 5);

  const wornItemCount = wardrobe.length - unusedItems.length;
  const utilizationPct = wardrobe.length > 0 ? Math.round((wornItemCount / wardrobe.length) * 100) : 0;

  const preferences = deriveUserPreferences(wardrobe, feedback, savedLooks);

  // Discover 3 fresh unexplored combinations never worn or saved yet
  const freshCombinations = generateSmartLocalOutfits(wardrobe, {
    context: 'Casual',
    occasion: 'Fresh Wardrobe Remix',
    weather: 'Mild Evening',
    mood: 'Effortless & Minimal',
    preferences,
    excludeKeys: Array.from(wornComboKeys),
    count: 3,
  });

  return {
    totalItems: wardrobe.length,
    totalWears: (feedback?.wornHistory || []).length,
    utilizationPct,
    unusedItems,
    mostWornItems,
    freshCombinations,
    preferences,
  };
}

/**
 * #9 Local Travel Automation Fallback (zero-API capsule generator)
 */
export function buildSmartTravelPlan(
  wardrobe,
  { destination = 'Jaipur', duration_days = 4, weather = 'Warm & Sunny', trip_vibe = 'Casual Sightseeing', preferences = null }
) {
  const days = Math.max(1, Math.min(14, Number(duration_days) || 3));
  const ctx = /wedding|sangeet/i.test(trip_vibe)
    ? 'Wedding'
    : /business|office|work/i.test(trip_vibe)
    ? 'Office'
    : /festival|diwali/i.test(trip_vibe)
    ? 'Festival'
    : 'Casual';

  const packingSet = new Set();
  const daily_plan = [];
  const usedKeys = [];

  for (let d = 1; d <= days; d++) {
    const picks = generateSmartLocalOutfits(wardrobe, {
      context: ctx,
      occasion: `${destination} Day ${d}`,
      weather,
      mood: 'Effortless & Minimal',
      preferences,
      excludeKeys: d <= 3 ? usedKeys : [],
      count: 1,
    });
    const pick = picks[0];
    if (pick) {
      usedKeys.push(comboKey(pick.item_ids));
      pick.item_ids.forEach((id) => packingSet.add(id));
      daily_plan.push({
        day: d,
        label: `Day ${d} · ${trip_vibe}`,
        title: pick.title,
        item_ids: pick.item_ids,
        tip: `Re-wears versatile capsule pieces tailored to ${weather.toLowerCase()} weather in ${destination}.`,
      });
    }
  }

  const isWarm = /warm|sunny|humid/i.test(weather);
  const essentials_checklist = [
    isWarm ? 'SPF 50 sunscreen & sunglasses' : 'Light scarf & moisturiser',
    'Foldable garment steamer or wrinkle-release spray',
    'Comfortable walking socks & innerwear',
    'Universal charger & power bank',
    'Compact laundry pouch for worn clothes',
    weather.toLowerCase().includes('monsoon') ? 'Compact travel umbrella' : 'Reusable water bottle',
  ];

  return {
    summary: `Smart ${days}-day capsule for ${destination} using ${packingSet.size} mix-and-match pieces from your closet for ${weather.toLowerCase()} conditions.`,
    packing_item_ids: Array.from(packingSet),
    essentials_checklist,
    daily_plan,
    provider: 'smart-local',
  };
}

/**
 * #10 Smart Notifications Generator
 */
export function buildSmartNotifications({
  wardrobe,
  calendar,
  insights,
  weatherState,
  todayPick,
  dismissedIds = [],
}) {
  const dismissed = new Set(dismissedIds);
  const notifications = [];

  if (todayPick && wardrobe.length >= 2) {
    notifications.push({
      id: `daily-pick-${new Date().toISOString().slice(0, 10)}`,
      type: 'daily',
      title: `Today's Smart Outfit: ${todayPick.title}`,
      body: `Tailored for ${weatherState?.veshWeather || 'today'} using fresh rotation pieces from your closet.`,
      actionLabel: 'Open Generator',
      actionTo: '/outfits',
    });
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const upcomingPlanned = (calendar || []).find((d) => d.isoDate >= todayIso && d.outfit && !d.worn);
  if (upcomingPlanned) {
    notifications.push({
      id: `calendar-${upcomingPlanned.isoDate}`,
      type: 'calendar',
      title: `Upcoming Look (${upcomingPlanned.dayName}): ${upcomingPlanned.outfit.title}`,
      body: `Scheduled for ${upcomingPlanned.occasion} (${upcomingPlanned.context}).`,
      actionLabel: 'View Calendar',
      actionTo: '/planner?tab=calendar',
    });
  }

  if (insights?.unusedItems?.length > 0) {
    const sample = insights.unusedItems[0];
    notifications.push({
      id: `insight-unused-${insights.unusedItems.length}`,
      type: 'insight',
      title: `${insights.unusedItems.length} unworn piece${insights.unusedItems.length === 1 ? '' : 's'} waiting in your closet`,
      body: `Try styling your ${sample.name || sample.type}—VESH found fresh combinations for it.`,
      actionLabel: 'See Insights',
      actionTo: '/planner?tab=insights',
    });
  }

  if (weatherState?.veshWeather) {
    notifications.push({
      id: `weather-${weatherState.veshWeather}-${weatherState.tempC}`,
      type: 'weather',
      title: `Weather Synced: ${weatherState.tempC}°C (${weatherState.veshWeather})`,
      body: `Outfit suggestions automatically adapted for ${weatherState.condition.toLowerCase()} in ${weatherState.location}.`,
      actionLabel: 'Style for Weather',
      actionTo: '/outfits',
    });
  }

  return notifications.filter((n) => !dismissed.has(n.id));
}
