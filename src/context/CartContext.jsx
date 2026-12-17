import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  INITIAL_PRODUCTS,
  DEFAULT_CATEGORY_TYPES,
  resolveProductCategoryId,
  resolveProductCategoryName
} from '../data/products';
import { acquireBodyScrollLock } from '../utils/scrollLock';

const CartContext = createContext();

export const OFFICIAL_PHONE = '9416939441';
export const OFFICIAL_EMAIL = 'hrsportswear23@gmail.com';

export const DEFAULT_COUPONS = [
  { code: 'DEFENCE15', type: 'percent', value: 15, description: '15% Off - Armed Forces Special', active: true },
  { code: 'HALWARA', type: 'percent', value: 20, description: '20% Off - Halwara Air Base Inaugural', active: true },
  { code: 'SOLDIER', type: 'flat', value: 200, description: '₹200 Off for Service Personnel', active: true }
];

function normalizeProductPayload(productData, existingProduct = null) {
  const price = Number(productData.price) || 0;
  const originalPrice = productData.originalPrice ? Number(productData.originalPrice) : null;
  const discountStr =
    originalPrice && price < originalPrice
      ? `${Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF`
      : 'Special Price';

  const primaryImage = productData.image || existingProduct?.image || '';

  // Keep primary color image aligned with uploaded/chosen main image unless custom multi-color images differ
  let colors = Array.isArray(productData.colors) && productData.colors.length > 0
    ? productData.colors.map((c, idx) =>
        idx === 0
          ? { ...c, image: primaryImage }
          : c
      )
    : [{ name: 'Standard', hex: '#334155', image: primaryImage }];

  const images = Array.isArray(productData.images) && productData.images.length > 0
    ? [primaryImage, ...productData.images.filter(img => img && img !== primaryImage)]
    : [primaryImage].filter(Boolean);

  const stockQuantity = Math.max(
    0,
    Number(productData.stockQuantity ?? existingProduct?.stockQuantity ?? 25) || 0
  );
  const soldCount = Math.max(
    0,
    Number(productData.soldCount ?? existingProduct?.soldCount ?? 0) || 0
  );
  const lowStockThreshold = Math.max(
    1,
    Number(productData.lowStockThreshold ?? existingProduct?.lowStockThreshold ?? 5) || 5
  );

  const care = Array.isArray(productData.care)
    ? productData.care.map(item => String(item || '').trim()).filter(Boolean)
    : Array.isArray(existingProduct?.care)
    ? existingProduct.care
    : [];

  return {
    ...existingProduct,
    ...productData,
    price,
    originalPrice: originalPrice || price,
    stockQuantity,
    soldCount,
    lowStockThreshold,
    inStock: stockQuantity > 0,
    image: primaryImage,
    images,
    colors,
    care,
    discount: discountStr
  };
}

export function CartProvider({ children }) {
  // 1. Dynamic Catalog (Synced with Supabase on Vercel when configured; falls back to localStorage)
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('hsw_dynamic_products');
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });
  const [storageMode, setStorageMode] = useState('checking'); // 'checking' | 'supabase' | 'local'
  const [backendError, setBackendError] = useState('');
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);

  // 2. Phone Authentication (User & Admin)
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hsw_user');
      if (!saved) return { phone: '', name: '', role: 'guest', isLoggedIn: false, adminPin: '' };
      const parsed = JSON.parse(saved);
      // Invalidate legacy admin sessions saved before adminPin verification existed
      if (parsed?.role === 'admin' && !parsed?.adminPin) {
        return { phone: '', name: '', role: 'guest', isLoggedIn: false, adminPin: '' };
      }
      return parsed;
    } catch {
      return { phone: '', name: '', role: 'guest', isLoggedIn: false, adminPin: '' };
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('customer'); // 'customer' | 'admin'
  const [authCallback, setAuthCallback] = useState(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);

  const openAuthModal = useCallback((mode = 'customer') => {
    setAuthMode(mode === 'admin' ? 'admin' : 'customer');
    setIsAuthModalOpen(true);
  }, []);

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
  const [isOrderTrackingOpen, setIsOrderTrackingOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [latestOrder, setLatestOrder] = useState(null);

  // Lock background page scrolling whenever any modal or drawer is open on mobile/desktop
  useEffect(() => {
    const hasOpenModal =
      isAuthModalOpen ||
      isAdminModalOpen ||
      isCartOpen ||
      isCheckoutOpen ||
      isOrderTrackingOpen ||
      isWishlistOpen ||
      Boolean(quickViewProduct);

    if (hasOpenModal) {
      const release = acquireBodyScrollLock();
      const handleEsc = (e) => {
        if (e.key !== 'Escape') return;
        if (isAuthModalOpen) setIsAuthModalOpen(false);
        else if (isAdminModalOpen) setIsAdminModalOpen(false);
        else if (isCheckoutOpen) setIsCheckoutOpen(false);
        else if (isCartOpen) setIsCartOpen(false);
        else if (isOrderTrackingOpen) setIsOrderTrackingOpen(false);
        else if (isWishlistOpen) setIsWishlistOpen(false);
        else if (quickViewProduct) setQuickViewProduct(null);
      };
      window.addEventListener('keydown', handleEsc);
      return () => {
        release();
        window.removeEventListener('keydown', handleEsc);
      };
    }
  }, [
    isAuthModalOpen,
    isAdminModalOpen,
    isCartOpen,
    isCheckoutOpen,
    isOrderTrackingOpen,
    isWishlistOpen,
    quickViewProduct
  ]);
  const [merchantUpiId, setMerchantUpiId] = useState(() => {
    try {
      return localStorage.getItem('hsw_merchant_upi_id') || '9416939441@upi';
    } catch {
      return '9416939441@upi';
    }
  });
  const [savedUpiIds, setSavedUpiIds] = useState(() => {
    try {
      const raw = localStorage.getItem('hsw_saved_upi_ids');
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : ['9416939441@upi'];
    } catch {
      return ['9416939441@upi'];
    }
  });
  const [merchantName, setMerchantName] = useState('Haryana Sports Wear');
  const [phoneEmailClientId, setPhoneEmailClientId] = useState(() => {
    try {
      return localStorage.getItem('hsw_phone_email_client_id') ?? '14394453035108648747';
    } catch {
      return '14394453035108648747';
    }
  });
  const [couponsEnabled, setCouponsEnabled] = useState(() => {
    try {
      return localStorage.getItem('hsw_coupons_enabled') !== 'false';
    } catch {
      return true;
    }
  });
  const [coupons, setCoupons] = useState(() => {
    try {
      const saved = localStorage.getItem('hsw_coupons');
      return saved ? JSON.parse(saved) : DEFAULT_COUPONS;
    } catch {
      return DEFAULT_COUPONS;
    }
  });

  const [autoUpiEnabled, setAutoUpiEnabled] = useState(true);
  const [upiWebhookSecret, setUpiWebhookSecret] = useState('');
  const [otpOnceOnly, setOtpOnceOnly] = useState(() => {
    try {
      return localStorage.getItem('hsw_otp_once_only') !== 'false';
    } catch {
      return true;
    }
  });
  const [categoryTypes, setCategoryTypes] = useState(() => {
    try {
      const saved = localStorage.getItem('hsw_category_types');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CATEGORY_TYPES;
    } catch {
      return DEFAULT_CATEGORY_TYPES;
    }
  });
  const [verifiedUsers, setVerifiedUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('hsw_verified_phones');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const activeCoupons = couponsEnabled ? coupons.filter(c => c.active !== false) : [];

  const refreshSettings = useCallback(async (pinOverride = null) => {
    try {
      const headers = {};
      const activePin = pinOverride || user?.adminPin;
      if (activePin) headers['x-admin-pin'] = activePin;

      const res = await fetch('/api/settings', { headers, cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) return;
      const data = await res.json();
      if (data.merchantUpiId) {
        setMerchantUpiId(data.merchantUpiId);
        try { localStorage.setItem('hsw_merchant_upi_id', data.merchantUpiId); } catch {}
      }
      if (Array.isArray(data.savedUpiIds) && data.savedUpiIds.length > 0) {
        setSavedUpiIds(data.savedUpiIds);
        try { localStorage.setItem('hsw_saved_upi_ids', JSON.stringify(data.savedUpiIds)); } catch {}
      }
      if (data.merchantName) setMerchantName(data.merchantName);
      if (data.phoneEmailClientId !== undefined) {
        setPhoneEmailClientId(data.phoneEmailClientId);
        try { localStorage.setItem('hsw_phone_email_client_id', data.phoneEmailClientId); } catch {}
      }
      if (data.couponsEnabled !== undefined) {
        const nextEnabled = Boolean(data.couponsEnabled);
        setCouponsEnabled(nextEnabled);
        try { localStorage.setItem('hsw_coupons_enabled', String(nextEnabled)); } catch {}
      }
      if (Array.isArray(data.coupons)) {
        setCoupons(data.coupons);
        try { localStorage.setItem('hsw_coupons', JSON.stringify(data.coupons)); } catch {}
      }
      if (data.autoUpiEnabled !== undefined) {
        setAutoUpiEnabled(Boolean(data.autoUpiEnabled));
      }
      if (data.otpOnceOnly !== undefined) {
        const nextOtpOnce = Boolean(data.otpOnceOnly);
        setOtpOnceOnly(nextOtpOnce);
        try { localStorage.setItem('hsw_otp_once_only', String(nextOtpOnce)); } catch {}
      }
      if (data.upiWebhookSecret) {
        setUpiWebhookSecret(data.upiWebhookSecret);
      }
      if (Array.isArray(data.categoryTypes) && data.categoryTypes.length > 0) {
        setCategoryTypes(data.categoryTypes);
        try { localStorage.setItem('hsw_category_types', JSON.stringify(data.categoryTypes)); } catch {}
      }
    } catch {
      // ignore local fallback
    }
  }, [user?.adminPin]);

  const updateOtpPolicySetting = async (nextOtpOnceOnly) => {
    const cleanVal = Boolean(nextOtpOnceOnly);
    if (storageMode === 'supabase') {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': user.adminPin || ''
        },
        body: JSON.stringify({ otpOnceOnly: cleanVal })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save OTP login policy');
    }
    setOtpOnceOnly(cleanVal);
    try { localStorage.setItem('hsw_otp_once_only', String(cleanVal)); } catch {}
  };

  const allCategories = useMemo(
    () => [{ id: 'all', name: 'All Products', icon: 'ShieldAlert' }, ...(categoryTypes || [])],
    [categoryTypes]
  );

  const getProductCategoryId = useCallback(
    (prod) => resolveProductCategoryId(prod, categoryTypes),
    [categoryTypes]
  );

  const getProductCategoryLabel = useCallback(
    (prod) => resolveProductCategoryName(prod, categoryTypes),
    [categoryTypes]
  );

  const updateCategoryTypes = async (nextList) => {
    const seenIds = new Set();
    const clean = [];
    for (const item of Array.isArray(nextList) ? nextList : []) {
      const name = String(item?.name || '').trim().slice(0, 48);
      if (!name || name.toLowerCase() === 'all products' || name.toLowerCase() === 'all') continue;
      const baseId = String(item?.id || name)
        .trim()
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40);
      if (!baseId || baseId === 'all' || seenIds.has(baseId)) continue;
      seenIds.add(baseId);
      clean.push({
        id: baseId,
        name,
        icon: item?.icon || 'Tag'
      });
    }

    let finalCategories = clean;
    if (storageMode === 'supabase') {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': user.adminPin || ''
        },
        body: JSON.stringify({ categoryTypes: clean })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save categories');
      if (Array.isArray(data.categoryTypes)) {
        finalCategories = data.categoryTypes;
      }
    }

    setCategoryTypes(finalCategories);
    try { localStorage.setItem('hsw_category_types', JSON.stringify(finalCategories)); } catch {}
    return finalCategories;
  };

  const addCategoryType = async (rawName, icon = 'Tag') => {
    const cleanName = String(rawName || '').trim().slice(0, 48);
    if (!cleanName) {
      throw new Error('Please enter a Category Type name (e.g. Kabaddi Kits, Hoodies).');
    }
    const existing = (categoryTypes || []).find(
      (c) => c.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (existing) {
      return existing;
    }
    const baseId = cleanName
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || `cat-${Date.now().toString(36)}`;
    let uniqueId = baseId;
    let counter = 2;
    while ((categoryTypes || []).some((c) => c.id === uniqueId) || uniqueId === 'all') {
      uniqueId = `${baseId}-${counter}`;
      counter += 1;
    }
    const created = { id: uniqueId, name: cleanName, icon };
    const savedList = await updateCategoryTypes([...(categoryTypes || []), created]);
    return savedList.find((c) => c.id === uniqueId) || created;
  };

  const removeCategoryType = async (catId) => {
    if ((categoryTypes || []).length <= 1) {
      throw new Error('At least one Category Type must remain active.');
    }
    const nextList = (categoryTypes || []).filter((c) => c.id !== catId);
    return updateCategoryTypes(nextList);
  };

  const refreshVerifiedUsers = useCallback(async (pinOverride = null) => {
    const activePin = pinOverride || user?.adminPin;
    if (!activePin || storageMode !== 'supabase') return;
    try {
      const res = await fetch('/api/otp', {
        headers: { 'x-admin-pin': activePin },
        cache: 'no-store'
      });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) return;
      const data = await res.json();
      if (data.configured && Array.isArray(data.users)) {
        setVerifiedUsers(data.users);
      }
    } catch {
      // ignore
    }
  }, [user?.adminPin, storageMode]);

  const revokeVerifiedUser = async (targetPhone) => {
    const cleanTarget = String(targetPhone || '').replace(/[^0-9]/g, '').slice(-10);
    if (!cleanTarget) return;
    if (storageMode === 'supabase') {
      const res = await fetch(`/api/otp?phone=${encodeURIComponent(cleanTarget)}`, {
        method: 'DELETE',
        headers: { 'x-admin-pin': user.adminPin || '' }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not reset user OTP verification');
    }
    setVerifiedUsers(prev => {
      const next = prev.filter(u => String(u.phone || '').slice(-10) !== cleanTarget);
      try { localStorage.setItem('hsw_verified_phones', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const updateAutoUpiSettings = async (nextEnabled, nextSecret = null) => {
    const payload = {};
    if (nextEnabled !== undefined) payload.autoUpiEnabled = Boolean(nextEnabled);
    if (nextSecret) payload.upiWebhookSecret = String(nextSecret).trim();

    if (storageMode === 'supabase') {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': user.adminPin || ''
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save Auto UPI settings');
    }

    if (nextEnabled !== undefined) setAutoUpiEnabled(Boolean(nextEnabled));
    if (nextSecret) setUpiWebhookSecret(String(nextSecret).trim());
  };

  const updateCouponSettings = async (nextEnabled, nextCoupons = coupons) => {
    const cleanEnabled = Boolean(nextEnabled);
    const cleanCoupons = Array.isArray(nextCoupons) ? nextCoupons : [];

    if (storageMode === 'supabase') {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': user.adminPin || ''
        },
        body: JSON.stringify({
          couponsEnabled: cleanEnabled,
          coupons: cleanCoupons
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save coupon settings');
    }

    setCouponsEnabled(cleanEnabled);
    setCoupons(cleanCoupons);
    if (!cleanEnabled) {
      setAppliedCoupon(null);
      setCouponError('');
    }
    try {
      localStorage.setItem('hsw_coupons_enabled', String(cleanEnabled));
      localStorage.setItem('hsw_coupons', JSON.stringify(cleanCoupons));
    } catch {}
  };

  const updateStoreSettings = async (
    newUpiId,
    newMerchantName = merchantName || 'Haryana Sports Wear',
    newPhoneEmailClientId = phoneEmailClientId,
    explicitSavedUpis = null
  ) => {
    const cleanUpi = String(newUpiId || '').trim();
    const cleanName = String(newMerchantName || 'Haryana Sports Wear').trim();
    const cleanClientId = String(newPhoneEmailClientId ?? '').trim();
    if (!cleanUpi || !cleanUpi.includes('@')) {
      throw new Error('Please enter a valid UPI ID (e.g. yourname@okicici or 9416939441@ybl).');
    }

    const baseSaved = Array.isArray(explicitSavedUpis) ? explicitSavedUpis : savedUpiIds;
    const dedupMap = new Map();
    dedupMap.set(cleanUpi.toLowerCase(), cleanUpi);
    for (const item of baseSaved || []) {
      const v = String(item || '').trim();
      if (v && v.includes('@') && !dedupMap.has(v.toLowerCase())) {
        dedupMap.set(v.toLowerCase(), v);
      }
    }
    const nextSavedUpis = Array.from(dedupMap.values()).slice(0, 10);

    if (storageMode === 'supabase') {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': user.adminPin || ''
        },
        body: JSON.stringify({
          merchantUpiId: cleanUpi,
          merchantName: cleanName,
          phoneEmailClientId: cleanClientId,
          savedUpiIds: nextSavedUpis
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save store settings');
    }

    setMerchantUpiId(cleanUpi);
    setMerchantName(cleanName);
    setPhoneEmailClientId(cleanClientId);
    setSavedUpiIds(nextSavedUpis);
    try {
      localStorage.setItem('hsw_merchant_upi_id', cleanUpi);
      localStorage.setItem('hsw_phone_email_client_id', cleanClientId);
      localStorage.setItem('hsw_saved_upi_ids', JSON.stringify(nextSavedUpis));
    } catch {}
  };

  const removeSavedUpi = async (upiToRemove) => {
    const targetLower = String(upiToRemove || '').trim().toLowerCase();
    if (!targetLower || targetLower === String(merchantUpiId || '').trim().toLowerCase()) {
      throw new Error('Switch to another active UPI ID before removing this one.');
    }
    const nextSaved = savedUpiIds.filter(u => u.toLowerCase() !== targetLower);
    if (storageMode === 'supabase') {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': user.adminPin || ''
        },
        body: JSON.stringify({ savedUpiIds: nextSaved })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update saved UPI list');
    }
    setSavedUpiIds(nextSaved);
    try { localStorage.setItem('hsw_saved_upi_ids', JSON.stringify(nextSaved)); } catch {}
  };

  // Load live catalog from Vercel /api/products (Supabase)
  const refreshProducts = useCallback(async (pinOverride = null) => {
    setIsCatalogLoading(true);
    try {
      const headers = {};
      const activePin = pinOverride || (user?.role === 'admin' ? user?.adminPin : '');
      if (activePin) headers['x-admin-pin'] = activePin;

      const res = await fetch('/api/products', { headers, cache: 'no-store' });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setStorageMode('local');
        setBackendError('API route /api/products is not active on this server yet (deploy latest commit on Vercel).');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setStorageMode('local');
        setBackendError(data.error || `Supabase error (${res.status}) — check supabase/schema.sql.`);
        return;
      }

      if (data.configured && Array.isArray(data.products)) {
        setStorageMode('supabase');
        setBackendError('');
        setProducts(data.products);
      } else {
        setStorageMode('local');
        setBackendError(data.reason || 'Supabase environment variables are not set in Vercel.');
      }
    } catch {
      setStorageMode('local');
      setBackendError('Could not reach /api/products.');
    } finally {
      setIsCatalogLoading(false);
    }
  }, [user?.role, user?.adminPin]);

  const liveProducts = useMemo(() => (products || []).filter(p => !p.isPaused), [products]);

  const refreshOrders = useCallback(async (pinOverride = null) => {
    const activePin = pinOverride || user?.adminPin;
    if (!activePin) return;

    try {
      const res = await fetch('/api/orders', {
        headers: { 'x-admin-pin': activePin },
        cache: 'no-store'
      });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) return;
      const data = await res.json();
      if (data.configured && Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  }, [user?.adminPin]);

  useEffect(() => {
    refreshProducts();
    refreshSettings();
  }, [refreshProducts, refreshSettings]);

  useEffect(() => {
    if (storageMode === 'supabase' && user?.role === 'admin' && user?.adminPin) {
      refreshOrders(user.adminPin);
    }
  }, [storageMode, user?.role, user?.adminPin, refreshOrders]);

  // Save local fallback state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('hsw_dynamic_products', JSON.stringify(products));
    } catch (e) {
      console.error('localStorage products save failed (quota exceeded?):', e);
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

  // Remove any cart item that has been paused or removed from live catalogue
  useEffect(() => {
    if (isCatalogLoading) return;
    const liveIds = new Set(liveProducts.map(p => p.id));
    setCart(prev => {
      const next = prev.filter(
        item => String(item.id || '').startsWith('custom-') || liveIds.has(item.id)
      );
      return next.length === prev.length ? prev : next;
    });
  }, [isCatalogLoading, liveProducts]);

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
  const loginWithPhone = (phone, name = '', asAdmin = false, adminPin = '') => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const isAdminUser = Boolean(asAdmin);

    let resolvedName = String(name || '').trim();
    if (!isAdminUser && (!resolvedName || resolvedName === 'Customer')) {
      try {
        const savedCust = JSON.parse(localStorage.getItem('hsw_saved_customer') || 'null');
        const savedDigits = String(savedCust?.phone || '').replace(/[^0-9]/g, '').slice(-10);
        if (savedCust?.name && (!savedDigits || savedDigits === cleanPhone.slice(-10))) {
          resolvedName = String(savedCust.name).trim();
        }
      } catch {}
    }

    const newUser = {
      phone: cleanPhone,
      name: resolvedName || (isAdminUser ? 'Store Admin' : 'Customer'),
      role: isAdminUser ? 'admin' : 'customer',
      isLoggedIn: true,
      adminPin: isAdminUser ? adminPin : ''
    };

    setUser(newUser);
    setIsAuthModalOpen(false);

    if (!isAdminUser && cleanPhone.length === 10) {
      setVerifiedUsers(prev => {
        const filtered = prev.filter(u => String(u.phone || '').slice(-10) !== cleanPhone);
        const next = [
          { phone: cleanPhone, name: newUser.name, role: 'customer', last_login: new Date().toISOString() },
          ...filtered
        ];
        try { localStorage.setItem('hsw_verified_phones', JSON.stringify(next)); } catch {}
        return next;
      });
    }

    if (isAdminUser && storageMode === 'supabase' && adminPin) {
      refreshProducts(adminPin);
      refreshOrders(adminPin);
      refreshSettings(adminPin);
      refreshVerifiedUsers(adminPin);
    }

    if (authCallback) {
      authCallback();
      setAuthCallback(null);
    }
  };

  const updateUserName = async (nextName) => {
    const cleanName = String(nextName || '').trim().slice(0, 80);
    if (!cleanName) return;

    setUser(prev => {
      if (!prev?.isLoggedIn) return prev;
      return { ...prev, name: cleanName };
    });

    const cleanPhone = String(user?.phone || '').replace(/[^0-9]/g, '').slice(-10);
    if (storageMode === 'supabase' && cleanPhone.length === 10) {
      fetch('/api/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update-profile',
          phone: cleanPhone,
          name: cleanName,
          role: user?.role === 'admin' ? 'admin' : 'customer'
        })
      }).catch(() => {});
    }
  };

  const logout = () => {
    setUser({ phone: '', name: '', role: 'guest', isLoggedIn: false, adminPin: '' });
    setUpiWebhookSecret('');
    setIsAdminModalOpen(false);
    refreshProducts('');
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

  // Upload photo/video directly to Supabase Storage via signed URL when on Vercel+Supabase
  const uploadProductMedia = async (file, folder = 'images') => {
    if (!file) throw new Error('No file selected');

    if (storageMode === 'supabase') {
      const res = await fetch('/api/upload-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': user.adminPin || ''
        },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          folder
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get upload URL');
      }

      const formBody = new FormData();
      formBody.append('cacheControl', '3600');
      formBody.append('', file);

      const uploadRes = await fetch(data.signedUrl, {
        method: 'PUT',
        headers: {
          'x-upsert': 'true'
        },
        body: formBody
      });

      if (!uploadRes.ok) {
        const errText = await uploadRes.text().catch(() => '');
        throw new Error(`Media upload to Supabase Storage failed (${uploadRes.status}): ${errText}`);
      }

      return data.publicUrl;
    }

    // Local browser fallback (no Supabase configured yet)
    if (folder === 'videos' && file.size > 3 * 1024 * 1024) {
      return URL.createObjectURL(file);
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) resolve(event.target.result);
        else reject(new Error('Could not read file'));
      };
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.readAsDataURL(file);
    });
  };

  // Admin Catalog Methods
  const addProduct = async (productData) => {
    const newId = 'hsw-' + Date.now();
    const baseProd = normalizeProductPayload({
      rating: 5.0,
      reviewsCount: 1,
      inStock: true,
      featured: true,
      ...productData,
      id: newId
    });

    if (storageMode === 'supabase') {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': user.adminPin || ''
        },
        body: JSON.stringify(baseProd)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to publish product to Supabase');
      }
      setProducts(prev => [data.product, ...prev]);
      return data.product;
    }

    setProducts(prev => [baseProd, ...prev]);
    return baseProd;
  };

  const updateProduct = async (id, updatedData) => {
    const existing = products.find(p => p.id === id) || {};
    const merged = normalizeProductPayload({ ...existing, ...updatedData, id }, existing);

    if (storageMode === 'supabase') {
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': user.adminPin || ''
        },
        body: JSON.stringify(merged)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update product in Supabase');
      }
      setProducts(prev => prev.map(item => (item.id === id ? data.product : item)));
      return data.product;
    }

    setProducts(prev => prev.map(item => (item.id === id ? merged : item)));
    return merged;
  };

  const deleteProduct = async (id) => {
    if (storageMode === 'supabase') {
      const res = await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          'x-admin-pin': user.adminPin || ''
        }
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete product from Supabase');
      }
    }

    setProducts(prev => prev.filter(p => p.id !== id));
    setCart(prev => prev.filter(item => item.id !== id));
    setWishlist(prev => prev.filter(wId => wId !== id));
    setQuickViewProduct(prev => (prev?.id === id ? null : prev));
  };

  const updateProductStock = async (id, nextStock, nextThreshold = null) => {
    const cleanStock = Math.max(0, Number(nextStock) || 0);
    const hasThreshold = nextThreshold !== null && nextThreshold !== undefined;
    const cleanThreshold = hasThreshold ? Math.max(1, Number(nextThreshold) || 5) : null;

    if (storageMode === 'supabase') {
      const payload = { id, stockQuantity: cleanStock };
      if (hasThreshold) payload.lowStockThreshold = cleanThreshold;
      const res = await fetch('/api/products', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': user.adminPin || ''
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update stock quantity');
      }
      setProducts(prev => prev.map(item => (item.id === id ? data.product : item)));
      return data.product;
    }

    setProducts(prev =>
      prev.map(item =>
        item.id === id
          ? {
              ...item,
              stockQuantity: cleanStock,
              inStock: cleanStock > 0,
              ...(hasThreshold ? { lowStockThreshold: cleanThreshold } : {})
            }
          : item
      )
    );
  };

  const toggleProductPause = async (id, nextPaused) => {
    const cleanPaused = Boolean(nextPaused);

    if (storageMode === 'supabase') {
      const res = await fetch('/api/products', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': user.adminPin || ''
        },
        body: JSON.stringify({ id, isPaused: cleanPaused })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update product visibility');
      }
      setProducts(prev => prev.map(item => (item.id === id ? data.product : item)));
    } else {
      setProducts(prev =>
        prev.map(item => (item.id === id ? { ...item, isPaused: cleanPaused } : item))
      );
    }

    if (cleanPaused) {
      setCart(prev => prev.filter(item => item.id !== id));
      setQuickViewProduct(prev => (prev?.id === id ? null : prev));
    }
  };

  const resetToDefaultCatalog = async () => {
    if (storageMode === 'supabase') {
      const res = await fetch('/api/products?action=reset', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-pin': user.adminPin || ''
        },
        body: JSON.stringify({ items: INITIAL_PRODUCTS })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to reset catalog in Supabase');
      }
      setProducts(data.products);
      return;
    }

    setProducts(INITIAL_PRODUCTS);
  };

  // Cart Methods
  const addToCart = (product, size, color, quantity = 1, customDetails = null, openDrawer = true) => {
    const isCustom = Boolean(customDetails) || String(product.id || '').startsWith('custom-');
    const availableStock = isCustom ? 999 : Number(product.stockQuantity ?? (product.inStock === false ? 0 : 25));

    if (!isCustom && (product.isPaused || product.inStock === false || availableStock <= 0)) {
      return;
    }

    const colorObj = color || (product.colors && product.colors[0]) || { name: 'Standard', hex: '#334155' };
    const chosenSize = size || (product.sizes && product.sizes[0]) || 'L';

    const itemKey = customDetails
      ? `${product.id}-${chosenSize}-${customDetails.playerName}-${customDetails.playerNumber}`
      : `${product.id}-${chosenSize}-${colorObj.name}`;

    setCart(prev => {
      const existing = prev.find(item => item.itemKey === itemKey);
      if (existing) {
        const cappedQty = isCustom
          ? existing.quantity + quantity
          : Math.min(availableStock, existing.quantity + quantity);
        return prev.map(item =>
          item.itemKey === itemKey ? { ...item, quantity: cappedQty } : item
        );
      } else {
        const cappedQty = isCustom ? quantity : Math.min(availableStock, quantity);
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
            quantity: cappedQty,
            isCustom: !!customDetails,
            customDetails
          }
        ];
      }
    });

    if (openDrawer) {
      setIsCartOpen(true);
    }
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

  // Keep applied coupon valid against Admin coupon settings
  useEffect(() => {
    if (!appliedCoupon) return;
    const match = activeCoupons.find(c => c.code === appliedCoupon.code);
    if (!match) {
      setAppliedCoupon(null);
    }
  }, [couponsEnabled, coupons, appliedCoupon, activeCoupons]);

  // Coupons
  const applyCoupon = (code) => {
    if (!couponsEnabled) {
      setCouponError('Coupons are currently disabled by store.');
      return false;
    }
    const trimmed = (code || '').trim().toUpperCase();
    if (!trimmed) {
      setCouponError('Please enter a coupon code');
      return false;
    }
    const found = activeCoupons.find(c => c.code === trimmed);
    if (found) {
      setAppliedCoupon({
        code: found.code,
        description: found.description,
        discountPercent: found.type === 'percent' ? Number(found.value) : undefined,
        flatDiscount: found.type === 'flat' ? Number(found.value) : undefined
      });
      setCouponError('');
      return true;
    } else {
      const suggestions = activeCoupons.slice(0, 2).map(c => c.code).join(' or ');
      setCouponError(suggestions ? `Invalid coupon. Try ${suggestions}` : 'Invalid or expired coupon code.');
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

  // Orders (Prepaid UPI Only)
  const acceptAutoVerifiedOrder = useCallback((savedOrder) => {
    if (!savedOrder) return;
    setOrders(prev => {
      const exists = prev.some(o => o.orderNumber === savedOrder.orderNumber);
      return exists
        ? prev.map(o => (o.orderNumber === savedOrder.orderNumber ? savedOrder : o))
        : [savedOrder, ...prev];
    });
    setLatestOrder(savedOrder);
    setCart([]);
    setAppliedCoupon(null);
    refreshProducts();
  }, [refreshProducts]);

  const placeOrder = async (orderInfo) => {
    const orderNumber = orderInfo.orderNumber || ('HSW-' + Math.floor(100000 + Math.random() * 900000));
    const effectiveTotal = Number(orderInfo.paidAmountOverride ?? finalTotal);
    const paymentDetails = {
      utrNumber: String(orderInfo.paymentDetails?.utrNumber || '').trim(),
      payerUpiId: String(orderInfo.paymentDetails?.payerUpiId || '').trim(),
      merchantUpiId: orderInfo.paymentDetails?.merchantUpiId || merchantUpiId,
      paidAmount: effectiveTotal,
      paidAt: new Date().toISOString()
    };

    const orderData = {
      orderNumber,
      date: new Date().toISOString(),
      items: [...cart],
      subtotal: cartSubtotal,
      couponDiscount,
      couponCode: appliedCoupon?.code || null,
      shippingCost,
      finalTotal: effectiveTotal,
      customer: orderInfo.customer,
      paymentMethod: 'upi',
      paymentStatus: 'Paid (UPI - Pending Verification)',
      paymentDetails,
      status: 'Confirmed & Awaiting Payment Check'
    };

    if (storageMode === 'supabase') {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not record order in database.');
      }
      const savedOrder = data.order || orderData;
      fetch('/api/upi-auto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark-manual-confirmed', orderNumber })
      }).catch(() => {});
      setOrders(prev => [savedOrder, ...prev]);
      setLatestOrder(savedOrder);
      clearCart();
      // Sync remaining stock & sold counts immediately
      refreshProducts();
      return savedOrder;
    }

    // Local fallback: also deduct local stock & increment soldCount
    const qtyById = {};
    for (const it of orderData.items) {
      if (!it.id || String(it.id).startsWith('custom-')) continue;
      qtyById[it.id] = (qtyById[it.id] || 0) + (Number(it.quantity) || 1);
    }
    setProducts(prev =>
      prev.map(p => {
        const bought = qtyById[p.id];
        if (!bought) return p;
        const currStock = Number(p.stockQuantity ?? 25);
        const nextStock = Math.max(0, currStock - bought);
        return {
          ...p,
          stockQuantity: nextStock,
          soldCount: Number(p.soldCount ?? 0) + bought,
          inStock: nextStock > 0
        };
      })
    );

    setOrders(prev => [orderData, ...prev]);
    setLatestOrder(orderData);
    clearCart();
    return orderData;
  };

  const fetchMyOrders = async (phoneInput, orderNumberInput = '') => {
    const cleanPhone = String(phoneInput || '').replace(/[^0-9]/g, '').slice(-10);
    const cleanOrderNo = String(orderNumberInput || '').trim().toUpperCase();
    if (cleanPhone.length !== 10) {
      throw new Error('Please enter a valid 10-digit mobile number.');
    }

    if (storageMode === 'supabase') {
      const qs = new URLSearchParams({ phone: cleanPhone });
      if (cleanOrderNo) qs.set('orderNumber', cleanOrderNo);
      const res = await fetch(`/api/orders?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not fetch orders.');
      return data.orders || [];
    }

    return orders.filter(ord => {
      const rowPhone = String(ord.customer?.phone || '').replace(/[^0-9]/g, '').slice(-10);
      if (rowPhone !== cleanPhone) return false;
      if (cleanOrderNo && String(ord.orderNumber || '').toUpperCase() !== cleanOrderNo) return false;
      return true;
    });
  };

  const updateOrderStatus = async (orderNumber, newStatus = null, newPaymentStatus = null) => {
    setOrders(prev =>
      prev.map(o =>
        o.orderNumber === orderNumber
          ? {
              ...o,
              ...(newStatus ? { status: newStatus } : {}),
              ...(newPaymentStatus ? { paymentStatus: newPaymentStatus } : {})
            }
          : o
      )
    );

    if (storageMode === 'supabase') {
      try {
        const res = await fetch('/api/orders', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-pin': user.adminPin || ''
          },
          body: JSON.stringify({
            orderNumber,
            ...(newStatus ? { status: newStatus } : {}),
            ...(newPaymentStatus ? { paymentStatus: newPaymentStatus } : {})
          })
        });
        const data = await res.json();
        if (res.ok && data.order) {
          setOrders(prev => prev.map(o => (o.orderNumber === orderNumber ? data.order : o)));
        }
      } catch (err) {
        console.error('Failed to update order status in Supabase:', err);
      }
    }
  };

  // Format and launch WhatsApp message for an order
  const sendOrderToWhatsApp = (order) => {
    const itemList = order.items.map((it, idx) =>
      `${idx + 1}. *${it.name}* (Qty: ${it.quantity}, Size: ${it.size}, Color: ${it.color?.name || 'Standard'}) - ₹${it.price * it.quantity}`
    ).join('%0A');

    const utrLine = order.paymentDetails?.utrNumber
      ? `*UPI UTR / Ref:* ${encodeURIComponent(order.paymentDetails.utrNumber)}%0A`
      : '';

    const message = `*NEW PREPAID ORDER - HARYANA SPORTS WEAR*%0A` +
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
      `*TOTAL PAID:* ₹${order.finalTotal}%0A` +
      `*Payment Mode:* PREPAID UPI (${order.paymentStatus})%0A` +
      utrLine +
      `----------------------------------------%0A` +
      `Facility: Guard room, Near Halwara Airforce station, Ludhiana (141106)`;

    return `https://wa.me/91${OFFICIAL_PHONE}?text=${message}`;
  };

  return (
    <CartContext.Provider
      value={{
        // Products & Dynamic Catalog
        products,
        liveProducts,
        storageMode,
        backendError,
        isCatalogLoading,
        refreshProducts,
        refreshOrders,
        uploadProductMedia,
        addProduct,
        updateProduct,
        updateProductStock,
        toggleProductPause,
        deleteProduct,
        resetToDefaultCatalog,

        // Phone Auth
        user,
        loginWithPhone,
        updateUserName,
        logout,
        requireAuth,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authMode,
        setAuthMode,
        openAuthModal,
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
        isOrderTrackingOpen,
        setIsOrderTrackingOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        quickViewProduct,
        setQuickViewProduct,
        catalogSearch,
        setCatalogSearch,

        // Store Payment, OTP & Coupon Settings
        merchantUpiId,
        savedUpiIds,
        removeSavedUpi,
        merchantName,
        phoneEmailClientId,
        updateStoreSettings,
        refreshSettings,
        autoUpiEnabled,
        upiWebhookSecret,
        updateAutoUpiSettings,
        otpOnceOnly,
        updateOtpPolicySetting,
        verifiedUsers,
        refreshVerifiedUsers,
        revokeVerifiedUser,
        couponsEnabled,
        coupons,
        activeCoupons,
        updateCouponSettings,

        // Category Types
        categoryTypes,
        allCategories,
        addCategoryType,
        removeCategoryType,
        updateCategoryTypes,
        getProductCategoryId,
        getProductCategoryLabel,

        // Orders
        orders,
        placeOrder,
        acceptAutoVerifiedOrder,
        fetchMyOrders,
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
