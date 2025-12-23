
import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { CITIES_DATA, CATEGORIES, SUB_SERVICES, LANGUAGES } from '../constants';

interface SelectedZone {
  city: string;
  neighborhood: string;
}

interface RegistrationData {
  step: number;
  fullName: string;
  fullNameAr: string;
  phone: string;
  whatsapp: string;
  email: string;
  cinNumber: string;
  address: string;
  // Multiple zones support
  zones: SelectedZone[];
  // Multiple categories support
  selectedCategories: string[];
  // Map of category ID to array of sub-service IDs
  categorySubServices: Record<string, string[]>;
  otherServices: string[];
  experience: string;
  minPrice: string;
  stdPrice: string;
  hourlyPrice: string;
  negociation: boolean;
  languages: string[];
  notifUrgent: boolean;
  autoAccept: boolean;
  cinRecto: string | null;
  cinVerso: string | null;
  selfieImage: string | null;
}

interface ProviderRegistrationProps {
  onComplete: () => void;
  currentUser?: any;
}

const ProviderRegistration: React.FC<ProviderRegistrationProps> = ({ onComplete, currentUser }) => {
  const { t, language, isRTL } = useLanguage();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const cinRectoRef = useRef<HTMLInputElement>(null);
  const cinVersoRef = useRef<HTMLInputElement>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);
  
  // Local state for zone selection dropdowns
  const [tempCity, setTempCity] = useState('');
  const [tempNeighborhood, setTempNeighborhood] = useState('');

  const [data, setData] = useState<RegistrationData>({
    step: 0,
    fullName: '',
    fullNameAr: '',
    phone: '',
    whatsapp: '',
    email: '',
    cinNumber: '',
    address: '',
    zones: [],
    selectedCategories: [],
    categorySubServices: {},
    otherServices: [],
    experience: '',
    minPrice: '',
    stdPrice: '',
    hourlyPrice: '',
    negociation: true,
    languages: [],
    notifUrgent: true,
    autoAccept: false,
    cinRecto: null,
    cinVerso: null,
    selfieImage: null
  });

  useEffect(() => {
    if (currentUser) {
      const updates: Partial<RegistrationData> = {};
      if (currentUser.method === 'email') {
        updates.email = currentUser.identifier;
      } else if (currentUser.method === 'phone') {
        updates.phone = currentUser.identifier;
        updates.whatsapp = currentUser.identifier;
      }
      setData(prev => ({ ...prev, ...updates }));
    }
  }, [currentUser]);

  const validateStep = () => {
    const newErrors: Record<string, string> = {};
    
    if (data.step === 0) {
      if (!data.fullName.trim()) newErrors.fullName = language === 'fr' ? 'Le nom complet est obligatoire' : 'الاسم الكامل إجباري';
      if (!data.phone.trim()) {
        newErrors.phone = language === 'fr' ? 'Le téléphone est obligatoire' : 'رقم الهاتف إجباري';
      } else if (!/^0[67][0-9]{8}$/.test(data.phone)) {
        newErrors.phone = language === 'fr' ? 'Numéro marocain invalide (ex: 0612345678)' : 'رقم هاتف مغربي غير صالح (مثال: 0612345678)';
      }
      if (!data.email.trim()) {
        newErrors.email = language === 'fr' ? "L'email est obligatoire" : 'البريد الإلكتروني إجباري';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        newErrors.email = t('invalidEmail');
      }
    } else if (data.step === 1) {
      if (!data.cinRecto) newErrors.cinRecto = language === 'fr' ? 'La photo recto est obligatoire' : 'صورة الوجة إجبارية';
      if (!data.cinVerso) newErrors.cinVerso = language === 'fr' ? 'La photo verso est obligatoire' : 'صورة الظهر إجبارية';
      if (!data.selfieImage) newErrors.selfieImage = language === 'fr' ? 'Le selfie est obligatoire' : 'الصورة الشخصية إجبارية';
      if (!data.cinNumber.trim() || !/^[A-Z]{1,2}[0-9]{4,7}$/i.test(data.cinNumber)) {
        newErrors.cinNumber = language === 'fr' ? 'Format CIN invalide' : 'تنسيق بطاقة وطنية غير صالح';
      }
      if (!data.address.trim()) newErrors.address = language === 'fr' ? "L'adresse est obligatoire" : 'العنوان إجباري';
    } else if (data.step === 2) {
      if (data.zones.length === 0) newErrors.zones = language === 'fr' ? 'Veuillez ajouter au moins une zone d\'activité' : 'يرجى إضافة منطقة عمل واحدة على الأقل';
    } else if (data.step === 3) {
      if (data.selectedCategories.length === 0) newErrors.categories = language === 'fr' ? 'Veuillez choisir au moins une catégorie' : 'الرجاء اختيار صنف واحد على الأقل';
      if (!data.experience || data.experience.trim() === '') newErrors.experience = language === 'fr' ? 'L\'expérience est obligatoire' : 'الخبرة إجبارية';
    } else if (data.step === 4) {
      if (!data.minPrice || Number(data.minPrice) <= 0) newErrors.minPrice = language === 'fr' ? 'Prix minimum requis (>0)' : 'السعر الأدنى مطلوب';
      if (!data.stdPrice || Number(data.stdPrice) <= 0) newErrors.stdPrice = language === 'fr' ? 'Prix standard requis (>0)' : 'السعر العادي مطلوب';
    } else if (data.step === 5) {
      if (data.languages.length === 0) {
        newErrors.languages = language === 'fr' ? 'Veuillez choisir au moins une langue' : 'الرجاء اختيار لغة واحدة على الأقل';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      setData(prev => ({ ...prev, step: prev.step + 1 }));
    }
  };

  const handleFinish = () => {
    if (validateStep()) {
      onComplete();
    }
  };

  const prevStep = () => { 
    setErrors({}); 
    setData(prev => ({ ...prev, step: Math.max(0, prev.step - 1) })); 
  };

  const updateData = (fields: Partial<RegistrationData>) => {
    setData(prev => ({ ...prev, ...fields }));
    const newErrors = { ...errors };
    Object.keys(fields).forEach(key => delete newErrors[key]);
    setErrors(newErrors);
  };

  const addZone = () => {
    if (!tempCity) return;
    const exists = data.zones.find(z => z.city === tempCity && z.neighborhood === tempNeighborhood);
    if (!exists) {
      updateData({ zones: [...data.zones, { city: tempCity, neighborhood: tempNeighborhood }] });
      setTempNeighborhood('');
    }
  };

  const removeZone = (index: number) => {
    updateData({ zones: data.zones.filter((_, i) => i !== index) });
  };

  const toggleCategory = (catId: string) => {
    const isSelected = data.selectedCategories.includes(catId);
    if (isSelected) {
      const newSubServices = { ...data.categorySubServices };
      delete newSubServices[catId];
      updateData({ 
        selectedCategories: data.selectedCategories.filter(id => id !== catId),
        categorySubServices: newSubServices
      });
    } else {
      updateData({ 
        selectedCategories: [...data.selectedCategories, catId],
        categorySubServices: { ...data.categorySubServices, [catId]: [] }
      });
    }
  };

  const toggleSubService = (catId: string, subFr: string) => {
    const current = data.categorySubServices[catId] || [];
    if (current.includes(subFr)) {
      updateData({ categorySubServices: { ...data.categorySubServices, [catId]: current.filter(s => s !== subFr) } });
    } else {
      updateData({ categorySubServices: { ...data.categorySubServices, [catId]: [...current, subFr] } });
    }
  };

  const handlePriceChange = (field: 'minPrice' | 'stdPrice' | 'hourlyPrice', value: string) => {
    // Keep only digits, remove leading zeros
    let val = value.replace(/[^0-9]/g, '').replace(/^0+/, '');
    updateData({ [field]: val });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof RegistrationData) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => updateData({ [field]: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const inputClasses = (field: string) => `
    w-full p-4 rounded-xl border-2 outline-none font-semibold transition-all
    ${errors[field] ? 'border-red-500 bg-red-50' : 'border-gray-100 bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50'}
    text-gray-900 placeholder:text-gray-400
  `;

  const renderStep = () => {
    switch(data.step) {
      case 0:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-2xl font-black text-gray-900">{t('personalInfo')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('fullName')} *</label>
                <input type="text" className={inputClasses('fullName')} value={data.fullName} onChange={e => updateData({ fullName: e.target.value })} placeholder="Ex: Ahmed Alaoui" />
                {errors.fullName && <p className="text-red-500 text-xs font-bold mt-1">{errors.fullName}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('fullNameAr')}</label>
                <input type="text" dir="rtl" className={inputClasses('fullNameAr')} value={data.fullNameAr} onChange={e => updateData({ fullNameAr: e.target.value })} placeholder="مثال: أحمد العلوي" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('phone')} *</label>
                <input type="text" className={inputClasses('phone')} value={data.phone} onChange={e => updateData({ phone: e.target.value.replace(/[^0-9]/g, '').slice(0, 10) })} placeholder="06 00 00 00 00" />
                {errors.phone && <p className="text-red-500 text-xs font-bold mt-1">{errors.phone}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('whatsapp')}</label>
                <input type="text" className={inputClasses('whatsapp')} value={data.whatsapp} onChange={e => updateData({ whatsapp: e.target.value.replace(/[^0-9]/g, '').slice(0, 10) })} placeholder="06 00 00 00 00" />
              </div>
              <div className="space-y-1 md:col-span-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('email')}</label>
                <input type="email" className={inputClasses('email')} value={data.email} onChange={e => updateData({ email: e.target.value })} placeholder="contact@example.com" />
                {errors.email && <p className="text-red-500 text-xs font-bold mt-1">{errors.email}</p>}
              </div>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-black text-gray-900">{t('identityVerif')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
               {[ {field: 'cinRecto', icon: '🪪', label: t('uploadCINRecto'), ref: cinRectoRef}, 
                  {field: 'cinVerso', icon: '📄', label: t('uploadCINVerso'), ref: cinVersoRef},
                  {field: 'selfieImage', icon: '📸', label: t('selfie'), ref: selfieInputRef} 
               ].map(x => (
                 <div key={x.field} onClick={() => (x.ref.current as any).click()} className={`relative overflow-hidden min-h-[140px] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all ${data[x.field as keyof RegistrationData] ? 'border-blue-500 bg-blue-50/20' : 'border-gray-200 hover:border-blue-400 bg-white'}`}>
                    {data[x.field as keyof RegistrationData] ? <img src={data[x.field as keyof RegistrationData] as string} className="absolute inset-0 w-full h-full object-cover" /> : <> <span className="text-3xl mb-2">{x.icon}</span> <span className="text-[10px] font-black uppercase text-gray-400">{x.label}</span> </>}
                    <input type="file" ref={x.ref as any} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, x.field as any)} />
                 </div>
               ))}
            </div>
            <div className="grid grid-cols-1 gap-4">
              <input type="text" className={inputClasses('cinNumber')} value={data.cinNumber} onChange={e => updateData({ cinNumber: e.target.value.toUpperCase() })} placeholder={t('cinNumber')} />
              <textarea className={inputClasses('address') + " h-24"} value={data.address} onChange={e => updateData({ address: e.target.value })} placeholder={t('addressPlaceholder')} />
            </div>
          </div>
        );

      case 2:
        const availableNeighborhoods = CITIES_DATA.find(c => c.fr === tempCity)?.neighborhoods || [];
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-2xl font-black text-gray-900">{t('zoneActivity')}</h3>
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('cities')} *</label>
                <select className={inputClasses('tempCity')} value={tempCity} onChange={e => { setTempCity(e.target.value); setTempNeighborhood(''); }}>
                  <option value="">{t('selectCity')}</option>
                  {CITIES_DATA.map(c => <option key={c.fr} value={c.fr}>{c[language]}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('neighborhoods')}</label>
                <div className="flex gap-2">
                  <select className={inputClasses('tempNeighborhood') + " flex-1"} value={tempNeighborhood} onChange={e => setTempNeighborhood(e.target.value)}>
                    <option value="">{t('allNeighborhoods')}</option>
                    {availableNeighborhoods.map(n => <option key={n.fr} value={n.fr}>{n[language]}</option>)}
                  </select>
                  <button onClick={addZone} className="bg-blue-600 text-white px-5 rounded-xl font-black hover:bg-blue-700 transition-all shadow-md active:scale-95">+</button>
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 pt-4">
              {data.zones.map((zone, i) => (
                <div key={i} className="bg-blue-50 border border-blue-200 px-4 py-2 rounded-2xl flex items-center gap-3 shadow-sm group">
                  <span className="font-bold text-blue-900 text-sm">
                    {CITIES_DATA.find(c => c.fr === zone.city)?.[language]} 
                    {zone.neighborhood ? ` - ${CITIES_DATA.find(c => c.fr === zone.city)?.neighborhoods.find(n => n.fr === zone.neighborhood)?.[language]}` : ` (${t('allNeighborhoods')})`}
                  </span>
                  <button onClick={() => removeZone(i)} className="text-blue-300 hover:text-red-500 font-black transition-colors">×</button>
                </div>
              ))}
            </div>
            {errors.zones && <p className="text-red-500 text-xs font-bold">{errors.zones}</p>}
          </div>
        );

      case 3:
        return (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-3xl font-black text-gray-900">{t('skills')}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {CATEGORIES.map(cat => (
                <button key={cat.id} onClick={() => toggleCategory(cat.id)} className={`p-6 rounded-[2rem] border-2 transition-all flex flex-col items-center justify-center gap-3 h-36 ${data.selectedCategories.includes(cat.id) ? 'border-blue-500 bg-blue-50 shadow-md ring-4 ring-blue-50' : 'border-gray-100 bg-white hover:border-blue-200'}`}>
                  <span className="text-4xl">{cat.icon}</span>
                  <span className="text-[10px] font-black uppercase text-gray-600 text-center">{cat.label[language]}</span>
                </button>
              ))}
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('experienceLabel')}</label>
                <input type="text" className={inputClasses('experience') + " text-2xl py-6"} value={data.experience} onChange={e => updateData({ experience: e.target.value.replace(/[^0-9]/g, '').slice(0,2) })} placeholder="Ex: 5" />
                {errors.experience && <p className="text-red-500 text-xs font-bold">{errors.experience}</p>}
              </div>

              {data.selectedCategories.map(catId => {
                const cat = CATEGORIES.find(c => c.id === catId);
                const subs = SUB_SERVICES[catId] || [];
                return (
                  <div key={catId} className="bg-gray-50/50 p-8 rounded-[2.5rem] border border-gray-100 space-y-6 animate-in slide-in-from-top-4 duration-300">
                    <div className="flex items-center gap-3">
                       <span className="text-2xl">{cat?.icon}</span>
                       <h4 className="font-black text-gray-900 uppercase tracking-widest text-sm">{cat?.label[language]}</h4>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {subs.map(sub => (
                        <label key={sub.fr} className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer border-2 transition-all ${data.categorySubServices[catId]?.includes(sub.fr) ? 'bg-white border-blue-500 shadow-sm' : 'border-gray-200 hover:border-blue-200'}`}>
                          <input type="checkbox" className="w-5 h-5 accent-blue-600" checked={data.categorySubServices[catId]?.includes(sub.fr)} onChange={() => toggleSubService(catId, sub.fr)} />
                          <span className="font-bold text-gray-800 text-sm">{sub[language]}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            {errors.categories && <p className="text-red-500 text-xs font-bold text-center">{errors.categories}</p>}
          </div>
        );

      case 4:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-2xl font-black text-gray-900">{t('pricing')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
               {[ {f: 'minPrice', l: t('minPrice')}, {f: 'stdPrice', l: t('stdPrice')}, {f: 'hourlyPrice', l: t('hourlyPrice')} ].map(x => (
                 <div key={x.f} className={`bg-white p-6 rounded-[2rem] border-2 flex flex-col items-center justify-between h-40 transition-all ${errors[x.f] ? 'border-red-500 bg-red-50' : 'border-gray-100 focus-within:border-blue-500 shadow-sm'}`}>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{x.l}</label>
                    <div className="flex items-center gap-2 w-full">
                       <input 
                         type="text" 
                         className="w-full text-3xl font-black text-center outline-none bg-transparent placeholder:text-gray-200" 
                         value={data[x.f as keyof RegistrationData] as string} 
                         onChange={e => handlePriceChange(x.f as any, e.target.value)} 
                         placeholder="0" 
                       />
                       <span className="text-xl font-black text-gray-300">DH</span>
                    </div>
                    {errors[x.f] && <p className="text-red-500 text-[10px] font-black">{errors[x.f]}</p>}
                 </div>
               ))}
            </div>
            <label className="flex items-center gap-4 p-6 bg-blue-50 rounded-[2rem] border-2 border-blue-100 cursor-pointer">
              <input type="checkbox" className="w-6 h-6 accent-blue-600" checked={data.negociation} onChange={e => updateData({ negociation: e.target.checked })} />
              <span className="font-black text-blue-900">{t('negociation')}</span>
            </label>
          </div>
        );

      case 5:
        return (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-2xl font-black text-gray-900">{t('preferences')}</h3>
            <div className="space-y-8">
               <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('languages')} *</label>
                  <div className="flex flex-wrap gap-3">
                    {LANGUAGES.map(lang => (
                      <button key={lang.id} onClick={() => { const current = data.languages; if (current.includes(lang.id)) updateData({ languages: current.filter(l => l !== lang.id) }); else updateData({ languages: [...current, lang.id] }); }} className={`px-8 py-3 rounded-full font-black border-2 transition-all ${data.languages.includes(lang.id) ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-white border-gray-100 text-gray-500 hover:border-blue-300'}`}>
                        {lang.label[language]}
                      </button>
                    ))}
                  </div>
                  {errors.languages && <p className="text-red-500 text-xs font-bold px-2">{errors.languages}</p>}
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 {[ {f: 'notifUrgent', l: t('notifUrgent'), c: 'bg-green-500'}, {f: 'autoAccept', l: t('autoAccept'), c: 'bg-blue-500'} ].map(x => (
                   <label key={x.f} className="flex items-center justify-between p-7 bg-white rounded-[2.5rem] border-2 border-gray-50 shadow-sm cursor-pointer hover:border-blue-100 transition-all">
                      <span className="font-black text-gray-700">{x.l}</span>
                      <div onClick={(e) => { e.preventDefault(); updateData({ [x.f]: !data[x.f as keyof RegistrationData] }); }} className={`w-14 h-8 rounded-full relative transition-colors ${data[x.f as keyof RegistrationData] ? x.c : 'bg-gray-200'}`}>
                         <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-md ${data[x.f as keyof RegistrationData] ? (isRTL ? 'left-1' : 'right-1') : (isRTL ? 'right-1' : 'left-1')}`}></div>
                      </div>
                   </label>
                 ))}
               </div>
            </div>
          </div>
        );

      default: return null;
    }
  };

  const stepsCount = 6;
  const progress = ((data.step + 1) / stepsCount) * 100;

  return (
    <div className="max-w-3xl mx-auto py-12 px-4">
      <div className="bg-white rounded-[3.5rem] shadow-[0_30px_100px_rgba(0,0,0,0.06)] border border-gray-100 overflow-hidden">
        <div className="h-2.5 bg-gray-50 w-full relative">
          <div className="h-full bg-blue-600 transition-all duration-700 ease-out shadow-[0_0_20px_rgba(37,99,235,0.4)]" style={{ width: `${progress}%`, [isRTL ? 'right' : 'left']: 0 }}></div>
        </div>
        <div className="p-10 md:p-14">
          <div className={`flex justify-between items-center mb-12 ${isRTL ? 'flex-row-reverse' : ''}`}>
             <div className="space-y-1">
               <span className="text-blue-600 font-black text-[11px] uppercase tracking-[0.3em]">{t('step')} {data.step + 1} / {stepsCount}</span>
               <div className="h-1 w-10 bg-blue-600 rounded-full"></div>
             </div>
             <button onClick={onComplete} className="p-3 rounded-full hover:bg-gray-50 text-gray-300 transition-colors">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12"/></svg>
             </button>
          </div>
          {renderStep()}
          <div className={`mt-14 flex gap-5 ${isRTL ? 'flex-row-reverse' : ''}`}>
             {data.step > 0 && <button onClick={prevStep} className="flex-1 px-10 py-5 rounded-2xl font-black text-gray-400 bg-gray-50 hover:bg-gray-100 transition-all active:scale-95">{t('previous')}</button>}
             <button 
               onClick={data.step === stepsCount - 1 ? handleFinish : handleNext} 
               className="flex-[2] bg-blue-600 text-white px-10 py-5 rounded-2xl font-black text-lg hover:bg-blue-700 transition-all shadow-2xl shadow-blue-200 active:scale-[0.98]"
             >
               {data.step === stepsCount - 1 ? t('finish') : t('next')}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderRegistration;
