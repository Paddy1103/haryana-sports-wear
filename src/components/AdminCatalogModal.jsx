import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Plus, 
  Edit3, 
  Trash2, 
  Video, 
  Image as ImageIcon, 
  Package, 
  Check, 
  ExternalLink, 
  MessageSquare, 
  ShoppingBag,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Percent,
  Upload,
  FileVideo,
  FileImage,
  RefreshCw,
  Database,
  AlertCircle,
  QrCode,
  Search,
  Copy,
  CheckCircle2,
  IndianRupee,
  Settings,
  Tag,
  ToggleLeft,
  ToggleRight,
  PauseCircle,
  PlayCircle,
  LogOut,
  LayoutDashboard,
  Boxes,
  Download,
  Smartphone
} from 'lucide-react';
import QRCode from 'qrcode';
import { useCart, OFFICIAL_PHONE } from '../context/CartContext';
import AdminDashboardTab from './admin/AdminDashboardTab';
import AdminStockTab from './admin/AdminStockTab';

const AVAILABLE_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '28', '30', '32', '34', '36', '38', '40'];

const PRESET_COLORS = [
  { name: 'Midnight Navy', hex: '#1E293B' },
  { name: 'Olive Green', hex: '#4B5320' },
  { name: 'Camo Green', hex: '#3F6212' },
  { name: 'Charcoal Black', hex: '#111827' },
  { name: 'Khaki Sand', hex: '#C2B280' },
  { name: 'PT White', hex: '#F8FAFC' },
  { name: 'Sky Blue', hex: '#0284C7' },
  { name: 'Maroon', hex: '#7F1D1D' },
  { name: 'Slate Grey', hex: '#475569' }
];

const PRESET_IMAGES = [
  { label: 'Jacket & Outerwear', url: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?w=800&auto=format&fit=crop&q=80' },
  { label: 'Camo Sportswear', url: 'https://images.unsplash.com/photo-1579829366248-204fe8413f31?w=800&auto=format&fit=crop&q=80' },
  { label: 'Athletic Singlet', url: 'https://images.unsplash.com/photo-1508974239320-0a029497e820?w=800&auto=format&fit=crop&q=80' },
  { label: 'Tracksuit & PT', url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800&auto=format&fit=crop&q=80' },
  { label: 'Training Gear', url: 'https://images.unsplash.com/photo-1534367507873-d2d7e24c797f?w=800&auto=format&fit=crop&q=80' },
  { label: 'Winter Bomber Jacket', url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80' }
];

const PRESET_VIDEOS = [
  { label: 'Outdoor Training Clip', url: 'https://assets.mixkit.co/videos/preview/mixkit-fighter-jet-flying-in-the-clouds-41378-large.mp4' },
  { label: 'Endurance Workout', url: 'https://assets.mixkit.co/videos/preview/mixkit-athlete-training-with-a-battle-rope-41584-large.mp4' },
  { label: 'Physical Track Drill', url: 'https://assets.mixkit.co/videos/preview/mixkit-runner-taking-off-on-a-running-track-41551-large.mp4' }
];

export default function AdminCatalogModal() {
  const { 
    isAdminModalOpen, 
    setIsAdminModalOpen, 
    products, 
    storageMode,
    backendError,
    refreshProducts,
    refreshOrders,
    uploadProductMedia,
    addProduct, 
    updateProduct, 
    updateProductStock,
    toggleProductPause,
    deleteProduct, 
    orders,
    updateOrderStatus,
    logout,
    setIsAuthModalOpen,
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
    updateCouponSettings,
    categoryTypes,
    addCategoryType,
    removeCategoryType,
    getProductCategoryId,
    getProductCategoryLabel
  } = useCart();

  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'orders', 'stock', 'catalog', 'coupons', 'settings', 'form'
  const [editingId, setEditingId] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadImageProgress, setUploadImageProgress] = useState('');
  const [extraImageUrlInput, setExtraImageUrlInput] = useState('');
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [imageUploadSource, setImageUploadSource] = useState('file'); // 'file' or 'url'
  const [videoUploadSource, setVideoUploadSource] = useState('file'); // 'file' or 'url'
  const [orderSearch, setOrderSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all'); // 'all' | 'pending' | 'verified'
  const [orderStatusFilter, setOrderStatusFilter] = useState('all'); // 'all' | 'awaiting' | 'processing' | 'dispatched' | 'outForDelivery' | 'delivered'
  const [copiedUtr, setCopiedUtr] = useState('');
  const [upiInput, setUpiInput] = useState(merchantUpiId || '9416939441@upi');
  const [merchantNameInput, setMerchantNameInput] = useState(merchantName || 'Haryana Sports Wear');
  const [phoneEmailInput, setPhoneEmailInput] = useState(phoneEmailClientId ?? '14394453035108648747');
  const [previewQrUrl, setPreviewQrUrl] = useState('');
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState('percent');
  const [newCouponValue, setNewCouponValue] = useState('15');
  const [newCouponDesc, setNewCouponDesc] = useState('');
  const [isSavingCoupons, setIsSavingCoupons] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [isSavingAutoUpi, setIsSavingAutoUpi] = useState(false);
  const [testCreditAmount, setTestCreditAmount] = useState('');
  const [testWebhookStatus, setTestWebhookStatus] = useState('');
  const [isSavingOtpPolicy, setIsSavingOtpPolicy] = useState(false);
  const [catalogListMode, setCatalogListMode] = useState('live'); // 'live' | 'paused'
  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'ordered' | 'low' | 'out'
  const [pausingId, setPausingId] = useState(null);
  const [newCareInput, setNewCareInput] = useState('');
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [showInlineCategoryCreator, setShowInlineCategoryCreator] = useState(false);

  const imageFileInputRef = useRef(null);
  const videoFileInputRef = useRef(null);

  useEffect(() => {
    if (!isAdminModalOpen) return;
    refreshProducts();
    refreshOrders();
  }, [isAdminModalOpen, refreshProducts, refreshOrders]);

  useEffect(() => {
    setUpiInput(merchantUpiId || '9416939441@upi');
    setMerchantNameInput(merchantName || 'Haryana Sports Wear');
  }, [merchantUpiId, merchantName]);

  useEffect(() => {
    if (!isAdminModalOpen || activeTab !== 'settings') return;
    const cleanUpi = String(upiInput || '').trim();
    if (!cleanUpi || !cleanUpi.includes('@')) {
      setPreviewQrUrl('');
      return;
    }
    const params = new URLSearchParams({
      pa: cleanUpi,
      pn: String(merchantNameInput || 'Haryana Sports Wear').trim(),
      am: '1.00',
      cu: 'INR',
      tn: 'HSW UPI Test'
    });
    const testUri = `upi://pay?${params.toString().replace(/\+/g, '%20')}`;
    let cancelled = false;
    QRCode.toDataURL(testUri, { width: 160, margin: 2, color: { dark: '#0f172a', light: '#ffffff' } })
      .then((url) => {
        if (!cancelled) setPreviewQrUrl(url);
      })
      .catch(() => {
        if (!cancelled) setPreviewQrUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [isAdminModalOpen, activeTab, upiInput, merchantNameInput]);

  // Form state
  const DEFAULT_CARE_INSTRUCTIONS = [
    'Cold gentle wash with mild detergent',
    'Dry in shade away from harsh sunlight',
    'Do not bleach or iron printed/reflective logos'
  ];

  const defaultCat = categoryTypes?.[0] || { id: 'tracksuits', name: 'Tracksuits & Warmups' };

  const initialForm = {
    name: '',
    tagline: '',
    sport: defaultCat.name,
    category: defaultCat.id,
    gender: 'Unisex',
    price: 1999,
    originalPrice: 2799,
    stockQuantity: 25,
    lowStockThreshold: 5,
    badge: 'Popular',
    image: PRESET_IMAGES[0].url,
    images: [PRESET_IMAGES[0].url],
    videoUrl: PRESET_VIDEOS[0].url,
    sizes: ['M', 'L', 'XL'],
    colors: [
      { name: 'Standard Navy', hex: '#1E293B', image: PRESET_IMAGES[0].url }
    ],
    features: ['Durable ripstop fabric', 'Reinforced stitching', 'Breathable moisture-wicking weave'],
    care: [...DEFAULT_CARE_INSTRUCTIONS],
    description: 'High-quality sportswear, tracksuits, and athletic gear supplied by Haryana Sports Wear, Halwara, Ludhiana.'
  };

  const [formData, setFormData] = useState(initialForm);

  if (!isAdminModalOpen) return null;

  const showSuccess = (msg) => {
    setErrorMessage('');
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3500);
  };

  const showError = (msg) => {
    setSuccessMessage('');
    setErrorMessage(msg);
  };

  const handleOpenAddForm = (presetCatId = null) => {
    setEditingId(null);
    setErrorMessage('');
    setNewCareInput('');
    setShowInlineCategoryCreator(false);
    const chosenCat = (categoryTypes || []).find(c => c.id === presetCatId) || defaultCat;
    setFormData({
      ...initialForm,
      category: chosenCat.id,
      sport: chosenCat.name
    });
    setActiveTab('form');
  };

  const handleOpenEditForm = (prod) => {
    setEditingId(prod.id);
    setErrorMessage('');
    setShowInlineCategoryCreator(false);
    const resolvedId = getProductCategoryId ? getProductCategoryId(prod) : (prod.category || defaultCat.id);
    const matchedCat = (categoryTypes || []).find(c => c.id === resolvedId);
    const resolvedName = matchedCat?.name || (getProductCategoryLabel ? getProductCategoryLabel(prod) : defaultCat.name);
    const primaryImage = prod.image || PRESET_IMAGES[0].url;
    const existingImages = Array.from(
      new Set([
        primaryImage,
        ...(Array.isArray(prod.images) ? prod.images.filter(Boolean) : [])
      ].filter(Boolean))
    );
    const existingColors = Array.isArray(prod.colors) && prod.colors.length > 0
      ? prod.colors.map((c, idx) => (idx === 0 ? { ...c, image: c.image || primaryImage } : c))
      : [{ name: 'Standard', hex: '#334155', image: primaryImage }];

    setFormData({
      name: prod.name || '',
      tagline: prod.tagline || '',
      sport: resolvedName,
      category: resolvedId,
      gender: prod.gender || 'Unisex',
      price: prod.price || 1999,
      originalPrice: prod.originalPrice || Math.round(prod.price * 1.3),
      stockQuantity: prod.stockQuantity ?? 25,
      lowStockThreshold: prod.lowStockThreshold ?? 5,
      badge: prod.badge || 'Featured',
      image: primaryImage,
      images: existingImages,
      videoUrl: prod.videoUrl || '',
      sizes: prod.sizes || ['M', 'L', 'XL'],
      colors: existingColors,
      features: prod.features || ['Premium fabric', 'Quality tested'],
      care: Array.isArray(prod.care) && prod.care.length > 0
        ? prod.care
        : [...DEFAULT_CARE_INSTRUCTIONS],
      description: prod.description || ''
    });
    setNewCareInput('');
    setExtraImageUrlInput('');
    setActiveTab('form');
  };

  const handleToggleSize = (s) => {
    setFormData(prev => {
      const exists = prev.sizes.includes(s);
      return {
        ...prev,
        sizes: exists ? prev.sizes.filter(x => x !== s) : [...prev.sizes, s]
      };
    });
  };

  const updatePrimaryImage = (newUrl) => {
    const clean = String(newUrl || '').trim();
    setFormData(prev => {
      const rest = (prev.images || []).filter(u => u && u !== clean && u !== prev.image);
      const nextImages = clean ? [clean, ...rest] : rest;
      const updatedColors = Array.isArray(prev.colors) && prev.colors.length > 0
        ? prev.colors.map((c, idx) => (idx === 0 ? { ...c, image: clean } : c))
        : [{ name: 'Standard', hex: '#334155', image: clean }];
      return {
        ...prev,
        image: clean,
        images: nextImages,
        colors: updatedColors
      };
    });
  };

  const addGalleryImages = (urlsToAdd, replaceUntouchedDefault = false) => {
    const validUrls = (urlsToAdd || []).map(u => String(u || '').trim()).filter(Boolean);
    if (validUrls.length === 0) return;

    setFormData(prev => {
      const currentImgs = Array.isArray(prev.images) ? prev.images.filter(Boolean) : [];
      const isUntouchedDefault =
        replaceUntouchedDefault &&
        !editingId &&
        currentImgs.length <= 1 &&
        (currentImgs.length === 0 || currentImgs[0] === PRESET_IMAGES[0].url);

      const merged = isUntouchedDefault
        ? Array.from(new Set(validUrls))
        : Array.from(new Set([...currentImgs, ...validUrls]));

      const nextPrimary = merged[0] || prev.image;
      const updatedColors = Array.isArray(prev.colors) && prev.colors.length > 0
        ? prev.colors.map((c, idx) => (idx === 0 ? { ...c, image: nextPrimary } : c))
        : [{ name: 'Standard', hex: '#334155', image: nextPrimary }];

      return {
        ...prev,
        image: nextPrimary,
        images: merged,
        colors: updatedColors
      };
    });
  };

  const setGalleryImageAsMain = (targetUrl) => {
    setFormData(prev => {
      const nextImages = [targetUrl, ...(prev.images || []).filter(u => u && u !== targetUrl)];
      const updatedColors = Array.isArray(prev.colors) && prev.colors.length > 0
        ? prev.colors.map((c, idx) => (idx === 0 ? { ...c, image: targetUrl } : c))
        : [{ name: 'Standard', hex: '#334155', image: targetUrl }];
      return {
        ...prev,
        image: targetUrl,
        images: nextImages,
        colors: updatedColors
      };
    });
  };

  const removeGalleryImage = (targetUrl) => {
    setFormData(prev => {
      const nextImages = (prev.images || []).filter(u => u && u !== targetUrl);
      if (nextImages.length === 0) return prev;
      const nextPrimary = nextImages[0];
      const updatedColors = Array.isArray(prev.colors) && prev.colors.length > 0
        ? prev.colors.map((c, idx) => (idx === 0 ? { ...c, image: nextPrimary } : c))
        : [{ name: 'Standard', hex: '#334155', image: nextPrimary }];
      return {
        ...prev,
        image: nextPrimary,
        images: nextImages,
        colors: updatedColors
      };
    });
  };

  // Multi-Image Upload from PC or Mobile
  const handleImageFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploadingImage(true);
    setErrorMessage('');
    const uploadedUrls = [];
    try {
      for (let i = 0; i < files.length; i++) {
        setUploadImageProgress(`Uploading ${i + 1} of ${files.length}...`);
        const uploadedUrl = await uploadProductMedia(files[i], 'images');
        if (uploadedUrl) uploadedUrls.push(uploadedUrl);
      }
      addGalleryImages(uploadedUrls, true);
      showSuccess(
        storageMode === 'supabase'
          ? `Uploaded ${uploadedUrls.length} photo${uploadedUrls.length > 1 ? 's' : ''} to Supabase Storage!`
          : `Loaded ${uploadedUrls.length} photo${uploadedUrls.length > 1 ? 's' : ''} from device (local demo mode).`
      );
    } catch (err) {
      if (uploadedUrls.length > 0) {
        addGalleryImages(uploadedUrls, true);
      }
      showError(err.message || 'Image upload failed.');
    } finally {
      setIsUploadingImage(false);
      setUploadImageProgress('');
      e.target.value = '';
    }
  };

  // Video Upload from PC or Mobile
  const handleVideoFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingVideo(true);
    setErrorMessage('');
    try {
      const uploadedUrl = await uploadProductMedia(file, 'videos');
      setFormData(prev => ({
        ...prev,
        videoUrl: uploadedUrl
      }));
      showSuccess(
        storageMode === 'supabase'
          ? 'Video uploaded to Supabase Storage!'
          : 'Video loaded from device (local demo mode).'
      );
    } catch (err) {
      showError(err.message || 'Video upload failed.');
    } finally {
      setIsUploadingVideo(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    if (!formData.sizes || formData.sizes.length === 0) {
      showError('Please select at least one available size.');
      return;
    }

    const cleanedImages = Array.from(
      new Set([
        ...(Array.isArray(formData.images) ? formData.images : []),
        formData.image
      ].map(u => String(u || '').trim()).filter(Boolean))
    );
    const mainImage = cleanedImages[0] || formData.image || PRESET_IMAGES[0].url;

    const cleanedColors = (formData.colors || [])
      .map((c, idx) => ({
        name: String(c?.name || '').trim() || (idx === 0 ? 'Standard' : ''),
        hex: c?.hex || '#1E293B',
        image: String(c?.image || '').trim() || mainImage
      }))
      .filter((c) => Boolean(c.name));

    const cleanedCare = (formData.care || [])
      .map(c => String(c || '').trim())
      .filter(Boolean);

    const chosenCategory = (categoryTypes || []).find(c => c.id === formData.category) || defaultCat;
    const payload = {
      ...formData,
      category: chosenCategory.id,
      sport: chosenCategory.name,
      image: mainImage,
      images: cleanedImages.length > 0 ? cleanedImages : [mainImage],
      colors: cleanedColors.length > 0
        ? cleanedColors
        : [{ name: 'Standard', hex: '#1E293B', image: mainImage }],
      care: cleanedCare
    };

    setIsSaving(true);
    setErrorMessage('');
    try {
      if (editingId) {
        await updateProduct(editingId, payload);
        showSuccess(`Updated "${formData.name}" in live catalogue!`);
      } else {
        await addProduct(payload);
        showSuccess(`Published "${formData.name}" to live catalogue!`);
      }
      setActiveTab('catalog');
    } catch (err) {
      showError(err.message || 'Could not save product.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from the live catalogue?`)) {
      return;
    }

    setDeletingId(id);
    setErrorMessage('');
    try {
      await deleteProduct(id);
      showSuccess(`Removed "${name}" from catalogue.`);
    } catch (err) {
      showError(err.message || 'Could not delete item.');
    } finally {
      setDeletingId(null);
    }
  };

  // Calculate discount percentage
  const calcDiscountPercent = () => {
    if (formData.originalPrice > formData.price) {
      return Math.round(((formData.originalPrice - formData.price) / formData.originalPrice) * 100);
    }
    return 0;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/90 flex items-end sm:items-center justify-center p-0 sm:p-6 touch-pinch-zoom overscroll-none animate-modal-fade"
      onClick={() => setIsAdminModalOpen(false)}
    >
      <div
        className="relative bg-brand-surface border border-brand-border rounded-t-3xl sm:rounded-3xl max-w-6xl w-full max-h-[92dvh] sm:max-h-[90dvh] flex flex-col shadow-2xl overflow-hidden animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Sheet Handle Pill */}
        <div className="sm:hidden w-full flex justify-center pt-2 pb-1 bg-slate-950 flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-600/80" />
        </div>

        {/* Top Header */}
        <div className="flex-shrink-0 p-3.5 sm:p-5 border-b border-brand-border bg-slate-950 space-y-2.5 sm:space-y-0 sm:flex sm:items-center sm:justify-between gap-3">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-red-600/20 border border-red-500/50 flex items-center justify-center text-red-400 flex-shrink-0">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display text-base sm:text-xl font-extrabold text-white uppercase tracking-wider truncate">
                    Admin Portal
                  </h2>
                  <span className="bg-red-600 text-white border border-red-400/70 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wide">
                    LOGGED IN AS ADMIN
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                  Haryana Sports Wear • +91 {OFFICIAL_PHONE}
                </p>
              </div>
            </div>

            {/* Mobile Close Button Always Visible Top-Right */}
            <button
              type="button"
              onClick={() => setIsAdminModalOpen(false)}
              className="sm:hidden px-3 py-1.5 min-h-[36px] flex items-center justify-center gap-1 rounded-full bg-slate-800 hover:bg-red-600 text-white border border-white/25 flex-shrink-0 text-xs font-bold shadow"
              aria-label="Close Admin Portal"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                storageMode === 'supabase'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
              }`}
              title={
                storageMode === 'supabase'
                  ? 'Changes publish directly to live database for all visitors'
                  : 'Currently running in browser localStorage demo mode'
              }
            >
              <Database className="w-3 h-3" />
              <span>{storageMode === 'supabase' ? 'Supabase Live' : 'Local Demo Mode'}</span>
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  refreshProducts();
                  refreshOrders();
                }}
                className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-brand-border transition-colors"
                title="Sync latest products & orders"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={logout}
                className="px-2.5 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 text-xs font-bold flex items-center gap-1 transition-colors"
                title="Logout from Admin"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAdminModalOpen(false)}
                className="hidden sm:flex px-3 py-1.5 min-h-[36px] items-center justify-center gap-1.5 rounded-full bg-slate-800 hover:bg-red-600 text-white border border-white/25 transition-colors text-xs font-bold shadow"
                aria-label="Close Admin Portal"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation (Mobile Horizontal Scroll + Quick Add Button) */}
        <div className="flex-shrink-0 px-3 sm:px-6 border-b border-brand-border bg-brand-dark/90 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 sm:gap-2.5 overflow-x-auto scrollbar-none flex-nowrap min-w-0">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-3 px-2.5 sm:px-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ${
                activeTab === 'dashboard'
                  ? 'border-amber-400 text-amber-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('orders');
                refreshOrders();
              }}
              className={`py-3 px-2.5 sm:px-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ${
                activeTab === 'orders' 
                  ? 'border-amber-400 text-amber-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Orders ({orders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('stock')}
              className={`py-3 px-2.5 sm:px-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ${
                activeTab === 'stock'
                  ? 'border-amber-400 text-amber-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Boxes className="w-4 h-4" />
              <span>Stock</span>
            </button>

            <button
              onClick={() => setActiveTab('catalog')}
              className={`py-3 px-2.5 sm:px-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ${
                activeTab === 'catalog' 
                  ? 'border-amber-400 text-amber-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Catalogue ({products.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('coupons')}
              className={`py-3 px-2.5 sm:px-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ${
                activeTab === 'coupons'
                  ? 'border-amber-400 text-amber-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Tag className="w-4 h-4" />
              <span>
                Coupons ({couponsEnabled ? `${(coupons || []).filter(c => c.active !== false).length} ON` : 'OFF'})
              </span>
            </button>

            <button
              onClick={() => {
                setUpiInput(merchantUpiId || '9416939441@upi');
                setMerchantNameInput(merchantName || 'Haryana Sports Wear');
                setPhoneEmailInput(phoneEmailClientId ?? '14394453035108648747');
                refreshSettings();
                refreshVerifiedUsers();
                setActiveTab('settings');
              }}
              className={`py-3 px-2.5 sm:px-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ${
                activeTab === 'settings'
                  ? 'border-amber-400 text-amber-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>UPI &amp; OTP</span>
            </button>

            {activeTab === 'form' && (
              <span className="py-3 px-2.5 text-xs sm:text-sm font-bold border-b-2 border-emerald-400 text-emerald-400 flex items-center gap-1.5 whitespace-nowrap flex-shrink-0">
                <Edit3 className="w-4 h-4" />
                <span>{editingId ? 'Edit Item' : 'Add Item'}</span>
              </span>
            )}
          </div>

          {(activeTab === 'catalog' || activeTab === 'dashboard' || activeTab === 'stock') && (
            <button
              onClick={handleOpenAddForm}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-yellow-400 hover:to-amber-300 transition-all flex items-center gap-1 shadow-md flex-shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden xs:inline">Add Item</span>
            </button>
          )}
        </div>

        {/* Feedback Messages */}
        {storageMode === 'local' && backendError && (
          <div className="bg-amber-500/10 border-b border-amber-500/30 px-6 py-2.5 text-xs text-amber-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-400" />
            <span>
              <strong>Not publishing globally yet:</strong> {backendError}
            </span>
          </div>
        )}
        {successMessage && (
          <div className="bg-emerald-500/10 border-b border-emerald-500/30 px-6 py-2.5 text-xs text-emerald-400 flex items-center gap-2">
            <Check className="w-4 h-4 flex-shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="bg-red-500/10 border-b border-red-500/30 px-6 py-2.5 text-xs text-red-400 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="font-semibold">{errorMessage}</span>
            </div>
            {errorMessage.toLowerCase().includes('pin') && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setIsAuthModalOpen(true);
                }}
                className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] transition-colors"
              >
                Re-login as Admin
              </button>
            )}
          </div>
        )}

        {/* Tab Content Body */}
        <div
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y-zoom p-4 sm:p-6"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {/* TAB 0: ADMIN EXECUTIVE DASHBOARD */}
          {activeTab === 'dashboard' && (
            <AdminDashboardTab
              products={products}
              orders={orders}
              merchantUpiId={merchantUpiId}
              savedUpiIds={savedUpiIds}
              merchantName={merchantName}
              phoneEmailClientId={phoneEmailClientId}
              updateStoreSettings={updateStoreSettings}
              updateProductStock={updateProductStock}
              updateOrderStatus={updateOrderStatus}
              onNavigateTab={(tab) => {
                setActiveTab(tab);
                if (tab === 'orders') refreshOrders();
              }}
              onOpenStockFilter={(nextFilter) => {
                setStockFilter(nextFilter || 'all');
                setActiveTab('stock');
              }}
              onOpenOrderStatusFilter={(nextStatus) => {
                setOrderStatusFilter(nextStatus || 'all');
                setPaymentFilter('all');
                setActiveTab('orders');
                refreshOrders();
              }}
              onOpenAddForm={handleOpenAddForm}
              onOpenEditProduct={handleOpenEditForm}
              showSuccess={showSuccess}
              showError={showError}
            />
          )}

          {/* TAB 1B: FULL STOCK & INVENTORY CONSOLE */}
          {activeTab === 'stock' && (
            <AdminStockTab
              products={products}
              orders={orders}
              stockFilter={stockFilter}
              setStockFilter={setStockFilter}
              updateProductStock={updateProductStock}
              toggleProductPause={toggleProductPause}
              onOpenEditProduct={handleOpenEditForm}
              showSuccess={showSuccess}
              showError={showError}
            />
          )}

          {/* TAB 1: CATALOGUE & INVENTORY MANAGEMENT */}
          {activeTab === 'catalog' && (() => {
            const orderedByProductId = {};
            for (const ord of orders) {
              for (const it of ord.items || []) {
                if (!it.id) continue;
                orderedByProductId[it.id] = (orderedByProductId[it.id] || 0) + (Number(it.quantity) || 1);
              }
            }

            const activeProducts = products.filter(p => !p.isPaused);
            const pausedProducts = products.filter(p => Boolean(p.isPaused));

            const totalStockUnits = activeProducts.reduce((sum, p) => sum + (Number(p.stockQuantity ?? 25) || 0), 0);
            const lowStockCount = activeProducts.filter(p => {
              const s = Number(p.stockQuantity ?? 25);
              const t = Number(p.lowStockThreshold ?? 5);
              return s > 0 && s <= t;
            }).length;
            const outOfStockCount = activeProducts.filter(p => Number(p.stockQuantity ?? 25) <= 0).length;
            const totalUnitsOrdered = products.reduce(
              (sum, p) => sum + Math.max(Number(p.soldCount ?? 0), orderedByProductId[p.id] || 0),
              0
            );

            const baseList = catalogListMode === 'paused' ? pausedProducts : activeProducts;
            const visibleProducts = baseList.filter(p => {
              if (catalogListMode === 'paused') return true;
              const stockQty = Number(p.stockQuantity ?? 25);
              const lowThresh = Number(p.lowStockThreshold ?? 5);
              const orderedUnits = Math.max(Number(p.soldCount ?? 0), orderedByProductId[p.id] || 0);
              if (stockFilter === 'low') return stockQty > 0 && stockQty <= lowThresh;
              if (stockFilter === 'out') return stockQty <= 0;
              if (stockFilter === 'ordered') return orderedUnits > 0;
              return true;
            });

            const toggleStockFilter = (nextFilter) => {
              setCatalogListMode('live');
              setStockFilter(prev => (prev === nextFilter ? 'all' : nextFilter));
            };

            const handleCreateCategoryInCatalog = async () => {
              const raw = newCategoryInput.trim();
              if (!raw) return;
              setIsSavingCategory(true);
              setErrorMessage('');
              try {
                const created = await addCategoryType(raw);
                setNewCategoryInput('');
                showSuccess(`Category "${created.name}" added! You can now add items under it.`);
              } catch (err) {
                showError(err.message || 'Could not add category.');
              } finally {
                setIsSavingCategory(false);
              }
            };

            const handleDeleteCategory = async (cat) => {
              if (!window.confirm(`Remove category "${cat.name}" from store filters? Existing products will remain safe under Catalogue.`)) {
                return;
              }
              setIsSavingCategory(true);
              setErrorMessage('');
              try {
                await removeCategoryType(cat.id);
                showSuccess(`Removed category "${cat.name}".`);
              } catch (err) {
                showError(err.message || 'Could not remove category.');
              } finally {
                setIsSavingCategory(false);
              }
            };

            return (
              <div className="space-y-4">
                {/* Category Types Management Card */}
                <div className="p-3.5 sm:p-4 bg-brand-dark rounded-2xl border border-brand-border space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-sm font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Package className="w-4 h-4" />
                        <span>Manage Category Types ({(categoryTypes || []).length})</span>
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Add a Category Type below, then click &ldquo;+ Add Item&rdquo; inside it or pick it when adding products. All categories show to visitors automatically.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newCategoryInput}
                      onChange={(e) => setNewCategoryInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleCreateCategoryInCatalog();
                        }
                      }}
                      placeholder="New Category Type (e.g. Kabaddi Kits, Hoodies, Sports Shoes)"
                      className="flex-1 px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      disabled={isSavingCategory || !newCategoryInput.trim()}
                      onClick={handleCreateCategoryInCatalog}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs flex items-center gap-1 flex-shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isSavingCategory ? 'Saving...' : 'Add Category'}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(categoryTypes || []).map((cat) => {
                      const countInCat = products.filter(
                        p => (getProductCategoryId ? getProductCategoryId(p) : p.category) === cat.id
                      ).length;
                      return (
                        <div
                          key={cat.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-brand-surface border border-brand-border text-xs"
                        >
                          <span className="font-bold text-white">{cat.name}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-amber-300">
                            {countInCat}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleOpenAddForm(cat.id)}
                            className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-600/25 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 transition-colors"
                            title={`Add new item inside ${cat.name}`}
                          >
                            + Add Item
                          </button>
                          {(categoryTypes || []).length > 1 && (
                            <button
                              type="button"
                              disabled={isSavingCategory}
                              onClick={() => handleDeleteCategory(cat)}
                              className="p-0.5 rounded text-slate-400 hover:text-red-400 transition-colors"
                              title={`Remove category ${cat.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Interactive Reactive Inventory KPI Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCatalogListMode('live');
                      setStockFilter('all');
                    }}
                    className={`p-3 bg-brand-dark rounded-2xl text-left border transition-all active:scale-95 ${
                      catalogListMode === 'live' && stockFilter === 'all'
                        ? 'border-emerald-400 ring-2 ring-emerald-500/30'
                        : 'border-brand-border hover:border-emerald-500/40'
                    }`}
                  >
                    <p className="text-[10px] uppercase font-bold text-slate-400">Live Stock Units</p>
                    <p className="text-xl font-display font-black text-emerald-400 mt-0.5">{totalStockUnits}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Tap for all live</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleStockFilter('ordered')}
                    className={`p-3 bg-brand-dark rounded-2xl text-left border transition-all active:scale-95 ${
                      catalogListMode === 'live' && stockFilter === 'ordered'
                        ? 'border-sky-400 ring-2 ring-sky-500/30'
                        : 'border-sky-500/30 hover:border-sky-400/60'
                    }`}
                  >
                    <p className="text-[10px] uppercase font-bold text-sky-400">Total Units Ordered</p>
                    <p className="text-xl font-display font-black text-sky-300 mt-0.5">{totalUnitsOrdered}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Tap to filter ordered</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleStockFilter('low')}
                    className={`p-3 bg-brand-dark rounded-2xl text-left border transition-all active:scale-95 ${
                      catalogListMode === 'live' && stockFilter === 'low'
                        ? 'border-amber-400 ring-2 ring-amber-500/30'
                        : 'border-amber-500/30 hover:border-amber-400/60'
                    }`}
                  >
                    <p className="text-[10px] uppercase font-bold text-amber-400">Low Stock Alerts</p>
                    <p className="text-xl font-display font-black text-amber-300 mt-0.5">{lowStockCount}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Tap to view alerts</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleStockFilter('out')}
                    className={`p-3 bg-brand-dark rounded-2xl text-left border transition-all active:scale-95 ${
                      catalogListMode === 'live' && stockFilter === 'out'
                        ? 'border-red-400 ring-2 ring-red-500/30'
                        : 'border-red-500/30 hover:border-red-400/60'
                    }`}
                  >
                    <p className="text-[10px] uppercase font-bold text-red-400">Out of Stock</p>
                    <p className="text-xl font-display font-black text-red-400 mt-0.5">{outOfStockCount}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Tap to restock</p>
                  </button>
                </div>

                {/* Live Items vs Paused Items List Switcher */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 bg-brand-dark p-1 rounded-xl border border-brand-border">
                    <button
                      type="button"
                      onClick={() => setCatalogListMode('live')}
                      className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                        catalogListMode === 'live'
                          ? 'bg-emerald-600 text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>Live Products ({activeProducts.length})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCatalogListMode('paused');
                        setStockFilter('all');
                      }}
                      className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                        catalogListMode === 'paused'
                          ? 'bg-amber-500 text-slate-950 shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <PauseCircle className="w-3.5 h-3.5" />
                      <span>Paused List ({pausedProducts.length})</span>
                    </button>
                  </div>

                  {catalogListMode === 'live' && stockFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => setStockFilter('all')}
                      className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold hover:bg-amber-500/25"
                    >
                      Showing Filtered View • Tap to Show All ({activeProducts.length})
                    </button>
                  )}
                </div>

                {visibleProducts.length === 0 ? (
                  <div className="py-10 px-4 text-center bg-brand-dark/60 border border-brand-border rounded-2xl space-y-2">
                    <Package className="w-10 h-10 text-slate-500 mx-auto" />
                    <p className="text-sm font-bold text-white uppercase">
                      {catalogListMode === 'paused'
                        ? 'No Paused Products'
                        : stockFilter === 'low'
                        ? 'No Low Stock Alerts'
                        : stockFilter === 'out'
                        ? 'No Out of Stock Products'
                        : stockFilter === 'ordered'
                        ? 'No Ordered Products Yet'
                        : 'No Live Products'}
                    </p>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      {catalogListMode === 'paused'
                        ? 'Tap Pause on any live item to hide it from customers and keep it saved here for future activation.'
                        : 'Tap Live Stock Units above or Add Item to manage your products.'}
                    </p>
                  </div>
                ) : (
                <div className="grid grid-cols-1 gap-3">
                  {visibleProducts.map(prod => {
                    const stockQty = Number(prod.stockQuantity ?? 25);
                    const lowThresh = Number(prod.lowStockThreshold ?? 5);
                    const orderedUnits = Math.max(Number(prod.soldCount ?? 0), orderedByProductId[prod.id] || 0);
                    const isOut = stockQty <= 0;
                    const isLow = stockQty > 0 && stockQty <= lowThresh;
                    const isPaused = Boolean(prod.isPaused);

                    return (
                      <div
                        key={prod.id}
                        className={`border rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 transition-all ${
                          isPaused
                            ? 'bg-slate-900/80 border-amber-500/35'
                            : 'bg-brand-dark/80 border-brand-border hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
                          <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-slate-900 border border-brand-border flex-shrink-0">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className={`w-full h-full object-cover ${isPaused ? 'opacity-60 grayscale' : ''}`}
                            />
                            {prod.videoUrl && (
                              <span className="absolute bottom-1 right-1 bg-black/80 text-amber-400 p-1 rounded-md" title="Has product video">
                                <Video className="w-3 h-3" />
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap mb-1">
                              {isPaused && (
                                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-500 text-slate-950">
                                  PAUSED (HIDDEN)
                                </span>
                              )}
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-amber-500/30">
                                {getProductCategoryLabel ? getProductCategoryLabel(prod) : prod.sport}
                              </span>
                              <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border ${
                                isOut
                                  ? 'bg-red-500/20 text-red-300 border-red-500/40'
                                  : isLow
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                  : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              }`}>
                                {isOut ? 'OUT OF STOCK (0)' : isLow ? `LOW: ${stockQty} LEFT` : `${stockQty} IN STOCK`}
                              </span>
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                                {orderedUnits} ORDERED
                              </span>
                            </div>

                            <h4 className="font-display text-sm sm:text-base font-bold text-white uppercase truncate">
                              {prod.name}
                            </h4>

                            <div className="flex items-center gap-2.5 text-xs mt-1">
                              <span className="text-white font-bold font-display">₹{prod.price}</span>
                              {prod.originalPrice && (
                                <span className="text-slate-500 line-through">₹{prod.originalPrice}</span>
                              )}
                              <span className="text-slate-400 hidden md:inline">
                                Sizes: {prod.sizes?.join(', ') || 'Standard'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-shrink-0 flex-wrap pt-2 sm:pt-0 border-t sm:border-t-0 border-brand-border/40">
                          {/* Quick Restock Controls */}
                          <div className="flex items-center bg-brand-surface border border-brand-border rounded-xl overflow-hidden text-xs">
                            <button
                              type="button"
                              onClick={() => updateProductStock(prod.id, Math.max(0, stockQty - 1)).catch(err => showError(err.message))}
                              className="px-2.5 py-2 hover:bg-slate-800 text-slate-300 font-bold"
                              title="Decrease stock by 1"
                            >
                              -1
                            </button>
                            <span className="px-2.5 font-mono font-bold text-white border-x border-brand-border">
                              {stockQty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateProductStock(prod.id, stockQty + 5).catch(err => showError(err.message))}
                              className="px-2.5 py-2 hover:bg-slate-800 text-emerald-400 font-bold"
                              title="Restock +5 units"
                            >
                              +5
                            </button>
                          </div>

                          {/* Pause / Activate Live Button */}
                          <button
                            type="button"
                            disabled={pausingId === prod.id}
                            onClick={async () => {
                              setPausingId(prod.id);
                              setErrorMessage('');
                              try {
                                await toggleProductPause(prod.id, !isPaused);
                                showSuccess(
                                  !isPaused
                                    ? `"${prod.name}" moved to Paused List (hidden from storefront).`
                                    : `"${prod.name}" is now Live on storefront!`
                                );
                              } catch (err) {
                                showError(err.message || 'Could not change item status.');
                              } finally {
                                setPausingId(null);
                              }
                            }}
                            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors disabled:opacity-50 ${
                              isPaused
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500'
                                : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/40'
                            }`}
                            title={isPaused ? 'Activate and show live to customers' : 'Pause item from live storefront'}
                          >
                            {isPaused ? <PlayCircle className="w-3.5 h-3.5" /> : <PauseCircle className="w-3.5 h-3.5" />}
                            <span>{pausingId === prod.id ? '...' : isPaused ? 'Activate Live' : 'Pause'}</span>
                          </button>

                          <button
                            onClick={() => handleOpenEditForm(prod)}
                            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-brand-border transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                            <span>Edit</span>
                          </button>

                          <button
                            onClick={() => handleDelete(prod.id, prod.name)}
                            disabled={deletingId === prod.id}
                            className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/30 transition-colors disabled:opacity-50"
                            title="Delete Item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                )}
              </div>
            );
          })()}

          {/* TAB 2: ORDERS & PAYMENTS MANAGEMENT */}
          {activeTab === 'orders' && (() => {
            const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.finalTotal) || 0), 0);
            const verifiedCount = orders.filter(o => (o.paymentStatus || '').toLowerCase().includes('verified')).length;
            const pendingCount = orders.length - verifiedCount;

            const filteredOrders = orders.filter((ord) => {
              const isVerified = (ord.paymentStatus || '').toLowerCase().includes('verified');
              if (paymentFilter === 'pending' && isVerified) return false;
              if (paymentFilter === 'verified' && !isVerified) return false;

              if (orderStatusFilter !== 'all') {
                const st = (ord.status || '').toLowerCase();
                if (orderStatusFilter === 'delivered' && !st.includes('delivered')) return false;
                if (orderStatusFilter === 'outForDelivery' && !st.includes('out for delivery')) return false;
                if (orderStatusFilter === 'dispatched' && !st.includes('dispatched')) return false;
                if (orderStatusFilter === 'processing' && !st.includes('processing')) return false;
                if (
                  orderStatusFilter === 'awaiting' &&
                  (st.includes('delivered') ||
                    st.includes('out for delivery') ||
                    st.includes('dispatched') ||
                    st.includes('processing'))
                ) {
                  return false;
                }
              }

              if (!orderSearch.trim()) return true;
              const q = orderSearch.toLowerCase();
              return (
                (ord.orderNumber || '').toLowerCase().includes(q) ||
                (ord.customer?.name || '').toLowerCase().includes(q) ||
                (ord.customer?.phone || '').toLowerCase().includes(q) ||
                (ord.paymentDetails?.utrNumber || '').toLowerCase().includes(q)
              );
            });

            const exportOrdersCsv = () => {
              const headers = [
                'Order #',
                'Date',
                'Customer Name',
                'Phone',
                'City',
                'Pincode',
                'Items Count',
                'Total (INR)',
                'Payment Status',
                'Order Status',
                'UTR Ref',
                'Receiving UPI'
              ];
              const rows = filteredOrders.map((o) =>
                [
                  o.orderNumber,
                  `"${new Date(o.date).toLocaleString('en-IN')}"`,
                  `"${String(o.customer?.name || '').replace(/"/g, '""')}"`,
                  o.customer?.phone || '',
                  `"${String(o.customer?.city || '').replace(/"/g, '""')}"`,
                  o.customer?.pincode || '',
                  (o.items || []).reduce((s, it) => s + (Number(it.quantity) || 1), 0),
                  o.finalTotal || 0,
                  `"${String(o.paymentStatus || '').replace(/"/g, '""')}"`,
                  `"${String(o.status || '').replace(/"/g, '""')}"`,
                  o.paymentDetails?.utrNumber || '',
                  o.paymentDetails?.merchantUpiId || merchantUpiId
                ].join(',')
              );
              const csv = [headers.join(','), ...rows].join('\n');
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `hsw-orders-${new Date().toISOString().slice(0, 10)}.csv`;
              a.click();
              URL.revokeObjectURL(url);
            };

            return (
              <div className="space-y-4">
                {/* Interactive Summary KPI Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentFilter('all')}
                    className={`p-3 bg-brand-dark rounded-2xl text-left border transition-all active:scale-95 ${
                      paymentFilter === 'all'
                        ? 'border-amber-400 ring-2 ring-amber-500/30'
                        : 'border-brand-border hover:border-slate-500'
                    }`}
                  >
                    <p className="text-[10px] uppercase font-bold text-slate-400">Total Orders</p>
                    <p className="text-xl font-display font-black text-white mt-0.5">{orders.length}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Tap for all</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentFilter('all')}
                    className="p-3 bg-brand-dark border border-emerald-500/30 hover:border-emerald-400 rounded-2xl text-left transition-all active:scale-95"
                  >
                    <p className="text-[10px] uppercase font-bold text-emerald-400">Prepaid Revenue</p>
                    <p className="text-xl font-display font-black text-emerald-300 mt-0.5 truncate">
                      ₹{totalRevenue.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">All UPI sales</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentFilter(prev => (prev === 'pending' ? 'all' : 'pending'))}
                    className={`p-3 bg-brand-dark rounded-2xl text-left border transition-all active:scale-95 ${
                      paymentFilter === 'pending'
                        ? 'border-amber-400 ring-2 ring-amber-500/30'
                        : 'border-amber-500/30 hover:border-amber-400/60'
                    }`}
                  >
                    <p className="text-[10px] uppercase font-bold text-amber-400">Pending Payment Check</p>
                    <p className="text-xl font-display font-black text-amber-300 mt-0.5">{pendingCount}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Tap to verify</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentFilter(prev => (prev === 'verified' ? 'all' : 'verified'))}
                    className={`p-3 bg-brand-dark rounded-2xl text-left border transition-all active:scale-95 ${
                      paymentFilter === 'verified'
                        ? 'border-sky-400 ring-2 ring-sky-500/30'
                        : 'border-sky-500/30 hover:border-sky-400/60'
                    }`}
                  >
                    <p className="text-[10px] uppercase font-bold text-sky-400">Payment Verified</p>
                    <p className="text-xl font-display font-black text-sky-300 mt-0.5">{verifiedCount}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Tap to filter</p>
                  </button>
                </div>

                {/* Search, Status Filter & CSV Export Bar */}
                <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search by Order #, Customer Name, Phone, or UPI UTR..."
                      className="w-full pl-9 pr-3 py-2 bg-brand-dark border border-brand-border rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1 bg-brand-dark p-1 rounded-xl border border-brand-border text-[11px]">
                      {[
                        { id: 'all', label: 'All' },
                        { id: 'pending', label: 'Pending Check' },
                        { id: 'verified', label: 'Verified' }
                      ].map(f => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setPaymentFilter(f.id)}
                          className={`px-2.5 py-1.5 rounded-lg font-bold transition-colors ${
                            paymentFilter === f.id
                              ? 'bg-amber-500 text-slate-950'
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <select
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                      className="px-2.5 py-2 bg-brand-dark border border-brand-border rounded-xl text-[11px] font-bold text-white focus:outline-none focus:border-amber-400"
                    >
                      <option value="all">Stage: All Orders</option>
                      <option value="awaiting">Stage: Awaiting Check</option>
                      <option value="processing">Stage: Processing</option>
                      <option value="dispatched">Stage: Dispatched</option>
                      <option value="outForDelivery">Stage: Out for Delivery</option>
                      <option value="delivered">Stage: Delivered</option>
                    </select>

                    <button
                      type="button"
                      onClick={exportOrdersCsv}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[11px] font-bold flex items-center gap-1.5 shadow transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>

                {filteredOrders.length === 0 ? (
                  <div className="py-12 text-center space-y-3 bg-brand-dark/50 rounded-2xl border border-brand-border">
                    <Package className="w-12 h-12 text-slate-600 mx-auto" />
                    <h4 className="text-white font-bold uppercase text-sm">
                      {orders.length === 0 ? 'No Orders Yet' : 'No Matching Orders'}
                    </h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      When customers place prepaid UPI orders, full order items and UTR payment verification details will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map(ord => {
                      const isPaymentVerified = (ord.paymentStatus || '').toLowerCase().includes('verified');
                      const utr = ord.paymentDetails?.utrNumber;
                      return (
                        <div
                          key={ord.orderNumber}
                          className="bg-brand-dark/90 border border-brand-border rounded-2xl p-4 space-y-3 shadow-lg"
                        >
                          {/* Top Order Header */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-brand-border/60">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono font-bold text-amber-400 text-sm">
                                  #{ord.orderNumber}
                                </span>
                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                                  isPaymentVerified
                                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                }`}>
                                  {ord.paymentStatus}
                                </span>
                                <span className="text-[10px] uppercase font-bold text-slate-400">
                                  PREPAID {(ord.paymentMethod || 'UPI').toUpperCase()}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                Placed on {new Date(ord.date).toLocaleString('en-IN')}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap">
                              <label className="text-xs text-slate-400">Order Status:</label>
                              <select
                                value={ord.status}
                                onChange={(e) => updateOrderStatus(ord.orderNumber, e.target.value, null)}
                                className="bg-brand-surface border border-brand-border rounded-lg text-xs text-white px-2.5 py-1 focus:outline-none focus:border-amber-400"
                              >
                                <option value="Confirmed & Awaiting Payment Check">Confirmed & Awaiting Payment Check</option>
                                <option value="Confirmed & Processing">Confirmed & Processing</option>
                                <option value="Dispatched from Halwara">Dispatched from Halwara</option>
                                <option value="Out for Delivery">Out for Delivery</option>
                                <option value="Delivered">Delivered</option>
                              </select>
                            </div>
                          </div>

                          {/* Payment Verification Panel */}
                          <div className={`p-3 rounded-xl border ${
                            isPaymentVerified
                              ? 'bg-emerald-500/5 border-emerald-500/30'
                              : 'bg-amber-500/10 border-amber-500/30'
                          } space-y-2.5`}>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <IndianRupee className="w-4 h-4 text-emerald-400" />
                                <span className="text-xs font-bold uppercase tracking-wider text-white">
                                  Payment Details • ₹{Number(ord.finalTotal || 0).toLocaleString('en-IN')}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 flex-wrap">
                                <select
                                  value={ord.paymentStatus}
                                  onChange={(e) => updateOrderStatus(ord.orderNumber, null, e.target.value)}
                                  className="bg-brand-surface border border-brand-border rounded-lg text-[11px] font-bold text-white px-2 py-1 focus:outline-none focus:border-amber-400"
                                >
                                  <option value="Paid (UPI - Pending Verification)">Pending Verification</option>
                                  <option value="Payment Verified (Paid)">Payment Verified (Paid)</option>
                                  <option value="Payment Issue / On Hold">Payment Issue / On Hold</option>
                                  <option value="Refunded">Refunded</option>
                                </select>

                                {!isPaymentVerified && (
                                  <button
                                    type="button"
                                    onClick={() => updateOrderStatus(ord.orderNumber, 'Confirmed & Processing', 'Payment Verified (Paid)')}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1 shadow"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Verify Payment</span>
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                              <div className="bg-brand-surface/80 px-3 py-2 rounded-lg border border-brand-border/50">
                                <span className="text-[10px] uppercase text-slate-400 font-bold block">UPI UTR / Ref No.</span>
                                <div className="flex items-center justify-between gap-1 mt-0.5">
                                  <span className="font-mono font-bold text-amber-300 truncate">
                                    {utr || 'Not Recorded'}
                                  </span>
                                  {utr && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (navigator.clipboard) navigator.clipboard.writeText(utr).catch(() => {});
                                        setCopiedUtr(ord.orderNumber);
                                        setTimeout(() => setCopiedUtr(''), 1500);
                                      }}
                                      className="text-slate-400 hover:text-white"
                                      title="Copy UTR"
                                    >
                                      {copiedUtr === ord.orderNumber ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className="bg-brand-surface/80 px-3 py-2 rounded-lg border border-brand-border/50">
                                <span className="text-[10px] uppercase text-slate-400 font-bold block">Payer UPI ID</span>
                                <span className="font-mono text-slate-200 truncate block mt-0.5">
                                  {ord.paymentDetails?.payerUpiId || 'Paid via QR / UPI App'}
                                </span>
                              </div>

                              <div className="bg-brand-surface/80 px-3 py-2 rounded-lg border border-brand-border/50">
                                <span className="text-[10px] uppercase text-slate-400 font-bold block">Store UPI Receiver</span>
                                <span className="font-mono text-emerald-300 truncate block mt-0.5">
                                  {ord.paymentDetails?.merchantUpiId || merchantUpiId}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Customer Info */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-brand-surface/60 p-3 rounded-xl border border-brand-border/40">
                            <div>
                              <span className="text-slate-400 block text-[10px] uppercase font-bold">Customer Name</span>
                              <p className="text-white font-semibold">{ord.customer.name}</p>
                              <p className="text-amber-400 font-mono font-bold">📞 {ord.customer.phone}</p>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px] uppercase font-bold">Email (Optional)</span>
                              <p className="text-slate-300">{ord.customer.email || 'Not Provided'}</p>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px] uppercase font-bold">Delivery Address</span>
                              <p className="text-slate-300">
                                {ord.customer.address}, {ord.customer.city} ({ord.customer.pincode})
                              </p>
                            </div>
                          </div>

                          {/* Order Items */}
                          <div className="divide-y divide-brand-border/40">
                            {ord.items.map((it, idx) => (
                              <div key={idx} className="py-2 flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                  <img src={it.image} alt="" className="w-8 h-8 rounded object-cover bg-slate-800" />
                                  <div>
                                    <p className="font-semibold text-white">{it.name}</p>
                                    <p className="text-[10px] text-slate-400">
                                      Size: <span className="text-amber-300 font-bold">{it.size}</span> | Color: {it.color?.name || 'Standard'} | Qty: {it.quantity}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-mono font-bold text-white">
                                  ₹{it.price * it.quantity}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Summary & WhatsApp Actions */}
                          <div className="pt-2 border-t border-brand-border/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="text-xs space-x-3 text-slate-400">
                              <span>Subtotal: <strong className="text-slate-200">₹{ord.subtotal}</strong></span>
                              {ord.couponDiscount > 0 && (
                                <span>Discount: <strong className="text-emerald-400">-₹{ord.couponDiscount}</strong></span>
                              )}
                              <span>Shipping: <strong className="text-slate-200">{ord.shippingCost === 0 ? 'FREE' : `₹${ord.shippingCost}`}</strong></span>
                              <span>Total Paid: <strong className="text-base font-bold text-amber-400 font-display">₹{ord.finalTotal}</strong></span>
                            </div>

                            <div className="flex items-center gap-2">
                              <a
                                href={`https://wa.me/91${(ord.customer.phone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${ord.customer.name}, update on your Haryana Sports Wear Order #${ord.orderNumber} (₹${ord.finalTotal}): Payment Status - ${ord.paymentStatus} | Order Status - ${ord.status}.`)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>WhatsApp Customer</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB 2A: COUPONS & DISCOUNT MANAGEMENT */}
          {activeTab === 'coupons' && (
            <div className="max-w-3xl mx-auto space-y-5">
              {/* Master Enable / Disable Card */}
              <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                couponsEnabled
                  ? 'bg-emerald-500/10 border-emerald-500/40'
                  : 'bg-brand-dark/90 border-brand-border'
              }`}>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Tag className={`w-5 h-5 ${couponsEnabled ? 'text-emerald-400' : 'text-slate-400'}`} />
                    <h3 className="font-display font-bold text-base text-white uppercase">
                      Customer Coupon Option: {couponsEnabled ? 'Enabled (ON)' : 'Disabled (OFF)'}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {couponsEnabled
                      ? 'Customers can view active coupon codes and apply discounts inside their Kit Bag before UPI payment.'
                      : 'Coupon box is completely hidden from customers in the Kit Bag. Turn ON anytime to offer discounts.'}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isSavingCoupons}
                  onClick={async () => {
                    setIsSavingCoupons(true);
                    setErrorMessage('');
                    try {
                      const next = !couponsEnabled;
                      await updateCouponSettings(next, coupons);
                      showSuccess(next ? 'Coupons enabled for customers!' : 'Coupons disabled — hidden from customer cart.');
                    } catch (err) {
                      showError(err.message || 'Could not update coupon setting.');
                    } finally {
                      setIsSavingCoupons(false);
                    }
                  }}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 flex-shrink-0 shadow-md transition-all disabled:opacity-50 ${
                    couponsEnabled
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                  }`}
                >
                  {couponsEnabled ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                  <span>{couponsEnabled ? 'Turn Coupons OFF' : 'Turn Coupons ON'}</span>
                </button>
              </div>

              {/* Add New Coupon Form */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const cleanCode = newCouponCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
                  const cleanVal = Number(newCouponValue) || 0;
                  if (cleanCode.length < 2) {
                    showError('Coupon code must be at least 2 letters/numbers (e.g. ARMY10).');
                    return;
                  }
                  if (cleanVal <= 0) {
                    showError('Please enter a valid discount value greater than 0.');
                    return;
                  }
                  if ((coupons || []).some(c => c.code === cleanCode)) {
                    showError(`Coupon "${cleanCode}" already exists.`);
                    return;
                  }

                  const clampedVal = newCouponType === 'percent' ? Math.min(90, Math.round(cleanVal)) : Math.round(cleanVal);
                  const newItem = {
                    code: cleanCode,
                    type: newCouponType,
                    value: clampedVal,
                    description: newCouponDesc.trim() || (newCouponType === 'percent' ? `${clampedVal}% Off` : `₹${clampedVal} Off`),
                    active: true
                  };

                  const nextList = [newItem, ...(coupons || [])];
                  setIsSavingCoupons(true);
                  setErrorMessage('');
                  try {
                    await updateCouponSettings(true, nextList);
                    setNewCouponCode('');
                    setNewCouponDesc('');
                    setNewCouponValue('15');
                    showSuccess(`Added coupon "${cleanCode}" and enabled customer coupons!`);
                  } catch (err) {
                    showError(err.message || 'Could not add coupon.');
                  } finally {
                    setIsSavingCoupons(false);
                  }
                }}
                className="bg-brand-dark/90 p-5 rounded-2xl border border-brand-border space-y-4"
              >
                <h4 className="font-display font-bold text-sm text-amber-400 uppercase tracking-wide flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  <span>Add New Coupon Code</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Code *</label>
                    <input
                      type="text"
                      required
                      maxLength={24}
                      value={newCouponCode}
                      onChange={(e) => setNewCouponCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))}
                      placeholder="e.g. ARMY10"
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs font-mono font-bold text-amber-300 uppercase focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Discount Type</label>
                    <select
                      value={newCouponType}
                      onChange={(e) => setNewCouponType(e.target.value)}
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                    >
                      <option value="percent">% Percentage Off</option>
                      <option value="flat">₹ Flat Amount Off</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">
                      {newCouponType === 'percent' ? 'Percent (1-90%)' : 'Amount (₹)'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={newCouponType === 'percent' ? 90 : 10000}
                      required
                      value={newCouponValue}
                      onChange={(e) => setNewCouponValue(e.target.value)}
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs font-mono font-bold text-emerald-400 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase mb-1">Label (Optional)</label>
                    <input
                      type="text"
                      value={newCouponDesc}
                      onChange={(e) => setNewCouponDesc(e.target.value)}
                      placeholder="e.g. Festive Special"
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isSavingCoupons}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-yellow-400 hover:to-amber-300 text-slate-950 font-display font-extrabold uppercase tracking-wider text-xs flex items-center gap-1.5 shadow-md disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{isSavingCoupons ? 'Saving...' : 'Add Coupon'}</span>
                  </button>
                </div>
              </form>

              {/* Saved Coupons List */}
              <div className="bg-brand-dark/90 p-5 rounded-2xl border border-brand-border space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-display font-bold text-sm text-white uppercase">
                    Store Coupons ({(coupons || []).length})
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    Active coupons appear as quick-apply chips in Cart
                  </span>
                </div>

                {(!coupons || coupons.length === 0) ? (
                  <p className="text-xs text-slate-400 py-6 text-center">
                    No coupons created yet. Add one above or keep coupons disabled.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {coupons.map(cp => {
                      const isActive = cp.active !== false;
                      return (
                        <div
                          key={cp.code}
                          className="p-3 bg-brand-surface border border-brand-border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono font-extrabold text-xs">
                                {cp.code}
                              </span>
                              <span className="text-xs font-bold text-emerald-400">
                                {cp.type === 'flat' ? `₹${cp.value} OFF` : `${cp.value}% OFF`}
                              </span>
                              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                                isActive
                                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                  : 'bg-slate-800 text-slate-400 border-slate-700'
                              }`}>
                                {isActive ? 'Active' : 'Paused'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-300 truncate">{cp.description}</p>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                              type="button"
                              disabled={isSavingCoupons}
                              onClick={async () => {
                                const nextList = coupons.map(item =>
                                  item.code === cp.code ? { ...item, active: !isActive } : item
                                );
                                setIsSavingCoupons(true);
                                setErrorMessage('');
                                try {
                                  await updateCouponSettings(couponsEnabled, nextList);
                                  showSuccess(`${cp.code} ${isActive ? 'paused' : 'activated'}.`);
                                } catch (err) {
                                  showError(err.message || 'Could not update coupon.');
                                } finally {
                                  setIsSavingCoupons(false);
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-brand-border text-xs font-bold text-slate-200 transition-colors disabled:opacity-50"
                            >
                              {isActive ? 'Pause' : 'Activate'}
                            </button>

                            <button
                              type="button"
                              disabled={isSavingCoupons}
                              onClick={async () => {
                                const nextList = coupons.filter(item => item.code !== cp.code);
                                setIsSavingCoupons(true);
                                setErrorMessage('');
                                try {
                                  await updateCouponSettings(couponsEnabled, nextList);
                                  showSuccess(`Deleted coupon "${cp.code}".`);
                                } catch (err) {
                                  showError(err.message || 'Could not delete coupon.');
                                } finally {
                                  setIsSavingCoupons(false);
                                }
                              }}
                              className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-colors disabled:opacity-50"
                              title="Delete Coupon"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2B: STORE UPI & MOBILE OTP SETTINGS */}
          {activeTab === 'settings' && (() => {
            const siteOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://your-site.vercel.app';
            const webhookUrl = `${siteOrigin}/api/upi-auto`;
            const activeSecret = upiWebhookSecret || 'SAVE_OR_REFRESH_TO_LOAD_SECRET';
            const appsScriptCode = `const HSW_WEBHOOK_URL = "${webhookUrl}";
const HSW_WEBHOOK_SECRET = "${activeSecret}";

function checkBankCreditEmails() {
  const labelName = "HSW-UPI-Synced";
  const label = GmailApp.getUserLabelByName(labelName) || GmailApp.createLabel(labelName);
  const query = 'newer_than:1d -label:' + labelName + ' (credited OR received OR deposited OR UPI OR RRN OR UTR)';
  const threads = GmailApp.search(query, 0, 20);
  const cutoff = Date.now() - 25 * 60 * 1000;

  for (const thread of threads) {
    for (const msg of thread.getMessages()) {
      if (msg.getDate().getTime() < cutoff) continue;
      const payload = {
        action: "webhook",
        secret: HSW_WEBHOOK_SECRET,
        messageId: msg.getId(),
        from: msg.getFrom(),
        subject: msg.getSubject(),
        body: msg.getPlainBody().slice(0, 2500)
      };
      try {
        const res = UrlFetchApp.fetch(HSW_WEBHOOK_URL, {
          method: "post",
          contentType: "application/json",
          payload: JSON.stringify(payload),
          muteHttpExceptions: true
        });
        if (res.getResponseCode() >= 200 && res.getResponseCode() < 300) {
          thread.addLabel(label);
        }
      } catch (err) {
        Logger.log(err);
      }
    }
  }
}`;

            return (
              <div className="max-w-3xl mx-auto space-y-6">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setIsSavingSettings(true);
                    setErrorMessage('');
                    try {
                      await updateStoreSettings(upiInput, merchantNameInput, phoneEmailInput);
                      showSuccess(`Saved Store UPI ID (${upiInput}) & Phone.Email OTP Client ID!`);
                    } catch (err) {
                      showError(err.message || 'Could not save store settings.');
                    } finally {
                      setIsSavingSettings(false);
                    }
                  }}
                  className="bg-brand-dark/90 p-6 rounded-2xl border border-brand-border space-y-5"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center">
                      <Settings className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-base text-white uppercase">
                        UPI Payment & Mobile OTP Settings
                      </h3>
                      <p className="text-xs text-slate-400">
                        Configure your 0%-fee Store UPI ID and Phone.Email SMS OTP Client ID anytime.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                    <div className="md:col-span-8 space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                          Your Official Store UPI ID *
                        </label>
                        <input
                          type="text"
                          required
                          value={upiInput}
                          onChange={(e) => setUpiInput(e.target.value)}
                          placeholder="e.g. 9416939441@ybl or yourname@okicici"
                          className="w-full px-3.5 py-2.5 bg-brand-surface border border-amber-500/50 rounded-xl text-sm font-mono text-amber-300 focus:outline-none focus:border-amber-400"
                        />
                        <p className="text-[11px] text-slate-400 mt-1">
                          All customer checkout QR codes &amp; &quot;Open UPI App&quot; buttons immediately route payments to this active UPI ID.
                        </p>
                      </div>

                      {/* Saved UPI Accounts Switcher */}
                      {savedUpiIds.length > 0 && (
                        <div className="p-3 bg-brand-surface/70 rounded-xl border border-brand-border space-y-2">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Saved UPI IDs (Tap to Switch Instantly)
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {savedUpiIds.map((upi) => {
                              const isCurrent = upi.toLowerCase() === String(merchantUpiId || '').toLowerCase();
                              return (
                                <div
                                  key={upi}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-mono ${
                                    isCurrent
                                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300 font-bold'
                                      : 'bg-brand-dark border-brand-border text-slate-300'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    disabled={isSavingSettings}
                                    onClick={async () => {
                                      setUpiInput(upi);
                                      setIsSavingSettings(true);
                                      try {
                                        await updateStoreSettings(upi, merchantNameInput, phoneEmailInput);
                                        showSuccess(`Switched active UPI ID to ${upi}`);
                                      } catch (err) {
                                        showError(err.message || 'Could not switch UPI ID.');
                                      } finally {
                                        setIsSavingSettings(false);
                                      }
                                    }}
                                    className="hover:text-white"
                                  >
                                    {isCurrent ? `✓ ${upi}` : upi}
                                  </button>
                                  {!isCurrent && (
                                    <button
                                      type="button"
                                      onClick={() => removeSavedUpi(upi).catch(err => showError(err.message))}
                                      className="text-slate-500 hover:text-red-400 ml-0.5"
                                      title="Remove saved UPI ID"
                                    >
                                      ×
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                          Display Business Name on UPI Apps
                        </label>
                        <input
                          type="text"
                          required
                          value={merchantNameInput}
                          onChange={(e) => setMerchantNameInput(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-brand-surface border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:border-amber-400"
                        />
                      </div>
                    </div>

                    {/* Live UPI QR Preview & Test Deep Link */}
                    <div className="md:col-span-4 p-3.5 bg-brand-surface border border-amber-500/35 rounded-2xl text-center space-y-2">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Live Customer QR Preview
                      </p>
                      {previewQrUrl ? (
                        <img
                          src={previewQrUrl}
                          alt="Live UPI QR Preview"
                          className="w-32 h-32 mx-auto rounded-xl bg-white p-1.5 shadow"
                        />
                      ) : (
                        <div className="w-32 h-32 mx-auto rounded-xl bg-slate-900 border border-brand-border flex items-center justify-center text-[11px] text-slate-500 px-2">
                          Enter valid UPI ID
                        </div>
                      )}
                      {upiInput && upiInput.includes('@') && (
                        <a
                          href={`upi://pay?${new URLSearchParams({
                            pa: upiInput.trim(),
                            pn: (merchantNameInput || 'Haryana Sports Wear').trim(),
                            am: '1.00',
                            cu: 'INR',
                            tn: 'HSW UPI Test'
                          }).toString().replace(/\+/g, '%20')}`}
                          className="w-full py-2 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>Test ₹1 UPI Link</span>
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-brand-border/60">
                    <label className="block text-xs font-bold text-emerald-300 uppercase mb-1">
                      Phone.Email SMS OTP Client ID
                    </label>
                    <input
                      type="text"
                      value={phoneEmailInput}
                      onChange={(e) => setPhoneEmailInput(e.target.value.trim())}
                      placeholder="e.g. 14394453035108648747"
                      className="w-full px-3.5 py-2.5 bg-brand-surface border border-emerald-500/40 rounded-xl text-sm font-mono text-emerald-300 focus:outline-none focus:border-emerald-400"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Get/manage your Client ID at <span className="text-slate-200 font-mono">admin.phone.email</span>. Leave empty to use built-in free instant OTP fallback.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingSettings}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-yellow-400 hover:to-amber-300 text-slate-950 font-display font-extrabold uppercase tracking-wider text-xs flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>{isSavingSettings ? 'Saving Settings...' : 'Save UPI & OTP Settings'}</span>
                  </button>
                </form>

                {/* 100% Free Bank Email Auto-Detect Setup */}
                <div className="bg-brand-dark/90 p-6 rounded-2xl border border-emerald-500/35 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <QrCode className="w-5 h-5 text-emerald-400" />
                        <h3 className="font-display font-bold text-base text-white uppercase">
                          Free UPI Auto-Detect (Bank Credit Email → Website)
                        </h3>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        ₹0 fees, works on iPhone &amp; Android. Adds a unique paisa (e.g. ₹1,399.27) per checkout and auto-confirms orders the moment your Gmail receives the bank credit email.
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isSavingAutoUpi}
                      onClick={async () => {
                        setIsSavingAutoUpi(true);
                        setErrorMessage('');
                        try {
                          const next = !autoUpiEnabled;
                          await updateAutoUpiSettings(next);
                          showSuccess(next ? 'Auto-Detect UPI enabled!' : 'Auto-Detect UPI turned off (exact rupee amounts only).');
                        } catch (err) {
                          showError(err.message || 'Could not update Auto-Detect setting.');
                        } finally {
                          setIsSavingAutoUpi(false);
                        }
                      }}
                      className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 flex-shrink-0 shadow transition-colors disabled:opacity-50 ${
                        autoUpiEnabled
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-brand-border'
                      }`}
                    >
                      {autoUpiEnabled ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                      <span>{autoUpiEnabled ? 'Auto-Detect ON' : 'Auto-Detect OFF'}</span>
                    </button>
                  </div>

                  {/* Webhook URL & Secret */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-brand-surface rounded-xl border border-brand-border">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                        Website Webhook URL
                      </span>
                      <code className="font-mono text-amber-300 break-all text-[11px]">
                        {webhookUrl}
                      </code>
                    </div>

                    <div className="p-3 bg-brand-surface rounded-xl border border-brand-border">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                        Secret Key
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <code className="font-mono text-emerald-300 truncate text-[11px]">
                          {activeSecret}
                        </code>
                        <button
                          type="button"
                          onClick={() => {
                            if (navigator.clipboard) navigator.clipboard.writeText(activeSecret).catch(() => {});
                            setCopiedSecret(true);
                            setTimeout(() => setCopiedSecret(false), 1500);
                          }}
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-white flex items-center gap-1 flex-shrink-0"
                        >
                          {copiedSecret ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedSecret ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 4-Step Gmail Apps Script Guide */}
                  <div className="p-4 bg-slate-950/70 rounded-xl border border-brand-border space-y-3 text-xs text-slate-300">
                    <p className="font-bold text-amber-300 uppercase text-[11px]">
                      One-Time 3-Minute Setup (Gmail → Auto-Verify Website):
                    </p>
                    <ol className="list-decimal list-inside space-y-1.5 text-[11px] leading-relaxed">
                      <li>Open <span className="font-mono text-white">script.google.com</span> in Safari/Chrome signed into the Gmail where your bank sends credit alerts, and click <strong>New Project</strong>.</li>
                      <li>Replace everything in <span className="font-mono text-white">Code.gs</span> with the script below and click <strong>Save</strong>.</li>
                      <li>Click <strong>Run</strong> → <span className="font-mono text-white">checkBankCreditEmails</span> once to approve Gmail access.</li>
                      <li>Open <strong>Triggers</strong> (clock icon on the left) → <strong>Add Trigger</strong> → Function: <span className="font-mono text-white">checkBankCreditEmails</span> → <strong>Time-driven → Minutes timer → Every minute</strong>.</li>
                    </ol>

                    <div className="pt-1">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold uppercase text-slate-400">
                          Ready-to-Paste Google Apps Script (Pre-filled for this site)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (navigator.clipboard) navigator.clipboard.writeText(appsScriptCode).catch(() => {});
                            setCopiedScript(true);
                            setTimeout(() => setCopiedScript(false), 2000);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] flex items-center gap-1"
                        >
                          {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedScript ? 'Script Copied!' : 'Copy Google Apps Script'}</span>
                        </button>
                      </div>
                      <pre className="p-3 bg-black/70 border border-brand-border rounded-xl text-[10px] font-mono text-emerald-300 overflow-x-auto max-h-44">
                        {appsScriptCode}
                      </pre>
                    </div>
                  </div>

                  {/* Quick Live Test */}
                  <div className="pt-2 border-t border-brand-border/60 space-y-2">
                    <label className="block text-[11px] font-bold text-slate-300 uppercase">
                      Test Auto-Verify Webhook (Simulate Bank Credit Email)
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={testCreditAmount}
                        onChange={(e) => setTestCreditAmount(e.target.value)}
                        placeholder="Exact checkout amount e.g. 1399.27"
                        className="flex-1 px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs font-mono text-white focus:outline-none focus:border-emerald-400"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          setTestWebhookStatus('Testing...');
                          try {
                            const res = await fetch('/api/upi-auto', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                action: 'webhook',
                                secret: activeSecret,
                                subject: 'Bank Account Credited',
                                body: `INR ${testCreditAmount.trim()} credited to your account via UPI Ref 999888777666`
                              })
                            });
                            const data = await res.json();
                            if (!res.ok) throw new Error(data.error || 'Webhook failed');
                            setTestWebhookStatus(
                              data.matched
                                ? `Matched Order #${data.orderNumber} (₹${data.amount}) and marked Paid!`
                                : `Webhook reachable! Parsed ₹${data.parsedAmount || '0'}, no matching active pending checkout right now.`
                            );
                            if (data.matched) refreshOrders();
                          } catch (err) {
                            setTestWebhookStatus(`Error: ${err.message}`);
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex-shrink-0"
                      >
                        Simulate Credit
                      </button>
                    </div>
                    {testWebhookStatus && (
                      <p className="text-[11px] text-emerald-300 font-medium">{testWebhookStatus}</p>
                    )}
                  </div>
                </div>

                {/* Customer Repeat-OTP Policy & Verified Customers Manager */}
                <div className="bg-brand-dark/90 p-6 rounded-2xl border border-amber-500/35 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Phone className="w-5 h-5 text-amber-400" />
                        <h3 className="font-display font-bold text-base text-white uppercase">
                          Returning Customer Login: {otpOnceOnly ? 'OTP Only Once (Skip Repeat OTP)' : 'OTP Every Login'}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {otpOnceOnly
                          ? 'Once a customer verifies their 10-digit mobile via OTP, they stay remembered on their browser AND can sign back in with just their mobile number without needing a second OTP.'
                          : 'Customers must verify via Mobile OTP every time they log in again after logging out or switching browsers.'}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isSavingOtpPolicy}
                      onClick={async () => {
                        setIsSavingOtpPolicy(true);
                        setErrorMessage('');
                        try {
                          const next = !otpOnceOnly;
                          await updateOtpPolicySetting(next);
                          showSuccess(
                            next
                              ? 'Enabled: Customers only need OTP once!'
                              : 'Changed: Customers will verify OTP on every new login.'
                          );
                        } catch (err) {
                          showError(err.message || 'Could not update OTP login policy.');
                        } finally {
                          setIsSavingOtpPolicy(false);
                        }
                      }}
                      className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 flex-shrink-0 shadow transition-colors disabled:opacity-50 ${
                        otpOnceOnly
                          ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-brand-border'
                      }`}
                    >
                      {otpOnceOnly ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                      <span>{otpOnceOnly ? 'OTP Once: ON' : 'OTP Every Time'}</span>
                    </button>
                  </div>

                  {/* Verified Customers List (Admin can force re-OTP for any customer) */}
                  <div className="pt-3 border-t border-brand-border/60 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h4 className="font-display font-bold text-xs text-amber-300 uppercase">
                          OTP-Verified Customers ({(verifiedUsers || []).length})
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Click &quot;Require OTP Again&quot; to make a customer re-verify on their next login.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => refreshVerifiedUsers()}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-brand-border text-[11px] font-bold flex items-center gap-1"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Refresh</span>
                      </button>
                    </div>

                    {(!verifiedUsers || verifiedUsers.length === 0) ? (
                      <p className="text-xs text-slate-400 py-4 text-center bg-brand-surface/50 rounded-xl border border-brand-border/50">
                        No verified customers recorded yet. Once a customer completes Mobile OTP login, they appear here.
                      </p>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {verifiedUsers.map((u) => (
                          <div
                            key={u.phone}
                            className="p-2.5 bg-brand-surface border border-brand-border rounded-xl flex items-center justify-between gap-3 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-white">+91 {u.phone}</span>
                                <span className={`text-[10px] font-bold uppercase px-1.5 py-0.2 rounded ${
                                  u.role === 'admin'
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : 'bg-emerald-500/15 text-emerald-300'
                                }`}>
                                  {u.role || 'customer'}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 truncate">
                                {u.name || 'Customer'} • Last active {u.last_login ? new Date(u.last_login).toLocaleDateString('en-IN') : 'Recently'}
                              </p>
                            </div>

                            {u.role !== 'admin' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await revokeVerifiedUser(u.phone);
                                    showSuccess(`+91 ${u.phone} will be asked for Mobile OTP on next login.`);
                                  } catch (err) {
                                    showError(err.message || 'Could not reset verification.');
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 text-[11px] font-bold flex-shrink-0 transition-colors"
                              >
                                Require OTP Again
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TAB 3: ADD / EDIT PRODUCT FORM */}
          {activeTab === 'form' && (
            <form onSubmit={handleSaveProduct} className="space-y-6">
              <div className="bg-brand-dark/90 p-5 rounded-2xl border border-brand-border space-y-4">
                <h3 className="font-display font-bold text-base text-amber-400 uppercase tracking-wide flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  <span>Item Details & Media</span>
                </h3>

                {/* Name & Tagline */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      Item Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Aviator Flight Overall"
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:border-amber-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      Short Subtitle / Specification
                    </label>
                    <input
                      type="text"
                      value={formData.tagline}
                      onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                      placeholder="e.g. 7-Pocket Suit • Heavy Duty"
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* Category Type & Badge */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-slate-300 uppercase">
                        Category Type *
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowInlineCategoryCreator(prev => !prev)}
                        className="text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{showInlineCategoryCreator ? 'Cancel' : 'New Category Type'}</span>
                      </button>
                    </div>

                    <select
                      value={formData.category}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        const matched = (categoryTypes || []).find(c => c.id === nextId);
                        setFormData({
                          ...formData,
                          category: nextId,
                          sport: matched?.name || formData.sport
                        });
                      }}
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                      required
                    >
                      {(categoryTypes || []).map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>

                    {showInlineCategoryCreator && (
                      <div className="p-2.5 bg-slate-900 border border-amber-500/40 rounded-xl flex items-center gap-2">
                        <input
                          type="text"
                          value={newCategoryInput}
                          onChange={(e) => setNewCategoryInput(e.target.value)}
                          onKeyDown={async (e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const raw = newCategoryInput.trim();
                              if (!raw) return;
                              setIsSavingCategory(true);
                              setErrorMessage('');
                              try {
                                const created = await addCategoryType(raw);
                                setFormData(prev => ({
                                  ...prev,
                                  category: created.id,
                                  sport: created.name
                                }));
                                setNewCategoryInput('');
                                setShowInlineCategoryCreator(false);
                                showSuccess(`Category "${created.name}" created and selected!`);
                              } catch (err) {
                                showError(err.message || 'Could not add category.');
                              } finally {
                                setIsSavingCategory(false);
                              }
                            }
                          }}
                          placeholder="e.g. Kabaddi Kits, Winter Hoodies..."
                          className="flex-1 px-2.5 py-1.5 bg-brand-surface border border-brand-border rounded-lg text-xs text-white focus:outline-none focus:border-amber-400"
                        />
                        <button
                          type="button"
                          disabled={isSavingCategory || !newCategoryInput.trim()}
                          onClick={async () => {
                            const raw = newCategoryInput.trim();
                            if (!raw) return;
                            setIsSavingCategory(true);
                            setErrorMessage('');
                            try {
                              const created = await addCategoryType(raw);
                              setFormData(prev => ({
                                ...prev,
                                category: created.id,
                                sport: created.name
                              }));
                              setNewCategoryInput('');
                              setShowInlineCategoryCreator(false);
                              showSuccess(`Category "${created.name}" created and selected!`);
                            } catch (err) {
                              showError(err.message || 'Could not add category.');
                            } finally {
                              setIsSavingCategory(false);
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-extrabold text-[11px] flex-shrink-0"
                        >
                          {isSavingCategory ? 'Adding...' : 'Add & Select'}
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      Badge (e.g. Best Seller, New)
                    </label>
                    <input
                      type="text"
                      value={formData.badge}
                      onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                      placeholder="e.g. Best Seller, Popular, New"
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* Pricing & % Off */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-brand-border/40">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      Selling Price (₹) *
                    </label>
                    <input
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-sm font-mono text-amber-400 font-bold focus:outline-none focus:border-amber-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      MRP / Original Price (₹)
                    </label>
                    <input
                      type="number"
                      value={formData.originalPrice}
                      onChange={(e) => setFormData({ ...formData, originalPrice: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-sm font-mono text-slate-400 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="flex flex-col justify-end">
                    <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300 flex items-center justify-between">
                      <span className="font-bold flex items-center gap-1">
                        <Percent className="w-3.5 h-3.5" /> Discount:
                      </span>
                      <span className="font-mono font-black text-sm text-emerald-400">
                        {calcDiscountPercent()}% OFF
                      </span>
                    </div>
                  </div>
                </div>

                {/* Inventory & Stock Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-brand-border/40">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      Remaining Stock Quantity *
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.stockQuantity ?? 25}
                      onChange={(e) => setFormData({ ...formData, stockQuantity: Math.max(0, Number(e.target.value)) })}
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-sm font-mono text-emerald-400 font-bold focus:outline-none focus:border-amber-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                      Low Stock Alert Threshold
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={formData.lowStockThreshold ?? 5}
                      onChange={(e) => setFormData({ ...formData, lowStockThreshold: Math.max(1, Number(e.target.value)) })}
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-sm font-mono text-amber-300 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                {/* Multi-Color Variants Editor */}
                <div className="pt-3 border-t border-brand-border/40 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 uppercase">
                        Product Colors ({(formData.colors || []).length})
                      </label>
                      <p className="text-[11px] text-slate-400">
                        Add one or more color variants for customers to pick from.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          colors: [
                            ...(prev.colors || []),
                            { name: '', hex: '#1E293B', image: prev.image }
                          ]
                        }));
                      }}
                      className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 shadow transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Color</span>
                    </button>
                  </div>

                  {/* Quick Preset Defence Color Chips */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold uppercase text-slate-400 mr-1">
                      Quick Add:
                    </span>
                    {PRESET_COLORS.map((preset) => {
                      const alreadyAdded = (formData.colors || []).some(
                        c => (c.name || '').trim().toLowerCase() === preset.name.toLowerCase()
                      );
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => {
                            setFormData(prev => {
                              const current = prev.colors || [];
                              // Fill first blank slot if present, else append
                              const blankIdx = current.findIndex(c => !String(c.name || '').trim());
                              if (blankIdx >= 0) {
                                return {
                                  ...prev,
                                  colors: current.map((c, idx) =>
                                    idx === blankIdx ? { ...c, name: preset.name, hex: preset.hex } : c
                                  )
                                };
                              }
                              return {
                                ...prev,
                                colors: [
                                  ...current,
                                  { name: preset.name, hex: preset.hex, image: prev.image }
                                ]
                              };
                            });
                          }}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                            alreadyAdded
                              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 cursor-default'
                              : 'bg-brand-surface border-brand-border text-slate-300 hover:border-amber-400 hover:text-white'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-white/30 flex-shrink-0"
                            style={{ backgroundColor: preset.hex }}
                          />
                          <span>{alreadyAdded ? `✓ ${preset.name}` : preset.name}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Editable Color Rows */}
                  <div className="space-y-2.5">
                    {(formData.colors || []).map((colorItem, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-brand-surface/80 border border-brand-border grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                      >
                        <div className="sm:col-span-2 flex items-center gap-2">
                          <input
                            type="color"
                            value={colorItem.hex || '#1E293B'}
                            onChange={(e) => {
                              const hex = e.target.value;
                              setFormData(prev => ({
                                ...prev,
                                colors: (prev.colors || []).map((c, i) =>
                                  i === idx ? { ...c, hex } : c
                                )
                              }));
                            }}
                            className="h-9 w-11 rounded-lg bg-brand-dark border border-brand-border cursor-pointer flex-shrink-0"
                            title="Pick color swatch"
                          />
                          <span className="text-[11px] font-mono text-slate-400 truncate">
                            {colorItem.hex || '#1E293B'}
                          </span>
                        </div>

                        <div className="sm:col-span-5">
                          <input
                            type="text"
                            value={colorItem.name || ''}
                            onChange={(e) => {
                              const name = e.target.value;
                              setFormData(prev => ({
                                ...prev,
                                colors: (prev.colors || []).map((c, i) =>
                                  i === idx ? { ...c, name } : c
                                )
                              }));
                            }}
                            placeholder={idx === 0 ? 'Primary color e.g. Air Force Navy' : `Color #${idx + 1} e.g. Olive Green`}
                            className="w-full px-3 py-2 bg-brand-dark border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <input
                            type="url"
                            value={idx === 0 ? (formData.image || '') : (colorItem.image || '')}
                            readOnly={idx === 0}
                            onChange={(e) => {
                              if (idx === 0) return;
                              const image = e.target.value;
                              setFormData(prev => ({
                                ...prev,
                                colors: (prev.colors || []).map((c, i) =>
                                  i === idx ? { ...c, image } : c
                                )
                              }));
                            }}
                            placeholder={idx === 0 ? 'Uses main product photo' : 'Optional photo URL for this color'}
                            className={`w-full px-3 py-2 bg-brand-dark border border-brand-border rounded-xl text-xs focus:outline-none focus:border-amber-400 ${
                              idx === 0 ? 'text-slate-400 cursor-not-allowed' : 'text-slate-200'
                            }`}
                          />
                        </div>

                        <div className="sm:col-span-1 flex justify-end">
                          {(formData.colors || []).length > 1 ? (
                            <button
                              type="button"
                              onClick={() => {
                                setFormData(prev => ({
                                  ...prev,
                                  colors: (prev.colors || []).filter((_, i) => i !== idx)
                                }));
                              }}
                              className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-colors"
                              title="Remove color"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          ) : (
                            <span className="text-[10px] font-bold uppercase text-amber-400 px-1.5">
                              Main
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Available Sizes */}
                <div className="pt-2 border-t border-brand-border/40">
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-2">
                    Available Sizes (Click to toggle)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_SIZES.map(sz => {
                      const isSelected = formData.sizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => handleToggleSize(sz)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                            isSelected 
                              ? 'bg-amber-400 text-slate-950 border-amber-400' 
                              : 'bg-brand-surface text-slate-400 border-brand-border hover:text-white'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Media: Multi-Image Upload & Gallery (PC / Mobile + URL) */}
                <div className="pt-2 border-t border-brand-border/40 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <h4 className="font-display font-bold text-sm text-white uppercase flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-brand-gold" />
                        <span>Product Photos ({(formData.images || []).length})</span>
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Upload or add multiple product photos (front, back, fabric detail).
                      </p>
                    </div>

                    {/* Image Source Mode Toggle */}
                    <div className="flex items-center bg-slate-900 rounded-lg p-1 border border-brand-border text-[11px]">
                      <button
                        type="button"
                        onClick={() => setImageUploadSource('file')}
                        className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                          imageUploadSource === 'file' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        📁 Upload Photos
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageUploadSource('url')}
                        className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                          imageUploadSource === 'url' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        🔗 Add Image URL
                      </button>
                    </div>
                  </div>

                  {imageUploadSource === 'file' ? (
                    <div className="p-4 bg-brand-surface border-2 border-dashed border-amber-500/40 rounded-2xl text-center space-y-3">
                      <input
                        type="file"
                        ref={imageFileInputRef}
                        accept="image/*"
                        multiple
                        onChange={handleImageFileChange}
                        className="hidden"
                      />
                      <div className="flex flex-col items-center justify-center">
                        <FileImage className="w-10 h-10 text-amber-400 mb-2" />
                        <p className="text-xs font-bold text-white">Select 1 or Multiple Photos from Phone or Computer</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Supports JPG, PNG, WEBP — pick multiple photos at once or add more anytime</p>
                      </div>

                      <button
                        type="button"
                        disabled={isUploadingImage}
                        onClick={() => imageFileInputRef.current?.click()}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 mx-auto shadow-md disabled:opacity-50"
                      >
                        <Upload className="w-4 h-4" />
                        <span>{isUploadingImage ? (uploadImageProgress || 'Uploading Photos...') : 'Add / Upload Photos'}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div>
                        <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                          Main Photo URL *
                        </label>
                        <input
                          type="url"
                          value={formData.image}
                          onChange={(e) => updatePrimaryImage(e.target.value)}
                          placeholder="https://..."
                          className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                          required
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold uppercase text-amber-300 block mb-1">
                          Add Another Photo URL (Gallery)
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="url"
                            value={extraImageUrlInput}
                            onChange={(e) => setExtraImageUrlInput(e.target.value)}
                            placeholder="Paste extra image URL https://..."
                            className="flex-1 px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const url = extraImageUrlInput.trim();
                              if (!url) return;
                              addGalleryImages([url], false);
                              setExtraImageUrlInput('');
                            }}
                            className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 flex-shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Photo</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mt-2 overflow-x-auto pb-1">
                        <span className="text-[11px] text-slate-400 whitespace-nowrap">Sample Photos (+ Add):</span>
                        {PRESET_IMAGES.map((p, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => addGalleryImages([p.url], false)}
                            className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded border border-brand-border whitespace-nowrap"
                          >
                            + {p.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Multi-Image Gallery Preview & Reorder/Remove */}
                  {(formData.images || []).length > 0 && (
                    <div className="p-3 bg-slate-900 rounded-xl border border-brand-border space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-white">
                          Added Product Photos ({(formData.images || []).length})
                        </span>
                        <span className="text-slate-400">
                          First photo is shown on storefront card
                        </span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                        {(formData.images || []).map((imgUrl, idx) => {
                          const isMain = idx === 0;
                          return (
                            <div
                              key={`${imgUrl}-${idx}`}
                              className={`relative rounded-xl overflow-hidden border bg-brand-surface flex flex-col ${
                                isMain ? 'border-amber-400 ring-2 ring-amber-500/30' : 'border-brand-border'
                              }`}
                            >
                              <div className="relative aspect-square bg-slate-950">
                                <img
                                  src={imgUrl}
                                  alt={`Product photo ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                                {isMain && (
                                  <span className="absolute top-1 left-1 bg-amber-500 text-slate-950 text-[9px] font-black uppercase px-1.5 py-0.5 rounded">
                                    MAIN
                                  </span>
                                )}
                                {(formData.images || []).length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => removeGalleryImage(imgUrl)}
                                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600/90 hover:bg-red-500 text-white text-xs font-bold flex items-center justify-center shadow"
                                    title="Remove photo"
                                  >
                                    ×
                                  </button>
                                )}
                              </div>
                              {!isMain && (
                                <button
                                  type="button"
                                  onClick={() => setGalleryImageAsMain(imgUrl)}
                                  className="w-full py-1 text-[10px] font-bold text-amber-300 hover:bg-amber-500 hover:text-slate-950 bg-brand-dark transition-colors"
                                >
                                  Set Main
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Media: Video Upload (PC / Mobile + URL) */}
                <div className="pt-2 border-t border-brand-border/40 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h4 className="font-display font-bold text-sm text-white uppercase flex items-center gap-2">
                      <Video className="w-4 h-4 text-amber-400" />
                      <span>Product Video (From Device or URL)</span>
                    </h4>

                    {/* Video Source Mode Toggle */}
                    <div className="flex items-center bg-slate-900 rounded-lg p-1 border border-brand-border text-[11px]">
                      <button
                        type="button"
                        onClick={() => setVideoUploadSource('file')}
                        className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                          videoUploadSource === 'file' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        🎥 Choose from PC / Mobile
                      </button>
                      <button
                        type="button"
                        onClick={() => setVideoUploadSource('url')}
                        className={`px-2.5 py-1 rounded-md font-bold transition-colors ${
                          videoUploadSource === 'url' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        🔗 Web Video URL
                      </button>
                    </div>
                  </div>

                  {videoUploadSource === 'file' ? (
                    <div className="p-4 bg-brand-surface border-2 border-dashed border-amber-500/40 rounded-2xl text-center space-y-3">
                      <input
                        type="file"
                        ref={videoFileInputRef}
                        accept="video/*"
                        onChange={handleVideoFileChange}
                        className="hidden"
                      />
                      <div className="flex flex-col items-center justify-center">
                        <FileVideo className="w-10 h-10 text-amber-400 mb-2" />
                        <p className="text-xs font-bold text-white">Select Video Clip from your Phone or Computer</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">Supports MP4, WEBM, MOV short demonstration clips</p>
                      </div>

                      <button
                        type="button"
                        disabled={isUploadingVideo}
                        onClick={() => videoFileInputRef.current?.click()}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 mx-auto shadow-md disabled:opacity-50"
                      >
                        <Upload className="w-4 h-4" />
                        <span>{isUploadingVideo ? 'Uploading Video...' : 'Browse / Record Video'}</span>
                      </button>
                    </div>
                  ) : (
                    <div>
                      <input
                        type="url"
                        value={formData.videoUrl}
                        onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                        placeholder="https://assets...mp4"
                        className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                      <div className="flex items-center gap-2 mt-2 overflow-x-auto pb-1">
                        <span className="text-[11px] text-slate-400 whitespace-nowrap">Sample Clips:</span>
                        {PRESET_VIDEOS.map((v, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setFormData({ ...formData, videoUrl: v.url })}
                            className="text-[10px] bg-slate-800 hover:bg-slate-700 text-amber-300 px-2 py-1 rounded border border-amber-500/30 whitespace-nowrap"
                          >
                            {v.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Video Preview */}
                  {formData.videoUrl && (
                    <div className="p-3 bg-slate-900 rounded-xl border border-brand-border space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Video className="w-3.5 h-3.5 text-amber-400" />
                          <span>Video Player Preview</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, videoUrl: '' })}
                          className="text-[11px] text-red-400 hover:underline"
                        >
                          Remove Video
                        </button>
                      </div>
                      <div className="max-w-xs mx-auto rounded-lg overflow-hidden bg-black aspect-video">
                        <video
                          src={formData.videoUrl}
                          controls
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Wash & Akhada Care Instructions */}
                <div className="pt-2 border-t border-brand-border/40 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-200 uppercase">
                        Wash &amp; Akhada Care Instructions ({(formData.care || []).length})
                      </label>
                      <p className="text-[11px] text-slate-400">
                        Shown inside the product &ldquo;Wash &amp; Akhada Care&rdquo; tab for customers.
                      </p>
                    </div>
                  </div>

                  {/* Add Care Instruction Input */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newCareInput}
                      onChange={(e) => setNewCareInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const tip = newCareInput.trim();
                          if (!tip) return;
                          setFormData(prev => ({
                            ...prev,
                            care: [...(prev.care || []), tip]
                          }));
                          setNewCareInput('');
                        }
                      }}
                      placeholder="e.g. Wash mud/akhada dust with cold water before drying"
                      className="flex-1 px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const tip = newCareInput.trim();
                        if (!tip) return;
                        setFormData(prev => ({
                          ...prev,
                          care: [...(prev.care || []), tip]
                        }));
                        setNewCareInput('');
                      }}
                      className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 flex-shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Care Tip</span>
                    </button>
                  </div>

                  {/* Quick One-Tap Care Presets */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-bold uppercase text-slate-400 mr-1">Quick Presets:</span>
                    {[
                      'Machine wash cold (30°C) with mild detergent',
                      'Hand wash recommended after heavy Akhada / mud training',
                      'Dry in shade; avoid tumble dry & harsh sun',
                      'Do not bleach or iron over prints/logos',
                      'Air-dry shoes naturally; do not machine dry'
                    ].map((preset) => {
                      const alreadyAdded = (formData.care || []).some(
                        (item) => item.trim().toLowerCase() === preset.toLowerCase()
                      );
                      return (
                        <button
                          key={preset}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => {
                            if (alreadyAdded) return;
                            setFormData(prev => ({
                              ...prev,
                              care: [...(prev.care || []), preset]
                            }));
                          }}
                          className={`text-[10px] px-2 py-1 rounded-lg border transition-colors ${
                            alreadyAdded
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 cursor-default'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-brand-border'
                          }`}
                        >
                          {alreadyAdded ? '✓ ' : '+ '}
                          {preset}
                        </button>
                      );
                    })}
                  </div>

                  {/* Editable Care Bullets */}
                  {(formData.care || []).length > 0 && (
                    <div className="space-y-2">
                      {(formData.care || []).map((careLine, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-amber-400 w-5 text-center flex-shrink-0">
                            {idx + 1}.
                          </span>
                          <input
                            type="text"
                            value={careLine}
                            onChange={(e) => {
                              const nextVal = e.target.value;
                              setFormData(prev => ({
                                ...prev,
                                care: (prev.care || []).map((item, i) => (i === idx ? nextVal : item))
                              }));
                            }}
                            className="flex-1 px-3 py-1.5 bg-brand-dark border border-brand-border rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                care: (prev.care || []).filter((_, i) => i !== idx)
                              }));
                            }}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 transition-colors flex-shrink-0"
                            title="Remove instruction"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Description */}
                <div className="pt-2 border-t border-brand-border/40">
                  <label className="block text-xs font-bold text-slate-300 uppercase mb-1">
                    Product Description
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className="px-5 py-2.5 rounded-xl border border-brand-border text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || isUploadingImage || isUploadingVideo}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-yellow-400 hover:to-amber-300 text-slate-950 font-display font-extrabold uppercase tracking-wider text-xs flex items-center gap-2 shadow-lg disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isSaving
                      ? 'Saving...'
                      : editingId
                      ? 'Save Changes'
                      : 'Publish Item'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
