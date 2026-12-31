import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { CATEGORIES } from '../../data/seedData';

export const Footer: React.FC = () => {
  const { navigate, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setSubscribed(true);
    setEmail('');
    showToast('Subscribed to Kora & Loom seasonal notes.');
  };

  return (
    <footer className="bg-white border-t border-[#E2E6E2] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand column */}
          <div className="md:col-span-4 space-y-4">
            <p className="font-serif text-2xl font-semibold text-[#141815]">Kora &amp; Loom</p>
            <p className="text-sm text-[#56605A] leading-relaxed max-w-sm">
              Thoughtful everyday clothing woven in natural cotton, washed flax linen, and
              handloom khadi. Small-batch tailoring designed to last across seasons.
            </p>
            <p className="text-xs text-[#56605A]">
              Bengaluru Studio · Ships across India
            </p>
          </div>

          {/* Categories */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-sm font-semibold text-[#141815]">Collections</h3>
            <ul className="space-y-2.5 text-sm text-[#56605A]">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'shop', category: cat.id })}
                    className="hover:text-[#1B4332] transition-colors"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Store links */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-sm font-semibold text-[#141815]">Store</h3>
            <ul className="space-y-2.5 text-sm text-[#56605A]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'shop', category: 'all' })}
                  className="hover:text-[#1B4332] transition-colors"
                >
                  All Products
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'cart' })}
                  className="hover:text-[#1B4332] transition-colors"
                >
                  Shopping Cart
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'account' })}
                  className="hover:text-[#1B4332] transition-colors"
                >
                  Orders &amp; Wishlist
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'admin' })}
                  className="hover:text-[#1B4332] transition-colors"
                >
                  Admin Workspace
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="font-sans text-sm font-semibold text-[#141815]">Seasonal notes</h3>
            <p className="text-sm text-[#56605A] leading-relaxed">
              Receive occasional updates on new loom runs and private seasonal offers.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 text-sm text-[#1B4332] py-2">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>You are on the list. Thank you for joining.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <label htmlFor="footer-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg text-[#141815] placeholder:text-[#7A847D] focus:border-[#1B4332] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Join
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#E2E6E2] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#56605A]">
          <p>© {new Date().getFullYear()} Kora &amp; Loom. All rights reserved.</p>
          <p>Simulated storefront demo · Data persists locally in your browser.</p>
        </div>
      </div>
    </footer>
  );
};
