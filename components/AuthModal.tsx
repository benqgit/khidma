
import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
  initialMode?: 'login' | 'register';
  initialAccountType?: 'client' | 'provider';
}

type AuthView = 'login' | 'register' | 'forgot-password' | 'verify-email' | 'verify-otp';
type AuthMethod = 'email' | 'phone';
type AccountType = 'client' | 'provider';

const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, 
  onClose, 
  onSuccess, 
  initialMode = 'login',
  initialAccountType = 'client'
}) => {
  const { t, language, isRTL } = useLanguage();
  const [view, setView] = useState<AuthView>(initialMode);
  const [authMethod, setAuthMethod] = useState<AuthMethod>('email');
  const [accountType, setAccountType] = useState<AccountType>(initialAccountType);
  
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setView(initialMode === 'register' ? 'register' : 'login');
      setAccountType(initialAccountType);
      setErrors({});
      setEmail('');
      setPhone('');
      setPassword('');
      setConfirmPassword('');
      setOtp('');
    }
  }, [isOpen, initialMode, initialAccountType]);

  useEffect(() => {
    let timer: any;
    if (resendTimer > 0) {
      timer = setInterval(() => setResendTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [resendTimer]);

  if (!isOpen) return null;

  const getPasswordStrength = (pass: string) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (view === 'login' || view === 'register' || view === 'forgot-password') {
      if (authMethod === 'email') {
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          newErrors.email = t('invalidEmail');
        }
      } else {
        if (!phone || !/^0[567][0-9]{8}$/.test(phone)) {
          newErrors.phone = t('invalidPhone');
        }
      }
    }

    if (view === 'login' || view === 'register') {
      if (!password || password.length < 8) {
        newErrors.password = language === 'fr' ? 'Minimum 8 caractères' : '8 أحرف على الأقل';
      }
    }

    if (view === 'register' && password !== confirmPassword) {
      newErrors.confirmPassword = t('passwordsDontMatch');
    }

    if (view === 'verify-otp' && otp.length !== 6) {
      newErrors.otp = language === 'fr' ? 'Code invalide' : 'رمز غير صالح';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    // Simulation d'envoi et d'appel API
    setTimeout(() => {
      setIsLoading(false);
      
      if (view === 'register') {
        const mockEmailExistantAutreProfil = "pro@example.com";
        if (email === mockEmailExistantAutreProfil) {
          setErrors({ form: t('uniqueAccountError') });
          return;
        }
        // Simulation de l'envoi du lien/code
        setResendTimer(60);
        setView(authMethod === 'email' ? 'verify-email' : 'verify-otp');
      } else if (view === 'login' || view === 'verify-otp' || view === 'verify-email') {
        onSuccess({ 
          id: Math.random().toString(36).substr(2, 9),
          name: authMethod === 'email' ? email.split('@')[0] : 'Utilisateur', 
          identifier: authMethod === 'email' ? email : phone,
          method: authMethod,
          type: accountType,
          isNew: view !== 'login'
        });
      } else if (view === 'forgot-password') {
        setView('login');
        alert(language === 'fr' ? 'Lien envoyé !' : 'تم إرسال الرابط !');
      }
    }, 1200);
  };

  const passwordStrength = getPasswordStrength(password);
  const strengthColors = ['bg-gray-100', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'];

  // Utility classes adapted for RTL to avoid breaking Arabic text connection and handle alignment
  const labelBase = `block text-[11px] font-black text-slate-400 px-4 ${isRTL ? 'text-right' : 'text-left uppercase tracking-widest'}`;
  const inputBase = `w-full p-4 border-2 rounded-2xl outline-none font-bold text-sm transition-all ${isRTL ? 'text-right' : 'text-left'}`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity" onClick={onClose}></div>

      <div className="relative bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl animate-in zoom-in-95 duration-200 border border-white/20 flex flex-col max-h-[95vh] sm:max-h-[90vh]">
        <div className="overflow-y-auto p-8 md:p-10 scrollbar-hide flex-1">
          {/* Header with Centered Logo */}
          <div className="relative flex items-center justify-center mb-8 h-10">
            <div className={`text-xl font-black text-slate-900 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <span className="text-2xl">🇲🇦</span>
              {t('appName')}
            </div>
            <button 
              onClick={onClose} 
              className={`absolute ${isRTL ? 'left-0' : 'right-0'} p-2.5 hover:bg-slate-50 rounded-full text-slate-300 transition-colors`}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className={`mb-8 ${isRTL ? 'text-right' : 'text-left'}`}>
            <h2 className="text-2xl font-black text-slate-900 mb-1 tracking-tight">
              {view === 'forgot-password' ? t('resetPasswordTitle') : 
               (view === 'verify-email' || view === 'verify-otp') ? t('verifyAccountTitle') : 
               t('authWelcome')}
            </h2>
            <p className="text-slate-400 text-sm font-bold">
              {view === 'forgot-password' ? t('resetPasswordSubtitle') : 
               (view === 'verify-email' || view === 'verify-otp') ? (authMethod === 'email' ? `${t('verifyEmailSent')} ${email}` : `${t('verifyPhoneSent')} ${phone}`) : 
               t('authSubtitle')}
            </p>
          </div>

          {errors.form && (
            <div className={`mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 font-bold text-xs animate-in slide-in-from-top-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <span className="text-lg">⚠️</span>
              {errors.form}
            </div>
          )}

          <div className="space-y-6">
            {view === 'register' && (
              <div className="p-1 bg-slate-50 rounded-2xl flex gap-1 mb-2">
                <button 
                  onClick={() => setAccountType('client')}
                  className={`flex-1 py-3.5 rounded-xl font-black text-[11px] transition-all flex items-center justify-center gap-2 ${isRTL ? '' : 'uppercase tracking-wider'} ${accountType === 'client' ? 'bg-white text-slate-900 shadow-sm border border-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  👤 {t('accountTypeClient')}
                </button>
                <button 
                  onClick={() => setAccountType('provider')}
                  className={`flex-1 py-3.5 rounded-xl font-black text-[11px] transition-all flex items-center justify-center gap-2 ${isRTL ? '' : 'uppercase tracking-wider'} ${accountType === 'provider' ? 'bg-white text-slate-900 shadow-sm border border-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  🛠️ {t('accountTypeProvider')}
                </button>
              </div>
            )}

            {(view === 'login' || view === 'register') && (
              <>
                <button 
                  onClick={() => onSuccess({ name: 'Google User', email: 'google@gmail.com', type: accountType, isNew: true })}
                  className={`w-full flex items-center justify-center gap-3 bg-white border-2 border-slate-50 p-4 rounded-2xl font-black text-slate-700 hover:bg-slate-50 hover:border-slate-100 transition-all shadow-sm active:scale-[0.98] ${isRTL ? 'flex-row-reverse' : ''}`}
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                  {t('googleContinue')}
                </button>
                <div className="flex items-center gap-4 py-2">
                  <div className="h-px bg-slate-100 flex-1"></div>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest px-2">ou</span>
                  <div className="h-px bg-slate-100 flex-1"></div>
                </div>
              </>
            )}

            {(view === 'login' || view === 'register' || view === 'forgot-password') && (
              <div className="flex p-1 bg-slate-50 rounded-xl gap-1">
                <button 
                  onClick={() => setAuthMethod('email')}
                  className={`flex-1 py-2.5 rounded-lg font-black text-[10px] transition-all ${isRTL ? '' : 'uppercase tracking-widest'} ${authMethod === 'email' ? 'bg-white text-slate-900 shadow-sm border border-slate-100' : 'text-slate-400'}`}
                >
                  {t('authByEmail')}
                </button>
                <button 
                  onClick={() => setAuthMethod('phone')}
                  className={`flex-1 py-2.5 rounded-lg font-black text-[10px] transition-all ${isRTL ? '' : 'uppercase tracking-widest'} ${authMethod === 'phone' ? 'bg-white text-slate-900 shadow-sm border border-slate-100' : 'text-slate-400'}`}
                >
                  {t('authByPhone')}
                </button>
              </div>
            )}

            <form onSubmit={handleAction} className="space-y-5 pb-6">
              {(view === 'login' || view === 'register' || view === 'forgot-password') && (
                <div className="space-y-2">
                  <label className={labelBase}>
                    {authMethod === 'email' ? t('authByEmail') : t('authByPhone')} *
                  </label>
                  <input 
                    type={authMethod === 'email' ? 'email' : 'text'} 
                    required 
                    value={authMethod === 'email' ? email : phone} 
                    onChange={(e) => authMethod === 'email' ? setEmail(e.target.value) : setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))} 
                    className={`${inputBase} ${errors.email || errors.phone ? 'border-red-400 bg-red-50' : 'bg-slate-50/50 border-slate-100 focus:border-slate-900 focus:bg-white'}`} 
                    placeholder={authMethod === 'email' ? "votre@email.com" : "06 00 00 00 00"} 
                  />
                </div>
              )}

              {(view === 'login' || view === 'register') && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center px-4">
                    <label className={`text-[11px] font-black text-slate-400 ${isRTL ? 'text-right' : 'text-left uppercase tracking-widest'}`}>{t('passwordLabel')} *</label>
                    {view === 'login' && (
                      <button 
                        type="button" 
                        onClick={() => setView('forgot-password')} 
                        className={`text-[10px] font-black text-slate-400 transition-colors hover:text-slate-900 ${isRTL ? '' : 'uppercase tracking-widest'}`}
                      >
                        {t('forgotPassword')}
                      </button>
                    )}
                  </div>
                  <input 
                    type="password" 
                    required 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    className={`${inputBase} ${errors.password ? 'border-red-400 bg-red-50' : 'bg-slate-50/50 border-slate-100 focus:border-slate-900 focus:bg-white'}`} 
                    placeholder="••••••••" 
                  />
                  
                  {/* Strength Indicator for Register */}
                  {view === 'register' && password.length > 0 && (
                    <div className="px-4 space-y-1.5 animate-in fade-in slide-in-from-top-1">
                       <div className="flex gap-1">
                          {[1, 2, 3, 4].map(idx => (
                            <div key={idx} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${idx <= passwordStrength ? strengthColors[passwordStrength] : 'bg-slate-100'}`}></div>
                          ))}
                       </div>
                       <div className={`text-[9px] font-black text-slate-400 ${isRTL ? 'text-right' : 'text-left uppercase tracking-widest'}`}>
                         {t('passwordStrength')} : <span className={passwordStrength > 0 ? strengthColors[passwordStrength].replace('bg-', 'text-') : ''}>
                            {passwordStrength === 0 ? t('strength0') : 
                             passwordStrength === 1 ? t('strength1') : 
                             passwordStrength === 2 ? t('strength2') : 
                             passwordStrength === 3 ? t('strength3') : t('strength4')}
                         </span>
                       </div>
                    </div>
                  )}
                </div>
              )}

              {view === 'register' && (
                <div className="space-y-2 animate-in slide-in-from-top-1 duration-200">
                  <label className={labelBase}>{t('confirmPassword')} *</label>
                  <input 
                    type="password" 
                    required 
                    value={confirmPassword} 
                    onChange={(e) => setConfirmPassword(e.target.value)} 
                    className={`${inputBase} ${errors.confirmPassword ? 'border-red-400 bg-red-50' : 'bg-slate-50/50 border-slate-100 focus:border-slate-900 focus:bg-white'}`} 
                    placeholder="••••••••" 
                  />
                </div>
              )}

              {view === 'verify-otp' && (
                <div className="space-y-6">
                  <div className="flex flex-col gap-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">{t('enterOtpPlaceholder')} *</label>
                    <input type="text" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))} className="w-full p-6 border-2 rounded-3xl outline-none font-black text-center text-4xl tracking-widest text-slate-900 border-slate-100 bg-slate-50 focus:border-slate-900 focus:bg-white transition-all shadow-inner" />
                  </div>
                  <div className="text-center">
                    {resendTimer > 0 ? (
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('resendTimer')} {resendTimer}s</span>
                    ) : (
                      <button type="button" onClick={() => setResendTimer(60)} className="text-[10px] font-black text-slate-900 uppercase tracking-widest hover:underline">{t('resendCode')}</button>
                    )}
                  </div>
                </div>
              )}

              {view === 'verify-email' && (
                <div className="text-center py-6 animate-pulse">
                   <div className="text-5xl mb-4">📧</div>
                   <div className="text-center">
                    {resendTimer > 0 ? (
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('resendTimer')} {resendTimer}s</span>
                    ) : (
                      <button type="button" onClick={() => setResendTimer(60)} className="text-[10px] font-black text-slate-900 uppercase tracking-widest hover:underline">{t('resendCode')}</button>
                    )}
                  </div>
                </div>
              )}

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-slate-900 hover:bg-black text-white p-5 rounded-2xl font-black text-sm shadow-xl shadow-slate-200 transition-all active:scale-[0.98] flex items-center justify-center gap-3 mt-4"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                ) : (
                  view === 'login' ? t('login') : 
                  view === 'register' ? t('next') : 
                  view === 'forgot-password' ? t('sendResetLink') : 
                  t('verifyButton')
                )}
              </button>
            </form>
          </div>

          <div className="mt-2 text-center pb-6">
            {view === 'forgot-password' ? (
              <button onClick={() => setView('login')} className={`text-slate-400 font-black hover:text-slate-900 transition-colors text-[10px] ${isRTL ? '' : 'uppercase tracking-widest'}`}>{t('backToLogin')}</button>
            ) : (view === 'login' || view === 'register') ? (
              <button onClick={() => setView(view === 'login' ? 'register' : 'login')} className="text-slate-400 font-bold hover:text-slate-900 transition-colors text-xs">
                {view === 'login' ? (
                  <span>{t('noAccount')} <span className="text-slate-900 font-black underline underline-offset-4">{t('register')}</span></span>
                ) : (
                  <span>{t('haveAccount')} <span className="text-slate-900 font-black underline underline-offset-4">{t('login')}</span></span>
                )}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
