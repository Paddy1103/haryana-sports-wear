import React, { useState, useMemo } from 'react';
import { 
  Filter, 
  Flame, 
  ShieldAlert, 
  Dumbbell, 
  Users, 
  Activity, 
  Layers, 
  Package, 
  ArrowUpDown, 
  RotateCcw,
  SlidersHorizontal,
  Shield,
  Plane,
  Anchor,
  Search,
  X
} from 'lucide-react';
import { CATEGORIES, SPORTS, PRODUCTS } from '../data/products';
import ProductCard from './ProductCard';
import { useCart } from '../context/CartContext';

const CATEGORY_ICONS = {
  Flame,
  ShieldAlert,
  Shield,
  Dumbbell,
  Users,
  Activity,
  Layers,
  Package,
  Plane,
  Anchor
};

export default function ProductCatalog({ initialCategory = 'all' }) {
  const { liveProducts, products, catalogSearch, setCatalogSearch } = useCart();
  const catalogProducts = liveProducts || (products || PRODUCTS).filter(p => !p.isPaused);

  const catalogMaxLimit = useMemo(() => {
    const highest = catalogProducts.reduce((max, p) => Math.max(max, Number(p.price) || 0), 4000);
    return Math.ceil(highest / 500) * 500;
  }, [catalogProducts]);

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSport, setSelectedSport] = useState('All Branches');
  const [selectedGender, setSelectedGender] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(4000);
  const [hasCustomMaxPrice, setHasCustomMaxPrice] = useState(false);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  React.useEffect(() => {
    if (!hasCustomMaxPrice || maxPrice > catalogMaxLimit) {
      setMaxPrice(catalogMaxLimit);
    }
  }, [catalogMaxLimit, hasCustomMaxPrice, maxPrice]);

  // Sync if initialCategory prop changes
  React.useEffect(() => {
    if (initialCategory) setSelectedCategory(initialCategory);
  }, [initialCategory]);

  const filteredProducts = useMemo(() => {
    const q = (catalogSearch || '').trim().toLowerCase();
    return catalogProducts.filter(product => {
      if (q) {
        const haystack = [
          product.name,
          product.tagline,
          product.sport,
          product.category,
          product.description,
          ...(product.sizes || []),
          ...(product.colors || []).map(c => c.name)
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      // Category filter
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }
      // Sport/Branch filter
      if (selectedSport !== 'All Branches' && product.sport !== selectedSport) {
        return false;
      }
      // Gender filter
      if (selectedGender !== 'All' && product.gender !== selectedGender && product.gender !== 'Unisex') {
        return false;
      }
      // Price filter
      if (product.price > maxPrice) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [catalogProducts, catalogSearch, selectedCategory, selectedSport, selectedGender, maxPrice, sortBy]);

  const resetFilters = () => {
    setCatalogSearch('');
    setSelectedCategory('all');
    setSelectedSport('All Branches');
    setSelectedGender('All');
    setSortBy('featured');
    setHasCustomMaxPrice(false);
    setMaxPrice(catalogMaxLimit);
  };

  const isFiltered = Boolean(catalogSearch.trim()) || selectedCategory !== 'all' || selectedSport !== 'All Branches' || selectedGender !== 'All' || maxPrice < catalogMaxLimit;

  return (
    <section id="catalog-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 scroll-mt-32">
      
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-amber-700 text-xs font-extrabold uppercase tracking-widest mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <span>Curated Collection</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-display font-extrabold text-slate-950 uppercase tracking-tight">
            PRODUCTS CATALOGUE
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl">
            Air Force flight bombers, Army tracksuits &amp; PT wear, Navy apparel, and performance sportswear.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            className="md:hidden flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-xs font-bold text-slate-800 shadow-sm"
          >
            <SlidersHorizontal className="w-4 h-4 text-amber-600" />
            <span>Filters</span>
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs shadow-sm">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-slate-500 hidden sm:inline">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-slate-900 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="rating">Top Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Clear Product Search Bar (Always Visible on Mobile & Desktop) */}
      <div className="mb-5">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-4 text-amber-600 pointer-events-none" />
          <input
            type="text"
            value={catalogSearch}
            onChange={(e) => setCatalogSearch(e.target.value)}
            placeholder="Search products by name, Air Force, Army, Navy, tracksuit, size..."
            className="w-full pl-11 sm:pl-12 pr-10 py-3 sm:py-3.5 bg-white border border-stone-200 hover:border-amber-400 focus:border-amber-500 rounded-2xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30 shadow-sm transition-all"
          />
          {catalogSearch && (
            <button
              type="button"
              onClick={() => setCatalogSearch('')}
              className="absolute right-3 p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-stone-100 transition-colors"
              aria-label="Clear product search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5 scrollbar-none">
        {CATEGORIES.map(cat => {
          const Icon = CATEGORY_ICONS[cat.icon] || Shield;
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-[#0b1324] text-amber-300 border border-[#0b1324] shadow-md'
                  : 'bg-white border border-stone-200 text-slate-700 hover:text-slate-950 hover:border-stone-300 shadow-sm'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-amber-600'}`} />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Secondary Filter Row (Branch, Gender, Price Range) */}
      <div className={`${showFiltersMobile ? 'block' : 'hidden'} md:block mb-6 p-4 rounded-2xl bg-white border border-stone-200 shadow-sm`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          
          {/* Branch Filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Service:</span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {SPORTS.map(sp => (
                <button
                  key={sp}
                  onClick={() => setSelectedSport(sp)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    selectedSport === sp
                      ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                      : 'bg-stone-100 text-slate-600 hover:text-slate-950 hover:bg-stone-200/70'
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>
          </div>

          {/* Gender & Price Controls */}
          <div className="flex items-center gap-4 flex-wrap w-full lg:w-auto justify-between lg:justify-end">
            <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-lg border border-stone-200 text-xs">
              {['All', 'Men', 'Women'].map(g => (
                <button
                  key={g}
                  onClick={() => setSelectedGender(g)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    selectedGender === g ? 'bg-[#0b1324] text-white font-bold shadow-sm' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            {/* Price Slider */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Max:</span>
              <input
                type="range"
                min="800"
                max={catalogMaxLimit}
                step="100"
                value={maxPrice}
                onChange={(e) => {
                  setHasCustomMaxPrice(true);
                  setMaxPrice(Number(e.target.value));
                }}
                className="w-24 accent-amber-600 cursor-pointer"
              />
              <span className="font-bold text-slate-900">₹{maxPrice}</span>
            </div>

            {/* Reset Button */}
            {isFiltered && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-bold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

          </div>

        </div>
      </div>

      {/* Counter Bar */}
      <div className="flex items-center justify-between mb-6 text-xs text-slate-600">
        <div>
          Showing <span className="font-bold text-slate-950">{filteredProducts.length}</span> of{' '}
          <span className="font-bold text-slate-950">{catalogProducts.length}</span> items
          {selectedCategory !== 'all' && (
            <span className="text-amber-700 font-semibold ml-1">in {CATEGORIES.find(c => c.id === selectedCategory)?.name}</span>
          )}
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="py-16 text-center bg-white border border-dashed border-stone-300 rounded-2xl p-8 max-w-lg mx-auto shadow-sm">
          <Package className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-900 uppercase font-display">No Matching Products Found</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Try clearing your search or adjusting the category and price filters.
          </p>
          <button
            onClick={resetFilters}
            className="px-5 py-2.5 bg-[#0b1324] hover:bg-amber-500 text-white hover:text-slate-950 rounded-xl text-xs font-bold transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      )}

    </section>
  );
}
