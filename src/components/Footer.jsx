import React from 'react';
import {
  Mail,
  MapPin,
  MessageSquare,
  ShieldCheck
} from 'lucide-react';
import { useCart, OFFICIAL_PHONE } from '../context/CartContext';

export default function Footer({ onNavigate }) {
  const { setIsOrderTrackingOpen, openAuthModal, user, isAdmin, setIsAdminModalOpen } = useCart();

  return (
    <footer className="bg-[#0b1324] bg-gradient-to-r from-[#FF9933]/12 via-[#0b1324] to-[#138808]/12 text-slate-400 text-xs">
      {/* Top Tricolour Defence Ribbon */}
      <div className="grid grid-cols-3 h-1 w-full">
        <div className="bg-[#FF9933]" />
        <div className="bg-white" />
        <div className="bg-[#138808]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand & Official Contact */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-[#FF9933] shadow-md flex-shrink-0 bg-slate-900">
                <img src="/logo.jpg" alt="Haryana Sports Wear Logo" className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg font-bold tracking-tight text-white uppercase">
                    HARYANA <span className="text-[#FF9933]">SPORTS WEAR</span>
                  </span>
                  <span className="inline-flex h-3.5 w-1.5 flex-col rounded-sm overflow-hidden">
                    <span className="flex-1 bg-[#FF9933]" />
                    <span className="flex-1 bg-white" />
                    <span className="flex-1 bg-[#138808]" />
                  </span>
                </div>
                <p className="text-[11px] text-amber-300 font-semibold italic">
                  Our Word — Quality Is Our Motto
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-300 space-y-1.5 pt-1">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-brand-orange flex-shrink-0 mt-0.5" />
                <span>Guard room, Near Halwara Airforce station, Ludhiana, Punjab - 141106</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <a href="mailto:hrsportswear23@gmail.com" className="hover:text-white font-mono underline decoration-amber-400">
                  hrsportswear23@gmail.com
                </a>
              </p>
              <p className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <a
                  href={`https://wa.me/91${OFFICIAL_PHONE}?text=Hello%20Haryana%20Sports%20Wear,%20I%20have%20an%20inquiry`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-400 font-mono font-bold hover:underline"
                >
                  WhatsApp: +91 {OFFICIAL_PHONE}
                </a>
              </p>
            </div>
          </div>

          {/* Product Categories */}
          <div className="space-y-2.5">
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Products
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button onClick={() => onNavigate('catalog')} className="hover:text-amber-400 transition-colors">
                  All Products
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('airforce')} className="hover:text-amber-400 transition-colors">
                  Air Force Apparel
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('army')} className="hover:text-amber-400 transition-colors">
                  Army Uniforms &amp; PT
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('navy')} className="hover:text-amber-400 transition-colors">
                  Navy Apparel
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('tracksuits')} className="hover:text-amber-400 transition-colors">
                  Tracksuits &amp; Warmups
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Actions */}
          <div className="space-y-2.5">
            <h4 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Orders &amp; Support
            </h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button onClick={() => setIsOrderTrackingOpen(true)} className="hover:text-amber-400 transition-colors">
                  Track My Order &amp; Payment
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('wishlist')} className="hover:text-amber-400 transition-colors">
                  Saved Wishlist
                </button>
              </li>
              {!user?.isLoggedIn && (
                <li>
                  <button onClick={() => openAuthModal('customer')} className="hover:text-amber-400 transition-colors">
                    Login via Mobile OTP
                  </button>
                </li>
              )}
              <li className="pt-1 text-[11px] text-emerald-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Prepaid UPI Only (0% Extra Fee)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-brand-border/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>© {new Date().getFullYear()} Haryana Sports Wear. Halwara, Ludhiana, Punjab 141106.</span>
          <div className="flex items-center gap-3">
            <a
              href="/privacy.html"
              className="text-slate-400 hover:text-amber-300 transition-colors"
            >
              Privacy Policy
            </a>
            <span>•</span>
            <button
              type="button"
              onClick={() => (isAdmin ? setIsAdminModalOpen(true) : openAuthModal('admin'))}
              className={
                isAdmin
                  ? 'text-red-400 hover:text-red-300 font-bold transition-colors'
                  : 'text-slate-400 hover:text-amber-300 font-semibold transition-colors'
              }
            >
              {isAdmin ? 'Logged in as Admin' : 'Store Admin'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
