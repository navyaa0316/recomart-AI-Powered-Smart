export type Category =
  | 'Electronics'
  | 'Fashion'
  | 'Books'
  | 'Sports'
  | 'Beauty'
  | 'Gaming';

export const ALL_CATEGORIES: Category[] = [
  'Electronics',
  'Fashion',
  'Books',
  'Sports',
  'Beauty',
  'Gaming',
];

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: Category;
  brand: string;
  rating: number;
  reviewCount: number;
  popularityScore: number; // 0-100
  imageUrl: string;
  tags: string[];
  inStock: boolean;
}

export interface UserPreferences {
  priceSensitivity: 'budget' | 'balanced' | 'premium';
  discoverDiversity: boolean;
  notificationsEnabled: boolean;
}

export interface BrowsingEntry {
  productId: string;
  viewCount: number;
  lastViewedAt: string;
}

export interface AnonymousUser {
  id: string; // UUID v4
  onboarded: boolean;
  interests: Category[];
  preferences: UserPreferences;
  likes: string[]; // product IDs
  ratings: Record<string, number>; // productId -> 1..5
  browsingHistory: BrowsingEntry[];
  wishlist: string[]; // product IDs
  createdAt: string;
  lastActiveAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface RecommendationBreakdown {
  content: number; // 0..1
  collaborative: number; // 0..1
  popularity: number; // 0..1
}

export interface RecommendedProduct {
  product: Product;
  score: number; // 0..1
  breakdown: RecommendationBreakdown;
  reason: string;
  primarySignal: 'content' | 'collaborative' | 'popularity' | 'hybrid';
  rank: number;
}

export interface PrecisionMetrics {
  overallPrecisionAt5: number;
  coldStartPrecisionAt5: number;
  activeUserPrecisionAt5: number;
  categoryDiversityScore: number; // unique categories / 5
  evaluatedUsersCount: number;
  perUserSamples: {
    userId: string;
    segment: 'Cold Start' | 'Active Shopper';
    precisionAt5: number;
    hits: number;
    uniqueCategories: number;
  }[];
}
