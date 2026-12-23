import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const CartPage: React.FC = () => {
  const {
    products,
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    notify,
  } = useStore();
  const [checkedOut, setCheckedOut] = useState(false);

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = detailedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shipping = subtotal > 100 || subtotal === 0 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleCheckout = async () => {
    await clearCart();
    setCheckedOut(true);
    notify('Order placed anonymously! Thank you for shopping with SmartRecom.');
  };

  if (checkedOut) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5 animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="font-display font-extrabold text-3xl text-slate-900">
          Order Confirmed!
        </h1>
        <p className="text-slate-600 text-sm sm:text-base">
          Your demo order has been processed using your privacy-preserving
          anonymous UUID session.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            to="/for-you"
            className="px-6 py-3 rounded-xl text-sm font-semibold text-white gradient-bg"
          >
            Back to For You
          </Link>
          <Link
            to="/explore"
            className="px-6 py-3 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-display font-extrabold text-3xl text-slate-900">
          Shopping Cart
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Free shipping on orders over $100
        </p>
      </div>

      {detailedItems.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-300 rounded-3xl py-16 px-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
            <ShoppingCart className="w-7 h-7" />
          </div>
          <h2 className="font-display font-bold text-xl text-slate-900">
            Your cart is empty
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Explore our catalog or check your personalized Top 5 picks to add
            items to your cart.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              to="/for-you"
              className="px-6 py-3 rounded-xl text-sm font-semibold text-white gradient-bg"
            >
              View For You Picks
            </Link>
            <Link
              to="/explore"
              className="px-6 py-3 rounded-xl text-sm font-semibold bg-white border border-slate-200 text-slate-700"
            >
              Explore Products
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Items List */}
          <div className="lg:col-span-2 space-y-4">
            {detailedItems.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-card"
              >
                <Link
                  to={`/product/${product.id}`}
                  className="w-full sm:w-28 h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <span className="text-xs font-semibold text-blue-600">
                    {product.category} • {product.brand}
                  </span>
                  <Link
                    to={`/product/${product.id}`}
                    className="block font-display font-semibold text-slate-900 text-base hover:text-blue-600 truncate"
                  >
                    {product.name}
                  </Link>
                  <p className="text-sm font-bold text-slate-900 mt-1">
                    ${product.price.toFixed(2)} each
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(product.id, quantity - 1)}
                      className="p-2 text-slate-600 hover:text-slate-900"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(product.id, quantity + 1)}
                      className="p-2 text-slate-600 hover:text-slate-900"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="w-20 text-right font-display font-bold text-slate-900">
                    ${(product.price * quantity).toFixed(2)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    aria-label="Remove item"
                    className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-3xl p-6 space-y-5 sticky top-24">
            <h2 className="font-display font-bold text-xl text-slate-900">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-semibold text-emerald-600">
                  {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax (8%)</span>
                <span className="font-semibold text-slate-900">
                  ${tax.toFixed(2)}
                </span>
              </div>
              <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                <span className="font-display font-bold text-base text-slate-900">
                  Total
                </span>
                <span className="font-display font-extrabold text-2xl text-slate-900">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl text-sm font-semibold text-white gradient-bg shadow-md hover:opacity-95 transition-opacity"
            >
              Complete Demo Checkout
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs text-slate-500 justify-center">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Anonymous checkout — zero personal data stored</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
