import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const WishlistPage: React.FC = () => {
  const { products, currentUser, toggleWishlist, addToCart } = useStore();

  const wishlistedProducts = products.filter((p) =>
    currentUser.wishlist.includes(p.id)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-slate-900">
            Your Wishlist
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {wishlistedProducts.length} saved item
            {wishlistedProducts.length === 1 ? '' : 's'} — saved items also
            boost your personalized AI recommendations
          </p>
        </div>
        <Link
          to="/explore"
          className="text-sm font-semibold text-blue-600 hover:underline inline-flex items-center gap-1"
        >
          Discover more <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-300 rounded-3xl py-16 px-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mx-auto">
            <Heart className="w-7 h-7" />
          </div>
          <h2 className="font-display font-bold text-xl text-slate-900">
            Your wishlist is empty
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Tap the heart icon on any product card to save favorites for later
            and refine your AI taste profile.
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white gradient-bg"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlistedProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden flex flex-col"
            >
              <Link
                to={`/product/${product.id}`}
                className="aspect-[4/3] bg-slate-100 overflow-hidden block"
              >
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </Link>
              <div className="p-4 flex-1 flex flex-col">
                <span className="text-xs font-semibold text-blue-600">
                  {product.category}
                </span>
                <Link
                  to={`/product/${product.id}`}
                  className="font-display font-semibold text-slate-900 text-sm mt-1 line-clamp-2 hover:text-blue-600"
                >
                  {product.name}
                </Link>
                <p className="font-display font-bold text-lg text-slate-900 mt-2">
                  ${product.price.toFixed(2)}
                </p>

                <div className="mt-auto pt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => addToCart(product.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold text-white gradient-bg hover:opacity-95"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label="Remove from wishlist"
                    className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
