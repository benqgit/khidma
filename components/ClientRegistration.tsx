
import React, { useState } from 'react';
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

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete();
  };

  return (
    <div className="max-w-xl mx-auto py-20 px-4 animate-in fade-in duration-500">
      <div className="bg-white rounded-[2.5rem] shadow-[0_30px_100px_rgba(0,0,0,0.06)] border border-gray-50 p-10 md:p-14">
        <div className={`mb-10 ${isRTL ? 'text-right' : 'text-left'}`}>
          <h2 className="text-4xl font-bold text-gray-900 mb-2 tracking-tight">{t('finalProfileTitle')}</h2>
          <p className="text-gray-500 font-medium text-lg">{t('finalProfileSubtitle')}</p>
        </div>

        <form onSubmit={handleFinish} className="space-y-8">
          <div className="space-y-2">
            <label className={`block text-[10px] font-bold text-gray-400 uppercase tracking-widest px-4 ${isRTL ? 'text-right' : 'text-left'}`}>{t('fullName')}</label>
            <input 
              type="text" 
              required 
              value={fullName} 
              onChange={e => setFullName(e.target.value)} 
              className={`w-full p-5 bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none font-bold text-gray-900 transition-all ${isRTL ? 'text-right' : 'text-left'}`} 
              placeholder="Ex: Sara Mansouri" 
            />
          </div>

          <div className="space-y-2">
            <label className={`block text-[10px] font-bold text-gray-400 uppercase tracking-widest px-4 ${isRTL ? 'text-right' : 'text-left'}`}>{t('phone')}</label>
            <input 
              type="text" 
              required 
              value={phone} 
              onChange={e => setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))} 
              className={`w-full p-5 bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none font-bold text-gray-900 transition-all ${isRTL ? 'text-right' : 'text-left'}`} 
              placeholder="06 00 00 00 00" 
            />
          </div>

          <div className="space-y-2">
            <label className={`block text-[10px] font-bold text-gray-400 uppercase tracking-widest px-4 ${isRTL ? 'text-right' : 'text-left'}`}>{t('whatsapp')}</label>
            <input 
              type="text" 
              value={whatsapp} 
              onChange={e => setWhatsapp(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))} 
              className={`w-full p-5 bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none font-bold text-gray-900 transition-all ${isRTL ? 'text-right' : 'text-left'}`} 
              placeholder="06 00 00 00 00" 
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white p-5 rounded-2xl font-black text-lg shadow-xl shadow-blue-200 transition-all active:scale-[0.98] mt-4"
          >
            {t('finish')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ClientRegistration;
