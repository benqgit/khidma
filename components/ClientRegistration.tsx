
import React, { useState, useEffect } from 'react';
import { useLanguage } from './LanguageContext';

interface ClientRegistrationProps {
  onComplete: () => void;
  currentUser: any;
}

const ClientRegistration: React.FC<ClientRegistrationProps> = ({ onComplete, currentUser }) => {
  const { t, language, isRTL } = useLanguage();
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.method === 'phone' ? currentUser?.identifier : '');
  const [whatsapp, setWhatsapp] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!fullName.trim()) {
      newErrors.fullName = t('fieldRequired');
    } else if (fullName.trim().length < 3) {
      newErrors.fullName = language === 'fr' ? 'Le nom est trop court (min. 3 caractères)' : 'الاسم قصير جداً (3 أحرف على الأقل)';
    }

    if (!phone.trim()) {
      newErrors.phone = t('fieldRequired');
    } else if (!/^0[567][0-9]{8}$/.test(phone)) {
      newErrors.phone = t('invalidPhoneFormat');
    }

    if (whatsapp.trim() && !/^0[567][0-9]{8}$/.test(whatsapp)) {
      newErrors.whatsapp = t('invalidPhoneFormat');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      // Simulation d'enregistrement
      setTimeout(() => {
        setIsSubmitting(false);
        onComplete();
      }, 1000);
    }
  };

  const inputClasses = (field: string) => `
    w-full p-5 rounded-2xl border-2 outline-none font-bold transition-all text-base
    ${errors[field] 
      ? 'border-red-500 bg-red-50/30' 
      : 'border-transparent bg-slate-50 focus:border-blue-600 focus:bg-white focus:shadow-[0_0_0_4px_rgba(37,99,235,0.1)]'}
    text-slate-900 placeholder:text-slate-300 ${isRTL ? 'text-right' : 'text-left'}
  `;

  const ErrorMessage: React.FC<{ field: string }> = ({ field }) => {
    if (!errors[field]) return null;
    return (
      <p className={`text-red-500 text-xs font-bold mt-2 px-4 animate-in fade-in slide-in-from-top-1 ${isRTL ? 'text-right' : 'text-left'}`}>
        {errors[field]}
      </p>
    );
  };

  return (
    <div className="max-w-xl mx-auto py-20 px-4 animate-in fade-in duration-500">
      <div className="bg-white rounded-[3rem] shadow-[0_30px_100px_rgba(0,0,0,0.06)] border border-slate-50 p-10 md:p-14">
        <div className={`mb-12 ${isRTL ? 'text-right' : 'text-left'}`}>
          <h2 className="text-[40px] font-black text-slate-900 mb-3 tracking-tight leading-tight">{t('finalProfileTitle')}</h2>
          <p className="text-slate-400 font-bold text-lg leading-relaxed">{t('finalProfileSubtitle')}</p>
        </div>

        <form onSubmit={handleFinish} className="space-y-8">
          {/* Champ Nom Complet */}
          <div className="space-y-2">
            <label className={`block text-[11px] font-black text-slate-400 uppercase tracking-widest px-4 ${isRTL ? 'text-right' : 'text-left'}`}>
              {t('fullName')}
            </label>
            <input 
              type="text" 
              value={fullName} 
              onChange={e => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors(prev => ({ ...prev, fullName: '' }));
              }} 
              className={inputClasses('fullName')} 
              placeholder="Ex: Sara Mansouri" 
            />
            <ErrorMessage field="fullName" />
          </div>

          {/* Champ Téléphone */}
          <div className="space-y-2">
            <label className={`block text-[11px] font-black text-slate-400 uppercase tracking-widest px-4 ${isRTL ? 'text-right' : 'text-left'}`}>
              {t('phone')}
            </label>
            <input 
              type="text" 
              value={phone} 
              onChange={e => {
                setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10));
                if (errors.phone) setErrors(prev => ({ ...prev, phone: '' }));
              }} 
              className={inputClasses('phone')} 
              placeholder="06 00 00 00 00" 
            />
            <ErrorMessage field="phone" />
          </div>

          {/* Champ WhatsApp Optionnel */}
          <div className="space-y-2">
            <label className={`block text-[11px] font-black text-slate-400 uppercase tracking-widest px-4 ${isRTL ? 'text-right' : 'text-left'}`}>
              {t('whatsapp')}
            </label>
            <input 
              type="text" 
              value={whatsapp} 
              onChange={e => {
                setWhatsapp(e.target.value.replace(/[^0-9]/g, '').slice(0, 10));
                if (errors.whatsapp) setErrors(prev => ({ ...prev, whatsapp: '' }));
              }} 
              className={inputClasses('whatsapp')} 
              placeholder="06 00 00 00 00" 
            />
            <ErrorMessage field="whatsapp" />
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full bg-[#2563EB] hover:bg-blue-700 text-white py-6 rounded-2xl font-black text-lg shadow-2xl shadow-blue-100 transition-all active:scale-[0.98] mt-6 flex items-center justify-center gap-3"
          >
            {isSubmitting ? (
              <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : t('finish')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ClientRegistration;
