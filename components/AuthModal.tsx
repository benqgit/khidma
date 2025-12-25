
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
type AccountType = 'client' | 'provider';

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess, initialMode = 'login' }) => {
  const { t, language, isRTL } = useLanguage();
  const [view, setView] = useState<AuthView>(initialMode);
  const [authMethod, setAuthMethod] = useState<AuthMethod>('email');
  const [accountType, setAccountType] = useState<AccountType>('client');
  
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setView(initialMode === 'register' ? 'register' : 'login');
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
        // Simuler la vérification d'unicité (client vs prestataire)
        const mockEmailExistantAutreProfil = "pro@example.com";
        if (email === mockEmailExistantAutreProfil) {
          setErrors({ form: t('uniqueAccountError') });
          return;
        }
        // Proceed to verification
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
      <div className={`mb-6 ${isRTL ? 'text-right' : 'text-left'}`}>
        <h2 className="text-xl font-bold text-gray-900 mb-1 tracking-tight">{title}</h2>
        <p className="text-gray-500 text-sm font-medium">{subtitle}</p>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-blue-900/40 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

      <div className="relative bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-8">
          <div className="flex justify-between items-center mb-6">
            <div className="text-lg font-bold text-blue-900 flex items-center gap-2">
              <span className="text-xl">🇲🇦</span>
              {t('appName')}
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {renderTitleSection()}

          {errors.form && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 font-bold text-xs">
              <span>⚠️</span>
              {errors.form}
            </div>
          )}

          <div className="space-y-4">
            {/* Account Type Selection integrated at the top for Registration */}
            {view === 'register' && (
              <div className="p-1 bg-gray-100 rounded-2xl flex gap-1 mb-2">
                <button 
                  onClick={() => setAccountType('client')}
                  className={`flex-1 py-3 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 ${accountType === 'client' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <span className="text-base">👤</span>
                  {t('accountTypeClient')}
                </button>
                <button 
                  onClick={() => setAccountType('provider')}
                  className={`flex-1 py-3 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 ${accountType === 'provider' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <span className="text-base">🛠️</span>
                  {t('accountTypeProvider')}
                </button>
              </div>
            )}

            {(view === 'login' || view === 'register') && (
              <>
                <button 
                  onClick={() => onSuccess({ name: 'Google User', email: 'google@gmail.com', type: accountType, isNew: true })}
                  className="w-full flex items-center justify-center gap-3 bg-white border border-gray-100 p-3.5 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm active:scale-[0.98]"
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                  {t('googleContinue')}
                </button>
                <div className="flex items-center gap-4 py-1">
                  <div className="h-px bg-gray-100 flex-1"></div>
                  <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest px-2">ou</span>
                  <div className="h-px bg-gray-100 flex-1"></div>
                </div>
              </>
            )}

            {(view === 'login' || view === 'register' || view === 'forgot-password') && (
              <div className={`flex p-1 bg-gray-50 rounded-xl gap-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <button 
                  onClick={() => setAuthMethod('email')}
                  className={`flex-1 py-2.5 rounded-lg font-bold text-[11px] uppercase tracking-wider transition-all ${authMethod === 'email' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-500'}`}
                >
                  {t('authByEmail')}
                </button>
                <button 
                  onClick={() => setAuthMethod('phone')}
                  className={`flex-1 py-2.5 rounded-lg font-bold text-[11px] uppercase tracking-wider transition-all ${authMethod === 'phone' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-500'}`}
                >
                  {t('authByPhone')}
                </button>
              </div>
            )}

            <form onSubmit={handleAction} className="space-y-4">
              {(view === 'login' || view === 'register' || view === 'forgot-password') && (
                authMethod === 'email' ? (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2">{t('authByEmail')}</label>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={`w-full p-3.5 border rounded-xl outline-none font-medium text-sm transition-all ${errors.email ? 'border-red-400 bg-red-50' : 'bg-white border-gray-100 focus:border-blue-500'}`} placeholder="votre@email.com" />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2">{t('authByPhone')}</label>
                    <input type="text" inputMode="numeric" required value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))} className={`w-full p-3.5 border rounded-xl outline-none font-medium text-sm transition-all ${errors.phone ? 'border-red-400 bg-red-50' : 'bg-white border-gray-100 focus:border-blue-500'}`} placeholder="06 00 00 00 00" />
                  </div>
                )
              )}

              {(view === 'login' || view === 'register') && (
                <div className="space-y-1">
                  <div className="flex justify-between items-center px-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('passwordLabel')}</label>
                    {view === 'login' && <button type="button" onClick={() => setView('forgot-password')} className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:text-blue-800">{t('forgotPassword')}</button>}
                  </div>
                  <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={`w-full p-3.5 border rounded-xl outline-none font-medium text-sm transition-all ${errors.password ? 'border-red-400 bg-red-50' : 'bg-white border-gray-100 focus:border-blue-500'}`} placeholder="••••••••" />
                </div>
              )}

              {view === 'register' && (
                <div className="space-y-1 animate-in slide-in-from-top-1 duration-200">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2">{t('confirmPassword')}</label>
                  <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={`w-full p-3.5 border rounded-xl outline-none font-medium text-sm transition-all ${errors.confirmPassword ? 'border-red-400 bg-red-50' : 'bg-white border-gray-100 focus:border-blue-500'}`} placeholder="••••••••" />
                </div>
              )}

              {view === 'verify-otp' && (
                <div className="space-y-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">{t('enterOtpPlaceholder')}</label>
                    <input type="text" maxLength={6} required value={otp} onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))} className="w-full p-4 border rounded-xl outline-none font-bold text-center text-3xl tracking-widest text-blue-600 border-blue-100 focus:border-blue-500 transition-all" />
                  </div>
                  <button type="button" className="w-full text-xs font-bold text-blue-600 uppercase tracking-widest hover:text-blue-800">{t('resendCode')}</button>
                </div>
              )}

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-xl font-bold text-sm shadow-lg shadow-blue-100 transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  view === 'login' ? t('login') : 
                  view === 'register' ? t('next') : 
                  view === 'forgot-password' ? t('sendResetLink') : 
                  t('verifyButton')
                )}
              </button>
            </form>
          </div>

          <div className="mt-8 text-center">
            {view === 'forgot-password' ? (
              <button onClick={() => setView('login')} className="text-gray-500 font-bold hover:text-blue-600 transition-colors text-xs">{t('backToLogin')}</button>
            ) : (view === 'login' || view === 'register') ? (
              <button onClick={() => setView(view === 'login' ? 'register' : 'login')} className="text-gray-500 font-bold hover:text-blue-600 transition-colors text-xs">
                {view === 'login' ? (
                  <span>{t('noAccount')} <span className="text-blue-600 font-bold underline-offset-4 hover:underline">{t('register')}</span></span>
                ) : (
                  <span>{t('haveAccount')} <span className="text-blue-600 font-bold underline-offset-4 hover:underline">{t('login')}</span></span>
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
