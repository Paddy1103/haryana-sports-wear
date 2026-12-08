import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle2, 
  ShieldCheck, 
  CreditCard, 
  QrCode, 
  Banknote, 
  Printer, 
  Truck, 
  MapPin, 
  Phone, 
  Mail, 
  User, 
  ArrowLeft,
  Sparkles,
  Award,
  MessageSquare,
  Send,
  ExternalLink
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useCart, OFFICIAL_PHONE, OFFICIAL_EMAIL } from '../context/CartContext';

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
    latestOrder,
    setLatestOrder,
    user,
    sendOrderToWhatsApp
  } = useCart();

  const [step, setStep] = useState('shipping'); // 'shipping', 'payment', 'success'
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone ? `+91 ${user.phone}` : '',
    email: '',
    address: '',
    pincode: '141106',
    city: 'Halwara, Ludhiana',
    state: 'Punjab'
  });

  useEffect(() => {
    if (user && user.isLoggedIn) {
      setFormData(prev => ({
        ...prev,
        phone: user.phone ? `+91 ${user.phone}` : prev.phone,
        name: user.name || prev.name
      }));
    }
  }, [user]);

  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('hrsportswear@upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderReceipt, setOrderReceipt] = useState(null);

  if (!isCheckoutOpen) return null;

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

  const handleNextToPayment = (e) => {
    e.preventDefault();
    setStep('payment');
  };

  const handleConfirmOrder = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const order = placeOrder({
        customer: formData,
        paymentMethod
      });
      setOrderReceipt(order);
      setIsProcessing(false);
      setStep('success');

      // Trigger celebration confetti
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch (err) {
        console.error(err);
      }
    }, 1200);
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setStep('shipping');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fadeIn">
      
      <div 
        className="relative bg-brand-surface border border-brand-border rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-brand-border bg-brand-dark flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-sm shadow">
              {step === 'shipping' ? '1' : step === 'payment' ? '2' : '✓'}
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-white uppercase tracking-wider">
                {step === 'shipping' && 'Step 1: Contact & Delivery Address'}
                {step === 'payment' && 'Step 2: Payment Mode'}
                {step === 'success' && 'Order Confirmed'}
              </h2>
              <p className="text-[11px] text-amber-400 font-semibold">
                Haryana Sports Wear • Halwara, Ludhiana (141106)
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP 1: SHIPPING FORM */}
        {step === 'shipping' && (
          <form onSubmit={handleNextToPayment} className="p-5 sm:p-8 space-y-6">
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
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9416939441"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-sm text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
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
                  required
                  maxLength={6}
                  value={formData.pincode}
                  onChange={(e) => handlePincodeChange(e.target.value)}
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

            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-500 text-slate-950 font-display text-base uppercase font-extrabold tracking-wider shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 hover:opacity-95 transition-all"
            >
              <span>Continue to Payment & Verification</span>
            </button>
          </form>
        )}

        {/* STEP 2: PAYMENT MODE */}
        {step === 'payment' && (
          <div className="p-5 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <button
                onClick={() => setStep('shipping')}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-bold"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Address
              </button>
              <span className="text-xs font-bold text-emerald-400">
                Amount to Pay: ₹{finalTotal.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('upi')}
                className={`p-3.5 rounded-2xl border text-center transition-all ${
                  paymentMethod === 'upi'
                    ? 'border-brand-gold bg-brand-card shadow-lg ring-1 ring-brand-gold'
                    : 'border-brand-border bg-brand-dark hover:border-slate-600'
                }`}
              >
                <QrCode className="w-6 h-6 mx-auto mb-1 text-amber-400" />
                <p className="text-xs font-bold text-white">UPI Payment / QR</p>
                <p className="text-[10px] text-slate-400">GPay, PhonePe, Paytm</p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-3.5 rounded-2xl border text-center transition-all ${
                  paymentMethod === 'card'
                    ? 'border-brand-gold bg-brand-card shadow-lg ring-1 ring-brand-gold'
                    : 'border-brand-border bg-brand-dark hover:border-slate-600'
                }`}
              >
                <CreditCard className="w-6 h-6 mx-auto mb-1 text-amber-400" />
                <p className="text-xs font-bold text-white">Debit / Credit Card</p>
                <p className="text-[10px] text-slate-400">All Indian Banks / RuPay</p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`p-3.5 rounded-2xl border text-center transition-all ${
                  paymentMethod === 'cod'
                    ? 'border-brand-gold bg-brand-card shadow-lg ring-1 ring-brand-gold'
                    : 'border-brand-border bg-brand-dark hover:border-slate-600'
                }`}
              >
                <Banknote className="w-6 h-6 mx-auto mb-1 text-amber-400" />
                <p className="text-xs font-bold text-white">Cash on Delivery</p>
                <p className="text-[10px] text-slate-400">Pay at Delivery / Pickup</p>
              </button>
            </div>

            {/* Payment Details Container */}
            <div className="p-5 bg-brand-dark rounded-2xl border border-brand-border">
              {paymentMethod === 'upi' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-center gap-6 justify-center text-center sm:text-left">
                    <div className="p-3 bg-white rounded-2xl shadow-xl flex-shrink-0">
                      <div className="w-32 h-32 bg-slate-950 p-2 rounded-xl flex flex-col items-center justify-center text-center">
                        <QrCode className="w-20 h-20 text-white" />
                        <span className="text-[8px] text-amber-300 font-mono mt-1">HARYANASPORTSWEAR@UPI</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="inline-block px-2 py-0.5 bg-amber-500/20 text-amber-300 rounded text-[10px] font-bold">
                        FAST & SECURE UPI PAYMENT
                      </div>
                      <h4 className="text-sm font-bold text-white uppercase font-display">
                        Scan with Any UPI App
                      </h4>
                      <p className="text-xs text-slate-400">
                        Scan using Google Pay, PhonePe, Paytm or enter your UPI ID:
                      </p>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@upi"
                        className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white focus:outline-none focus:border-brand-gold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Card Number</label>
                    <input
                      type="text"
                      defaultValue="6521 •••• •••• 9921"
                      className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Expiry (MM/YY)</label>
                      <input
                        type="text"
                        defaultValue="11/29"
                        className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 block mb-1">CVV</label>
                      <input
                        type="password"
                        defaultValue="412"
                        className="w-full px-3 py-2 bg-brand-surface border border-brand-border rounded-xl text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="text-center py-4 space-y-2">
                  <Banknote className="w-8 h-8 text-amber-400 mx-auto" />
                  <h4 className="text-sm font-bold text-white uppercase font-display">
                    Cash on Delivery
                  </h4>
                  <p className="text-xs text-slate-300 max-w-sm mx-auto">
                    Please keep cash ₹{finalTotal.toLocaleString('en-IN')} ready at the time of delivery to your address in {formData.city || 'Halwara'}.
                  </p>
                </div>
              )}
            </div>

            {/* Pay Button */}
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleConfirmOrder}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-display text-base uppercase font-bold tracking-wider shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isProcessing ? (
                <span>Processing Order Dispatch...</span>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>
                    {paymentMethod === 'cod' ? 'Confirm Cash on Delivery Order' : `Pay ₹${finalTotal.toLocaleString('en-IN')} & Print Tax Invoice`}
                  </span>
                </>
              )}
            </button>
          </div>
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
                      DEFENCE UNIFORMS & TACTICAL SPORTS WEAR (ARMY • AIR FORCE • NAVY)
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
                  <p className="text-slate-700">Payment: <strong className="uppercase">{orderReceipt.paymentMethod}</strong></p>
                  <p className="text-emerald-700 font-bold">Status: {orderReceipt.paymentStatus}</p>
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

    </div>
  );
}
