import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_PRODUCTS } from '../data/products';

const CartContext = createContext();

export const OFFICIAL_PHONE = '9416939441';
export const OFFICIAL_EMAIL = 'hrsportswear23@gmail.com';

const COUPONS = {
  'DEFENCE15': { discountPercent: 15, description: '15% Off - Armed Forces Special' },
  'HALWARA': { discountPercent: 20, description: '20% Off - Halwara Air Base Inaugural' },
  'SOLDIER': { flatDiscount: 200, description: '₹200 Off for Service Personnel' }
};

export function CartProvider({ children }) {
  // 1. Dynamic Catalog (Admin can add/edit/delete)
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('hsw_dynamic_products');
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  // 2. Phone Authentication (User & Admin)
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hsw_user');
      return saved ? JSON.parse(saved) : { phone: '', name: '', role: 'guest', isLoggedIn: false };
    } catch {
      return { phone: '', name: '', role: 'guest', isLoggedIn: false };
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authCallback, setAuthCallback] = useState(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  // 3. Cart & Wishlist
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('hsw_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('hsw_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 4. Orders History
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('hsw_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [latestOrder, setLatestOrder] = useState(null);

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('hsw_dynamic_products', JSON.stringify(products));
    } catch (e) {
      console.error(e);
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('hsw_user', JSON.stringify(user));
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('hsw_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('hsw_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.error(e);
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('hsw_orders', JSON.stringify(orders));
    } catch (e) {
      console.error(e);
    }
  }, [orders]);

  // Auth Methods
  const loginWithPhone = (phone, name = '', asAdmin = false) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const isAdminUser = asAdmin || cleanPhone === OFFICIAL_PHONE || cleanPhone === '9416939441';
    
    const newUser = {
      phone: cleanPhone,
      name: name || (isAdminUser ? 'Store Admin' : 'Customer'),
      role: isAdminUser ? 'admin' : 'customer',
      isLoggedIn: true
    };

    setUser(newUser);
    setIsAuthModalOpen(false);

    // If there was an action waiting for auth, execute it
    if (authCallback) {
      authCallback();
      setAuthCallback(null);
    }
  };

  const logout = () => {
    setUser({ phone: '', name: '', role: 'guest', isLoggedIn: false });
    setIsAdminModalOpen(false);
  };

  // Helper: Execute action only if authenticated; otherwise prompt login first
  const requireAuth = (action) => {
    if (user.isLoggedIn) {
      action();
    } else {
      setAuthCallback(() => action);
      setIsAuthModalOpen(true);
    }
  };

  // Admin Catalog Methods
  const addProduct = (productData) => {
    const newId = 'hsw-' + Date.now();
    const discountStr = productData.originalPrice && productData.price < productData.originalPrice
      ? `${Math.round(((productData.originalPrice - productData.price) / productData.originalPrice) * 100)}% OFF`
      : 'Special Price';

    const newProd = {
      id: newId,
      rating: 5.0,
      reviewsCount: 1,
      inStock: true,
      ...productData,
      discount: discountStr
    };

    setProducts(prev => [newProd, ...prev]);
    return newProd;
  };

  const updateProduct = (id, updatedData) => {
    setProducts(prev =>
      prev.map(item => {
        if (item.id === id) {
          const price = updatedData.price ?? item.price;
          const originalPrice = updatedData.originalPrice ?? item.originalPrice;
          const discountStr = originalPrice && price < originalPrice
            ? `${Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF`
            : item.discount;

          return { ...item, ...updatedData, discount: discountStr };
        }
        return item;
      })
    );
  };

  const deleteProduct = (id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const resetToDefaultCatalog = () => {
    setProducts(INITIAL_PRODUCTS);
  };

  // Cart Methods
  const addToCart = (product, size, color, quantity = 1, customDetails = null) => {
    const colorObj = color || (product.colors && product.colors[0]) || { name: 'Standard', hex: '#334155' };
    const chosenSize = size || (product.sizes && product.sizes[0]) || 'L';
    
    const itemKey = customDetails 
      ? `${product.id}-${chosenSize}-${customDetails.playerName}-${customDetails.playerNumber}` 
      : `${product.id}-${chosenSize}-${colorObj.name}`;

    setCart(prev => {
      const existing = prev.find(item => item.itemKey === itemKey);
      if (existing) {
        return prev.map(item =>
          item.itemKey === itemKey ? { ...item, quantity: item.quantity + quantity } : item
        );
      } else {
        return [
          ...prev,
          {
            itemKey,
            id: product.id,
            name: product.name,
            price: product.price,
            originalPrice: product.originalPrice || Math.round(product.price * 1.35),
            size: chosenSize,
            color: colorObj,
            image: colorObj.image || product.image,
            quantity,
            isCustom: !!customDetails,
            customDetails
          }
        ];
      }
    });

    setIsCartOpen(true);
  };

  const removeFromCart = (itemKey) => {
    setCart(prev => prev.filter(item => item.itemKey !== itemKey));
  };

  const updateQuantity = (itemKey, delta) => {
    setCart(prev =>
      prev
        .map(item => {
          if (item.itemKey === itemKey) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  // Wishlist
  const toggleWishlist = (productId) => {
    setWishlist(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const isWishlisted = (productId) => wishlist.includes(productId);

  // Coupons
  const applyCoupon = (code) => {
    const trimmed = (code || '').trim().toUpperCase();
    if (!trimmed) {
      setCouponError('Please enter a coupon code');
      return false;
    }
    const found = COUPONS[trimmed];
    if (found) {
      setAppliedCoupon({ code: trimmed, ...found });
      setCouponError('');
      return true;
    } else {
      setCouponError('Invalid coupon. Try DEFENCE15 or HALWARA');
      return false;
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError('');
  };

  // Pricing calculations
  const cartSubtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const cartOriginalTotal = cart.reduce((acc, item) => acc + item.originalPrice * item.quantity, 0);
  const totalItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  let couponDiscount = 0;
  if (appliedCoupon && cartSubtotal > 0) {
    if (appliedCoupon.discountPercent) {
      couponDiscount = Math.round((cartSubtotal * appliedCoupon.discountPercent) / 100);
    } else if (appliedCoupon.flatDiscount) {
      couponDiscount = Math.min(appliedCoupon.flatDiscount, cartSubtotal);
    }
  }

  const shippingCost = cartSubtotal >= 999 || cartSubtotal === 0 ? 0 : 99;
  const freeShippingThreshold = 999;
  const freeShippingDifference = Math.max(0, freeShippingThreshold - cartSubtotal);
  const finalTotal = Math.max(0, cartSubtotal - couponDiscount + shippingCost);
  const totalSavings = (cartOriginalTotal - cartSubtotal) + couponDiscount;

  // Orders
  const placeOrder = (orderInfo) => {
    const orderNumber = 'HSW-' + Math.floor(100000 + Math.random() * 900000);
    const orderData = {
      orderNumber,
      date: new Date().toISOString(),
      items: [...cart],
      subtotal: cartSubtotal,
      couponDiscount,
      couponCode: appliedCoupon?.code || null,
      shippingCost,
      finalTotal,
      customer: orderInfo.customer,
      paymentMethod: orderInfo.paymentMethod,
      paymentStatus: orderInfo.paymentMethod === 'cod' ? 'Pending (COD)' : 'Paid (UPI)',
      status: 'Confirmed & In Production'
    };

    setOrders(prev => [orderData, ...prev]);
    setLatestOrder(orderData);
    clearCart();
    return orderData;
  };

  const updateOrderStatus = (orderNumber, newStatus) => {
    setOrders(prev =>
      prev.map(o => o.orderNumber === orderNumber ? { ...o, status: newStatus } : o)
    );
  };

  // Format and launch WhatsApp message for an order
  const sendOrderToWhatsApp = (order) => {
    const itemList = order.items.map((it, idx) => 
      `${idx + 1}. *${it.name}* (Qty: ${it.quantity}, Size: ${it.size}, Color: ${it.color?.name || 'Standard'}) - ₹${it.price * it.quantity}`
    ).join('%0A');

    const message = `*NEW ORDER RECEIVED - HARYANA SPORTS WEAR*%0A` +
      `----------------------------------------%0A` +
      `*Order ID:* #${order.orderNumber}%0A` +
      `*Customer Name:* ${encodeURIComponent(order.customer.name)}%0A` +
      `*Phone:* ${order.customer.phone}%0A` +
      (order.customer.email ? `*Email:* ${encodeURIComponent(order.customer.email)}%0A` : '') +
      `*Delivery Address:* ${encodeURIComponent(order.customer.address + ', ' + order.customer.city + ' - ' + order.customer.pincode)}%0A` +
      `----------------------------------------%0A` +
      `*ITEMS ORDERED:*%0A${itemList}%0A` +
      `----------------------------------------%0A` +
      `*Subtotal:* ₹${order.subtotal}%0A` +
      (order.couponDiscount ? `*Discount:* -₹${order.couponDiscount}%0A` : '') +
      `*Shipping:* ${order.shippingCost === 0 ? 'FREE' : '₹' + order.shippingCost}%0A` +
      `*TOTAL PAYABLE:* ₹${order.finalTotal}%0A` +
      `*Payment Mode:* ${order.paymentMethod.toUpperCase()} (${order.paymentStatus})%0A` +
      `----------------------------------------%0A` +
      `Facility: Guard room, Near Halwara Airforce station, Ludhiana (141106)`;

    return `https://wa.me/91${OFFICIAL_PHONE}?text=${message}`;
  };

  return (
    <CartContext.Provider
      value={{
        // Products & Dynamic Catalog
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        resetToDefaultCatalog,
        
        // Phone Auth
        user,
        loginWithPhone,
        logout,
        requireAuth,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isAdmin: user.role === 'admin',
        isAdminModalOpen,
        setIsAdminModalOpen,

        // Cart & Wishlist
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItemsCount,
        cartSubtotal,
        cartOriginalTotal,
        couponDiscount,
        appliedCoupon,
        applyCoupon,
        removeCoupon,
        couponError,
        shippingCost,
        freeShippingThreshold,
        freeShippingDifference,
        finalTotal,
        totalSavings,
        wishlist,
        toggleWishlist,
        isWishlisted,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        quickViewProduct,
        setQuickViewProduct,

        // Orders
        orders,
        placeOrder,
        updateOrderStatus,
        latestOrder,
        setLatestOrder,
        sendOrderToWhatsApp
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
