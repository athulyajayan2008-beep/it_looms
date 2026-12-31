import React, { useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, COUPONS, HERO_IMAGE } from '../data/seedData';
import { SmartImage } from '../components/common/SmartImage';
import { ProductCard } from '../components/product/ProductCard';

export const HomePage: React.FC = () => {
  const { products, navigate, showToast } = useStore();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);

  const handleCopyCoupon = (code: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    showToast(`Copied coupon code ${code}.`);
    window.setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="animate-fade-slide-up">
      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 lg:pt-12 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center space-y-6 py-2 lg:py-8">
            <p className="text-sm font-medium text-[#1B4332]">
              Autumn–Winter Collection · Handloom &amp; Linen
            </p>
            <h1
              className="font-serif font-semibold text-[#141815] leading-[1.08] tracking-tight"
              style={{
                fontSize: 'clamp(2.35rem, 4.2vw, 3.65rem)',
                textWrap: 'balance',
              }}
            >
              Quiet tailoring for everyday wear.
            </h1>
            <p className="text-base text-[#56605A] leading-relaxed max-w-md">
              Small-batch shirts, structured chore jackets, wide-leg trousers, and accessories
              crafted from washed flax linen and breathable Indian handloom cotton.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: 'all' })}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Shop collection</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: 'outerwear' })}
                className="px-4 py-3 text-sm font-medium text-[#141815] underline underline-offset-4 decoration-[#C2C9C4] hover:decoration-[#1B4332] hover:text-[#1B4332] transition-colors whitespace-nowrap"
              >
                Explore outerwear
              </button>
            </div>
            <div className="pt-6 border-t border-[#E2E6E2] grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="font-semibold text-[#141815] tabular-nums">100%</p>
                <p className="text-xs text-[#56605A]">Natural fibres</p>
              </div>
              <div>
                <p className="font-semibold text-[#141815] tabular-nums">₹2,999</p>
                <p className="text-xs text-[#56605A]">Free delivery over</p>
              </div>
              <div>
                <p className="font-semibold text-[#141815] tabular-nums">14 days</p>
                <p className="text-xs text-[#56605A]">Easy exchange</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="aspect-[16/10] lg:aspect-auto lg:h-full w-full overflow-hidden rounded-xl bg-[#F3F4F1] border border-[#E2E6E2]">
              <SmartImage
                src={HERO_IMAGE}
                alt="Minimalist clothing studio with tailored forest green linen jacket, crisp ivory handloom shirts, and cream wide-leg trousers on an oak rack"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#E2E6E2]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-[#141815] tracking-tight">
              Browse by category
            </h2>
            <p className="text-sm text-[#56605A] mt-1">
              Five core wardrobe pillars crafted in complementary earth and pine tones.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', category: 'all' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B4332] hover:text-[#143326] transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <span>View all {products.length} pieces</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate({ page: 'shop', category: cat.id })}
                className="group text-left flex flex-col focus-visible:outline-2"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F3F4F1] border border-[#E2E6E2]/80 mb-3">
                  <SmartImage
                    src={cat.image}
                    alt={cat.imageAlt}
                    className="w-full h-full transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-sans text-sm font-semibold text-[#141815] group-hover:text-[#1B4332] transition-colors">
                    {cat.name}
                  </h3>
                  <span className="text-xs text-[#56605A] tabular-nums">{count}</span>
                </div>
                <p className="text-xs text-[#56605A] mt-0.5 line-clamp-1">{cat.tagline}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Collection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#E2E6E2]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif text-3xl font-semibold text-[#141815] tracking-tight">
              Featured pieces
            </h2>
            <p className="text-sm text-[#56605A] mt-1">
              Most-loved silhouettes chosen by our studio this season.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', category: 'all' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B4332] hover:text-[#143326] transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <span>Shop full catalog</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Seasonal Offers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-[#E2E6E2]">
        <div className="bg-[#F1F6F3] border border-[#DCE5DF] rounded-2xl p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-sm font-medium text-[#1B4332]">Seasonal Offers</p>
              <h2 className="font-serif text-3xl font-semibold text-[#141815] tracking-tight">
                Thoughtful savings on wardrobe staples
              </h2>
              <p className="text-sm text-[#56605A] leading-relaxed">
                Copy any code below and apply it in your shopping cart during checkout. One offer
                per order; simulated checkout only.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#D3DED7] border-t border-b border-[#D3DED7]">
              {COUPONS.map((coupon) => {
                const copied = copiedCode === coupon.code;
                return (
                  <div
                    key={coupon.code}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-mono text-sm font-medium text-[#1B4332] tracking-wide">
                        {coupon.code}
                      </p>
                      <p className="text-sm text-[#141815] mt-0.5">{coupon.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCoupon(coupon.code)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium bg-white border border-[#C9D6CE] hover:border-[#1B4332] text-[#141815] hover:text-[#1B4332] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#1B4332]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy code</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
