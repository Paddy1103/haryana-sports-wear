import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Shield, 
  ShoppingBag, 
  Heart, 
  Search, 
  Menu, 
  X, 
  MapPin, 
  Sparkles, 
  ChevronRight, 
  Mail, 
  User, 
  LogIn, 
  LogOut, 
  MessageSquare, 
  ShieldCheck, 
  Phone,
  Home,
  Layers,
  ArrowRight,
  Truck,
  Edit3,
  Check
} from 'lucide-react';
import { useCart, OFFICIAL_PHONE, OFFICIAL_EMAIL } from '../context/CartContext';
import { acquireBodyScrollLock } from '../utils/scrollLock';

export default function Navbar({ onNavigate, activeSection }) {
  const { 
    totalItemsCount, 
    cartSubtotal, 
    setIsCartOpen, 
    wishlist, 
    setQuickViewProduct, 
    setIsOrderTrackingOpen,
    liveProducts,
    products, 
    user, 
    updateUserName,
    logout, 
    openAuthModal,
    isAdmin, 
    setIsAdminModalOpen,
    setCatalogSearch,
    allCategories,
    categoryTypes,
    getProductCategoryLabel
  } = useCart();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isEditingNavName, setIsEditingNavName] = useState(false);
  const [navNameInput, setNavNameInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const userMenuRef = useRef(null);
  const mobileSearchInputRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsSearchOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Lock background page scroll while mobile menu drawer is open
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const release = acquireBodyScrollLock();
    const handleEsc = (e) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      release();
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isMobileMenuOpen]);

  // Auto focus mobile search input when opened
  useEffect(() => {
    if (isMobileSearchOpen && mobileSearchInputRef.current) {
      setTimeout(() => mobileSearchInputRef.current?.focus(), 100);
    }
  }, [isMobileSearchOpen]);

  const rawUserName = String(user?.name || '').trim();
  const hasRealUserName = Boolean(rawUserName && rawUserName !== 'Customer' && rawUserName !== 'Store Admin');
  const displayUserName = hasRealUserName
    ? rawUserName
    : user?.phone
    ? `+91 ${user.phone}`
    : 'My Account';
  const shortNavName = hasRealUserName
    ? rawUserName.split(/\s+/)[0]
    : user?.phone
    ? `..${user.phone.slice(-4)}`
    : 'Account';

  const handleSaveNavName = (e) => {
    e.preventDefault();
    const cleaned = navNameInput.trim();
    if (!cleaned) return;
    updateUserName?.(cleaned);
    setIsEditingNavName(false);
  };

  const catalogProducts = liveProducts || (products || []).filter(p => !p.isPaused);
  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchingCategories = trimmedQuery === '' ? [] : (categoryTypes || []).filter(c =>
    c.name.toLowerCase().includes(trimmedQuery)
  );
  const allSearchMatches = trimmedQuery === '' ? [] : catalogProducts.filter(p => {
    const catLabel = getProductCategoryLabel ? getProductCategoryLabel(p) : p.category;
    const haystack = [
      p.name,
      p.tagline,
      p.category,
      catLabel,
      p.description,
      ...(p.sizes || []),
      ...(p.colors || []).map(c => c.name)
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(trimmedQuery);
  });
  const searchResults = allSearchMatches.slice(0, 5);
  const NAVBAR_POPULAR_SEARCHES = useMemo(() => {
    const catTerms = (categoryTypes || []).slice(0, 4).map(c => c.name.split('&')[0].trim());
    return Array.from(new Set([...catTerms, 'Tracksuit', 'Jacket', 'PT'].filter(Boolean))).slice(0, 5);
  }, [categoryTypes]);

  const handleSelectSearchResult = (product) => {
    setQuickViewProduct(product);
    setSearchQuery('');
    setIsSearchOpen(false);
    setIsMobileSearchOpen(false);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* 0. TOP INDIAN TRICOLOUR DEFENCE RIBBON */}
      <div className="grid grid-cols-3 h-1 w-full">
        <div className="bg-[#FF9933]" />
        <div className="bg-white" />
        <div className="bg-[#138808]" />
      </div>

      {/* 1. TOP ANNOUNCEMENT BAR (Single-line & Clean on Every Screen) */}
      <div className="bg-[#070d1a] bg-gradient-to-r from-[#FF9933]/20 via-[#0b1324] to-[#138808]/20 border-b border-white/10 text-white text-[11px] sm:text-xs font-semibold py-1.5 px-3 sm:px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between sm:justify-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2 font-bold truncate">
            <span className="inline-flex h-3 w-1.5 flex-col rounded-sm overflow-hidden flex-shrink-0">
              <span className="flex-1 bg-[#FF9933]" />
              <span className="flex-1 bg-white" />
              <span className="flex-1 bg-[#138808]" />
            </span>
            <Shield className="w-3.5 h-3.5 text-[#FF9933] flex-shrink-0" />
            <span className="truncate text-white">Premium Sportswear &amp; Athletic Apparel</span>
            <span className="hidden md:inline text-slate-500">•</span>
            <span className="hidden md:inline text-slate-300 font-normal">Halwara, Ludhiana (141106)</span>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <a 
              href={`https://wa.me/91${OFFICIAL_PHONE}?text=Hello%20Haryana%20Sports%20Wear,%20I%20have%20an%20inquiry`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-bold text-[11px] sm:text-xs underline decoration-emerald-500/50"
            >
              <Phone className="w-3 h-3 flex-shrink-0" />
              <span>+91 {OFFICIAL_PHONE}</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. MAIN STICKY NAVBAR */}
      <header className="sticky top-0 z-40 w-full max-w-full bg-[#0b1324] bg-gradient-to-r from-[#FF9933]/10 via-[#0b1324] to-[#138808]/10 shadow-lg shadow-slate-950/20">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-[72px] gap-1.5 sm:gap-4 min-w-0">
            
            {/* Logo Area */}
            <div 
              onClick={() => onNavigate('home')} 
              className="flex items-center gap-1.5 sm:gap-3 cursor-pointer group min-w-0 flex-1 sm:flex-initial sm:flex-shrink-0 select-none py-1"
            >
              <div className="relative w-8 h-8 sm:w-11 sm:h-11 rounded-full overflow-hidden border-2 border-amber-400/80 shadow-lg shadow-amber-500/20 flex-shrink-0 bg-slate-900">
                <img src="/logo.jpg" alt="Haryana Sports Wear Logo" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="font-display text-[13px] xs:text-sm sm:text-xl md:text-2xl font-bold tracking-tight text-white uppercase group-hover:text-brand-gold transition-colors truncate">
                    HARYANA <span className="text-amber-400">SPORTS WEAR</span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 -mt-0.5 min-w-0">
                  <span className="text-[8px] sm:text-[9px] tracking-wider text-emerald-400 font-extrabold uppercase truncate">
                    DEFENCE UNIFORMS
                  </span>
                </div>
              </div>
            </div>

            {/* Right Side Actions: Adaptive for Mobile, Tablet, and Desktop */}
            <div className="flex items-center gap-1 sm:gap-2.5 md:gap-3 flex-shrink-0">
              
              {/* Desktop / Tablet Live Search Input */}
              <div ref={searchRef} className="relative hidden sm:block w-44 md:w-60 lg:w-72 xl:w-80">
                <div className="relative flex items-center">
                  <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-3 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCatalogSearch(e.target.value);
                      setIsSearchOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setIsSearchOpen(false);
                        onNavigate('catalog');
                      }
                    }}
                    onFocus={() => setIsSearchOpen(true)}
                    placeholder="Search products..."
                    className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-brand-gold focus:ring-1 focus:ring-brand-gold transition-all"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => {
                        setSearchQuery('');
                        setCatalogSearch('');
                      }}
                      className="absolute right-2.5 text-slate-400 hover:text-white text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Search Dropdown Results */}
                {isSearchOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-brand-card border border-brand-border rounded-xl shadow-2xl overflow-hidden z-50">
                    {trimmedQuery === '' ? (
                      <div className="p-3 space-y-2">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Suggested Searches
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {NAVBAR_POPULAR_SEARCHES.map(term => (
                            <button
                              key={term}
                              type="button"
                              onClick={() => {
                                setSearchQuery(term);
                                setCatalogSearch(term);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-amber-500 text-slate-200 hover:text-slate-950 text-[11px] font-bold border border-brand-border transition-colors"
                            >
                              {term}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : searchResults.length > 0 || matchingCategories.length > 0 ? (
                      <>
                        {matchingCategories.length > 0 && (
                          <div className="p-2 border-b border-brand-border/60 bg-slate-900/70">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                              Categories ({matchingCategories.length})
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {matchingCategories.map(cat => (
                                <button
                                  key={cat.id}
                                  type="button"
                                  onClick={() => {
                                    setSearchQuery('');
                                    setCatalogSearch('');
                                    setIsSearchOpen(false);
                                    onNavigate(cat.id);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 text-[11px] font-bold border border-amber-500/40 transition-colors"
                                >
                                  {cat.name} →
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="p-2 border-b border-brand-border text-[11px] font-semibold text-amber-300 uppercase tracking-wider flex items-center justify-between">
                          <span>Matches ({allSearchMatches.length})</span>
                          <button
                            type="button"
                            onClick={() => {
                              setIsSearchOpen(false);
                              onNavigate('catalog');
                            }}
                            className="text-[10px] underline text-slate-300 hover:text-white normal-case"
                          >
                            View all in Catalogue
                          </button>
                        </div>
                        <div className="divide-y divide-brand-border/40">
                          {searchResults.map(prod => (
                            <div
                              key={prod.id}
                              onClick={() => handleSelectSearchResult(prod)}
                              className="flex items-center gap-3 p-2.5 hover:bg-slate-800/60 cursor-pointer transition-colors"
                            >
                              <img 
                                src={prod.image} 
                                alt={prod.name} 
                                className="w-10 h-10 object-cover rounded-lg flex-shrink-0 bg-slate-900"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-white truncate">{prod.name}</p>
                                <p className="text-[11px] text-slate-400 truncate">
                                  {getProductCategoryLabel ? getProductCategoryLabel(prod) : prod.category} •{' '}
                                  <span className="text-brand-gold font-bold">₹{prod.price}</span>{' '}
                                  {prod.originalPrice && (
                                    <span className="text-slate-500 line-through text-[10px]">₹{prod.originalPrice}</span>
                                  )}
                                </p>
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-500" />
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="p-4 text-center space-y-2">
                        <p className="text-xs text-slate-300 font-semibold">
                          No products matched &quot;{searchQuery.trim()}&quot;
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setCatalogSearch('');
                          }}
                          className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 text-[11px] font-bold"
                        >
                          Clear Search
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Quick Search Button (Screen < 640px) */}
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsMobileSearchOpen(!isMobileSearchOpen);
                }}
                className={`sm:hidden p-1.5 rounded-xl border transition-colors ${
                  isMobileSearchOpen 
                    ? 'bg-amber-500 text-slate-950 border-amber-400' 
                    : 'bg-brand-surface border-brand-border text-slate-300 hover:text-white'
                }`}
                aria-label="Search Products"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* WhatsApp Official Helpline (Tablet & Desktop) */}
              <a
                href={`https://wa.me/91${OFFICIAL_PHONE}?text=Hello%20Haryana%20Sports%20Wear,%20I%20have%20an%20inquiry`}
                target="_blank"
                rel="noreferrer"
                className="hidden md:flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-emerald-300 hover:text-white bg-emerald-950/60 hover:bg-emerald-900/80 rounded-xl border border-emerald-500/40 transition-all shadow-sm"
                title="Chat with Haryana Sports Wear on WhatsApp"
              >
                <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden xl:inline">WhatsApp</span>
              </a>

              {/* User Login / Single Red Admin Button */}
              <div ref={userMenuRef}>
                {isAdmin ? (
                  <button
                    onClick={() => setIsAdminModalOpen(true)}
                    className="flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-extrabold text-white bg-red-600 hover:bg-red-500 rounded-xl border border-red-400/70 transition-all shadow-lg shadow-red-600/30"
                    title="You are logged in as Admin — Tap to open Admin Portal"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white flex-shrink-0" />
                    <span className="sm:hidden">Admin</span>
                    <span className="hidden sm:inline">Logged in as Admin</span>
                  </button>
                ) : user?.isLoggedIn ? (
                  <div className="relative">
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(!isUserMenuOpen);
                        setIsEditingNavName(false);
                      }}
                      className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 rounded-xl border border-amber-500/40 transition-all max-w-[110px] sm:max-w-[170px]"
                      title={displayUserName}
                    >
                      <User className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                      <span className="sm:hidden truncate">{shortNavName}</span>
                      <span className="hidden sm:inline truncate">{displayUserName}</span>
                    </button>
                    {isUserMenuOpen && (
                      <div className="absolute right-0 top-full mt-1 w-56 bg-[#0f172a] border border-brand-border rounded-xl shadow-2xl overflow-hidden z-50">
                        <div className="p-2.5 border-b border-brand-border/60 text-xs space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold text-white truncate">
                              {hasRealUserName ? rawUserName : 'Customer Account'}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setNavNameInput(hasRealUserName ? rawUserName : '');
                                setIsEditingNavName(!isEditingNavName);
                              }}
                              className="text-[10px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-0.5 flex-shrink-0"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>{hasRealUserName ? 'Edit' : 'Add Name'}</span>
                            </button>
                          </div>
                          <p className="text-[11px] text-amber-400 font-mono">+91 {user.phone}</p>
                          {isEditingNavName && (
                            <form onSubmit={handleSaveNavName} className="flex items-center gap-1 pt-1">
                              <input
                                type="text"
                                value={navNameInput}
                                onChange={(e) => setNavNameInput(e.target.value)}
                                placeholder="Your full name"
                                className="flex-1 min-w-0 px-2 py-1 bg-slate-900 border border-amber-500/50 rounded-lg text-xs text-white focus:outline-none"
                                autoFocus
                              />
                              <button
                                type="submit"
                                className="p-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold flex-shrink-0"
                                title="Save Name"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </form>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setIsOrderTrackingOpen(true);
                          }}
                          className="w-full text-left px-3 py-2.5 text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                        >
                          <Truck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>My Orders / Track</span>
                        </button>
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            logout();
                          }}
                          className="w-full text-left px-3 py-2.5 text-xs text-red-400 hover:bg-slate-800 flex items-center gap-2"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Logout</span>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => openAuthModal('customer')}
                    className="flex items-center gap-1 px-2 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-all shadow-md"
                    title="Login using Mobile OTP"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Login</span>
                  </button>
                )}
              </div>

              {/* Track / My Orders Icon Button */}
              <button
                onClick={() => setIsOrderTrackingOpen(true)}
                className="hidden md:flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-brand-surface border border-brand-border hover:border-amber-500/40 text-xs font-bold text-slate-300 hover:text-white transition-colors flex-shrink-0"
                title="Track Your Orders & Payment Status"
              >
                <Truck className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden xl:inline">Orders</span>
              </button>

              {/* Wishlist Icon Button */}
              <button
                onClick={() => onNavigate('wishlist')}
                className="relative p-1.5 sm:p-2.5 rounded-xl bg-brand-surface border border-brand-border hover:border-slate-600 text-slate-300 hover:text-white transition-colors flex-shrink-0"
                aria-label="Wishlist"
              >
                <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${wishlist.length > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-red-500 text-[10px] sm:text-[11px] font-bold text-white flex items-center justify-center shadow-lg">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Cart Button: Compact icon on mobile, full tag on tablet & desktop */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-yellow-600 hover:to-amber-600 text-white font-semibold text-xs shadow-lg shadow-amber-500/20 transition-colors active:scale-95 flex-shrink-0"
                aria-label="Shopping Bag"
              >
                <div className="relative">
                  <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                  {totalItemsCount > 0 && (
                    <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-white text-slate-950 text-[10px] font-extrabold flex items-center justify-center shadow">
                      {totalItemsCount}
                    </span>
                  )}
                </div>
                <div className="hidden sm:flex flex-col text-left leading-tight">
                  <span className="text-[10px] text-amber-100 uppercase tracking-wider font-normal">Kit Bag</span>
                  <span className="font-bold text-xs">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                </div>
              </button>

              {/* Mobile Menu Toggle (Hamburger / Close) */}
              <button
                onClick={() => {
                  setIsMobileSearchOpen(false);
                  setIsMobileMenuOpen(!isMobileMenuOpen);
                }}
                className={`lg:hidden p-1.5 sm:p-2 rounded-xl border transition-colors flex-shrink-0 ${
                  isMobileMenuOpen 
                    ? 'bg-amber-500 text-slate-950 border-amber-400' 
                    : 'bg-brand-surface border-brand-border text-slate-300 hover:text-white'
                }`}
                aria-label="Toggle Navigation Menu"
              >
                {isMobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>

            </div>

          </div>
        </div>

        {/* Desktop Secondary Navigation Strip (Clean single-line links, zero logo overlap) */}
        <div className="hidden lg:block border-t border-slate-800/80 bg-[#0f172a]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between gap-4">
            {/* Dynamic Desktop Category Links */}
            <nav className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
              {(allCategories || []).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => onNavigate(cat.id === 'all' ? 'catalog' : cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs xl:text-sm font-semibold whitespace-nowrap transition-colors flex-shrink-0 ${
                    cat.id === 'all' && activeSection === 'catalog'
                      ? 'text-brand-gold bg-brand-dark border border-amber-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </nav>

            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] font-bold text-amber-300 whitespace-nowrap flex-shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Our Word — Quality Is Our Motto</span>
            </div>
          </div>
        </div>

        {/* 3. MOBILE INSTANT SEARCH OVERLAY (Anchored below sticky header so layout never jumps) */}
        {isMobileSearchOpen && (
          <div className="sm:hidden absolute left-0 right-0 top-full z-40 bg-brand-surface border-b border-brand-border px-3 py-2.5 shadow-2xl">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400 pointer-events-none" />
              <input
                ref={mobileSearchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCatalogSearch(e.target.value);
                }}
                placeholder="Search tracksuits, PT wear, jackets..."
                className="w-full pl-9 pr-9 py-2 bg-brand-dark border border-amber-500/50 rounded-xl text-base sm:text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              {searchQuery ? (
                <button 
                  onClick={() => {
                    setSearchQuery('');
                    setCatalogSearch('');
                  }}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white text-xs"
                >
                  ✕
                </button>
              ) : (
                <button 
                  onClick={() => setIsMobileSearchOpen(false)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Mobile Search Suggestions & Results */}
            {trimmedQuery === '' ? (
              <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold uppercase text-slate-400 mr-1">Try:</span>
                {NAVBAR_POPULAR_SEARCHES.map(term => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setSearchQuery(term);
                      setCatalogSearch(term);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-brand-dark border border-brand-border text-[11px] font-bold text-amber-300"
                  >
                    {term}
                  </button>
                ))}
              </div>
            ) : searchResults.length > 0 || matchingCategories.length > 0 ? (
              <div className="mt-2 bg-brand-card border border-brand-border rounded-xl shadow-2xl overflow-hidden divide-y divide-brand-border/40">
                {matchingCategories.length > 0 && (
                  <div className="p-2 bg-slate-900/70 flex flex-wrap gap-1.5">
                    {matchingCategories.map(cat => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setCatalogSearch('');
                          setIsMobileSearchOpen(false);
                          onNavigate(cat.id);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-[11px] font-bold border border-amber-500/40"
                      >
                        {cat.name} →
                      </button>
                    ))}
                  </div>
                )}
                <div className="p-2 flex items-center justify-between text-[10px] font-semibold text-amber-300 uppercase tracking-wider">
                  <span>Matching Products ({allSearchMatches.length})</span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileSearchOpen(false);
                      onNavigate('catalog');
                    }}
                    className="underline text-white normal-case font-bold"
                  >
                    Show All in Grid ↓
                  </button>
                </div>
                {searchResults.map(prod => (
                  <div
                    key={prod.id}
                    onClick={() => handleSelectSearchResult(prod)}
                    className="flex items-center gap-2.5 p-2 hover:bg-slate-800/60 cursor-pointer"
                  >
                    <img 
                      src={prod.image} 
                      alt={prod.name} 
                      className="w-9 h-9 object-cover rounded-lg flex-shrink-0 bg-slate-900"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{prod.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {getProductCategoryLabel ? getProductCategoryLabel(prod) : prod.category} •{' '}
                        <span className="text-brand-gold font-bold">₹{prod.price}</span>
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-2 p-3 bg-brand-card border border-brand-border rounded-xl text-center text-xs text-slate-300">
                No products matched &quot;{searchQuery.trim()}&quot;.{' '}
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCatalogSearch('');
                  }}
                  className="text-amber-400 font-bold underline ml-1"
                >
                  Clear
                </button>
              </div>
            )}
          </div>
        )}

        {/* 4. MOBILE NAVIGATION DRAWER (Fixed Overlay Sheet — never pushes navbar or page) */}
        {isMobileMenuOpen && (
          <div
            className="lg:hidden fixed inset-0 z-50 bg-slate-950/85 flex flex-col justify-start touch-pinch-zoom overscroll-none animate-modal-fade"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div
              className="bg-brand-surface border-b border-brand-border w-full max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl animate-drawer-down"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex-shrink-0 px-4 py-3 bg-brand-dark border-b border-brand-border flex items-center justify-between">
                <span className="font-display font-bold text-sm uppercase tracking-wider text-white">
                  Haryana Sports Wear Menu
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-3 py-1.5 min-h-[34px] flex items-center justify-center gap-1 rounded-full bg-slate-800 hover:bg-red-600 text-white border border-white/25 text-xs font-bold shadow"
                  aria-label="Close Menu"
                >
                  <X className="w-4 h-4" />
                  <span>Close</span>
                </button>
              </div>
              <div
                className="flex-1 min-h-0 px-4 py-4 space-y-3.5 overflow-y-auto overscroll-contain touch-pan-y-zoom"
                style={{ WebkitOverflowScrolling: 'touch' }}
              >
            
            {/* Store Location & Contact strip */}
            <div className="p-2.5 bg-brand-dark rounded-xl border border-brand-border text-xs text-slate-300 space-y-1">
              <p className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span>Our Word — Quality Is Our Motto</span>
              </p>
              <p className="flex items-center gap-1.5 text-amber-300 font-bold">
                <MapPin className="w-3.5 h-3.5 text-brand-orange flex-shrink-0" />
                <span className="truncate">Near Halwara Airforce Station, Ludhiana (141106)</span>
              </p>
              <p className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                <Mail className="w-3.5 h-3.5 text-brand-gold flex-shrink-0" />
                <span>hrsportswear23@gmail.com</span>
              </p>
            </div>

            {/* In-Drawer Search Box */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCatalogSearch(e.target.value);
                  }}
                  placeholder="Search tracksuits, PT wear, jackets..."
                  className="w-full pl-9 pr-8 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-brand-gold"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCatalogSearch('');
                    }}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-white text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>

              {trimmedQuery !== '' && (
                <div className="bg-brand-dark border border-brand-border rounded-xl overflow-hidden divide-y divide-brand-border/40">
                  {searchResults.length > 0 ? (
                    searchResults.map(prod => (
                      <div
                        key={prod.id}
                        onClick={() => handleSelectSearchResult(prod)}
                        className="flex items-center gap-2.5 p-2 hover:bg-slate-800/60 cursor-pointer"
                      >
                        <img src={prod.image} alt={prod.name} className="w-8 h-8 object-cover rounded-lg flex-shrink-0 bg-slate-900" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-white truncate">{prod.name}</p>
                          <p className="text-[11px] text-brand-gold font-bold">₹{prod.price}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-500" />
                      </div>
                    ))
                  ) : (
                    <p className="p-2.5 text-xs text-slate-400 text-center">
                      No items matched &quot;{searchQuery.trim()}&quot;
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Dynamic All Category Quick Cards (2-col grid) */}
            <div className="space-y-1.5 pt-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Shop By Category ({(allCategories || []).length})
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(allCategories || []).map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => { onNavigate(cat.id === 'all' ? 'catalog' : cat.id); setIsMobileMenuOpen(false); }}
                    className={`p-3 text-left rounded-xl font-semibold text-xs text-white border flex items-center justify-between gap-1 ${
                      cat.id === 'all'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-slate-800/60 hover:bg-slate-800 border-brand-border'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            {/* User Login & Admin Actions */}
            <div className="grid grid-cols-1 gap-2 pt-1">
              {user?.isLoggedIn ? (
                <div className={`p-3 rounded-xl border space-y-2 ${isAdmin ? 'bg-red-950/40 border-red-500/50' : 'bg-brand-dark border-brand-border'}`}>
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-white truncate">
                        {isAdmin ? 'You are logged in as Admin' : hasRealUserName ? rawUserName : 'Customer Account'}
                      </p>
                      <p className="text-[11px] text-amber-400 font-mono">+91 {user.phone}</p>
                    </div>
                    {!isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setNavNameInput(hasRealUserName ? rawUserName : '');
                          setIsEditingNavName(!isEditingNavName);
                        }}
                        className="text-[10px] font-bold px-2 py-1 rounded bg-slate-800 text-amber-300 border border-brand-border flex items-center gap-1 flex-shrink-0"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>{hasRealUserName ? 'Edit Name' : 'Add Name'}</span>
                      </button>
                    )}
                    {isAdmin && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded uppercase flex-shrink-0 bg-red-600 text-white">
                        Admin
                      </span>
                    )}
                  </div>
                  {!isAdmin && isEditingNavName && (
                    <form onSubmit={handleSaveNavName} className="flex items-center gap-1.5 pt-1">
                      <input
                        type="text"
                        value={navNameInput}
                        onChange={(e) => setNavNameInput(e.target.value)}
                        placeholder="Enter your full name"
                        className="flex-1 min-w-0 px-2.5 py-1.5 bg-slate-900 border border-amber-500/50 rounded-lg text-xs text-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs flex-shrink-0"
                      >
                        Save
                      </button>
                    </form>
                  )}
                  <div className="flex items-center gap-2 pt-2 border-t border-brand-border/60 flex-wrap">
                    <button
                      onClick={() => { setIsOrderTrackingOpen(true); setIsMobileMenuOpen(false); }}
                      className="flex-1 py-2 bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 rounded-lg font-bold text-xs flex items-center justify-center gap-1"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>My Orders</span>
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => { setIsAdminModalOpen(true); setIsMobileMenuOpen(false); }}
                        className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-white" />
                        <span>Admin Portal</span>
                      </button>
                    )}
                    <button
                      onClick={() => { logout(); setIsMobileMenuOpen(false); }}
                      className="flex-1 py-2 bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg font-bold text-xs flex items-center justify-center gap-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { openAuthModal('customer'); setIsMobileMenuOpen(false); }}
                    className="py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login</span>
                  </button>
                  <button
                    onClick={() => { setIsOrderTrackingOpen(true); setIsMobileMenuOpen(false); }}
                    className="py-2.5 bg-brand-dark hover:bg-slate-800 text-emerald-300 border border-emerald-500/30 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Truck className="w-4 h-4 text-emerald-400" />
                    <span>Track Orders</span>
                  </button>
                </div>
              )}

              {/* WhatsApp Direct Connect */}
              <a
                href={`https://wa.me/91${OFFICIAL_PHONE}?text=Hello%20Haryana%20Sports%20Wear,%20I%20have%20an%20inquiry`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 text-center shadow-md transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Official WhatsApp: +91 {OFFICIAL_PHONE}</span>
              </a>
            </div>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Tricolour Hairline */}
        <div className="grid grid-cols-3 h-[3px] w-full">
          <div className="bg-[#FF9933]" />
          <div className="bg-white/95" />
          <div className="bg-[#138808]" />
        </div>
      </header>

      {/* 5. MODERN MOBILE BOTTOM NAVIGATION BAR (Fixed on Mobile Screens for 1-Handed Navigation) */}
      <nav 
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0b1324] border-t border-white/10 shadow-2xl safe-bottom transform-gpu"
        aria-label="Mobile Bottom Navigation"
      >
        <div className="grid grid-cols-3 h-[2px] w-full">
          <div className="bg-[#FF9933]" />
          <div className="bg-white" />
          <div className="bg-[#138808]" />
        </div>
        <div className="max-w-md mx-auto grid grid-cols-5 items-center text-center px-2 py-1">
          
          {/* Home */}
          <button
            onClick={() => onNavigate('home')}
            className={`flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
              activeSection === 'home' ? 'text-brand-gold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Home className="w-4 h-4 mb-0.5" />
            <span className="text-[10px] font-semibold">Home</span>
          </button>

          {/* Products / Shop */}
          <button
            onClick={() => onNavigate('catalog')}
            className={`flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
              activeSection === 'catalog' ? 'text-brand-gold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4 mb-0.5" />
            <span className="text-[10px] font-semibold">Products</span>
          </button>

          {/* Orders */}
          <button
            onClick={() => setIsOrderTrackingOpen(true)}
            className="flex flex-col items-center justify-center py-1 rounded-xl text-slate-400 hover:text-slate-200 transition-colors"
          >
            <Truck className="w-4 h-4 mb-0.5 text-emerald-400" />
            <span className="text-[10px] font-semibold">Orders</span>
          </button>

          {/* Wishlist */}
          <button
            onClick={() => onNavigate('wishlist')}
            className={`relative flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
              wishlist.length > 0 ? 'text-red-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <Heart className={`w-4 h-4 mb-0.5 ${wishlist.length > 0 ? 'fill-red-500 text-red-500' : ''}`} />
              {wishlist.length > 0 && (
                <span className="absolute -top-1.5 -right-2.5 w-3.5 h-3.5 rounded-full bg-red-500 text-[9px] font-bold text-white flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </div>
            <span className="text-[10px] font-semibold">Wishlist</span>
          </button>

          {/* Cart Bag */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative flex flex-col items-center justify-center py-1 rounded-xl text-slate-400 hover:text-slate-200 transition-colors"
          >
            <div className="relative">
              <ShoppingBag className="w-4 h-4 mb-0.5" />
              {totalItemsCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 w-3.5 h-3.5 rounded-full bg-amber-400 text-[9px] font-bold text-slate-950 flex items-center justify-center">
                  {totalItemsCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-semibold">Cart</span>
          </button>

        </div>
      </nav>
    </>
  );
}
