
import React, { useState, useRef, useMemo } from 'react';
import { Dispute, Provider, ServiceCategory } from '../types';
import { useLanguage } from './LanguageContext';
import { DISPUTE_TYPES, CATEGORIES, SUB_SERVICES, CITIES_DATA } from '../constants';

interface ProviderDashboardProps {
  disputes: Dispute[];
  currentUser: any;
  onUpdateDispute: (disputeId: string, message: string) => void;
  onUpdateProfile?: (updatedData: any) => void;
}

type DashboardTab = 'overview' | 'services' | 'profile' | 'disputes';

interface Prestation {
  id: string;
  clientName: string;
  service: string;
  date: string;
  amount: number;
  status: 'completed' | 'pending' | 'cancelled';
}

const ProviderDashboard: React.FC<ProviderDashboardProps> = ({ disputes, currentUser, onUpdateDispute, onUpdateProfile }) => {
  const { t, language, isRTL } = useLanguage();
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [replyText, setReplyText] = useState('');
  
  // Simulation de données CRM pour les prestations
  const [prestations] = useState<Prestation[]>([
    { id: '1', clientName: 'Sami Alami', service: 'Nettoyage Vitres', date: '12/03/2024', amount: 350, status: 'completed' },
    { id: '2', clientName: 'Laila Benani', service: 'Ménage Régulier', date: '14/03/2024', amount: 200, status: 'pending' },
    { id: '3', clientName: 'Karim Tazi', service: 'Désinfection', date: '10/03/2024', amount: 600, status: 'completed' },
    { id: '4', clientName: 'Yassine M.', service: 'Repassage', date: '08/03/2024', amount: 150, status: 'cancelled' },
  ]);

  // État local pour le profil et les services
  const [profileData, setProfileData] = useState({
    name: currentUser?.name || 'Mohamed Khalil',
    bioFr: "Professionnel du nettoyage éco-responsable avec une grande attention aux détails.",
    bioAr: "محترف تنظيف مسؤول بيئيا مع اهتمام كبير بالتفاصيل.",
    experience: "5",
    phone: currentUser?.identifier || '0661234567',
    avatar: 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&q=80&w=400',
    isVerified: true
  });

  const [selectedCategories, setSelectedCategories] = useState<string[]>(['cleaning']);
  const [selectedSubServices, setSelectedSubServices] = useState<Record<string, string[]>>({
    cleaning: ['Nettoyage vitres', 'Ménage régulier']
  });
  
  // État pour les inputs de services personnalisés par catégorie
  const [categoryOtherServicesInput, setCategoryOtherServicesInput] = useState<Record<string, string>>({});

  const [portfolio, setPortfolio] = useState<string[]>([
    'https://images.unsplash.com/photo-1584622781564-1d9876a13d00?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&q=80&w=800'
  ]);

  const portfolioInputRef = useRef<HTMLInputElement>(null);

  const stats = [
    { label: language === 'fr' ? 'Chiffre d\'Affaires' : 'رقم المعاملات', value: '4,250 DH', icon: '💰', color: 'text-emerald-600 bg-emerald-50' },
    { label: language === 'fr' ? 'Contacts WhatsApp' : 'تواصل واتساب', value: '48', icon: '💬', color: 'text-green-600 bg-green-50' },
    { label: language === 'fr' ? 'Prestations' : 'الخدمات المنجزة', value: '34', icon: '💼', color: 'text-blue-600 bg-blue-50' },
    { label: language === 'fr' ? 'Note Client' : 'تقييم الزبناء', value: '4.9', icon: '⭐', color: 'text-yellow-600 bg-yellow-50' },
  ];

  const handleSendReply = () => {
    if (selectedDispute && replyText.trim()) {
      onUpdateDispute(selectedDispute.id, replyText);
      setReplyText('');
    }
  };

  const handleAddPortfolio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPortfolio(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(files[0]);
    }
  };

  const toggleCategory = (catId: string) => {
    setSelectedCategories(prev => {
      const isSelected = prev.includes(catId);
      if (isSelected) {
        const newSubs = { ...selectedSubServices };
        delete newSubs[catId];
        setSelectedSubServices(newSubs);
        return prev.filter(id => id !== catId);
      } else {
        setSelectedSubServices(prevSubs => ({ ...prevSubs, [catId]: [] }));
        return [...prev, catId];
      }
    });
  };

  const toggleSubService = (catId: string, subFr: string) => {
    setSelectedSubServices(prev => {
      const current = prev[catId] || [];
      const newSubs = current.includes(subFr) 
        ? current.filter(s => s !== subFr) 
        : [...current, subFr];
      return { ...prev, [catId]: newSubs };
    });
  };

  const addOtherService = (catId: string) => {
    const input = categoryOtherServicesInput[catId]?.trim();
    if (!input) return;
    
    setSelectedSubServices(prev => {
      const current = prev[catId] || [];
      if (!current.includes(input)) {
        return { ...prev, [catId]: [...current, input] };
      }
      return prev;
    });
    setCategoryOtherServicesInput(prev => ({ ...prev, [catId]: '' }));
  };

  const removeSubService = (catId: string, subFr: string) => {
    setSelectedSubServices(prev => {
      const current = prev[catId] || [];
      return { ...prev, [catId]: current.filter(s => s !== subFr) };
    });
  };

  const renderOverview = () => (
    <div className="space-y-10 animate-in fade-in duration-500">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col items-center text-center gap-3 hover:shadow-md transition-shadow">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${stat.color} shadow-inner`}>
              {stat.icon}
            </div>
            <div>
              <div className="text-2xl font-black text-slate-900">{stat.value}</div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* CRM Section: Prestations & Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Recent Prestations (Mini-CRM) */}
        <div className="xl:col-span-2 bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-8">
          <div className={`flex justify-between items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
            <h3 className="text-xl font-black text-slate-900">
              {language === 'fr' ? 'Historique des Prestations' : 'سجل الخدمات'}
            </h3>
            <button className="text-blue-600 font-bold text-xs hover:underline uppercase tracking-widest">{language === 'fr' ? 'Voir tout' : 'عرض الكل'}</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-separate border-spacing-y-4">
              <thead>
                <tr className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
                  <th className={`pb-2 px-4 ${isRTL ? 'text-right' : 'text-left'}`}>Client</th>
                  <th className={`pb-2 px-4 ${isRTL ? 'text-right' : 'text-left'}`}>Service</th>
                  <th className={`pb-2 px-4 ${isRTL ? 'text-right' : 'text-left'}`}>Date</th>
                  <th className={`pb-2 px-4 ${isRTL ? 'text-right' : 'text-left'}`}>Montant</th>
                  <th className={`pb-2 px-4 ${isRTL ? 'text-right' : 'text-left'}`}>Statut</th>
                </tr>
              </thead>
              <tbody className="space-y-4">
                {prestations.map(p => (
                  <tr key={p.id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className={`bg-slate-50/30 p-4 rounded-s-2xl font-bold text-slate-900 ${isRTL ? 'text-right' : 'text-left'}`}>{p.clientName}</td>
                    <td className={`bg-slate-50/30 p-4 font-medium text-slate-600 ${isRTL ? 'text-right' : 'text-left'}`}>{p.service}</td>
                    <td className={`bg-slate-50/30 p-4 text-slate-400 font-bold text-xs ${isRTL ? 'text-right' : 'text-left'}`}>{p.date}</td>
                    <td className={`bg-slate-50/30 p-4 font-black text-slate-900 ${isRTL ? 'text-right' : 'text-left'}`}>{p.amount} DH</td>
                    <td className={`bg-slate-50/30 p-4 rounded-e-2xl ${isRTL ? 'text-right' : 'text-left'}`}>
                      <span className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                        p.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                        p.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Center */}
        <div className="space-y-8">
           <div className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-xl space-y-6">
              <h3 className={`text-lg font-black ${isRTL ? 'text-right' : 'text-left'}`}>
                {language === 'fr' ? 'Notifications' : 'التنبيهات'}
              </h3>
              <div className="space-y-4">
                 <div className={`flex gap-4 p-4 bg-white/10 rounded-2xl ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <div className="text-xl">🔔</div>
                    <div className={isRTL ? 'text-right' : 'text-left'}>
                       <div className="text-sm font-bold">Nouveau message</div>
                       <div className="text-xs text-white/50">Laila B. vous a contacté</div>
                    </div>
                 </div>
                 <div className={`flex gap-4 p-4 bg-white/10 rounded-2xl ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <div className="text-xl">📅</div>
                    <div className={isRTL ? 'text-right' : 'text-left'}>
                       <div className="text-sm font-bold">Service demain</div>
                       <div className="text-xs text-white/50">Ménage régulier à 09:00</div>
                    </div>
                 </div>
              </div>
           </div>

           <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
              <h3 className={`text-lg font-black text-slate-900 ${isRTL ? 'text-right' : 'text-left'}`}>
                {language === 'fr' ? 'Litiges actifs' : 'النزاعات النشطة'}
              </h3>
              {disputes.filter(d => d.status !== 'closed').length > 0 ? (
                <div className="space-y-3">
                   {disputes.filter(d => d.status !== 'closed').map(d => (
                     <div key={d.id} className={`p-4 rounded-2xl border-2 border-red-50 bg-red-50/20 ${isRTL ? 'text-right' : 'text-left'}`}>
                        <div className="font-bold text-red-900 text-sm">{d.clientName}</div>
                        <div className="text-[10px] text-red-400 font-bold uppercase tracking-widest">{d.status}</div>
                     </div>
                   ))}
                </div>
              ) : (
                <div className="text-center py-10 text-slate-300">
                  <div className="text-4xl mb-2">🎉</div>
                  <p className="text-xs font-bold">{language === 'fr' ? 'Tout est en ordre !' : 'كل شيء على ما يرام !'}</p>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );

  const renderServices = () => (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="bg-white p-8 md:p-12 rounded-[3rem] border border-slate-100 shadow-sm space-y-10">
        <div>
          <h3 className={`text-2xl font-black text-slate-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
            {language === 'fr' ? 'Gestion des Services' : 'إدارة الخدمات'}
          </h3>
          <p className={`text-sm text-slate-400 font-bold ${isRTL ? 'text-right' : 'text-left'}`}>
            {language === 'fr' ? 'Activez vos catégories et détaillez vos prestations spécifiques' : 'قم بتفعيل أصنافك وتفصيل خدماتك المحددة'}
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {CATEGORIES.map(cat => (
            <button 
              key={cat.id} 
              onClick={() => toggleCategory(cat.id)}
              className={`p-8 rounded-[2.5rem] border-2 transition-all flex flex-col items-center gap-4 ${selectedCategories.includes(cat.id) ? 'border-slate-900 bg-slate-50 shadow-md ring-8 ring-slate-50' : 'border-slate-50 bg-white hover:border-slate-200'}`}
            >
              <span className="text-4xl">{cat.icon}</span>
              <span className="text-[10px] font-black uppercase text-slate-900 tracking-widest text-center">{cat.label[language]}</span>
            </button>
          ))}
        </div>

        {/* Gestion des sous-services pour les catégories sélectionnées */}
        <div className="space-y-8 pt-6 border-t border-slate-50">
          {selectedCategories.map(catId => {
            const cat = CATEGORIES.find(c => c.id === catId);
            const predefinedSubs = SUB_SERVICES[catId] || [];
            const currentSelected = selectedSubServices[catId] || [];
            
            return (
              <div key={catId} className={`animate-in slide-in-from-top-4 duration-300 bg-slate-50/30 p-8 rounded-[3rem] border border-slate-100 ${isRTL ? 'text-right' : 'text-left'}`}>
                <div className={`flex items-center gap-3 mb-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <span className="text-2xl">{cat?.icon}</span>
                  <h4 className="font-black text-slate-900 uppercase tracking-widest text-xs">{cat?.label[language]}</h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                  {predefinedSubs.map(sub => (
                    <label key={sub.fr} className={`flex items-center gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all ${isRTL ? 'flex-row-reverse' : ''} ${currentSelected.includes(sub.fr) ? 'bg-white border-blue-600 shadow-sm' : 'bg-white/50 border-transparent hover:border-slate-100'}`}>
                      <input 
                        type="checkbox" 
                        className="w-5 h-5 accent-blue-600 rounded-lg" 
                        checked={currentSelected.includes(sub.fr)}
                        onChange={() => toggleSubService(catId, sub.fr)}
                      />
                      <span className="font-bold text-slate-700 text-sm">{sub[language]}</span>
                    </label>
                  ))}
                </div>

                {/* Section "Autres services" (Personnalisés) */}
                <div className="space-y-6 pt-6 border-t border-slate-100/50">
                  <div className={`flex flex-wrap gap-2 ${isRTL ? 'justify-end' : 'justify-start'}`}>
                    {currentSelected.filter(s => !predefinedSubs.find(p => p.fr === s)).map(other => (
                      <div key={other} className="bg-slate-900 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 shadow-lg shadow-slate-200 animate-in zoom-in-95">
                        {other}
                        <button onClick={() => removeSubService(catId, other)} className="hover:text-red-300 transition-colors font-black text-sm">×</button>
                      </div>
                    ))}
                  </div>

                  <div className="max-w-xl">
                    <label className={`block text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 px-2 ${isRTL ? 'text-right' : 'text-left'}`}>
                      {language === 'fr' ? 'AJOUTER UN SERVICE PERSONNALISÉ' : 'إضافة خدمة مخصصة'}
                    </label>
                    <div className={`flex gap-3 items-stretch ${isRTL ? 'flex-row-reverse' : ''}`}>
                      <input 
                        type="text" 
                        value={categoryOtherServicesInput[catId] || ''} 
                        onChange={(e) => setCategoryOtherServicesInput(prev => ({ ...prev, [catId]: e.target.value }))}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addOtherService(catId))}
                        className={`flex-1 p-5 bg-white rounded-2xl border-2 border-transparent focus:border-slate-900 outline-none font-bold text-sm transition-all shadow-sm ${isRTL ? 'text-right' : 'text-left'}`} 
                        placeholder={language === 'fr' ? "Précisez votre spécialité..." : "حدد تخصصك..."}
                      />
                      <button 
                        type="button"
                        onClick={() => addOtherService(catId)}
                        className="w-16 bg-blue-600 text-white rounded-2xl flex items-center justify-center hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
                      >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white p-8 md:p-12 rounded-[3rem] border border-slate-100 shadow-sm space-y-10">
        <div>
          <h3 className={`text-2xl font-black text-slate-900 mb-2 ${isRTL ? 'text-right' : 'text-left'}`}>
            {language === 'fr' ? 'Portfolio Visuel' : 'معرض الصور'}
          </h3>
          <p className={`text-sm text-slate-400 font-bold ${isRTL ? 'text-right' : 'text-left'}`}>
            {language === 'fr' ? 'Les photos de vos travaux réels augmentent vos chances de contact par 3' : 'صور أعمالك الحقيقية تزيد من فرص التواصل معك بـ 3 أضعاف'}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {portfolio.map((img, i) => (
            <div key={i} className="group relative aspect-square rounded-[2rem] overflow-hidden border border-slate-100 bg-slate-50 shadow-sm hover:shadow-xl transition-all">
              <img src={img} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
              <button 
                onClick={() => setPortfolio(prev => prev.filter((_, idx) => idx !== i))}
                className="absolute top-4 right-4 w-8 h-8 bg-red-500 text-white rounded-xl flex items-center justify-center font-black opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              >
                ×
              </button>
            </div>
          ))}
          <button 
            onClick={() => portfolioInputRef.current?.click()}
            className="aspect-square border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center gap-3 hover:border-blue-400 hover:bg-blue-50 transition-all text-slate-400 group"
          >
            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-2xl group-hover:bg-blue-100 group-hover:scale-110 transition-all">📸</div>
            <span className="text-[10px] font-black uppercase tracking-widest">{language === 'fr' ? 'Ajouter photo' : 'إضافة صورة'}</span>
          </button>
          <input type="file" ref={portfolioInputRef} className="hidden" accept="image/*" onChange={handleAddPortfolio} />
        </div>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500 pb-20">
      <div className="bg-white p-10 md:p-14 rounded-[4rem] border border-slate-100 shadow-xl space-y-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
        
        <div className={`flex flex-col md:flex-row items-center gap-10 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
          <div className="relative group">
            <div className="w-40 h-40 rounded-[3rem] overflow-hidden border-[8px] border-slate-50 shadow-2xl">
              <img src={profileData.avatar} className="w-full h-full object-cover" />
            </div>
            <button className="absolute -bottom-2 -right-2 w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all">
              📷
            </button>
          </div>
          <div className={`flex-1 text-center md:text-left ${isRTL ? 'md:text-right' : ''} space-y-4`}>
            <div className={`flex items-center justify-center md:justify-start gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
               <h3 className="text-4xl font-black text-slate-900 tracking-tight">{profileData.name}</h3>
               {profileData.isVerified && (
                 <span className="bg-blue-600 text-white p-1 rounded-lg text-xs shadow-md">✓</span>
               )}
            </div>
            <div className={`flex flex-wrap items-center justify-center md:justify-start gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
               <span className="px-5 py-2 bg-slate-100 text-slate-600 rounded-full font-black text-[10px] uppercase tracking-widest">{t('accountTypeProvider')}</span>
               <span className="px-5 py-2 bg-emerald-100 text-emerald-600 rounded-full font-black text-[10px] uppercase tracking-widest">{language === 'fr' ? 'Vérifié' : 'موثق'}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className={`text-[11px] font-black text-slate-400 uppercase tracking-widest px-4 ${isRTL ? 'text-right' : 'text-left'}`}>{t('fullName')}</label>
            <input type="text" value={profileData.name} onChange={e => setProfileData({...profileData, name: e.target.value})} className={`w-full p-5 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-blue-600 focus:bg-white focus:shadow-xl outline-none font-bold text-sm transition-all ${isRTL ? 'text-right' : 'text-left'}`} />
          </div>
          <div className="space-y-3">
            <label className={`text-[11px] font-black text-slate-400 uppercase tracking-widest px-4 ${isRTL ? 'text-right' : 'text-left'}`}>{t('phone')}</label>
            <input type="text" value={profileData.phone} onChange={e => setProfileData({...profileData, phone: e.target.value})} className={`w-full p-5 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-blue-600 focus:bg-white focus:shadow-xl outline-none font-bold text-sm transition-all ${isRTL ? 'text-right' : 'text-left'}`} />
          </div>
          <div className="space-y-3 md:col-span-2">
            <label className={`text-[11px] font-black text-slate-400 uppercase tracking-widest px-4 ${isRTL ? 'text-right' : 'text-left'}`}>{t('bioLabel')}</label>
            <textarea value={profileData.bioFr} onChange={e => setProfileData({...profileData, bioFr: e.target.value})} className={`w-full h-32 p-5 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-blue-600 focus:bg-white focus:shadow-xl outline-none font-bold text-sm resize-none leading-relaxed transition-all ${isRTL ? 'text-right' : 'text-left'}`} />
          </div>
          <div className="space-y-3 md:col-span-2">
            <label className={`text-[11px] font-black text-slate-400 uppercase tracking-widest px-4 ${isRTL ? 'text-right' : 'text-left'}`}>{t('bioArLabel')}</label>
            <textarea dir="rtl" value={profileData.bioAr} onChange={e => setProfileData({...profileData, bioAr: e.target.value})} className={`w-full h-32 p-5 bg-slate-50 rounded-2xl border-2 border-transparent focus:border-blue-600 focus:bg-white focus:shadow-xl outline-none font-bold text-sm resize-none text-right leading-relaxed transition-all`} />
          </div>
        </div>

        <button className="w-full bg-slate-900 hover:bg-black text-white py-6 rounded-[2rem] font-black text-xl shadow-2xl shadow-slate-200 transition-all active:scale-[0.97]">
          {language === 'fr' ? 'Mettre à jour mon profil' : 'تحديث ملفي الشخصي'}
        </button>
      </div>
    </div>
  );

  const renderDisputes = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-in fade-in duration-500 min-h-[700px]">
      {/* Sidebar: Dispute List */}
      <div className="lg:col-span-4 space-y-6">
        <h3 className={`text-xs font-black text-slate-400 uppercase tracking-widest px-4 ${isRTL ? 'text-right' : 'text-left'}`}>
          {language === 'fr' ? 'Litiges Reçus' : 'النزاعات الواردة'}
        </h3>
        <div className="space-y-4">
          {disputes.length === 0 ? (
            <div className="p-10 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100 text-center text-slate-300 font-bold">
              {language === 'fr' ? 'Aucun litige en cours' : 'لا توجد نزاعات حالية'}
            </div>
          ) : (
            disputes.map(dispute => (
              <button
                key={dispute.id}
                onClick={() => setSelectedDispute(dispute)}
                className={`w-full p-8 rounded-[2.5rem] border-2 transition-all text-left flex flex-col gap-3 group relative overflow-hidden ${selectedDispute?.id === dispute.id ? 'bg-white border-blue-600 shadow-xl ring-8 ring-blue-50' : 'bg-white border-transparent hover:border-slate-100 shadow-sm'}`}
              >
                <div className={`flex justify-between items-start gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <span className="font-black text-slate-900 truncate text-lg">{dispute.clientName}</span>
                  <span className={`text-[9px] font-black uppercase px-2.5 py-1.5 rounded-lg ${
                    dispute.status === 'open' ? 'bg-red-100 text-red-700' : 
                    dispute.status === 'pending_provider' ? 'bg-orange-100 text-orange-700' :
                    dispute.status === 'pending_moderator' ? 'bg-blue-100 text-blue-700' :
                    'bg-slate-100 text-slate-500'
                  }`}>
                    {dispute.status}
                  </span>
                </div>
                <div className={`text-xs font-bold text-slate-500 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <span className="w-2 h-2 rounded-full bg-slate-200"></span>
                  {DISPUTE_TYPES.find(dt => dt.id === dispute.type)?.label[language]}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Content: Chat Area */}
      <div className="lg:col-span-8">
        {selectedDispute ? (
          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-xl flex flex-col h-full animate-in slide-in-from-right-4 relative overflow-hidden">
            <div className={`p-8 border-b border-slate-50 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-10 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div>
                <h2 className="text-2xl font-black text-slate-900">{selectedDispute.clientName}</h2>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">
                  ID: #{selectedDispute.id.toUpperCase()} • {DISPUTE_TYPES.find(dt => dt.id === selectedDispute.type)?.label[language]}
                </p>
              </div>
              <button onClick={() => setSelectedDispute(null)} className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl text-slate-400 transition-all active:scale-95">×</button>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-8 bg-slate-50/20">
              <div className={`flex flex-col gap-3 max-w-[85%] ${isRTL ? 'self-end items-end' : 'self-start items-start'}`}>
                <div className="bg-slate-200/50 text-slate-800 p-6 rounded-[2.5rem] rounded-tl-none font-medium shadow-sm leading-relaxed">
                  {selectedDispute.description}
                </div>
                <span className={`text-[10px] font-black text-slate-400 uppercase tracking-widest px-4 ${isRTL ? 'text-right' : 'text-left'}`}>CLIENT • {selectedDispute.createdAt.toLocaleTimeString()}</span>
              </div>

              {selectedDispute.messages.map(msg => (
                <div key={msg.id} className={`flex flex-col gap-3 max-w-[85%] ${msg.senderType === 'provider' ? (isRTL ? 'self-start items-start' : 'self-end items-end') : (isRTL ? 'self-end items-end' : 'self-start items-start')}`}>
                  <div className={`p-6 rounded-[2.5rem] shadow-md font-medium leading-relaxed ${msg.senderType === 'provider' ? 'bg-slate-900 text-white rounded-tr-none' : 'bg-white text-slate-800 border-2 border-slate-50'}`}>
                    {msg.text}
                  </div>
                  <span className={`text-[10px] font-black text-slate-400 uppercase tracking-widest px-4`}>
                    {msg.senderName.toUpperCase()} • {msg.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="p-8 border-t border-slate-50 bg-white">
              <div className={`flex gap-4 items-end ${isRTL ? 'flex-row-reverse' : ''}`}>
                <textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={language === 'fr' ? 'Expliquez votre version des faits...' : 'اشرح وجهة نظرك...'}
                  className={`flex-1 p-6 bg-slate-50 rounded-[2rem] border-2 border-transparent focus:border-slate-900 focus:bg-white outline-none font-bold text-slate-700 transition-all resize-none h-28 ${isRTL ? 'text-right' : 'text-left'}`}
                />
                <button
                  onClick={handleSendReply}
                  disabled={!replyText.trim()}
                  className="bg-slate-900 text-white w-20 h-20 rounded-[2rem] font-black hover:bg-black transition-all shadow-xl shadow-slate-200 disabled:opacity-40 flex items-center justify-center shrink-0"
                >
                  <svg className={`w-8 h-8 ${isRTL ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full bg-white rounded-[3rem] border-2 border-dashed border-slate-100 flex flex-col items-center justify-center p-20 text-center gap-6">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-5xl">🛡️</div>
            <div className="space-y-2">
               <h3 className="text-2xl font-black text-slate-900">
                 {language === 'fr' ? 'Centre de Résolution' : 'مركز تسوية النزاعات'}
               </h3>
               <p className="text-slate-400 font-bold max-w-sm mx-auto">
                 {language === 'fr' ? 'Répondez professionnellement aux litiges pour maintenir une excellente réputation.' : 'قم بالرد بمهنية على النزاعات للحفاظ على سمعة ممتازة.'}
               </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 animate-in fade-in duration-500 space-y-12 pb-40">
      {/* Dashboard Header */}
      <div className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-8 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
        <div className={isRTL ? 'text-right' : 'text-left'}>
          <h1 className="text-[54px] font-black text-slate-900 tracking-tight leading-none mb-4">
            {language === 'fr' ? 'Mon Espace Pro' : 'فضاء المهني'}
          </h1>
          <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
             <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
             <p className="text-slate-400 font-black text-sm uppercase tracking-widest">
                {language === 'fr' ? 'Statut : Actif et visible' : 'الحالة : نشط ومرئي'}
             </p>
          </div>
        </div>
        <div className="flex gap-2 p-2 bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-x-auto max-w-full no-scrollbar">
           {(['overview', 'services', 'profile', 'disputes'] as DashboardTab[]).map(tab => (
             <button 
               key={tab} 
               onClick={() => setActiveTab(tab)}
               className={`px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab ? 'bg-slate-900 text-white shadow-xl scale-105' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'}`}
             >
               {tab === 'overview' ? (language === 'fr' ? 'CRM & Aperçu' : 'نظرة عامة') :
                tab === 'services' ? (language === 'fr' ? 'Services' : 'خدماتي') :
                tab === 'profile' ? (language === 'fr' ? 'Mon Profil' : 'ملفي الشخصي') :
                (language === 'fr' ? 'Litiges' : 'النزاعات')}
             </button>
           ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="min-h-[600px]">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'services' && renderServices()}
        {activeTab === 'profile' && renderProfile()}
        {activeTab === 'disputes' && renderDisputes()}
      </div>
    </div>
  );
};

export default ProviderDashboard;
