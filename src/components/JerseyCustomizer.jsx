import React, { useState } from 'react';
import { 
  Sparkles, 
  RotateCw, 
  ShoppingBag, 
  Check, 
  Users, 
  Shield, 
  Award, 
  Plane,
  Anchor,
  Compass
} from 'lucide-react';
import { useCart } from '../context/CartContext';

const MILITARY_THEMES = [
  {
    id: 'iaf-halwara',
    name: 'Indian Air Force (Halwara Blue & Gold)',
    branch: 'Indian Air Force',
    primary: '#0369a1',
    accent: '#facc15',
    textColor: '#ffffff',
    trimColor: '#0c4a6e',
    previewHex: '#0284c7'
  },
  {
    id: 'army-og',
    name: 'Indian Army (Regimental Olive Green)',
    branch: 'Indian Army',
    primary: '#365314',
    accent: '#f59e0b',
    textColor: '#fef08a',
    trimColor: '#14532d',
    previewHex: '#3f6212'
  },
  {
    id: 'navy-fleet',
    name: 'Indian Navy (Fleet White & Navy)',
    branch: 'Indian Navy',
    primary: '#0f172a',
    accent: '#38bdf8',
    textColor: '#ffffff',
    trimColor: '#1e293b',
    previewHex: '#0f172a'
  },
  {
    id: 'special-forces',
    name: 'Commando Stealth (Garud / Para SF / MARCOS)',
    branch: 'Special Forces',
    primary: '#09090b',
    accent: '#ef4444',
    textColor: '#f8fafc',
    trimColor: '#27272a',
    previewHex: '#18181b'
  }
];

const MILITARY_BADGES = [
  { id: 'iaf-wings', name: 'IAF Pilot Wings', icon: '✈️', description: 'Air Force Aviator & Squadron Wings' },
  { id: 'army-swords', name: 'Army Crossed Swords', icon: '⚔️', description: 'Combat Valour & Infantry Regiments' },
  { id: 'navy-anchor', name: 'Naval Golden Anchor', icon: '⚓', description: 'Maritime Dominance & Warship Fleets' },
  { id: 'commando-dagger', name: 'Special Forces Dagger', icon: '⚡', description: 'Garud, Para SF & MARCOS Strike' }
];

export default function JerseyCustomizer() {
  const { addToCart, setIsBulkModalOpen } = useCart();

  const [selectedTheme, setSelectedTheme] = useState(MILITARY_THEMES[0]);
  const [selectedBadge, setSelectedBadge] = useState(MILITARY_BADGES[0]);
  const [unitName, setUnitName] = useState('HALWARA TIGERS');
  const [playerName, setPlayerName] = useState('FLT LT SINGH');
  const [playerNumber, setPlayerNumber] = useState('22');
  const [selectedSize, setSelectedSize] = useState('L');
  const [viewSide, setViewSide] = useState('back'); // 'front' or 'back'
  const [isAdded, setIsAdded] = useState(false);

  const customPrice = 1199;

  const handleAddToCart = () => {
    const customProduct = {
      id: `custom-squadron-${Date.now()}`,
      name: `Custom ${selectedTheme.branch} Jersey (${unitName})`,
      price: customPrice,
      originalPrice: 1799,
      image: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop',
      sport: selectedTheme.branch,
      gender: 'Unisex'
    };

    const customDetails = {
      theme: selectedTheme.name,
      badge: selectedBadge.name,
      teamName: unitName.toUpperCase(),
      playerName: playerName.toUpperCase(),
      playerNumber,
      primaryColor: selectedTheme.primary,
      accentColor: selectedTheme.accent
    };

    addToCart(customProduct, selectedSize, { name: selectedTheme.name, hex: selectedTheme.previewHex }, 1, customDetails);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <section id="customizer-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 scroll-mt-32">
      
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-3">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Regimental & Squadron Sublimation Studio</span>
        </div>
        <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-white uppercase tracking-tight">
          SQUADRON & REGIMENTAL JERSEY BUILDER
        </h2>
        <p className="text-slate-300 text-sm sm:text-base mt-2">
          Design custom tournament and mess match jerseys for your Air Force Squadron, Army Battalion, Naval Flotilla, or Commando unit with military-spec digital sublimation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Vector Military Jersey Preview */}
        <div className="lg:col-span-6 bg-brand-surface border border-brand-border rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-between relative overflow-hidden shadow-2xl">
          
          {/* Subtle Ambient Glow */}
          <div 
            className="absolute -top-20 -left-20 w-64 h-64 blur-[100px] rounded-full pointer-events-none opacity-40 transition-all duration-700"
            style={{ backgroundColor: selectedTheme.accent }}
          />

          {/* Toggle Front / Back View */}
          <div className="w-full flex items-center justify-between mb-4 z-10">
            <div className="flex items-center gap-1.5 bg-brand-dark/80 p-1 rounded-xl border border-brand-border text-xs font-bold">
              <button
                onClick={() => setViewSide('front')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  viewSide === 'front' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Front Chest View
              </button>
              <button
                onClick={() => setViewSide('back')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  viewSide === 'back' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                Back Callsign View
              </button>
            </div>

            <button
              onClick={() => setViewSide(prev => prev === 'front' ? 'back' : 'front')}
              className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-bold bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/30"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Flip Angle</span>
            </button>
          </div>

          {/* Vector Athletic Jersey Render */}
          <div className="relative w-full max-w-[340px] sm:max-w-[380px] aspect-[1/1.1] flex items-center justify-center my-4 transition-all duration-500">
            
            <svg 
              viewBox="0 0 400 440" 
              className="w-full h-full filter drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)]"
            >
              <defs>
                {/* Dynamic Jersey Linear Gradient */}
                <linearGradient id="jerseyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={selectedTheme.primary} />
                  <stop offset="60%" stopColor={selectedTheme.primary} />
                  <stop offset="100%" stopColor="#050811" />
                </linearGradient>

                {/* Accent Stripes Gradient */}
                <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={selectedTheme.accent} />
                  <stop offset="100%" stopColor={selectedTheme.trimColor} />
                </linearGradient>

                {/* Military Camo/Honeycomb overlay */}
                <pattern id="tacticalPattern" width="8" height="8" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="0.9" fill="rgba(255,255,255,0.05)" />
                </pattern>
              </defs>

              {/* Jersey Silhouette */}
              <path 
                d="M 120,40 Q 150,75 200,75 Q 250,75 280,40 L 350,105 L 315,160 L 275,135 L 275,390 Q 200,405 125,390 L 125,135 L 85,160 L 50,105 Z" 
                fill="url(#jerseyGrad)" 
                stroke={selectedTheme.accent} 
                strokeWidth="3" 
              />

              {/* Micro tactical pattern */}
              <path 
                d="M 120,40 Q 150,75 200,75 Q 250,75 280,40 L 350,105 L 315,160 L 275,135 L 275,390 Q 200,405 125,390 L 125,135 L 85,160 L 50,105 Z" 
                fill="url(#tacticalPattern)" 
              />

              {/* Shoulder Wings */}
              <path 
                d="M 120,40 L 50,105 L 75,145 L 125,85 Z" 
                fill="url(#accentGrad)" 
                opacity="0.9"
              />
              <path 
                d="M 280,40 L 350,105 L 325,145 L 275,85 Z" 
                fill="url(#accentGrad)" 
                opacity="0.9"
              />

              {/* Side Panels */}
              <path 
                d="M 125,140 L 140,160 L 140,380 L 125,390 Z" 
                fill={selectedTheme.accent} 
                opacity="0.8" 
              />
              <path 
                d="M 275,140 L 260,160 L 260,380 L 275,390 Z" 
                fill={selectedTheme.accent} 
                opacity="0.8" 
              />

              {/* Ribbed Collar */}
              <path 
                d="M 120,40 Q 150,75 200,75 Q 250,75 280,40" 
                fill="none" 
                stroke={selectedTheme.accent} 
                strokeWidth="6" 
                strokeLinecap="round" 
              />

              {/* Front or Back */}
              {viewSide === 'front' ? (
                <>
                  {/* FRONT VIEW */}
                  <g transform="translate(200, 150)">
                    <circle cx="0" cy="0" r="32" fill="#000000" stroke={selectedTheme.accent} strokeWidth="3" />
                    <text x="0" y="8" fontSize="28" textAnchor="middle">
                      {selectedBadge.icon}
                    </text>
                  </g>

                  {/* Unit Name across chest */}
                  <text 
                    x="200" 
                    y="225" 
                    fill={selectedTheme.textColor} 
                    fontFamily="Oswald, sans-serif" 
                    fontSize="22" 
                    fontWeight="800" 
                    textAnchor="middle" 
                    letterSpacing="3"
                    className="uppercase"
                  >
                    {unitName || 'HALWARA SQUADRON'}
                  </text>

                  {/* Front Small Number */}
                  <text 
                    x="200" 
                    y="295" 
                    fill={selectedTheme.accent} 
                    fontFamily="Oswald, sans-serif" 
                    fontSize="45" 
                    fontWeight="900" 
                    textAnchor="middle"
                  >
                    {playerNumber || '00'}
                  </text>

                  {/* Brand Standard Hem Tag */}
                  <rect x="135" y="360" width="55" height="15" rx="3" fill="#000000" stroke="#facc15" strokeWidth="1" />
                  <text x="162" y="371" fill="#facc15" fontSize="7" fontWeight="bold" textAnchor="middle">HSW ATHLETIC</text>
                </>
              ) : (
                <>
                  {/* BACK VIEW */}
                  <text 
                    x="200" 
                    y="110" 
                    fill={selectedTheme.accent} 
                    fontFamily="Inter, sans-serif" 
                    fontSize="10" 
                    fontWeight="800" 
                    textAnchor="middle" 
                    letterSpacing="4"
                  >
                    ★ INDIAN ARMED FORCES ★
                  </text>

                  {/* Custom Name on Back */}
                  <text 
                    x="200" 
                    y="155" 
                    fill={selectedTheme.textColor} 
                    fontFamily="Oswald, sans-serif" 
                    fontSize="26" 
                    fontWeight="800" 
                    textAnchor="middle" 
                    letterSpacing="2"
                    className="uppercase"
                  >
                    {playerName || 'NAME'}
                  </text>

                  {/* Big Number */}
                  <text 
                    x="200" 
                    y="275" 
                    fill={selectedTheme.accent} 
                    fontFamily="Oswald, sans-serif" 
                    fontSize="105" 
                    fontWeight="900" 
                    textAnchor="middle"
                    stroke="#000000"
                    strokeWidth="3"
                  >
                    {playerNumber || '00'}
                  </text>

                  {/* Branch Tagline */}
                  <text 
                    x="200" 
                    y="330" 
                    fill="#94a3b8" 
                    fontFamily="Inter, sans-serif" 
                    fontSize="10" 
                    fontWeight="700" 
                    textAnchor="middle" 
                    letterSpacing="3"
                  >
                    {selectedTheme.branch.toUpperCase()}
                  </text>
                </>
              )}

            </svg>

          </div>

          {/* Quick Info bar */}
          <div className="w-full bg-brand-dark/90 rounded-2xl p-3 border border-brand-border flex items-center justify-between text-xs z-10">
            <div>
              <span className="text-slate-400">Military Combat Fit:</span>
              <span className="text-white font-bold ml-1">{selectedSize}</span>
            </div>
            <div className="text-brand-gold font-bold">
              ₹{customPrice} <span className="text-slate-500 font-normal line-through text-[11px]">₹1,799</span>
            </div>
          </div>

        </div>

        {/* Right: Customization Controls */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Step 1: Branch & Color Theme */}
          <div className="bg-brand-surface border border-brand-border rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 font-black flex items-center justify-center text-[11px]">1</span>
                <span>Select Service Branch Theme</span>
              </label>
              <span className="text-xs text-amber-300 font-semibold">{selectedTheme.branch}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {MILITARY_THEMES.map(th => (
                <button
                  key={th.id}
                  onClick={() => setSelectedTheme(th)}
                  className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                    selectedTheme.id === th.id
                      ? 'border-brand-gold bg-brand-card shadow-md'
                      : 'border-brand-border bg-slate-900/50 hover:border-slate-600'
                  }`}
                >
                  <div 
                    className="w-7 h-7 rounded-lg border border-white/20 flex-shrink-0 flex items-center justify-center shadow"
                    style={{ backgroundColor: th.primary }}
                  >
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: th.accent }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{th.name}</p>
                    <p className="text-[10px] text-amber-400/80">{th.branch}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Custom Name & Number */}
          <div className="bg-brand-surface border border-brand-border rounded-2xl p-5 space-y-4">
            <label className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 font-black flex items-center justify-center text-[11px]">2</span>
              <span>Custom Name & Number Details</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-slate-300 font-semibold mb-1 block">
                  Name / Text on Back:
                </span>
                <input
                  type="text"
                  maxLength={16}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value.toUpperCase())}
                  placeholder="e.g. SINGH, ROHIT, WARRIOR"
                  className="w-full px-3.5 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-sm font-bold text-white focus:outline-none focus:border-brand-gold uppercase"
                />
              </div>

              <div>
                <span className="text-xs text-slate-300 font-semibold mb-1 block">
                  Jersey / Chest Number (00-99):
                </span>
                <input
                  type="text"
                  maxLength={2}
                  value={playerNumber}
                  onChange={(e) => setPlayerNumber(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="22"
                  className="w-full px-3.5 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-sm font-bold text-white focus:outline-none focus:border-brand-gold"
                />
              </div>
            </div>

            <div>
              <span className="text-xs text-slate-300 font-semibold mb-1 block">
                Squadron / Regiment / Base Name (Front Chest):
              </span>
              <input
                type="text"
                maxLength={24}
                value={unitName}
                onChange={(e) => setUnitName(e.target.value.toUpperCase())}
                placeholder="e.g. HALWARA TIGERS, NO. 220 SQUADRON"
                className="w-full px-3.5 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-sm font-bold text-white focus:outline-none focus:border-brand-gold uppercase"
              />
            </div>
          </div>

          {/* Step 3: Military Insignia & Size */}
          <div className="bg-brand-surface border border-brand-border rounded-2xl p-5 space-y-4">
            <label className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 font-black flex items-center justify-center text-[11px]">3</span>
              <span>Insignia Crest & Size</span>
            </label>

            {/* Badge Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MILITARY_BADGES.map(bd => (
                <button
                  key={bd.id}
                  onClick={() => setSelectedBadge(bd)}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    selectedBadge.id === bd.id
                      ? 'border-brand-gold bg-brand-card shadow'
                      : 'border-brand-border bg-slate-900/40 hover:border-slate-600'
                  }`}
                >
                  <span className="text-2xl block mb-1">{bd.icon}</span>
                  <span className="text-[11px] font-bold text-slate-200 block truncate">{bd.name}</span>
                </button>
              ))}
            </div>

            {/* Size Selector */}
            <div>
              <span className="text-xs text-slate-300 font-semibold mb-2 block">Standard Military Sizing:</span>
              <div className="flex items-center gap-2 flex-wrap">
                {['S', 'M', 'L', 'XL', '2XL', '3XL'].map(s => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      selectedSize === s
                        ? 'bg-brand-gold text-slate-950 font-black shadow-lg shadow-amber-500/20'
                        : 'bg-brand-dark border border-brand-border text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="space-y-3 pt-2">
            <button
              onClick={handleAddToCart}
              className={`w-full py-4 rounded-2xl font-display text-base uppercase tracking-wider font-extrabold flex items-center justify-center gap-2 shadow-xl transition-all ${
                isAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-500 text-slate-950 font-black shadow-amber-500/20 hover:opacity-95 active:scale-[0.99]'
              }`}
            >
              {isAdded ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>Custom Squadron Jersey Added to Kit Bag!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5" />
                  <span>Add Custom Squadron Jersey (₹{customPrice})</span>
                </>
              )}
            </button>

            {/* Bulk Indents for Units */}
            <div className="p-3 bg-brand-surface/60 border border-brand-border rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-brand-gold" />
                <span className="text-slate-300">Ordering 10+ jerseys for your Squadron or Regiment?</span>
              </div>
              <button
                onClick={() => setIsBulkModalOpen(true)}
                className="text-amber-300 hover:text-amber-200 font-bold underline decoration-amber-400"
              >
                Unit Indents Desk
              </button>
            </div>
          </div>

        </div>

      </div>

    </section>
  );
}
