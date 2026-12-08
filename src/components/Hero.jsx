import React from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  Flame, 
  Award, 
  Trophy, 
  CheckCircle2, 
  MapPin,
  Mail,
  Plane,
  Anchor,
  Compass
} from 'lucide-react';
import { CHAMPION_STATS } from '../data/products';

export default function Hero({ onExploreCatalog, onOpenCustomizer, onOpenStores }) {
  return (
    <div className="relative overflow-hidden pt-8 pb-16 lg:pt-14 lg:pb-24 border-b border-brand-border/40">
      {/* Ambient Military Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-amber-600/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute top-1/3 left-10 w-[300px] h-[300px] bg-emerald-700/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[350px] h-[350px] bg-sky-600/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Defence Copy & Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Top Military Station Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-surface border border-amber-500/40 shadow-lg shadow-amber-500/10 flex-wrap justify-center lg:justify-start">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Quality Sportswear & Defence Personnel Uniforms
              </span>
              <span className="bg-amber-400/20 text-amber-200 text-[10px] font-extrabold px-2 py-0.5 rounded">
                Halwara, Ludhiana (Punjab)
              </span>
            </div>

            {/* Main Headline */}
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-6xl xl:text-7xl font-display font-extrabold tracking-tight uppercase leading-[0.95] text-white">
                ENGINEERED FOR <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-500 to-emerald-400">THE BRAVE.</span>
                <br />
                BUILT FOR THE <span className="underline decoration-amber-400 decoration-4 underline-offset-8">NATION.</span>
              </h1>
              <p className="text-xl sm:text-2xl font-bold text-amber-300 font-display tracking-wide uppercase pt-1 flex items-center justify-center lg:justify-start gap-2">
                <span>ARMY</span>
                <span className="text-slate-500">•</span>
                <span>AIR FORCE</span>
                <span className="text-slate-500">•</span>
                <span>NAVY</span>
                <span className="text-slate-500">•</span>
                <span className="text-emerald-400">FITNESS & TRAINING</span>
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs sm:text-sm font-bold text-amber-200 tracking-wide">
                <ShieldCheck className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>Our Word — Quality Is Our Motto</span>
              </div>
            </div>

            {/* Base Location & Description */}
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Located at the <strong>Guard room, Near Halwara Airforce station, Ludhiana, Punjab (141106)</strong>, Haryana Sports Wear supplies premium physical training (PT) wear, tracksuits, flight bomber jackets, and high-performance athletic apparel to Air Force, Army, and Navy personnel and fitness enthusiasts across India.
            </p>

            {/* Contact quick strip */}
            <div className="p-3 rounded-xl bg-brand-surface/80 border border-brand-border text-xs text-slate-300 flex items-center justify-center lg:justify-start gap-4 flex-wrap">
              <span className="flex items-center gap-1.5 text-amber-300 font-semibold">
                <MapPin className="w-4 h-4 text-brand-orange" />
                Near Halwara Airforce Station, Ludhiana 141106
              </span>
              <span className="text-slate-500 hidden sm:inline">|</span>
              <a href="mailto:hrsportswear23@gmail.com" className="flex items-center gap-1.5 text-slate-200 hover:text-white font-mono">
                <Mail className="w-4 h-4 text-amber-400" />
                hrsportswear23@gmail.com
              </a>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onExploreCatalog}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-slate-950 font-display text-lg tracking-wider font-extrabold shadow-xl shadow-amber-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 group"
              >
                <span>EXPLORE CATALOGUE</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onOpenCustomizer}
                className="w-full sm:w-auto px-7 py-4 rounded-xl bg-brand-surface hover:bg-slate-800 text-amber-300 font-display text-lg tracking-wider font-bold border border-amber-500/40 hover:border-amber-300 shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>CUSTOM KIT & JERSEY BUILDER</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-slate-300">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Tri-Services BPET & PT Specs</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Tear-Proof 400D Military Weaves</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Priority Cantonment Logistics</span>
              </div>
            </div>

          </div>

          {/* Right Column: Hero Visual & Halwara Featured Spotlight */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Card Container */}
              <div className="relative rounded-3xl overflow-hidden border-2 border-amber-500/40 bg-gradient-to-b from-brand-surface to-brand-dark p-2 shadow-2xl shadow-amber-500/10">
                <div className="relative h-[430px] sm:h-[490px] rounded-2xl overflow-hidden group">
                  <img
                    src="https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=1000&auto=format&fit=crop"
                    alt="Halwara Air Force Flight Bomber Jacket"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/35 to-transparent" />

                  {/* Top Floating Badge */}
                  <div className="absolute top-4 left-4 flex items-center gap-2 bg-brand-dark/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-amber-500/40">
                    <Plane className="w-4 h-4 text-sky-400" />
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      Air Force Flight Edition
                    </span>
                  </div>

                  {/* Bottom Floating Info Box */}
                  <div className="absolute bottom-4 left-4 right-4 bg-brand-surface/95 backdrop-blur-md p-4 rounded-2xl border border-brand-border shadow-2xl">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-bold tracking-wider uppercase text-amber-300">
                        Top Rated Across Air Force Wings
                      </span>
                      <div className="flex items-center gap-1 text-xs text-amber-300 font-bold">
                        <span>★ 5.0</span>
                        <span className="text-slate-400 font-normal">(184 reviews)</span>
                      </div>
                    </div>
                    <h3 className="font-display text-lg font-bold text-white uppercase">
                      Tactical Flight Bomber Jacket
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 line-clamp-1">
                      Waterproof 400D thermal ballistic nylon with chest & arm velcro patch zones.
                    </p>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-brand-border/60">
                      <div>
                        <span className="text-xs text-slate-400">Special Price:</span>
                        <span className="text-lg font-bold text-brand-gold ml-1.5">₹2,899</span>
                        <span className="text-xs text-slate-500 line-through ml-1">₹4,499</span>
                      </div>
                      <button
                        onClick={onExploreCatalog}
                        className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  </div>

                </div>
              </div>

              {/* Floating Military Tags */}
              <div className="absolute -bottom-6 -left-6 bg-brand-card/95 backdrop-blur-md border border-amber-500/30 rounded-2xl p-3.5 shadow-xl hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white uppercase">High Durability Grade</p>
                  <p className="text-[11px] text-slate-400">Trusted by 10,000+ Customers</p>
                </div>
              </div>

              <div className="absolute -top-4 -right-4 bg-brand-card/95 backdrop-blur-md border border-brand-border rounded-2xl p-3 shadow-xl hidden sm:flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-brand-orange" />
                <span className="text-xs font-bold text-slate-200">Haryana Sports Wear • Halwara</span>
              </div>

            </div>
          </div>

        </div>

        {/* Stats Ticker */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-2xl bg-brand-surface/60 border border-brand-border/60 backdrop-blur-sm">
          {CHAMPION_STATS.map((stat, idx) => (
            <div key={idx} className="text-center sm:text-left px-2 border-r last:border-r-0 border-brand-border/40">
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-500">
                {stat.value}
              </p>
              <p className="text-xs sm:text-sm font-bold text-white uppercase mt-0.5">
                {stat.label}
              </p>
              <p className="text-[11px] text-slate-400">
                {stat.sub}
              </p>
            </div>
          ))}
        </div>

        {/* Official Defence Uniforms Panoramic Banner */}
        <div className="mt-12 relative rounded-3xl overflow-hidden border-2 border-amber-500/40 shadow-2xl shadow-amber-500/10 group">
          <img 
            src="/banner.jpg" 
            alt="Haryana Sports Wear - Defence Uniforms Official Banner" 
            className="w-full h-auto object-cover group-hover:scale-[1.01] transition-transform duration-700" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/95 via-brand-dark/30 to-transparent flex items-end p-5 sm:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
              <div className="flex items-center gap-3.5">
                <img src="/logo.jpg" alt="Logo Crest" className="w-14 h-14 rounded-full border-2 border-amber-400 shadow-xl flex-shrink-0" />
                <div>
                  <h3 className="font-display text-lg sm:text-2xl font-black text-white uppercase tracking-tight">
                    HARYANA SPORTS WEAR • DEFENCE UNIFORMS
                  </h3>
                  <p className="text-xs text-amber-300 font-semibold">
                    Guard room, Near Halwara Airforce station, Ludhiana, Punjab 141106 • hrsportswear23@gmail.com
                  </p>
                </div>
              </div>
              <button
                onClick={onExploreCatalog}
                className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-display text-sm uppercase font-black rounded-xl shadow-xl transition-all"
              >
                View Catalogue
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
