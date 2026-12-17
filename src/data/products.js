export const DEFAULT_CATEGORY_TYPES = [
  { id: 'tracksuits', name: 'Tracksuits & Warmups', icon: 'Layers' },
  { id: 'pt-gear', name: 'Physical Training (PT) Wear', icon: 'Dumbbell' },
  { id: 'jackets', name: 'Jackets & Outerwear', icon: 'Flame' },
  { id: 'tshirts-singlets', name: 'T-Shirts & Singlets', icon: 'Activity' },
  { id: 'shorts-lowers', name: 'Shorts & Track Pants', icon: 'Package' }
];

export const CATEGORIES = [
  { id: 'all', name: 'All Products', icon: 'ShieldAlert' },
  ...DEFAULT_CATEGORY_TYPES
];

const LEGACY_CATEGORY_MAP = {
  airforce: 'jackets',
  army: 'tracksuits',
  navy: 'tshirts-singlets'
};

export function resolveProductCategoryId(product, categoryTypes = DEFAULT_CATEGORY_TYPES) {
  if (!product) return DEFAULT_CATEGORY_TYPES[0].id;
  const list = Array.isArray(categoryTypes) && categoryTypes.length > 0 ? categoryTypes : DEFAULT_CATEGORY_TYPES;
  const rawCat = String(product.category || '').trim().toLowerCase();
  const exact = list.find(c => c.id === rawCat);
  if (exact) return exact.id;

  const mappedId = LEGACY_CATEGORY_MAP[rawCat];
  if (mappedId && list.some(c => c.id === mappedId)) {
    return mappedId;
  }

  const rawSport = String(product.sport || '').trim().toLowerCase();
  const byName = list.find(c => c.name.toLowerCase() === rawSport);
  if (byName) return byName.id;

  return rawCat && !LEGACY_CATEGORY_MAP[rawCat] ? rawCat : (list[0]?.id || 'tracksuits');
}

export function resolveProductCategoryName(product, categoryTypes = DEFAULT_CATEGORY_TYPES) {
  if (!product) return DEFAULT_CATEGORY_TYPES[0].name;
  const list = Array.isArray(categoryTypes) && categoryTypes.length > 0 ? categoryTypes : DEFAULT_CATEGORY_TYPES;
  const resolvedId = resolveProductCategoryId(product, list);
  const found = list.find(c => c.id === resolvedId);
  if (found) return found.name;

  const sportLabel = String(product.sport || '').trim();
  const lowerSport = sportLabel.toLowerCase();
  if (
    sportLabel &&
    !lowerSport.includes('air force') &&
    !lowerSport.includes('(iaf)') &&
    !lowerSport.includes('indian army') &&
    !lowerSport.includes('indian navy')
  ) {
    return sportLabel;
  }

  return resolvedId
    .split('-')
    .filter(Boolean)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ') || 'Sportswear';
}

// 5 Core Seeded Products organized cleanly by Category Type
export const INITIAL_PRODUCTS = [
  {
    id: 'hsw-01',
    name: 'Tactical Flight Bomber Jacket',
    tagline: 'Waterproof Thermal Ballistic Nylon • Quilted Lining • Heavy-Duty Zippers',
    category: 'jackets',
    sport: 'Jackets & Outerwear',
    gender: 'Unisex',
    price: 2899,
    originalPrice: 4499,
    discount: '35% OFF',
    rating: 5.0,
    reviewsCount: 184,
    badge: 'Best Seller',
    inStock: true,
    stockQuantity: 25,
    soldCount: 0,
    lowStockThreshold: 5,
    featured: true,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-military-airplane-taking-off-during-sunset-41484-large.mp4',
    colors: [
      { name: 'Midnight Navy', hex: '#1e3a8a', image: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop' },
      { name: 'Olive Green', hex: '#3f6212', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop' },
      { name: 'Blackout', hex: '#09090b', image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop' }
    ],
    sizes: ['S', 'M', 'L', 'XL', '2XL', '3XL'],
    image: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'High performance thermal outdoor bomber jacket crafted by Haryana Sports Wear, Halwara. 400D thermal ballistic nylon with quilted insulation and heavy-duty zippers.',
    techSpecs: [
      { title: 'Shell', value: '400D Water-Repellent Ballistic Nylon' },
      { title: 'Lining', value: 'Diamond quilted thermo-insulated fleece' },
      { title: 'Velcro Zones', value: 'Chest & bicep utility patch panels' },
      { title: 'Zippers', value: 'Heavy duty all-brass utility zippers' }
    ],
    care: ['Gentle cycle machine wash', 'Do not iron on velcro or insignia', 'Drip dry in shade']
  },
  {
    id: 'hsw-02',
    name: 'Olive Green Parade & Training Tracksuit',
    tagline: 'Heavy Poly-Cotton • Contrast Distinct Trim • Anti-Shrink Fit',
    category: 'tracksuits',
    sport: 'Tracksuits & Warmups',
    gender: 'Men',
    price: 2499,
    originalPrice: 3899,
    discount: '36% OFF',
    rating: 4.9,
    reviewsCount: 245,
    badge: 'Popular',
    inStock: true,
    stockQuantity: 30,
    soldCount: 0,
    lowStockThreshold: 5,
    featured: true,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-soldiers-marching-in-a-parade-42200-large.mp4',
    colors: [
      { name: 'Olive Green (OG)', hex: '#3f6212', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop' },
      { name: 'Dark Camo', hex: '#1c1917', image: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop' }
    ],
    sizes: ['S', 'M', 'L', 'XL', '2XL', '3XL'],
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Durable and comfortable physical conditioning tracksuit. Engineered for everyday workouts and drill practice with crease-resistant interlock fabric.',
    techSpecs: [
      { title: 'Material', value: '320 GSM Heavy-Duty Poly-Cotton Interlock' },
      { title: 'Piping', value: 'High-density contrast trim' },
      { title: 'Ankles', value: 'Quick-zip bottoms for easy shoe fit' }
    ],
    care: ['Tough wash compatible', 'Wash with similar OG colors', 'Iron medium']
  },
  {
    id: 'hsw-03',
    name: 'Sky Blue Moisture-Wick PT Training Kit',
    tagline: 'Sky Blue Dry-Tech • Sweat Defense • Breathable Athletic Fit',
    category: 'pt-gear',
    sport: 'Physical Training (PT) Wear',
    gender: 'Unisex',
    price: 1399,
    originalPrice: 1999,
    discount: '30% OFF',
    rating: 4.9,
    reviewsCount: 160,
    badge: 'Featured',
    inStock: true,
    stockQuantity: 40,
    soldCount: 0,
    lowStockThreshold: 5,
    featured: true,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-airplane-taking-off-seen-from-behind-41483-large.mp4',
    colors: [
      { name: 'Sky Blue & Navy', hex: '#0284c7', image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop' },
      { name: 'Deep Royal Blue', hex: '#1e3a8a', image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=800&auto=format&fit=crop' }
    ],
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Designed for high exertion physical conditioning (PT) and outdoor athletics. Wicks perspiration rapidly under high heat and strenuous exercise.',
    techSpecs: [
      { title: 'Material', value: '180 GSM Hyper-Breathe Micro-Poly' },
      { title: 'Print', value: 'Non-fade colorfast sublimation' },
      { title: 'Lining', value: 'Anti-chafing inner compression brief' }
    ],
    care: ['Machine wash cold', 'Fast air dry in 20 minutes']
  },
  {
    id: 'hsw-04',
    name: 'Oceanic Athletic Singlet & PT Shorts Set',
    tagline: 'Hydro-Knit Fabric • Fast Drying • Breathable Running Fit',
    category: 'tshirts-singlets',
    sport: 'T-Shirts & Singlets',
    gender: 'Men',
    price: 999,
    originalPrice: 1499,
    discount: '33% OFF',
    rating: 4.8,
    reviewsCount: 132,
    badge: 'New Arrival',
    inStock: true,
    stockQuantity: 20,
    soldCount: 0,
    lowStockThreshold: 5,
    featured: true,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-ship-sailing-in-the-ocean-at-sunset-41712-large.mp4',
    colors: [
      { name: 'Crisp White & Navy', hex: '#ffffff', image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop' },
      { name: 'Oceanic Navy', hex: '#0f172a', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=800&auto=format&fit=crop' }
    ],
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Built for runners, gym athletes, and daily training. Anti-humidity finish prevents stiffness caused by sweat and intense workouts.',
    techSpecs: [
      { title: 'Treatment', value: 'Hydro-Shield Anti-Moisture Finish' },
      { title: 'Fit', value: 'Athletic ergonomic cut' },
      { title: 'Seams', value: 'Friction-free seamless armpit routing' }
    ],
    care: ['Cold or warm wash', 'No fabric softeners needed']
  },
  {
    id: 'hsw-05',
    name: 'Tactical Athletic Compression Armour',
    tagline: 'Muscular Support • 6-Thread Flatlock Stitching • Breathable Camo',
    category: 'pt-gear',
    sport: 'Physical Training (PT) Wear',
    gender: 'Men',
    price: 1499,
    originalPrice: 2299,
    discount: '35% OFF',
    rating: 5.0,
    reviewsCount: 198,
    badge: 'Top Rated',
    inStock: true,
    stockQuantity: 35,
    soldCount: 0,
    lowStockThreshold: 5,
    featured: true,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-soldiers-running-in-tactical-formation-42202-large.mp4',
    colors: [
      { name: 'Digital Woodland Camo', hex: '#27272a', image: 'https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=800&auto=format&fit=crop' },
      { name: 'Stealth Black', hex: '#000000', image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop' }
    ],
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    image: 'https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'High-compression athletic base-layer engineered for intense track sessions, running, kabaddi, and conditioning workouts.',
    techSpecs: [
      { title: 'Compression Power', value: '20-25 mmHg athletic support grade' },
      { title: 'Abrasion Pads', value: 'Reinforced forearm and elbow friction resistance' },
      { title: 'Thermal Range', value: 'All-weather breathable stretch weave' }
    ],
    care: ['Machine wash cold', 'Line dry in shade']
  }
];

export const PRODUCTS = INITIAL_PRODUCTS;

export const CHAMPION_STATS = [
  { value: '10,000+', label: 'Happy Customers Outfitted', sub: 'Supplying Across India' },
  { value: 'All-Season', label: 'Tracksuits • PT Wear • Kits', sub: 'Quality Sportswear & Gear' },
  { value: 'Halwara, Ludhiana', label: 'Main Store & Dispatch Hub', sub: 'PIN 141106, Punjab' },
  { value: '9416939441', label: 'Official Phone & WhatsApp', sub: 'Instant Customer Support' }
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Vikram Sehgal',
    role: 'Aviation & Fitness Enthusiast, Halwara',
    comment: 'The flight jackets and warm-up tracksuits from Haryana Sports Wear have unmatched stitch tensile strength. Direct delivery from their Halwara store was prompt and customer support was exceptional.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
    rating: 5,
    verified: true
  },
  {
    id: 2,
    name: 'Harpreet Singh Dhillon',
    role: 'Marathon Runner & Fitness Member, Ludhiana',
    comment: 'We ordered 50 sets of the Olive Green PT Tracksuits for our morning fitness group. The zero-abrasion fabric handles daily 10km runs and training drills comfortably without fraying.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop',
    rating: 5,
    verified: true
  },
  {
    id: 3,
    name: 'Arun Nair',
    role: 'CrossFit & Conditioning Coach, Kochi',
    comment: 'The breathable moisture-wicking fabric on their athletic singlets and shorts is superior to typical commercial sportswear. Simple ordering, transparent pricing, and rapid WhatsApp dispatch.',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop',
    rating: 5,
    verified: true
  }
];

