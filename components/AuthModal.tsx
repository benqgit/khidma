
import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
  initialMode?: 'login' | 'register';
}

type AuthView = 'login' | 'register' | 'forgot-password' | 'verify-email' | 'verify-otp';
type AuthMethod = 'email' | 'phone';

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess, initialMode = 'login' }) => {
  const { t, language, isRTL } = useLanguage();
  const [view, setView] = useState<AuthView>(initialMode);
  const [authMethod, setAuthMethod] = useState<AuthMethod>('email');
  
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setView(initialMode);
      setErrors({});
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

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
    // Simulation d'appel API
    setTimeout(() => {
      setIsLoading(false);
      
      if (view === 'register') {
        setView(authMethod === 'email' ? 'verify-email' : 'verify-otp');
      } else if (view === 'login' || view === 'verify-otp' || view === 'verify-email') {
        onSuccess({ 
          name: 'Utilisateur', 
          identifier: authMethod === 'email' ? email : phone,
          method: authMethod 
        });
      } else if (view === 'forgot-password') {
        setView('login');
        alert(language === 'fr' ? 'Lien envoyé !' : 'تم إرسال الرابط !');
      }
    }, 1500);
  };

  const handlePhoneInput = (val: string) => {
    const cleaned = val.replace(/[^0-9]/g, '').slice(0, 10);
    setPhone(cleaned);
  };

  const renderTitleSection = () => {
    let title = t('authWelcome');
    let subtitle = t('authSubtitle');

    if (view === 'forgot-password') {
      title = t('resetPasswordTitle');
      subtitle = t('resetPasswordSubtitle');
    } else if (view === 'verify-email' || view === 'verify-otp') {
      title = t('verifyAccountTitle');
      subtitle = authMethod === 'email' ? `${t('verifyEmailSent')} ${email}` : `${t('verifyPhoneSent')} ${phone}`;
    }

    return (
      <div className={`mb-8 ${isRTL ? 'text-right' : 'text-left'}`}>
        <h2 className="text-2xl font-black text-gray-900 mb-2">{title}</h2>
        <p className="text-gray-500 font-medium">{subtitle}</p>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-blue-900/40 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

      <div className="relative bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8 md:p-10">
          <div className="flex justify-between items-center mb-8">
            <div className="text-2xl font-black text-blue-900 flex items-center gap-2">
              <span className="text-2xl">🇲🇦</span>
              {t('appName')}
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {renderTitleSection()}

          <div className="space-y-6">
            {(view === 'login' || view === 'register') && (
              <>
                <button 
                  onClick={() => onSuccess({ name: 'Google User', email: 'google@gmail.com' })}
                  className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-100 p-4 rounded-2xl font-black text-gray-700 hover:bg-gray-50 hover:border-blue-200 transition-all shadow-sm active:scale-[0.98]"
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                  {t('googleContinue')}
                </button>
                <div className="flex items-center gap-4 py-2">
                  <div className="h-px bg-gray-100 flex-1"></div>
                  <span className="text-xs font-black text-gray-400 uppercase tracking-widest">ou</span>
                  <div className="h-px bg-gray-100 flex-1"></div>
                </div>
              </>
            )}

            {/* Radio Selection for Method */}
            {(view === 'login' || view === 'register' || view === 'forgot-password') && (
              <div className={`flex p-1 bg-gray-100 rounded-2xl gap-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <button 
                  onClick={() => setAuthMethod('email')}
                  className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${authMethod === 'email' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  {t('authByEmail')}
                </button>
                <button 
                  onClick={() => setAuthMethod('phone')}
                  className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${authMethod === 'phone' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  {t('authByPhone')}
                </button>
              </div>
            )}

            <form onSubmit={handleAction} className="space-y-4">
              {(view === 'login' || view === 'register' || view === 'forgot-password') && (
                authMethod === 'email' ? (
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('email')}</label>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={`w-full p-4 border-2 rounded-2xl outline-none font-bold text-gray-900 transition-all ${errors.email ? 'border-red-500 bg-red-50' : 'bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white'}`} placeholder="contact@example.com" />
                    {errors.email && <p className="text-red-500 text-[10px] font-black px-2">{errors.email}</p>}
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('phone')}</label>
                    <input type="text" inputMode="numeric" required value={phone} onChange={(e) => handlePhoneInput(e.target.value)} className={`w-full p-4 border-2 rounded-2xl outline-none font-bold text-gray-900 transition-all ${errors.phone ? 'border-red-500 bg-red-50' : 'bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white'}`} placeholder="06 00 00 00 00" />
                    {errors.phone && <p className="text-red-500 text-[10px] font-black px-2">{errors.phone}</p>}
                  </div>
                )
              )}

              {(view === 'login' || view === 'register') && (
                <div className="space-y-1">
                  <div className="flex justify-between items-center px-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('passwordLabel')}</label>
                    {view === 'login' && <button type="button" onClick={() => setView('forgot-password')} className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:text-blue-800">{t('forgotPassword')}</button>}
                  </div>
                  <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`w-full p-4 border-2 rounded-2xl outline-none font-bold text-gray-900 transition-all ${errors.password ? 'border-red-500 bg-red-50' : 'bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white'}`} placeholder="••••••••" />
                  {errors.password && <p className="text-red-500 text-[10px] font-black px-2">{errors.password}</p>}
                </div>
              )}

              {view === 'register' && (
                <div className="space-y-1 animate-in slide-in-from-top-2 duration-300">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('confirmPassword')}</label>
                  <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={`w-full p-4 border-2 rounded-2xl outline-none font-bold text-gray-900 transition-all ${errors.confirmPassword ? 'border-red-500 bg-red-50' : 'bg-gray-50 border-transparent focus:border-blue-500 focus:bg-white'}`} placeholder="••••••••" />
                  {errors.confirmPassword && <p className="text-red-500 text-[10px] font-black px-2">{errors.confirmPassword}</p>}
                </div>
              )}

              {view === 'verify-otp' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('enterOtpPlaceholder')}</label>
                  <input type="text" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))} className="w-full p-5 border-2 border-blue-100 rounded-2xl outline-none font-black text-center text-3xl tracking-[1rem] text-blue-600 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all" />
                  <button type="button" className="w-full text-xs font-black text-blue-600 uppercase mt-4">{t('resendCode')}</button>
                </div>
              )}

              {view === 'verify-email' && (
                <div className="py-8 text-center animate-pulse">
                  <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-10 h-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  </div>
                  <button type="button" onClick={handleAction} className="text-blue-600 font-black hover:underline">{language === 'fr' ? "J'ai cliqué sur le lien" : "لقد ضغطت على الرابط"}</button>
                </div>
              )}

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white p-5 rounded-2xl font-black text-lg shadow-xl shadow-blue-200 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  view === 'login' ? t('login') : 
                  view === 'register' ? t('createAccount') : 
                  view === 'forgot-password' ? t('sendResetLink') : 
                  t('verifyButton')
                )}
              </button>
            </form>
          </div>

          <div className="mt-8 text-center">
            {view === 'forgot-password' ? (
              <button onClick={() => setView('login')} className="text-gray-500 font-bold hover:text-blue-600 transition-colors">{t('backToLogin')}</button>
            ) : (view === 'login' || view === 'register') ? (
              <button onClick={() => setView(view === 'login' ? 'register' : 'login')} className="text-gray-500 font-bold hover:text-blue-600 transition-colors">
                {view === 'login' ? (
                  <span>{t('noAccount')} <span className="text-blue-600 font-black">{t('register')}</span></span>
                ) : (
                  <span>{t('haveAccount')} <span className="text-blue-600 font-black">{t('login')}</span></span>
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
