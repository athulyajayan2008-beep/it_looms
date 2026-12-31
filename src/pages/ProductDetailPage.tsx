import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, CATEGORY_IMAGES, HERO_IMAGE } from '../data/seedData';
import { formatINR, formatShortDate, getDiscountPercent } from '../utils/format';
import { SmartImage } from '../components/common/SmartImage';
import { InteractiveStarPicker, StarRating } from '../components/common/StarRating';
import { ProductCard } from '../components/product/ProductCard';
import { EmptyState } from '../components/common/EmptyState';

export const ProductDetailPage: React.FC = () => {
  const {
    route,
    products,
    navigate,
    addToCart,
    wishlist,
    toggleWishlist,
    addProductReview,
    session,
  } = useStore();

  const product = products.find((p) => p.id === route.productId);

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Review form state
  const [reviewAuthor, setReviewAuthor] = useState(session?.name || '');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || 'One Size');
      setSelectedColor(product.colors[0]?.name || 'Standard');
      setQuantity(1);
      setActiveImageIdx(0);
    }
  }, [product?.id]);

  useEffect(() => {
    if (session?.name && !reviewAuthor) {
      setReviewAuthor(session.name);
    }
  }, [session?.name, reviewAuthor]);

  const galleryFrames = useMemo(() => {
    if (!product) return [];
    return [
      {
        label: 'Primary view',
        src: product.image,
        alt: product.imageAlt,
        objectPosition: product.imagePosition || '50% 50%',
        scale: product.imageScale || 1,
      },
      {
        label: 'Fabric close-up',
        src: product.image,
        alt: `Close-up weave detail of ${product.name}`,
        objectPosition: product.imagePosition || '50% 50%',
        scale: Math.min(2.2, (product.imageScale || 1) * 1.65),
      },
      {
        label: 'Studio lookbook',
        src: product.image === HERO_IMAGE ? CATEGORY_IMAGES[product.category] : HERO_IMAGE,
        alt: `${product.name} styled in the Kora & Loom studio collection`,
        objectPosition: '50% 50%',
        scale: 1,
      },
    ];
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <EmptyState
          icon={AlertCircle}
          title="Product not found"
          description="This item may have been removed or the link is outdated. Explore our latest collection instead."
          actionLabel="Browse shop"
          onAction={() => navigate({ page: 'shop', category: 'all' })}
        />
      </div>
    );
  }

  const categoryName = CATEGORIES.find((c) => c.id === product.category)?.name || product.category;
  const isSaved = wishlist.includes(product.id);
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;
  const discountPct = getDiscountPercent(product.price, product.originalPrice);

  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const handleAddToCart = () => {
    addToCart(product.id, selectedSize, selectedColor, quantity);
  };

  const handleBuyNow = () => {
    const ok = addToCart(product.id, selectedSize, selectedColor, quantity);
    if (ok) {
      navigate({ page: 'checkout' });
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim()) {
      setReviewError('Please enter your name.');
      return;
    }
    if (!reviewTitle.trim() || !reviewComment.trim()) {
      setReviewError('Please add both a short headline and your review comments.');
      return;
    }
    setReviewError('');
    addProductReview(product.id, {
      author: reviewAuthor.trim(),
      rating: reviewRating,
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
    });
    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);
  };

  const activeFrame = galleryFrames[activeImageIdx] || galleryFrames[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 animate-fade-slide-up">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#56605A] mb-6">
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="hover:text-[#1B4332] transition-colors"
        >
          Home
        </button>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop', category: product.category })}
          className="hover:text-[#1B4332] transition-colors"
        >
          {categoryName}
        </button>
        <span className="mx-1.5" aria-hidden="true">/</span>
        <span className="text-[#141815]">{product.name}</span>
      </nav>

      {/* Main split purchase module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Image gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F3F4F1] border border-[#E2E6E2]">
            <SmartImage
              src={activeFrame.src}
              alt={activeFrame.alt}
              objectPosition={activeFrame.objectPosition}
              scale={activeFrame.scale}
              loading="eager"
              fallbackLabel={product.name}
              className="w-full h-full transition-all duration-300"
            />
          </div>

          <div className="grid grid-cols-3 gap-3" role="tablist" aria-label="Product gallery">
            {galleryFrames.map((frame, idx) => (
              <button
                key={frame.label}
                type="button"
                role="tab"
                aria-selected={activeImageIdx === idx}
                onClick={() => setActiveImageIdx(idx)}
                className={`group text-left rounded-lg overflow-hidden border transition-colors ${
                  activeImageIdx === idx
                    ? 'border-[#1B4332] ring-1 ring-[#1B4332]'
                    : 'border-[#E2E6E2] hover:border-[#9AA59D]'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F3F4F1]">
                  <SmartImage
                    src={frame.src}
                    alt={frame.label}
                    objectPosition={frame.objectPosition}
                    scale={frame.scale}
                    className="w-full h-full"
                  />
                </div>
                <p className="text-xs text-[#56605A] px-2.5 py-1.5 bg-white truncate">
                  {frame.label}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Purchase details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 pb-5 border-b border-[#E2E6E2]">
            <div className="flex items-center justify-between gap-2 text-xs text-[#56605A]">
              <span>
                {categoryName}
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="font-mono">{product.sku}</span>
              </span>
              <StarRating rating={product.rating} count={product.reviewCount} showValue />
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#141815] leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-1 tabular-nums">
              <span className="text-2xl font-semibold text-[#141815]">
                {formatINR(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="text-base text-[#6B746E] line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                  <span className="text-xs font-medium text-[#1B4332]">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-[#56605A]">Inclusive of all taxes (GST).</p>
          </div>

          <p className="text-sm text-[#3F4742] leading-relaxed">{product.description}</p>

          {/* Stock indicator with icon + text */}
          <div className="flex items-center gap-2 text-sm">
            {outOfStock ? (
              <>
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                <span className="font-medium text-red-800">Out of stock</span>
              </>
            ) : lowStock ? (
              <>
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                <span className="font-medium text-amber-800">
                  Low stock — only {product.stock} left
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#1B4332] shrink-0" aria-hidden="true" />
                <span className="font-medium text-[#1B4332]">
                  In stock ({product.stock} available)
                </span>
              </>
            )}
          </div>

          {/* Color selection */}
          {product.colors.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-sm text-[#141815]">
                Colour: <span className="font-semibold">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((color) => {
                  const active = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color.name)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#1B4332] bg-[#F1F6F3] text-[#141815]'
                          : 'border-[#E2E6E2] bg-white text-[#56605A] hover:border-[#9AA59D]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: color.hex }}
                        aria-hidden="true"
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size selection */}
          <div className="space-y-2.5">
            <p className="text-sm text-[#141815]">
              Size: <span className="font-semibold">{selectedSize}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={active}
                    className={`min-w-[48px] px-3.5 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#1B4332] bg-[#1B4332] text-white'
                        : 'border-[#E2E6E2] bg-white text-[#141815] hover:border-[#1B4332]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + CTAs */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#E2E6E2] rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={outOfStock || quantity <= 1}
                  aria-label="Decrease quantity"
                  className="p-3 text-[#141815] disabled:text-[#BAC3BC] hover:bg-[#F3F4F1] rounded-l-lg transition-colors"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {outOfStock ? 0 : quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  disabled={outOfStock || quantity >= product.stock}
                  aria-label="Increase quantity"
                  className="p-3 text-[#141815] disabled:text-[#BAC3BC] hover:bg-[#F3F4F1] rounded-r-lg transition-colors"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={outOfStock}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] disabled:bg-[#C6CEC8] disabled:cursor-not-allowed rounded-lg transition-colors"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span>{outOfStock ? 'Out of stock' : 'Add to Cart'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                aria-pressed={isSaved}
                className={`p-3 rounded-lg border transition-colors ${
                  isSaved
                    ? 'border-[#1B4332] bg-[#F1F6F3] text-[#1B4332]'
                    : 'border-[#E2E6E2] bg-white text-[#141815] hover:border-[#1B4332]'
                }`}
              >
                <Heart className={`w-5 h-5 ${isSaved ? 'fill-[#1B4332]' : ''}`} aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNow}
              disabled={outOfStock}
              className="w-full py-3 px-5 text-sm font-medium text-[#1B4332] bg-white border border-[#1B4332] hover:bg-[#F1F6F3] disabled:border-[#C6CEC8] disabled:text-[#8A948D] disabled:cursor-not-allowed rounded-lg transition-colors"
            >
              Buy Now
            </button>
          </div>

          {/* Fabric, fit & shipping details */}
          <div className="pt-5 border-t border-[#E2E6E2] divide-y divide-[#E2E6E2] text-sm">
            <div className="py-3 flex justify-between gap-4">
              <span className="text-[#56605A]">Fabric</span>
              <span className="text-[#141815] text-right">{product.fabric}</span>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <span className="text-[#56605A]">Fit</span>
              <span className="text-[#141815] text-right">{product.fit}</span>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <span className="text-[#56605A]">Care</span>
              <span className="text-[#141815] text-right">{product.care}</span>
            </div>
            <div className="py-3.5 space-y-2 text-xs text-[#56605A]">
              <p className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#1B4332] shrink-0" aria-hidden="true" />
                <span>Free delivery on orders above ₹2,999. Dispatches in 24–48 hours.</span>
              </p>
              <p className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-[#1B4332] shrink-0" aria-hidden="true" />
                <span>Easy 14-day exchanges and returns on unworn items.</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews section */}
      <section className="mt-16 pt-14 border-t border-[#E2E6E2]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141815]">
                Customer reviews
              </h2>
              <div className="flex items-center gap-3 mt-2">
                <StarRating rating={product.rating} size="md" showValue />
                <span className="text-sm text-[#56605A]">
                  Based on {product.reviewCount} review{product.reviewCount === 1 ? '' : 's'}
                </span>
              </div>
            </div>

            {product.reviews.length === 0 ? (
              <p className="text-sm text-[#56605A] py-6">
                No reviews yet. Be the first to share your thoughts on this piece.
              </p>
            ) : (
              <div className="divide-y divide-[#E2E6E2] border-t border-b border-[#E2E6E2]">
                {product.reviews.map((rev) => (
                  <article key={rev.id} className="py-5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <StarRating rating={rev.rating} />
                        <h3 className="font-sans text-sm font-semibold text-[#141815]">
                          {rev.title}
                        </h3>
                      </div>
                      <span className="text-xs text-[#56605A] tabular-nums">
                        {formatShortDate(rev.date)}
                      </span>
                    </div>
                    <p className="text-sm text-[#3F4742] leading-relaxed">{rev.comment}</p>
                    <p className="text-xs text-[#56605A]">
                      {rev.author}
                      {rev.verified && (
                        <>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span className="text-[#1B4332]">Verified buyer</span>
                        </>
                      )}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Write a review form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleReviewSubmit}
              className="bg-white border border-[#E2E6E2] rounded-xl p-6 space-y-4"
            >
              <h3 className="font-serif text-xl font-semibold text-[#141815]">Write a review</h3>

              {reviewError && (
                <p role="alert" className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {reviewError}
                </p>
              )}

              <div>
                <p className="text-xs font-medium text-[#141815] mb-1">Your rating</p>
                <InteractiveStarPicker value={reviewRating} onChange={setReviewRating} />
              </div>

              <div>
                <label htmlFor="review-author" className="block text-xs font-medium text-[#141815] mb-1">
                  Name
                </label>
                <input
                  id="review-author"
                  type="text"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="review-title" className="block text-xs font-medium text-[#141815] mb-1">
                  Headline
                </label>
                <input
                  id="review-title"
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="e.g., Great fabric drape"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="review-comment" className="block text-xs font-medium text-[#141815] mb-1">
                  Review
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the fit, fabric, and finish felt."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFBF9] border border-[#E2E6E2] rounded-lg focus:border-[#1B4332] focus:outline-none resize-y"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-lg transition-colors"
              >
                Post review
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 pt-14 border-t border-[#E2E6E2]">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#141815] mb-8">
            You may also like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
