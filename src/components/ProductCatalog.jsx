import React, { useState, useMemo, useRef, useEffect } from 'react';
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
  Tag,
  LayoutGrid,
  Search,
  X,
  ChevronRight,
  Sparkles,
  ArrowDown
} from 'lucide-react';
import { PRODUCTS } from '../data/products';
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
  Tag
};

export default function ProductCatalog({ initialCategory = 'all' }) {
  const {
    liveProducts,
    products,
    catalogSearch,
    setCatalogSearch,
    setQuickViewProduct,
    allCategories,
    categoryTypes,
    getProductCategoryId,
    getProductCategoryLabel
  } = useCart();
  const catalogProducts = liveProducts || (products || PRODUCTS).filter(p => !p.isPaused);

  const catalogMaxLimit = useMemo(() => {
    const highest = catalogProducts.reduce((max, p) => Math.max(max, Number(p.price) || 0), 4000);
    return Math.ceil(highest / 500) * 500;
  }, [catalogProducts]);

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedGender, setSelectedGender] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [maxPrice, setMaxPrice] = useState(4000);
  const [hasCustomMaxPrice, setHasCustomMaxPrice] = useState(false);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
  const [showAllCategoriesPanel, setShowAllCategoriesPanel] = useState(false);
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState(false);
  const catalogSearchRef = useRef(null);
  const gridRef = useRef(null);

  const popularSearches = useMemo(() => {
    const catNames = (categoryTypes || []).slice(0, 4).map(c => c.name.split('&')[0].trim());
    return Array.from(new Set([...catNames, 'Tracksuit', 'Jacket', 'PT'].filter(Boolean))).slice(0, 6);
  }, [categoryTypes]);

  const categoryCounts = useMemo(() => {
    const counts = { all: catalogProducts.length };
    for (const p of catalogProducts) {
      const resolvedId = getProductCategoryId ? getProductCategoryId(p) : p.category;
      if (resolvedId) counts[resolvedId] = (counts[resolvedId] || 0) + 1;
    }
    return counts;
  }, [catalogProducts, getProductCategoryId]);

  useEffect(() => {
    function handleOutside(e) {
      if (catalogSearchRef.current && !catalogSearchRef.current.contains(e.target)) {
        setIsSearchDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const matchingCategories = useMemo(() => {
    const q = (catalogSearch || '').trim().toLowerCase();
    if (!q) return [];
    return (categoryTypes || []).filter(cat => cat.name.toLowerCase().includes(q));
  }, [categoryTypes, catalogSearch]);

  const searchMatchesAllCategories = useMemo(() => {
    const q = (catalogSearch || '').trim().toLowerCase();
    if (!q) return [];
    return catalogProducts.filter(product => {
      const catLabel = getProductCategoryLabel ? getProductCategoryLabel(product) : product.category;
      const haystack = [
        product.name,
        product.tagline,
        catLabel,
        product.category,
        product.description,
        ...(product.sizes || []),
        ...(product.colors || []).map(c => c.name)
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [catalogProducts, catalogSearch, getProductCategoryLabel]);

  const renderHighlighted = (text, query) => {
    const str = String(text || '');
    const q = String(query || '').trim();
    if (!q) return str;
    const idx = str.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return str;
    return (
      <>
        {str.slice(0, idx)}
        <mark className="bg-amber-300/80 text-slate-950 rounded px-0.5 font-extrabold">
          {str.slice(idx, idx + q.length)}
        </mark>
        {str.slice(idx + q.length)}
      </>
    );
  };

  React.useEffect(() => {
    if (!hasCustomMaxPrice || maxPrice > catalogMaxLimit) {
      setMaxPrice(catalogMaxLimit);
    }
  }, [catalogMaxLimit, hasCustomMaxPrice, maxPrice]);

  // Sync if initialCategory prop changes
  React.useEffect(() => {
    if (initialCategory) setSelectedCategory(initialCategory);
  }, [initialCategory]);

  // Keep selectedCategory valid if an admin removes a category
  React.useEffect(() => {
    if (selectedCategory !== 'all' && !(categoryTypes || []).some(c => c.id === selectedCategory)) {
      setSelectedCategory('all');
    }
  }, [categoryTypes, selectedCategory]);

  const filteredProducts = useMemo(() => {
    const q = (catalogSearch || '').trim().toLowerCase();
    return catalogProducts.filter(product => {
      const catId = getProductCategoryId ? getProductCategoryId(product) : product.category;
      const catLabel = getProductCategoryLabel ? getProductCategoryLabel(product) : product.category;
      if (q) {
        const haystack = [
          product.name,
          product.tagline,
          catLabel,
          catId,
          product.description,
          ...(product.sizes || []),
          ...(product.colors || []).map(c => c.name)
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      // Category Type filter
      if (selectedCategory !== 'all' && catId !== selectedCategory) {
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
  }, [catalogProducts, catalogSearch, selectedCategory, selectedGender, maxPrice, sortBy, getProductCategoryId, getProductCategoryLabel]);

  const resetFilters = () => {
    setCatalogSearch('');
    setSelectedCategory('all');
    setSelectedGender('All');
    setSortBy('featured');
    setHasCustomMaxPrice(false);
    setMaxPrice(catalogMaxLimit);
  };

  const isFiltered = Boolean(catalogSearch.trim()) || selectedCategory !== 'all' || selectedGender !== 'All' || maxPrice < catalogMaxLimit;

  return (
    <section id="catalog-section" className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-2.5 sm:pt-4 pb-8 sm:pb-10 scroll-mt-24">
      
      {/* Compact Single-Row Section Header & Controls so Products appear immediately on landing */}
      <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-4">
        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-2 text-amber-700 text-[11px] font-extrabold uppercase tracking-widest mb-0.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <span>Curated Collection</span>
          </div>
          <h2 className="text-lg sm:text-3xl font-display font-extrabold text-slate-950 uppercase tracking-tight truncate">
            PRODUCTS CATALOGUE
          </h2>
          <p className="hidden sm:block text-xs text-slate-600 mt-0.5 max-w-xl truncate">
            Browse across {(categoryTypes || []).slice(0, 3).map(c => c.name).join(', ')}{(categoryTypes || []).length > 3 ? ' & more performance sportswear.' : '.'}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            className="md:hidden flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-stone-200 text-[11px] font-bold text-slate-800 shadow-sm"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-600" />
            <span>Filters</span>
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-white border border-stone-200 rounded-xl px-2.5 py-1.5 text-[11px] sm:text-xs shadow-sm">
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

      {/* Clear Product Search Bar with Live Suggestions Dropdown */}
      <div ref={catalogSearchRef} className="relative mb-2.5 sm:mb-4 z-20">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 absolute left-3.5 sm:left-4 text-amber-600 pointer-events-none" />
          <input
            type="text"
            value={catalogSearch}
            onFocus={() => setIsSearchDropdownOpen(true)}
            onChange={(e) => {
              setCatalogSearch(e.target.value);
              setIsSearchDropdownOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setIsSearchDropdownOpen(false);
                gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            placeholder="Search products by name, category type, tracksuit, size..."
            className="w-full pl-10 sm:pl-12 pr-16 py-2 sm:py-3 bg-white border-2 border-stone-200 hover:border-amber-400 focus:border-amber-500 rounded-xl sm:rounded-2xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30 shadow-sm transition-all"
          />
          {catalogSearch && (
            <div className="absolute right-3 flex items-center gap-1.5">
              <span className="hidden sm:inline-block text-[11px] font-bold px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 border border-amber-300">
                {searchMatchesAllCategories.length} found
              </span>
              <button
                type="button"
                onClick={() => {
                  setCatalogSearch('');
                  setIsSearchDropdownOpen(false);
                }}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-stone-100 transition-colors"
                aria-label="Clear product search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Live Search Suggestions & Instant Results Dropdown */}
        {isSearchDropdownOpen && (
          <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden z-30">
            {catalogSearch.trim() === '' ? (
              <div className="p-3.5 space-y-3">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    <span>Popular Searches</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {popularSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          setCatalogSearch(term);
                          setIsSearchDropdownOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-amber-400 text-slate-800 hover:text-slate-950 text-xs font-bold border border-stone-200 transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-stone-100">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 mb-1.5">
                    Quick Picks
                  </p>
                  <div className="divide-y divide-stone-100">
                    {catalogProducts.slice(0, 4).map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => {
                          setQuickViewProduct(prod);
                          setIsSearchDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-3 py-2 px-1.5 hover:bg-amber-50/70 rounded-xl text-left transition-colors"
                      >
                        <img src={prod.image} alt="" className="w-9 h-9 rounded-lg object-cover bg-stone-100 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{prod.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {(getProductCategoryLabel ? getProductCategoryLabel(prod) : prod.category)} • ₹{prod.price}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : searchMatchesAllCategories.length > 0 || matchingCategories.length > 0 ? (
              <div>
                {matchingCategories.length > 0 && (
                  <div className="px-3.5 py-2.5 bg-stone-50 border-b border-stone-200 space-y-1.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Matching Category Types ({matchingCategories.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {matchingCategories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat.id);
                            setCatalogSearch('');
                            setIsSearchDropdownOpen(false);
                            gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#0b1324] hover:bg-amber-500 text-amber-300 hover:text-slate-950 text-xs font-bold transition-colors flex items-center gap-1"
                        >
                          <span>{renderHighlighted(cat.name, catalogSearch)}</span>
                          <span className="text-[10px] opacity-80">({categoryCounts[cat.id] || 0})</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {searchMatchesAllCategories.length > 0 && (
                  <>
                    <div className="px-3.5 py-2.5 bg-amber-50 border-b border-amber-200/70 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-800">
                        Suggested Matches for &quot;<strong className="text-amber-800">{catalogSearch.trim()}</strong>&quot; ({searchMatchesAllCategories.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSearchDropdownOpen(false);
                          gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="text-[11px] font-extrabold text-amber-700 hover:text-amber-900 flex items-center gap-1 flex-shrink-0"
                      >
                        <span>See in Grid</span>
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="divide-y divide-stone-100 max-h-72 overflow-y-auto">
                      {searchMatchesAllCategories.slice(0, 6).map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            setQuickViewProduct(prod);
                            setIsSearchDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-amber-50/80 text-left transition-colors"
                        >
                          <img src={prod.image} alt={prod.name} className="w-10 h-10 rounded-lg object-cover bg-stone-100 flex-shrink-0 border border-stone-200" />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {renderHighlighted(prod.name, catalogSearch)}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {renderHighlighted(getProductCategoryLabel ? getProductCategoryLabel(prod) : prod.category, catalogSearch)} • <strong className="text-slate-900">₹{prod.price}</strong>
                            </p>
                          </div>
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-1 rounded-lg flex-shrink-0">
                            View
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="p-5 text-center space-y-2">
                <p className="text-xs font-bold text-slate-800">
                  No products found matching &quot;{catalogSearch.trim()}&quot;
                </p>
                <p className="text-[11px] text-slate-500">
                  Try searching Tracksuits, PT Wear, Jackets, or pick a category below.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCatalogSearch('');
                    setIsSearchDropdownOpen(false);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#0b1324] text-amber-300 text-xs font-bold"
                >
                  Clear Search &amp; Show All
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Shop By Category Header + See All Categories Toggle */}
      <div className="mb-2.5 sm:mb-4 space-y-2">
        <div className="hidden sm:flex items-center justify-between gap-2">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <LayoutGrid className="w-3.5 h-3.5 text-amber-600" />
            <span>Shop by Category ({(allCategories || []).length})</span>
          </p>
          <button
            type="button"
            onClick={() => setShowAllCategoriesPanel(prev => !prev)}
            className="px-3 py-1 rounded-lg bg-white hover:bg-amber-50 border border-stone-200 text-[11px] font-bold text-amber-700 transition-colors shadow-sm"
          >
            {showAllCategoriesPanel ? 'Hide Category Grid' : 'See All Categories'}
          </button>
        </div>

        {/* All Categories Expandable Overview Grid */}
        {showAllCategoriesPanel && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 p-3 bg-white border border-stone-200 rounded-2xl shadow-sm">
            {(allCategories || []).map(cat => {
              const Icon = CATEGORY_ICONS[cat.icon] || Tag;
              const isActive = selectedCategory === cat.id;
              const count = categoryCounts[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setShowAllCategoriesPanel(false);
                    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition-all text-left ${
                    isActive
                      ? 'bg-[#0b1324] text-amber-300 border-[#0b1324] shadow'
                      : 'bg-stone-50 hover:bg-amber-50 text-slate-800 border-stone-200'
                  }`}
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-amber-400' : 'text-amber-600'}`} />
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md flex-shrink-0 ${
                    isActive ? 'bg-amber-400 text-slate-950' : 'bg-white text-slate-600 border border-stone-200'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Horizontal Category Pills Bar + Mobile Compact "Categories" Grid Button */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setShowAllCategoriesPanel(prev => !prev)}
            className="sm:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-[11px] font-extrabold text-amber-800 whitespace-nowrap flex-shrink-0 shadow-sm"
            title="See all categories"
          >
            <LayoutGrid className="w-3 h-3" />
            <span>{showAllCategoriesPanel ? 'Hide' : 'Categories'}</span>
          </button>
          {(allCategories || []).map(cat => {
            const Icon = CATEGORY_ICONS[cat.icon] || Tag;
            const isActive = selectedCategory === cat.id;
            const count = categoryCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all flex-shrink-0 ${
                  isActive
                    ? 'bg-[#0b1324] text-amber-300 border border-[#0b1324] shadow-md'
                    : 'bg-white border border-stone-200 text-slate-700 hover:text-slate-950 hover:border-stone-300 shadow-sm'
                }`}
              >
                <Icon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isActive ? 'text-amber-400' : 'text-amber-600'}`} />
                <span>{cat.name}</span>
                <span className={`text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded-md ${
                  isActive ? 'bg-amber-400/20 text-amber-200' : 'bg-stone-100 text-slate-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Secondary Filter Row (Gender & Price Range — no Branch filter) */}
      <div className={`${showFiltersMobile ? 'block' : 'hidden'} md:block mb-3 sm:mb-5 p-3 sm:p-3.5 rounded-2xl bg-white border border-stone-200 shadow-sm`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-slate-600 font-semibold hidden sm:block">
            Selected Category:{' '}
            <strong className="text-slate-950">
              {(allCategories || []).find(c => c.id === selectedCategory)?.name || 'All Products'}
            </strong>
          </div>

          {/* Gender & Price Controls */}
          <div className="flex items-center gap-4 flex-wrap w-full md:w-auto justify-between md:justify-end">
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

      {/* Active Search Result Banner */}
      {catalogSearch.trim() !== '' && (
        <div className="mb-4 p-3 rounded-2xl bg-amber-50 border border-amber-300/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-800">
            <Search className="w-4 h-4 text-amber-700 flex-shrink-0" />
            <span>
              Search results for <strong>&quot;{catalogSearch.trim()}&quot;</strong>:{' '}
              <strong className="text-emerald-700">{filteredProducts.length} item(s)</strong> shown below
            </span>
          </div>
          <div className="flex items-center gap-2">
            {selectedCategory !== 'all' && searchMatchesAllCategories.length > filteredProducts.length && (
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-[11px]"
              >
                Search All Categories ({searchMatchesAllCategories.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => setCatalogSearch('')}
              className="px-2.5 py-1 rounded-lg bg-white border border-stone-300 text-slate-700 hover:text-slate-950 font-bold text-[11px]"
            >
              Clear Search
            </button>
          </div>
        </div>
      )}

      {/* Counter Bar */}
      <div ref={gridRef} className="flex items-center justify-between mb-2.5 sm:mb-4 text-[11px] sm:text-xs text-slate-600 scroll-mt-24">
        <div>
          Showing <span className="font-bold text-slate-950">{filteredProducts.length}</span> of{' '}
          <span className="font-bold text-slate-950">{catalogProducts.length}</span> items
          {selectedCategory !== 'all' && (
            <span className="text-amber-700 font-semibold ml-1">in {(allCategories || []).find(c => c.id === selectedCategory)?.name}</span>
          )}
        </div>
      </div>

      {/* Product Grid (2-column compact on mobile so 4 items show together cleanly) */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-5 lg:gap-6">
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
