
import React, { useState } from 'react';
import { useLanguage } from './LanguageContext';
import { TRANSLATIONS } from '../constants';

interface LayoutProps {
  children: React.ReactNode;
  onLogin: () => void;
  onRegister: () => void;
  currentUser?: any;
  onLogout?: () => void;
  onFindService?: () => void;
  onProvideService?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  onLogin, 
  onRegister, 
  currentUser, 
  onLogout,
  onFindService,
  onProvideService
}) => {
  const { language, toggleLanguage, t, isRTL } = useLanguage();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleNavClick = (callback?: () => void) => {
    if (callback) callback();
    setIsMenuOpen(false);
  };

  // Condition to show "Proposer mes services"
  const showProvideService = !currentUser || currentUser.type === 'provider';

  return (
    <div className={`min-h-screen flex flex-col ${isRTL ? 'font-arabic' : ''}`}>
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => handleNavClick(onFindService)}
                className="text-2xl font-bold text-blue-800 tracking-tight flex items-center gap-2"
              >
                <span className="text-blue-600">🇲🇦</span>
                {t('appName')}
              </button>
              <nav className="hidden md:flex space-x-8 items-center px-6">
                <button 
                  onClick={() => handleNavClick(onFindService)} 
                  className="text-gray-600 hover:text-blue-600 font-medium px-4 transition-colors"
                >
                  {t('findService')}
                </button>
                {showProvideService && (
                  <button 
                    onClick={() => handleNavClick(onProvideService)} 
                    className="text-gray-600 hover:text-blue-600 font-medium px-4 transition-colors"
                  >
                    {t('provideService')}
                  </button>
                )}
              </nav>
            </div>
            
            <div className="flex items-center gap-4">
              <button 
                onClick={toggleLanguage}
                className="text-sm font-semibold bg-gray-100 px-3 py-1.5 rounded-full hover:bg-gray-200 transition-colors"
              >
                {t('langSwitch')}
              </button>
              
              <div className="hidden md:flex items-center gap-3">
                {currentUser ? (
                  <div className="flex items-center gap-3">
                    <button onClick={onLogout} className="text-red-500 font-bold hover:text-red-700 transition-colors">{t('logout')}</button>
                  </div>
                ) : (
                  <>
                    <button onClick={onLogin} className="text-gray-600 font-medium hover:text-blue-600">{t('login')}</button>
                    <button onClick={onRegister} className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-all shadow-md">
                      {t('register')}
                    </button>
                  </>
                )}
              </div>

              <button 
                className="md:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t px-4 py-4 flex flex-col gap-4 shadow-xl">
             <button onClick={() => handleNavClick(onFindService)} className="text-gray-700 font-bold text-start py-2">{t('findService')}</button>
             {showProvideService && (
               <button onClick={() => handleNavClick(onProvideService)} className="text-gray-700 font-bold text-start py-2">{t('provideService')}</button>
             )}
             <div className="flex flex-col gap-2 pt-4 border-t">
               {currentUser ? (
                 <button onClick={onLogout} className="text-red-600 font-bold py-2 text-start">{t('logout')}</button>
               ) : (
                 <>
                   <button onClick={onLogin} className="text-blue-600 font-bold py-2 text-start">{t('login')}</button>
                   <button onClick={onRegister} className="bg-blue-600 text-white py-3 rounded-lg font-bold">{t('register')}</button>
                 </>
               )}
             </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t py-12">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand and Description */}
          <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
            <div className="text-2xl font-black text-blue-800 mb-6 flex items-center gap-2">
               <span className="text-blue-600">🇲🇦</span>
               {t('appName')}
            </div>
            <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
              {t('footerDescription')}
            </p>
          </div>

          {/* Legal Section */}
          <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
            <h4 className="font-black text-gray-900 mb-6 uppercase tracking-wider text-sm">{t('footerLegal')}</h4>
            <ul className="space-y-4 text-gray-500 text-sm font-semibold">
              <li><a href="#" className="hover:text-blue-600 transition-colors">{t('footerTerms')}</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">{t('footerPrivacy')}</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">{t('footerDispute')}</a></li>
            </ul>
          </div>

          {/* Help Section */}
          <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
            <h4 className="font-black text-gray-900 mb-6 uppercase tracking-wider text-sm">{t('footerHelp')}</h4>
            <ul className="space-y-4 text-gray-500 text-sm font-semibold">
              <li><a href="#" className="hover:text-blue-600 transition-colors">{t('footerContact')}</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">{t('footerHowItWorks')}</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">{t('footerFaq')}</a></li>
            </ul>
          </div>

          {/* Social Section */}
          <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
            <h4 className="font-black text-gray-900 mb-6 uppercase tracking-wider text-sm">{t('footerFollowUs')}</h4>
            <div className={`flex gap-4 ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
               <a href="#" className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center text-green-600 font-black hover:bg-green-200 transition-all hover:-translate-y-1 shadow-sm">
                 WA
               </a>
               <a href="#" className="w-12 h-12 bg-pink-100 rounded-2xl flex items-center justify-center text-pink-600 font-black hover:bg-pink-200 transition-all hover:-translate-y-1 shadow-sm">
                 IG
               </a>
               <a href="#" className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 font-black hover:bg-blue-200 transition-all hover:-translate-y-1 shadow-sm">
                 FB
               </a>
            </div>
          </div>
        </div>
        
        {/* Bottom Rights */}
        <div className="max-w-7xl mx-auto px-4 mt-16 pt-8 border-t text-center text-gray-400 text-xs font-bold tracking-tight">
          {t('footerRights')}
        </div>
      </footer>
    </div>
  );
};

export default Layout;
