
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useLanguage } from './LanguageContext';
import { CITIES_DATA, CATEGORIES, SUB_SERVICES, MOCK_PROVIDERS } from '../constants';

interface HeroProps {
  onSearch: (filters: { 
    query: string; 
    city: string; 
    neighborhood: string; 
    category: string;
    minPrice: number;
    maxPrice: number;
    minRating: number;
    minReviews: number;
  }) => void;
  onPostRequest: () => void;
  currentFilters?: {
    query: string;
    city: string;
    neighborhood: string;
    category: string;
    minPrice: number;
    maxPrice: number;
    minRating: number;
    minReviews: number;
  };
}

interface Suggestion {
  label: string;
  categoryId: string;
  type: 'category' | 'service' | 'keyword';
}

const Hero: React.FC<HeroProps> = ({ onSearch, onPostRequest, currentFilters }) => {
  const { t, language, isRTL } = useLanguage();
  const [query, setQuery] = useState(currentFilters?.query || '');
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const suggestionRef = useRef<HTMLDivElement>(null);
  
  // States for search filters
  const [city, setCity] = useState(currentFilters?.city || '');
  const [neighborhood, setNeighborhood] = useState(currentFilters?.neighborhood || '');
  const [category, setCategory] = useState(currentFilters?.category || '');
  const [minPrice, setMinPrice] = useState(currentFilters?.minPrice || 0);
  const [maxPrice, setMaxPrice] = useState(currentFilters?.maxPrice || 10000);
  const [minRating, setMinRating] = useState(currentFilters?.minRating || 0);
  const [minReviews, setMinReviews] = useState(currentFilters?.minReviews || 0);

  // Sync state with props
  useEffect(() => {
    if (currentFilters) {
      setQuery(currentFilters.query);
      setCity(currentFilters.city);
      setNeighborhood(currentFilters.neighborhood);
      setCategory(currentFilters.category);
      setMinPrice(currentFilters.minPrice);
      setMaxPrice(currentFilters.maxPrice);
      setMinRating(currentFilters.minRating);
      setMinReviews(currentFilters.minReviews);
    }
  }, [currentFilters]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const availableNeighborhoods = useMemo(() => {
    if (!city) return [];
    const cityData = CITIES_DATA.find(c => c.fr === city);
    return cityData ? cityData.neighborhoods : [];
  }, [city]);

  const suggestions = useMemo((): Suggestion[] => {
    if (!query.trim() || query.length < 1) return [];
    const lowerQuery = query.toLowerCase().trim();
    const result: Suggestion[] = [];
    const addedLabels = new Set<string>();
    
    // 1. Categories
    CATEGORIES.forEach(cat => {
      const labelFr = cat.label.fr.toLowerCase();
      const labelAr = cat.label.ar.toLowerCase();
      if (labelFr.includes(lowerQuery) || labelAr.includes(lowerQuery)) {
        const label = cat.label[language];
        if (!addedLabels.has(label)) {
          result.push({ label, categoryId: cat.id, type: 'category' });
          addedLabels.add(label);
        }
      }
    });

    // 2. Sub-services
    Object.entries(SUB_SERVICES).forEach(([catId, services]) => {
      services.forEach(service => {
        const labelFr = service.fr.toLowerCase();
        const labelAr = service.ar.toLowerCase();
        if (labelFr.includes(lowerQuery) || labelAr.includes(lowerQuery)) {
          const label = service[language];
          if (!addedLabels.has(label)) {
            result.push({ label, categoryId: catId, type: 'service' });
            addedLabels.add(label);
          }
        }
      });
    });

    // 3. Tags & Keywords from Bios
    MOCK_PROVIDERS.forEach(provider => {
      // Tags
      provider.tags.forEach(tag => {
        const tFr = tag.fr.toLowerCase();
        const tAr = tag.ar.toLowerCase();
        if (tFr.includes(lowerQuery) || tAr.includes(lowerQuery)) {
          const label = tag[language];
          if (!addedLabels.has(label)) {
            result.push({ label, categoryId: provider.category, type: 'keyword' });
            addedLabels.add(label);
          }
        }
      });

      // Bio keywords (simple extraction)
      const bioText = (provider.bio.fr + " " + provider.bio.ar).toLowerCase();
      if (bioText.includes(lowerQuery)) {
        // Find specific phrases or words around the query if it's significant
        // For simplicity, we suggest the tag if it's more specific, or just highlight that we search in bios
      }
    });

    return result.slice(0, 10);
  }, [query, language]);

  const handleReset = () => {
    setQuery('');
    setCity('');
    setNeighborhood('');
    setCategory('');
    setMinPrice(0);
    setMaxPrice(10000);
    setMinRating(0);
    setMinReviews(0);
    onSearch({
      query: '',
      city: '',
      neighborhood: '',
      category: '',
      minPrice: 0,
      maxPrice: 10000,
      minRating: 0,
      minReviews: 0
    });
  };

  const handleCityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCity = e.target.value;
    setCity(newCity);
    setNeighborhood('');
  };

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onSearch({ query, city, neighborhood, category, minPrice, maxPrice, minRating, minReviews });
    setShowSuggestions(false);
    setIsFiltersOpen(false);
  };

  const handleSelectSuggestion = (suggestion: Suggestion) => {
    setQuery(suggestion.label);
    if (suggestion.type !== 'keyword') {
      setCategory(suggestion.categoryId);
    }
    setShowSuggestions(false);
    onSearch({ 
      query: suggestion.label, 
      city, 
      neighborhood, 
      category: suggestion.type !== 'keyword' ? suggestion.categoryId : category,
      minPrice, maxPrice, minRating, minReviews
    });
  };

  return (
    <div id="hero-section" className="relative bg-white text-gray-900 overflow-visible pt-12 pb-16 md:pt-20 md:pb-24 border-b border-gray-100 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 relative z-10 text-center">
        <h1 className="text-3xl md:text-5xl font-black mb-4 leading-tight text-gray-900">
          {t('heroTitle')}
        </h1>
        <p className="text-base md:text-xl text-gray-500 mb-10 max-w-2xl mx-auto font-medium">
          {t('heroSubtitle')}
        </p>

        <div className={`flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button 
            onClick={onPostRequest}
            className="flex items-center gap-3 bg-blue-100 text-blue-700 px-8 py-4 rounded-2xl font-black text-sm hover:bg-blue-200 transition-all active:scale-95 group"
          >
            <span className="text-xl">📣</span>
            {t('heroActionRequest')}
          </button>
          <div className="text-gray-300 font-bold hidden sm:block">|</div>
          <button 
            onClick={handleReset}
            className="text-gray-400 font-black text-xs uppercase tracking-widest hover:text-red-500 transition-colors"
          >
            {t('clearAll')}
          </button>
        </div>

        <div className="max-w-7xl mx-auto">
          <form onSubmit={handleSearch} className="relative">
            <div className={`flex flex-col xl:flex-row items-stretch bg-white rounded-[2.5rem] border ${shouldAnimate ? 'border-blue-500 shadow-[0_0_30px_rgba(59,130,246,0.3)] ring-4 ring-blue-50' : 'border-gray-200 shadow-[0_8px_40px_rgba(0,0,0,0.06)]'} overflow-visible transition-all duration-500 ${isRTL ? 'xl:flex-row-reverse' : ''}`}>
              
              {/* Search Query & Autocomplete */}
              <div ref={suggestionRef} className={`flex-[2] flex items-center px-6 py-4 border-b xl:border-b-0 ${isRTL ? 'xl:border-s' : 'xl:border-e'} border-gray-100 group min-w-0 relative`}>
                <div className={`flex items-center w-full gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <svg className="w-5 h-5 text-gray-400 group-focus-within:text-blue-600 shrink-0 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input 
                    type="text" 
                    value={query} 
                    onChange={(e) => { setQuery(e.target.value); setShowSuggestions(true); }} 
                    onFocus={() => setShowSuggestions(true)} 
                    placeholder={t('searchPlaceholder')} 
                    className={`w-full text-gray-800 focus:outline-none font-bold text-lg placeholder:text-gray-400 placeholder:font-medium bg-transparent ${isRTL ? 'text-right' : 'text-left'}`} 
                    autoComplete="off" 
                  />
                </div>
                {showSuggestions && suggestions.length > 0 && (
                  <div className={`absolute top-[105%] left-0 right-0 bg-white border border-gray-100 shadow-[0_15px_50px_rgba(0,0,0,0.15)] rounded-[2rem] z-[100] overflow-hidden ${isRTL ? 'text-right' : 'text-left'}`}>
                    <div className="py-2">
                      {suggestions.map((suggestion, idx) => (
                        <button key={idx} type="button" onClick={() => handleSelectSuggestion(suggestion)} className={`w-full px-6 py-4 hover:bg-blue-50 flex items-center gap-4 transition-all border-b border-gray-50 last:border-0 group/item ${isRTL ? 'flex-row-reverse' : ''}`}>
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${suggestion.type === 'category' ? 'bg-blue-100 text-blue-600' : suggestion.type === 'service' ? 'bg-gray-100 text-gray-600 group-hover/item:bg-blue-600 group-hover/item:text-white' : 'bg-orange-50 text-orange-600'}`}>
                            {suggestion.type === 'category' ? '📁' : suggestion.type === 'service' ? '🔧' : '🏷️'}
                          </div>
                          <div className={`flex flex-col flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <span className="font-black text-gray-800 text-base">{suggestion.label}</span>
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-0.5">
                              {suggestion.type === 'category' ? t('allCategories') : suggestion.type === 'service' ? CATEGORIES.find(c => c.id === suggestion.categoryId)?.label[language] : t('skills')}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Category Filter */}
              <div className={`flex-1 flex items-center px-6 py-4 border-b xl:border-b-0 ${isRTL ? 'xl:border-s' : 'xl:border-e'} border-gray-100 relative group min-w-0`}>
                <div className={`flex items-center w-full gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div className="text-blue-600 shrink-0">📁</div>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className={`w-full bg-transparent text-gray-800 font-bold focus:outline-none appearance-none cursor-pointer truncate ${isRTL ? 'text-right pr-2' : 'text-left pl-2'}`}>
                    <option value="">{t('allCategories')}</option>
                    {CATEGORIES.map(cat => <option key={cat.id} value={cat.id}>{cat.label[language]}</option>)}
                  </select>
                </div>
              </div>

              {/* City Filter */}
              <div className={`flex-1 flex items-center px-6 py-4 border-b xl:border-b-0 ${isRTL ? 'xl:border-s' : 'xl:border-e'} border-gray-100 relative group min-w-0`}>
                <div className={`flex items-center w-full gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div className="text-gray-900 shrink-0">📍</div>
                  <select value={city} onChange={handleCityChange} className={`w-full bg-transparent text-gray-800 font-bold focus:outline-none appearance-none cursor-pointer truncate ${isRTL ? 'text-right pr-2' : 'text-left pl-2'}`}>
                    <option value="">{t('cities')}</option>
                    {CITIES_DATA.map(c => <option key={c.fr} value={c.fr}>{c[language]}</option>)}
                  </select>
                </div>
              </div>

              {/* Neighborhood Filter (Dynamic) */}
              <div className={`flex-1 flex items-center px-6 py-4 border-b xl:border-b-0 ${isRTL ? 'xl:border-s' : 'xl:border-e'} border-gray-100 relative group min-w-0`}>
                <div className={`flex items-center w-full gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div className="text-gray-400 shrink-0">🏙️</div>
                  <select 
                    value={neighborhood} 
                    onChange={(e) => setNeighborhood(e.target.value)} 
                    disabled={!city}
                    className={`w-full bg-transparent text-gray-800 font-bold focus:outline-none appearance-none cursor-pointer truncate disabled:opacity-30 ${isRTL ? 'text-right pr-2' : 'text-left pl-2'}`}
                  >
                    <option value="">{t('allNeighborhoods')}</option>
                    {availableNeighborhoods.map(n => <option key={n.fr} value={n.fr}>{n[language]}</option>)}
                  </select>
                </div>
              </div>

              {/* Search Buttons */}
              <div className={`p-2 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <button 
                  type="button" 
                  onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                  className={`p-4 rounded-2xl transition-all ${isFiltersOpen ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'}`}
                >
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                </button>
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black px-10 py-4 rounded-2xl transition-all shadow-xl active:scale-95 whitespace-nowrap">
                  {t('searchBtn')}
                </button>
              </div>
            </div>

            {/* Collapsible Advanced Filters */}
            {isFiltersOpen && (
              <div className="absolute top-[105%] left-0 right-0 bg-white border border-gray-100 shadow-[0_20px_60px_rgba(0,0,0,0.1)] rounded-[2.5rem] p-8 z-50 animate-in slide-in-from-top-4 duration-300">
                <div className={`grid grid-cols-1 md:grid-cols-4 gap-8 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  
                  {/* Budget Min */}
                  <div className="space-y-3">
                    <label className={`text-[10px] font-black text-gray-400 uppercase tracking-widest block px-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('budgetMinLabel')}</label>
                    <input 
                      type="number" 
                      value={minPrice} 
                      onChange={(e) => setMinPrice(Number(e.target.value))} 
                      className={`w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-blue-500 focus:bg-white outline-none font-bold transition-all ${isRTL ? 'text-right' : 'text-left'}`} 
                      placeholder="0"
                    />
                  </div>

                  {/* Budget Max */}
                  <div className="space-y-3">
                    <label className={`text-[10px] font-black text-gray-400 uppercase tracking-widest block px-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('budgetMaxLabel')}</label>
                    <input 
                      type="number" 
                      value={maxPrice} 
                      onChange={(e) => setMaxPrice(Number(e.target.value))} 
                      className={`w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-blue-500 focus:bg-white outline-none font-bold transition-all ${isRTL ? 'text-right' : 'text-left'}`} 
                      placeholder="10000"
                    />
                  </div>

                  {/* Rating Min */}
                  <div className="space-y-3">
                    <label className={`text-[10px] font-black text-gray-400 uppercase tracking-widest block px-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('ratingMinLabel')}</label>
                    <select 
                      value={minRating} 
                      onChange={(e) => setMinRating(Number(e.target.value))}
                      className={`w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-blue-500 focus:bg-white outline-none font-bold transition-all appearance-none cursor-pointer ${isRTL ? 'text-right' : 'text-left'}`}
                    >
                      <option value="0">{t('allRatings')}</option>
                      <option value="3">3+ ★</option>
                      <option value="4">4+ ★</option>
                      <option value="4.5">4.5+ ★</option>
                    </select>
                  </div>

                  {/* Reviews Min */}
                  <div className="space-y-3">
                    <label className={`text-[10px] font-black text-gray-400 uppercase tracking-widest block px-2 ${isRTL ? 'text-right' : 'text-left'}`}>{t('reviewsMinLabel')}</label>
                    <input 
                      type="number" 
                      value={minReviews} 
                      onChange={(e) => setMinReviews(Number(e.target.value))} 
                      className={`w-full p-4 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-blue-500 focus:bg-white outline-none font-bold transition-all ${isRTL ? 'text-right' : 'text-left'}`} 
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className={`mt-8 pt-6 border-t border-gray-100 flex justify-end gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                   <button 
                    type="button" 
                    onClick={handleReset}
                    className="px-6 py-3 rounded-xl font-bold text-gray-400 hover:text-red-500 transition-colors"
                   >
                     {t('clearAll')}
                   </button>
                   <button 
                    type="button" 
                    onClick={() => handleSearch()}
                    className="bg-blue-600 text-white px-8 py-3 rounded-xl font-black shadow-lg shadow-blue-100 active:scale-95 transition-all"
                   >
                     {t('applyFilters')}
                   </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Hero;
