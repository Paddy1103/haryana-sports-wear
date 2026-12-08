import React, { useState } from 'react';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductCatalog from './components/ProductCatalog';
import ProductQuickViewModal from './components/ProductQuickViewModal';
import JerseyCustomizer from './components/JerseyCustomizer';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import HeritageSection from './components/HeritageSection';
import StoreLocator from './components/StoreLocator';
import BulkOrderModal from './components/BulkOrderModal';
import WishlistModal from './components/WishlistModal';
import PhoneAuthModal from './components/PhoneAuthModal';
import AdminCatalogModal from './components/AdminCatalogModal';
import OrderTrackingModal from './components/OrderTrackingModal';
import Footer from './components/Footer';

function MainContent() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeSection, setActiveSection] = useState('home');
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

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
    } else if (destination === 'catalog') {
      setActiveCategory('all');
      setActiveSection('catalog');
      scrollToSection('catalog-section');
    } else if (destination === 'airforce') {
      setActiveCategory('airforce');
      setActiveSection('catalog');
      scrollToSection('catalog-section');
    } else if (destination === 'army') {
      setActiveCategory('army');
      setActiveSection('catalog');
      scrollToSection('catalog-section');
    } else if (destination === 'navy') {
      setActiveCategory('navy');
      setActiveSection('catalog');
      scrollToSection('catalog-section');
    } else if (destination === 'heritage') {
      setActiveSection('heritage');
      scrollToSection('heritage-section');
    } else if (destination === 'stores') {
      setActiveSection('stores');
      scrollToSection('stores-section');
    } else if (destination === 'wishlist') {
      setIsWishlistOpen(true);
    }
  };

  const handleOpenCustomizer = () => {
    scrollToSection('customizer-section');
  };

  return (
    <div className="min-h-screen bg-brand-dark text-slate-100 flex flex-col pb-16 md:pb-0">
      {/* Top sticky Navbar */}
      <Navbar 
        onNavigate={handleNavigate} 
        activeSection={activeSection}
        onOpenJerseyCustomizer={handleOpenCustomizer}
      />

      {/* Main Page Layout */}
      <main className="flex-1">
        
        {/* Hero Section */}
        <Hero 
          onExploreCatalog={() => handleNavigate('catalog')}
          onOpenCustomizer={handleOpenCustomizer}
          onOpenStores={() => handleNavigate('stores')}
        />

        {/* Product Catalog Section */}
        <ProductCatalog initialCategory={activeCategory} />

        {/* Interactive Squadron & Unit Customizer */}
        <JerseyCustomizer />

        {/* Halwara Valour & Armed Forces Legacy Section */}
        <HeritageSection />

        {/* Military Outposts & Halwara Base Depot */}
        <StoreLocator />

      </main>

      {/* Brand Footer */}
      <Footer 
        onNavigate={handleNavigate}
        onOpenCustomizer={handleOpenCustomizer}
      />

      {/* Modals & Overlays */}
      <ProductQuickViewModal />
      <CartDrawer />
      <CheckoutModal />
      <BulkOrderModal />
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
