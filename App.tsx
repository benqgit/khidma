
// @google/genai guidelines followed: Using process.env.API_KEY directly for initialization.
import React, { useState, useMemo, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './components/LanguageContext';
import Layout from './components/Layout';
import Hero from './components/Hero';
// Fix: Import TRANSLATIONS which was missing and causing a reference error.
import { CATEGORIES, TRANSLATIONS } from './constants';
import ServiceCard from './components/ServiceCard';
import ProviderRegistration from './components/ProviderRegistration';
import ServiceRequestForm from './components/ServiceRequestForm';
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
    isVerified: true,
    isTop: true,
    isFast: true,
    isEcoFriendly: true,
    isExcellentOffer: true,
    isHighlyRequested: true,
    avatar: 'https://i.pravatar.cc/150?u=mohamed',
    portfolio: ['https://picsum.photos/seed/work1/400/300'],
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
      fr: 'Professionnel du nettoyage éco-responsable.',
      ar: 'محترف تنظيف مسؤول بيئيا.'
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
    isVerified: true,
    isTop: true,
    isFast: true,
    avatar: 'https://i.pravatar.cc/150?u=youssef',
    portfolio: ['https://picsum.photos/seed/work2/400/300'],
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
      fr: 'Spécialiste plomberie et chauffage.',
      ar: 'متخصص سباكة وتدفئة.'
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
    isVerified: true,
    isTop: false,
    isFast: true,
    avatar: 'https://i.pravatar.cc/150?u=karim',
    portfolio: ['https://picsum.photos/seed/paint/400/300'],
    realizedCount: 22,
    experience: { fr: '5 ans', ar: '5 سنوات' },
    equipment: { fr: 'Pinceaux, Rouleaux, Pistolet', ar: 'فرش، بكرات، مسدس صباغة' },
    tags: [
      { fr: 'Finitions propres', ar: 'لمسات نهائية نظيفة' },
      { fr: 'Conseils déco', ar: 'نصائح ديكور' }
    ],
    bio: {
      fr: 'Expert en peinture intérieure et extérieure.',
      ar: 'خبير في الصباغة الداخلية والخارجية.'
    }
  }
];

interface LandingProps {
  onJoinPro: () => void;
  onPostRequest: () => void;
}

const Landing: React.FC<LandingProps> = ({ onJoinPro, onPostRequest }) => {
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
                <ServiceCard key={provider.id} provider={provider} />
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
          <button onClick={onJoinPro} className="bg-white text-blue-900 px-10 py-5 rounded-2xl font-black text-lg hover:bg-blue-50 transition-all">{t('joinProCTA')}</button>
        </div>
      </section>
    </div>
  );
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'landing' | 'registration' | 'request-form'>('landing');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [nextAction, setNextAction] = useState<string | null>(null);

  const handleJoinPro = () => {
    if (currentUser) setCurrentView('registration');
    else { setAuthInitialMode('register'); setNextAction('registration'); setIsAuthModalOpen(true); }
  };

  const handlePostRequest = () => {
    if (currentUser) setCurrentView('request-form');
    else { setAuthInitialMode('login'); setNextAction('request-form'); setIsAuthModalOpen(true); }
  };

  const handleAuthSuccess = (user: any) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);
    if (nextAction === 'registration') setCurrentView('registration');
    else if (nextAction === 'request-form') setCurrentView('request-form');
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
          <Landing onJoinPro={handleJoinPro} onPostRequest={handlePostRequest} />
        ) : currentView === 'registration' ? (
          <ProviderRegistration currentUser={currentUser} onComplete={() => setCurrentView('landing')} />
        ) : (
          <ServiceRequestForm onCancel={() => setCurrentView('landing')} onSubmit={(data) => { console.log(data); setCurrentView('landing'); alert(TRANSLATIONS[document.documentElement.lang as 'fr' | 'ar'].requestSuccess); }} />
        )}
        
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} onSuccess={handleAuthSuccess} initialMode={authInitialMode} />
      </Layout>
    </LanguageProvider>
  );
};

export default App;
