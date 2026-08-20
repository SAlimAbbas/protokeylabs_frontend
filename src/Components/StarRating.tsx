import React, { useState } from 'react'
import { Star } from 'lucide-react'

export interface StarRatingProps {
  rating: number;
  count?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  count,
  interactive = false,
  onChange,
  size = 'md',
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const starSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-6 h-6',
  };

  const current = hoverRating !== null ? hoverRating : rating;

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const isFilled = star <= current;
          return (
            <button
              key={star}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange?.(star)}
              onMouseEnter={() => interactive && setHoverRating(star)}
              onMouseLeave={() => interactive && setHoverRating(null)}
              className={`${
                interactive ? 'cursor-pointer transition-transform hover:scale-110' : 'cursor-default'
              } p-0.5`}
            >
              <Star
                className={`${starSizes[size]} ${
                  isFilled
                    ? 'fill-[#E8A03A] text-[#E8A03A]'
                    : 'fill-transparent text-[#5C5A66]'
                }`}
              />
            </button>
          );
        })}
      </div>
      {count !== undefined && (
        <span className="text-xs text-[#8A8794] font-medium ml-1">
          ({count})
        </span>
      )}
    </div>
  );
};
