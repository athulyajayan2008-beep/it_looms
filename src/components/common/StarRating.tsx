import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  count?: number;
  size?: 'sm' | 'md';
  showValue?: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  count,
  size = 'sm',
  showValue = false,
}) => {
  const iconClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const rounded = Math.round(rating);

  return (
    <div
      className="inline-flex items-center gap-1.5"
      aria-label={`Rated ${rating.toFixed(1)} out of 5 stars${count !== undefined ? ` from ${count} reviews` : ''}`}
    >
      <div className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconClass} ${
              star <= rounded
                ? 'fill-[#1B4332] text-[#1B4332]'
                : 'fill-transparent text-[#C6CEC8]'
            }`}
          />
        ))}
      </div>
      {showValue && (
        <span className="text-xs font-medium text-[#141815] tabular-nums">
          {rating > 0 ? rating.toFixed(1) : 'New'}
        </span>
      )}
      {count !== undefined && (
        <span className="text-xs text-[#56605A] tabular-nums">
          ({count})
        </span>
      )}
    </div>
  );
};

interface InteractiveStarPickerProps {
  value: number;
  onChange: (value: number) => void;
}

export const InteractiveStarPicker: React.FC<InteractiveStarPickerProps> = ({
  value,
  onChange,
}) => {
  return (
    <div className="inline-flex items-center gap-1" role="radiogroup" aria-label="Select rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          onClick={() => onChange(star)}
          className="p-1 rounded hover:bg-[#F1F6F3] transition-colors"
        >
          <Star
            className={`w-5 h-5 transition-colors ${
              star <= value
                ? 'fill-[#1B4332] text-[#1B4332]'
                : 'fill-transparent text-[#BAC3BC]'
            }`}
          />
        </button>
      ))}
    </div>
  );
};
