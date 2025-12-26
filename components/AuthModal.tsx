
import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
  initialMode?: 'login' | 'register';
  initialAccountType?: 'client' | 'provider';
  isTypeLocked?: boolean; // New prop to lock the selection
}

type AuthView = 'login' | 'register' | 'forgot-password' | 'verify-email' | 'verify-otp';
type AuthMethod = 'email' | 'phone';
type AccountType = 'client' | 'provider';

const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, 
  onClose, 
  onSuccess, 
  initialMode = 'login',
  initialAccountType = 'client',
  isTypeLocked = false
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
      setView(initialMode);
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

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (authMethod === 'email') {
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = t('invalidEmail');
    } else {
      if (!phone || !/^0[567][0-9]{8}$/.test(phone)) newErrors.phone = t('invalidPhone');
    }
    if (!password || password.length < 8) newErrors.password = language === 'fr' ? '8 caractères min.' : '8 أحرف على الأقل';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      if (view === 'register') {
        // Fix typo: setResendtime -> setResendTimer
        setResendTimer(60);
        setView(authMethod === 'email' ? 'verify-email' : 'verify-otp');
      } else {
        onSuccess({ 
          id: Math.random().toString(36).substr(2, 9),
          name: authMethod === 'email' ? email.split('@')[0] : 'Utilisateur', 
          identifier: authMethod === 'email' ? email : phone,
          method: authMethod,
          type: accountType,
          isNew: false
        });
      }
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-hidden">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

      <div className="relative bg-white w-full max-w-md rounded-[3rem] shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
        {/* Contenu avec Scroll Interne */}
        <div className="overflow-y-auto scrollbar-hide p-8 md:p-10 flex-1">
          {/* Header avec Logo Centré */}
          <div className="relative flex items-center justify-center mb-8 h-10">
            <div className={`text-xl font-black text-slate-900 flex items-center gap-2`}>
              <span className="text-2xl">🇲🇦</span>
              {t('appName')}
            </div>
            <button onClick={onClose} className={`absolute ${isRTL ? 'left-0' : 'right-0'} p-2 hover:bg-slate-50 rounded-full text-slate-300 transition-colors`}>
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          {/* Titre et Sous-titre */}
          <div className={`mb-8 text-center`}>
            <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">
              {view === 'register' ? t('createAccount') : t('authWelcome')}
            </h2>
            <p className="text-slate-400 text-sm font-bold px-4">
              {t('authSubtitle')}
            </p>
          </div>

          <div className="space-y-6">
            {/* Toggle Client/Prestataire (Uniquement pour Inscription et si non verrouillé) */}
            {view === 'register' && (
              <div className="p-1 bg-slate-50 rounded-2xl flex gap-1 mb-2 border border-slate-100 shrink-0">
                {(!isTypeLocked || accountType === 'client') && (
                  <button 
                    onClick={() => setAccountType('client')}
                    className={`flex-1 py-3.5 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 ${accountType === 'client' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
                  >
                    👤 {t('accountTypeClient')}
                  </button>
                )}
                {(!isTypeLocked || accountType === 'provider') && (
                  <button 
                    onClick={() => setAccountType('provider')}
                    className={`flex-1 py-3.5 rounded-xl font-black text-xs transition-all flex items-center justify-center gap-2 ${accountType === 'provider' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'}`}
                  >
                    🛠️ {t('accountTypeProvider')}
                  </button>
                )}
              </div>
            )}

            {/* Bouton Google */}
            <button 
              onClick={() => onSuccess({ name: 'Google User', email: 'google@gmail.com', type: accountType })}
              className={`w-full flex items-center justify-center gap-3 bg-white border-2 border-slate-50 p-4 rounded-2xl font-black text-slate-700 hover:bg-slate-50 transition-all shadow-sm active:scale-[0.98] shrink-0 ${isRTL ? 'flex-row-reverse' : ''}`}
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
              {t('googleContinue')}
            </button>

            {/* Séparateur */}
            <div className="flex items-center gap-4 shrink-0">
              <div className="h-px bg-slate-100 flex-1"></div>
              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{language === 'fr' ? 'OU' : 'أو'}</span>
              <div className="h-px bg-slate-100 flex-1"></div>
            </div>

            {/* Formulaire */}
            <form onSubmit={handleAction} className="space-y-5 pb-4">
              <div className="space-y-2">
                <div className={`flex justify-between items-center px-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <label className={`text-[10px] font-black text-slate-400 uppercase tracking-widest`}>
                    {authMethod === 'email' ? t('authByEmail') : t('authByPhone')} *
                  </label>
                  <button 
                    type="button" 
                    onClick={() => setAuthMethod(authMethod === 'email' ? 'phone' : 'email')}
                    className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline"
                  >
                    {authMethod === 'email' ? t('authByPhone') : t('authByEmail')}
                  </button>
                </div>
                <input 
                  type={authMethod === 'email' ? 'email' : 'text'} 
                  required 
                  value={authMethod === 'email' ? email : phone} 
                  onChange={(e) => authMethod === 'email' ? setEmail(e.target.value) : setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))} 
                  className={`w-full p-5 bg-slate-50 border-2 rounded-2xl outline-none font-bold text-sm transition-all ${errors.email || errors.phone ? 'border-red-400' : 'border-slate-50 focus:border-slate-900 focus:bg-white'} ${isRTL ? 'text-right' : 'text-left'}`} 
                  placeholder={authMethod === 'email' ? "votre@email.com" : "06 00 00 00 00"} 
                />
              </div>

              <div className="space-y-2">
                <div className={`flex justify-between items-center px-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('passwordLabel')} *</label>
                  {view === 'login' && (
                    <button type="button" onClick={() => setView('forgot-password')} className="text-[10px] font-black text-slate-400 hover:text-slate-900">{t('forgotPassword')}</button>
                  )}
                </div>
                <input 
                  type="password" 
                  required 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  className={`w-full p-5 bg-slate-50 border-2 rounded-2xl outline-none font-bold text-sm transition-all ${errors.password ? 'border-red-400' : 'border-slate-50 focus:border-slate-900 focus:bg-white'} ${isRTL ? 'text-right' : 'text-left'}`} 
                  placeholder="••••••••" 
                />
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full bg-[#0F172A] hover:bg-black text-white p-5 rounded-2xl font-black text-sm shadow-xl transition-all active:scale-[0.98] flex items-center justify-center mt-4"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                ) : (
                  view === 'login' ? t('login') : t('next')
                )}
              </button>
            </form>

            {/* Footer Modal : Switch Login/Register */}
            <div className="text-center pt-2">
              <button 
                onClick={() => setView(view === 'login' ? 'register' : 'login')}
                className="text-slate-400 text-sm font-bold hover:text-slate-900 transition-colors"
              >
                {view === 'login' ? (
                  <span>{t('noAccount')} <span className="text-slate-900 font-black underline underline-offset-4 decoration-2">{t('register')}</span></span>
                ) : (
                  <span>{t('haveAccount')} <span className="text-slate-900 font-black underline underline-offset-4 decoration-2">{t('login')}</span></span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
