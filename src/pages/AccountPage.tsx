import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Heart,
  LogOut,
  Package,
  ShoppingBag,
  Trash2,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, formatShortDate } from '../utils/format';
import { SmartImage } from '../components/common/SmartImage';
import { EmptyState } from '../components/common/EmptyState';

type AccountTab = 'orders' | 'wishlist';
type AuthMode = 'login' | 'signup';

export const AccountPage: React.FC = () => {
  const {
    session,
    orders,
    wishlist,
    products,
    navigate,
    addToCart,
    toggleWishlist,
    signUpDemo,
    loginDemo,
    logoutDemo,
  } = useStore();

  const [tab, setTab] = useState<AccountTab>('orders');
  const [authMode, setAuthMode] = useState<AuthMode>('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const userOrders = session
    ? orders.filter((o) => !o.userId || o.userId === session.id || o.address.email === session.email)
    : orders;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    const res =
      authMode === 'signup'
        ? await signUpDemo(name, email, passphrase)
        : await loginDemo(email, passphrase);
    setAuthBusy(false);

    if (!res.ok) {
      setAuthError(res.message);
      return;
    }
    setName('');
    setEmail('');
    setPassphrase('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-slide-up">
      <div className="pb-6 border-b border-[#E2E6E2] mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141815]">
            Your account
          </h1>
          <p className="text-sm text-[#56605A] mt-1">
            Manage your demo profile, track order history, and revisit saved pieces.
          </p>
        </div>
        {session && (
          <button
            type="button"
            onClick={logoutDemo}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#141815] bg-white border border-[#E2E6E2] hover:border-[#1B4332] rounded-lg transition-colors self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left column: Profile or Demo Auth */}
        <aside className="lg:col-span-4 bg-white border border-[#E2E6E2] rounded-xl p-6 space-y-5">
          {session ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-[#1B4332] text-white flex items-center justify-center font-serif text-lg font-semibold shrink-0">
                  {session.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-[#141815] truncate">{session.name}</p>
                  <p className="text-xs text-[#56605A] truncate">{session.email}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-[#E2E6E2] grid grid-cols-2 gap-4 text-sm tabular-nums">
                <div>
                  <p className="font-semibold text-[#141815] text-lg">{userOrders.length}</p>
                  <p className="text-xs text-[#56605A]">Orders</p>
                </div>
                <div>
                  <p className="font-semibold text-[#141815] text-lg">{wishlistProducts.length}</p>
                  <p className="text-xs text-[#56605A]">Saved items</p>
                </div>
              </div>
              <p className="text-xs text-[#56605A] pt-2">
                Member since {formatShortDate(session.createdAt)} · Demo account stored locally.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-[#1B4332]">
                <User className="w-4 h-4" aria-hidden="true" />
                <span className="text-xs font-medium">Demo Account</span>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3F4F1] rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthError('');
                  }}
                  className={`py-2 text-xs font-medium rounded-md transition-colors ${
                    authMode === 'signup'
                      ? 'bg-white text-[#141815] shadow-xs'
                      : 'text-[#56605A] hover:text-[#141815]'
                  }`}
                >
                  Sign up
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                  }}
                  className={`py-2 text-xs font-medium rounded-md transition-colors ${
                    authMode === 'login'
                      ? 'bg-white text-[#141815] shadow-xs'
                      : 'text-[#56605A] hover:text-[#141815]'
                  }`}
                >
                  Log in
                </button>
              </div>

              {authError && (
                <p
                  role="alert"
                  className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                >
                  {authError}
                </p>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                {authMode === 'signup' && (
                  <div>
                    <label htmlFor="acc-name" className="block text-xs font-medium text-[#141815] mb-1">
                      Full name
                    </label>
                    <input
                      id="acc-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Ananya Nair"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="acc-email" className="block text-xs font-medium text-[#141815] mb-1">
                    Email address
                  </label>
                  <input
                    id="acc-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="acc-pass" className="block text-xs font-medium text-[#141815] mb-1">
                    Demo password
                  </label>
                  <input
                    id="acc-pass"
                    type="password"
                    value={passphrase}
                    onChange={(e) => setPassphrase(e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] disabled:bg-[#5E7C6F] rounded-lg transition-colors"
                >
                  {authBusy
                    ? 'Please wait...'
                    : authMode === 'signup'
                    ? 'Create demo account'
                    : 'Log in'}
                </button>
              </form>

              <p className="text-xs text-[#56605A] leading-relaxed">
                Stored locally in your browser with a hashed digest for demonstration only. Do not
                reuse a real password.
              </p>
            </div>
          )}
        </aside>

        {/* Right column: Orders & Wishlist tabs */}
        <div className="lg:col-span-8 space-y-6">
          <div
            className="flex items-center gap-6 border-b border-[#E2E6E2]"
            role="tablist"
            aria-label="Account sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'orders'}
              onClick={() => setTab('orders')}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                tab === 'orders'
                  ? 'border-[#1B4332] text-[#1B4332]'
                  : 'border-transparent text-[#56605A] hover:text-[#141815]'
              }`}
            >
              Order history ({userOrders.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'wishlist'}
              onClick={() => setTab('wishlist')}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                tab === 'wishlist'
                  ? 'border-[#1B4332] text-[#1B4332]'
                  : 'border-transparent text-[#56605A] hover:text-[#141815]'
              }`}
            >
              Wishlist ({wishlistProducts.length})
            </button>
          </div>

          {tab === 'orders' ? (
            userOrders.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No orders yet"
                description="Once you place an order, its receipt and delivery status will appear right here."
                actionLabel="Start shopping"
                onAction={() => navigate({ page: 'shop', category: 'all' })}
              />
            ) : (
              <div className="space-y-4">
                {userOrders.map((order) => {
                  const isOpen = expandedOrderId === order.id;
                  return (
                    <article
                      key={order.id}
                      className="bg-white border border-[#E2E6E2] rounded-xl overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedOrderId(isOpen ? null : order.id)}
                        aria-expanded={isOpen}
                        className="w-full p-5 flex flex-wrap items-center justify-between gap-4 text-left hover:bg-[#FAFBF9] transition-colors"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="font-mono font-semibold text-[#141815]">
                              {order.id}
                            </span>
                            <span className="text-[#9AA59D]" aria-hidden="true">·</span>
                            <span
                              className={`font-medium ${
                                order.status === 'Cancelled'
                                  ? 'text-red-700'
                                  : order.status === 'Delivered'
                                  ? 'text-[#1B4332]'
                                  : 'text-[#141815]'
                              }`}
                            >
                              {order.status}
                            </span>
                          </div>
                          <p className="text-xs text-[#56605A] tabular-nums">
                            Placed {formatShortDate(order.createdAt)} · {order.items.length}{' '}
                            item{order.items.length === 1 ? '' : 's'} · Est. delivery{' '}
                            {order.estimatedDelivery}
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="text-base font-semibold text-[#141815] tabular-nums">
                            {formatINR(order.total)}
                          </span>
                          {isOpen ? (
                            <ChevronUp className="w-4 h-4 text-[#56605A]" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[#56605A]" aria-hidden="true" />
                          )}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pt-2 border-t border-[#E2E6E2] space-y-4">
                          <div className="divide-y divide-[#F3F4F1]">
                            {order.items.map((item, idx) => (
                              <div
                                key={`${item.productId}-${idx}`}
                                className="py-3 flex items-center gap-4"
                              >
                                <div className="w-14 h-12 rounded overflow-hidden bg-[#F3F4F1] border border-[#E2E6E2] shrink-0">
                                  <SmartImage
                                    src={item.image}
                                    alt={item.name}
                                    objectPosition={item.imagePosition}
                                    className="w-full h-full"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-[#141815] truncate">
                                    {item.name}
                                  </p>
                                  <p className="text-xs text-[#56605A]">
                                    Size {item.selectedSize} · {item.selectedColor} · Qty{' '}
                                    {item.quantity}
                                  </p>
                                </div>
                                <p className="text-sm font-medium text-[#141815] tabular-nums">
                                  {formatINR(item.price * item.quantity)}
                                </p>
                              </div>
                            ))}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E2E6E2] text-xs text-[#56605A]">
                            <div>
                              <p className="font-semibold text-[#141815] mb-0.5">Shipped to</p>
                              <p>{order.address.fullName}</p>
                              <p>
                                {order.address.street}, {order.address.city},{' '}
                                {order.address.state} {order.address.pincode}
                              </p>
                            </div>
                            <div>
                              <p className="font-semibold text-[#141815] mb-0.5">Payment</p>
                              <p>{order.paymentNote}</p>
                              {order.couponCode && (
                                <p className="text-[#1B4332] mt-0.5">
                                  Coupon applied: {order.couponCode} (−{formatINR(order.discount)})
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )
          ) : wishlistProducts.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="Your wishlist is empty"
              description="Tap the heart icon on any piece to keep it saved here for later."
              actionLabel="Browse collection"
              onAction={() => navigate({ page: 'shop', category: 'all' })}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {wishlistProducts.map((product) => {
                const outOfStock = product.stock <= 0;
                return (
                  <article
                    key={product.id}
                    className="bg-white border border-[#E2E6E2] rounded-xl overflow-hidden flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'product', productId: product.id })}
                      className="aspect-[4/3] w-full overflow-hidden bg-[#F3F4F1]"
                    >
                      <SmartImage
                        src={product.image}
                        alt={product.imageAlt}
                        objectPosition={product.imagePosition}
                        scale={product.imageScale}
                        className="w-full h-full"
                      />
                    </button>
                    <div className="p-4 flex flex-col flex-1 gap-3">
                      <div>
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'product', productId: product.id })}
                          className="text-sm font-semibold text-[#141815] hover:text-[#1B4332] text-left transition-colors"
                        >
                          {product.name}
                        </button>
                        <p className="text-sm font-medium text-[#141815] mt-0.5 tabular-nums">
                          {formatINR(product.price)}
                        </p>
                      </div>
                      <div className="mt-auto flex items-center gap-2">
                        <button
                          type="button"
                          disabled={outOfStock}
                          onClick={() =>
                            addToCart(
                              product.id,
                              product.sizes[0] || 'M',
                              product.colors[0]?.name || 'Standard',
                              1
                            )
                          }
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-white bg-[#1B4332] hover:bg-[#143326] disabled:bg-[#C6CEC8] rounded-lg transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{outOfStock ? 'Out of stock' : 'Move to cart'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          className="p-2 text-[#56605A] hover:text-red-700 border border-[#E2E6E2] hover:border-red-200 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
