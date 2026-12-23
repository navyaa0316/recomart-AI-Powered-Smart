import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Sparkles, ThumbsUp } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
  badgeText?: string;
  reasonText?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  badgeText,
  reasonText,
}) => {
  const { currentUser, toggleWishlist, toggleLike, addToCart } = useStore();
  const isWishlisted = currentUser.wishlist.includes(product.id);
  const isLiked = currentUser.likes.includes(product.id);

  const discountPct = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden">
      {/* Image Container */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Top-left badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-slate-800 shadow-sm backdrop-blur-sm">
            {product.category}
          </span>
          {discountPct > 0 && (
            <span className="px-2 py-1 rounded-full text-[11px] font-bold bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-sm">
              -{discountPct}%
            </span>
          )}
          {badgeText && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-purple-600 text-white shadow-sm">
              <Sparkles className="w-3 h-3" />
              {badgeText}
            </span>
          )}
        </div>

        {/* Top-right quick actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm backdrop-blur-sm transition-all ${
              isWishlisted
                ? 'bg-rose-500 text-white scale-105'
                : 'bg-white/90 text-slate-600 hover:text-rose-500 hover:bg-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => toggleLike(product.id)}
            aria-label={isLiked ? 'Unlike product' : 'Like product'}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm backdrop-blur-sm transition-all ${
              isLiked
                ? 'bg-blue-600 text-white scale-105'
                : 'bg-white/90 text-slate-600 hover:text-blue-600 hover:bg-white'
            }`}
          >
            <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-xs font-medium text-blue-600">{product.brand}</span>
          <div className="flex items-center gap-1 text-xs font-semibold text-slate-700">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-slate-400 font-normal">
              ({product.reviewCount.toLocaleString()})
            </span>
          </div>
        </div>

        <Link
          to={`/product/${product.id}`}
          className="font-display font-semibold text-slate-900 text-sm sm:text-base leading-snug line-clamp-2 hover:text-blue-600 transition-colors mb-2"
        >
          {product.name}
        </Link>

        {reasonText && (
          <div className="mb-3 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100/80 text-[11px] text-slate-700 leading-snug flex items-start gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
            <span>{reasonText}</span>
          </div>
        )}

        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display font-bold text-lg text-slate-900">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-slate-400 line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => addToCart(product.id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white gradient-bg hover:opacity-95 active:scale-95 transition-all shadow-sm"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
};
