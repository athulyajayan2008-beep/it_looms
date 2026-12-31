import React, { useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Info,
  ShoppingBag,
  Smartphone,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { INDIAN_STATES } from '../data/seedData';
import { PaymentMethod, ShippingAddress } from '../types/store';
import { formatINR, formatShortDate } from '../utils/format';
import { SmartImage } from '../components/common/SmartImage';
import { EmptyState } from '../components/common/EmptyState';

type FormErrors = Partial<Record<keyof ShippingAddress, string>>;

export const CheckoutPage: React.FC = () => {
  const {
    route,
    navigate,
    cart,
    products,
    orders,
    cartTotals,
    appliedCoupon,
    session,
    placeOrder,
  } = useStore();

  const [address, setAddress] = useState<ShippingAddress>({
    fullName: session?.name || '',
    phone: '',
    email: session?.email || '',
    street: '',
    city: '',
    state: 'Karnataka',
    pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Order confirmation state
  const confirmedOrder = route.orderId
    ? orders.find((o) => o.id === route.orderId)
    : undefined;

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-slide-up">
        <div className="bg-white border border-[#E2E6E2] rounded-2xl p-6 sm:p-10 space-y-8">
          <div className="space-y-3 text-center">
            <div className="w-12 h-12 rounded-full bg-[#F1F6F3] text-[#1B4332] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="text-xs font-medium text-[#1B4332]">Order Confirmed</p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141815]">
              Thank you for your order
            </h1>
            <p className="text-sm text-[#56605A]">
              Order <span className="font-mono font-medium text-[#141815]">{confirmedOrder.id}</span>{' '}
              was placed on {formatShortDate(confirmedOrder.createdAt)}. Estimated delivery:{' '}
              <strong className="text-[#141815]">{confirmedOrder.estimatedDelivery}</strong>.
            </p>
          </div>

          <div className="border-t border-b border-[#E2E6E2] divide-y divide-[#E2E6E2]">
            {confirmedOrder.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="py-4 flex items-center gap-4">
                <div className="w-16 h-14 rounded-lg overflow-hidden bg-[#F3F4F1] border border-[#E2E6E2] shrink-0">
                  <SmartImage
                    src={item.image}
                    alt={item.name}
                    objectPosition={item.imagePosition}
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#141815] truncate">{item.name}</p>
                  <p className="text-xs text-[#56605A]">
                    Size {item.selectedSize} · {item.selectedColor} · Qty {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-semibold text-[#141815] tabular-nums">
                  {formatINR(item.price * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div className="space-y-1">
              <h2 className="font-sans text-xs font-semibold text-[#56605A]">Shipping address</h2>
              <p className="font-medium text-[#141815]">{confirmedOrder.address.fullName}</p>
              <p className="text-[#56605A]">{confirmedOrder.address.street}</p>
              <p className="text-[#56605A]">
                {confirmedOrder.address.city}, {confirmedOrder.address.state} —{' '}
                {confirmedOrder.address.pincode}
              </p>
              <p className="text-[#56605A]">Phone: {confirmedOrder.address.phone}</p>
            </div>

            <div className="space-y-2 tabular-nums">
              <h2 className="font-sans text-xs font-semibold text-[#56605A]">Payment summary</h2>
              <div className="flex justify-between">
                <span className="text-[#56605A]">Subtotal</span>
                <span>{formatINR(confirmedOrder.subtotal)}</span>
              </div>
              {confirmedOrder.discount > 0 && (
                <div className="flex justify-between text-[#1B4332]">
                  <span>Discount ({confirmedOrder.couponCode})</span>
                  <span>−{formatINR(confirmedOrder.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#56605A]">Shipping</span>
                <span>
                  {confirmedOrder.shippingFee === 0 ? 'Free' : formatINR(confirmedOrder.shippingFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E6E2] font-semibold text-[#141815]">
                <span>Total</span>
                <span>{formatINR(confirmedOrder.total)}</span>
              </div>
              <p className="text-xs text-[#56605A] pt-1">{confirmedOrder.paymentNote}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate({ page: 'account' })}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors"
            >
              View order history
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'shop', category: 'all' })}
              className="px-5 py-2.5 text-sm font-medium text-[#141815] bg-white border border-[#E2E6E2] hover:border-[#1B4332] rounded-lg transition-colors"
            >
              Continue shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  const enrichedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return { ...item, product };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (enrichedItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <EmptyState
          icon={ShoppingBag}
          title="Nothing to check out yet"
          description="Add a few items to your shopping cart before proceeding to checkout."
          actionLabel="Browse collection"
          onAction={() => navigate({ page: 'shop', category: 'all' })}
        />
      </div>
    );
  }

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (address.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter the recipient’s full name.';
    }
    if (!/^[6-9]\d{9}$/.test(address.phone.trim())) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email.trim())) {
      nextErrors.email = 'Enter a valid email address for order updates.';
    }
    if (address.street.trim().length < 6) {
      nextErrors.street = 'Please enter house number, street, and locality.';
    }
    if (address.city.trim().length < 2) {
      nextErrors.city = 'Please enter your city.';
    }
    if (!/^\d{6}$/.test(address.pincode.trim())) {
      nextErrors.pincode = 'Enter a valid 6-digit PIN code.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFieldChange = (field: keyof ShippingAddress, value: string) => {
    setAddress((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) {
      setSubmitError('Please review the highlighted shipping fields.');
      return;
    }

    setSubmitting(true);
    const paymentNote =
      paymentMethod === 'cod'
        ? 'Cash on Delivery (payable on receipt)'
        : paymentMethod === 'upi'
        ? 'Simulated UPI payment confirmed (no real payment processed)'
        : 'Simulated card payment authorized (no card details collected)';

    window.setTimeout(() => {
      const result = placeOrder({
        address: {
          ...address,
          fullName: address.fullName.trim(),
          phone: address.phone.trim(),
          email: address.email.trim(),
          street: address.street.trim(),
          city: address.city.trim(),
          pincode: address.pincode.trim(),
        },
        paymentMethod,
        paymentNote,
      });
      setSubmitting(false);

      if (!result.ok || !result.order) {
        setSubmitError(result.message || 'Could not place order. Please try again.');
        return;
      }
      navigate({ page: 'checkout', orderId: result.order.id });
    }, 450);
  };

  const paymentOptions: {
    id: PaymentMethod;
    title: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      id: 'cod',
      title: 'Cash on Delivery',
      subtitle: 'Pay with cash or UPI when your order arrives at your doorstep.',
      icon: Banknote,
    },
    {
      id: 'upi',
      title: 'UPI (Simulated)',
      subtitle: 'Instant simulated UPI confirmation. Do not enter any real UPI PIN or ID.',
      icon: Smartphone,
    },
    {
      id: 'card',
      title: 'Credit / Debit Card (Simulated)',
      subtitle: 'Demo authorization only. No real card numbers or CVVs are collected or stored.',
      icon: CreditCard,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-slide-up">
      <div className="pb-6 border-b border-[#E2E6E2] mb-8">
        <p className="text-xs text-[#56605A] mb-2">
          <button
            type="button"
            onClick={() => navigate({ page: 'cart' })}
            className="hover:text-[#1B4332] transition-colors"
          >
            Cart
          </button>
          <span className="mx-1.5" aria-hidden="true">/</span>
          <span className="text-[#141815]">Checkout</span>
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141815]">Checkout</h1>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left column: Address + Payment */}
          <div className="lg:col-span-7 space-y-10">
            {submitError && (
              <div
                role="alert"
                className="px-4 py-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg"
              >
                {submitError}
              </div>
            )}

            {/* Shipping address */}
            <section className="space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[#141815]">
                1. Delivery address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="chk-name" className="block text-xs font-medium text-[#141815] mb-1.5">
                    Full name
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    value={address.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    aria-invalid={Boolean(errors.fullName)}
                    placeholder="e.g., Aarav Menon"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg focus:outline-none ${
                      errors.fullName
                        ? 'border-red-500 focus:border-red-600'
                        : 'border-[#E2E6E2] focus:border-[#1B4332]'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="text-xs text-red-700 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="chk-phone" className="block text-xs font-medium text-[#141815] mb-1.5">
                    Mobile number
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={address.phone}
                    onChange={(e) =>
                      handleFieldChange('phone', e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    aria-invalid={Boolean(errors.phone)}
                    placeholder="10-digit number"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg tabular-nums focus:outline-none ${
                      errors.phone
                        ? 'border-red-500 focus:border-red-600'
                        : 'border-[#E2E6E2] focus:border-[#1B4332]'
                    }`}
                  />
                  {errors.phone && <p className="text-xs text-red-700 mt-1">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="chk-email" className="block text-xs font-medium text-[#141815] mb-1.5">
                    Email address
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    value={address.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                    placeholder="you@example.com"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg focus:outline-none ${
                      errors.email
                        ? 'border-red-500 focus:border-red-600'
                        : 'border-[#E2E6E2] focus:border-[#1B4332]'
                    }`}
                  />
                  {errors.email && <p className="text-xs text-red-700 mt-1">{errors.email}</p>}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="chk-street" className="block text-xs font-medium text-[#141815] mb-1.5">
                    Street address
                  </label>
                  <input
                    id="chk-street"
                    type="text"
                    value={address.street}
                    onChange={(e) => handleFieldChange('street', e.target.value)}
                    aria-invalid={Boolean(errors.street)}
                    placeholder="House / flat no., building, street, locality"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg focus:outline-none ${
                      errors.street
                        ? 'border-red-500 focus:border-red-600'
                        : 'border-[#E2E6E2] focus:border-[#1B4332]'
                    }`}
                  />
                  {errors.street && <p className="text-xs text-red-700 mt-1">{errors.street}</p>}
                </div>

                <div>
                  <label htmlFor="chk-city" className="block text-xs font-medium text-[#141815] mb-1.5">
                    City
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    value={address.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    aria-invalid={Boolean(errors.city)}
                    placeholder="e.g., Bengaluru"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg focus:outline-none ${
                      errors.city
                        ? 'border-red-500 focus:border-red-600'
                        : 'border-[#E2E6E2] focus:border-[#1B4332]'
                    }`}
                  />
                  {errors.city && <p className="text-xs text-red-700 mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label htmlFor="chk-state" className="block text-xs font-medium text-[#141815] mb-1.5">
                    State
                  </label>
                  <select
                    id="chk-state"
                    value={address.state}
                    onChange={(e) => handleFieldChange('state', e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="chk-pin" className="block text-xs font-medium text-[#141815] mb-1.5">
                    PIN code
                  </label>
                  <input
                    id="chk-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={address.pincode}
                    onChange={(e) =>
                      handleFieldChange('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    aria-invalid={Boolean(errors.pincode)}
                    placeholder="6-digit PIN"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg tabular-nums focus:outline-none ${
                      errors.pincode
                        ? 'border-red-500 focus:border-red-600'
                        : 'border-[#E2E6E2] focus:border-[#1B4332]'
                    }`}
                  />
                  {errors.pincode && <p className="text-xs text-red-700 mt-1">{errors.pincode}</p>}
                </div>
              </div>
            </section>

            {/* Payment choice */}
            <section className="space-y-4 pt-8 border-t border-[#E2E6E2]">
              <h2 className="font-serif text-2xl font-semibold text-[#141815]">
                2. Payment method
              </h2>

              <div className="flex items-start gap-2.5 px-4 py-3 rounded-lg bg-[#F1F6F3] border border-[#DCE5DF] text-xs text-[#1B4332]">
                <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  Simulated checkout only. No real money is charged, and this demo never asks for or
                  stores card numbers, CVVs, or UPI PINs.
                </p>
              </div>

              <div className="space-y-3" role="radiogroup" aria-label="Payment method">
                {paymentOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-colors ${
                        active
                          ? 'bg-white border-[#1B4332] ring-1 ring-[#1B4332]'
                          : 'bg-white border-[#E2E6E2] hover:border-[#9AA59D]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment-method"
                        value={opt.id}
                        checked={active}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="mt-1 accent-[#1B4332] w-4 h-4"
                      />
                      <Icon className="w-5 h-5 text-[#1B4332] shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="text-sm font-semibold text-[#141815]">{opt.title}</p>
                        <p className="text-xs text-[#56605A] mt-0.5 leading-relaxed">
                          {opt.subtitle}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right column: Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white border border-[#E2E6E2] rounded-xl p-6 space-y-6">
            <h2 className="font-serif text-xl font-semibold text-[#141815]">
              Order summary ({cartTotals.itemCount})
            </h2>

            <div className="divide-y divide-[#E2E6E2] max-h-80 overflow-y-auto pr-1">
              {enrichedItems.map(({ product, quantity, selectedSize, selectedColor }) => (
                <div
                  key={`${product.id}-${selectedSize}-${selectedColor}`}
                  className="py-3.5 flex items-center gap-3.5"
                >
                  <div className="w-16 h-14 rounded-lg overflow-hidden bg-[#F3F4F1] border border-[#E2E6E2] shrink-0">
                    <SmartImage
                      src={product.image}
                      alt={product.name}
                      objectPosition={product.imagePosition}
                      scale={product.imageScale}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#141815] truncate">{product.name}</p>
                    <p className="text-xs text-[#56605A]">
                      {selectedSize} · {selectedColor} · Qty {quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[#141815] tabular-nums shrink-0">
                    {formatINR(product.price * quantity)}
                  </p>
                </div>
              ))}
            </div>

            <dl className="space-y-2.5 text-sm pt-4 border-t border-[#E2E6E2] tabular-nums">
              <div className="flex justify-between text-[#56605A]">
                <dt>Subtotal</dt>
                <dd className="text-[#141815]">{formatINR(cartTotals.subtotal)}</dd>
              </div>
              {cartTotals.discount > 0 && (
                <div className="flex justify-between text-[#1B4332]">
                  <dt>Discount ({appliedCoupon})</dt>
                  <dd>−{formatINR(cartTotals.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#56605A]">
                <dt>Shipping</dt>
                <dd className="text-[#141815]">
                  {cartTotals.shippingFee === 0 ? 'Free' : formatINR(cartTotals.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-[#E2E6E2]">
                <dt className="text-base font-semibold text-[#141815]">Total payable</dt>
                <dd className="text-xl font-semibold text-[#141815]">
                  {formatINR(cartTotals.total)}
                </dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] disabled:bg-[#5E7C6F] rounded-lg transition-colors"
            >
              {submitting
                ? 'Placing order...'
                : `Place order · ${formatINR(cartTotals.total)}`}
            </button>
          </aside>
        </div>
      </form>
    </div>
  );
};
