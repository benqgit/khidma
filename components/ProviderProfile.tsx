
import React, { useState } from 'react';
import { Provider } from '../types';
import { useLanguage } from './LanguageContext';
import { CATEGORIES, CITIES_DATA } from '../constants';
import WhatsAppButton from './WhatsAppButton';

interface ProviderProfileProps {
  provider: Provider;
  currentUser: any;
  onBack: () => void;
  onDiscuss: () => void;
  onLoginRequired: () => void;
}

const ProviderProfile: React.FC<ProviderProfileProps> = ({ provider, currentUser, onBack, onDiscuss, onLoginRequired }) => {
  const { t, language, isRTL } = useLanguage();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const categoryData = CATEGORIES.find(c => c.id === provider.category);
  const cityData = CITIES_DATA.find(c => c.fr === provider.city);

  return (
    <div className="min-h-screen bg-white animate-in fade-in duration-500">
      {/* Lightbox Modal */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-300"
          onClick={() => setSelectedImage(null)}
        >
          <button 
            className="absolute top-6 right-6 text-white hover:text-blue-400 transition-colors z-[110]"
            onClick={() => setSelectedImage(null)}
          >
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img 
            src={selectedImage} 
            className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl animate-in zoom-in-95 duration-300" 
            alt="Magnified portfolio" 
          />
        </div>
      )}

      {/* Navigation Header */}
      <div className="sticky top-16 bg-white/80 backdrop-blur-md border-b z-40 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-gray-500 font-black hover:text-blue-600 transition-colors"
          >
            <svg className={`w-5 h-5 ${isRTL ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>{t('previous')}</span>
          </button>
          <div className="flex items-center gap-3">
             <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t('viewProfile')}</span>
             <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12 pb-32">
        {/* Profile Hero Section */}
        <div className={`flex flex-col md:flex-row items-center gap-10 mb-16 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
          <div className="relative shrink-0">
             <div className="w-48 h-48 rounded-[3.5rem] overflow-hidden border-[10px] border-blue-50 shadow-2xl">
               <img src={provider.avatar} className="w-full h-full object-cover" alt={provider.name} />
             </div>
             {provider.isVerified && (
               <div className={`absolute -bottom-2 ${isRTL ? '-left-2' : '-right-2'} bg-white p-1 rounded-2xl shadow-xl`}>
                 <div className="bg-blue-600 text-white px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest">
                   {t('verified')}
                 </div>
               </div>
             )}
          </div>
          <div className={`flex-1 text-center md:text-start ${isRTL ? 'md:text-right' : ''}`}>
             <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
               <h1 className="text-4xl md:text-5xl font-black text-gray-900">{provider.name}</h1>
               <div className={`bg-blue-50 text-blue-700 px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-widest self-center md:self-auto`}>
                 {categoryData?.label[language]}
               </div>
             </div>
             <div className={`flex items-center justify-center md:justify-start gap-4 mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <div className="flex items-center gap-1.5">
                   <span className="text-yellow-400 text-2xl">★</span>
                   <span className="text-2xl font-black text-gray-900">{provider.rating.toFixed(2)}</span>
                </div>
                <div className="h-6 w-px bg-gray-200"></div>
                <div className="text-gray-500 font-bold">
                  {provider.reviewsCount} {t('reviews')}
                </div>
                <div className="h-6 w-px bg-gray-200"></div>
                <div className="text-blue-600 font-black">
                  📍 {cityData?.[language]}
                </div>
             </div>
             <p className="text-xl text-gray-600 leading-relaxed max-w-2xl font-medium">
               {provider.bio[language]}
             </p>
          </div>
        </div>

        {/* Portfolio Section */}
        {provider.portfolio && provider.portfolio.length > 0 && (
          <div className="mb-20">
            <h3 className={`text-2xl font-black text-gray-900 mb-8 border-s-4 border-blue-600 ps-4 ${isRTL ? 'text-right' : 'text-left'}`}>
              {language === 'fr' ? 'معرض الأعمال' : 'معرض الأعمال'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {provider.portfolio.map((img, i) => (
                 <div 
                   key={i} 
                   onClick={() => setSelectedImage(img)}
                   className="group relative aspect-video rounded-[3rem] overflow-hidden bg-gray-100 shadow-xl cursor-zoom-in"
                 >
                   <img src={img} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt={`Work ${i}`} />
                   <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                     <div className="bg-white/20 backdrop-blur-md p-4 rounded-full">
                       <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                       </svg>
                     </div>
                   </div>
                 </div>
               ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content Info */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Experience & Equipment */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-10 rounded-[3rem] border border-gray-100 shadow-sm">
                <span className={`text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-4 ${isRTL ? 'text-right' : ''}`}>EXPÉRIENCE</span>
                <p className={`text-xl font-black text-gray-800 ${isRTL ? 'text-right' : ''}`}>{provider.experience[language]}</p>
              </div>
              <div className="bg-gray-50 p-10 rounded-[3rem] border border-gray-100 shadow-sm">
                <span className={`text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-4 ${isRTL ? 'text-right' : ''}`}>ÉQUIPEMENT</span>
                <p className={`text-xl font-black text-gray-800 ${isRTL ? 'text-right' : ''}`}>{provider.equipment[language]}</p>
              </div>
            </div>

            {/* Tags */}
            <div className={`flex flex-wrap gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
              {provider.tags.map((tag, i) => (
                <span key={i} className="bg-white text-gray-600 px-6 py-3 rounded-2xl font-black text-xs border border-gray-100 shadow-sm uppercase tracking-wider">
                  {tag[language]}
                </span>
              ))}
            </div>

            {/* Highlighted Review */}
            {provider.highlightedReview && (
              <div className="bg-white p-10 rounded-[3rem] border-2 border-gray-50 shadow-xl relative overflow-hidden">
                <p className={`text-xl font-medium text-gray-700 italic leading-relaxed mb-8 ${isRTL ? 'text-right' : ''}`}>
                  "{provider.highlightedReview.comment}"
                </p>
                <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center font-black text-gray-400">
                    {provider.highlightedReview.userName[0]}
                  </div>
                  <div className={isRTL ? 'text-right' : ''}>
                    <h4 className="font-black text-gray-900">{provider.highlightedReview.userName}</h4>
                    <div className={`flex text-yellow-400 text-sm ${isRTL ? 'flex-row-reverse' : ''}`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i}>{i < provider.highlightedReview!.rating ? '★' : '☆'}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Sidebar Action */}
          <div className="lg:col-span-1">
            <div className="sticky top-40 bg-white p-10 rounded-[3.5rem] border border-gray-100 shadow-2xl space-y-10">
               <div className="text-center">
                  <span className="text-gray-400 text-[10px] font-black uppercase tracking-[0.3em] block mb-2">{t('startingFrom')}</span>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-5xl font-black text-gray-900">DH {provider.priceStarting}</span>
                  </div>
               </div>
               
               <div className="space-y-4">
                  {/* Phone Number Logic */}
                  <div className="space-y-3">
                    {currentUser ? (
                      <div className="w-full bg-gray-50 text-gray-800 font-black py-5 rounded-2xl flex items-center justify-center gap-4 border-2 border-gray-100 animate-in fade-in zoom-in-95 duration-300">
                        <svg className="w-7 h-7 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span className="text-2xl font-mono tracking-wider">{provider.phone}</span>
                      </div>
                    ) : (
                      <button 
                        onClick={onLoginRequired}
                        className="w-full bg-gray-50 hover:bg-gray-100 text-gray-600 font-black py-6 rounded-2xl border-2 border-gray-100 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                      >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span>{language === 'fr' ? 'Afficher le numéro' : 'عرض الرقم'}</span>
                      </button>
                    )}
                  </div>

                  {/* WhatsApp Logic */}
                  <div className="space-y-3">
                    {currentUser ? (
                      <WhatsAppButton phone={`212${provider.phone.slice(1)}`} providerName={provider.name} />
                    ) : (
                      <button 
                        onClick={onLoginRequired}
                        className="w-full bg-green-500 hover:bg-green-600 text-white font-black py-6 rounded-2xl shadow-xl shadow-green-100 transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                      >
                        <span className="text-2xl">💬</span>
                        <span>{language === 'fr' ? 'Contacter sur WhatsApp' : 'تواصل عبر الواتساب'}</span>
                      </button>
                    )}
                  </div>
               </div>

               <div className="pt-4 border-t border-gray-50">
                  <p className="text-xs text-blue-800 font-bold leading-relaxed text-center opacity-60">
                    {language === 'fr' 
                      ? "Paiement direct au prestataire après intervention. Khidma.ma garantit la mise en relation."
                      : "الأداء مباشرة للمهني بعد الخدمة. خدمة.ما تضمن عملية الربط."}
                  </p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderProfile;
