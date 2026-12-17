import React from 'react';
import { ShieldCheck, ArrowDown, MapPin, Mail, Phone, Sparkles } from 'lucide-react';
import { OFFICIAL_PHONE } from '../context/CartContext';

export default function Hero({ onExploreCatalog }) {
  return (
    <section className="pt-5 sm:pt-7 pb-2">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1324] via-[#111b33] to-[#0d1629] border border-amber-500/30 shadow-2xl shadow-slate-900/20 px-6 py-7 sm:px-10 sm:py-9">
          {/* Subtle luxury ambient highlights */}
          <div className="absolute -top-20 -right-16 w-72 h-72 bg-amber-500/15 blur-[90px] rounded-full pointer-events-none" />
          <div className="absolute -bottom-24 -left-16 w-72 h-72 bg-emerald-500/10 blur-[90px] rounded-full pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/10 border border-amber-400/35 text-[11px] font-bold text-amber-300 tracking-wide">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span>Our Word — Quality Is Our Motto</span>
              </div>

              <div>
                <h1 className="text-3xl sm:text-5xl font-display font-extrabold tracking-tight uppercase text-white leading-none">
                  HARYANA <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500">SPORTS WEAR</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl mx-auto lg:mx-0 font-medium">
                  Premium Tracksuits, Jackets, PT Wear &amp; Athletic Sportswear crafted for peak performance and everyday comfort.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1 text-[11px]">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-amber-200 font-medium max-w-full text-left">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span className="break-words">Guard room, Near Halwara Airforce station, Ludhiana (141106)</span>
                </span>
                <a
                  href={`https://wa.me/91${OFFICIAL_PHONE}?text=Hello%20Haryana%20Sports%20Wear,%20I%20have%20an%20inquiry`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 font-mono font-bold transition-colors"
                >
                  <Phone className="w-3 h-3" />
                  +91 {OFFICIAL_PHONE}
                </a>
                <a
                  href="mailto:hrsportswear23@gmail.com"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:text-white font-mono transition-colors"
                >
                  <Mail className="w-3 h-3 text-amber-400" />
                  hrsportswear23@gmail.com
                </a>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-3 flex-shrink-0">
              <button
                onClick={onExploreCatalog}
                className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-display text-sm uppercase font-extrabold tracking-wider shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>Explore Collection</span>
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
