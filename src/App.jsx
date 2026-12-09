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
    <div className="min-h-screen bg-transparent text-slate-100 flex flex-col pb-16 md:pb-0">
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
