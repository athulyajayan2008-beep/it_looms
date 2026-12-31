import React, { useEffect, useMemo, useState } from 'react';
import { PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/seedData';
import { CategoryId } from '../types/store';
import { ProductCard } from '../components/product/ProductCard';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingGrid } from '../components/common/LoadingGrid';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

const PRICE_PRESETS = [
  { id: 'all', label: 'All prices', min: 0, max: Infinity },
  { id: 'under-2000', label: 'Under ₹2,000', min: 0, max: 1999 },
  { id: '2000-4500', label: '₹2,000 – ₹4,500', min: 2000, max: 4500 },
  { id: 'over-4500', label: 'Over ₹4,500', min: 4501, max: Infinity },
];

export const ShopPage: React.FC = () => {
  const { products, route, navigate } = useStore();
  const [search, setSearch] = useState(route.query || '');
  const [category, setCategory] = useState<CategoryId | 'all'>(route.category || 'all');
  const [pricePreset, setPricePreset] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Sync with route changes (e.g., clicking footer category links)
  useEffect(() => {
    setCategory(route.category || 'all');
    if (route.query !== undefined) {
      setSearch(route.query);
    }
  }, [route.category, route.query]);

  // Brief subtle loading feedback when switching primary category
  const triggerBriefLoad = () => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 180);
  };

  const handleCategoryChange = (next: CategoryId | 'all') => {
    setCategory(next);
    triggerBriefLoad();
    navigate({ page: 'shop', category: next, query: search });
  };

  const clearAllFilters = () => {
    setSearch('');
    setCategory('all');
    setPricePreset('all');
    setMinRating(0);
    setSortBy('featured');
    setInStockOnly(false);
    navigate({ page: 'shop', category: 'all', query: '' });
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const preset = PRICE_PRESETS.find((p) => p.id === pricePreset) || PRICE_PRESETS[0];

    const list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (q) {
        const hay = `${p.name} ${p.description} ${p.fabric} ${p.category} ${p.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (p.price < preset.min || p.price > preset.max) return false;
      if (p.rating < minRating) return false;
      if (inStockOnly && p.stock <= 0) return false;
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'newest':
        sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      default:
        sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return sorted;
  }, [products, category, search, pricePreset, minRating, sortBy, inStockOnly]);

  const activeFilterCount =
    (category !== 'all' ? 1 : 0) +
    (pricePreset !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (search.trim() ? 1 : 0);

  const activeCategoryInfo = CATEGORIES.find((c) => c.id === category);

  const FilterControls = (
    <div className="space-y-7">
      {/* Category */}
      <div>
        <h3 className="font-sans text-xs font-semibold text-[#141815] mb-3">Category</h3>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => handleCategoryChange('all')}
            className={`flex items-center justify-between px-3 py-2 text-sm rounded-lg text-left transition-colors ${
              category === 'all'
                ? 'bg-[#1B4332] text-white font-medium'
                : 'text-[#56605A] hover:bg-[#F3F4F1] hover:text-[#141815]'
            }`}
          >
            <span>All clothing</span>
            <span className="text-xs opacity-80 tabular-nums">{products.length}</span>
          </button>
          {CATEGORIES.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`flex items-center justify-between px-3 py-2 text-sm rounded-lg text-left transition-colors ${
                  active
                    ? 'bg-[#1B4332] text-white font-medium'
                    : 'text-[#56605A] hover:bg-[#F3F4F1] hover:text-[#141815]'
                }`}
              >
                <span>{cat.name}</span>
                <span className="text-xs opacity-80 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price */}
      <div className="pt-6 border-t border-[#E2E6E2]">
        <h3 className="font-sans text-xs font-semibold text-[#141815] mb-3">Price range</h3>
        <div className="flex flex-col gap-2">
          {PRICE_PRESETS.map((preset) => (
            <label
              key={preset.id}
              className="flex items-center gap-2.5 text-sm text-[#56605A] hover:text-[#141815] cursor-pointer"
            >
              <input
                type="radio"
                name="price-preset"
                checked={pricePreset === preset.id}
                onChange={() => setPricePreset(preset.id)}
                className="accent-[#1B4332] w-4 h-4"
              />
              <span>{preset.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Minimum rating */}
      <div className="pt-6 border-t border-[#E2E6E2]">
        <h3 className="font-sans text-xs font-semibold text-[#141815] mb-3">Minimum rating</h3>
        <div className="flex flex-col gap-2">
          {[0, 4.5, 4.0].map((val) => (
            <label
              key={val}
              className="flex items-center gap-2.5 text-sm text-[#56605A] hover:text-[#141815] cursor-pointer"
            >
              <input
                type="radio"
                name="min-rating"
                checked={minRating === val}
                onChange={() => setMinRating(val)}
                className="accent-[#1B4332] w-4 h-4"
              />
              <span>{val === 0 ? 'Any rating' : `${val.toFixed(1)} stars & above`}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="pt-6 border-t border-[#E2E6E2]">
        <label className="flex items-center gap-2.5 text-sm text-[#141815] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-[#1B4332] w-4 h-4 rounded"
          />
          <span>In stock only</span>
        </label>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full py-2 px-3 text-xs font-medium text-[#1B4332] border border-[#C9D6CE] hover:bg-[#F1F6F3] rounded-lg transition-colors"
        >
          Reset all filters ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-slide-up">
      {/* Page heading */}
      <div className="pb-6 border-b border-[#E2E6E2] mb-8">
        <p className="text-xs text-[#56605A] mb-2">
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="hover:text-[#1B4332] transition-colors"
          >
            Home
          </button>
          <span className="mx-1.5" aria-hidden="true">/</span>
          <span className="text-[#141815]">
            {activeCategoryInfo ? activeCategoryInfo.name : 'Shop'}
          </span>
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141815] tracking-tight">
              {activeCategoryInfo ? activeCategoryInfo.name : 'All clothing'}
            </h1>
            <p className="text-sm text-[#56605A] mt-1">
              {activeCategoryInfo
                ? activeCategoryInfo.tagline
                : 'Everyday essentials woven from natural cotton, linen, and handloom khadi.'}
            </p>
          </div>
          <p className="text-sm text-[#56605A] tabular-nums">
            Showing {filteredProducts.length} of {products.length} pieces
          </p>
        </div>
      </div>

      {/* Search & sort toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-8">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#56605A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="catalog-search" className="sr-only">
            Search products
          </label>
          <input
            id="catalog-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search linen shirts, chinos, silk scarf..."
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-[#E2E6E2] rounded-lg text-[#141815] placeholder:text-[#7A847D] focus:border-[#1B4332] focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#56605A] hover:text-[#141815]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-white border border-[#E2E6E2] rounded-lg text-[#141815] hover:border-[#1B4332] transition-colors whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="tabular-nums text-[#1B4332]">({activeFilterCount})</span>
            )}
          </button>

          <div className="flex items-center gap-2 flex-1 sm:flex-none">
            <label htmlFor="catalog-sort" className="text-xs text-[#56605A] whitespace-nowrap">
              Sort by
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="flex-1 sm:flex-none py-2.5 pl-3 pr-8 text-sm bg-white border border-[#E2E6E2] rounded-lg text-[#141815] focus:border-[#1B4332] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Desktop sidebar filters */}
        <aside className="hidden lg:block lg:col-span-3" aria-label="Product filters">
          <div className="sticky top-24 bg-white border border-[#E2E6E2] rounded-xl p-6">
            {FilterControls}
          </div>
        </aside>

        {/* Product grid */}
        <div className="lg:col-span-9">
          {isLoading ? (
            <LoadingGrid count={6} />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No matching pieces found"
              description="Try loosening your price or rating filters, or search for a different fabric or style."
              actionLabel="Reset filters"
              onAction={clearAllFilters}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-xs bg-white h-full overflow-y-auto p-6 shadow-xl animate-fade-slide-up">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E2E6E2]">
              <h2 className="font-serif text-xl font-semibold text-[#141815]">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 text-[#56605A] hover:text-[#141815] rounded-lg"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            {FilterControls}
            <div className="mt-8 pt-4 border-t border-[#E2E6E2]">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-3 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors"
              >
                Show {filteredProducts.length} results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
