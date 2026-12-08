export const CATEGORIES = [
  { id: 'all', name: 'All Products', icon: 'ShieldAlert' },
  { id: 'airforce', name: 'Air Force Apparel', icon: 'Flame' },
  { id: 'army', name: 'Army Uniforms & PT', icon: 'Shield' },
  { id: 'navy', name: 'Navy Apparel', icon: 'Activity' },
  { id: 'tracksuits', name: 'Tracksuits & Warmups', icon: 'Layers' },
  { id: 'pt-gear', name: 'Physical Training (PT) Wear', icon: 'Dumbbell' }
];

export const SPORTS = [
  'All Branches',
  'Indian Air Force (IAF)',
  'Indian Army',
  'Indian Navy',
  'Physical Training & Conditioning'
];

// 5 Core Test Products seeded with Photos, Video, Sizes, Colors, Prices & Off %
export const INITIAL_PRODUCTS = [
  {
    id: 'hsw-01',
    name: 'Tactical Flight Bomber Jacket',
    tagline: 'Waterproof Thermal Ballistic Nylon • Quilted Lining • Velcro Patch Panels',
    category: 'airforce',
    sport: 'Indian Air Force (IAF)',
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
      { name: 'Air Force Navy', hex: '#1e3a8a', image: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop' },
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
    description: 'High performance thermal flight bomber jacket supplied by Haryana Sports Wear, Halwara. 400D thermal ballistic nylon with chest and arm velcro panels for badges and emblems.',
    techSpecs: [
      { title: 'Shell', value: '400D Water-Repellent Ballistic Nylon' },
      { title: 'Lining', value: 'Diamond quilted thermo-insulated fleece' },
      { title: 'Velcro Zones', value: 'Chest & bicep patch panels for name and badges' },
      { title: 'Zippers', value: 'Heavy duty all-brass utility zippers' }
    ],
    care: ['Gentle cycle machine wash', 'Do not iron on velcro or insignia', 'Drip dry in shade']
  },
  {
    id: 'hsw-02',
    name: 'Olive Green Parade & Training Tracksuit',
    tagline: 'Heavy Poly-Cotton • Contrast Distinct Trim • Anti-Shrink Fit',
    category: 'army',
    sport: 'Indian Army',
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
    name: 'Air Force Moisture-Wick PT Training Kit',
    tagline: 'Sky Blue Dry-Tech • Sweat Defense • Breathable Athletic Fit',
    category: 'airforce',
    sport: 'Indian Air Force (IAF)',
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
    name: 'Navy Athletic Singlet & PT Shorts Set',
    tagline: 'Salt-Resistant Hydro-Knit • Fast Drying • Golden Anchor Insignia',
    category: 'navy',
    sport: 'Indian Navy',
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
      { name: 'Fleet White & Navy', hex: '#ffffff', image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop' },
      { name: 'Oceanic Navy', hex: '#0f172a', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=800&auto=format&fit=crop' }
    ],
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Built for sports enthusiasts and naval personnel. Anti-humidity finish prevents stiffness caused by damp conditions and intense workouts.',
    techSpecs: [
      { title: 'Treatment', value: 'Hydro-Shield Anti-Moisture Finish' },
      { title: 'Emblem', value: 'Reflective Golden Anchor print on left chest' },
      { title: 'Seams', value: 'Friction-free seamless armpit routing' }
    ],
    care: ['Cold or warm wash', 'No fabric softeners needed']
  },
  {
    id: 'hsw-05',
    name: 'Tactical Athletic Compression Armour',
    tagline: 'Muscular Support • 6-Thread Flatlock Stitching • Breathable Camo',
    category: 'pt-gear',
    sport: 'Physical Training & Conditioning',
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
      { name: 'Stealth Black Commando', hex: '#000000', image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=800&auto=format&fit=crop' }
    ],
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    image: 'https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=800&auto=format&fit=crop',
    images: [
      'https://images.unsplash.com/photo-1548690312-e3b507d8c110?q=80&w=800&auto=format&fit=crop'
    ],
    description: 'Tactical base-layer engineered for Indian Special Forces (IAF Garud, Army Para SF, Navy MARCOS). Provides upper-torso muscular alignment during heavy load marches and obstacle assault drills.',
    techSpecs: [
      { title: 'Compression Power', value: '20-25 mmHg medical tactical grade' },
      { title: 'Abrasion Pads', value: 'Reinforced forearm and elbow friction resistance' },
      { title: 'Thermal Range', value: '-5°C cold mountain to +45°C plains' }
    ],
    care: ['Machine wash cold', 'Line dry in shade']
  }
];

export const PRODUCTS = INITIAL_PRODUCTS;

export const CHAMPION_STATS = [
  { value: '10,000+', label: 'Happy Customers Outfitted', sub: 'Supplying Across India' },
  { value: 'Tri-Services', label: 'Air Force • Army • Navy', sub: 'Quality Uniforms & Sportswear' },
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

