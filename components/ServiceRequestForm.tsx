
import React, { useState, useRef } from 'react';
import { useLanguage } from './LanguageContext';
import { CATEGORIES, CITIES_DATA } from '../constants';

interface ServiceRequestFormProps {
  onCancel: () => void;
  onSubmit: (data: any) => void;
}

const ServiceRequestForm: React.FC<ServiceRequestFormProps> = ({ onCancel, onSubmit }) => {
  const { t, language, isRTL } = useLanguage();
  const [step, setStep] = useState(1);
  const [photos, setPhotos] = useState<string[]>([]);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    category: '',
    description: '',
    city: '',
    neighborhood: '',
    address: '',
    budget: '',
    isNegotiable: true,
    date: '',
    urgency: 'normal',
    contactPref: 'whatsapp'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateFormData = (fields: Partial<typeof formData>) => {
    setFormData(prev => ({ ...prev, ...fields }));
    if (errors[Object.keys(fields)[0]]) {
      const newErrors = { ...errors };
      delete newErrors[Object.keys(fields)[0]];
      setErrors(newErrors);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      // Fix: Explicitly typing file as File and removing unused variable to resolve TypeScript inference errors.
      Array.from(files).slice(0, 3 - photos.length).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPhotos(prev => [...prev, reader.result as string].slice(0, 3));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const validateStep = () => {
    const newErrors: Record<string, string> = {};
    if (step === 1) {
      if (!formData.category) newErrors.category = language === 'fr' ? 'Choisissez un service' : 'اختر خدمة';
      if (formData.description.length < 10) newErrors.description = language === 'fr' ? 'Minimum 10 caractères' : '10 أحرف على الأقل';
    } else if (step === 2) {
      if (!formData.city) newErrors.city = language === 'fr' ? 'Choisissez une ville' : 'اختر مدينة';
      if (!formData.date) newErrors.date = language === 'fr' ? 'Date requise' : 'التاريخ مطلوب';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) setStep(s => s + 1);
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep()) {
      onSubmit({ ...formData, photos });
    }
  };

  const inputClasses = (field: string) => `
    w-full p-4 rounded-xl border-2 outline-none font-semibold transition-all
    ${errors[field] ? 'border-red-500 bg-red-50' : 'border-gray-100 bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50'}
    text-gray-900 placeholder:text-gray-300
  `;

  return (
    <div className="max-w-3xl mx-auto py-12 px-4 animate-in fade-in duration-500">
      <div className="bg-white rounded-[3rem] shadow-2xl border border-gray-100 overflow-hidden">
        {/* Progress Bar */}
        <div className="h-2 bg-gray-50">
          <div className="h-full bg-blue-600 transition-all duration-700" style={{ width: `${(step / 3) * 100}%`, [isRTL ? 'right' : 'left']: 0 }}></div>
        </div>

        <div className="p-8 md:p-12">
          <div className={`flex justify-between items-center mb-10 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <div>
              <h2 className="text-3xl font-black text-gray-900 mb-2">{t('requestTitle')}</h2>
              <p className="text-gray-500 font-medium">{t('requestSubtitle')}</p>
            </div>
            <button onClick={onCancel} className="p-3 hover:bg-gray-100 rounded-full text-gray-400 transition-colors">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <form onSubmit={handleFinalSubmit}>
            {step === 1 && (
              <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('requestType')} *</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {CATEGORIES.map(cat => (
                      <button key={cat.id} type="button" onClick={() => updateFormData({ category: cat.id })} className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all gap-2 ${formData.category === cat.id ? 'border-blue-500 bg-blue-50 shadow-md ring-4 ring-blue-50' : 'border-gray-50 bg-white hover:border-blue-100'}`}>
                        <span className="text-2xl">{cat.icon}</span>
                        <span className="text-[10px] font-black uppercase text-center">{cat.label[language]}</span>
                      </button>
                    ))}
                  </div>
                  {errors.category && <p className="text-red-500 text-xs font-bold px-2">{errors.category}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('requestDescription')} *</label>
                  <textarea value={formData.description} onChange={e => updateFormData({ description: e.target.value })} placeholder={t('requestDescriptionPlaceholder')} className={`${inputClasses('description')} h-40 resize-none`} />
                  {errors.description && <p className="text-red-500 text-xs font-bold px-2">{errors.description}</p>}
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('requestPhotos')}</label>
                  <div className="grid grid-cols-3 gap-4">
                    {photos.map((src, i) => (
                      <div key={i} className="aspect-square relative rounded-2xl overflow-hidden border-2 border-blue-500">
                        <img src={src} className="w-full h-full object-cover" />
                        <button type="button" onClick={() => setPhotos(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1">×</button>
                      </div>
                    ))}
                    {photos.length < 3 && (
                      <button type="button" onClick={() => photoInputRef.current?.click()} className="aspect-square border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-blue-400 hover:bg-blue-50 transition-all text-gray-400">
                        <span className="text-2xl">📸</span>
                        <span className="text-[8px] font-black uppercase tracking-widest">{t('finish')}</span>
                      </button>
                    )}
                  </div>
                  <input type="file" ref={photoInputRef} className="hidden" accept="image/*" multiple onChange={handlePhotoUpload} />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('cities')} *</label>
                    <select value={formData.city} onChange={e => updateFormData({ city: e.target.value, neighborhood: '' })} className={inputClasses('city')}>
                      <option value="">{t('selectCity')}</option>
                      {CITIES_DATA.map(c => <option key={c.fr} value={c.fr}>{c[language]}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('neighborhoods')}</label>
                    <select value={formData.neighborhood} onChange={e => updateFormData({ neighborhood: e.target.value })} disabled={!formData.city} className={inputClasses('neighborhood')}>
                      <option value="">{t('allNeighborhoods')}</option>
                      {CITIES_DATA.find(c => c.fr === formData.city)?.neighborhoods.map(n => <option key={n.fr} value={n.fr}>{n[language]}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('requestDate')} *</label>
                  <input type="date" value={formData.date} onChange={e => updateFormData({ date: e.target.value })} className={inputClasses('date')} />
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('requestUrgency')}</label>
                  <div className="flex gap-4">
                    {['normal', 'urgent'].map(u => (
                      <button key={u} type="button" onClick={() => updateFormData({ urgency: u })} className={`flex-1 py-5 rounded-2xl border-2 font-black transition-all ${formData.urgency === u ? (u === 'urgent' ? 'border-red-500 bg-red-50 text-red-700' : 'border-blue-500 bg-blue-50 text-blue-700') : 'border-gray-50 bg-white text-gray-400'}`}>
                        {u === 'normal' ? t('urgencyNormal') : t('urgencyUrgent')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8 animate-in slide-in-from-right-4 duration-300">
                <div className="bg-gray-50 p-8 rounded-[2rem] space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('requestBudget')}</label>
                    <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border-2 border-gray-100 focus-within:border-blue-500 transition-all">
                      <input type="text" value={formData.budget} onChange={e => updateFormData({ budget: e.target.value.replace(/[^0-9]/g, '') })} disabled={!formData.isNegotiable && formData.budget === ''} placeholder="Ex: 500" className="flex-1 p-3 font-black text-2xl outline-none bg-transparent text-center" />
                      <span className="font-black text-gray-300 text-xl pe-4">DH</span>
                    </div>
                  </div>
                  <label className="flex items-center gap-4 cursor-pointer group">
                    <div className={`w-6 h-6 rounded-md border-2 transition-all flex items-center justify-center ${formData.isNegotiable ? 'bg-blue-600 border-blue-600' : 'border-gray-300 group-hover:border-blue-400'}`}>
                      {formData.isNegotiable && <span className="text-white font-bold text-xs">✓</span>}
                    </div>
                    <input type="checkbox" className="hidden" checked={formData.isNegotiable} onChange={e => updateFormData({ isNegotiable: e.target.checked })} />
                    <span className="font-black text-gray-700">{t('requestBudgetNegotiable')}</span>
                  </label>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-2">{t('contactPreference')}</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {['whatsapp', 'call', 'message'].map(pref => (
                      <button key={pref} type="button" onClick={() => updateFormData({ contactPref: pref })} className={`p-4 rounded-2xl border-2 font-black text-sm transition-all ${formData.contactPref === pref ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-gray-50 bg-white text-gray-500 hover:border-blue-100'}`}>
                        {pref === 'whatsapp' ? t('prefWhatsApp') : pref === 'call' ? t('prefCall') : t('prefMessage')}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className={`mt-12 flex gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              {step > 1 && (
                <button type="button" onClick={() => setStep(s => s - 1)} className="flex-1 py-5 rounded-2xl font-black text-gray-400 bg-gray-50 hover:bg-gray-100 transition-all">{t('previous')}</button>
              )}
              {step < 3 ? (
                <button type="button" onClick={handleNext} className="flex-[2] bg-blue-600 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all">{t('next')}</button>
              ) : (
                <button type="submit" className="flex-[2] bg-blue-600 text-white py-5 rounded-2xl font-black text-lg shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all">{t('submitRequest')}</button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ServiceRequestForm;
