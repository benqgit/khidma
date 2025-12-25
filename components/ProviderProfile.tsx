
import React, { useState, useEffect, useRef } from 'react';
import { Provider, ProviderReview } from '../types';
import { useLanguage } from './LanguageContext';
import { CATEGORIES, DISPUTE_TYPES } from '../constants';
import WhatsAppButton from './WhatsAppButton';

interface ProviderProfileProps {
  provider: Provider;
  currentUser: any;
  onBack: () => void;
  onDiscuss: () => void;
  onLoginRequired: (intent?: 'details' | 'dispute' | 'review') => void;
  onDisputeOpened?: (type: string, reason: string) => void;
  onReviewSubmitted?: (rating: number, comment: string, photos: string[]) => void;
  initialView?: 'details' | 'dispute' | 'review';
}

type ProfileView = 'details' | 'dispute' | 'review';

const ProviderProfile: React.FC<ProviderProfileProps> = ({ 
  provider, 
  currentUser, 
  onBack, 
  onDiscuss, 
  onLoginRequired,
  onDisputeOpened,
  onReviewSubmitted,
  initialView = 'details'
}) => {
  const { t, language, isRTL } = useLanguage();
  const [activeView, setActiveView] = useState<ProfileView>(initialView);
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  
  // Dispute State
  const [disputeType, setDisputeType] = useState('');
  const [disputeReason, setDisputeReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [disputeSubmitted, setDisputeSubmitted] = useState(false);

  // Review State
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewPhotos, setReviewPhotos] = useState<string[]>([]);
  const [isReviewSubmitting, setIsReviewSubmitting] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const reviewPhotoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setActiveView(initialView);
  }, [initialView, provider.id]);

  const categoryData = CATEGORIES.find(c => c.id === provider.category);

  const openLightbox = (images: string[], index: number) => {
    setLightboxImages(images);
    setActiveImageIndex(index);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeImageIndex !== null) {
      setActiveImageIndex(activeImageIndex === 0 ? lightboxImages.length - 1 : activeImageIndex - 1);
    }
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeImageIndex !== null) {
      setActiveImageIndex(activeImageIndex === lightboxImages.length - 1 ? 0 : activeImageIndex + 1);
    }
  };

  const handleSubmitDispute = (e: React.FormEvent) => {
    e.preventDefault();
    if (disputeReason.trim().length > 10 && disputeType) {
      setIsSubmitting(true);
      if (onDisputeOpened) {
        onDisputeOpened(disputeType, disputeReason);
      }
      
      setTimeout(() => {
        setIsSubmitting(false);
        setDisputeSubmitted(true);
        setTimeout(() => {
          setActiveView('details');
          setDisputeSubmitted(false);
          setDisputeReason('');
          setDisputeType('');
        }, 3000);
      }, 1000);
    }
  };

  const handleReviewPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setReviewPhotos(prev => [...prev, reader.result as string].slice(0, 3));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewRating > 0 && reviewComment.trim().length > 5) {
      setIsReviewSubmitting(true);
      if (onReviewSubmitted) {
        onReviewSubmitted(reviewRating, reviewComment, reviewPhotos);
      }
      
      setTimeout(() => {
        setIsReviewSubmitting(false);
        setReviewSubmitted(true);
        setTimeout(() => {
          setActiveView('details');
          setReviewSubmitted(false);
          setReviewRating(0);
          setReviewComment('');
          setReviewPhotos([]);
        }, 3000);
      }, 1200);
    }
  };

  if (activeView === 'dispute') {
    return (
      <div className="min-h-screen bg-white md:bg-gray-50/50 py-12 px-4 animate-in fade-in duration-300">
        <div className="max-w-xl mx-auto">
          <button 
            onClick={() => setActiveView('details')}
            className={`flex items-center gap-2 text-gray-500 hover:text-blue-600 font-bold mb-8 transition-colors text-sm ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <svg className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            {t('previous').toUpperCase()}
          </button>

          <div className="bg-white rounded-[2rem] shadow-xl md:shadow-2xl md:shadow-gray-200/40 p-8 md:p-10 border border-gray-100">
            {!disputeSubmitted ? (
              <form onSubmit={handleSubmitDispute} className="space-y-8">
                <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('openDispute')}</h1>
                  <p className="text-gray-500 text-sm font-medium leading-relaxed">
                    {language === 'fr' 
                      ? 'Détaillez le problème rencontré avec ce prestataire pour que nos modérateurs puissent intervenir.' 
                      : 'يرجى توضيح المشكلة التي واجهتها مع هذا المهني حتى يتمكن المشرفون لدينا من التدخل.'}
                  </p>
                </div>

                <div className="space-y-3">
                  <label className={`block text-[10px] font-bold text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('disputeTypeLabel')}
                  </label>
                  <div className="relative">
                    <select 
                      value={disputeType}
                      onChange={(e) => setDisputeType(e.target.value)}
                      className={`w-full p-4 bg-gray-50 rounded-xl border border-gray-100 focus:border-blue-500 focus:bg-white outline-none font-bold text-gray-700 transition-all appearance-none cursor-pointer text-sm ${isRTL ? 'text-right' : 'text-left'}`}
                    >
                      <option value="">{language === 'fr' ? '-- Sélectionner le motif --' : '-- اختر نوع المشكلة --'}</option>
                      {DISPUTE_TYPES.map(type => (
                        <option key={type.id} value={type.id}>{type.label[language]}</option>
                      ))}
                    </select>
                    <div className={`absolute top-1/2 -translate-y-1/2 pointer-events-none ${isRTL ? 'left-4' : 'right-4'}`}>
                      <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className={`block text-[10px] font-bold text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('requestDescription')}
                  </label>
                  <textarea 
                    value={disputeReason} 
                    onChange={(e) => setDisputeReason(e.target.value)}
                    className={`w-full h-40 p-5 bg-gray-50 rounded-xl border border-gray-100 focus:border-blue-500 focus:bg-white outline-none font-medium text-gray-700 transition-all resize-none text-sm placeholder:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}
                    placeholder={t('disputeReasonPlaceholder')}
                  ></textarea>
                </div>

                <div className={`flex items-center gap-3 pt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <button 
                    type="button"
                    onClick={() => setActiveView('details')}
                    className="flex-1 py-4 font-bold text-gray-400 hover:text-gray-700 transition-colors text-sm"
                  >
                    {t('disputeCancel')}
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting || !disputeType || disputeReason.length < 10}
                    className="flex-[2] bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                  >
                    {isSubmitting ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : t('disputeSubmit')}
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-10 space-y-5 animate-in zoom-in-95">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto text-green-600 text-2xl">✓</div>
                <h2 className="text-xl font-bold text-gray-900">{t('disputeSuccess')}</h2>
                <p className="text-gray-400 text-sm font-medium">{language === 'fr' ? 'Retour automatique au profil...' : 'جاري العودة للملف الشخصي...'}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (activeView === 'review') {
    return (
      <div className="min-h-screen bg-white md:bg-gray-50/50 py-12 px-4 animate-in fade-in duration-300">
        <div className="max-w-xl mx-auto">
          <button 
            onClick={() => setActiveView('details')}
            className={`flex items-center gap-2 text-gray-500 hover:text-blue-600 font-bold mb-8 transition-colors text-sm ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <svg className={`w-4 h-4 ${isRTL ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            {t('previous').toUpperCase()}
          </button>

          <div className="bg-white rounded-[2rem] shadow-xl md:shadow-2xl md:shadow-gray-200/40 p-8 md:p-10 border border-gray-100">
            {!reviewSubmitted ? (
              <form onSubmit={handleSubmitReview} className="space-y-8">
                <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">{t('reviewTitle')}</h1>
                  <p className="text-gray-500 text-sm font-medium leading-relaxed">
                    {t('reviewSubtitle')}
                  </p>
                </div>

                {/* Star Rating */}
                <div className="space-y-4">
                  <label className={`block text-[10px] font-bold text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('reviewRatingLabel')}
                  </label>
                  <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className={`text-3xl transition-all active:scale-90 ${star <= reviewRating ? 'text-yellow-400' : 'text-gray-200'}`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                {/* Comment */}
                <div className="space-y-3">
                  <label className={`block text-[10px] font-bold text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('reviewCommentLabel')}
                  </label>
                  <textarea 
                    value={reviewComment} 
                    onChange={(e) => setReviewComment(e.target.value)}
                    className={`w-full h-32 p-5 bg-gray-50 rounded-xl border border-gray-100 focus:border-blue-500 focus:bg-white outline-none font-medium text-gray-700 transition-all resize-none text-sm placeholder:text-gray-300 ${isRTL ? 'text-right' : 'text-left'}`}
                    placeholder={language === 'fr' ? 'Parlez-nous de la qualité du travail, de la ponctualité...' : 'حدثنا عن جودة العمل، المواعيد...'}
                  ></textarea>
                </div>

                {/* Work Photos */}
                <div className="space-y-4">
                  <label className={`block text-[10px] font-bold text-gray-400 uppercase tracking-widest ${isRTL ? 'text-right' : 'text-left'}`}>
                    {t('reviewPhotosLabel')}
                  </label>
                  <div className={`grid grid-cols-3 gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    {reviewPhotos.map((src, idx) => (
                      <div key={idx} className="aspect-square relative rounded-xl overflow-hidden border border-gray-100 shadow-sm">
                        <img src={src} className="w-full h-full object-cover" alt="Review work" />
                        <button type="button" onClick={() => setReviewPhotos(prev => prev.filter((_, i) => i !== idx))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-black">×</button>
                      </div>
                    ))}
                    {reviewPhotos.length < 3 && (
                      <button 
                        type="button" 
                        onClick={() => reviewPhotoInputRef.current?.click()}
                        className="aspect-square border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-blue-400 hover:bg-blue-50 transition-all text-gray-400"
                      >
                        <span className="text-xl">📸</span>
                        <span className="text-[8px] font-black uppercase tracking-widest">{t('finish')}</span>
                      </button>
                    )}
                  </div>
                  <input type="file" multiple ref={reviewPhotoInputRef} className="hidden" accept="image/*" onChange={handleReviewPhotoUpload} />
                </div>

                <div className={`flex items-center gap-3 pt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <button 
                    type="submit"
                    disabled={isReviewSubmitting || reviewRating === 0 || reviewComment.length < 5}
                    className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                  >
                    {isReviewSubmitting ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : t('reviewSubmit')}
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-10 space-y-5 animate-in zoom-in-95">
                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto text-green-600 text-2xl">✓</div>
                <h2 className="text-xl font-bold text-gray-900">{t('reviewSuccess')}</h2>
                <p className="text-gray-400 text-sm font-medium">{language === 'fr' ? 'Retour automatique au profil...' : 'جاري العودة للملف الشخصي...'}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white animate-in fade-in duration-300 pb-20">
      
      {/* 🖼 Lightbox */}
      {activeImageIndex !== null && (
        <div 
          className="fixed inset-0 z-[200] bg-gray-950/90 backdrop-blur-md flex items-center justify-center p-4 md:p-10"
          onClick={() => setActiveImageIndex(null)}
        >
          <button className="absolute top-6 right-6 text-white/50 hover:text-white transition-all z-[210] p-2">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          
          <button onClick={handlePrevImage} className={`absolute ${isRTL ? 'right-4' : 'left-4'} p-4 text-white/40 hover:text-white transition-all`}>
            <svg className={`w-10 h-10 ${isRTL ? '' : 'rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
          
          <img 
            src={lightboxImages[activeImageIndex]} 
            className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl" 
            alt="Enlarged view" 
          />

          <button onClick={handleNextImage} className={`absolute ${isRTL ? 'left-4' : 'right-4'} p-4 text-white/40 hover:text-white transition-all`}>
            <svg className={`w-10 h-10 ${isRTL ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      )}

      {/* 🧭 Sticky Nav */}
      <div className="sticky top-16 bg-white/95 backdrop-blur-sm border-b z-40 px-6 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <button onClick={onBack} className={`flex items-center gap-2 text-gray-500 font-bold hover:text-blue-600 transition-all group text-sm ${isRTL ? 'flex-row-reverse' : ''}`}>
            <svg className={`w-4 h-4 transition-transform ${isRTL ? 'rotate-180 group-hover:translate-x-1' : 'group-hover:-translate-x-1'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            <span className="uppercase tracking-widest text-[11px] font-black">{t('previous')}</span>
          </button>
          
          <div className={`flex items-center gap-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button 
              onClick={() => {
                if (currentUser) setActiveView('review');
                else onLoginRequired('review');
              }}
              className="flex items-center gap-2 text-blue-600 font-black text-[10px] uppercase tracking-widest hover:text-blue-700 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
              {t('giveReview').toUpperCase()}
            </button>
            <button 
              onClick={() => {
                if (currentUser) setActiveView('dispute');
                else onLoginRequired('dispute');
              }}
              className="flex items-center gap-2 text-red-400 font-black text-[10px] uppercase tracking-widest hover:text-red-500 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              {t('reportProblem').toUpperCase()}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          <div className="lg:col-span-8 space-y-12">
            
            <section className={`flex flex-col md:flex-row items-center md:items-start gap-8 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
               <div className="relative shrink-0">
                  <div className="w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] overflow-hidden border-4 border-gray-50 shadow-lg">
                    <img src={provider.avatar} className="w-full h-full object-cover" alt={provider.name} />
                  </div>
                  {provider.isVerified && (
                    <div className={`absolute -bottom-1 ${isRTL ? '-left-1' : '-right-1'} bg-blue-600 text-white p-1 rounded-lg shadow-md`}>
                       <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    </div>
                  )}
               </div>
               <div className={`flex-1 text-center md:text-start ${isRTL ? 'md:text-right' : 'md:text-left'} space-y-3`}>
                  <div className={`flex flex-col md:flex-row md:items-center gap-4 ${isRTL ? 'md:flex-row-reverse' : ''}`}>
                    <h1 className="text-4xl font-black text-gray-900 tracking-tight">{provider.name}</h1>
                    <span className="bg-gray-100 text-gray-600 px-4 py-1 rounded-lg text-[11px] font-black uppercase tracking-widest">
                      {categoryData?.label[language]}
                    </span>
                  </div>
                  <div className={`flex items-center justify-center md:justify-start gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                     <div className="flex items-center gap-1.5">
                        <span className="text-yellow-400 text-xl">★</span>
                        <span className="font-black text-gray-900 text-xl">{provider.rating.toFixed(2)}</span>
                     </div>
                     <span className="text-gray-400 font-black text-xs uppercase tracking-widest">
                       {provider.reviewsCount} {t('reviews').toUpperCase()}
                     </span>
                  </div>
                  <p className="text-lg text-gray-500 leading-relaxed font-medium max-w-2xl">
                    {provider.bio[language]}
                  </p>
               </div>
            </section>

            <section className="space-y-6">
              <h3 className={`text-xl font-black text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>
                {t('servicesOffered')}
              </h3>
              <div className={`flex flex-wrap gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                {provider.categorySubServices?.map((sub, i) => (
                  <div key={i} className="bg-gray-50 border border-gray-100 px-5 py-3 rounded-2xl text-sm font-black text-gray-700 flex items-center gap-3">
                     <span className="text-yellow-500">⚡</span>
                     {sub}
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-6">
              <h3 className={`text-xl font-black text-gray-900 ${isRTL ? 'text-right' : 'text-left'}`}>
                {t('portfolio')}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                 {provider.portfolio.map((img, i) => (
                   <div 
                     key={i} 
                     onClick={() => openLightbox(provider.portfolio, i)}
                     className="group relative aspect-square rounded-[2rem] overflow-hidden bg-gray-50 border border-gray-100 cursor-pointer transition-all hover:ring-8 hover:ring-blue-50 shadow-sm"
                   >
                     <img src={img} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Work" />
                     <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-all"></div>
                   </div>
                 ))}
              </div>
            </section>

            {/* NEW: Reviews List Section */}
            <section className="space-y-10 pt-10 border-t border-gray-100">
               <div className={`flex justify-between items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                 <h3 className="text-2xl font-black text-gray-900">{t('reviews')}</h3>
                 <button 
                  onClick={() => { if (currentUser) setActiveView('review'); else onLoginRequired('review'); }}
                  className="text-blue-600 font-black text-[10px] uppercase tracking-widest hover:underline"
                 >
                   {t('giveReview')}
                 </button>
               </div>

               <div className="space-y-8">
                 {provider.reviews?.map((review, idx) => (
                   <div key={idx} className={`bg-gray-50/50 p-8 rounded-[2.5rem] border border-gray-100 space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500 delay-[${idx * 100}ms]`}>
                      <div className={`flex justify-between items-start ${isRTL ? 'flex-row-reverse' : ''}`}>
                         <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-xl shadow-sm font-black text-blue-600">
                               {review.userName.charAt(0)}
                            </div>
                            <div className={`${isRTL ? 'text-right' : 'text-left'}`}>
                               <div className="font-black text-gray-900">{review.userName}</div>
                               <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{review.date[language]}</div>
                            </div>
                         </div>
                         <div className={`flex items-center gap-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                            {[1, 2, 3, 4, 5].map(star => (
                              <span key={star} className={`text-base ${star <= review.rating ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
                            ))}
                         </div>
                      </div>
                      <p className={`text-gray-600 font-medium leading-relaxed ${isRTL ? 'text-right' : 'text-left'}`}>
                        {review.comment}
                      </p>
                      {review.photos && review.photos.length > 0 && (
                        <div className={`flex gap-3 pt-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                           {review.photos.map((photo, pIdx) => (
                             <div 
                               key={pIdx} 
                               onClick={() => openLightbox(review.photos!, pIdx)}
                               className="w-20 h-20 rounded-2xl overflow-hidden border border-gray-100 cursor-pointer hover:ring-4 hover:ring-blue-50 transition-all shadow-sm"
                             >
                                <img src={photo} className="w-full h-full object-cover" alt="Review detail" />
                             </div>
                           ))}
                        </div>
                      )}
                   </div>
                 ))}
               </div>
            </section>
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-40 space-y-4">
              <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-2xl shadow-gray-200/50 space-y-8 text-center">
                 <div className="space-y-1">
                    <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">{t('startingFrom')}</span>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-5xl font-black text-gray-900">{provider.priceStarting}</span>
                      <span className="text-xl font-black text-blue-600">{t('currency')}</span>
                    </div>
                 </div>

                 <div className="space-y-3">
                    {currentUser ? (
                      <div className="w-full bg-blue-50 text-blue-900 font-black py-5 rounded-2xl flex items-center justify-center gap-3 border border-blue-100 text-base">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                        <span className="tracking-widest">{provider.phone}</span>
                      </div>
                    ) : (
                      <button 
                        onClick={() => onLoginRequired('details')}
                        className="w-full bg-gray-50 hover:bg-gray-100 text-gray-400 font-black py-5 rounded-2xl border-2 border-dashed border-gray-200 transition-all flex items-center justify-center gap-3 text-sm uppercase tracking-widest"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        <span>{language === 'fr' ? 'S\'identifier pour voir' : 'سجل الدخول للمشاهدة'}</span>
                      </button>
                    )}

                    {currentUser ? (
                      <WhatsAppButton phone={`212${provider.phone.slice(1)}`} providerName={provider.name} />
                    ) : (
                      <button 
                        onClick={() => onLoginRequired('details')}
                        className="w-full bg-green-500 hover:bg-green-600 text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-green-100 text-base"
                      >
                        {t('contactWhatsApp')}
                      </button>
                    )}
                 </div>

                 <div className="pt-6 border-t border-gray-50">
                    <p className="text-[11px] text-gray-400 font-black leading-relaxed px-4 uppercase tracking-wider">
                      {language === 'fr' 
                        ? "Khidma.ma sécurise vos mises en relation."
                        : "خدمة.ما تضمن لك تواصلك المهني."}
                    </p>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-gray-50/50 p-6 rounded-[2rem] text-center border border-gray-100">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">{t('experience').toUpperCase()}</span>
                    <span className="text-base font-black text-gray-800">{provider.experience[language]}</span>
                 </div>
                 <div className="bg-gray-50/50 p-6 rounded-[2rem] text-center border border-gray-100">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">{t('prestationsRealized').toUpperCase()}</span>
                    <span className="text-base font-black text-gray-800">{provider.realizedCount}</span>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProviderProfile;
