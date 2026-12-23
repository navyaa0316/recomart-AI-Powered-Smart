import React, { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Star,
  ThumbsUp,
  Sparkles,
  CheckCircle2,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getSimilarProducts } from '../engine/recommender';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    products,
    currentUser,
    toggleLike,
    toggleWishlist,
    rateProduct,
    recordView,
    addToCart,
  } = useStore();

  const product = products.find((p) => p.id === id);

  useEffect(() => {
    if (product) {
      recordView(product.id);
    }
  }, [product?.id]);

  const similarProducts = useMemo(() => {
    if (!product) return [];
    return getSimilarProducts(product, products, 4);
  }, [product, products]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display font-bold text-2xl text-slate-900">
          Product Not Found
        </h1>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white gradient-bg"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Explore
        </Link>
      </div>
    );
  }

  const isLiked = currentUser.likes.includes(product.id);
  const isWishlisted = currentUser.wishlist.includes(product.id);
  const userRating = currentUser.ratings[product.id] || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Explore
      </Link>

      {/* Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
        <div className="rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-card aspect-[4/3]">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                {product.category}
              </span>
              <span className="text-sm font-semibold text-purple-600">
                {product.brand}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-4 pt-1">
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="font-bold text-slate-900">{product.rating}</span>
                <span className="text-sm text-slate-500">
                  ({product.reviewCount.toLocaleString()} reviews)
                </span>
              </div>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> In Stock
              </span>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3">
            <span className="font-display font-extrabold text-3xl text-slate-900">
              ${product.price.toFixed(2)}
            </span>
            {product.originalPrice && (
              <span className="text-lg text-slate-400 line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
            {product.description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2">
            <Tag className="w-4 h-4 text-slate-400" />
            {product.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* Interactive Actions */}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => addToCart(product.id)}
              className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-white gradient-bg shadow-md hover:opacity-95 active:scale-[0.99] transition-all"
            >
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </button>

            <button
              type="button"
              onClick={() => toggleLike(product.id)}
              className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm border transition-all ${
                isLiked
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
              }`}
            >
              <ThumbsUp className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              {isLiked ? 'Liked' : 'Like'}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm border transition-all ${
                isWishlisted
                  ? 'bg-rose-500 text-white border-rose-500 shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-rose-300'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              {isWishlisted ? 'Saved' : 'Wishlist'}
            </button>
          </div>

          {/* Interactive User Rating */}
          <div className="bg-gradient-to-r from-blue-50/80 to-purple-50/80 border border-blue-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Rate this product to train your AI feed
              </p>
              <p className="text-xs text-slate-600">
                {userRating > 0
                  ? `You rated this ${userRating} out of 5 stars.`
                  : 'Your rating immediately refines Collaborative & Content filtering.'}
              </p>
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => rateProduct(product.id, star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= userRating
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-300 hover:text-amber-300'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Similar Products (Content-Based Filtering) */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-600 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              CONTENT-BASED SIMILARITY
            </div>
            <h2 className="font-display font-bold text-2xl text-slate-900">
              Similar Products You May Like
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {similarProducts.map((sim) => (
            <ProductCard
              key={sim.id}
              product={sim}
              reasonText={`Matches ${product.category} & shared feature tags`}
            />
          ))}
        </div>
      </section>
    </div>
  );
};
