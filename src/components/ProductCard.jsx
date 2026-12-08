import React, { useState, useEffect } from 'react';
import { Heart, ShoppingBag, Eye, Star, Check, Video } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useCart();
  
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || null);
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || 'L');
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    setSelectedColor(product.colors?.[0] || null);
    setSelectedSize(product.sizes?.[0] || 'L');
  }, [product.id, product.image, product.colors, product.sizes]);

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

  return (
    <div 
      onClick={() => setQuickViewProduct(product)}
      className="group relative bg-brand-surface border border-brand-border rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:border-amber-500/40 hover:-translate-y-1 transition-all duration-300 flex flex-col cursor-pointer"
    >
      {/* Media Box */}
      <div className="relative aspect-[4/4.2] overflow-hidden bg-slate-900">
        <img
          src={selectedColor?.image || product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />

        {/* Gradient Shadow */}
        <div className="absolute inset-0 bg-gradient-to-t from-brand-surface via-transparent to-black/30" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
          {product.badge && (
            <span className="bg-brand-orange text-white text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-md">
              {product.badge}
            </span>
          )}
          {product.discount && (
            <span className="bg-amber-500/90 text-black text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded shadow">
              {product.discount}
            </span>
          )}
          {product.videoUrl && (
            <span className="bg-black/80 backdrop-blur-md text-amber-300 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow flex items-center gap-1 border border-amber-400/40">
              <Video className="w-3 h-3 text-amber-400" />
              <span>Video</span>
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className="absolute top-3 right-3 p-2 rounded-xl bg-brand-dark/70 backdrop-blur-md text-white hover:text-red-500 hover:bg-brand-dark transition-colors shadow-lg"
          aria-label="Toggle Wishlist"
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
        </button>

        {/* Quick View Floating Button */}
        <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hidden sm:flex items-center justify-center">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            className="w-full py-2 bg-brand-dark/90 backdrop-blur-md border border-brand-border text-xs font-bold text-white rounded-xl hover:bg-brand-card hover:border-amber-400 flex items-center justify-center gap-1.5 shadow-xl transition-all"
          >
            <Eye className="w-3.5 h-3.5 text-brand-gold" />
            <span>Quick Specs & Sizing</span>
          </button>
        </div>
      </div>

      {/* Product Details Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        
        <div>
          {/* Category & Sport Row */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold mb-1">
            <span className="uppercase tracking-wider text-amber-400 font-bold">{product.sport}</span>
            <span>{product.gender}</span>
          </div>

          {/* Title */}
          <h3 className="font-display text-base font-bold text-white uppercase tracking-tight group-hover:text-amber-300 transition-colors line-clamp-1">
            {product.name}
          </h3>

          {/* Tagline */}
          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
            {product.tagline}
          </p>

          {/* Rating */}
          <div className="flex items-center gap-1 mt-2 text-xs">
            <div className="flex items-center text-amber-400">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span className="font-bold ml-1 text-slate-100">{product.rating}</span>
            </div>
            <span className="text-slate-500 text-[11px]">({product.reviewsCount} reviews)</span>
          </div>
        </div>

        {/* Color Swatches */}
        {product.colors && product.colors.length > 1 && (
          <div className="flex items-center gap-1.5 pt-1">
            {product.colors.map((color, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedColor(color);
                }}
                title={color.name}
                className={`w-4 h-4 rounded-full border transition-transform ${
                  selectedColor?.name === color.name 
                    ? 'ring-2 ring-brand-gold scale-125 border-white' 
                    : 'border-slate-600 hover:scale-110'
                }`}
                style={{ backgroundColor: color.hex }}
              />
            ))}
            <span className="text-[10px] text-slate-400 ml-1 truncate max-w-[120px]">
              {selectedColor?.name}
            </span>
          </div>
        )}

        {/* Price & Action Row */}
        <div className="pt-2 border-t border-brand-border/60 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-bold text-white font-display">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-slate-500 line-through">
                  ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            {isOutOfStock ? (
              <span className="text-[10px] text-red-400 font-bold block">
                Out of Stock
              </span>
            ) : isLowStock ? (
              <span className="text-[10px] text-amber-400 font-bold block">
                Only {stockQty} left in stock!
              </span>
            ) : (
              <span className="text-[10px] text-emerald-400 font-semibold block">
                In Stock • Ready to Dispatch
              </span>
            )}
          </div>

          <button
            onClick={handleQuickAdd}
            disabled={isOutOfStock}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md ${
              isOutOfStock
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-brand-border'
                : isAdded 
                ? 'bg-emerald-600 text-white' 
                : 'bg-brand-orange hover:bg-orange-500 text-white active:scale-95'
            }`}
            title={isOutOfStock ? 'Currently out of stock' : 'Quick add to cart'}
          >
            {isOutOfStock ? (
              <span className="text-[11px]">Sold Out</span>
            ) : isAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Add</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
