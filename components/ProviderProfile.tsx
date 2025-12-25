
import React, { useState } from 'react';
import { Provider } from '../types';
import { useLanguage } from './LanguageContext';
import { CATEGORIES, DISPUTE_TYPES } from '../constants';
import WhatsAppButton from './WhatsAppButton';

interface ProviderProfileProps {
  provider: Provider;
  currentUser: any;
  onBack: () => void;
  onDiscuss: () => void;
  onLoginRequired: () => void;
}

type ProfileView = 'details' | 'dispute';

const ProviderProfile: React.FC<ProviderProfileProps> = ({ provider, currentUser, onBack, onDiscuss, onLoginRequired }) => {
  const { t, language, isRTL } = useLanguage();
  const [activeView, setActiveView] = useState<ProfileView>('details');
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);
  const [disputeType, setDisputeType] = useState('');
  const [disputeReason, setDisputeReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [disputeSubmitted, setDisputeSubmitted] = useState(false);

  const categoryData = CATEGORIES.find(c => c.id === provider.category);

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeImageIndex !== null) {
      setActiveImageIndex(activeImageIndex === 0 ? provider.portfolio.length - 1 : activeImageIndex - 1);
    }
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeImageIndex !== null) {
      setActiveImageIndex(activeImageIndex === provider.portfolio.length - 1 ? 0 : activeImageIndex + 1);
    }
  };

  const handleSubmitDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (disputeReason.trim().length > 5 && disputeType) {
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setDisputeSubmitted(true);
        setTimeout(() => {
          setActiveView('details');
          setDisputeSubmitted(false);
          setDisputeReason('');
          setDisputeType('');
        }, 3000);
      }, 1000);
    }
  };

  if (activeView === 'dispute') {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 animate-in fade-in duration-500">
        <div className="max-w-2xl mx-auto">
          <button 
            onClick={() => setActiveView('details')}
            className={`flex items-center gap-2 text-gray-500 hover:text-blue-600 font-bold mb-8 transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <svg className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            {t('previous')}
          </button>

          <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-8 md:p-12 border border-gray-100">
            {!disputeSubmitted ? (
              <form onSubmit={handleSubmitDispute} className="space-y-8">
                <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                  <h1 className="text-3xl font-bold text-gray-900 mb-3">{t('openDispute')}</h1>
                  <p className="text-gray-500 font-medium leading-relaxed">
                    {language === 'fr' 
                      ? 'Expliquez-nous le problème rencontré avec ce prestataire. Votre satisfaction est notre priorité.' 
                      : 'اشرح لنا المشكلة التي واجهتها مع هذا المهني. رضاك هو أولويتنا.'}
                  </p>
                </div>

                <div className="space-y-4">
                  <label className={`block text-xs font-bold text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('disputeTypeLabel')}
                  </label>
                  <select 
                    value={disputeType}
                    onChange={(e) => setDisputeType(e.target.value)}
                    className={`w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-blue-500 outline-none font-bold text-gray-700 transition-all appearance-none cursor-pointer ${isRTL ? 'text-right' : 'text-left'}`}
                  >
                    <option value="">{language === 'fr' ? '-- Choisir un type --' : '-- اختر نوع النزاع --'}</option>
                    {DISPUTE_TYPES.map(type => (
                      <option key={type.id} value={type.id}>{type.label[language]}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-4">
                  <label className={`block text-xs font-bold text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('requestDescription')}
                  </label>
                  <textarea 
                    value={disputeReason} 
                    onChange={(e) => setDisputeReason(e.target.value)}
                    className={`w-full h-48 p-6 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-blue-500 outline-none font-bold text-gray-700 transition-all resize-none placeholder:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}
                    placeholder={t('disputeReasonPlaceholder')}
                  ></textarea>
                </div>

                <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <button 
                    type="button"
                    onClick={() => setActiveView('details')}
                    className="flex-1 py-4 font-bold text-gray-400 hover:text-gray-700 transition-colors"
                  >
                    {t('disputeCancel')}
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting || !disputeType || disputeReason.length < 10}
                    className="flex-[2] bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-3"
                  >
                    {isSubmitting ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : t('disputeSubmit')}
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-12 space-y-6 animate-in zoom-in-95">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 text-3xl">✓</div>
                <h2 className="text-2xl font-bold text-gray-900">{t('disputeSuccess')}</h2>
                <p className="text-gray-500 font-medium">{language === 'fr' ? 'Redirection vers le profil...' : 'جاري العودة للملف الشخصي...'}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white animate-in fade-in duration-500 pb-24">
      
      {/* 🖼 Lightbox (Restreint aux images) */}
      {activeImageIndex !== null && (
        <div 
          className="fixed inset-0 z-[200] bg-gray-950/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-12"
          onClick={() => setActiveImageIndex(null)}
        >
          <button className="absolute top-8 right-8 text-white/70 hover:text-white transition-all z-[210] p-2">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          
          <button onClick={handlePrevImage} className={`absolute ${isRTL ? 'right-4 md:right-8' : 'left-4 md:left-8'} p-4 text-white/50 hover:text-white transition-all`}>
            <svg className={`w-10 h-10 ${isRTL ? '' : 'rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
          
          <img 
            src={provider.portfolio[activeImageIndex]} 
            className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl" 
            alt="Work" 
          />

          <button onClick={handleNextImage} className={`absolute ${isRTL ? 'left-4 md:left-8' : 'right-4 md:right-8'} p-4 text-white/50 hover:text-white transition-all`}>
            <svg className={`w-10 h-10 ${isRTL ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      )}

      {/* 🧭 Sticky Nav */}
      <div className="sticky top-16 bg-white/90 backdrop-blur-md border-b z-40 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button onClick={onBack} className={`flex items-center gap-2 text-gray-500 font-bold hover:text-blue-600 transition-all group ${isRTL ? 'flex-row-reverse' : ''}`}>
            <svg className={`w-5 h-5 transition-transform ${isRTL ? 'rotate-180 group-hover:translate-x-1' : 'group-hover:-translate-x-1'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            <span className="text-sm uppercase tracking-wider">{t('previous')}</span>
          </button>
          
          <button 
            onClick={() => setActiveView('dispute')}
            className="flex items-center gap-2 text-red-400 font-bold text-xs uppercase tracking-widest hover:text-red-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            {t('reportProblem')}
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* 📝 Main Side */}
          <div className="lg:col-span-8 space-y-16">
            
            {/* Header Info */}
            <section className={`flex flex-col md:flex-row items-center md:items-start gap-8 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
               <div className="relative shrink-0">
                  <div className="w-40 h-40 md:w-48 md:h-48 rounded-[3rem] overflow-hidden border-8 border-gray-50 shadow-xl">
                    <img src={provider.avatar} className="w-full h-full object-cover" alt={provider.name} />
                  </div>
                  {provider.isVerified && (
                    <div className={`absolute -bottom-2 ${isRTL ? '-left-2' : '-right-2'} bg-blue-600 text-white p-1.5 rounded-xl shadow-lg`}>
                       <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    </div>
                  )}
               </div>
               <div className={`flex-1 text-center md:text-start ${isRTL ? 'md:text-right' : 'md:text-left'} space-y-4`}>
                  <div className={`flex flex-col md:flex-row md:items-center gap-3 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
                    <h1 className="text-4xl font-bold text-gray-900 tracking-tight">{provider.name}</h1>
                    <span className="bg-gray-100 text-gray-600 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                      {categoryData?.label[language]}
                    </span>
                  </div>
                  <div className={`flex items-center justify-center md:justify-start gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                     <div className="flex items-center gap-1.5">
                        <span className="text-yellow-400 text-2xl">★</span>
                        <span className="text-2xl font-bold text-gray-900">{provider.rating.toFixed(2)}</span>
                     </div>
                     <span className="text-gray-400 font-bold text-sm tracking-wide">
                       {provider.reviewsCount} {t('reviews')}
                     </span>
                  </div>
                  <p className="text-lg text-gray-500 leading-relaxed font-medium max-w-2xl">
                    {provider.bio[language]}
                  </p>
               </div>
            </section>

            {/* Services */}
            <section className="space-y-6">
              <h3 className={`text-xl font-bold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>
                {t('servicesOffered')}
              </h3>
              <div className={`flex flex-wrap gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                {provider.categorySubServices?.map((sub, i) => (
                  <div key={i} className="bg-white border border-gray-100 px-5 py-3 rounded-2xl shadow-sm flex items-center gap-2 group hover:border-blue-200 transition-colors">
                     <span className="text-blue-500 font-bold">⚡</span>
                     <span className="font-bold text-gray-600 text-sm">{sub}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Portfolio Grid */}
            <section className="space-y-6">
              <h3 className={`text-xl font-bold text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>
                {t('portfolio')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                 {provider.portfolio.map((img, i) => (
                   <div 
                     key={i} 
                     onClick={() => setActiveImageIndex(i)}
                     className="group relative aspect-[4/3] rounded-3xl overflow-hidden bg-gray-50 border border-gray-100 cursor-pointer transition-all hover:shadow-xl"
                   >
                     <img src={img} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Work" />
                     <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                        <div className="bg-white/90 backdrop-blur-md p-3 rounded-full scale-50 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all">
                           <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        </div>
                     </div>
                   </div>
                 ))}
              </div>
            </section>
          </div>

          {/* 💰 Sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-44 space-y-6">
              <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/50 space-y-8 text-center">
                 <div className="space-y-1">
                    <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">{t('startingFrom')}</span>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-5xl font-bold text-gray-900">{provider.priceStarting}</span>
                      <span className="text-xl font-bold text-blue-600">{t('currency')}</span>
                    </div>
                 </div>

                 <div className="space-y-3">
                    {currentUser ? (
                      <div className="w-full bg-blue-50 text-blue-900 font-bold py-5 rounded-2xl flex items-center justify-center gap-3 border-2 border-blue-100">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                        <span className="text-xl font-mono tracking-wider">{provider.phone}</span>
                      </div>
                    ) : (
                      <button 
                        onClick={onLoginRequired}
                        className="w-full bg-gray-50 hover:bg-gray-100 text-gray-500 font-bold py-5 rounded-2xl border-2 border-dashed border-gray-200 transition-all flex items-center justify-center gap-3"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        <span className="text-sm">{language === 'fr' ? 'S\'inscrire pour voir' : 'سجل لعرض الرقم'}</span>
                      </button>
                    )}

                    <div className="pt-2">
                       {currentUser ? (
                         <WhatsAppButton phone={`212${provider.phone.slice(1)}`} providerName={provider.name} />
                       ) : (
                         <button 
                           onClick={onLoginRequired}
                           className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-5 rounded-2xl transition-all shadow-lg shadow-green-100"
                         >
                           {t('contactWhatsApp')}
                         </button>
                       )}
                    </div>
                 </div>

                 <div className="pt-4 border-t border-gray-50">
                    <p className="text-[10px] text-gray-400 font-bold leading-relaxed px-4 italic">
                      {language === 'fr' 
                        ? "Khidma.ma garantit la mise en relation avec des profils vérifiés manuellement."
                        : "خدمة.ما تضمن لك التواصل مع ملفات شخصية موثقة يدويا."}
                    </p>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-gray-50 p-6 rounded-3xl text-center border border-gray-100">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">{t('experience')}</span>
                    <span className="text-lg font-bold text-gray-800">{provider.experience[language]}</span>
                 </div>
                 <div className="bg-gray-50 p-6 rounded-3xl text-center border border-gray-100">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">{t('prestationsRealized')}</span>
                    <span className="text-lg font-bold text-gray-800">{provider.realizedCount}</span>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderProfile;
