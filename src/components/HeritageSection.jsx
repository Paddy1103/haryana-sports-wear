import React from 'react';
import { 
  Trophy, 
  Flame, 
  Shield, 
  Sparkles, 
  CheckCircle2, 
  Star, 
  Quote,
  Plane,
  Anchor,
  Compass,
  MapPin,
  Mail
} from 'lucide-react';
import { TESTIMONIALS } from '../data/products';

export default function HeritageSection() {
  return (
    <section id="heritage-section" className="py-20 border-t border-brand-border/40 relative overflow-hidden scroll-mt-32">
      
      {/* Ambient Military Glows */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-amber-600/10 blur-[140px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-700/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-3">
            <Shield className="w-3.5 h-3.5 text-brand-gold" />
            <span>Serving The Defenders of the Nation</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-display font-extrabold text-white uppercase tracking-tight">
            ROOTED AT HALWARA AIR FORCE STATION
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-2">
            Located right beside the <strong>Guard Room at Halwara Airforce Station, Ludhiana, Punjab (141106)</strong>, Haryana Sports Wear manufactures uniforms and physical training wear built to withstand the uncompromising standards of the Indian Armed Forces.
          </p>
        </div>

        {/* Narrative & Engineering Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-16">
          
          <div className="lg:col-span-6 space-y-6">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white uppercase leading-tight">
              FROM TARMAC SQUADRONS TO BATTLE DRILLS
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Military physical training is not standard gym fitness. When an Indian Air Force pilot steps onto the chilly winter flight line at Halwara, when an Army infantry unit conducts 10km Battle Physical Efficiency Tests (BPET) under full battle load, or when naval divers face corrosive saltwater on open warship decks — uniform failure is never an option.
            </p>
            <p className="text-slate-300 text-sm leading-relaxed">
              <strong>Haryana Sports Wear (Defence Apparel Div.)</strong> bridges the gap between traditional military ruggedness and modern high-aerobic athletic science. Every seam is reinforced with 6-thread ergonomic flatlock systems to prevent friction chafing under webbing and load vests.
            </p>

            {/* 3 Tech Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-brand-surface p-4 rounded-2xl border border-brand-border">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold mb-2">
                  <Shield className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-white uppercase">400D/1000D Tactical Ballistic</h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  Resists tears across obstacle courses, gravel runs, and commando crawls.
                </p>
              </div>

              <div className="bg-brand-surface p-4 rounded-2xl border border-brand-border">
                <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold mb-2">
                  <Plane className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-white uppercase">All-Weather Tarmac Thermo</h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  Protects against brisk Punjab winter winds and rapid tarmac temperature shifts.
                </p>
              </div>

              <div className="bg-brand-surface p-4 rounded-2xl border border-brand-border">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold mb-2">
                  <Anchor className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-white uppercase">Anti-Salt & Silver Defense</h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  Prevents salt stiffness on naval decks and neutralizes 99.8% of sweat bacteria.
                </p>
              </div>
            </div>
          </div>

          {/* Visual Showcase */}
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden aspect-[4/5] bg-slate-900 border border-brand-border shadow-xl">
                  <img
                    src="https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800&auto=format&fit=crop"
                    alt="Halwara Air Force Base Training"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 rounded-2xl bg-brand-surface border border-brand-border">
                  <p className="font-display text-2xl font-black text-amber-400">HARYANA SPORTS WEAR</p>
                  <p className="text-xs text-slate-300 font-semibold">Guard Room Location & Direct Dispatch</p>
                </div>
              </div>

              <div className="space-y-4 pt-8">
                <div className="p-4 rounded-2xl bg-brand-surface border border-brand-border">
                  <p className="font-display text-2xl font-black text-emerald-400">TRI-SERVICES</p>
                  <p className="text-xs text-slate-300 font-semibold">Army • Air Force • Navy Specs</p>
                </div>
                <div className="rounded-2xl overflow-hidden aspect-[4/5] bg-slate-900 border border-brand-border shadow-xl">
                  <img
                    src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop"
                    alt="Military Regimental Tracksuit"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Customer Reviews & Feedback */}
        <div className="mt-12">
          <div className="text-center mb-8">
            <h3 className="font-display text-2xl font-bold text-white uppercase">
              CUSTOMER REVIEWS & EXPERIENCES
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              What athletes, defence personnel, and sports enthusiasts say about Haryana Sports Wear quality and durability.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((test) => (
              <div 
                key={test.id}
                className="bg-brand-surface border border-brand-border rounded-2xl p-6 relative flex flex-col justify-between shadow-lg hover:border-amber-500/40 transition-colors"
              >
                <div>
                  <Quote className="w-8 h-8 text-amber-500/30 mb-3" />
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                    "{test.comment}"
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-brand-border/60 flex items-center gap-3">
                  <img
                    src={test.avatar}
                    alt={test.name}
                    className="w-11 h-11 rounded-full object-cover border-2 border-brand-gold"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-display text-sm font-bold text-white uppercase">{test.name}</h4>
                      {test.verified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                    </div>
                    <p className="text-[11px] text-amber-300 font-semibold">{test.role}</p>
                    <div className="flex items-center gap-0.5 text-amber-400 mt-0.5">
                      {[...Array(test.rating)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                </div>

              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
