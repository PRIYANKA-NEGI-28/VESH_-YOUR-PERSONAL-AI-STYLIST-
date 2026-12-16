/**
 * Pre-tagged sample wardrobe for Demo Mode.
 * Uses crisp inline SVG garment illustrations so Demo Mode works 100% offline
 * with zero broken external images.
 */

function makeGarmentSvg({ bg, accent, stroke, silhouette, label }) {
  const silhouettes = {
    kurta: `<path d="M145 95 L185 80 L215 80 L255 95 L290 155 L260 175 L242 145 L245 315 L155 315 L158 145 L140 175 L110 155 Z" fill="${accent}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M185 80 Q200 105 215 80" fill="none" stroke="${stroke}" stroke-width="3"/>
            <line x1="200" y1="95" x2="200" y2="165" stroke="${stroke}" stroke-width="2.5" stroke-dasharray="4 4"/>`,
    shirt: `<path d="M150 95 L182 82 L218 82 L250 95 L292 150 L262 175 L245 148 L245 280 L155 280 L155 148 L138 175 L108 150 Z" fill="${accent}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M182 82 L200 112 L218 82" fill="none" stroke="${stroke}" stroke-width="3"/>
            <line x1="200" y1="112" x2="200" y2="278" stroke="${stroke}" stroke-width="2"/>`,
    trousers: `<path d="M150 90 L250 90 L265 320 L218 320 L200 175 L182 320 L135 320 Z" fill="${accent}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
               <line x1="150" y1="112" x2="250" y2="112" stroke="${stroke}" stroke-width="2.5"/>`,
    skirt: `<path d="M165 95 L235 95 L285 315 Q200 330 115 315 Z" fill="${accent}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M155 275 Q200 288 245 275" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-dasharray="6 5"/>
            <line x1="165" y1="115" x2="235" y2="115" stroke="${stroke}" stroke-width="2.5"/>`,
    dupatta: `<path d="M125 100 Q200 75 275 105 L260 305 Q200 325 135 295 Z" fill="${accent}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
              <path d="M142 120 L256 125 M138 278 L252 285" stroke="${stroke}" stroke-width="3" stroke-dasharray="8 4"/>`,
    shoes: `<path d="M105 225 Q150 215 190 235 L215 255 Q165 270 105 255 Z" fill="${accent}" stroke="${stroke}" stroke-width="3"/>
            <path d="M195 195 Q240 185 285 205 L305 225 Q255 240 195 225 Z" fill="${accent}" stroke="${stroke}" stroke-width="3"/>`,
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <rect width="400" height="400" fill="${bg}"/>
    <circle cx="200" cy="200" r="145" fill="#FFFFFF" fill-opacity="0.45"/>
    ${silhouettes[silhouette] || silhouettes.kurta}
    <text x="200" y="366" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="600" fill="#1C1917" opacity="0.65">${label}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const WARDROBE_CATEGORIES = [
  'Tops & Kurtas',
  'Bottoms',
  'Dresses & Sets',
  'Outerwear & Layers',
  'Dupattas & Drapes',
  'Footwear',
  'Accessories',
];

export function inferCategory(item) {
  if (item?.category && WARDROBE_CATEGORIES.includes(item.category)) {
    return item.category;
  }
  const text = `${item?.type || ''} ${item?.name || ''}`.toLowerCase();
  if (/jutti|shoe|loafer|sandal|heel|sneaker|boot|kolhapuri|footwear/.test(text)) return 'Footwear';
  if (/dupatta|shawl|stole|scarf|saree|sari|drape/.test(text)) return 'Dupattas & Drapes';
  if (/jacket|coat|blazer|overshirt|nehru|cardigan|shrug|sweater/.test(text)) return 'Outerwear & Layers';
  if (/dress|anarkali|lehenga|gown|jumpsuit|co-ord|set|suit|sherwani/.test(text)) return 'Dresses & Sets';
  if (/jean|trouser|pant|skirt|churidar|palazzo|dhoti|sharara|short|legging/.test(text)) return 'Bottoms';
  if (/bag|jewel|earring|necklace|belt|watch|sunglass|bangle|clutch/.test(text)) return 'Accessories';
  return 'Tops & Kurtas';
}

export const DEMO_WARDROBE = [
  {
    id: 'demo-kurta-marigold',
    name: 'Marigold Silk Kurta',
    category: 'Tops & Kurtas',
    type: 'Silk Kurta',
    colour: 'Marigold Gold',
    pattern: 'Zari Woven',
    style: 'Ethnic Festive',
    occasions: ['Diwali', 'Pongal', 'Wedding', 'Family Dinner'],
    image: makeGarmentSvg({
      bg: '#FEF3DC',
      accent: '#D9911E',
      stroke: '#8C580A',
      silhouette: 'kurta',
      label: 'MARIGOLD SILK KURTA',
    }),
    isDemo: true,
    createdAt: '2026-10-01T10:00:00Z',
  },
  {
    id: 'demo-kurta-ivory',
    name: 'Ivory Chikankari Kurta',
    category: 'Tops & Kurtas',
    type: 'Chikankari Kurta',
    colour: 'Ivory White',
    pattern: 'Embroidered',
    style: 'Handcrafted Minimal',
    occasions: ['Holi', 'Eid', 'Onam', 'Daytime Casual'],
    image: makeGarmentSvg({
      bg: '#F4F1EA',
      accent: '#FFFEFA',
      stroke: '#A8A29E',
      silhouette: 'kurta',
      label: 'IVORY CHIKANKARI KURTA',
    }),
    isDemo: true,
    createdAt: '2026-10-01T10:05:00Z',
  },
  {
    id: 'demo-trousers-ivory',
    name: 'Tailored Ivory Cotton Trousers',
    category: 'Bottoms',
    type: 'Cotton Trousers',
    colour: 'Warm Ivory',
    style: 'Classic Versatile',
    occasions: ['Diwali', 'Eid', 'Work', 'Brunch'],
    image: makeGarmentSvg({
      bg: '#EFECE6',
      accent: '#FAF7F0',
      stroke: '#8C857B',
      silhouette: 'trousers',
      label: 'IVORY COTTON TROUSERS',
    }),
    isDemo: true,
    createdAt: '2026-10-01T10:10:00Z',
  },
  {
    id: 'demo-denim-indigo',
    name: 'Indigo Wide-Leg Denim',
    category: 'Bottoms',
    type: 'Wide-Leg Jeans',
    colour: 'Deep Indigo',
    style: 'Smart Casual',
    occasions: ['Everyday', 'Coffee', 'Travel', 'Indo-Western'],
    image: makeGarmentSvg({
      bg: '#E8EEF5',
      accent: '#2B4570',
      stroke: '#1B2D4B',
      silhouette: 'trousers',
      label: 'INDIGO WIDE-LEG DENIM',
    }),
    isDemo: true,
    createdAt: '2026-10-01T10:15:00Z',
  },
  {
    id: 'demo-skirt-terracotta',
    name: 'Terracotta Block-Print Skirt',
    category: 'Bottoms',
    type: 'Flared Midi Skirt',
    colour: 'Terracotta Red',
    pattern: 'Block Print',
    style: 'Artisanal Festive',
    occasions: ['Navratri', 'Durga Puja', 'Diwali', 'Art Gallery'],
    image: makeGarmentSvg({
      bg: '#FBECE8',
      accent: '#B44C2E',
      stroke: '#752D19',
      silhouette: 'skirt',
      label: 'TERRACOTTA BLOCK-PRINT SKIRT',
    }),
    isDemo: true,
    createdAt: '2026-10-01T10:20:00Z',
  },
  {
    id: 'demo-overshirt-olive',
    name: 'Olive Linen Overshirt',
    category: 'Outerwear & Layers',
    type: 'Linen Overshirt',
    colour: 'Sage Olive',
    style: 'Relaxed Editorial',
    occasions: ['Work', 'Weekend', 'Travel', 'Dinner'],
    image: makeGarmentSvg({
      bg: '#EDF2EB',
      accent: '#637857',
      stroke: '#3F4F36',
      silhouette: 'shirt',
      label: 'OLIVE LINEN OVERSHIRT',
    }),
    isDemo: true,
    createdAt: '2026-10-01T10:25:00Z',
  },
  {
    id: 'demo-dupatta-gold',
    name: 'Banarasi Zari Dupatta',
    category: 'Dupattas & Drapes',
    type: 'Silk Dupatta',
    colour: 'Crimson & Gold',
    style: 'Heritage Festive',
    occasions: ['Diwali', 'Wedding', 'Durga Puja', 'Navratri'],
    image: makeGarmentSvg({
      bg: '#FBF0EE',
      accent: '#9E2A2B',
      stroke: '#D4A017',
      silhouette: 'dupatta',
      label: 'BANARASI ZARI DUPATTA',
    }),
    isDemo: true,
    createdAt: '2026-10-01T10:30:00Z',
  },
  {
    id: 'demo-juttis-tan',
    name: 'Artisanal Tan Leather Juttis',
    category: 'Footwear',
    type: 'Leather Juttis',
    colour: 'Warm Tan',
    style: 'Craft Footwear',
    occasions: ['Diwali', 'Eid', 'Navratri', 'Smart Casual'],
    image: makeGarmentSvg({
      bg: '#F6EFE8',
      accent: '#B07242',
      stroke: '#6E4222',
      silhouette: 'shoes',
      label: 'TAN LEATHER JUTTIS',
    }),
    isDemo: true,
    createdAt: '2026-10-01T10:35:00Z',
  },
];

/**
 * Generates an explicit offline demo preview when a user explores Demo Mode
 * before configuring GEMINI_API_KEY in backend/.env.
 */
export function buildDemoPreviewOutfits(items, { occasion, weather, mood, festival, cultureMode }) {
  const ids = items.map((i) => i.id);
  const pick = (...preferredIds) => {
    const found = preferredIds.filter((id) => ids.includes(id));
    if (found.length >= 2) return found;
    return ids.slice(0, Math.min(3, ids.length));
  };

  if (cultureMode || festival) {
    const festLabel = festival || occasion || 'Indian Festival';
    return [
      {
        title: 'Luminous Festive Classic',
        item_ids: pick('demo-kurta-marigold', 'demo-trousers-ivory', 'demo-juttis-tan'),
        why: `Marigold silk paired with breathable ivory trousers fits ${weather.toLowerCase()} weather while keeping a ${mood.toLowerCase()} silhouette.`,
        culture_note: `Warm marigold and ivory echo auspicious tones celebrated during ${festLabel}, transitioning gracefully from puja rituals to family dinners.`,
      },
      {
        title: 'Heritage Drape & Movement',
        item_ids: pick('demo-kurta-ivory', 'demo-skirt-terracotta', 'demo-dupatta-gold'),
        why: `Combines airy handwork with a flared terracotta skirt and zari drape for effortless movement and visual depth.`,
        culture_note: `Pairing crisp ivory with vermilion-terracotta and woven gold honours regional handloom traditions associated with ${festLabel}.`,
      },
      {
        title: 'Modern Indo-Western Ease',
        item_ids: pick('demo-kurta-ivory', 'demo-denim-indigo', 'demo-juttis-tan'),
        why: `Balances artisanal embroidery with structured indigo denim so you stay comfortable for long ${festLabel} gatherings.`,
        culture_note: `A contemporary fusion nod for ${festLabel}—keeps traditional craft front and centre while staying practical for outdoor festivities.`,
      },
    ];
  }

  return [
    {
      title: 'Relaxed Linen Structure',
      item_ids: pick('demo-overshirt-olive', 'demo-trousers-ivory', 'demo-juttis-tan'),
      why: `Earthy olive and warm ivory create a calm, high-contrast palette suited to ${occasion} in ${weather.toLowerCase()} conditions.`,
      culture_note: null,
    },
    {
      title: 'Artisanal Smart Casual',
      item_ids: pick('demo-kurta-ivory', 'demo-denim-indigo', 'demo-juttis-tan'),
      why: `Pairs breathable textured cotton with clean wide-leg denim to match a ${mood.toLowerCase()} mood.`,
      culture_note: null,
    },
    {
      title: 'Warm Editorial Statement',
      item_ids: pick('demo-overshirt-olive', 'demo-skirt-terracotta', 'demo-juttis-tan'),
      why: `Balances rich terracotta movement with a relaxed overshirt, keeping the outfit grounded and distinctive for ${occasion}.`,
      culture_note: null,
    },
  ];
}
