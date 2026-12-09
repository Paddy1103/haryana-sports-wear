import React from 'react';
import { ShieldCheck, ArrowDown, MapPin, Mail, Phone } from 'lucide-react';
import { OFFICIAL_PHONE } from '../context/CartContext';

export default function Hero({ onExploreCatalog }) {
  return (
    <section className="relative overflow-hidden py-6 sm:py-8 border-b border-amber-500/20 bg-gradient-to-b from-slate-900/45 via-slate-950/20 to-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-[11px] font-bold text-amber-300">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
              <span>Our Word — Quality Is Our Motto</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-display font-extrabold tracking-tight uppercase text-white">
              HARYANA <span className="text-amber-400">SPORTS WEAR</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto lg:mx-0">
              Defence Uniforms &amp; Tactical Sportswear (Air Force • Army • Navy • Physical Training).
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1 text-[11px] text-slate-400 pt-0.5">
              <span className="flex items-center gap-1 text-amber-300 font-medium">
                <MapPin className="w-3.5 h-3.5 text-brand-orange flex-shrink-0" />
                Guard room, Near Halwara Airforce station, Ludhiana (141106)
              </span>
              <a
                href={`https://wa.me/91${OFFICIAL_PHONE}?text=Hello%20Haryana%20Sports%20Wear,%20I%20have%20an%20inquiry`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-emerald-400 hover:underline font-mono font-bold"
              >
                <Phone className="w-3 h-3" />
                +91 {OFFICIAL_PHONE}
              </a>
              <a
                href="mailto:hrsportswear23@gmail.com"
                className="flex items-center gap-1 text-slate-300 hover:text-white font-mono"
              >
                <Mail className="w-3 h-3 text-amber-400" />
                hrsportswear23@gmail.com
              </a>
            </div>
          </div>

          <div className="flex items-center justify-center lg:justify-end flex-shrink-0">
            <button
              onClick={onExploreCatalog}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-yellow-400 hover:to-amber-400 text-slate-950 font-display text-sm uppercase font-extrabold tracking-wider shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all"
            >
              <span>Browse Products</span>
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
