import React, { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PageName } from '../../types/store';

export const Header: React.FC = () => {
  const { route, navigate, cartTotals, wishlist } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [promoVisible, setPromoVisible] = useState(true);

  const navItems: { label: string; page: PageName }[] = [
    { label: 'Home', page: 'home' },
    { label: 'Shop', page: 'shop' },
    { label: 'Account', page: 'account' },
    { label: 'Admin', page: 'admin' },
  ];

  const handleNav = (page: PageName) => {
    setMobileMenuOpen(false);
    if (page === 'shop') {
      navigate({ page: 'shop', category: 'all', query: '' });
    } else {
      navigate({ page });
    }
  };

  const isActive = (page: PageName) => {
    if (page === 'shop' && (route.page === 'shop' || route.page === 'product')) return true;
    return route.page === page;
  };

  return (
    <>
      {promoVisible && (
        <div className="bg-[#1B4332] text-white text-xs h-9 px-4 flex items-center justify-center relative">
          <p className="truncate pr-6">
            Free shipping on orders over ₹2,999 · Use code{' '}
            <button
              type="button"
              onClick={() => navigate({ page: 'shop', category: 'all' })}
              className="underline underline-offset-2 font-medium hover:text-[#D5E6DC] transition-colors"
            >
              KORA10
            </button>{' '}
            for 10% off
          </p>
          <button
            type="button"
            onClick={() => setPromoVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-white/80 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-[#FAFBF9]/95 backdrop-blur-sm border-b border-[#E2E6E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line wordmark */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('home');
            }}
            className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#141815] whitespace-nowrap shrink-0"
          >
            Kora &amp; Loom
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = isActive(item.page);
              const suffix =
                item.page === 'account' && wishlist.length > 0 ? ` (${wishlist.length})` : '';
              return (
                <a
                  key={item.page}
                  href={`#/${item.page === 'home' ? '' : item.page}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.page);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'text-[#1B4332] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#1B4332]'
                      : 'text-[#56605A] hover:text-[#141815]'
                  }`}
                >
                  {item.label}
                  {suffix && (
                    <span className="sr-only">
                      , {wishlist.length} saved in wishlist
                    </span>
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('cart')}
              aria-label={`Shopping cart with ${cartTotals.itemCount} items`}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Cart</span>
              <span className="tabular-nums">({cartTotals.itemCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 text-[#141815] hover:bg-[#F3F4F1] rounded-lg transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden bg-white border-t border-[#E2E6E2] px-4 py-3 animate-fade-slide-up"
          >
            <div className="flex flex-col divide-y divide-[#F3F4F1]">
              {navItems.map((item) => {
                const active = isActive(item.page);
                return (
                  <button
                    key={item.page}
                    type="button"
                    onClick={() => handleNav(item.page)}
                    className={`w-full text-left py-3 px-2 text-base font-medium transition-colors flex items-center justify-between ${
                      active ? 'text-[#1B4332]' : 'text-[#141815] hover:text-[#1B4332]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.page === 'account' && wishlist.length > 0 && (
                      <span className="text-xs text-[#56605A] tabular-nums">
                        {wishlist.length} saved
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </header>
    </>
  );
};
