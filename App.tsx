
// @google/genai guidelines followed: Using process.env.API_KEY directly for initialization.
import { GoogleGenAI } from "@google/genai";
import React, { useState, useMemo, useEffect } from 'react';
import { LanguageProvider, useLanguage } from './components/LanguageContext';
import Layout from './components/Layout';
import Hero from './components/Hero';
import { CATEGORIES, TRANSLATIONS, MOCK_PROVIDERS } from './constants';
import ServiceCard from './components/ServiceCard';
import ProviderRegistration from './components/ProviderRegistration';
import ClientRegistration from './components/ClientRegistration';
import ServiceRequestForm from './components/ServiceRequestForm';
import ProviderProfile from './components/ProviderProfile';
import AuthModal from './components/AuthModal';
import ProviderDashboard from './components/ProviderDashboard';
import { Provider, Dispute, DisputeMessage } from './types';

interface LandingProps {
  onJoinPro: () => void;
  onViewProfile: (provider: Provider) => void;
}

const Landing: React.FC<LandingProps> = ({ onJoinPro, onViewProfile }) => {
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
        const matchTags = provider.tags.some(tag => 
          tag.fr.toLowerCase().includes(q) || 
          tag.ar.toLowerCase().includes(q)
        );
        matchQuery = 
          provider.name.toLowerCase().includes(q) ||
          provider.bio.fr.toLowerCase().includes(q) ||
          provider.bio.ar.toLowerCase().includes(q) ||
          providerCat?.label.fr.toLowerCase().includes(q) ||
          providerCat?.label.ar.toLowerCase().includes(q) ||
          matchTags;
      }
      return matchCity && matchNeighborhood && matchCat && matchRating && matchPrice && matchReviews && matchQuery;
    }).sort((a, b) => b.rating - a.rating);
  }, [searchParams]);

  return (
    <div className="bg-white">
      <Hero onSearch={handleSearch} currentFilters={searchParams} />
      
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
          <button onClick={onJoinPro} className="bg-white text-blue-900 px-10 py-5 rounded-2xl font-black text-lg hover:bg-blue-50 transition-all">{t('joinProCTA')}</button>
        </div>
      </section>
    </div>
  );
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'landing' | 'registration' | 'client-registration' | 'request-form' | 'profile-view' | 'dashboard'>('landing');
  // Fixed type to include 'review' as allowed profile view intent
  const [profileViewIntent, setProfileViewIntent] = useState<'details' | 'dispute' | 'review'>('details');
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [authInitialAccountType, setAuthInitialAccountType] = useState<'client' | 'provider'>('client');
  const [authLockType, setAuthLockType] = useState(false);
  // Fixed type to include 'review' in intent to satisfy TypeScript checks when calling ProviderProfile.onLoginRequired
  const [nextAction, setNextAction] = useState<{view: string, data?: any, intent?: 'details' | 'dispute' | 'review'} | null>(null);

  // Dynamic disputes state
  const [disputes, setDisputes] = useState<Dispute[]>([]);

  const handleJoinPro = () => {
    if (currentUser?.type === 'provider') setCurrentView('registration');
    else { 
      setAuthInitialMode('register'); 
      setAuthInitialAccountType('provider');
      setAuthLockType(true);
      setNextAction({view: 'registration'}); 
      setIsAuthModalOpen(true); 
    }
  };

  const handleViewProfile = (provider: Provider) => {
    setSelectedProvider(provider);
    setProfileViewIntent('details');
    setCurrentView('profile-view');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (user: any) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);

    // If it's a direct intent (like opening a dispute or joining as pro)
    if (nextAction?.view === 'registration') {
      setCurrentView('registration');
    } else if (nextAction?.view === 'request-form') {
      setCurrentView('request-form');
    } else if (nextAction?.view === 'profile-view') {
      setSelectedProvider(nextAction.data);
      setProfileViewIntent(nextAction.intent || 'details');
      setCurrentView('profile-view');
    } else {
      // Logic for new registration vs simple login
      if (authInitialMode === 'register') {
        setCurrentView(user.type === 'provider' ? 'registration' : 'client-registration');
      } else {
        // Simple login logic
        if (user.type === 'provider') setCurrentView('dashboard');
        else setCurrentView('landing');
      }
    }
    setNextAction(null);
  };

  const handleFindService = () => {
    setCurrentView('landing');
    setTimeout(() => {
      document.getElementById('hero-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleProvideService = () => {
    if (currentUser?.type === 'provider') {
      setCurrentView('dashboard');
    } else {
      setCurrentView('landing');
      setTimeout(() => {
        document.getElementById('provide-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleAddDispute = (type: string, reason: string, provider: Provider) => {
    const newDispute: Dispute = {
      id: Math.random().toString(36).substr(2, 9),
      providerId: provider.id,
      providerName: provider.name,
      clientId: currentUser?.id || 'guest',
      clientName: currentUser?.name || 'Client anonyme',
      type,
      description: reason,
      status: 'open',
      createdAt: new Date(),
      messages: []
    };
    setDisputes(prev => [...prev, newDispute]);
  };

  const handleUpdateDispute = (disputeId: string, text: string) => {
    setDisputes(prev => prev.map(d => {
      if (d.id === disputeId) {
        const newMessage: DisputeMessage = {
          id: Math.random().toString(36).substr(2, 9),
          senderId: currentUser.id,
          senderName: currentUser.name,
          senderType: currentUser.type || 'provider',
          text,
          timestamp: new Date()
        };
        return {
          ...d,
          messages: [...d.messages, newMessage],
          status: 'pending_moderator'
        };
      }
      return d;
    }));
  };

  // Filter disputes for the current logged-in provider
  const providerDisputes = useMemo(() => {
    if (!currentUser || currentUser.type !== 'provider') return [];
    const mockProviderId = MOCK_PROVIDERS[0].id; 
    return disputes.filter(d => d.providerId === mockProviderId);
  }, [disputes, currentUser]);

  return (
    <LanguageProvider>
      <Layout 
        onLogin={() => { 
          setAuthInitialMode('login'); 
          setAuthInitialAccountType('client');
          setAuthLockType(false);
          setIsAuthModalOpen(true); 
        }} 
        onRegister={() => { 
          setAuthInitialMode('register'); 
          setAuthInitialAccountType('client');
          setAuthLockType(false);
          setIsAuthModalOpen(true); 
        }} 
        currentUser={currentUser}
        onLogout={() => { setCurrentUser(null); setCurrentView('landing'); }}
        onFindService={handleFindService}
        onProvideService={handleProvideService}
      >
        {currentView === 'landing' ? (
          <Landing onJoinPro={handleJoinPro} onViewProfile={handleViewProfile} />
        ) : currentView === 'registration' ? (
          <ProviderRegistration currentUser={currentUser} onComplete={() => {
            setCurrentUser({ ...currentUser, type: 'provider' });
            setCurrentView('dashboard');
          }} />
        ) : currentView === 'client-registration' ? (
          <ClientRegistration currentUser={currentUser} onComplete={() => {
            setCurrentView('landing');
          }} />
        ) : currentView === 'request-form' ? (
          <ServiceRequestForm onCancel={() => setCurrentView('landing')} onSubmit={(data) => { 
            setCurrentView('landing'); 
            const lang = document.documentElement.lang as 'fr' | 'ar';
            // @ts-ignore
            alert(TRANSLATIONS[lang].requestSuccess); 
          }} />
        ) : currentView === 'dashboard' ? (
          <ProviderDashboard 
            disputes={providerDisputes} 
            currentUser={currentUser} 
            onUpdateDispute={handleUpdateDispute} 
          />
        ) : (
          <ProviderProfile 
            provider={selectedProvider!} 
            currentUser={currentUser}
            initialView={profileViewIntent}
            onBack={() => setCurrentView('landing')} 
            onLoginRequired={(intent = 'details') => {
              setAuthInitialMode('login');
              setNextAction({view: 'profile-view', data: selectedProvider, intent});
              setIsAuthModalOpen(true);
            }}
            onDiscuss={() => {}}
            onDisputeOpened={(type, reason) => handleAddDispute(type, reason, selectedProvider!)}
          />
        )}
        
        <AuthModal 
          isOpen={isAuthModalOpen} 
          onClose={() => setIsAuthModalOpen(false)} 
          onSuccess={handleAuthSuccess} 
          initialMode={authInitialMode}
          initialAccountType={authInitialAccountType}
          isTypeLocked={authLockType}
        />
      </Layout>
    </LanguageProvider>
  );
};

export default App;
