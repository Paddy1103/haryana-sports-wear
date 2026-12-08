import React from 'react';
import { X, Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function WishlistModal({ isOpen, onClose }) {
  const { wishlist, toggleWishlist, addToCart, setQuickViewProduct, products } = useCart();

  if (!isOpen) return null;

  const wishlistedProducts = (products || []).filter(p => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div 
        className="relative bg-brand-surface border border-brand-border rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-brand-border bg-brand-dark flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500 fill-red-500" />
            <h2 className="font-display text-lg font-bold text-white uppercase tracking-wider">
              Saved Gear ({wishlistedProducts.length})
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 max-h-[70vh] overflow-y-auto space-y-3">
          {wishlistedProducts.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <Heart className="w-12 h-12 text-slate-600 mx-auto" />
              <p className="font-display text-base text-white font-bold uppercase">Your Wishlist is Empty</p>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Explore our combat and athletic wear catalog and save items for your tournament season.
              </p>
            </div>
          ) : (
            wishlistedProducts.map(prod => (
              <div 
                key={prod.id}
                className="bg-brand-card/80 border border-brand-border rounded-2xl p-3 flex items-center justify-between gap-3"
              >
                <div 
                  onClick={() => {
                    setQuickViewProduct(prod);
                    onClose();
                  }}
                  className="flex items-center gap-3 cursor-pointer min-w-0"
                >
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-16 h-16 object-cover rounded-xl bg-slate-900 flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-[10px] text-amber-400 font-bold uppercase">{prod.sport}</span>
                    <h4 className="font-display text-sm font-bold text-white uppercase truncate">
                      {prod.name}
                    </h4>
                    <p className="text-xs font-bold text-brand-gold">
                      ₹{prod.price} <span className="text-slate-500 font-normal line-through text-[10px]">₹{prod.originalPrice}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      addToCart(prod, prod.sizes[0], prod.colors ? prod.colors[0] : null, 1);
                      toggleWishlist(prod.id);
                    }}
                    className="px-3 py-2 bg-brand-orange hover:bg-orange-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Move to Bag</span>
                  </button>

                  <button
                    onClick={() => toggleWishlist(prod.id)}
                    className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {wishlistedProducts.length > 0 && (
          <div className="p-4 bg-brand-dark border-t border-brand-border text-right">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl"
            >
              Continue Browsing
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
