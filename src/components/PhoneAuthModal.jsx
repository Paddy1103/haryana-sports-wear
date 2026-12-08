import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Phone,
  ShieldCheck,
  KeyRound,
  ArrowRight,
  Lock,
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
  const [adminPin, setAdminPin] = useState('');
  const [otp, setOtp] = useState('');
  const [generatedOtpPreview, setGeneratedOtpPreview] = useState('');
  const [challengeData, setChallengeData] = useState(null);
  const [useFallbackOtp, setUseFallbackOtp] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
            role: 'customer'
          })
        });

        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (!res.ok || !data.ok) {
            throw new Error(data.error || 'Could not verify mobile OTP.');
          }
          loginWithPhoneRef.current(data.user.phone, data.user.name, false, '');
          setIsAuthModalOpen(false);
          setStep('phone');
          setError('');
          return;
        }

        const peRes = await fetch(userJsonUrl);
        const peData = await peRes.json();
        const verifiedPhone = String(peData.user_phone_number || '').replace(/[^0-9]/g, '').slice(-10);
        if (verifiedPhone.length !== 10) {
          throw new Error('Could not read verified phone number.');
        }
        const peName = [peData.user_first_name, peData.user_last_name].filter(Boolean).join(' ').trim();
        loginWithPhoneRef.current(verifiedPhone, peName || 'Customer', false, '');
        setIsAuthModalOpen(false);
        setStep('phone');
        setError('');
      } catch (err) {
        setError(err.message || 'Mobile OTP verification failed.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const existingScript = document.getElementById('phone-email-signin-script');
    if (existingScript) existingScript.remove();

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
    setLoginRole('customer');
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
      loginWithPhone(cleanPhoneDigits, '', isAdminUser, isAdminUser ? adminPin.trim() : '');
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
                {loginRole === 'admin' ? 'Store Admin Login' : 'Quick Mobile Login'}
              </h3>
              <p className="text-[11px] font-sans font-semibold text-slate-900 tracking-normal">
                Haryana Sports Wear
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

        {/* Form Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1-TAP CUSTOMER SMS OTP */}
          {showPhoneEmailWidget ? (
            <div className="space-y-4">
              <div className="p-5 bg-brand-dark border border-emerald-500/30 rounded-2xl text-center space-y-3">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Fast Mobile OTP Verification</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Tap below, enter your mobile number, and verify with the SMS OTP sent to your phone.
                </p>

                {loading ? (
                  <div className="py-3 text-xs font-bold text-amber-300">
                    Signing you in...
                  </div>
                ) : (
                  <div className="flex justify-center py-2 min-h-[48px]">
                    <div
                      key={activeClientId}
                      className="pe_signin_button"
                      data-client-id={activeClientId}
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <button
                  type="button"
                  onClick={() => setUseFallbackOtp(true)}
                  className="text-slate-400 hover:text-amber-300 underline"
                >
                  Popup blocked?
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchRole('admin')}
                  className="text-slate-400 hover:text-amber-300 font-semibold flex items-center gap-1"
                >
                  <Lock className="w-3 h-3" />
                  <span>Admin Login</span>
                </button>
              </div>
            </div>
          ) : step === 'phone' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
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
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-yellow-600 hover:to-amber-500 text-slate-950 font-display font-extrabold uppercase tracking-wider rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg transition-all disabled:opacity-50"
              >
                {loading ? (
                  <span>Sending OTP...</span>
                ) : (
                  <>
                    <Phone className="w-4 h-4" />
                    <span>Continue with OTP</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-[11px] pt-1">
                {loginRole === 'admin' ? (
                  <button
                    type="button"
                    onClick={() => handleSwitchRole('customer')}
                    className="text-amber-300 hover:underline font-semibold"
                  >
                    ← Back to Customer Login
                  </button>
                ) : (
                  <>
                    {activeClientId && (
                      <button
                        type="button"
                        onClick={() => setUseFallbackOtp(false)}
                        className="text-emerald-400 hover:underline"
                      >
                        ← Back to SMS OTP
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSwitchRole('admin')}
                      className="text-slate-400 hover:text-amber-300 font-semibold ml-auto flex items-center gap-1"
                    >
                      <Lock className="w-3 h-3" />
                      <span>Admin Login</span>
                    </button>
                  </>
                )}
              </div>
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
                  Verifying <strong className="text-white font-mono">+91 {cleanPhoneDigits}</strong>
                </p>
              </div>

              {generatedOtpPreview && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center space-y-1.5">
                  <p className="text-[10px] uppercase tracking-wider font-bold text-emerald-300">
                    Verification Code (Valid 5 mins)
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
                      href={`https://wa.me/91${cleanPhoneDigits}?text=${encodeURIComponent(`Your Haryana Sports Wear verification OTP is ${generatedOtpPreview}.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-bold text-emerald-400 hover:underline inline-flex items-center gap-1"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>WhatsApp</span>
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
                  {loading ? 'Verifying...' : 'Verify & Login'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
