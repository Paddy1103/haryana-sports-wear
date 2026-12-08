import React, { useState } from 'react';
import { 
  Shield, 
  Truck, 
  RotateCcw, 
  Award, 
  CheckCircle2, 
  Mail, 
  Phone, 
  MapPin, 
  Plane,
  Anchor,
  Check,
  MessageSquare
} from 'lucide-react';
import { useCart, OFFICIAL_PHONE } from '../context/CartContext';

export default function Footer({ onNavigate, onOpenCustomizer }) {
  const { setIsOrderTrackingOpen, setIsBulkModalOpen } = useCart();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => {
        setEmail('');
      }, 3000);
    }
  };

  return (
    <footer className="bg-brand-dark border-t border-brand-border/60 text-slate-400 text-xs">
      
      {/* 4 Military Guarantees Strip */}
      <div className="border-b border-brand-border/60 bg-brand-surface/40 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-brand-gold flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-white uppercase text-xs">Tri-Services Standard</p>
                <p className="text-[11px] text-slate-400">Army • Air Force • Navy</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center flex-shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-white uppercase text-xs">Base & Cantt Dispatch</p>
                <p className="text-[11px] text-slate-400">Priority military logistics</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center flex-shrink-0">
                <Plane className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-white uppercase text-xs">Haryana Sports Wear</p>
                <p className="text-[11px] text-slate-400">Guard room, Ludhiana 141106</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center flex-shrink-0">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-white uppercase text-xs">7-Day Fit Guarantee</p>
                <p className="text-[11px] text-slate-400">Quick size exchange</p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          
          {/* Brand Manifesto & Halwara Base Contact */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-amber-400 shadow-md flex-shrink-0 bg-slate-900">
                <img src="/logo.jpg" alt="Haryana Sports Wear Logo" className="w-full h-full object-cover" />
              </div>
              <div>
                <span className="font-display text-xl font-bold tracking-tight text-white uppercase">
                  HARYANA <span className="text-amber-400">SPORTS WEAR</span>
                </span>
                <p className="text-[9px] tracking-widest text-emerald-400 font-extrabold uppercase">
                  DEFENCE UNIFORMS • ARMY • AIR FORCE • NAVY
                </p>
                <p className="text-[11px] text-amber-300 font-semibold italic mt-0.5">
                  Our Word — Quality Is Our Motto
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed max-w-sm">
              Quality suppliers and manufacturers of defence uniforms, athletic sportswear, physical training (PT) wear, tracksuits, and flight bomber jackets. Dedicated to serving defence personnel and sports enthusiasts.
            </p>

            <div className="text-xs text-slate-300 space-y-2 pt-1">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-brand-orange flex-shrink-0 mt-0.5" />
                <span><strong>Facility:</strong> Guard room, Near Halwara Airforce station, Ludhiana, Punjab - 141106</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span><strong>Official Mail:</strong> <a href="mailto:hrsportswear23@gmail.com" className="hover:text-white font-mono underline decoration-amber-400">hrsportswear23@gmail.com</a></span>
              </p>
              <p className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>
                  <strong>Official WhatsApp / Call:</strong>{' '}
                  <a 
                    href={`https://wa.me/91${OFFICIAL_PHONE}?text=Hello%20Haryana%20Sports%20Wear,%20I%20have%20an%20inquiry%20regarding%20Defence%20Uniforms`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="text-emerald-400 font-mono font-bold hover:underline"
                  >
                    +91 {OFFICIAL_PHONE}
                  </a>
                </span>
              </p>
            </div>
          </div>

          {/* Column 1: Armed Forces Branches */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Service Branches
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('airforce')} className="hover:text-amber-400 transition-colors">
                  Indian Air Force (IAF Gear)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('army')} className="hover:text-amber-400 transition-colors">
                  Indian Army (OG Tracksuits & PT)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('navy')} className="hover:text-amber-400 transition-colors">
                  Indian Navy (Fleet & Maritime)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-amber-400 transition-colors">
                  Garud & Ghatak Commando Gear
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-amber-400 transition-colors">
                  Tri-Services Physical Speed Shoes
                </button>
              </li>
            </ul>
          </div>

          {/* Column 2: Tactical & Squadron Services */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Custom & Tactical
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={onOpenCustomizer} className="text-amber-300 font-bold hover:text-amber-200 transition-colors flex items-center gap-1">
                  <span>Custom Jersey & Kit Builder</span>
                  <span className="text-[10px] bg-amber-500/20 px-1 rounded text-amber-300">CUSTOM</span>
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-amber-400 transition-colors">
                  Flight Bomber Jackets
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-amber-400 transition-colors">
                  Heavy Tactical Web Belts
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-amber-400 transition-colors">
                  Field Load Rucksacks
                </button>
              </li>
              <li>
                <button onClick={() => setIsOrderTrackingOpen(true)} className="hover:text-amber-400 transition-colors">
                  Track My Order & Payment
                </button>
              </li>
              <li>
                <button onClick={() => setIsBulkModalOpen(true)} className="hover:text-amber-400 transition-colors">
                  Bulk & Academy Orders
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('stores')} className="hover:text-amber-400 transition-colors">
                  Haryana Sports Wear Store
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Catalogue & Updates */}
          <div className="space-y-3">
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Catalogue & Updates
            </h4>
            <p className="text-[11px] text-slate-300">
              Get our latest product catalogue, updates on new arrivals, and special wholesale pricing.
            </p>

            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full pl-9 pr-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-gold"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-yellow-600 hover:to-amber-600 text-slate-950 font-extrabold text-xs rounded-xl transition-colors shadow-md flex items-center justify-center gap-1"
              >
                {subscribed ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Catalogue Sent to Email!</span>
                  </>
                ) : (
                  <span>Request Product Catalogue</span>
                )}
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Legal & Address Bar */}
        <div className="mt-12 pt-8 border-t border-brand-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <span>© {new Date().getFullYear()} Haryana Sports Wear. Guard room, Near Halwara Airforce station, Ludhiana, Punjab 141106.</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="hover:text-slate-300 cursor-pointer">Quality Sportswear</span>
            <span>•</span>
            <span className="hover:text-slate-300 cursor-pointer">Fast Dispatch</span>
            <span>•</span>
            <span className="hover:text-slate-300 cursor-pointer">Easy Size Exchange</span>
          </div>
        </div>

      </div>

    </footer>
  );
}
