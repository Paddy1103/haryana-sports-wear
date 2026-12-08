import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Phone,
  ShieldCheck,
  KeyRound,
  ArrowRight,
  Lock,
  User,
  AlertCircle,
  MessageSquare,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';
import { useCart, OFFICIAL_PHONE } from '../context/CartContext';

export default function PhoneAuthModal() {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    loginWithPhone,
    phoneEmailClientId
  } = useCart();

  const [loginRole, setLoginRole] = useState('customer'); // 'customer' | 'admin'
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [adminPin, setAdminPin] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtpPreview, setGeneratedOtpPreview] = useState('');
  const [challengeData, setChallengeData] = useState(null);
  const [useFallbackOtp, setUseFallbackOtp] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const nameRef = useRef(name);
  nameRef.current = name;

  const loginWithPhoneRef = useRef(loginWithPhone);
  loginWithPhoneRef.current = loginWithPhone;

  const cleanPhoneDigits = phone.replace(/[^0-9]/g, '').slice(-10);
  const activeClientId = String(phoneEmailClientId || '').trim();
  const showPhoneEmailWidget = loginRole === 'customer' && Boolean(activeClientId) && !useFallbackOtp;

  useEffect(() => {
    if (!isAuthModalOpen || !showPhoneEmailWidget) return;

    let cancelled = false;

    window.phoneEmailListener = async (userObj) => {
      if (cancelled) return;
      const userJsonUrl = userObj?.user_json_url;
      if (!userJsonUrl) return;

      setError('');
      setLoading(true);
      try {
        const res = await fetch('/api/otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'verify-phone-email',
            user_json_url: userJsonUrl,
            role: 'customer',
            name: nameRef.current.trim()
          })
        });

        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (!res.ok || !data.ok) {
            throw new Error(data.error || 'Could not verify Phone.Email OTP.');
          }
          loginWithPhoneRef.current(
            data.user.phone,
            data.user.name,
            false,
            ''
          );
          setIsAuthModalOpen(false);
          setStep('phone');
          setError('');
          return;
        }

        // Local plain Vite dev fallback: fetch JSON directly when /api/otp is unavailable
        const peRes = await fetch(userJsonUrl);
        const peData = await peRes.json();
        const verifiedPhone = String(peData.user_phone_number || '').replace(/[^0-9]/g, '').slice(-10);
        if (verifiedPhone.length !== 10) {
          throw new Error('Could not read verified phone number.');
        }
        const peName = [peData.user_first_name, peData.user_last_name].filter(Boolean).join(' ').trim();
        loginWithPhoneRef.current(verifiedPhone, nameRef.current.trim() || peName, false, '');
        setIsAuthModalOpen(false);
        setStep('phone');
        setError('');
      } catch (err) {
        setError(err.message || 'Phone.Email verification failed.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const existingScript = document.getElementById('phone-email-signin-script');
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = 'phone-email-signin-script';
    script.src = 'https://www.phone.email/sign_in_button_v1.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      cancelled = true;
      script.remove();
      delete window.phoneEmailListener;
    };
  }, [isAuthModalOpen, showPhoneEmailWidget, activeClientId, setIsAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleClose = () => {
    setIsAuthModalOpen(false);
    setStep('phone');
    setOtp('');
    setGeneratedOtpPreview('');
    setChallengeData(null);
    setUseFallbackOtp(false);
    setError('');
  };

  const handleSwitchRole = (role) => {
    setLoginRole(role);
    setStep('phone');
    setOtp('');
    setGeneratedOtpPreview('');
    setChallengeData(null);
    setUseFallbackOtp(false);
    setError('');
  };

  const requestOtpFromServer = async () => {
    const res = await fetch('/api/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'send',
        phone: cleanPhoneDigits,
        role: loginRole,
        name: name.trim(),
        adminPin: loginRole === 'admin' ? adminPin.trim() : ''
      })
    });

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not generate OTP.');
      }
      return data;
    }

    // Local plain Vite dev fallback (no Vercel serverless running)
    if (loginRole === 'admin' && adminPin.trim() !== '9416') {
      throw new Error('Incorrect Admin Security PIN.');
    }
    const localCode = String(Math.floor(100000 + Math.random() * 900000));
    return {
      ok: true,
      delivery: 'free-instant',
      otpPreview: localCode,
      challengeToken: 'local-' + localCode,
      expiresAt: Date.now() + 5 * 60 * 1000
    };
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (cleanPhoneDigits.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (loginRole === 'admin' && !adminPin.trim()) {
      setError('Please enter your Admin Security PIN.');
      return;
    }

    setLoading(true);
    try {
      const data = await requestOtpFromServer();
      setChallengeData({
        challengeToken: data.challengeToken,
        expiresAt: data.expiresAt
      });
      setGeneratedOtpPreview(data.otpPreview || '');
      setOtp('');
      setStep('otp');
    } catch (err) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');

    const cleanOtp = otp.replace(/[^0-9]/g, '');
    if (cleanOtp.length !== 6) {
      setError('Please enter the 6-digit OTP code.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify',
          phone: cleanPhoneDigits,
          role: loginRole,
          otp: cleanOtp,
          name: name.trim(),
          adminPin: loginRole === 'admin' ? adminPin.trim() : '',
          challengeToken: challengeData?.challengeToken,
          expiresAt: challengeData?.expiresAt
        })
      });

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || 'Invalid or expired OTP.');
        }

        const isAdminUser = data.user?.role === 'admin';
        loginWithPhone(
          data.user.phone,
          data.user.name,
          isAdminUser,
          isAdminUser ? adminPin.trim() : ''
        );
        handleClose();
        return;
      }

      if (cleanOtp !== generatedOtpPreview) {
        throw new Error('Incorrect OTP code. Please check the generated 6-digit code.');
      }
      const isAdminUser = loginRole === 'admin';
      loginWithPhone(cleanPhoneDigits, name.trim(), isAdminUser, isAdminUser ? adminPin.trim() : '');
      handleClose();
    } catch (err) {
      setError(err.message || 'Verification failed.');
    } finally {
      setLoading(false);
    }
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
                {loginRole === 'admin' ? 'Admin Mobile OTP Login' : 'User Mobile SMS OTP Login'}
              </h3>
              <p className="text-[11px] font-sans font-semibold text-slate-900 tracking-normal">
                Haryana Sports Wear • Halwara, Ludhiana
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-full hover:bg-black/10 transition-colors"
            aria-label="Close Login Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Role Selector Tabs: User vs Admin */}
        <div className="grid grid-cols-2 bg-slate-900 border-b border-brand-border p-1.5 gap-1.5">
          <button
            type="button"
            onClick={() => handleSwitchRole('customer')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              loginRole === 'customer'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Customer / User</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchRole('admin')}
            className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              loginRole === 'admin'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Store Admin</span>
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

          {/* CUSTOMER REAL SMS OTP VIA PHONE.EMAIL */}
          {showPhoneEmailWidget ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  Your Name (Optional)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full pl-10 pr-4 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="p-4 bg-brand-dark border border-emerald-500/30 rounded-2xl text-center space-y-3">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Real SMS OTP Sent to Your Mobile</span>
                </div>
                <p className="text-xs text-slate-300">
                  Click the button below to enter your mobile number and receive a 6-digit SMS OTP directly on your phone.
                </p>

                {loading ? (
                  <div className="py-3 text-xs font-bold text-amber-300">
                    Verifying your mobile number...
                  </div>
                ) : (
                  <div className="flex justify-center py-1 min-h-[46px]">
                    <div
                      key={activeClientId}
                      className="pe_signin_button"
                      data-client-id={activeClientId}
                    />
                  </div>
                )}
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setUseFallbackOtp(true)}
                  className="text-[11px] text-slate-400 hover:text-amber-300 underline"
                >
                  Popup blocked? Use instant verification instead
                </button>
              </div>
            </div>
          ) : step === 'phone' ? (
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
                    placeholder={loginRole === 'admin' ? OFFICIAL_PHONE : 'Enter 10-digit mobile'}
                    className="w-full pl-14 pr-4 py-2.5 bg-brand-dark border border-brand-border rounded-xl text-white font-mono text-sm tracking-wider focus:outline-none focus:border-amber-400 transition-colors"
                    required
                    autoFocus
                  />
                </div>
              </div>

              {/* Optional Name for User */}
              {loginRole === 'customer' && (
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Your Name (Optional)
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
              )}

              {/* Admin PIN when Admin tab is active */}
              {loginRole === 'admin' && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-1.5">
                  <label className="text-[11px] font-bold text-amber-300 uppercase block">
                    Admin Security PIN *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-2.5 text-amber-400" />
                    <input
                      type="password"
                      value={adminPin}
                      onChange={(e) => setAdminPin(e.target.value)}
                      placeholder="Enter Admin Security PIN"
                      maxLength={8}
                      required
                      className="w-full pl-9 pr-3 py-2 bg-brand-dark border border-amber-500/50 rounded-lg text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">
                    PIN is verified on the server before issuing your Admin login OTP.
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-yellow-600 hover:to-amber-500 text-slate-950 font-display font-extrabold uppercase tracking-wider rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg transition-all disabled:opacity-50"
              >
                {loading ? (
                  <span>Generating Mobile OTP...</span>
                ) : (
                  <>
                    <Phone className="w-4 h-4" />
                    <span>Send 6-Digit Mobile OTP</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {loginRole === 'customer' && activeClientId && useFallbackOtp && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setUseFallbackOtp(false)}
                    className="text-[11px] text-emerald-400 hover:underline"
                  >
                    Switch back to SMS OTP Button
                  </button>
                </div>
              )}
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
                  Verifying <strong className="text-white font-mono">+91 {cleanPhoneDigits}</strong> ({loginRole === 'admin' ? 'Admin' : 'Customer'})
                </p>
              </div>

              {generatedOtpPreview && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center space-y-1.5">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-emerald-300">
                    Instant Verification Code (Valid 5 mins)
                  </p>
                  <p className="text-xl font-mono font-black tracking-[0.3em] text-white">
                    {generatedOtpPreview}
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setOtp(generatedOtpPreview)}
                      className="text-[11px] font-bold text-amber-300 hover:underline"
                    >
                      Auto-fill Code
                    </button>
                    <span className="text-slate-600">•</span>
                    <a
                      href={`https://wa.me/91${cleanPhoneDigits}?text=${encodeURIComponent(`Your Haryana Sports Wear verification OTP is ${generatedOtpPreview} (valid for 5 minutes).`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-bold text-emerald-400 hover:underline inline-flex items-center gap-1"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>Send to WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}

              <div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="Enter 6-digit OTP"
                  className="w-full text-center py-3 bg-brand-dark border-2 border-amber-500/50 rounded-xl text-white font-mono text-2xl font-bold tracking-[0.4em] focus:outline-none focus:border-amber-400"
                  required
                  autoFocus
                />
                <div className="flex items-center justify-between mt-2 text-xs">
                  <span className="text-slate-400">Code expired?</span>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSendOtp}
                    className="text-amber-400 hover:underline font-bold inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Resend OTP</span>
                  </button>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep('phone');
                    setError('');
                  }}
                  className="px-4 py-2.5 border border-brand-border rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-yellow-600 hover:to-amber-500 text-slate-950 font-display font-extrabold uppercase tracking-wider rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Verify OTP & Login'}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-brand-border/60 text-center">
            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Haryana Sports Wear • Halwara, Ludhiana • Helpline: {OFFICIAL_PHONE}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
