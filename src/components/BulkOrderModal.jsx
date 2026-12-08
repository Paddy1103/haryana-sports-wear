import React, { useState } from 'react';
import { 
  X, 
  Users, 
  Calculator, 
  Award, 
  CheckCircle2, 
  Building2, 
  Phone, 
  Mail, 
  Sparkles,
  Shield,
  Plane,
  MessageSquare
} from 'lucide-react';
import { useCart, OFFICIAL_PHONE } from '../context/CartContext';

export default function BulkOrderModal() {
  const { isBulkModalOpen, setIsBulkModalOpen } = useCart();

  const [units, setUnits] = useState(30);
  const [gearType, setGearType] = useState('IAF Air Warriors PT Kits & Shorts');
  const [teamName, setTeamName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isBulkModalOpen) return null;

  // Tiered bulk discount
  let discountPercent = 15;
  if (units >= 50) {
    discountPercent = 35;
  } else if (units >= 25) {
    discountPercent = 25;
  }

  const basePricePerUnit = 1199;
  const unitDiscount = (basePricePerUnit * discountPercent) / 100;
  const effectivePricePerUnit = Math.round(basePricePerUnit - unitDiscount);
  const estimatedTotal = effectivePricePerUnit * units;
  const totalSavings = Math.round(unitDiscount * units);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleClose = () => {
    setIsBulkModalOpen(false);
    setSubmitted(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      
      <div 
        className="relative bg-brand-surface border border-brand-border rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-brand-border bg-brand-dark flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-brand-gold flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white uppercase tracking-wider">
                BULK & CUSTOM ORDERS DESK
              </h2>
              <p className="text-[11px] text-amber-400 font-semibold">
                Near Halwara Airforce Station, Ludhiana (141106) • hrsportswear23@gmail.com
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border-2 border-emerald-500">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="font-display text-2xl font-extrabold text-white uppercase">
              BULK ORDER INQUIRY RECEIVED!
            </h3>
            <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
              Thank you, <strong>{contactName || 'Customer'}</strong>. Our Haryana Sports Wear team will contact you at <strong>{contactPhone || 'your contact'}</strong> with special wholesale pricing, customization options, and sample details.
            </p>
            <div className="p-4 bg-brand-dark rounded-2xl border border-brand-border text-xs text-slate-300 max-w-sm mx-auto space-y-1">
              <p className="font-bold text-amber-300">Haryana Sports Wear Store Desk:</p>
              <p className="text-slate-300">Guard room, Near Halwara Airforce station, Ludhiana - 141106</p>
              <p className="text-emerald-400 font-mono">Mail: hrsportswear23@gmail.com</p>
              <p className="text-slate-300">Phone: +91 94169 39441</p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
              <a
                href={`https://wa.me/91${OFFICIAL_PHONE}?text=${encodeURIComponent(`*BULK ORDER QUOTE - HARYANA SPORTS WEAR*\nTeam/Org: ${teamName}\nContact: ${contactName} (${contactPhone})\nCategory: ${gearType}\nQuantity: ${units} Units (${discountPercent}% Bulk Discount)\nEstimated Total: ₹${estimatedTotal.toLocaleString('en-IN')}`)}`}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5 shadow-md"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Send Bulk Quote on WhatsApp</span>
              </a>
              <button
                onClick={handleClose}
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-colors"
              >
                Close Window
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Interactive Bulk Discount Calculator */}
            <div className="bg-brand-dark rounded-2xl p-5 border border-brand-border space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-300 uppercase flex items-center gap-1.5">
                  <Calculator className="w-4 h-4 text-amber-400" />
                  <span>Interactive Bulk Volume Calculator</span>
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-black border border-emerald-500/30">
                  {discountPercent}% BULK SAVINGS
                </span>
              </div>

              {/* Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Uniform Quantity:</span>
                  <strong className="text-white text-sm font-display">{units} Units</strong>
                </div>
                <input
                  type="range"
                  min="10"
                  max="200"
                  step="5"
                  value={units}
                  onChange={(e) => setUnits(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>10 Units (15% Off)</span>
                  <span>25 Units (25% Off)</span>
                  <span>50+ Units (35% Off + Custom Printing)</span>
                </div>
              </div>

              {/* Estimate calculation */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-brand-border text-center text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] block">Unit Price (Discounted)</span>
                  <strong className="text-white font-mono">₹{effectivePricePerUnit}</strong>
                  <span className="text-slate-500 line-through text-[10px] block">₹{basePricePerUnit}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">Total Estimated Cost</span>
                  <strong className="text-brand-gold font-mono text-sm">₹{estimatedTotal.toLocaleString('en-IN')}</strong>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">Total Savings</span>
                  <strong className="text-emerald-400 font-mono text-sm">₹{totalSavings.toLocaleString('en-IN')}</strong>
                </div>
              </div>
            </div>

            {/* Inquire Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Organisation / Academy / Team Name
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sports Club / Unit / Academy"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-brand-dark border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-brand-gold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Contact Person Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-3 py-2 bg-brand-dark border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Contact Phone / WhatsApp
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="tel"
                      required
                      placeholder="+91 94169 xxxxx"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-brand-dark border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-brand-gold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Uniform Category
                  </label>
                  <select
                    value={gearType}
                    onChange={(e) => setGearType(e.target.value)}
                    className="w-full px-3 py-2 bg-brand-dark border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-brand-gold cursor-pointer"
                  >
                    <option>IAF Air Warriors PT Kits & Shorts</option>
                    <option>Army Olive Green Tracksuits</option>
                    <option>Tactical Flight Bomber Jackets</option>
                    <option>Navy Fleet & Maritime Singlets</option>
                    <option>Custom Team Match Jerseys</option>
                  </select>
                </div>
              </div>

              <div className="p-2.5 bg-brand-dark/60 rounded-xl border border-brand-border text-[11px] text-slate-400 flex items-center justify-between">
                <span>Direct Inquiries:</span>
                <span className="text-amber-300 font-mono font-bold">hrsportswear23@gmail.com</span>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-500 text-slate-950 font-display text-sm uppercase font-extrabold tracking-wider rounded-xl shadow-lg shadow-amber-500/20 hover:opacity-95 transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Submit Bulk Order Inquiry</span>
              </button>
            </form>

          </div>
        )}

      </div>

    </div>
  );
}
