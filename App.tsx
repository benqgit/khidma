// @google/genai guidelines followed: Using process.env.API_KEY directly for initialization.
import { GoogleGenAI } from "@google/genai";
import React, { useState, useMemo, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './components/LanguageContext';
import Layout from './components/Layout';
import Hero from './components/Hero';
import { CATEGORIES, TRANSLATIONS } from './constants';
import ServiceCard from './components/ServiceCard';
import ProviderRegistration from './components/ProviderRegistration';
import ServiceRequestForm from './components/ServiceRequestForm';
import ProviderProfile from './components/ProviderProfile';
import AuthModal from './components/AuthModal';
import { Provider } from './types';

const MOCK_PROVIDERS: Provider[] = [
  {
    id: '1',
    userId: 'u1',
    name: 'Mohamed Khalil',
    category: 'cleaning',
    city: 'Casablanca',
    neighborhood: 'Maarif',
    rating: 4.90,
    reviewsCount: 669,
    priceStarting: 25.50,
    phone: '0661234567',
    isVerified: true,
    isTop: true,
    isFast: true,
    isEcoFriendly: true,
    isExcellentOffer: true,
    isHighlyRequested: true,
    avatar: 'https://i.pravatar.cc/150?u=mohamed',
    portfolio: [
      'https://images.unsplash.com/photo-1584622781564-1d9876a13d00?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&q=80&w=800'
    ],
    realizedCount: 34,
    diploma: { fr: 'CAP en bio-nettoyage', ar: 'شهادة في التنظيف البيولوجي' },
    experience: { fr: '2 à 4 ans', ar: '2 إلى 4 سنوات' },
    equipment: { fr: 'Aspirateur, Produits, Karcher', ar: 'مكنسة كهربائية، مواد تنظيف، كارشر' },
    tags: [
      { fr: 'Respect des lieux', ar: 'احترام المكان' },
      { fr: 'Organisé et méthodique', ar: 'منظم ومنهجي' },
      { fr: 'Ponctualité et fiabilité', ar: 'دقة في المواعيد' }
    ],
    highlightedReview: {
      userName: 'Marion',
      rating: 5,
      comment: 'Top, je recommande',
      date: { fr: 'Il y a 16 heures', ar: 'منذ 16 ساعة' }
    },
    bio: {
      fr: 'Professionnel du nettoyage éco-responsable avec une grande attention aux détails. Je m\'engage à utiliser des produits respectueux de l\'environnement pour la santé de votre foyer.',
      ar: 'محترف تنظيف مسؤول بيئيا مع اهتمام كبير بالتفاصيل. ألتزم باستخدام منتجات صديقة للبيئة من أجل صحة منزلك.'
    }
  },
  {
    id: '2',
    userId: 'u2',
    name: 'Youssef Plomberie',
    category: 'plumbing',
    city: 'Mohammedia',
    neighborhood: 'Hay El Alia',
    rating: 4.75,
    reviewsCount: 124,
    priceStarting: 150.00,
    phone: '0671234567',
    isVerified: true,
    isTop: true,
    isFast: true,
    avatar: 'https://i.pravatar.cc/150?u=youssef',
    portfolio: [
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800'
    ],
    realizedCount: 89,
    experience: { fr: 'plus de 10 ans', ar: 'أكثر من 10 سنوات' },
    equipment: { fr: 'Outillage complet plomberie', ar: 'معدات سباكة كاملة' },
    tags: [
      { fr: 'Dépannage urgent', ar: 'إصلاح مستعجل' },
      { fr: 'Prix transparent', ar: 'أثمنة شفافة' }
    ],
    highlightedReview: {
      userName: 'Ahmed',
      rating: 5,
      comment: 'Service impeccable et rapide',
      date: { fr: 'Il y a 2 jours', ar: 'منذ يومين' }
    },
    bio: {
      fr: 'Spécialiste plomberie et chauffage. Intervention rapide pour toutes vos urgences de fuites ou d\'installations sanitaires.',
      ar: 'متخصص سباكة وتدفئة. تدخل سريع لجميع حالات الطوارئ المتعلقة بالتسربات أو التركيبات الصحية.'
    }
  },
  {
    id: '3',
    userId: 'u3',
    name: 'Karim Peinture',
    category: 'painting',
    city: 'Mohammedia',
    neighborhood: 'Sablettes',
    rating: 4.85,
    reviewsCount: 45,
    priceStarting: 80.00,
    phone: '0651234567',
    isVerified: true,
    isTop: false,
    isFast: true,
    avatar: 'https://i.pravatar.cc/150?u=karim',
    portfolio: [
      'https://images.unsplash.com/photo-1589939705384-5185138a0470?auto=format&fit=crop&q=80&w=800'
    ],
    realizedCount: 22,
    experience: { fr: '5 ans', ar: '5 سنوات' },
    equipment: { fr: 'Pinceaux, Rouleaux, Pistolet', ar: 'فرش، بكرات، مسدس صباغة' },
    tags: [
      { fr: 'Finitions propres', ar: 'لمسات نهائية نظيفة' },
      { fr: 'Conseils déco', ar: 'نصائح ديكور' }
    ],
    bio: {
      fr: 'Expert en peinture intérieure et extérieure. J\'aide mes clients à choisir les meilleures couleurs pour transformer leur espace de vie.',
      ar: 'خبير في الصباغة الداخلية والخارجية. أساعد عملائي في اختيار أفضل الألوان لتحويل مساحة معيشتهم.'
    }
  }
];

interface LandingProps {
  onJoinPro: () => void;
  onPostRequest: () => void;
  onViewProfile: (provider: Provider) => void;
}

const Landing: React.FC<LandingProps> = ({ onJoinPro, onPostRequest, onViewProfile }) => {
  const { t, language, isRTL } = useLanguage();
  
  const [searchParams, setSearchParams] = useState({
    query: '',
    city: '',
    neighborhood: '',
    category: '',
    minPrice: 0,
    maxPrice: 10000,
    minRating: 0,
    minReviews: 0
  });

  const handleSearch = (params: any) => {
    setSearchParams(params);
    const resultsSection = document.getElementById('results-section');
    if (resultsSection) {
      resultsSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCategoryClick = (catId: string) => {
    handleSearch({ 
      ...searchParams,
      query: '', 
      category: catId 
    });
  };

  const filteredProviders = useMemo(() => {
    return MOCK_PROVIDERS.filter(provider => {
      const matchCity = !searchParams.city || provider.city.toLowerCase() === searchParams.city.toLowerCase();
      const matchNeighborhood = !searchParams.neighborhood || provider.neighborhood?.toLowerCase() === searchParams.neighborhood.toLowerCase();
      const matchCat = !searchParams.category || provider.category === searchParams.category;
      const matchRating = provider.rating >= (searchParams.minRating || 0);
      const matchPrice = provider.priceStarting >= (searchParams.minPrice || 0) && provider.priceStarting <= (searchParams.maxPrice || 10000);
      const matchReviews = provider.reviewsCount >= (searchParams.minReviews || 0);
      const q = searchParams.query.toLowerCase().trim();
      let matchQuery = true;
      if (q) {
        const providerCat = CATEGORIES.find(c => c.id === provider.category);
        matchQuery = 
          provider.name.toLowerCase().includes(q) ||
          provider.bio.fr.toLowerCase().includes(q) ||
          provider.bio.ar.toLowerCase().includes(q) ||
          providerCat?.label.fr.toLowerCase().includes(q) ||
          providerCat?.label.ar.toLowerCase().includes(q);
      }
      return matchCity && matchNeighborhood && matchCat && matchRating && matchPrice && matchReviews && matchQuery;
    }).sort((a, b) => b.rating - a.rating);
  }, [searchParams]);

  return (
    <div className="bg-white">
      <Hero onSearch={handleSearch} onPostRequest={onPostRequest} currentFilters={searchParams} />
      
      {/* Popular Categories */}
      <section className="py-12 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className={`mb-8 ${isRTL ? 'text-right' : 'text-left'}`}>
            <h2 className="text-2xl font-black text-gray-900 mb-2">{t('popularCategories')}</h2>
            <div className="h-1 w-12 bg-blue-600 rounded-full"></div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {CATEGORIES.map((cat) => (
              <button 
                key={cat.id} 
                onClick={() => handleCategoryClick(cat.id)} 
                className={`group flex flex-col items-center p-4 bg-white rounded-2xl border transition-all ${searchParams.category === cat.id ? 'border-blue-500 shadow-md ring-4 ring-blue-50' : 'border-gray-100 hover:border-blue-200'}`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-3 ${cat.color} group-hover:scale-110 transition-transform`}>
                  {cat.icon}
                </div>
                <span className="text-sm font-bold text-gray-700 text-center">{cat.label[language]}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section id="results-section" className="py-20 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4">
          {filteredProviders.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
              {filteredProviders.map((provider) => (
                <ServiceCard 
                  key={provider.id} 
                  provider={provider} 
                  onViewProfile={() => onViewProfile(provider)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-white rounded-[3rem] shadow-sm border-2 border-dashed border-gray-100">
              <h3 className="text-2xl font-black text-gray-900 mb-4">{t('noResults')}</h3>
              <button 
                onClick={() => handleSearch({
                  query: '', city: '', neighborhood: '', category: '',
                  minPrice: 0, maxPrice: 10000, minRating: 0, minReviews: 0
                })} 
                className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-black active:scale-95 transition-all"
              >
                {language === 'fr' ? 'Réinitialiser tous les filtres' : 'إعادة ضبط كل الفلاتر'}
              </button>
            </div>
          )}
        </div>
      </section>

      <section id="provide-section" className="py-24 bg-blue-900 text-white scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-black mb-6">{t('joinProTitle')}</h2>
          <p className="text-xl text-blue-100 mb-10">{t('joinProSubtitle')}</p>
          {/* Fix: Using onJoinPro instead of handleJoinPro which was not available in this scope */}
          <button onClick={onJoinPro} className="bg-white text-blue-900 px-10 py-5 rounded-2xl font-black text-lg hover:bg-blue-50 transition-all">{t('joinProCTA')}</button>
        </div>
      </section>
    </div>
  );
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'landing' | 'registration' | 'request-form' | 'profile-view'>('landing');
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [nextAction, setNextAction] = useState<{view: string, data?: any} | null>(null);

  const handleJoinPro = () => {
    if (currentUser) setCurrentView('registration');
    else { setAuthInitialMode('register'); setNextAction({view: 'registration'}); setIsAuthModalOpen(true); }
  };

  const handlePostRequest = () => {
    if (currentUser) setCurrentView('request-form');
    else { setAuthInitialMode('login'); setNextAction({view: 'request-form'}); setIsAuthModalOpen(true); }
  };

  const handleViewProfile = (provider: Provider) => {
    setSelectedProvider(provider);
    setCurrentView('profile-view');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (user: any) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);
    if (nextAction?.view === 'registration') setCurrentView('registration');
    else if (nextAction?.view === 'request-form') setCurrentView('request-form');
    else if (nextAction?.view === 'profile-view') {
      setSelectedProvider(nextAction.data);
      setCurrentView('profile-view');
    }
    setNextAction(null);
  };

  return (
    <LanguageProvider>
      <Layout 
        onLogin={() => { setAuthInitialMode('login'); setIsAuthModalOpen(true); }} 
        onRegister={() => { setAuthInitialMode('register'); setIsAuthModalOpen(true); }} 
        currentUser={currentUser}
        onLogout={() => { setCurrentUser(null); setCurrentView('landing'); }}
      >
        {currentView === 'landing' ? (
          <Landing onJoinPro={handleJoinPro} onPostRequest={handlePostRequest} onViewProfile={handleViewProfile} />
        ) : currentView === 'registration' ? (
          <ProviderRegistration currentUser={currentUser} onComplete={() => setCurrentView('landing')} />
        ) : currentView === 'request-form' ? (
          <ServiceRequestForm onCancel={() => setCurrentView('landing')} onSubmit={(data) => { console.log(data); setCurrentView('landing'); alert(TRANSLATIONS[document.documentElement.lang as 'fr' | 'ar'].requestSuccess); }} />
        ) : (
          <ProviderProfile 
            provider={selectedProvider!} 
            currentUser={currentUser}
            onBack={() => setCurrentView('landing')} 
            onLoginRequired={() => {
              setAuthInitialMode('login');
              setNextAction({view: 'profile-view', data: selectedProvider});
              setIsAuthModalOpen(true);
            }}
            onDiscuss={() => {
              // Optionnel: logic supplémentaire lors du clic sur Continuer
            }}
          />
        )}
        
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} onSuccess={handleAuthSuccess} initialMode={authInitialMode} />
      </Layout>
    </LanguageProvider>
  );
};

export default App;
