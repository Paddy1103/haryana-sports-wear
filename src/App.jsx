import React, { useState } from 'react';
import { CartProvider, useCart } from './context/CartContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductCatalog from './components/ProductCatalog';
import ProductQuickViewModal from './components/ProductQuickViewModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import WishlistModal from './components/WishlistModal';
import PhoneAuthModal from './components/PhoneAuthModal';
import AdminCatalogModal from './components/AdminCatalogModal';
import OrderTrackingModal from './components/OrderTrackingModal';
import Footer from './components/Footer';

function MainContent() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeSection, setActiveSection] = useState('home');
  const { isWishlistOpen, setIsWishlistOpen } = useCart();

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNavigate = (destination) => {
    if (destination === 'home') {
      setActiveSection('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (['catalog', 'airforce', 'army', 'navy', 'tracksuits', 'pt-gear'].includes(destination)) {
      setActiveCategory(destination === 'catalog' ? 'all' : destination);
      setActiveSection('catalog');
      scrollToSection('catalog-section');
    } else if (destination === 'wishlist') {
      setIsWishlistOpen(true);
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-slate-900 flex flex-col pb-16 md:pb-0">
      {/* Wavy Indian Tricolour Defence Background */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#faf8f3]"
      >
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          <defs>
            <linearGradient id="saffronWave" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF9933" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#FF9933" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#FF9933" stopOpacity="0.26" />
            </linearGradient>
            <linearGradient id="saffronWaveDeep" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF9933" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.08" />
            </linearGradient>
            <linearGradient id="greenWave" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#138808" stopOpacity="0.24" />
              <stop offset="50%" stopColor="#138808" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#138808" stopOpacity="0.26" />
            </linearGradient>
            <linearGradient id="greenWaveDeep" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#138808" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.07" />
            </linearGradient>
          </defs>

          {/* Upper Flowing Saffron Silk Wave */}
          <path
            d="M0,0 L1440,0 L1440,210 C1180,295 920,115 620,205 C360,285 170,175 0,245 Z"
            fill="url(#saffronWave)"
          />
          <path
            d="M0,145 C260,240 490,95 790,185 C1060,265 1260,155 1440,225 L1440,320 C1190,235 970,355 690,265 C420,180 210,300 0,225 Z"
            fill="url(#saffronWaveDeep)"
          />

          {/* Center Flowing White Luminous Wave Band */}
          <path
            d="M0,310 C280,215 530,390 830,305 C1100,230 1280,350 1440,285 L1440,565 C1180,645 940,475 640,565 C360,648 180,520 0,595 Z"
            fill="#FFFFFF"
            fillOpacity="0.72"
          />
          <path
            d="M0,410 C310,330 560,485 870,400 C1120,330 1290,445 1440,385"
            fill="none"
            stroke="#0b1324"
            strokeOpacity="0.05"
            strokeWidth="2"
          />

          {/* Lower Flowing India Green Silk Wave */}
          <path
            d="M0,625 C250,545 500,710 790,620 C1060,535 1270,670 1440,595 L1440,900 L0,900 Z"
            fill="url(#greenWave)"
          />
          <path
            d="M0,715 C290,795 560,640 860,730 C1110,805 1280,695 1440,755 L1440,900 L0,900 Z"
            fill="url(#greenWaveDeep)"
          />
        </svg>
      </div>

      {/* Top sticky Navbar */}
      <Navbar
        onNavigate={handleNavigate}
        activeSection={activeSection}
      />

      {/* Main Page Layout — Products First */}
      <main className="flex-1">
        <Hero onExploreCatalog={() => handleNavigate('catalog')} />
        <ProductCatalog initialCategory={activeCategory} />
      </main>

      {/* Clean Brand Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Core Store Modals */}
      <ProductQuickViewModal />
      <CartDrawer />
      <CheckoutModal />
      <PhoneAuthModal />
      <AdminCatalogModal />
      <OrderTrackingModal />
      <WishlistModal
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <MainContent />
    </CartProvider>
  );
}
