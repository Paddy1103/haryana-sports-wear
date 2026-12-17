import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Package,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  IndianRupee,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { useCart, OFFICIAL_PHONE } from '../context/CartContext';

export default function OrderTrackingModal() {
  const {
    isOrderTrackingOpen,
    setIsOrderTrackingOpen,
    user,
    fetchMyOrders
  } = useCart();

  const [phoneInput, setPhoneInput] = useState('');
  const [orderNumberInput, setOrderNumberInput] = useState('');
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runLookup = useCallback(async (phoneToUse, orderNoToUse = '') => {
    setError('');
    setLoading(true);
    try {
      const found = await fetchMyOrders(phoneToUse, orderNoToUse);
      setResults(found);
      setHasSearched(true);
    } catch (err) {
      setError(err.message || 'Could not load orders.');
    } finally {
      setLoading(false);
    }
  }, [fetchMyOrders]);

  useEffect(() => {
    if (isOrderTrackingOpen && user?.isLoggedIn && user?.phone) {
      setPhoneInput(user.phone);
      runLookup(user.phone, '');
    }
  }, [isOrderTrackingOpen, user?.isLoggedIn, user?.phone, runLookup]);

  if (!isOrderTrackingOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    runLookup(phoneInput, orderNumberInput);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/90 flex items-end sm:items-center justify-center p-0 sm:p-6 touch-pinch-zoom overscroll-none animate-modal-fade"
      onClick={() => setIsOrderTrackingOpen(false)}
    >
      <div
        className="relative bg-brand-surface border border-brand-border rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[92dvh] sm:max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle Pill */}
        <div className="sm:hidden w-full flex justify-center pt-2 pb-1 bg-brand-dark flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-600/80" />
        </div>

        {/* Header */}
        <div className="flex-shrink-0 p-4 sm:p-5 border-b border-brand-border bg-brand-dark flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-brand-gold flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white uppercase tracking-wider">
                My Orders & Dispatch Tracker
              </h2>
              <p className="text-[11px] text-slate-400">
                Check prepaid UPI payment verification & live dispatch status
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOrderTrackingOpen(false)}
            className="px-3 py-1.5 min-h-[36px] flex items-center justify-center gap-1.5 rounded-full bg-slate-800 hover:bg-red-600 text-white border border-white/25 transition-colors flex-shrink-0 text-xs font-bold shadow"
            aria-label="Close Order Tracker"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>

        {/* Lookup Form */}
        <form onSubmit={handleSubmit} className="flex-shrink-0 p-4 sm:p-5 border-b border-brand-border bg-brand-dark/50 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="tel"
              maxLength={10}
              required
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="10-digit Mobile Number *"
              className="px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white font-mono focus:outline-none focus:border-amber-400"
            />
            <input
              type="text"
              value={orderNumberInput}
              onChange={(e) => setOrderNumberInput(e.target.value.toUpperCase())}
              placeholder="Order ID (Optional, e.g. HSW-...)"
              className="px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white font-mono focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow disabled:opacity-50"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{loading ? 'Checking...' : 'Find My Orders'}</span>
            </button>
          </div>

          {error && (
            <div className="p-2.5 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </form>

        {/* Results */}
        <div
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y-zoom p-4 sm:p-5 space-y-4"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {!hasSearched ? (
            <div className="py-12 text-center space-y-2">
              <Package className="w-10 h-10 text-slate-500 mx-auto" />
              <p className="text-xs text-slate-400">
                Enter your 10-digit mobile number above to view all orders placed with Haryana Sports Wear.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center space-y-2 bg-brand-dark/50 rounded-2xl border border-brand-border p-6">
              <Package className="w-10 h-10 text-slate-500 mx-auto" />
              <h4 className="text-sm font-bold text-white uppercase">No Orders Found</h4>
              <p className="text-xs text-slate-400">
                No orders matched mobile <span className="font-mono text-amber-300">+91 {phoneInput}</span>
                {orderNumberInput ? ` and order #${orderNumberInput}` : ''}.
              </p>
            </div>
          ) : (
            results.map((ord) => {
              const isVerified = (ord.paymentStatus || '').toLowerCase().includes('verified');
              return (
                <div
                  key={ord.orderNumber}
                  className="bg-brand-dark border border-brand-border rounded-2xl p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-brand-border/60">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-amber-400 text-sm">
                          #{ord.orderNumber}
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border inline-flex items-center gap-1 ${
                          isVerified
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        }`}>
                          {isVerified ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          <span>{ord.paymentStatus}</span>
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Ordered on {new Date(ord.date).toLocaleString('en-IN')}
                      </p>
                    </div>

                    <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-300 text-xs font-bold self-start sm:self-center">
                      {ord.status}
                    </span>
                  </div>

                  {/* Items */}
                  <div className="divide-y divide-brand-border/40">
                    {(ord.items || []).map((it, idx) => (
                      <div key={idx} className="py-1.5 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <img src={it.image} alt="" className="w-8 h-8 rounded object-cover bg-slate-800 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="font-semibold text-white truncate">{it.name}</p>
                            <p className="text-[10px] text-slate-400">
                              Size: {it.size} • Color: {it.color?.name || 'Standard'} • Qty: {it.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-white flex-shrink-0">
                          ₹{it.price * it.quantity}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Payment & Support Row */}
                  <div className="pt-2 border-t border-brand-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-slate-300 flex items-center gap-1">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
                        Paid: <strong className="text-white">₹{ord.finalTotal}</strong>
                      </span>
                      {ord.paymentDetails?.utrNumber && (
                        <span className="text-slate-400 font-mono text-[11px]">
                          UTR: <strong className="text-amber-300">{ord.paymentDetails.utrNumber}</strong>
                        </span>
                      )}
                    </div>

                    <a
                      href={`https://wa.me/91${OFFICIAL_PHONE}?text=${encodeURIComponent(`Hello Haryana Sports Wear, I want to check status of Order #${ord.orderNumber} (Mobile: ${phoneInput}).`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-bold text-[11px]"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Ask Store on WhatsApp</span>
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
