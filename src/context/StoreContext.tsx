import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  AnonymousUser,
  CartItem,
  Category,
  PrecisionMetrics,
  Product,
  RecommendedProduct,
  UserPreferences,
} from '../types';
import { PRODUCTS } from '../data/products';
import { SYNTHETIC_USERS } from '../data/syntheticUsers';
import { generateHybridRecommendations } from '../engine/recommender';
import { evaluatePrecisionAt5 } from '../engine/evaluation';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const STORAGE_USER_KEY = 'smartrecom_anon_user_v1';
const STORAGE_CART_KEY = 'smartrecom_cart_v1';
const STORAGE_USERS_POOL_KEY = 'smartrecom_users_pool_v1';

function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function createFreshAnonymousUser(): AnonymousUser {
  const now = new Date().toISOString();
  return {
    id: generateUUID(),
    onboarded: false,
    interests: [],
    preferences: {
      priceSensitivity: 'balanced',
      discoverDiversity: true,
      notificationsEnabled: true,
    },
    likes: [],
    ratings: {},
    browsingHistory: [],
    wishlist: [],
    createdAt: now,
    lastActiveAt: now,
  };
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

interface StoreContextValue {
  products: Product[];
  currentUser: AnonymousUser;
  allUsers: AnonymousUser[];
  cart: CartItem[];
  recommendations: RecommendedProduct[];
  precisionMetrics: PrecisionMetrics;
  supabaseConnected: boolean;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (message: string, type?: ToastMessage['type']) => void;
  completeOnboarding: (interests: Category[], preferences?: Partial<UserPreferences>) => Promise<void>;
  updateInterests: (interests: Category[]) => Promise<void>;
  updatePreferences: (preferences: Partial<UserPreferences>) => Promise<void>;
  toggleLike: (productId: string) => Promise<void>;
  rateProduct: (productId: string, rating: number) => Promise<void>;
  recordView: (productId: string) => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  addToCart: (productId: string, quantity?: number) => Promise<void>;
  updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  resetAnonymousSession: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products] = useState<Product[]>(PRODUCTS);

  const [currentUser, setCurrentUser] = useState<AnonymousUser>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USER_KEY);
      if (saved) return JSON.parse(saved) as AnonymousUser;
    } catch {
      // ignore storage errors
    }
    return createFreshAnonymousUser();
  });

  const [syntheticPool, setSyntheticPool] = useState<AnonymousUser[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USERS_POOL_KEY);
      if (saved) return JSON.parse(saved) as AnonymousUser[];
    } catch {
      // ignore
    }
    return SYNTHETIC_USERS;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      if (saved) return JSON.parse(saved) as CartItem[];
    } catch {
      // ignore
    }
    return [];
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = generateUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist user & cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(currentUser));
    } catch {
      // ignore
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_USERS_POOL_KEY, JSON.stringify(syntheticPool));
    } catch {
      // ignore
    }
  }, [syntheticPool]);

  // Sync anonymous user record to Supabase if configured
  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('anonymous_users')
      .upsert(
        {
          id: currentUser.id,
          onboarded: currentUser.onboarded,
          preferences: currentUser.preferences,
          last_active_at: currentUser.lastActiveAt,
        },
        { onConflict: 'id' }
      )
      .then(() => {
        // synced silently
      });
  }, [currentUser.id, currentUser.onboarded, currentUser.preferences, currentUser.lastActiveAt]);

  const allUsers = useMemo(() => {
    const filtered = syntheticPool.filter((u) => u.id !== currentUser.id);
    return [currentUser, ...filtered];
  }, [currentUser, syntheticPool]);

  const recommendations = useMemo(() => {
    return generateHybridRecommendations(currentUser, products, allUsers, 5);
  }, [currentUser, products, allUsers]);

  const precisionMetrics = useMemo(() => {
    return evaluatePrecisionAt5(allUsers, products);
  }, [allUsers, products]);

  // Sync cached recommendations to Supabase when configured
  useEffect(() => {
    if (!supabase || recommendations.length === 0) return;
    const rows = recommendations.map((rec) => ({
      user_id: currentUser.id,
      product_id: rec.product.id,
      score: rec.score,
      content_score: rec.breakdown.content,
      collaborative_score: rec.breakdown.collaborative,
      popularity_score: rec.breakdown.popularity,
      reason: rec.reason,
      rank: rec.rank,
      generated_at: new Date().toISOString(),
    }));
    supabase.from('recommendations').upsert(rows, { onConflict: 'user_id,product_id' }).then(() => {});
  }, [recommendations, currentUser.id]);

  const completeOnboarding = async (
    interests: Category[],
    preferences?: Partial<UserPreferences>
  ) => {
    const now = new Date().toISOString();
    setCurrentUser((prev) => ({
      ...prev,
      onboarded: true,
      interests,
      preferences: { ...prev.preferences, ...preferences },
      lastActiveAt: now,
    }));

    if (supabase) {
      await supabase.from('user_interests').delete().eq('user_id', currentUser.id);
      await supabase.from('user_interests').insert(
        interests.map((category) => ({ user_id: currentUser.id, category }))
      );
    }
    notify('Your AI taste profile is ready! Recommendations updated.');
  };

  const updateInterests = async (interests: Category[]) => {
    const now = new Date().toISOString();
    setCurrentUser((prev) => ({
      ...prev,
      onboarded: interests.length >= 3,
      interests,
      lastActiveAt: now,
    }));
    if (supabase) {
      await supabase.from('user_interests').delete().eq('user_id', currentUser.id);
      if (interests.length > 0) {
        await supabase.from('user_interests').insert(
          interests.map((category) => ({ user_id: currentUser.id, category }))
        );
      }
    }
    notify('Interests updated — For You feed refreshed!');
  };

  const updatePreferences = async (preferences: Partial<UserPreferences>) => {
    const now = new Date().toISOString();
    setCurrentUser((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...preferences },
      lastActiveAt: now,
    }));
    notify('Shopping preferences saved.');
  };

  const toggleLike = async (productId: string) => {
    const isLiked = currentUser.likes.includes(productId);
    const now = new Date().toISOString();
    setCurrentUser((prev) => ({
      ...prev,
      likes: isLiked
        ? prev.likes.filter((id) => id !== productId)
        : [...prev.likes, productId],
      lastActiveAt: now,
    }));

    if (supabase) {
      if (isLiked) {
        await supabase
          .from('product_likes')
          .delete()
          .eq('user_id', currentUser.id)
          .eq('product_id', productId);
      } else {
        await supabase
          .from('product_likes')
          .upsert({ user_id: currentUser.id, product_id: productId }, { onConflict: 'user_id,product_id' });
      }
    }
    notify(isLiked ? 'Removed like' : 'Liked! AI recommendations refined.', 'info');
  };

  const rateProduct = async (productId: string, rating: number) => {
    const now = new Date().toISOString();
    setCurrentUser((prev) => ({
      ...prev,
      ratings: { ...prev.ratings, [productId]: rating },
      lastActiveAt: now,
    }));

    if (supabase) {
      await supabase
        .from('product_ratings')
        .upsert(
          { user_id: currentUser.id, product_id: productId, rating, updated_at: now },
          { onConflict: 'user_id,product_id' }
        );
    }
    notify(`Rated ${rating}★ — taste profile updated!`);
  };

  const recordView = useCallback(
    async (productId: string) => {
      const now = new Date().toISOString();
      setCurrentUser((prev) => {
        const existing = prev.browsingHistory.find((b) => b.productId === productId);
        const updatedHistory = existing
          ? prev.browsingHistory.map((b) =>
              b.productId === productId
                ? { ...b, viewCount: b.viewCount + 1, lastViewedAt: now }
                : b
            )
          : [{ productId, viewCount: 1, lastViewedAt: now }, ...prev.browsingHistory];

        return {
          ...prev,
          browsingHistory: updatedHistory.slice(0, 30),
          lastActiveAt: now,
        };
      });

      if (supabase) {
        await supabase
          .from('browsing_history')
          .upsert(
            { user_id: currentUser.id, product_id: productId, last_viewed_at: now },
            { onConflict: 'user_id,product_id' }
          );
      }
    },
    [currentUser.id]
  );

  const toggleWishlist = async (productId: string) => {
    const exists = currentUser.wishlist.includes(productId);
    const now = new Date().toISOString();
    setCurrentUser((prev) => ({
      ...prev,
      wishlist: exists
        ? prev.wishlist.filter((id) => id !== productId)
        : [...prev.wishlist, productId],
      lastActiveAt: now,
    }));

    if (supabase) {
      if (exists) {
        await supabase
          .from('wishlists')
          .delete()
          .eq('user_id', currentUser.id)
          .eq('product_id', productId);
      } else {
        await supabase
          .from('wishlists')
          .upsert({ user_id: currentUser.id, product_id: productId }, { onConflict: 'user_id,product_id' });
      }
    }
    notify(exists ? 'Removed from Wishlist' : 'Saved to Wishlist!');
  };

  const addToCart = async (productId: string, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === productId);
      if (existing) {
        return prev.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { productId, quantity }];
    });

    if (supabase) {
      const existing = cart.find((c) => c.productId === productId);
      const nextQty = (existing?.quantity || 0) + quantity;
      await supabase
        .from('cart_items')
        .upsert(
          { user_id: currentUser.id, product_id: productId, quantity: nextQty },
          { onConflict: 'user_id,product_id' }
        );
    }
    const prod = products.find((p) => p.id === productId);
    notify(`Added ${prod ? prod.name.slice(0, 28) + '…' : 'item'} to Cart`);
  };

  const updateCartQuantity = async (productId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    );
    if (supabase) {
      await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('user_id', currentUser.id)
        .eq('product_id', productId);
    }
  };

  const removeFromCart = async (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
    if (supabase) {
      await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', currentUser.id)
        .eq('product_id', productId);
    }
    notify('Removed item from Cart', 'info');
  };

  const clearCart = async () => {
    setCart([]);
    if (supabase) {
      await supabase.from('cart_items').delete().eq('user_id', currentUser.id);
    }
  };

  const resetAnonymousSession = () => {
    const fresh = createFreshAnonymousUser();
    setCurrentUser(fresh);
    setCart([]);
    setSyntheticPool(SYNTHETIC_USERS);
    notify('Generated new anonymous UUID session (Cold Start mode)', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        currentUser,
        allUsers,
        cart,
        recommendations,
        precisionMetrics,
        supabaseConnected: isSupabaseConfigured,
        toasts,
        dismissToast,
        notify,
        completeOnboarding,
        updateInterests,
        updatePreferences,
        toggleLike,
        rateProduct,
        recordView,
        toggleWishlist,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        resetAnonymousSession,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within a StoreProvider');
  return ctx;
}
