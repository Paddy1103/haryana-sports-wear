import React, { useState, useEffect, useMemo } from 'react';
import { 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  QrCode, 
  Printer, 
  MapPin, 
  Phone, 
  Mail, 
  User, 
  ArrowLeft,
  MessageSquare,
  Send,
  Copy,
  Check,
  Smartphone,
  AlertCircle,
  Loader2,
  RefreshCw,
  ChevronDown,
  Download
} from 'lucide-react';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import { useCart, OFFICIAL_PHONE } from '../context/CartContext';

const MILITARY_PINCODES = {
  '141106': { city: 'Halwara, Ludhiana', state: 'Punjab', zone: 'Halwara Air Force Station (Direct Base Depot • Same-Day Dispatch)' },
  '133001': { city: 'Ambala Cantt', state: 'Haryana', zone: 'Ambala Air Force & Strike Corps Military Depot' },
  '134107': { city: 'Chandimandir Cantt', state: 'Haryana', zone: 'Western Command Headquarters Depot' },
  '151004': { city: 'Bathinda Cantt', state: 'Punjab', zone: 'Chetak Corps Military Station Hub' },
  '144005': { city: 'Jalandhar Cantt', state: 'Punjab', zone: 'Vajra Corps Training Supply' },
  '110010': { city: 'New Delhi Cantt', state: 'Delhi NCR', zone: 'Tri-Services & Subroto Park Air Force Wing' },
  '124001': { city: 'Rohtak', state: 'Haryana', zone: 'Haryana Regional Manufacturing Facility' }
};

export default function CheckoutModal() {
  const { 
    isCheckoutOpen, 
    setIsCheckoutOpen, 
    cart, 
    cartSubtotal, 
    couponDiscount, 
    shippingCost, 
    finalTotal, 
    appliedCoupon,
    placeOrder,
    acceptAutoVerifiedOrder,
    user,
    updateUserName,
    sendOrderToWhatsApp,
    merchantUpiId,
    merchantName,
    storageMode,
    autoUpiEnabled
  } = useCart();

  const [step, setStep] = useState('shipping'); // 'shipping', 'payment', 'success'
  const [savedCustomer, setSavedCustomer] = useState(() => {
    try {
      const raw = localStorage.getItem('hsw_saved_customer');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [formData, setFormData] = useState(() => {
    let saved = null;
    try {
      const raw = localStorage.getItem('hsw_saved_customer');
      saved = raw ? JSON.parse(raw) : null;
    } catch {}
    const validUserName = user?.name && user.name !== 'Customer' && user.name !== 'Store Admin' ? user.name : '';
    const userPhoneDigits = String(user?.phone || '').replace(/[^0-9]/g, '').slice(-10);
    const savedPhoneDigits = String(saved?.phone || '').replace(/[^0-9]/g, '').slice(-10);
    const initialPhone = userPhoneDigits
      ? `+91 ${userPhoneDigits}`
      : savedPhoneDigits
      ? `+91 ${savedPhoneDigits}`
      : '';
    return {
      name: validUserName || saved?.name || '',
      phone: initialPhone,
      email: saved?.email || '',
      address: saved?.address || '',
      pincode: saved?.pincode || '',
      city: saved?.city || '',
      state: saved?.state || ''
    };
  });

  useEffect(() => {
    if (user && user.isLoggedIn) {
      const validName = user.name && user.name !== 'Customer' && user.name !== 'Store Admin' ? user.name : '';
      const cleanDigits = String(user.phone || '').replace(/[^0-9]/g, '').slice(-10);
      setFormData(prev => ({
        ...prev,
        phone: cleanDigits ? `+91 ${cleanDigits}` : prev.phone,
        name: prev.name || validName
      }));
      if (cleanDigits) {
        setIsEditingPhone(false);
      }
    }
  }, [user]);

  const [draftOrderNumber, setDraftOrderNumber] = useState(() => 'HSW-' + Math.floor(100000 + Math.random() * 900000));
  const [payableAmount, setPayableAmount] = useState(null);
  const [autoSessionActive, setAutoSessionActive] = useState(false);
  const [isInitializingPayment, setIsInitializingPayment] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [payerUpiId, setPayerUpiId] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderReceipt, setOrderReceipt] = useState(null);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [selectedUpiApp, setSelectedUpiApp] = useState('');

  const dismissKeyboard = () => {
    try {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
    } catch {}
    setIsInputFocused(false);
  };

  const activeUpiId = merchantUpiId || '9416939441@upi';
  const activeMerchantName = merchantName || 'Haryana Sports Wear';
  const effectivePayable = payableAmount !== null ? payableAmount : finalTotal;
  const formattedPayable = effectivePayable.toLocaleString('en-IN', {
    minimumFractionDigits: effectivePayable % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2
  });

  const upiQueryString = useMemo(() => {
    const params = new URLSearchParams({
      pa: activeUpiId,
      pn: activeMerchantName,
      am: effectivePayable % 1 !== 0 ? effectivePayable.toFixed(2) : String(effectivePayable || 0),
      cu: 'INR',
      tn: `Order ${draftOrderNumber}`
    });
    return params.toString().replace(/\+/g, '%20');
  }, [activeUpiId, activeMerchantName, effectivePayable, draftOrderNumber]);

  const upiIntentUrl = useMemo(() => `upi://pay?${upiQueryString}`, [upiQueryString]);

  const upiApps = useMemo(() => ([
    {
      id: 'gpay',
      name: 'Google Pay',
      subtitle: 'GPay App',
      short: 'G',
      badgeClass: 'bg-blue-600 text-white',
      borderClass: 'border-blue-500/40 hover:border-blue-400',
      href: `tez://upi/pay?${upiQueryString}`
    },
    {
      id: 'phonepe',
      name: 'PhonePe',
      subtitle: 'PhonePe App',
      short: 'Pe',
      badgeClass: 'bg-purple-600 text-white',
      borderClass: 'border-purple-500/40 hover:border-purple-400',
      href: `phonepe://pay?${upiQueryString}`
    },
    {
      id: 'paytm',
      name: 'Paytm',
      subtitle: 'Paytm UPI',
      short: 'Pay',
      badgeClass: 'bg-sky-500 text-slate-950',
      borderClass: 'border-sky-500/40 hover:border-sky-400',
      href: `paytmmp://pay?${upiQueryString}`
    },
    {
      id: 'bhim',
      name: 'BHIM UPI',
      subtitle: 'NPCI BHIM',
      short: 'B',
      badgeClass: 'bg-orange-500 text-white',
      borderClass: 'border-orange-500/40 hover:border-orange-400',
      href: `bhim://upi/pay?${upiQueryString}`
    },
    {
      id: 'other',
      name: 'Amazon / CRED / Bank',
      subtitle: 'All Other UPI Apps',
      short: 'UPI',
      badgeClass: 'bg-emerald-600 text-white',
      borderClass: 'border-emerald-500/40 hover:border-emerald-400',
      href: upiIntentUrl
    }
  ]), [upiQueryString, upiIntentUrl]);

  useEffect(() => {
    if (!isCheckoutOpen || step !== 'payment') return;
    let cancelled = false;
    QRCode.toDataURL(upiIntentUrl, {
      width: 320,
      margin: 3,
      color: { dark: '#0f172a', light: '#ffffff' }
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [isCheckoutOpen, step, upiIntentUrl]);

  useEffect(() => {
    if (!isCheckoutOpen || step !== 'payment' || !autoSessionActive || storageMode !== 'supabase') {
      return;
    }

    let cancelled = false;

    const checkPaymentStatus = async (showSpinner = false) => {
      if (cancelled) return;
      if (showSpinner) setIsCheckingStatus(true);
      try {
        const res = await fetch(
          `/api/upi-auto?orderNumber=${encodeURIComponent(draftOrderNumber)}`,
          { cache: 'no-store' }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data.status === 'verified' && data.order) {
          acceptAutoVerifiedOrder(data.order);
          setOrderReceipt(data.order);
          setStep('success');
          try {
            confetti({
              particleCount: 120,
              spread: 80,
              origin: { y: 0.6 }
            });
          } catch {}
        }
      } catch {
        // ignore transient network errors while polling
      } finally {
        if (!cancelled && showSpinner) setIsCheckingStatus(false);
      }
    };

    const intervalId = setInterval(() => checkPaymentStatus(false), 3000);
    const handleFocusOrVisible = () => {
      if (document.visibilityState !== 'hidden') {
        checkPaymentStatus(false);
      }
    };
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
    };
  }, [isCheckoutOpen, step, autoSessionActive, storageMode, draftOrderNumber, acceptAutoVerifiedOrder]);

  if (!isCheckoutOpen) return null;

  const handleCopyUpi = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(activeUpiId).catch(() => {});
    }
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleCopyAmount = () => {
    const amtStr = effectivePayable % 1 !== 0 ? effectivePayable.toFixed(2) : String(effectivePayable || 0);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(amtStr).catch(() => {});
    }
    setCopiedAmount(true);
    setTimeout(() => setCopiedAmount(false), 2000);
  };

  const handlePincodeChange = (pin) => {
    const cleanPin = pin.replace(/[^0-9]/g, '').slice(0, 6);
    let matched = MILITARY_PINCODES[cleanPin];
    setFormData(prev => ({
      ...prev,
      pincode: cleanPin,
      city: matched ? matched.city : prev.city,
      state: matched ? matched.state : prev.state
    }));
  };

  const handleNextToPayment = async (e) => {
    e.preventDefault();
    dismissKeyboard();
    setPaymentError('');
    setPayableAmount(null);
    setAutoSessionActive(false);

    try {
      localStorage.setItem('hsw_saved_customer', JSON.stringify(formData));
      setSavedCustomer(formData);
      setIsEditingPhone(false);
    } catch {}

    if (user?.isLoggedIn && formData.name?.trim() && (!user.name || user.name === 'Customer')) {
      updateUserName?.(formData.name.trim());
    }

    if (storageMode === 'supabase' && autoUpiEnabled) {
      setIsInitializingPayment(true);
      try {
        const res = await fetch('/api/upi-auto', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'create-session',
            orderNumber: draftOrderNumber,
            baseTotal: finalTotal,
            items: cart,
            subtotal: cartSubtotal,
            couponDiscount,
            couponCode: appliedCoupon?.code || null,
            shippingCost,
            customer: formData,
            merchantUpiId: activeUpiId
          })
        });
        const data = await res.json();
        if (res.ok && data.autoDetectEnabled && data.expectedAmount) {
          setPayableAmount(Number(data.expectedAmount));
          setAutoSessionActive(true);
        }
      } catch {
        // Fall back seamlessly to standard manual UTR flow
      } finally {
        setIsInitializingPayment(false);
      }
    }

    setStep('payment');
  };

  const handleManualAutoCheck = async () => {
    setIsCheckingStatus(true);
    setPaymentError('');
    try {
      const res = await fetch(
        `/api/upi-auto?orderNumber=${encodeURIComponent(draftOrderNumber)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (data.status === 'verified' && data.order) {
        acceptAutoVerifiedOrder(data.order);
        setOrderReceipt(data.order);
        setStep('success');
        try {
          confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        } catch {}
      } else {
        setPaymentError('Payment not detected in bank email alerts yet. If you already paid, wait 15-30 seconds or enter your 12-digit UTR below.');
      }
    } catch {
      setPaymentError('Could not check payment status right now. You can confirm immediately using your UTR below.');
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handleConfirmOrder = async (e) => {
    if (e) e.preventDefault();
    dismissKeyboard();
    setPaymentError('');

    const cleanUtr = utrNumber.trim();
    if (cleanUtr.length < 8) {
      setPaymentError('Please complete your UPI payment first and enter the valid Transaction / UTR Reference Number (minimum 8 characters).');
      return;
    }

    setIsProcessing(true);
    try {
      const order = await placeOrder({
        orderNumber: draftOrderNumber,
        paidAmountOverride: effectivePayable,
        customer: formData,
        paymentMethod: 'upi',
        paymentDetails: {
          utrNumber: cleanUtr,
          payerUpiId: payerUpiId.trim(),
          merchantUpiId: activeUpiId
        }
      });
      setOrderReceipt(order);
      setStep('success');

      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch (err) {
        console.error(err);
      }
    } catch (err) {
      setPaymentError(err.message || 'Could not confirm order. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setStep('shipping');
    setPayableAmount(null);
    setAutoSessionActive(false);
    setIsEditingPhone(false);
    setUtrNumber('');
    setPayerUpiId('');
    setPaymentError('');
    setDraftOrderNumber('HSW-' + Math.floor(100000 + Math.random() * 900000));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/90 flex items-end sm:items-center justify-center p-0 sm:p-6 touch-pinch-zoom overscroll-none animate-modal-fade"
      onClick={() => {
        dismissKeyboard();
        handleClose();
      }}
    >
      <div
        className="relative bg-brand-surface border border-brand-border rounded-t-3xl sm:rounded-3xl max-w-3xl w-full max-h-[92dvh] sm:max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
        onFocusCapture={(e) => {
          if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) {
            setIsInputFocused(true);
          }
        }}
        onBlurCapture={() => {
          setTimeout(() => {
            const tag = document.activeElement?.tagName;
            if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
              setIsInputFocused(false);
            }
          }, 80);
        }}
      >
        {/* Mobile Sheet Handle Pill */}
        <div className="sm:hidden w-full flex justify-center pt-2 pb-1 bg-brand-dark flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-600/80" />
        </div>

        {/* Header */}
        <div
          onClick={dismissKeyboard}
          className="flex-shrink-0 p-4 sm:p-5 border-b border-brand-border bg-brand-dark flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-sm shadow flex-shrink-0">
              {step === 'shipping' ? '1' : step === 'payment' ? '2' : '✓'}
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-white uppercase tracking-wider truncate">
                {step === 'shipping' && 'Step 1: Contact & Delivery'}
                {step === 'payment' && 'Step 2: Prepaid UPI Payment'}
                {step === 'success' && 'Order Confirmed'}
              </h2>
              <p className="text-[11px] text-amber-400 font-semibold truncate">
                Haryana Sports Wear • Halwara, Ludhiana (141106)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {isInputFocused && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={dismissKeyboard}
                className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300 text-[11px] font-bold flex items-center gap-1"
              >
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Keys</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="px-3 py-1.5 min-h-[36px] flex items-center justify-center gap-1 rounded-full bg-slate-800 hover:bg-red-600 text-white border border-white/25 transition-colors flex-shrink-0 text-xs font-bold shadow"
              aria-label="Close Checkout"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y-zoom"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >

        {/* STEP 1: SHIPPING FORM */}
        {step === 'shipping' && (
          <form
            id="checkout-shipping-form"
            onSubmit={handleNextToPayment}
            onInvalid={(e) => {
              e.target?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
            }}
            className="p-5 sm:p-8 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Full Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Mobile / WhatsApp Number *</label>
                {(() => {
                  const hasLockedPhone =
                    !isEditingPhone &&
                    String(formData.phone || '').replace(/[^0-9]/g, '').length >= 10 &&
                    (Boolean(user?.isLoggedIn && user?.phone) || Boolean(savedCustomer?.phone));

                  if (hasLockedPhone) {
                    return (
                      <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-emerald-500/10 border border-emerald-500/40 rounded-xl">
                        <div className="flex items-center gap-2 min-w-0">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                          <span className="text-sm font-mono font-bold text-emerald-300 truncate">
                            {formData.phone}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsEditingPhone(true)}
                          className="text-[11px] font-bold text-amber-300 hover:text-amber-200 underline flex-shrink-0"
                        >
                          Change
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div className="relative">
                      <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        enterKeyHint="next"
                        required
                        placeholder="e.g. 9416939441"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full pl-9 pr-3 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:border-brand-gold"
                      />
                    </div>
                  );
                })()}
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-300">Email Address</label>
                  <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.2 rounded border border-amber-500/30">
                    OPTIONAL
                  </span>
                </div>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Optional (add if you want order invoice copy emailed)"
                    className="w-full pl-9 pr-3 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-300 block mb-1">Delivery Address *</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="House/Flat No., Street, Landmark, Base Gate, or Area"
                    className="w-full pl-9 pr-3 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">PIN Code *</label>
                <input
                  type="text"
                  inputMode="numeric"
                  enterKeyHint="next"
                  required
                  maxLength={6}
                  value={formData.pincode}
                  onChange={(e) => handlePincodeChange(e.target.value)}
                  placeholder="Enter 6-digit PIN code"
                  className="w-full px-3 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-sm text-white font-mono focus:outline-none focus:border-brand-gold"
                />
                {MILITARY_PINCODES[formData.pincode] && (
                  <p className="text-[11px] text-emerald-400 font-bold mt-1">
                    ⚡ Fast Delivery Available for {MILITARY_PINCODES[formData.pincode].city}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">City / Town *</label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Enter your city / town"
                  className="w-full px-3 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-300 block mb-1">State *</label>
                <input
                  type="text"
                  enterKeyHint="done"
                  required
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  placeholder="Enter your state"
                  className="w-full px-3 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:border-brand-gold"
                />
              </div>
            </div>

            {/* Quick Summary Strip */}
            <div className="p-4 bg-brand-dark rounded-2xl border border-brand-border flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-400">Total Kit Items:</span>{' '}
                <strong className="text-white">{cart.length} Defence Gear</strong>
              </div>
              <div>
                <span className="text-slate-400">Payable Amount:</span>{' '}
                <strong className="text-brand-gold text-sm font-bold">₹{finalTotal.toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </form>
        )}

        {/* STEP 2: PREPAID UPI PAYMENT ONLY (NO PAY ON DELIVERY) */}
        {step === 'payment' && (
          <form
            id="checkout-payment-form"
            onSubmit={handleConfirmOrder}
            onInvalid={(e) => {
              e.target?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
            }}
            className="p-5 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <button
                type="button"
                onClick={() => setStep('shipping')}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-bold"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Address
              </button>
              <div className="text-right">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                  Prepaid Order #{draftOrderNumber}
                </span>
                <span className="text-sm font-black text-emerald-400">
                  Payable: ₹{formattedPayable}
                </span>
              </div>
            </div>

            {autoSessionActive && (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/40 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Loader2 className="w-4 h-4 text-emerald-400 animate-spin flex-shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-bold text-emerald-300">
                      Auto-Detect Listening for ₹{formattedPayable}
                    </p>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                      Pay the exact amount <strong className="text-amber-300">₹{formattedPayable}</strong> (paisa helps auto-verify your order), then switch back to this page — it confirms automatically in seconds!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isCheckingStatus}
                  onClick={handleManualAutoCheck}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1.5 self-start sm:self-center flex-shrink-0 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isCheckingStatus ? 'animate-spin' : ''}`} />
                  <span>{isCheckingStatus ? 'Checking...' : 'Check Payment'}</span>
                </button>
              </div>
            )}

            {paymentError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-xs text-red-400">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{paymentError}</span>
              </div>
            )}

            {/* 100% Free Prepaid UPI Payment Card */}
            <div className="p-4 sm:p-5 bg-brand-dark rounded-2xl border border-amber-500/30 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 rounded-lg text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>0% Extra Fee • Instant UPI Payment</span>
                </div>
                <span className="text-[11px] text-amber-300 font-semibold">
                  GPay • PhonePe • Paytm • BHIM • Amazon Pay • All Bank UPI
                </span>
              </div>

              {/* 1. DEDICATED BUTTONS FOR EVERY UPI APP */}
              <div className="space-y-2.5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-white flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-amber-400" />
                  <span>Select Your UPI App to Pay ₹{formattedPayable}</span>
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {upiApps.map((app) => (
                    <a
                      key={app.id}
                      href={app.href}
                      onClick={() => setSelectedUpiApp(app.name)}
                      className={`p-2.5 rounded-xl bg-brand-surface border ${app.borderClass} flex items-center gap-2.5 transition-all hover:bg-slate-800/80 active:scale-[0.98] shadow-sm`}
                    >
                      <span
                        className={`w-9 h-9 rounded-xl ${app.badgeClass} font-display font-black text-xs flex items-center justify-center flex-shrink-0 shadow`}
                      >
                        {app.short}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-white truncate">{app.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{app.subtitle}</p>
                      </div>
                    </a>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      handleCopyUpi();
                      setSelectedUpiApp('Manual UPI / QR');
                    }}
                    className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/50 hover:bg-amber-500/25 flex items-center gap-2.5 text-left transition-all active:scale-[0.98]"
                  >
                    <span className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center flex-shrink-0 shadow">
                      <QrCode className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-amber-300 truncate">QR / Copy UPI</p>
                      <p className="text-[10px] text-slate-300 truncate">Works in all apps</p>
                    </div>
                  </button>
                </div>

                {selectedUpiApp && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/35 text-[11px] text-slate-200 leading-relaxed">
                    <strong className="text-amber-300">Selected {selectedUpiApp}:</strong> If your UPI app shows a security or bank-limit message on direct link (happens on personal UPI IDs), simply tap <strong className="text-white">Copy UPI</strong> (<span className="font-mono text-amber-300">{activeUpiId}</span>) or <strong className="text-white">Save QR</strong> below and pay ₹{formattedPayable} inside <strong className="text-white">{selectedUpiApp}</strong>.
                  </div>
                )}
              </div>

              {/* 2. QR CODE + COPY UPI ID & AMOUNT */}
              <div className="flex flex-col sm:flex-row items-center gap-5 pt-3 border-t border-brand-border/60">
                {/* Scannable Live QR + Save to Gallery */}
                <div className="flex flex-col items-center gap-2 flex-shrink-0">
                  <div className="p-3 bg-white rounded-2xl shadow-xl text-center">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt={`UPI QR Code for ₹${formattedPayable}`}
                        className="w-40 h-40 rounded-lg"
                      />
                    ) : (
                      <div className="w-40 h-40 bg-slate-100 rounded-lg flex flex-col items-center justify-center text-slate-700">
                        <QrCode className="w-16 h-16" />
                        <span className="text-[10px] font-bold mt-1">Generating QR...</span>
                      </div>
                    )}
                    <p className="text-[10px] font-mono font-bold text-slate-800 mt-1">
                      Scan &amp; Pay ₹{formattedPayable}
                    </p>
                  </div>

                  {qrDataUrl && (
                    <a
                      href={qrDataUrl}
                      download={`HSW-${draftOrderNumber}-UPI-QR.png`}
                      className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 shadow transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Save QR (Scan from Gallery)</span>
                    </a>
                  )}
                </div>

                {/* Copy UPI ID & Copy Amount */}
                <div className="flex-1 space-y-3 w-full">
                  <div>
                    <p className="text-[11px] text-slate-400 uppercase font-bold mb-1">
                      Official Store UPI ID (Copy &amp; Pay in Any App):
                    </p>
                    <div className="flex items-center gap-2 bg-brand-surface border border-amber-500/40 rounded-xl px-3 py-2">
                      <span className="text-xs sm:text-sm font-mono font-bold text-amber-300 truncate flex-1">
                        {activeUpiId}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-extrabold text-slate-950 flex items-center gap-1 flex-shrink-0"
                      >
                        {copiedUpi ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedUpi ? 'Copied' : 'Copy UPI'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-brand-surface border border-brand-border rounded-xl px-3 py-2">
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] uppercase text-slate-400 font-bold block">Exact Payable Amount</span>
                      <span className="text-sm font-mono font-black text-emerald-400">₹{formattedPayable}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyAmount}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white flex items-center gap-1 flex-shrink-0"
                    >
                      {copiedAmount ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedAmount ? 'Copied' : 'Copy ₹'}</span>
                    </button>
                  </div>

                  <div className="p-2.5 rounded-xl bg-brand-surface/70 border border-brand-border/60 text-[11px] text-slate-300 space-y-1 leading-relaxed">
                    <p><strong className="text-white">How to confirm:</strong></p>
                    <p>1. Pay <strong className="text-emerald-300">₹{formattedPayable}</strong> via any UPI app above, QR scan, or Copy UPI ID.</p>
                    <p>2. {autoSessionActive
                      ? 'Return here for auto-detection, or enter your 12-digit UTR below to confirm instantly.'
                      : 'Enter your 12-digit UTR / Ref No. below and tap Confirm Paid Order.'}</p>
                  </div>
                </div>
              </div>

              {/* Payment Proof Inputs (Instant Manual Backup) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-brand-border/60">
                <div>
                  <label className="text-xs font-bold text-amber-300 block mb-1">
                    {autoSessionActive ? 'UPI UTR / Ref No. (Instant Manual Backup)' : 'UPI UTR / Transaction Ref No. *'}
                  </label>
                  <input
                    type="text"
                    required
                    enterKeyHint="next"
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value.toUpperCase())}
                    placeholder="e.g. 432189012345 (12-digit UTR)"
                    className="w-full px-3 py-2.5 bg-brand-surface border border-amber-500/50 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    Your UPI ID (Optional)
                  </label>
                  <input
                    type="text"
                    enterKeyHint="done"
                    value={payerUpiId}
                    onChange={(e) => setPayerUpiId(e.target.value)}
                    placeholder="e.g. yourname@okicici"
                    className="w-full px-3 py-2.5 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>
            </div>
          </form>
        )}

        {/* STEP 3: ORDER CONFIRMATION & OFFICIAL TAX INVOICE */}
        {step === 'success' && orderReceipt && (
          <div className="p-5 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border-2 border-emerald-500">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-extrabold text-white uppercase tracking-tight">
                DEFENCE ORDER CONFIRMED!
              </h3>
              <p className="text-xs text-slate-300">
                Your uniform and tactical gear order is logged and scheduled for dispatch from our Halwara Airforce Station facility.
              </p>
              <div className="inline-block px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs font-bold rounded-lg">
                Order ID: #{orderReceipt.orderNumber}
              </div>
            </div>

            {/* PRINTABLE GST TAX INVOICE WITH EXACT HALWARA ADDRESS & MAIL */}
            <div 
              id="printable-invoice" 
              className="bg-white text-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 text-xs space-y-4"
            >
              {/* Invoice Header */}
              <div className="flex items-start justify-between border-b border-slate-300 pb-4">
                <div className="flex items-center gap-3.5">
                  <img src="/logo.jpg" alt="Official Crest" className="w-16 h-16 rounded-full border-2 border-amber-600 shadow flex-shrink-0" />
                  <div>
                    <h4 className="font-display text-xl font-black tracking-tight text-slate-950 uppercase">
                      HARYANA SPORTS WEAR
                    </h4>
                    <p className="text-[11px] font-bold text-amber-700 uppercase">
                      PREMIUM SPORTSWEAR • TRACKSUITS • PT WEAR • PERFORMANCE APPAREL
                    </p>
                    <p className="text-[11px] text-slate-700 font-medium">
                      Guard room, Near Halwara Airforce station, Ludhiana, Punjab - 141106
                    </p>
                    <p className="text-[11px] text-slate-600 font-mono">
                      Official Email: hrsportswear23@gmail.com | Phone: +91 94169 39441
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      GSTIN: 03AAACH7890K1Z9 | Registration Code: HSW-HAL-2023
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="bg-slate-950 text-amber-300 font-bold text-[10px] uppercase px-2.5 py-1 rounded">
                    TAX INVOICE
                  </span>
                  <p className="text-xs font-mono font-bold mt-1.5">#{orderReceipt.orderNumber}</p>
                  <p className="text-[10px] text-slate-500">{new Date(orderReceipt.date).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Billed To */}
              <div className="grid grid-cols-2 gap-4 text-[11px] border-b border-slate-200 pb-3">
                <div>
                  <p className="font-bold text-slate-900 uppercase">Customer Details:</p>
                  <p className="font-bold text-slate-800">{orderReceipt.customer.name}</p>
                  <p className="text-slate-600">{orderReceipt.customer.address}</p>
                  <p className="text-slate-600">{orderReceipt.customer.city}, {orderReceipt.customer.state} - {orderReceipt.customer.pincode}</p>
                  <p className="text-slate-600">Contact: {orderReceipt.customer.phone}</p>
                  {orderReceipt.customer.email && (
                    <p className="text-slate-600">Email: {orderReceipt.customer.email}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900 uppercase">Store Facility:</p>
                  <p className="text-slate-700">Guard room, Near Halwara Airforce station, Ludhiana 141106</p>
                  <p className="text-slate-700">Payment: <strong className="uppercase">PREPAID {orderReceipt.paymentMethod}</strong></p>
                  <p className="text-emerald-700 font-bold">Status: {orderReceipt.paymentStatus}</p>
                  {orderReceipt.paymentDetails?.utrNumber && (
                    <p className="text-slate-700 font-mono">UTR / Ref: <strong>{orderReceipt.paymentDetails.utrNumber}</strong></p>
                  )}
                </div>
              </div>

              {/* Items Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="border-b-2 border-slate-300 text-slate-700 font-bold">
                      <th className="py-1">Item Description</th>
                      <th className="py-1 text-center">Qty</th>
                      <th className="py-1 text-right">Rate</th>
                      <th className="py-1 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {orderReceipt.items.map((item, i) => (
                      <tr key={i}>
                        <td className="py-2">
                          <p className="font-bold text-slate-900">{item.name}</p>
                          <p className="text-[10px] text-slate-500">
                            Size: {item.size} • Color: {item.color?.name}
                            {item.isCustom && item.customDetails && (
                              <span> • Custom: {item.customDetails.playerName} (#{item.customDetails.playerNumber})</span>
                            )}
                          </p>
                        </td>
                        <td className="py-2 text-center font-bold">{item.quantity}</td>
                        <td className="py-2 text-right font-mono">₹{item.price}</td>
                        <td className="py-2 text-right font-mono font-bold">₹{item.price * item.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Total Calculation in Invoice */}
              <div className="border-t-2 border-slate-300 pt-3 space-y-1 text-right text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-600">Subtotal:</span>
                  <span className="font-mono">₹{orderReceipt.subtotal}</span>
                </div>
                {orderReceipt.couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Defence Concession ({orderReceipt.couponCode}):</span>
                    <span className="font-mono">-₹{orderReceipt.couponDiscount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-600">Applicable Military Goods Tax:</span>
                  <span className="font-mono">Included</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Priority Base Station Logistics:</span>
                  <span className="font-mono">{orderReceipt.shippingCost === 0 ? 'FREE' : `₹${orderReceipt.shippingCost}`}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-950 text-sm pt-2 border-t border-slate-300">
                  <span>Grand Total Payable:</span>
                  <span className="font-mono text-base">₹{orderReceipt.finalTotal}</span>
                </div>
              </div>

              <div className="pt-2 text-center text-[10px] text-slate-500 border-t border-slate-200">
                Official computer-generated tax invoice issued by Haryana Sports Wear, Guard room, Near Halwara Airforce station, Ludhiana, Punjab 141106. Email: hrsportswear23@gmail.com
              </div>
            </div>

            {/* WHATSAPP & NOTIFICATION DISPATCH HUB */}
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-display font-bold text-white text-xs uppercase tracking-wide">
                      WhatsApp Dispatch & Order Logging
                    </h5>
                    <p className="text-[11px] text-emerald-300">
                      Official Store Dispatch Hotline: <strong>+91 {OFFICIAL_PHONE}</strong>
                    </p>
                  </div>
                </div>

                <span className="text-[10px] uppercase font-mono font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/40">
                  HARYANA SPORTS WEAR • HALWARA
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {/* Send directly to Store WhatsApp */}
                <a
                  href={sendOrderToWhatsApp(orderReceipt)}
                  target="_blank"
                  rel="noreferrer"
                  className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all hover:scale-[1.01]"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Order to Store WhatsApp (+91 {OFFICIAL_PHONE})</span>
                </a>

                {/* Send copy to customer WhatsApp */}
                <a
                  href={`https://wa.me/91${orderReceipt.customer.phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(orderReceipt.customer.name)},%20here%20is%20your%20order%20copy%20%23${orderReceipt.orderNumber}%20from%20Haryana%20Sports%20Wear:%20Total%20Rs.${orderReceipt.finalTotal}`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-3 px-4 rounded-xl bg-brand-surface hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Send Copy to My WhatsApp Number</span>
                </a>
              </div>

              {orderReceipt.customer.email ? (
                <div className="p-2.5 bg-slate-900/80 rounded-xl border border-brand-border/60 flex items-center gap-2 text-xs text-slate-300">
                  <Mail className="w-4 h-4 text-brand-gold flex-shrink-0" />
                  <span>
                    Official tax invoice copy & dispatch tracking also scheduled to: <strong className="text-white">{orderReceipt.customer.email}</strong>
                  </span>
                </div>
              ) : (
                <div className="text-[11px] text-slate-400 italic">
                  Note: Email was skipped (optional). All tracking updates are transmitted to WhatsApp (+91 {orderReceipt.customer.phone}).
                </div>
              )}
            </div>

            {/* Actions for order completed */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={handlePrintInvoice}
                className="w-full sm:w-1/2 py-3 px-4 bg-brand-surface hover:bg-slate-800 border border-brand-border rounded-xl text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Printer className="w-4 h-4 text-brand-gold" />
                <span>Print Official Defence Tax Invoice</span>
              </button>

              <button
                onClick={handleClose}
                className="w-full sm:w-1/2 py-3 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-lg transition-colors"
              >
                <span>Continue Shopping</span>
              </button>
            </div>

          </div>
        )}
        </div>

        {/* Sticky Bottom Action Bar for Step 1 & Step 2 (Always accessible above mobile keyboard) */}
        {(step === 'shipping' || step === 'payment') && (
          <div className="flex-shrink-0 p-3 sm:p-4 border-t border-brand-border bg-brand-dark flex items-center gap-2 safe-bottom">
            {isInputFocused && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={dismissKeyboard}
                className="px-3 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-brand-border text-amber-300 text-xs font-bold flex items-center gap-1 flex-shrink-0"
                title="Hide Keyboard"
              >
                <ChevronDown className="w-4 h-4" />
                <span className="hidden xs:inline">Done</span>
              </button>
            )}

            {step === 'shipping' ? (
              <button
                type="submit"
                form="checkout-shipping-form"
                disabled={isInitializingPayment}
                className="flex-1 py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-500 text-slate-950 font-display text-sm sm:text-base uppercase font-extrabold tracking-wider shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 hover:opacity-95 transition-all disabled:opacity-60"
              >
                <span>{isInitializingPayment ? 'Preparing UPI Payment...' : 'Continue to Payment & Verification'}</span>
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-payment-form"
                disabled={isProcessing}
                className="flex-1 py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-display text-sm sm:text-base uppercase font-bold tracking-wider shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {isProcessing ? (
                  <span>Recording Prepaid Order...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5 flex-shrink-0" />
                    <span className="truncate">Confirm Paid Order (₹{formattedPayable})</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
