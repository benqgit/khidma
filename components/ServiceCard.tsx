
import React from 'react';
import { Provider } from '../types';
import { useLanguage } from './LanguageContext';
import { CATEGORIES, CITIES_DATA } from '../constants';
import WhatsAppButton from './WhatsAppButton';

interface ServiceCardProps {
  provider: Provider;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ provider }) => {
  const { t, language, isRTL } = useLanguage();

  // Find the category object to display the label
  const categoryData = CATEGORIES.find(c => c.id === provider.category);
  const categoryLabel = categoryData ? categoryData.label[language] : '';

  // Helper to get translated city and neighborhood with case-insensitive search
  const getCityLabel = (cityName: string) => {
    if (!cityName) return '';
    const cityData = CITIES_DATA.find(c => c.fr.toLowerCase().trim() === cityName.toLowerCase().trim());
    return cityData ? cityData[language as 'fr' | 'ar'] : cityName;
  };

  const getNeighborhoodLabel = (cityName: string, neighborhoodName?: string) => {
    if (!neighborhoodName) return '';
    const cityData = CITIES_DATA.find(c => c.fr.toLowerCase().trim() === cityName.toLowerCase().trim());
    if (!cityData) return neighborhoodName;
    const neighborhoodData = cityData.neighborhoods.find(n => n.fr.toLowerCase().trim() === neighborhoodName.toLowerCase().trim());
    return neighborhoodData ? neighborhoodData[language as 'fr' | 'ar'] : neighborhoodName;
  };

  const displayCity = getCityLabel(provider.city);
  const displayNeighborhood = getNeighborhoodLabel(provider.city, provider.neighborhood);

  // Experience display
  const displayExperience = `${provider.experience[language]} ${t('yearsExperience')}`;

  return (
    <div className={`bg-white rounded-[2.5rem] shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-gray-100 p-8 flex flex-col h-full hover:shadow-[0_20px_60px_rgba(0,0,0,0.08)] transition-all duration-500 ${isRTL ? 'text-right' : 'text-left'}`}>
      
      {/* Top Header Section */}
      <div className={`flex items-start gap-5 mb-6 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className="relative shrink-0">
          <img 
            src={provider.avatar} 
            alt={provider.name} 
            className="w-20 h-20 rounded-full object-cover border-[6px] border-indigo-50 shadow-sm"
          />
          <div className={`absolute -top-1 bg-white rounded-full p-1 shadow-md ${isRTL ? '-left-1' : '-right-1'}`}>
            <div className="bg-purple-600 rounded-full p-1.5">
              <svg className="w-3.5 h-3.5 text-white fill-current" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </div>
          </div>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex flex-col mb-1">
            <div className={`flex items-baseline gap-2 flex-wrap ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
              <h3 className="font-black text-2xl text-gray-900 tracking-tight truncate">{provider.name}</h3>
              <span className={`text-blue-600 font-black text-xs ${isRTL ? '' : 'uppercase tracking-[0.05em]'}`}>
                {categoryLabel}
              </span>
            </div>
            <span className="font-black text-xl text-gray-800">
              DH {provider.priceStarting.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
          
          <div className={`flex items-center gap-1.5 mt-2 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
            <span className="text-yellow-400 text-lg">★</span>
            <span className="font-black text-gray-900 text-base">{provider.rating.toFixed(2)}</span>
            <span className="text-sm text-gray-400 font-bold">({provider.reviewsCount} {t('reviews')})</span>
          </div>
        </div>
      </div>

      {/* Info List Section - Icons/Boxes on the right for RTL (forced by natural flow) */}
      <div className="bg-gray-50/50 rounded-[2rem] p-6 mb-6 space-y-4 border border-gray-100/50">
        {/* Realized Count */}
        <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="bg-gray-200 text-gray-700 text-sm font-black w-10 h-8 flex items-center justify-center rounded-lg shadow-sm shrink-0">
            {provider.realizedCount}
          </div>
          <span className="text-gray-700 font-black text-base">{t('prestationsRealized')}</span>
        </div>
        
        {/* Experience */}
        <div className={`flex items-start gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
             <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
             </svg>
          </div>
          <span className="text-gray-700 font-black text-base leading-tight">
            {displayExperience}
          </span>
        </div>

        {/* Equipment */}
        <div className={`flex items-start gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
             <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
             </svg>
          </div>
          <span className="text-gray-700 font-black text-base leading-tight">
            {t('possesses')} {provider.equipment[language]}
          </span>
        </div>

        {/* Location Section */}
        <div className={`flex items-start gap-4 pt-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
             <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
             </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-gray-900 font-black text-base">
              {displayCity}
            </span>
            {provider.neighborhood && (
              <span className="text-gray-500 font-bold text-sm">
                {displayNeighborhood}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tags Section */}
      <div className={`flex flex-wrap gap-2 mb-8 ${isRTL ? 'flex-row-reverse justify-start' : 'justify-start'}`}>
        {provider.tags.map((tag, i) => (
          <span key={i} className={`bg-gray-100/80 text-gray-600 px-4 py-2 rounded-2xl text-[11px] font-black ${isRTL ? '' : 'uppercase tracking-wider'}`}>
            {tag[language]}
          </span>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="mt-auto space-y-4">
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl shadow-[0_12px_24px_rgba(37,99,235,0.25)] transition-all flex items-center justify-center gap-3 group active:scale-[0.97]">
          <span className="text-lg">{t('continueWith')} {provider.name.split(' ')[0]}</span>
          <svg className={`w-6 h-6 transition-transform ${isRTL ? 'rotate-180 group-hover:-translate-x-1.5' : 'group-hover:translate-x-1.5'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
        <button className={`w-full text-blue-600 font-black text-lg py-2 hover:bg-blue-50/50 rounded-2xl transition-all ${isRTL ? '' : 'tracking-tight'}`}>
          {t('viewProfile')}
        </button>
      </div>
      
      <div className="text-center mt-8">
        <span className="text-[10px] text-gray-200 font-black uppercase tracking-[0.4em]">{t('appName').toLowerCase()}</span>
      </div>
    </div>
  );
};

export default ServiceCard;
