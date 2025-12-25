
import React, { useState } from 'react';
import { Dispute, DisputeMessage } from '../types';
import { useLanguage } from './LanguageContext';
import { DISPUTE_TYPES } from '../constants';

interface ProviderDashboardProps {
  disputes: Dispute[];
  currentUser: any;
  onUpdateDispute: (disputeId: string, message: string) => void;
}

const ProviderDashboard: React.FC<ProviderDashboardProps> = ({ disputes, currentUser, onUpdateDispute }) => {
  const { t, language, isRTL } = useLanguage();
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleSendReply = () => {
    if (selectedDispute && replyText.trim()) {
      onUpdateDispute(selectedDispute.id, replyText);
      setReplyText('');
    }
  };

  const getDisputeTypeLabel = (id: string) => {
    return DISPUTE_TYPES.find(dt => dt.id === id)?.label[language] || id;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-red-100 text-red-700';
      case 'pending_provider': return 'bg-orange-100 text-orange-700';
      case 'pending_moderator': return 'bg-blue-100 text-blue-700';
      case 'closed': return 'bg-gray-100 text-gray-500';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 animate-in fade-in duration-500">
      <div className={`mb-12 ${isRTL ? 'text-right' : 'text-left'}`}>
        <h1 className="text-4xl font-black text-gray-900 mb-2">
          {language === 'fr' ? 'Tableau de bord Prestataire' : 'لوحة تحكم المهني'}
        </h1>
        <p className="text-gray-500 font-bold">
          {language === 'fr' ? 'Gérez vos services et vos litiges' : 'قم بإدارة خدماتك ونزاعاتك'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar: Dispute List */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className={`text-xs font-black text-gray-400 uppercase tracking-widest px-2 ${isRTL ? 'text-right' : 'text-left'}`}>
            {language === 'fr' ? 'Litiges reçus' : 'النزاعات الواردة'}
          </h3>
          <div className="space-y-3">
            {disputes.length === 0 ? (
              <div className="p-8 bg-white rounded-3xl border border-dashed text-center text-gray-400 font-bold">
                {language === 'fr' ? 'Aucun litige en cours' : 'لا توجد نزاعات حالية'}
              </div>
            ) : (
              disputes.map(dispute => (
                <button
                  key={dispute.id}
                  onClick={() => setSelectedDispute(dispute)}
                  className={`w-full p-6 rounded-3xl border-2 transition-all text-left flex flex-col gap-2 group ${selectedDispute?.id === dispute.id ? 'bg-white border-blue-500 shadow-xl shadow-blue-50' : 'bg-white border-transparent hover:border-gray-200'}`}
                >
                  <div className={`flex justify-between items-start gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <span className="font-black text-gray-900 truncate">{dispute.clientName}</span>
                    <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-lg ${getStatusColor(dispute.status)}`}>
                      {dispute.status}
                    </span>
                  </div>
                  <span className={`text-xs font-bold text-gray-500 ${isRTL ? 'text-right' : 'text-left'}`}>
                    {getDisputeTypeLabel(dispute.type)}
                  </span>
                  <span className={`text-[10px] text-gray-400 font-medium ${isRTL ? 'text-right' : 'text-left'}`}>
                    {dispute.createdAt.toLocaleDateString()}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Content: Dispute Details & Chat */}
        <div className="lg:col-span-8">
          {selectedDispute ? (
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/50 flex flex-col h-[700px] animate-in slide-in-from-right-4">
              {/* Header */}
              <div className={`p-8 border-b border-gray-50 flex justify-between items-center ${isRTL ? 'flex-row-reverse' : ''}`}>
                <div>
                  <h2 className="text-xl font-black text-gray-900">{selectedDispute.clientName}</h2>
                  <p className="text-sm text-gray-400 font-bold uppercase tracking-widest">
                    {getDisputeTypeLabel(selectedDispute.type)}
                  </p>
                </div>
                <div className={`text-[10px] font-black px-4 py-2 rounded-full ${getStatusColor(selectedDispute.status)}`}>
                  Status: {selectedDispute.status}
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-gray-50/30">
                {/* Initial Dispute description */}
                <div className={`flex flex-col gap-2 max-w-[80%] ${isRTL ? 'self-end items-end' : 'self-start items-start'}`}>
                  <div className="bg-gray-200 text-gray-800 p-5 rounded-3xl rounded-tl-none font-medium shadow-sm">
                    {selectedDispute.description}
                  </div>
                  <span className="text-[10px] font-black text-gray-400 uppercase px-2">CLIENT • {selectedDispute.createdAt.toLocaleTimeString()}</span>
                </div>

                {/* Conversation History */}
                {selectedDispute.messages.map(msg => (
                  <div key={msg.id} className={`flex flex-col gap-2 max-w-[80%] ${msg.senderType === 'provider' ? (isRTL ? 'self-start items-start' : 'self-end items-end') : (isRTL ? 'self-end items-end' : 'self-start items-start')}`}>
                    <div className={`p-5 rounded-3xl shadow-sm font-medium ${msg.senderType === 'provider' ? 'bg-blue-600 text-white rounded-tr-none' : msg.senderType === 'moderator' ? 'bg-orange-100 text-orange-800 border-2 border-orange-200' : 'bg-white text-gray-800 border-2 border-gray-50'}`}>
                      {msg.text}
                    </div>
                    <span className={`text-[10px] font-black text-gray-400 uppercase px-2`}>
                      {msg.senderName} • {msg.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>

              {/* Reply Input */}
              <div className="p-6 border-t border-gray-50 bg-white">
                <div className={`flex gap-4 items-end ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={language === 'fr' ? 'Votre réponse...' : 'ردك...'}
                    className={`flex-1 p-5 bg-gray-50 rounded-2xl border-2 border-transparent focus:border-blue-500 focus:bg-white outline-none font-bold text-gray-700 transition-all resize-none h-24 ${isRTL ? 'text-right' : 'text-left'}`}
                  />
                  <button
                    onClick={handleSendReply}
                    disabled={!replyText.trim()}
                    className="bg-blue-600 text-white p-5 rounded-2xl font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-40 active:scale-95"
                  >
                    <svg className={`w-6 h-6 ${isRTL ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full bg-white rounded-[2.5rem] border-2 border-dashed border-gray-100 flex flex-col items-center justify-center p-20 text-center gap-4">
              <div className="text-6xl grayscale">⚖️</div>
              <h3 className="text-xl font-black text-gray-900">
                {language === 'fr' ? 'Sélectionnez un litige' : 'اختر نزاعا'}
              </h3>
              <p className="text-gray-400 font-medium">
                {language === 'fr' ? 'Consultez les détails et répondez aux réclamations de vos clients.' : 'اطلع على التفاصيل وقم بالرد على شكاوى عملائك.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProviderDashboard;
