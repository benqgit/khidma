
export type Language = 'fr' | 'ar';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: 'client' | 'provider';
  avatar?: string;
  isVerified: boolean;
}

export interface ServiceCategory {
  id: string;
  label: { fr: string; ar: string };
  icon: string;
  color: string;
}

export interface ProviderReview {
  userName: string;
  rating: number;
  comment: string;
  date: { fr: string; ar: string };
  photos?: string[];
}

export interface Provider {
  id: string;
  userId: string;
  name: string;
  category: string;
  categorySubServices?: string[];
  city: string;
  neighborhood?: string;
  rating: number;
  reviewsCount: number;
  priceStarting: number;
  phone: string;
  bio: { fr: string; ar: string };
  isVerified: boolean;
  isTop: boolean;
  isFast: boolean;
  isHighlyRequested?: boolean;
  isEcoFriendly?: boolean;
  isExcellentOffer?: boolean;
  avatar: string;
  portfolio: string[];
  realizedCount: number;
  diploma?: { fr: string; ar: string };
  experience: { fr: string; ar: string };
  equipment: { fr: string; ar: string };
  tags: { fr: string; ar: string }[];
  highlightedReview?: ProviderReview;
  reviews?: ProviderReview[];
}

export interface DisputeMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderType: 'client' | 'provider' | 'moderator';
  text: string;
  timestamp: Date;
}

export interface Dispute {
  id: string;
  providerId: string;
  providerName: string;
  clientId: string;
  clientName: string;
  type: string;
  description: string;
  status: 'open' | 'pending_provider' | 'pending_moderator' | 'closed';
  createdAt: Date;
  messages: DisputeMessage[];
}

export interface SearchFilters {
  city: string;
  category: string;
  minRating: number;
  budgetRange: [number, number];
}
