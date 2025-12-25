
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
}

export interface Provider {
  id: string;
  userId: string;
  name: string;
  category: string;
  categorySubServices?: string[]; // Liste des sous-services (ex: ["Nettoyage vitres", "Repassage"])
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
}

export interface SearchFilters {
  city: string;
  category: string;
  minRating: number;
  budgetRange: [number, number];
}
