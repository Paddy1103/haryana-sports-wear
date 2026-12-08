import React, { useState } from 'react';
import { 
  X, 
  Phone, 
  ShieldCheck, 
  KeyRound, 
  ArrowRight, 
  CheckCircle2, 
  Lock, 
  User, 
  Sparkles,
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { useCart, OFFICIAL_PHONE } from '../context/CartContext';

export default function PhoneAuthModal() {
  const { 
    isAuthModalOpen, 
    setIsAuthModalOpen, 
    loginWithPhone, 
    user 
  } = useCart();

  const [step, setStep] = useState('phone'); // 'phone', 'otp'
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleClose = () => {
    setIsAuthModalOpen(false);
    setStep('phone');
    setError('');
  };

  const cleanPhoneDigits = phone.replace(/[^0-9]/g, '');

  const verifyAdminPin = async (pinToCheck) => {
    const trimmed = String(pinToCheck || '').trim();
    if (!trimmed) {
      return { ok: false, error: 'Please enter the Admin Security PIN.' };
    }
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhoneDigits, pin: trimmed })
      });
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        return { ok: Boolean(res.ok && data.ok), error: data.error || 'Incorrect Admin Security PIN.' };
      }
    } catch {
      // Fallback to local demo PIN check when running plain Vite dev server
    }
    return trimmed === '9416'
      ? { ok: true }
      : { ok: false, error: 'Incorrect Admin Security PIN. (Default demo PIN is 9416)' };
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (cleanPhoneDigits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    const wantsAdmin = isAdminMode || cleanPhoneDigits === OFFICIAL_PHONE;
    if (wantsAdmin) {
      setLoading(true);
      const pinCheck = await verifyAdminPin(adminPin);
      if (!pinCheck.ok) {
        setError(pinCheck.error);
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep('otp');
      setOtp('123456');
    }, 350);
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (otp.trim() !== '123456' && otp.trim().length !== 6) {
      setError('Invalid OTP code. Please enter 123456 for testing.');
      return;
    }

    const isOfficialAdmin = (cleanPhoneDigits === OFFICIAL_PHONE || isAdminMode) && Boolean(adminPin.trim());
    setLoading(true);

    if (isOfficialAdmin) {
      const pinCheck = await verifyAdminPin(adminPin);
      if (!pinCheck.ok) {
        setLoading(false);
        setStep('phone');
        setError(pinCheck.error);
        return;
      }
    }

    setTimeout(() => {
      setLoading(false);
      loginWithPhone(cleanPhoneDigits, name, isOfficialAdmin, isOfficialAdmin ? adminPin.trim() : '');
      handleClose();
    }, 350);
  };

  const handleQuickAdminLogin = () => {
    setPhone(OFFICIAL_PHONE);
    setName('Station Commander / Admin');
    setIsAdminMode(true);
    setAdminPin('9416');
    setStep('otp');
    setOtp('123456');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div 
        className="relative bg-brand-surface border border-brand-border rounded-3xl max-w-md w-full overflow-hidden shadow-2xl animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-700 px-6 py-4 flex items-center justify-between text-slate-950 font-display">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-slate-950" />
            <div>
              <h3 className="font-extrabold text-base tracking-wide uppercase">
                {isAdminMode ? 'Admin Portal Login' : 'Customer & Buyer Login'}
              </h3>
              <p className="text-[11px] font-sans font-semibold text-slate-900 tracking-normal">
                Haryana Sports Wear • Halwara, Ludhiana
              </p>
            </div>
          </div>
          <button 
            onClick={handleClose}
            className="p-1.5 rounded-full hover:bg-black/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Demo Fast-Track Banner */}
        <div className="bg-slate-900/90 border-b border-brand-border px-6 py-2.5 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-amber-400 font-medium">
            <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span className="text-[11px]">Testing Mode: Use test OTP <strong>123456</strong></span>
          </div>
          <button
            type="button"
            onClick={handleQuickAdminLogin}
            className="text-[11px] bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 px-2 py-0.5 rounded border border-amber-500/40 font-bold transition-colors whitespace-nowrap"
          >
            1-Click Admin Fill
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              {/* Phone Input */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Mobile Number (10 Digits) *
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-slate-400 text-xs font-bold border-r border-slate-700 pr-2">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="9416939441"
                    className="w-full pl-14 pr-4 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-white font-mono text-sm tracking-wider focus:outline-none focus:border-amber-400 transition-colors"
                    required
                    autoFocus
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Store Contact: <span className="text-amber-400 font-mono font-bold">9416939441</span>
                </p>
              </div>

              {/* Name Input */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Full Name (Optional)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full pl-10 pr-4 py-2 bg-brand-dark border border-brand-border rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Admin Mode Toggle */}
              <div className="pt-2 border-t border-brand-border/60">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isAdminMode || cleanPhoneDigits === OFFICIAL_PHONE}
                    onChange={(e) => setIsAdminMode(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-700 text-amber-500 focus:ring-amber-400 bg-slate-900"
                  />
                  <span className="text-xs text-slate-300 font-medium">
                    Log in as Administrator
                  </span>
                </label>

                {(isAdminMode || cleanPhoneDigits === OFFICIAL_PHONE) && (
                  <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-amber-300 uppercase">
                        Admin Security PIN *
                      </label>
                      <span className="text-[10px] text-slate-400">Default PIN: 9416</span>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute left-3 top-2.5 text-amber-400" />
                      <input
                        type="password"
                        value={adminPin}
                        onChange={(e) => setAdminPin(e.target.value)}
                        placeholder="Enter 9416"
                        maxLength={6}
                        className="w-full pl-9 pr-3 py-1.5 bg-brand-dark border border-amber-500/50 rounded-lg text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-yellow-600 hover:to-amber-500 text-slate-950 font-display font-extrabold uppercase tracking-wider rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-98 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <span>Sending Verification Code...</span>
                ) : (
                  <>
                    <span>Proceed to Verification</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center space-y-1 pb-1">
                <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h4 className="font-display font-bold text-white uppercase text-sm">
                  Verify Mobile OTP
                </h4>
                <p className="text-xs text-slate-400">
                  Enter the 6-digit passcode sent to <strong className="text-white font-mono">+91 {cleanPhoneDigits}</strong>
                </p>
              </div>

              <div>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="123456"
                  className="w-full text-center py-3 bg-brand-dark border-2 border-amber-500/50 rounded-xl text-white font-mono text-2xl font-bold tracking-[0.4em] focus:outline-none focus:border-amber-400"
                  required
                  autoFocus
                />
                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className="text-slate-400">Didn't receive?</span>
                  <button
                    type="button"
                    onClick={() => setOtp('123456')}
                    className="text-amber-400 hover:underline font-bold"
                  >
                    Auto-fill 123456
                  </button>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="px-4 py-2.5 border border-brand-border rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-yellow-600 hover:to-amber-500 text-slate-950 font-display font-extrabold uppercase tracking-wider rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify & Continue'}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-brand-border/60 text-center">
            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Direct Store Dispatch • Halwara, Ludhiana • Helpline: 9416939441</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
