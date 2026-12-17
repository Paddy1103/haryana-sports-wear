import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Heart, ShoppingBag, Eye, Star, Check, Video, Zap, Images, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct, requireAuth, setIsCheckoutOpen, getProductCategoryLabel } = useCart();
  const categoryLabel = getProductCategoryLabel ? getProductCategoryLabel(product) : (product.sport || product.category);

  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || null);
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || 'L');
  const [isAdded, setIsAdded] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const galleryRef = useRef(null);

  const galleryImages = useMemo(() => {
    const colorImgs = (product.colors || []).map(c => c?.image).filter(Boolean);
    return Array.from(new Set([product.image, ...(product.images || []), ...colorImgs].filter(Boolean)));
  }, [product.image, product.images, product.colors]);

  useEffect(() => {
    setSelectedColor(product.colors?.[0] || null);
    setSelectedSize(product.sizes?.[0] || 'L');
    setActivePhotoIndex(0);
    if (galleryRef.current) {
      galleryRef.current.scrollTo({ left: 0, behavior: 'instant' });
    }
  }, [product.id, product.image, product.colors, product.sizes]);

  const scrollToPhoto = (idx) => {
    const el = galleryRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(galleryImages.length - 1, idx));
    setActivePhotoIndex(clamped);
    el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
  };

  const isFavorite = isWishlisted(product.id);

  const stockQty = Number(product.stockQuantity ?? (product.inStock === false ? 0 : 25));
  const lowThresh = Number(product.lowStockThreshold ?? 5);
  const isOutOfStock = product.inStock === false || stockQty <= 0;
  const isLowStock = !isOutOfStock && stockQty <= lowThresh;

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, selectedSize, selectedColor, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handleDirectBuy = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    requireAuth(() => {
      addToCart(product, selectedSize, selectedColor, 1, null, false);
      setIsCheckoutOpen(true);
    });
  };

  return (
    <div
      onClick={() => setQuickViewProduct(product)}
      className="group relative bg-white border border-stone-200/90 rounded-xl sm:rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-slate-900/10 hover:border-amber-400/80 hover:-translate-y-1 transition-all duration-300 flex flex-col cursor-pointer"
    >
      {/* Media Box (Horizontal Swipeable Photo Gallery — compact ratio on mobile so 4 cards fit on screen) */}
      <div className="relative aspect-[4/3.1] sm:aspect-[4/4.2] overflow-hidden bg-stone-100">
        {galleryImages.length > 1 ? (
          <div
            ref={galleryRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              if (!el.clientWidth) return;
              const idx = Math.round(el.scrollLeft / el.clientWidth);
              if (idx !== activePhotoIndex) setActivePhotoIndex(idx);
            }}
            className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scrollbar-none"
            style={{ touchAction: 'pan-x pan-y pinch-zoom', overscrollBehaviorX: 'contain', WebkitOverflowScrolling: 'touch' }}
          >
            {galleryImages.map((imgUrl, idx) => (
              <div key={`${imgUrl}-${idx}`} className="w-full h-full flex-shrink-0 snap-center snap-always">
                <img
                  src={imgUrl}
                  alt={`${product.name} ${idx + 1}`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  draggable={false}
                  className="w-full h-full object-cover object-center select-none"
                />
              </div>
            ))}
          </div>
        ) : (
          <img
            src={selectedColor?.image || product.image}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
        )}

        {/* Subtle bottom vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-black/15 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-1.5 left-1.5 sm:top-3 sm:left-3 flex flex-col gap-1 sm:gap-1.5 items-start pointer-events-none">
          {product.badge && (
            <span className="bg-[#0b1324] text-amber-300 border border-amber-400/40 text-[8px] sm:text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-md sm:rounded-lg shadow-md">
              {product.badge}
            </span>
          )}
          {product.discount && (
            <span className="bg-amber-400 text-slate-950 text-[8px] sm:text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 sm:px-2 rounded sm:rounded-md shadow">
              {product.discount}
            </span>
          )}
          {galleryImages.length > 1 && (
            <span className="bg-white/95 text-slate-900 text-[8px] sm:text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 sm:px-2 rounded sm:rounded-md shadow flex items-center gap-0.5 sm:gap-1 border border-stone-200">
              <Images className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-600" />
              <span>{activePhotoIndex + 1}/{galleryImages.length}</span>
            </span>
          )}
          {product.videoUrl && (
            <span className="hidden sm:flex bg-white/95 text-slate-900 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md shadow items-center gap-1 border border-stone-200">
              <Video className="w-3 h-3 text-amber-600" />
              <span>Video</span>
            </span>
          )}
        </div>

        {/* Left / Right Photo Navigation Arrows */}
        {galleryImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                scrollToPhoto(activePhotoIndex === 0 ? galleryImages.length - 1 : activePhotoIndex - 1);
              }}
              className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center shadow-md backdrop-blur-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                scrollToPhoto((activePhotoIndex + 1) % galleryImages.length);
              }}
              className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center shadow-md backdrop-blur-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
              aria-label="Next photo"
            >
              <ChevronRight className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>

            {/* Photo Dots Indicator */}
            <div className="absolute bottom-1.5 sm:bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1 sm:gap-1.5 bg-black/45 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full backdrop-blur-sm sm:group-hover:opacity-0 transition-opacity">
              {galleryImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    scrollToPhoto(idx);
                  }}
                  className={`h-1 sm:h-1.5 rounded-full transition-all ${
                    idx === activePhotoIndex ? 'w-3 sm:w-4 bg-amber-400' : 'w-1 sm:w-1.5 bg-white/60'
                  }`}
                  aria-label={`View photo ${idx + 1}`}
                />
              ))}
            </div>
          </>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-white/90 hover:bg-white text-slate-700 hover:text-red-500 transition-colors shadow-md border border-stone-200/80"
          aria-label="Toggle Wishlist"
        >
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
        </button>

        {/* Quick View Floating Button */}
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hidden sm:flex items-center justify-center">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            className="w-full py-2 bg-[#0b1324]/95 border border-amber-400/40 text-xs font-bold text-white rounded-xl hover:bg-[#0b1324] flex items-center justify-center gap-1.5 shadow-xl transition-all"
          >
            <Eye className="w-3.5 h-3.5 text-amber-400" />
            <span>Quick Specs &amp; Sizing</span>
          </button>
        </div>
      </div>

      {/* Product Details Content */}
      <div className="p-2 sm:p-4 flex-1 flex flex-col justify-between space-y-1.5 sm:space-y-3">
        <div>
          {/* Category & Compact Mobile Rating Row */}
          <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[11px] text-slate-500 font-semibold mb-0.5 sm:mb-1">
            <span className="uppercase tracking-wider text-amber-700 font-bold truncate">{categoryLabel}</span>
            <span className="hidden sm:inline flex-shrink-0">{product.gender}</span>
            <span className="sm:hidden inline-flex items-center text-amber-500 font-bold flex-shrink-0">
              <Star className="w-2.5 h-2.5 fill-amber-500 mr-0.5" />
              <span className="text-slate-800">{product.rating}</span>
            </span>
          </div>

          {/* Title */}
          <h3 className="font-display text-xs sm:text-base font-bold text-slate-900 uppercase tracking-tight group-hover:text-amber-700 transition-colors line-clamp-1">
            {product.name}
          </h3>

          {/* Tagline (shown on tablet/desktop to keep 4 mobile cards visible together) */}
          <p className="hidden sm:block text-xs text-slate-500 line-clamp-1 mt-0.5">
            {product.tagline}
          </p>

          {/* Desktop/Tablet Rating */}
          <div className="hidden sm:flex items-center gap-1 mt-2 text-xs">
            <div className="flex items-center text-amber-500">
              <Star className="w-3.5 h-3.5 fill-amber-500" />
              <span className="font-bold ml-1 text-slate-800">{product.rating}</span>
            </div>
            <span className="text-slate-400 text-[11px]">({product.reviewsCount} reviews)</span>
          </div>
        </div>

        {/* Color Swatches */}
        {product.colors && product.colors.length > 1 && (
          <div className="flex items-center gap-1 sm:gap-1.5 pt-0.5 sm:pt-1">
            {product.colors.slice(0, 5).map((color, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedColor(color);
                  if (color?.image) {
                    const matchIdx = galleryImages.indexOf(color.image);
                    if (matchIdx >= 0) scrollToPhoto(matchIdx);
                  }
                }}
                title={color.name}
                className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full border transition-transform ${
                  selectedColor?.name === color.name
                    ? 'ring-2 ring-amber-500 scale-125 border-white shadow'
                    : 'border-stone-300 hover:scale-110'
                }`}
                style={{ backgroundColor: color.hex }}
              />
            ))}
            <span className="hidden sm:inline text-[10px] text-slate-500 ml-1 truncate max-w-[120px]">
              {selectedColor?.name}
            </span>
          </div>
        )}

        {/* Quick Size Selector on Card */}
        {product.sizes && product.sizes.length > 0 && (
          <div className="flex items-center gap-1 flex-wrap pt-0.5">
            <span className="hidden sm:inline text-[10px] font-bold text-slate-400 mr-0.5">Size:</span>
            {product.sizes.slice(0, 4).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSize(sz);
                }}
                className={`px-1 sm:px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-bold border transition-colors ${
                  selectedSize === sz
                    ? 'bg-[#0b1324] text-amber-300 border-[#0b1324]'
                    : 'bg-stone-100 text-slate-600 border-stone-200 hover:border-amber-400'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        )}

        {/* Price & Action Row */}
        <div className="pt-1.5 sm:pt-2.5 border-t border-stone-200/80 space-y-1.5 sm:space-y-2.5">
          <div className="flex items-baseline justify-between gap-1 sm:gap-2">
            <div className="min-w-0">
              <div className="flex items-baseline gap-1 sm:gap-1.5">
                <span className="text-sm sm:text-lg font-extrabold text-slate-950 font-display">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.originalPrice && (
                  <span className="text-[10px] sm:text-xs text-slate-400 line-through">
                    ₹{product.originalPrice.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              {isOutOfStock ? (
                <span className="text-[9px] sm:text-[10px] text-red-600 font-bold block truncate">
                  Out of Stock
                </span>
              ) : isLowStock ? (
                <span className="text-[9px] sm:text-[10px] text-amber-700 font-bold block truncate">
                  Only {stockQty} left!
                </span>
              ) : (
                <span className="text-[9px] sm:text-[10px] text-emerald-700 font-semibold block truncate">
                  <span className="sm:hidden">In Stock</span>
                  <span className="hidden sm:inline">In Stock • Ready to Dispatch</span>
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1 sm:gap-2">
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={isOutOfStock}
              className={`py-1.5 sm:py-2 px-1 sm:px-2.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold transition-all flex items-center justify-center gap-1 border ${
                isOutOfStock
                  ? 'bg-stone-100 text-slate-400 cursor-not-allowed border-stone-200'
                  : isAdded
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-stone-100 hover:bg-stone-200 text-slate-900 border-stone-300 active:scale-95'
              }`}
              title={isOutOfStock ? 'Currently out of stock' : 'Add to Kit Bag'}
            >
              {isOutOfStock ? (
                <span className="text-[10px] sm:text-[11px]">Sold Out</span>
              ) : isAdded ? (
                <>
                  <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span className="sm:hidden">Add</span>
                  <span className="hidden sm:inline">Add Bag</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDirectBuy}
              disabled={isOutOfStock}
              className={`py-1.5 sm:py-2 px-1 sm:px-2.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-extrabold transition-all flex items-center justify-center gap-1 shadow-sm ${
                isOutOfStock
                  ? 'bg-stone-100 text-slate-400 cursor-not-allowed border border-stone-200'
                  : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 active:scale-95'
              }`}
              title={isOutOfStock ? 'Currently out of stock' : 'Buy this item directly'}
            >
              <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-slate-950" />
              <span className="sm:hidden">Buy</span>
              <span className="hidden sm:inline">Buy Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
