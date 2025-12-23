
import React from 'react';
import { Provider } from '../types';
import { useLanguage } from './LanguageContext';
import { CATEGORIES, CITIES_DATA } from '../constants';
import WhatsAppButton from './WhatsAppButton';

interface ServiceCardProps {
  provider: Provider;
  onViewProfile?: () => void;
}

const ServiceCard: React.FC<ServiceCardProps> = ({ provider, onViewProfile }) => {
  const { t, language, isRTL } = useLanguage();

  const categoryData = CATEGORIES.find(c => c.id === provider.category);
  const categoryLabel = categoryData ? categoryData.label[language] : '';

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

  const displayExperience = `${provider.experience[language]} ${t('yearsExperience')}`;

  return (
    <div className={`bg-white rounded-[3rem] shadow-[0_10px_60px_rgba(0,0,0,0.05)] border border-gray-100 p-8 flex flex-col h-full hover:shadow-[0_20px_80px_rgba(0,0,0,0.1)] transition-all duration-500 group/card ${isRTL ? 'text-right' : 'text-left'}`}>
      
      {/* Top Header Section */}
      <div className={`flex items-start gap-5 mb-8 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className="relative shrink-0">
          <img 
            src={provider.avatar} 
            alt={provider.name} 
            className="w-24 h-24 rounded-full object-cover border-[8px] border-indigo-50 shadow-sm"
          />
          {provider.isVerified && (
            <div className={`absolute -bottom-1 bg-white rounded-full p-1 shadow-md ${isRTL ? '-left-1' : '-right-1'}`}>
              <div className="bg-blue-600 rounded-full p-1.5">
                <svg className="w-3.5 h-3.5 text-white fill-current" viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0 pt-2">
          <div className="flex flex-col mb-2">
            <h3 className="font-black text-2xl text-gray-900 tracking-tight truncate mb-1">{provider.name}</h3>
            <span className={`text-blue-600 font-black text-[10px] uppercase tracking-widest`}>
              {categoryLabel}
            </span>
          </div>
          <div className={`flex items-center gap-1.5 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
            <span className="text-yellow-400 text-lg">★</span>
            <span className="font-black text-gray-900 text-base">{provider.rating.toFixed(2)}</span>
            <span className="text-xs text-gray-400 font-bold">({provider.reviewsCount} {t('reviews')})</span>
          </div>
        </div>
      </div>

      {/* Info List Section */}
      <div className="bg-gray-50/40 rounded-[2.5rem] p-7 mb-8 space-y-5 border border-gray-100/50">
        <div className={`flex items-start gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shrink-0 shadow-sm">
             <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
             </svg>
          </div>
          <span className="text-gray-700 font-black text-sm leading-tight pt-2">
            {t('possesses')} {provider.equipment[language]}
          </span>
        </div>

        <div className={`flex items-start gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shrink-0 shadow-sm">
             <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
             </svg>
          </div>
          <div className="flex flex-col pt-1">
            <span className="text-gray-900 font-black text-sm">{displayCity}</span>
            <span className="text-gray-500 font-bold text-xs">{displayNeighborhood}</span>
          </div>
        </div>
      </div>

      {/* Tags Section */}
      <div className={`flex flex-wrap gap-2 mb-10 ${isRTL ? 'flex-row-reverse justify-start' : 'justify-start'}`}>
        {provider.tags.map((tag, i) => (
          <span key={i} className={`bg-white text-gray-500 px-4 py-2 rounded-xl text-[10px] font-black border border-gray-50 shadow-sm uppercase tracking-wider`}>
            {tag[language]}
          </span>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="mt-auto space-y-5 text-center">
        <button 
          onClick={onViewProfile}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-6 rounded-2xl shadow-[0_12px_30px_rgba(37,99,235,0.2)] transition-all flex items-center justify-center gap-3 active:scale-[0.97]"
        >
          <span className="text-lg">{t('continueWith')} {provider.name.split(' ')[0]}</span>
          <svg className={`w-6 h-6 ${isRTL ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
        <button 
          onClick={onViewProfile}
          className={`inline-block text-blue-600 font-black text-lg hover:underline underline-offset-8 transition-all`}
        >
          {t('viewProfile')}
        </button>
      </div>
    </div>
  );
};

export default ServiceCard;
