
import React from 'react';
import { useLanguage } from './LanguageContext';

interface WhatsAppButtonProps {
  phone: string;
  providerName: string;
}

const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ phone, providerName }) => {
  const { language, t } = useLanguage();
  
  const handleClick = () => {
    const text = language === 'fr' 
      ? `Bonjour ${providerName}, je vous contacte depuis Khidma.ma pour une demande de service.`
      : `السلام عليكم ${providerName}، أتصل بكم من خلال خدمة.ما بخصوص طلب خدمة.`;
    
    const encodedText = encodeURIComponent(text);
    window.open(`https://wa.me/${phone}?text=${encodedText}`, '_blank');
  };

  return (
    <button 
      onClick={handleClick}
      className="w-full flex items-center justify-center gap-3 bg-green-500 hover:bg-green-600 text-white font-bold py-5 px-6 rounded-2xl transition-all shadow-lg shadow-green-100 active:scale-95 group"
    >
      <svg className="w-6 h-6 fill-white" viewBox="0 0 24 24">
        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.767 5.767 0 1.267.405 2.436 1.096 3.39l-.72 2.628 2.688-.705c.82.49 1.775.776 2.703.776 3.181 0 5.767-2.586 5.767-5.767 0-3.181-2.586-5.767-5.767-5.767zm3.39 8.161c-.139.39-.71.714-1.002.748-.27.032-.614.053-1.614-.356-1.118-.456-1.841-1.587-1.897-1.661-.056-.075-.456-.607-.456-1.157 0-.55.289-.82.39-.933.101-.113.22-.163.294-.163.075 0 .15.013.214.013.075 0 .15-.025.226.15.075.188.263.64.289.69.025.05.041.11.006.175-.035.066-.05.11-.1.175-.05.066-.101.123-.15.188-.041.066-.088.138-.035.226.05.088.226.37.488.601.338.297.62.39.71.439.088.05.138.038.188-.013s.226-.263.289-.351c.066-.088.123-.075.201-.05s.51.24.597.284c.088.041.138.066.163.113.025.05.025.289-.113.678z"/>
      </svg>
      <span className="text-base tracking-tight">{t('contactWhatsApp')}</span>
    </button>
  );
};

export default WhatsAppButton;
