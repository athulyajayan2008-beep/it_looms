import React, { useState } from 'react';
import { ArrowRight, Heart, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { COUPONS, FREE_SHIPPING_THRESHOLD } from '../data/seedData';
import { formatINR } from '../utils/format';
import { SmartImage } from '../components/common/SmartImage';
import { EmptyState } from '../components/common/EmptyState';

export const CartPage: React.FC = () => {
  const {
    cart,
    products,
    cartTotals,
    appliedCoupon,
    updateCartQuantity,
    removeFromCart,
    toggleWishlist,
    wishlist,
    applyCoupon,
    removeCoupon,
    navigate,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );

  const enrichedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return { ...item, product };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback(res);
    if (res.ok) setCouponInput('');
  };

  const amountForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - Math.max(0, cartTotals.subtotal - cartTotals.discount)
  );

  if (enrichedItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 animate-fade-slide-up">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141815] mb-8">
          Shopping cart
        </h1>
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Explore our collection of tailored outerwear, handloom shirts, trousers, dresses, and everyday accessories."
          actionLabel="Continue shopping"
          onAction={() => navigate({ page: 'shop', category: 'all' })}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-slide-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-6 border-b border-[#E2E6E2] mb-8">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141815]">
            Shopping cart
          </h1>
          <p className="text-sm text-[#56605A] mt-1 tabular-nums">
            {cartTotals.itemCount} item{cartTotals.itemCount === 1 ? '' : 's'} ready for checkout
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop', category: 'all' })}
          className="text-sm font-medium text-[#1B4332] hover:underline self-start sm:self-auto"
        >
          Continue shopping
        </button>
      </div>

      {/* Free shipping progress note */}
      <div className="mb-8 px-4 py-3 rounded-lg bg-[#F1F6F3] border border-[#DCE5DF] text-sm text-[#141815]">
        {amountForFreeShipping === 0 ? (
          <span>Your order qualifies for free standard delivery across India.</span>
        ) : (
          <span>
            Add <strong className="tabular-nums">{formatINR(amountForFreeShipping)}</strong> more to
            unlock free shipping (₹{FREE_SHIPPING_THRESHOLD.toLocaleString('en-IN')}+).
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Line items */}
        <div className="lg:col-span-8 divide-y divide-[#E2E6E2] border-t border-b border-[#E2E6E2]">
          {enrichedItems.map(({ product, quantity, selectedSize, selectedColor }) => {
            const isSaved = wishlist.includes(product.id);
            return (
              <div
                key={`${product.id}-${selectedSize}-${selectedColor}`}
                className="py-6 flex gap-4 sm:gap-6"
              >
                <button
                  type="button"
                  onClick={() => navigate({ page: 'product', productId: product.id })}
                  className="w-24 h-20 sm:w-32 sm:h-24 shrink-0 overflow-hidden rounded-lg bg-[#F3F4F1] border border-[#E2E6E2]"
                  aria-label={`View ${product.name}`}
                >
                  <SmartImage
                    src={product.image}
                    alt={product.imageAlt}
                    objectPosition={product.imagePosition}
                    scale={product.imageScale}
                    className="w-full h-full"
                  />
                </button>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'product', productId: product.id })}
                        className="font-semibold text-[15px] text-[#141815] hover:text-[#1B4332] text-left transition-colors truncate block max-w-full"
                      >
                        {product.name}
                      </button>
                      <p className="text-xs text-[#56605A] mt-0.5">
                        Size: {selectedSize}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        Colour: {selectedColor}
                      </p>
                      <p className="text-xs text-[#56605A] mt-0.5 tabular-nums">
                        {formatINR(product.price)} each
                      </p>
                    </div>
                    <p className="font-semibold text-[15px] text-[#141815] tabular-nums shrink-0">
                      {formatINR(product.price * quantity)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center border border-[#E2E6E2] rounded-lg bg-white">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(product.id, selectedSize, selectedColor, quantity - 1)
                        }
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="p-2 text-[#141815] hover:bg-[#F3F4F1] rounded-l-lg transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(product.id, selectedSize, selectedColor, quantity + 1)
                        }
                        disabled={quantity >= product.stock}
                        aria-label={`Increase quantity of ${product.name}`}
                        className="p-2 text-[#141815] disabled:text-[#BAC3BC] hover:bg-[#F3F4F1] rounded-r-lg transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          if (!isSaved) toggleWishlist(product.id);
                          removeFromCart(product.id, selectedSize, selectedColor);
                        }}
                        className="inline-flex items-center gap-1 text-[#56605A] hover:text-[#1B4332] transition-colors"
                      >
                        <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Move to wishlist</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id, selectedSize, selectedColor)}
                        className="inline-flex items-center gap-1 text-[#56605A] hover:text-red-700 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary & coupon */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-[#E2E6E2] rounded-xl p-6 space-y-6">
          <h2 className="font-serif text-xl font-semibold text-[#141815]">Order summary</h2>

          {/* Coupon form */}
          <div className="space-y-2.5 pb-5 border-b border-[#E2E6E2]">
            <label htmlFor="coupon-code" className="text-xs font-medium text-[#141815] block">
              Coupon code
            </label>
            {appliedCoupon ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-3 py-2 bg-[#F1F6F3] border border-[#DCE5DF] rounded-lg text-sm">
                  <div className="flex items-center gap-2 text-[#1B4332]">
                    <Tag className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span className="font-mono font-medium">{appliedCoupon}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeCoupon();
                      setCouponFeedback(null);
                    }}
                    aria-label="Remove coupon"
                    className="p-1 text-[#56605A] hover:text-[#141815]"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                {cartTotals.discount === 0 && (() => {
                  const meta = COUPONS.find((c) => c.code === appliedCoupon);
                  if (!meta) return null;
                  return (
                    <p className="text-xs text-amber-800">
                      Add {formatINR(meta.minSubtotal - cartTotals.subtotal)} more to activate{' '}
                      {meta.code}.
                    </p>
                  );
                })()}
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  id="coupon-code"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter code (e.g. KORA10)"
                  className="flex-1 min-w-0 px-3 py-2 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg uppercase font-mono placeholder:normal-case placeholder:font-sans focus:border-[#1B4332] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-[#1B4332] border border-[#1B4332] hover:bg-[#F1F6F3] rounded-lg transition-colors whitespace-nowrap"
                >
                  Apply
                </button>
              </form>
            )}
            {couponFeedback && !appliedCoupon && (
              <p
                role="alert"
                className={`text-xs ${couponFeedback.ok ? 'text-[#1B4332]' : 'text-red-700'}`}
              >
                {couponFeedback.message}
              </p>
            )}
            <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-xs text-[#56605A]">
              <span>Available:</span>
              {COUPONS.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => {
                    setCouponInput(c.code);
                    const res = applyCoupon(c.code);
                    setCouponFeedback(res);
                  }}
                  className="font-mono text-[#1B4332] underline underline-offset-2 hover:text-[#143326]"
                >
                  {c.code}
                </button>
              ))}
            </div>
          </div>

          {/* Totals */}
          <dl className="space-y-3 text-sm tabular-nums">
            <div className="flex justify-between text-[#56605A]">
              <dt>Subtotal</dt>
              <dd className="text-[#141815] font-medium">{formatINR(cartTotals.subtotal)}</dd>
            </div>
            {cartTotals.discount > 0 && (
              <div className="flex justify-between text-[#1B4332]">
                <dt>Discount ({appliedCoupon})</dt>
                <dd className="font-medium">−{formatINR(cartTotals.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-[#56605A]">
              <dt>Shipping</dt>
              <dd className="text-[#141815] font-medium">
                {cartTotals.shippingFee === 0 ? 'Free' : formatINR(cartTotals.shippingFee)}
              </dd>
            </div>
            <div className="pt-4 border-t border-[#E2E6E2] flex justify-between items-baseline">
              <dt className="text-base font-semibold text-[#141815]">Total</dt>
              <dd className="text-xl font-semibold text-[#141815]">{formatINR(cartTotals.total)}</dd>
            </div>
            <p className="text-xs text-[#56605A]">Prices include applicable GST.</p>
          </dl>

          <button
            type="button"
            onClick={() => navigate({ page: 'checkout' })}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors"
          >
            <span>Proceed to checkout</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </aside>
      </div>
    </div>
  );
};
