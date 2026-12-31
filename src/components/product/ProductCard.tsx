import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { Product } from '../../types/store';
import { useStore } from '../../context/StoreContext';
import { CATEGORIES } from '../../data/seedData';
import { formatINR, getDiscountPercent } from '../../utils/format';
import { SmartImage } from '../common/SmartImage';
import { StarRating } from '../common/StarRating';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { navigate, wishlist, toggleWishlist, addToCart } = useStore();
  const isSaved = wishlist.includes(product.id);
  const categoryName = CATEGORIES.find((c) => c.id === product.category)?.name || product.category;
  const discountPct = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;

  const handleOpen = () => {
    navigate({ page: 'product', productId: product.id });
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const defaultSize = product.sizes[0] || 'M';
    const defaultColor = product.colors[0]?.name || 'Standard';
    addToCart(product.id, defaultSize, defaultColor, 1);
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <article className="group flex flex-col bg-transparent transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F3F4F1] border border-[#E2E6E2]/80">
        <button
          type="button"
          onClick={handleOpen}
          className="block w-full h-full text-left"
          aria-label={`View ${product.name}`}
        >
          <SmartImage
            src={product.image}
            alt={product.imageAlt}
            objectPosition={product.imagePosition}
            scale={product.imageScale}
            fallbackLabel={product.name}
            className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={isSaved}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 border border-[#E2E6E2] flex items-center justify-center text-[#141815] hover:text-[#1B4332] hover:border-[#1B4332] transition-colors shadow-xs"
        >
          <Heart
            className={`w-4 h-4 ${isSaved ? 'fill-[#1B4332] text-[#1B4332]' : ''}`}
            aria-hidden="true"
          />
        </button>

        {/* Quick add button */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={outOfStock}
          aria-label={outOfStock ? `${product.name} is out of stock` : `Quick add ${product.name} to cart`}
          className={`absolute bottom-3 left-3 right-3 py-2.5 px-3 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 transition-all duration-200 ${
            outOfStock
              ? 'bg-white/90 text-[#56605A] cursor-not-allowed'
              : 'bg-white/95 text-[#141815] hover:bg-[#1B4332] hover:text-white border border-[#E2E6E2] hover:border-[#1B4332] opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{outOfStock ? 'Out of stock' : 'Quick add'}</span>
        </button>
      </div>

      {/* Clean metadata block — no pill clutter */}
      <div className="pt-3.5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2 text-xs text-[#56605A] mb-1">
          <span>
            {categoryName}
            {(product.tag || discountPct > 0 || outOfStock) && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className={outOfStock ? 'text-red-700 font-medium' : 'text-[#1B4332] font-medium'}>
                  {outOfStock
                    ? 'Sold out'
                    : discountPct > 0
                    ? `${discountPct}% off`
                    : product.tag}
                </span>
              </>
            )}
          </span>
          <StarRating rating={product.rating} showValue />
        </div>

        <button
          type="button"
          onClick={handleOpen}
          className="text-left text-[15px] font-semibold text-[#141815] group-hover:text-[#1B4332] transition-colors leading-snug mb-1.5"
        >
          {product.name}
        </button>

        <div className="mt-auto flex items-baseline gap-2 tabular-nums">
          <span className="text-[15px] font-semibold text-[#141815]">
            {formatINR(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-[#6B746E] line-through">
              {formatINR(product.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
