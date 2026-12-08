import React, { useState, useRef, useEffect } from 'react';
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
  Truck
} from 'lucide-react';
import { useCart, OFFICIAL_PHONE, OFFICIAL_EMAIL } from '../context/CartContext';

export default function Navbar({ onNavigate, activeSection, onOpenJerseyCustomizer }) {
  const { 
    totalItemsCount, 
    cartSubtotal, 
    setIsCartOpen, 
    wishlist, 
    setQuickViewProduct, 
    setIsBulkModalOpen, 
    setIsOrderTrackingOpen,
    products, 
    user, 
    logout, 
    setIsAuthModalOpen, 
    isAdmin, 
    setIsAdminModalOpen 
  } = useCart();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const mobileSearchInputRef = useRef(null);

  // Close search dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto focus mobile search input when opened
  useEffect(() => {
    if (isMobileSearchOpen && mobileSearchInputRef.current) {
      setTimeout(() => mobileSearchInputRef.current?.focus(), 100);
    }
  }, [isMobileSearchOpen]);

  const catalogProducts = products || [];
  const searchResults = searchQuery.trim() === '' ? [] : catalogProducts.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.category && p.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (p.sport && p.sport.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
  ).slice(0, 5);

  const handleSelectSearchResult = (product) => {
    setQuickViewProduct(product);
    setSearchQuery('');
    setIsSearchOpen(false);
    setIsMobileSearchOpen(false);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* 1. TOP ANNOUNCEMENT BAR (Single-line & Clean on Every Screen) */}
      <div className="bg-gradient-to-r from-slate-950 via-amber-950 to-slate-950 border-b border-amber-500/30 text-white text-[11px] sm:text-xs font-semibold py-1.5 px-3 sm:px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between sm:justify-center gap-2 sm:gap-4">
          <div className="flex items-center gap-1.5 text-amber-300 font-bold truncate">
            <Shield className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
            <span className="truncate">Defence Uniforms & Sportswear</span>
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
      <header className="sticky top-0 z-40 w-full bg-brand-dark/95 backdrop-blur-md border-b border-brand-border/60 transition-all">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-[72px] gap-2 sm:gap-4">
            
            {/* Logo Area */}
            <div 
              onClick={() => onNavigate('home')} 
              className="flex items-center gap-2 sm:gap-3 cursor-pointer group flex-shrink-0 select-none py-1"
            >
              <div className="relative w-8 h-8 sm:w-11 sm:h-11 rounded-full overflow-hidden border-2 border-amber-400/80 shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform duration-300 flex-shrink-0 bg-slate-900">
                <img src="/logo.jpg" alt="Haryana Sports Wear Logo" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="font-display text-sm sm:text-xl md:text-2xl font-bold tracking-tight text-white uppercase group-hover:text-brand-gold transition-colors whitespace-nowrap">
                    HARYANA
                  </span>
                  <span className="font-display text-sm sm:text-xl md:text-2xl font-bold tracking-tight text-amber-400 uppercase whitespace-nowrap">
                    SPORTS WEAR
                  </span>
                </div>
                <div className="flex items-center gap-1.5 -mt-0.5">
                  <span className="text-[8px] sm:text-[9px] tracking-wider text-emerald-400 font-extrabold uppercase whitespace-nowrap">
                    DEFENCE UNIFORMS
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping flex-shrink-0 hidden sm:inline-block" />
                </div>
              </div>
            </div>

            {/* Right Side Actions: Adaptive for Mobile, Tablet, and Desktop */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 md:gap-3 flex-shrink-0">
              
              {/* Desktop / Tablet Live Search Input */}
              <div ref={searchRef} className="relative hidden sm:block w-44 md:w-60 lg:w-72 xl:w-80">
                <div className="relative flex items-center">
                  <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 absolute left-3 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsSearchOpen(true);
                    }}
                    onFocus={() => setIsSearchOpen(true)}
                    placeholder="Search IAF jacket, PT kit..."
                    className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-brand-gold focus:ring-1 focus:ring-brand-gold transition-all"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 text-slate-400 hover:text-white text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Search Dropdown Results */}
                {isSearchOpen && searchResults.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-brand-card border border-brand-border rounded-xl shadow-2xl overflow-hidden z-50 animate-fadeIn">
                    <div className="p-2 border-b border-brand-border text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Matching Products ({searchResults.length})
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
                            <p className="text-[11px] text-brand-gold font-bold">₹{prod.price} <span className="text-slate-500 line-through text-[10px]">₹{prod.originalPrice}</span></p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-500" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Mobile Quick Search Button (Screen < 640px) */}
              <button
                onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
                className={`sm:hidden p-2 rounded-xl border transition-colors ${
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

              {/* Admin Portal Shortcut */}
              {isAdmin && (
                <button
                  onClick={() => setIsAdminModalOpen(true)}
                  className="hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-black text-amber-300 hover:text-white bg-amber-500/20 hover:bg-amber-500/30 rounded-xl border border-amber-500/50 transition-all shadow-sm"
                  title="Open Admin Catalogue & Orders"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>Admin</span>
                </button>
              )}

              {/* User Login / Profile (Tablet & Desktop) */}
              <div className="hidden sm:block">
                {user?.isLoggedIn ? (
                  <div className="relative group">
                    <button
                      onClick={() => {
                        if (isAdmin) setIsAdminModalOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 rounded-xl border border-brand-border transition-all"
                    >
                      <User className="w-3.5 h-3.5 text-amber-400" />
                      <span className="hidden xl:inline max-w-[80px] truncate">{user.name}</span>
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded uppercase ${isAdmin ? 'bg-amber-500 text-slate-950' : 'bg-slate-700 text-slate-300'}`}>
                        {isAdmin ? 'Admin' : 'User'}
                      </span>
                    </button>
                    <div className="absolute right-0 top-full mt-1 w-44 bg-brand-surface border border-brand-border rounded-xl shadow-2xl overflow-hidden hidden group-hover:block z-50 animate-fadeIn">
                      <div className="p-2.5 border-b border-brand-border/60 text-xs">
                        <p className="font-bold text-white truncate">{user.name}</p>
                        <p className="text-[11px] text-amber-400 font-mono">+91 {user.phone}</p>
                      </div>
                      {isAdmin && (
                        <button
                          onClick={() => setIsAdminModalOpen(true)}
                          className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                          <span>Manage Catalogue</span>
                        </button>
                      )}
                      <button
                        onClick={() => setIsOrderTrackingOpen(true)}
                        className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                      >
                        <Truck className="w-3.5 h-3.5 text-emerald-400" />
                        <span>My Orders / Track</span>
                      </button>
                      <button
                        onClick={logout}
                        className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-slate-800 flex items-center gap-2"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsAuthModalOpen(true)}
                    className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-bold text-amber-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-xl border border-amber-500/30 transition-all shadow-sm"
                    title="Customer or Admin Login using Mobile Number"
                  >
                    <LogIn className="w-3.5 h-3.5 text-brand-gold" />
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
                className="relative p-2 sm:p-2.5 rounded-xl bg-brand-surface border border-brand-border hover:border-slate-600 text-slate-300 hover:text-white transition-colors flex-shrink-0"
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
                className="relative flex items-center gap-2 p-2 sm:px-3 sm:py-2 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-yellow-600 hover:to-amber-600 text-white font-semibold text-xs shadow-lg shadow-amber-500/20 transition-all transform hover:scale-[1.02] active:scale-95 flex-shrink-0"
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
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`lg:hidden p-2 rounded-xl border transition-colors flex-shrink-0 ${
                  isMobileMenuOpen 
                    ? 'bg-amber-500 text-slate-950 border-amber-400' 
                    : 'bg-brand-surface border-brand-border text-slate-300 hover:text-white'
                }`}
                aria-label="Toggle Navigation Menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

            </div>

          </div>
        </div>

        {/* Desktop Secondary Navigation Strip (Clean single-line links, zero logo overlap) */}
        <div className="hidden lg:block border-t border-brand-border/50 bg-brand-surface/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between gap-4">
            <nav className="flex items-center gap-1 xl:gap-2 overflow-x-auto scrollbar-none">
              <button
                onClick={() => onNavigate('catalog')}
                className={`px-3 py-1.5 rounded-lg text-xs xl:text-sm font-semibold whitespace-nowrap transition-colors ${
                  activeSection === 'catalog' 
                    ? 'text-brand-gold bg-brand-dark border border-amber-500/30' 
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                All Products
              </button>

              <button
                onClick={() => onNavigate('airforce')}
                className="px-3 py-1.5 rounded-lg text-xs xl:text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 whitespace-nowrap transition-colors"
              >
                Air Force Apparel
              </button>

              <button
                onClick={() => onNavigate('army')}
                className="px-3 py-1.5 rounded-lg text-xs xl:text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 whitespace-nowrap transition-colors"
              >
                Army Uniforms & PT
              </button>

              <button
                onClick={() => onNavigate('navy')}
                className="px-3 py-1.5 rounded-lg text-xs xl:text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 whitespace-nowrap transition-colors"
              >
                Navy Apparel
              </button>

              <button
                onClick={onOpenJerseyCustomizer}
                className="px-3 py-1.5 rounded-lg text-xs xl:text-sm font-semibold text-amber-300 hover:text-amber-200 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 whitespace-nowrap transition-all flex items-center gap-1.5 group"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
                <span>Custom Jerseys</span>
              </button>

              <button
                onClick={() => onNavigate('heritage')}
                className="px-3 py-1.5 rounded-lg text-xs xl:text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 whitespace-nowrap transition-colors"
              >
                About Us
              </button>

              <button
                onClick={() => onNavigate('stores')}
                className="px-3 py-1.5 rounded-lg text-xs xl:text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 whitespace-nowrap transition-colors flex items-center gap-1"
              >
                <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                <span>Store Locations</span>
              </button>
            </nav>

            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] font-bold text-amber-300 whitespace-nowrap flex-shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Our Word — Quality Is Our Motto</span>
            </div>
          </div>
        </div>

        {/* 3. MOBILE INSTANT SEARCH SLIDE-DOWN (Active when search icon tapped on mobile) */}
        {isMobileSearchOpen && (
          <div className="sm:hidden bg-brand-surface/95 backdrop-blur-md border-b border-brand-border px-3 py-2.5 animate-fadeIn">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400 pointer-events-none" />
              <input
                ref={mobileSearchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search IAF jacket, PT kit, camo..."
                className="w-full pl-9 pr-9 py-2 bg-brand-dark border border-amber-500/50 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              {searchQuery ? (
                <button 
                  onClick={() => setSearchQuery('')}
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

            {/* Mobile Search Results */}
            {searchResults.length > 0 && (
              <div className="mt-2 bg-brand-card border border-brand-border rounded-xl shadow-2xl overflow-hidden divide-y divide-brand-border/40">
                <div className="p-2 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Matching Products ({searchResults.length})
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
                      <p className="text-[11px] text-brand-gold font-bold">
                        ₹{prod.price} <span className="text-slate-500 line-through text-[10px]">₹{prod.originalPrice}</span>
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 4. MOBILE NAVIGATION DRAWER (Slide-over / Full Accordion) */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-brand-surface/98 backdrop-blur-xl border-b border-brand-border px-4 py-4 space-y-3.5 max-h-[85vh] overflow-y-auto animate-fadeIn">
            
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
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search IAF jacket, PT kit, camo..."
                className="w-full pl-9 pr-3 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-brand-gold"
              />
            </div>

            {/* Category Quick Cards (2x2 Grid) */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => { onNavigate('airforce'); setIsMobileMenuOpen(false); }}
                className="p-3 text-left bg-slate-800/60 hover:bg-slate-800 rounded-xl font-semibold text-xs text-white border border-sky-500/30 flex items-center justify-between"
              >
                <span>✈️ Air Force Apparel</span>
                <ChevronRight className="w-3.5 h-3.5 text-sky-400" />
              </button>
              <button
                onClick={() => { onNavigate('army'); setIsMobileMenuOpen(false); }}
                className="p-3 text-left bg-slate-800/60 hover:bg-slate-800 rounded-xl font-semibold text-xs text-white border border-emerald-500/30 flex items-center justify-between"
              >
                <span>🪖 Army Uniforms & PT</span>
                <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
              </button>
              <button
                onClick={() => { onNavigate('navy'); setIsMobileMenuOpen(false); }}
                className="p-3 text-left bg-slate-800/60 hover:bg-slate-800 rounded-xl font-semibold text-xs text-white border border-blue-500/30 flex items-center justify-between"
              >
                <span>⚓ Navy Apparel</span>
                <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
              </button>
              <button
                onClick={() => { onNavigate('catalog'); setIsMobileMenuOpen(false); }}
                className="p-3 text-left bg-slate-800/60 hover:bg-slate-800 rounded-xl font-semibold text-xs text-white border border-brand-border flex items-center justify-between"
              >
                <span>🛡️ All Products</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>

            {/* Customize Sportswear Button Banner */}
            <button
              onClick={() => { onOpenJerseyCustomizer(); setIsMobileMenuOpen(false); }}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-yellow-500 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>Customize Sportswear / Jersey</span>
            </button>

            {/* User Login & Admin Actions */}
            <div className="grid grid-cols-1 gap-2 pt-1">
              {user?.isLoggedIn ? (
                <div className="p-3 bg-brand-dark rounded-xl border border-brand-border space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-white">{user.name}</p>
                      <p className="text-[11px] text-amber-400 font-mono">+91 {user.phone}</p>
                    </div>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase ${isAdmin ? 'bg-amber-500 text-slate-950' : 'bg-slate-700 text-slate-300'}`}>
                      {isAdmin ? 'Admin' : 'Customer'}
                    </span>
                  </div>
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
                        className="flex-1 py-2 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-lg font-bold text-xs flex items-center justify-center gap-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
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
                    onClick={() => { setIsAuthModalOpen(true); setIsMobileMenuOpen(false); }}
                    className="py-2.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/40 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <LogIn className="w-4 h-4 text-amber-400" />
                    <span>Login (OTP)</span>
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

            {/* Quick Links Row */}
            <div className="flex items-center justify-between pt-2 border-t border-brand-border text-xs text-slate-400">
              <button 
                onClick={() => { onNavigate('heritage'); setIsMobileMenuOpen(false); }}
                className="hover:text-white"
              >
                About Us
              </button>
              <button 
                onClick={() => { onNavigate('stores'); setIsMobileMenuOpen(false); }}
                className="hover:text-white text-amber-300"
              >
                Haryana Sports Wear
              </button>
              <button 
                onClick={() => { setIsBulkModalOpen(true); setIsMobileMenuOpen(false); }}
                className="hover:text-white text-emerald-400 font-bold"
              >
                Bulk Orders
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 5. MODERN MOBILE BOTTOM NAVIGATION BAR (Fixed on Mobile Screens for 1-Handed Navigation) */}
      <nav 
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-brand-dark/95 backdrop-blur-xl border-t border-brand-border/80 px-2 py-1 shadow-2xl safe-bottom"
        aria-label="Mobile Bottom Navigation"
      >
        <div className="max-w-md mx-auto grid grid-cols-5 items-center text-center">
          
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

          {/* Customizer (Highlighted Center Pill) */}
          <button
            onClick={onOpenJerseyCustomizer}
            className="flex flex-col items-center justify-center -mt-3"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-amber-500 to-yellow-500 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/30 border-2 border-brand-dark">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-amber-300 mt-0.5">Custom</span>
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
