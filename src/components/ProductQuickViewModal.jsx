import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  X, 
  Star, 
  Check, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Ruler, 
  Heart, 
  ShoppingBag, 
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Video,
  Play,
  ZoomIn,
  ZoomOut,
  RotateCcw as ResetIcon
} from 'lucide-react';
import { useCart } from '../context/CartContext';

const DEFAULT_CARE_INSTRUCTIONS = [
  'Machine wash cold (30°C) with mild detergent',
  'Dry in shade; avoid prolonged harsh sunlight',
  'Do not bleach or iron over prints and badges'
];

export default function ProductQuickViewModal() {
  const { 
    quickViewProduct, 
    setQuickViewProduct, 
    addToCart, 
    toggleWishlist, 
    isWishlisted,
    setIsCheckoutOpen,
    requireAuth,
    getProductCategoryLabel
  } = useCart();

  const categoryLabel = getProductCategoryLabel ? getProductCategoryLabel(quickViewProduct) : (quickViewProduct?.sport || quickViewProduct?.category || '');

  const [activeImage, setActiveImage] = useState('');
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState('L');
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [activeTab, setActiveTab] = useState('specs'); // 'specs', 'care', 'reviews'
  const [mediaMode, setMediaMode] = useState('photo'); // 'photo' or 'video'
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [zoomOffset, setZoomOffset] = useState({ x: 0, y: 0 });
  const [isDraggingZoom, setIsDraggingZoom] = useState(false);
  const galleryRef = useRef(null);
  const dragStartRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });
  const lastTapRef = useRef(0);

  const galleryImages = useMemo(() => {
    if (!quickViewProduct) return [];
    const colorImgs = (quickViewProduct.colors || []).map(c => c?.image).filter(Boolean);
    return Array.from(
      new Set([quickViewProduct.image, ...(quickViewProduct.images || []), ...colorImgs].filter(Boolean))
    );
  }, [quickViewProduct]);

  useEffect(() => {
    if (quickViewProduct) {
      const defaultColor = quickViewProduct.colors ? quickViewProduct.colors[0] : null;
      setSelectedColor(defaultColor);
      setActiveImage(defaultColor?.image || quickViewProduct.image);
      setSelectedSize(quickViewProduct.sizes ? quickViewProduct.sizes[0] : 'L');
      setQuantity(1);
      setShowSizeGuide(false);
      setActiveTab('specs');
      setMediaMode('photo');
      setIsZoomOpen(false);
      setZoomScale(1);
      setZoomOffset({ x: 0, y: 0 });
      if (galleryRef.current) {
        galleryRef.current.scrollTo({ left: 0, behavior: 'instant' });
      }
    }
  }, [quickViewProduct]);

  if (!quickViewProduct || quickViewProduct.isPaused) return null;

  const activePhotoIndex = Math.max(0, galleryImages.indexOf(activeImage));
  const openSinglePhotoZoom = (imgUrl) => {
    if (imgUrl) setActiveImage(imgUrl);
    setZoomScale(1);
    setZoomOffset({ x: 0, y: 0 });
    setIsZoomOpen(true);
  };

  const applyZoomDelta = (delta) => {
    setZoomScale(prev => {
      const next = Math.max(1, Math.min(4, Number((prev + delta).toFixed(2))));
      if (next <= 1) {
        setZoomOffset({ x: 0, y: 0 });
      }
      return next;
    });
  };

  const handleZoomToggleTap = () => {
    setZoomScale(prev => {
      if (prev > 1.2) {
        setZoomOffset({ x: 0, y: 0 });
        return 1;
      }
      return 2.25;
    });
  };
  const scrollToPhoto = (idx) => {
    const clamped = Math.max(0, Math.min(galleryImages.length - 1, idx));
    const targetUrl = galleryImages[clamped];
    if (targetUrl) setActiveImage(targetUrl);
    setMediaMode('photo');
    requestAnimationFrame(() => {
      const el = galleryRef.current;
      if (el && el.clientWidth) {
        el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
      }
    });
  };

  const isFavorite = isWishlisted(quickViewProduct.id);
  const stockQty = Number(quickViewProduct.stockQuantity ?? (quickViewProduct.inStock === false ? 0 : 25));
  const lowThresh = Number(quickViewProduct.lowStockThreshold ?? 5);
  const isOutOfStock = quickViewProduct.inStock === false || stockQty <= 0;
  const isLowStock = !isOutOfStock && stockQty <= lowThresh;

  const handleColorChange = (col) => {
    setSelectedColor(col);
    if (col.image) {
      const matchIdx = galleryImages.indexOf(col.image);
      if (matchIdx >= 0) {
        scrollToPhoto(matchIdx);
      } else {
        setActiveImage(col.image);
      }
    }
    setMediaMode('photo');
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(quickViewProduct, selectedSize, selectedColor, quantity);
    setQuickViewProduct(null);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    // Prompt login if not logged in (login after item selection), then immediately proceed to checkout
    requireAuth(() => {
      addToCart(quickViewProduct, selectedSize, selectedColor, quantity, null, false);
      setQuickViewProduct(null);
      setIsCheckoutOpen(true);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/90 flex items-end sm:items-center justify-center p-0 sm:p-6 touch-pinch-zoom overscroll-none animate-modal-fade"
      onClick={() => setQuickViewProduct(null)}
    >
      {/* Modal Card */}
      <div
        className="relative bg-brand-surface border border-brand-border rounded-t-3xl sm:rounded-3xl max-w-4xl w-full max-h-[92dvh] sm:max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle Pill */}
        <div className="sm:hidden w-full flex justify-center pt-2 pb-1 bg-brand-dark flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-600/80" />
        </div>

        {/* Fixed Header Bar for Easy Mobile Close */}
        <div className="flex-shrink-0 px-4 sm:px-5 py-3 border-b border-brand-border bg-brand-dark flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block">
              {categoryLabel}
            </span>
            <h3 className="font-display text-sm sm:text-base font-bold text-white uppercase truncate">
              {quickViewProduct.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setQuickViewProduct(null)}
            className="px-3 py-1.5 min-h-[36px] flex items-center justify-center gap-1.5 rounded-full bg-slate-800 hover:bg-red-600 text-white border border-white/25 transition-colors flex-shrink-0 text-xs font-bold shadow"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y-zoom"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-5 sm:p-8">
          
          {/* Left Column: Media Gallery (Photos & Video) */}
          <div className="md:col-span-6 space-y-3">
            {/* Media Selector Tabs (if video is available) */}
            {quickViewProduct.videoUrl && (
              <div className="flex items-center gap-2 pb-1">
                <button
                  onClick={() => setMediaMode('photo')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    mediaMode === 'photo'
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <span>Photos & Angles</span>
                </button>

                <button
                  onClick={() => setMediaMode('video')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    mediaMode === 'video'
                      ? 'bg-amber-500 text-slate-950 shadow-md'
                      : 'bg-slate-800 text-amber-400 hover:text-white border border-amber-500/30'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch Official Video</span>
                </button>
              </div>
            )}

            {/* Main Media Display Box (Horizontal Swipeable Photo Carousel) */}
            <div className="relative aspect-[4/4.5] rounded-2xl overflow-hidden bg-black border border-brand-border flex items-center justify-center">
              {mediaMode === 'video' && quickViewProduct.videoUrl ? (
                <video
                  src={quickViewProduct.videoUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              ) : galleryImages.length > 1 ? (
                <div
                  ref={galleryRef}
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    if (!el.clientWidth) return;
                    const idx = Math.round(el.scrollLeft / el.clientWidth);
                    const nextUrl = galleryImages[idx];
                    if (nextUrl && nextUrl !== activeImage) {
                      setActiveImage(nextUrl);
                    }
                  }}
                  className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scrollbar-none"
                  style={{ touchAction: 'pan-x pan-y pinch-zoom', overscrollBehaviorX: 'contain', WebkitOverflowScrolling: 'touch' }}
                >
                  {galleryImages.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      onClick={() => openSinglePhotoZoom(imgUrl)}
                      className="w-full h-full flex-shrink-0 snap-center snap-always cursor-zoom-in"
                    >
                      <img
                        src={imgUrl}
                        alt={`${quickViewProduct.name} photo ${idx + 1}`}
                        draggable={false}
                        className="w-full h-full object-cover object-center select-none"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <img
                  src={activeImage}
                  alt={quickViewProduct.name}
                  onClick={() => openSinglePhotoZoom(activeImage)}
                  className="w-full h-full object-cover object-center cursor-zoom-in"
                />
              )}

              {/* Open Single-Photo Zoom Viewer Button */}
              {mediaMode === 'photo' && (
                <button
                  type="button"
                  onClick={() => openSinglePhotoZoom(activeImage)}
                  className="absolute bottom-3 right-3 px-2.5 py-1.5 rounded-xl bg-black/75 hover:bg-amber-500 text-white hover:text-slate-950 border border-white/20 text-[11px] font-bold flex items-center gap-1.5 shadow-lg backdrop-blur-sm transition-colors z-10"
                  title="Open single photo with Zoom In / Zoom Out"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>Zoom Photo</span>
                </button>
              )}

              {quickViewProduct.badge && (
                <span className="absolute top-3 left-3 bg-brand-orange text-white text-xs font-black uppercase tracking-wider px-3 py-1 rounded-lg shadow-lg pointer-events-none">
                  {quickViewProduct.badge}
                </span>
              )}

              {quickViewProduct.discount && (
                <span className="absolute top-3 right-3 bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg shadow-lg pointer-events-none">
                  {quickViewProduct.discount}
                </span>
              )}

              {/* Left/Right Arrows & Counter when browsing multiple photos */}
              {mediaMode === 'photo' && galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => scrollToPhoto(activePhotoIndex === 0 ? galleryImages.length - 1 : activePhotoIndex - 1)}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center shadow-lg border border-white/15"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToPhoto((activePhotoIndex + 1) % galleryImages.length)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center shadow-lg border border-white/15"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/55 px-2.5 py-1 rounded-full border border-white/10">
                    {galleryImages.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => scrollToPhoto(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === activePhotoIndex ? 'w-4 bg-amber-400' : 'w-1.5 bg-white/55'
                        }`}
                        aria-label={`Photo ${idx + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnails */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {galleryImages.length > 1 && galleryImages.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  onClick={() => scrollToPhoto(idx)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                    mediaMode === 'photo' && activeImage === img 
                      ? 'border-brand-gold scale-105 shadow-md' 
                      : 'border-brand-border opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}

              {quickViewProduct.videoUrl && (
                <button
                  onClick={() => setMediaMode('video')}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 flex-shrink-0 flex flex-col items-center justify-center bg-slate-900 transition-all ${
                    mediaMode === 'video'
                      ? 'border-amber-400 text-amber-400 scale-105 shadow-md'
                      : 'border-brand-border text-slate-400 opacity-70 hover:opacity-100 hover:text-white'
                  }`}
                  title="Play product video"
                >
                  <Video className="w-5 h-5" />
                  <span className="text-[9px] font-bold mt-0.5">VIDEO</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Column: Product Configuration & Specs */}
          <div className="md:col-span-6 flex flex-col justify-between space-y-4">
            
            <div>
              {/* Category Type */}
              <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-1">
                <span className="uppercase text-amber-400 tracking-wider font-extrabold">{categoryLabel}</span>
                <span>{quickViewProduct.gender} • Official Match Spec</span>
              </div>

              {/* Title */}
              <h2 className="text-2xl font-display font-extrabold text-white uppercase tracking-tight leading-snug">
                {quickViewProduct.name}
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                {quickViewProduct.tagline}
              </p>

              {/* Rating */}
              <div className="flex items-center gap-3 mt-2 text-xs">
                <div className="flex items-center text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400 mr-1" />
                  <span className="font-bold text-white text-sm">{quickViewProduct.rating}</span>
                </div>
                <span className="text-slate-400">|</span>
                <span className="text-slate-300 font-medium">{quickViewProduct.reviewsCount} verified athlete reviews</span>
              </div>

              {/* Price Row */}
              <div className="flex items-baseline gap-3 mt-4 pt-4 border-t border-brand-border">
                <span className="text-2xl sm:text-3xl font-display font-extrabold text-white">
                  ₹{quickViewProduct.price.toLocaleString('en-IN')}
                </span>
                {quickViewProduct.originalPrice && (
                  <span className="text-base text-slate-500 line-through">
                    ₹{quickViewProduct.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
                {quickViewProduct.discount && (
                  <span className="text-xs font-black text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-md border border-amber-400/30">
                    SAVE {quickViewProduct.discount}
                  </span>
                )}
              </div>

              {/* Color Swatches */}
              {quickViewProduct.colors && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-bold text-slate-300">Selected Color:</span>
                    <span className="text-amber-400 font-semibold">{selectedColor?.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {quickViewProduct.colors.map((color, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleColorChange(color)}
                        className={`w-7 h-7 rounded-full border-2 transition-transform ${
                          selectedColor?.name === color.name 
                            ? 'ring-2 ring-brand-gold scale-110 border-white' 
                            : 'border-slate-600 hover:scale-105'
                        }`}
                        style={{ backgroundColor: color.hex }}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {quickViewProduct.sizes && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-bold text-slate-300">Select Size:</span>
                    <button
                      onClick={() => setShowSizeGuide(!showSizeGuide)}
                      className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      <span>{showSizeGuide ? 'Hide Size Chart' : 'Size Chart (Inches/CM)'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {quickViewProduct.sizes.map(size => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                          selectedSize === size
                            ? 'bg-brand-gold text-black shadow-lg shadow-amber-500/20'
                            : 'bg-brand-card border border-brand-border text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>

                  {/* Size Guide Table Toggle */}
                  {showSizeGuide && (
                    <div className="mt-3 p-3 bg-brand-dark/90 rounded-xl border border-brand-border text-[11px] animate-fadeIn">
                      <div className="font-bold text-white mb-2">Standard Haryana Sports Wear Combat Fit Measurements:</div>
                      <div className="grid grid-cols-4 gap-2 text-center text-slate-300">
                        <div className="font-bold text-amber-400">Size</div>
                        <div className="font-bold text-amber-400">Chest</div>
                        <div className="font-bold text-amber-400">Waist</div>
                        <div className="font-bold text-amber-400">Weight (kg)</div>
                        <div>S</div><div>36-38"</div><div>28-30"</div><div>57-65 kg</div>
                        <div>M</div><div>39-41"</div><div>31-33"</div><div>65-74 kg</div>
                        <div>L</div><div>42-44"</div><div>34-36"</div><div>74-86 kg</div>
                        <div>XL</div><div>45-47"</div><div>37-39"</div><div>86-97 kg</div>
                        <div>2XL</div><div>48-51"</div><div>40-43"</div><div>97-125 kg</div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Quantity Selector */}
              <div className="mt-4 flex items-center gap-3">
                <span className="text-xs font-bold text-slate-300">Quantity:</span>
                <div className="flex items-center bg-brand-card border border-brand-border rounded-xl">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-1.5 text-slate-400 hover:text-white text-sm font-bold"
                  >
                    -
                  </button>
                  <span className="px-3 text-xs font-bold text-white">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(Math.max(1, stockQty), quantity + 1))}
                    disabled={isOutOfStock || quantity >= stockQty}
                    className="px-3 py-1.5 text-slate-400 hover:text-white text-sm font-bold disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
                {isOutOfStock ? (
                  <span className="text-[11px] text-red-400 font-bold">✕ Currently Out of Stock</span>
                ) : isLowStock ? (
                  <span className="text-[11px] text-amber-400 font-bold">⚡ Only {stockQty} left in stock!</span>
                ) : (
                  <span className="text-[11px] text-emerald-400 font-medium">✓ {stockQty} in stock • Ready for dispatch</span>
                )}
              </div>

              {/* Tabs for Tech Specs / Description */}
              <div className="mt-5 border-t border-brand-border pt-3">
                <div className="flex items-center gap-4 text-xs font-bold border-b border-brand-border/60 pb-2">
                  <button
                    onClick={() => setActiveTab('specs')}
                    className={`${activeTab === 'specs' ? 'text-brand-gold border-b-2 border-brand-gold pb-2 -mb-2' : 'text-slate-400 hover:text-white'}`}
                  >
                    Fabric & Engineering
                  </button>
                  <button
                    onClick={() => setActiveTab('care')}
                    className={`${activeTab === 'care' ? 'text-brand-gold border-b-2 border-brand-gold pb-2 -mb-2' : 'text-slate-400 hover:text-white'}`}
                  >
                    Wash & Akhada Care
                  </button>
                </div>

                <div className="py-2.5 text-xs text-slate-300 leading-relaxed">
                  {activeTab === 'specs' ? (
                    <div className="space-y-1.5">
                      <p className="text-slate-300 mb-2">{quickViewProduct.description}</p>
                      {quickViewProduct.techSpecs?.map((spec, i) => (
                        <div key={i} className="flex items-start justify-between text-[11px] py-1 border-b border-brand-border/30">
                          <span className="text-slate-400 font-semibold">{spec.title}:</span>
                          <span className="text-slate-200 font-medium text-right max-w-[60%]">{spec.value}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-300">
                      {(quickViewProduct.care && quickViewProduct.care.length > 0
                        ? quickViewProduct.care
                        : DEFAULT_CARE_INSTRUCTIONS
                      ).map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-brand-border flex items-center gap-3">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className="flex-1 py-3 px-4 bg-brand-surface hover:bg-slate-800 border border-brand-border hover:border-amber-400 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4 text-brand-gold" />
                <span>{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
              </button>

              <button
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-brand-orange via-amber-600 to-brand-gold text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-500/20 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isOutOfStock ? 'Sold Out' : 'Instant Buy Now'}</span>
              </button>

              <button
                onClick={() => toggleWishlist(quickViewProduct.id)}
                className="p-3 bg-brand-card border border-brand-border rounded-xl text-slate-300 hover:text-red-500 transition-colors"
                aria-label="Wishlist"
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
            </div>

          </div>

        </div>
        </div>

      </div>

      {/* Single-Photo Fullscreen Zoom Viewer (Zoom In / Zoom Out + Pan) */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/95 flex flex-col touch-pinch-zoom overscroll-none animate-modal-fade"
          onClick={() => setIsZoomOpen(false)}
        >
          {/* Top Zoom Header */}
          <div
            className="flex-shrink-0 px-4 py-3 bg-slate-900/95 border-b border-white/10 flex items-center justify-between gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Single Photo View {galleryImages.length > 1 ? `• ${activePhotoIndex + 1} of ${galleryImages.length}` : ''}
              </p>
              <h4 className="font-display text-xs sm:text-sm font-bold text-white uppercase truncate">
                {quickViewProduct.name}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              className="px-3.5 py-1.5 min-h-[36px] rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg flex-shrink-0"
              aria-label="Close photo zoom view"
            >
              <X className="w-4 h-4" />
              <span>Close Photo</span>
            </button>
          </div>

          {/* Single Photo Interactive Canvas */}
          <div
            className="flex-1 min-h-0 relative overflow-hidden flex items-center justify-center p-3 select-none"
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => {
              e.preventDefault();
              applyZoomDelta(e.deltaY < 0 ? 0.35 : -0.35);
            }}
            onPointerDown={(e) => {
              if (e.button !== 0 && e.pointerType === 'mouse') return;
              const now = Date.now();
              if (now - lastTapRef.current < 260) {
                lastTapRef.current = 0;
                handleZoomToggleTap();
                return;
              }
              lastTapRef.current = now;
              if (zoomScale <= 1) return;
              setIsDraggingZoom(true);
              dragStartRef.current = {
                x: e.clientX,
                y: e.clientY,
                origX: zoomOffset.x,
                origY: zoomOffset.y
              };
            }}
            onPointerMove={(e) => {
              if (!isDraggingZoom || zoomScale <= 1) return;
              const dx = e.clientX - dragStartRef.current.x;
              const dy = e.clientY - dragStartRef.current.y;
              setZoomOffset({
                x: dragStartRef.current.origX + dx,
                y: dragStartRef.current.origY + dy
              });
            }}
            onPointerUp={() => setIsDraggingZoom(false)}
            onPointerCancel={() => setIsDraggingZoom(false)}
          >
            <img
              src={activeImage}
              alt={`${quickViewProduct.name} zoomed photo`}
              draggable={false}
              style={{
                transform: `translate(${zoomOffset.x}px, ${zoomOffset.y}px) scale(${zoomScale})`,
                transition: isDraggingZoom ? 'none' : 'transform 160ms ease-out',
                touchAction: zoomScale > 1 ? 'none' : 'pinch-zoom'
              }}
              className={`max-w-full max-h-full object-contain rounded-xl shadow-2xl ${
                zoomScale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'
              }`}
            />

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = activePhotoIndex === 0 ? galleryImages.length - 1 : activePhotoIndex - 1;
                    setZoomScale(1);
                    setZoomOffset({ x: 0, y: 0 });
                    scrollToPhoto(nextIdx);
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 hover:bg-amber-500 text-white hover:text-slate-950 border border-white/20 flex items-center justify-center shadow-lg transition-colors"
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = (activePhotoIndex + 1) % galleryImages.length;
                    setZoomScale(1);
                    setZoomOffset({ x: 0, y: 0 });
                    scrollToPhoto(nextIdx);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/75 hover:bg-amber-500 text-white hover:text-slate-950 border border-white/20 flex items-center justify-center shadow-lg transition-colors"
                  aria-label="Next photo"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Bottom Zoom In / Zoom Out Controls Bar */}
          <div
            className="flex-shrink-0 px-4 py-3 bg-slate-900/95 border-t border-white/10 safe-bottom flex flex-col items-center gap-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => applyZoomDelta(-0.5)}
                disabled={zoomScale <= 1}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-white border border-white/15 text-xs font-bold flex items-center gap-1.5"
              >
                <ZoomOut className="w-4 h-4 text-amber-400" />
                <span>Zoom Out</span>
              </button>

              <span className="px-3 py-2 rounded-xl bg-slate-950 border border-amber-500/40 text-amber-300 text-xs font-extrabold min-w-[68px] text-center">
                {Math.round(zoomScale * 100)}%
              </span>

              <button
                type="button"
                onClick={() => applyZoomDelta(0.5)}
                disabled={zoomScale >= 4}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow"
              >
                <ZoomIn className="w-4 h-4" />
                <span>Zoom In</span>
              </button>

              {zoomScale > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setZoomScale(1);
                    setZoomOffset({ x: 0, y: 0 });
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/15 text-xs font-bold flex items-center gap-1"
                >
                  <ResetIcon className="w-3.5 h-3.5" />
                  <span>Reset 1x</span>
                </button>
              )}
            </div>

            <p className="text-[11px] text-slate-400 text-center">
              Double-tap photo or use Zoom In / Zoom Out • Drag to move when zoomed
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
