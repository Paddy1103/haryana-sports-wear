import React from 'react';
import { ShieldCheck, ArrowDown, MapPin, Mail, Phone, Sparkles } from 'lucide-react';
import { OFFICIAL_PHONE } from '../context/CartContext';

export default function Hero({ onExploreCatalog }) {
  return (
    <section className="pt-2 sm:pt-3 pb-1">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0b1324] via-[#111b33] to-[#0d1629] border border-amber-500/30 shadow-md px-3.5 py-2.5 sm:px-6 sm:py-3.5">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center justify-between sm:justify-start gap-2.5 min-w-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-base sm:text-2xl font-display font-extrabold tracking-tight uppercase text-white leading-none">
                    HARYANA <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500">SPORTS WEAR</span>
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/35 text-[9px] sm:text-[10px] font-bold text-amber-300">
                    <ShieldCheck className="w-3 h-3 text-amber-400 flex-shrink-0" />
                    <span>Quality Is Our Motto</span>
                  </span>
                </div>
                <p className="hidden sm:block text-xs text-slate-300 mt-1 font-medium truncate">
                  Premium Tracksuits, Jackets, PT Wear &amp; Athletic Sportswear • Guard room, Near Halwara Airforce station, Ludhiana (141106)
                </p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-2 flex-shrink-0 text-[11px]">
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
        </div>
      </div>
    </section>
  );
}
