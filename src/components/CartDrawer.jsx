import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  ShoppingBag, 
  ArrowRight, 
  Tag, 
  Truck, 
  Check, 
  ShieldCheck, 
  Sparkles,
  Percent
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    totalItemsCount,
    cartSubtotal,
    cartOriginalTotal,
    couponDiscount,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    couponError,
    shippingCost,
    freeShippingThreshold,
    freeShippingDifference,
    finalTotal,
    totalSavings,
    setIsCheckoutOpen,
    requireAuth,
    products,
    couponsEnabled,
    activeCoupons
  } = useCart();

  const [couponInput, setCouponInput] = useState('');

  if (!isCartOpen) return null;

  const handleApplyCoupon = (codeToApply) => {
    const code = codeToApply || couponInput;
    if (applyCoupon(code)) {
      setCouponInput('');
    }
  };

  const handleProceedToCheckout = () => {
    requireAuth(() => {
      setIsCartOpen(false);
      setIsCheckoutOpen(true);
    });
  };

  const freeShippingPercent = Math.min(100, Math.round((cartSubtotal / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden touch-pinch-zoom overscroll-none animate-modal-fade">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/85"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-[calc(100vw-1.5rem)] sm:w-screen max-w-md bg-brand-surface border-l border-brand-border flex flex-col h-[100dvh] shadow-2xl animate-drawer-left">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-brand-border flex items-center justify-between bg-brand-dark/60">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-brand-gold" />
              <h2 className="font-display text-lg font-bold text-white uppercase tracking-wide">
                Athletic Gear Bag
              </h2>
              <span className="bg-brand-orange text-white text-[11px] font-extrabold px-2 py-0.5 rounded-full">
                {totalItemsCount}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="px-3 py-1.5 min-h-[36px] flex items-center justify-center gap-1.5 rounded-full bg-slate-800 hover:bg-red-600 text-white border border-white/25 transition-colors flex-shrink-0 text-xs font-bold shadow"
              aria-label="Close cart"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>

          {/* Free Shipping Meter */}
          <div className="px-5 py-3 bg-slate-900/90 border-b border-brand-border text-xs">
            {freeShippingDifference > 0 ? (
              <div>
                <div className="flex items-center justify-between text-slate-300 font-medium mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-amber-400" />
                    <span>Add <strong className="text-brand-gold">₹{freeShippingDifference}</strong> for FREE Shipping</span>
                  </span>
                  <span className="font-bold text-slate-400">{freeShippingPercent}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-brand-orange to-brand-gold transition-all duration-300"
                    style={{ width: `${freeShippingPercent}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <Check className="w-4 h-4" />
                <span>You unlocked FREE Express Delivery Across India! 🚚</span>
              </div>
            )}
          </div>

          {/* Cart Item List */}
          <div
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y-zoom p-4 sm:p-5 space-y-4"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {cart.length === 0 ? (
              <div className="py-20 text-center space-y-3">
                <ShoppingBag className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="font-display text-lg text-white font-bold uppercase">Your Bag Is Empty</p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Browse our catalogue to add sportswear and uniforms to your bag.
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="mt-2 px-6 py-2.5 bg-brand-orange text-white text-xs font-bold rounded-xl hover:bg-orange-500 transition-colors shadow-lg"
                >
                  Browse Haryana Sports Wear
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div 
                  key={item.itemKey}
                  className="bg-brand-card/80 border border-brand-border rounded-2xl p-3.5 flex gap-3 relative group"
                >
                  {/* Thumbnail */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded-xl bg-slate-900 border border-brand-border flex-shrink-0"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-display text-sm font-bold text-white uppercase truncate">
                          {item.name}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.itemKey)}
                          className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Custom Details Pill */}
                      {item.isCustom && item.customDetails && (
                        <div className="mt-1 bg-amber-500/10 border border-amber-500/30 rounded-lg p-1.5 text-[10px] text-amber-200">
                          <span className="font-bold">Player:</span> {item.customDetails.playerName} #{item.customDetails.playerNumber} • {item.customDetails.teamName}
                        </div>
                      )}

                      {/* Size & Color */}
                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                        <span>Size: <strong className="text-slate-200">{item.size}</strong></span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color.hex }} />
                          <span className="text-slate-300">{item.color.name}</span>
                        </span>
                      </div>
                    </div>

                    {/* Price & Quantity Controls */}
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-brand-border/60">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-bold text-white font-display">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                        {item.originalPrice && (
                          <span className="text-[11px] text-slate-500 line-through">
                            ₹{(item.originalPrice * item.quantity).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>

                      {/* Quantity Stepper */}
                      <div className="flex items-center bg-brand-dark border border-brand-border rounded-lg text-xs">
                        <button
                          onClick={() => updateQuantity(item.itemKey, -1)}
                          className="px-2 py-1 text-slate-400 hover:text-white font-bold"
                        >
                          -
                        </button>
                        <span className="px-2 font-bold text-white">{item.quantity}</span>
                        <button
                          onClick={() => {
                            const prod = (products || []).find(p => p.id === item.id);
                            const maxStock = item.isCustom ? 999 : Number(prod?.stockQuantity ?? 25);
                            if (item.quantity < maxStock) {
                              updateQuantity(item.itemKey, 1);
                            }
                          }}
                          className="px-2 py-1 text-slate-400 hover:text-white font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>

          {/* Bottom Footer Checkout Area */}
          {cart.length > 0 && (
            <div className="p-5 bg-brand-dark border-t border-brand-border space-y-4">
              
              {/* Coupon Section (Shown only when Admin enables Coupons & active coupons exist) */}
              {couponsEnabled && (activeCoupons.length > 0 || appliedCoupon) && (
              <div>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-2.5 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-xs text-emerald-300">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-emerald-400" />
                      <div>
                        <p className="font-bold">{appliedCoupon.code} Applied!</p>
                        <p className="text-[10px] text-emerald-400/80">{appliedCoupon.description}</p>
                      </div>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-xs font-bold text-red-400 hover:text-red-300 underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder={`Coupon: ${activeCoupons[0]?.code || 'Enter code'}`}
                        className="flex-1 px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white uppercase focus:outline-none focus:border-brand-gold"
                      />
                      <button
                        onClick={() => handleApplyCoupon()}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl border border-brand-border transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && (
                      <p className="text-[11px] text-red-400 mt-1 font-medium">{couponError}</p>
                    )}

                    {/* Active Store Coupon Suggestions */}
                    {activeCoupons.length > 0 && (
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap text-[10px]">
                        <span className="text-slate-400">Available:</span>
                        {activeCoupons.map(cp => (
                          <button
                            key={cp.code}
                            onClick={() => handleApplyCoupon(cp.code)}
                            title={cp.description}
                            className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold hover:bg-amber-500/20"
                          >
                            {cp.code}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
              )}

              {/* Price Calculation Breakdown */}
              <div className="space-y-1.5 text-xs text-slate-300 pt-2 border-t border-brand-border/60">
                <div className="flex justify-between">
                  <span>Bag Subtotal:</span>
                  <span className="font-semibold text-white">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                </div>

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span>Coupon Discount:</span>
                    <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Shipping (India):</span>
                  <span>
                    {shippingCost === 0 ? (
                      <strong className="text-emerald-400 uppercase">FREE</strong>
                    ) : (
                      `₹${shippingCost}`
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-sm font-display font-extrabold text-white pt-2 border-t border-brand-border">
                  <span>TOTAL AMOUNT:</span>
                  <span className="text-lg text-brand-gold font-bold">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>

                {totalSavings > 0 && (
                  <div className="text-center py-1 bg-amber-500/10 rounded-lg text-[11px] text-amber-300 font-bold border border-amber-500/20">
                    🎉 You are saving ₹{totalSavings.toLocaleString('en-IN')} on this order!
                  </div>
                )}
              </div>

              {/* Checkout Button */}
              <button
                onClick={handleProceedToCheckout}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-orange via-amber-600 to-brand-gold text-white font-display text-base uppercase font-bold tracking-wider shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.99] transition-all"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>SSL Encrypted Checkout • Haryana Sports Wear Priority Dispatch</span>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}
