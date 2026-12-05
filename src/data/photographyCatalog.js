import manifest from './generatedPhotoManifest.json';

const BASE_URL = import.meta.env.BASE_URL || '/';

const photoPath = (relativePath) => `${BASE_URL}portfolio-assets/photography/${relativePath}`;

export const PHOTO_CATEGORIES = [
  {
    id: 'commercial',
    label: 'COMMERCIAL',
    displayName: 'Commercial',
    subcategories: [
      { id: 'real-estate', label: 'Real Estate' },
      { id: 'food-cafe', label: 'Food & Cafe' },
      { id: 'product', label: 'Product' },
      { id: 'fashion', label: 'Fashion' },
      { id: 'corporate', label: 'Corporate' },
    ],
  },
  {
    id: 'events',
    label: 'EVENTS',
    displayName: 'Events',
    subcategories: [
      { id: 'concert', label: 'Concert' },
      { id: 'wedding', label: 'Wedding' },
      { id: 'sports', label: 'Sports' },
      { id: 'party', label: 'Party' },
    ],
  },
  {
    id: 'people',
    label: 'PEOPLE',
    displayName: 'People',
    subcategories: [
      { id: 'portrait', label: 'Portrait' },
      { id: 'street', label: 'Street' },
      { id: 'family', label: 'Family' },
      { id: 'maternity', label: 'Maternity' },
    ],
  },
  {
    id: 'nature-travel',
    label: 'NATURE & TRAVEL',
    displayName: 'Nature & Travel',
    subcategories: [
      { id: 'landscape', label: 'Landscape' },
      { id: 'wildlife', label: 'Wildlife' },
      { id: 'travel', label: 'Travel' },
      { id: 'astrophotography', label: 'Astrophotography' },
    ],
  },
];

const CATEGORY_LOOKUP = Object.fromEntries(
  PHOTO_CATEGORIES.map((category) => [
    category.id,
    {
      label: category.displayName,
      subcategories: Object.fromEntries(
        category.subcategories.map((sub) => [sub.id, sub.label])
      ),
    },
  ])
);

export const FEATURED_PHOTO_ID = 'travel-_MG_6451';

const KNOWN_PHOTO_METADATA = {
  '_MG_6451.jpg': {
    id: 'travel-_MG_6451',
    title: 'Amer Ramparts Through Scalloped Arch',
    series: 'Amer Fort, Jaipur',
    width: 5082,
    height: 3388,
    order: 1,
  },
  '_MG_6514-Enhanced-NR.jpg': {
    id: 'travel-_MG_6514-Enhanced-NR',
    title: 'Ceremonial Elephant Portrait',
    series: 'Amer Fort, Jaipur',
    width: 3456,
    height: 5184,
    order: 2,
  },
  '_MG_6520.jpg': {
    id: 'travel-_MG_6520',
    title: 'Ascent Along the Fort Wall',
    series: 'Amer Fort, Jaipur',
    width: 3448,
    height: 5172,
    order: 3,
  },
  '_MG_6527.jpg': {
    id: 'travel-_MG_6527',
    title: 'Pigment & Texture Study',
    series: 'Amer Fort, Jaipur',
    width: 3456,
    height: 5184,
    order: 4,
  },
  '_MG_6653.jpg': {
    id: 'travel-_MG_6653',
    title: 'Chhatri Dome & Pigeons',
    series: 'Amer Fort, Jaipur',
    width: 5073,
    height: 3382,
    order: 5,
  },
  'IMG_0073.jpg': {
    id: 'portrait-IMG_0073',
    title: 'Confetti Walk Arrival',
    series: 'Campus Premiere, Jaipur',
    width: 3171,
    height: 4756,
    order: 6,
  },
  'IMG_0092.jpg': {
    id: 'portrait-IMG_0092',
    title: 'Stage Confetti Shower',
    series: 'Campus Premiere, Jaipur',
    width: 3171,
    height: 4756,
    order: 7,
  },
  'IMG_0103.jpg': {
    id: 'portrait-IMG_0103',
    title: 'Candid Stage Smile',
    series: 'Campus Premiere, Jaipur',
    width: 2265,
    height: 3397,
    order: 8,
  },
  'IMG_0112.jpg': {
    id: 'portrait-IMG_0112',
    title: 'Unscripted Laughter',
    series: 'Campus Premiere, Jaipur',
    width: 3003,
    height: 4505,
    order: 9,
  },
  'IMG_0163.jpg': {
    id: 'portrait-IMG_0163',
    title: 'Golden Hour Profile',
    series: 'Campus Premiere, Jaipur',
    width: 3493,
    height: 5239,
    order: 10,
  },
  'IMG_0181.jpg': {
    id: 'portrait-IMG_0181',
    title: 'Sunlit Editorial Portrait',
    series: 'Campus Premiere, Jaipur',
    width: 4000,
    height: 6000,
    order: 11,
  },
  'IMG_0202.jpg': {
    id: 'portrait-IMG_0202',
    title: 'Close-Up Expression',
    series: 'Campus Premiere, Jaipur',
    width: 3893,
    height: 5839,
    order: 12,
  },
  'IMG_0212.jpg': {
    id: 'portrait-IMG_0212',
    title: 'Orchid Bouquet Portrait',
    series: 'Campus Premiere, Jaipur',
    width: 3893,
    height: 5839,
    order: 13,
  },
  'DSC_9745.jpg': {
    id: 'concert-DSC_9745',
    title: 'Smoke Wall & Confetti Finale',
    series: 'Zakir Khan Live · Jaipur',
    width: 5827,
    height: 3890,
    order: 14,
  },
  'DSC_9516.jpg': {
    id: 'concert-DSC_9516',
    title: 'Storyteller in Warm Key Light',
    series: 'Zakir Khan Live · Jaipur',
    width: 5603,
    height: 3740,
    order: 15,
  },
  'DSC_9674.jpg': {
    id: 'concert-DSC_9674',
    title: 'Slow-Shutter Light Trails',
    series: 'Zakir Khan Live · Jaipur',
    width: 6008,
    height: 4011,
    order: 16,
  },
  'DSC_9462.jpg': {
    id: 'concert-DSC_9462',
    title: 'Under the Stage Rig',
    series: 'Zakir Khan Live · Jaipur',
    width: 3828,
    height: 5734,
    order: 17,
  },
  'DSC_9534.jpg': {
    id: 'concert-DSC_9534',
    title: 'Backlight Halo Gesture',
    series: 'Zakir Khan Live · Jaipur',
    width: 5316,
    height: 3549,
    order: 18,
  },
  'DSC_9563.jpg': {
    id: 'concert-DSC_9563',
    title: 'Commanding the Stage',
    series: 'Zakir Khan Live · Jaipur',
    width: 5954,
    height: 3975,
    order: 19,
  },
  'DSC_9596.jpg': {
    id: 'concert-DSC_9596',
    title: 'Intimate Stage Rim Light',
    series: 'Zakir Khan Live · Jaipur',
    width: 6016,
    height: 4016,
    order: 20,
  },
  'DSC_9740.jpg': {
    id: 'concert-DSC_9740',
    title: 'Pyrotechnic Sky Trails',
    series: 'Zakir Khan Live · Jaipur',
    width: 5853,
    height: 3907,
    order: 21,
  },
  'SaveClip.App_642404662_17916247671294577_395515001306894486_n.jpg': {
    id: 'concert-642404662',
    title: 'Single Spotlight Beam',
    series: 'Farhan Live · Jaipur',
    width: 1440,
    height: 960,
    order: 22,
  },
  'SaveClip.App_642395203_17916247590294577_1087171950549599270_n.jpg': {
    id: 'concert-642395203',
    title: 'Solitude at the Mic',
    series: 'Farhan Live · Jaipur',
    width: 1440,
    height: 960,
    order: 23,
  },
  'SaveClip.App_642493379_17916247731294577_2917241793358922170_n.jpg': {
    id: 'concert-642493379',
    title: 'Silver Fireworks & Confetti',
    series: 'Farhan Live · Jaipur',
    width: 1440,
    height: 960,
    order: 24,
  },
  'SaveClip.App_642386142_17916247653294577_3296489041909074270_n.jpg': {
    id: 'concert-642386142',
    title: 'Twin Flame Columns',
    series: 'Farhan Live · Jaipur',
    width: 1440,
    height: 960,
    order: 25,
  },
  'SaveClip.App_643567132_17916247626294577_1067767179394711995_n.jpg': {
    id: 'concert-643567132',
    title: 'Four Flames Over Blue Stage',
    series: 'Farhan Live · Jaipur',
    width: 1440,
    height: 960,
    order: 26,
  },
  'SaveClip.App_643626629_17916247566294577_6627758262827762380_n.jpg': {
    id: 'concert-643626629',
    title: 'Spotlight Emblem',
    series: 'Farhan Live · Jaipur',
    width: 1440,
    height: 960,
    order: 27,
  },
  'IMG_5480.jpg': {
    id: 'concert-IMG_5480',
    title: 'Silhouette in Smoke Plume',
    series: 'One of One Tour',
    width: 2268,
    height: 4032,
    order: 28,
  },
  'IMG_5611.jpg': {
    id: 'concert-IMG_5611',
    title: 'Flying-V & Laser Lines',
    series: 'One of One Tour',
    width: 3840,
    height: 2160,
    order: 29,
  },
  'IMG_5428.jpg': {
    id: 'concert-IMG_5428',
    title: 'Crimson Stage Opening',
    series: 'One of One Tour',
    width: 3611,
    height: 2031,
    order: 30,
  },
  'IMG_5435.jpg': {
    id: 'concert-IMG_5435',
    title: 'Electric Blue Takeover',
    series: 'One of One Tour',
    width: 3242,
    height: 1824,
    order: 31,
  },
  'IMG_5486.jpg': {
    id: 'concert-IMG_5486',
    title: 'Lasers & Streamers',
    series: 'One of One Tour',
    width: 2115,
    height: 3760,
    order: 32,
  },
  'IMG_5533.jpg': {
    id: 'concert-IMG_5533',
    title: 'Brass Section Encore',
    series: 'One of One Tour',
    width: 3439,
    height: 1934,
    order: 33,
  },
  'IMG_5534.jpg': {
    id: 'concert-IMG_5534',
    title: 'Pyro Jets & Silhouettes',
    series: 'One of One Tour',
    width: 3439,
    height: 1934,
    order: 34,
  },
  'IMG_5535.jpg': {
    id: 'concert-IMG_5535',
    title: 'Full Arena Production',
    series: 'One of One Tour',
    width: 3439,
    height: 1934,
    order: 35,
  },
  'IMG_5540.jpg': {
    id: 'concert-IMG_5540',
    title: 'Six CO2 Geysers',
    series: 'One of One Tour',
    width: 3439,
    height: 2130,
    order: 36,
  },
  'IMG_5712.jpg': {
    id: 'concert-IMG_5712',
    title: 'Hands to the Rafters',
    series: 'One of One Tour',
    width: 1934,
    height: 3439,
    order: 37,
  },
  'IMG_5728.jpg': {
    id: 'concert-IMG_5728',
    title: 'Magenta Confetti Storm',
    series: 'One of One Tour',
    width: 3796,
    height: 2135,
    order: 38,
  },
  'IMG_5730.jpg': {
    id: 'concert-IMG_5730',
    title: 'Amber Beams & LED Grid',
    series: 'One of One Tour',
    width: 3602,
    height: 2026,
    order: 39,
  },
  'IMG_5745.jpg': {
    id: 'concert-IMG_5745',
    title: 'Facing the Horizon',
    series: 'One of One Tour',
    width: 3840,
    height: 2160,
    order: 40,
  },
  'IMG_0663.jpg': {
    id: 'concert-IMG_0663',
    title: 'Acoustic Ensemble in Violet',
    series: 'Aditya Rikhari Live',
    width: 2160,
    height: 3840,
    order: 41,
  },
  'IMG_0672.jpg': {
    id: 'concert-IMG_0672',
    title: 'Blue Haze Silhouette',
    series: 'Aditya Rikhari Live',
    width: 3840,
    height: 2160,
    order: 42,
  },
};

function createSafeIdFromFilename(filename, usedIds) {
  const stem = filename.replace(/\.[^.]+$/, '');
  const slug = stem
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'photo';

  let candidate = `photo-${slug}`;
  let suffix = 2;
  while (usedIds.has(candidate)) {
    candidate = `photo-${slug}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

function defaultTitleFromFilename(filename) {
  return filename.replace(/\.[^.]+$/, '');
}

function buildPhotoCollection() {
  const usedIds = new Set();
  const entries = Array.isArray(manifest?.photos) ? manifest.photos : [];

  const mapped = entries.map((entry) => {
    const categoryMeta = CATEGORY_LOOKUP[entry.category];
    const categoryLabel = categoryMeta?.label || entry.category;
    const subcategoryLabel = categoryMeta?.subcategories?.[entry.subcategory] || entry.subcategory;
    const known = KNOWN_PHOTO_METADATA[entry.filename];

    let id;
    if (known && !usedIds.has(known.id)) {
      id = known.id;
    } else {
      id = createSafeIdFromFilename(entry.filename, usedIds);
    }
    usedIds.add(id);

    return {
      id,
      filename: entry.filename,
      src: photoPath(entry.relativePath),
      category: entry.category,
      subcategory: entry.subcategory,
      categoryLabel,
      subcategoryLabel,
      title: known?.title || defaultTitleFromFilename(entry.filename),
      series: known?.series || subcategoryLabel,
      width: known?.width ?? entry.width ?? null,
      height: known?.height ?? entry.height ?? null,
      order: known?.order ?? Number.MAX_SAFE_INTEGER,
    };
  });

  mapped.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.filename.localeCompare(b.filename);
  });

  return mapped;
}

export const PHOTO_COLLECTION = buildPhotoCollection();

export function getCategoryCounts() {
  const byCategory = {};
  const bySubcategory = {};

  for (const photo of PHOTO_COLLECTION) {
    byCategory[photo.category] = (byCategory[photo.category] || 0) + 1;
    const key = `${photo.category}:${photo.subcategory}`;
    bySubcategory[key] = (bySubcategory[key] || 0) + 1;
  }

  return {
    total: PHOTO_COLLECTION.length,
    byCategory,
    bySubcategory,
  };
}
