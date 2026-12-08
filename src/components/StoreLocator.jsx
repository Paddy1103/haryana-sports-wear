import React, { useState } from 'react';
import { 
  MapPin, 
  Phone, 
  Clock, 
  MessageCircle, 
  Navigation, 
  Sparkles, 
  Check, 
  Mail,
  Shield,
  Plane
} from 'lucide-react';
import { STORES } from '../data/stores';

export default function StoreLocator() {
  const [selectedCity, setSelectedCity] = useState('All');
  const [activeStore, setActiveStore] = useState(STORES[0]);

  const cities = ['All', ...new Set(STORES.map(s => s.city))];

  const filteredStores = selectedCity === 'All' 
    ? STORES 
    : STORES.filter(s => s.city === selectedCity);

  return (
    <section id="stores-section" className="py-16 border-t border-brand-border/40 scroll-mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-xs font-extrabold uppercase tracking-widest mb-1">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Our Stores & Presence</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-white uppercase tracking-tight">
              STORE LOCATION & SERVICE CENTRES
            </h2>
            <p className="text-sm text-slate-400 mt-1 max-w-xl">
              Visit our flagship store at the <strong>Guard room, Near Halwara Airforce station, Ludhiana (141106)</strong> or our regional service points for trials, size fitting, and order inquiries.
            </p>
          </div>

          {/* City filter pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
            {cities.map(city => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  selectedCity === city
                    ? 'bg-brand-gold text-slate-950 font-black shadow-md'
                    : 'bg-brand-surface border border-brand-border text-slate-400 hover:text-white'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* Layout: Store List + Visual Featured Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Store List */}
          <div className="lg:col-span-7 space-y-4">
            {filteredStores.map(store => {
              const isSelected = activeStore.id === store.id;
              return (
                <div
                  key={store.id}
                  onClick={() => setActiveStore(store)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-brand-gold bg-brand-surface shadow-xl ring-1 ring-brand-gold/50'
                      : 'border-brand-border bg-brand-dark/60 hover:bg-brand-surface/60 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display text-lg font-bold text-white uppercase">
                          {store.name}
                        </h3>
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 font-extrabold px-2 py-0.5 rounded">
                          {store.tag}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-brand-orange flex-shrink-0 mt-0.5" />
                        <span>{store.address}, PIN: <strong className="text-white">{store.pincode}</strong></span>
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                        <Mail className="w-3 h-3 text-brand-gold" />
                        <span>{store.email}</span>
                      </p>
                    </div>

                    <span className="text-xs font-bold text-emerald-400 whitespace-nowrap hidden sm:block">
                      ● Store Open
                    </span>
                  </div>

                  {/* Feature Tags */}
                  <div className="flex items-center gap-2 flex-wrap mt-3 pt-3 border-t border-brand-border/60">
                    {store.features.map((feat, idx) => (
                      <span key={idx} className="text-[10px] bg-slate-800/80 text-slate-300 px-2.5 py-1 rounded-md">
                        ✓ {feat}
                      </span>
                    ))}
                  </div>

                  {/* Action Buttons Row */}
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-brand-border/40 text-xs">
                    <span className="text-slate-400 text-[11px]">
                      Timings: <strong className="text-slate-200">{store.hours}</strong>
                    </span>

                    <div className="flex items-center gap-2">
                      <a
                        href={`tel:${store.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white flex items-center gap-1 font-bold"
                        title="Call Depot"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="hidden sm:inline">Call Depot</span>
                      </a>

                      <a
                        href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}?text=Hello%20Haryana%20Sports%20Wear,%20I%20am%20calling%20regarding%20Defence%20Gear%20at%20${encodeURIComponent(store.name)}`}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-2 rounded-lg bg-emerald-600/20 border border-emerald-500/40 hover:bg-emerald-600/30 text-emerald-300 flex items-center gap-1 font-bold"
                        title="WhatsApp Chat"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="hidden sm:inline">WhatsApp</span>
                      </a>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

          {/* Right: Active Store / Depot Spotlight */}
          <div className="lg:col-span-5 sticky top-28">
            <div className="bg-brand-surface border border-brand-border rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
              
              <div className="flex items-center justify-between border-b border-brand-border pb-4">
                <div>
                  <span className="text-[10px] text-amber-400 font-extrabold uppercase tracking-wider">
                    Primary Defence Logistics Point
                  </span>
                  <h3 className="font-display text-xl font-black text-white uppercase">
                    {activeStore.city} Depot
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-brand-gold flex items-center justify-center">
                  <Plane className="w-5 h-5" />
                </div>
              </div>

              {/* Graphic Map Card */}
              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-slate-900 border border-brand-border flex items-center justify-center text-center p-6 group">
                <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-40" />
                
                <div className="relative z-10 space-y-2">
                  <div className="w-12 h-12 rounded-full bg-amber-500/30 border-2 border-amber-400 flex items-center justify-center mx-auto text-amber-300 animate-pulse">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <p className="font-display text-base font-bold text-white uppercase">
                    {activeStore.name}
                  </p>
                  <p className="text-xs text-slate-300 font-mono">
                    Guard Room, Near Halwara Airforce Station (141106)
                  </p>
                </div>
              </div>

              {/* Store Details */}
              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <span><strong>Depot Timings:</strong> {activeStore.hours}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span><strong>Base Phone:</strong> {activeStore.phone}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-sky-400 flex-shrink-0 mt-0.5" />
                  <span><strong>Official Email:</strong> {activeStore.email}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-brand-gold flex-shrink-0 mt-0.5" />
                  <span><strong>Key Stock:</strong> {activeStore.popularFor}</span>
                </div>
              </div>

              {/* Directions & Fitting Links */}
              <div className="pt-2 flex flex-col gap-2">
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(activeStore.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-slate-950 font-display text-sm uppercase tracking-wider font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Get Directions on Google Maps</span>
                </a>

                <a
                  href={`https://wa.me/${activeStore.whatsapp.replace(/[^0-9]/g, '')}?text=Hello%20Haryana%20Sports%20Wear,%20I%20have%20an%20inquiry%20regarding%20store%20visit`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 bg-brand-dark border border-brand-border hover:border-emerald-500 text-emerald-400 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
