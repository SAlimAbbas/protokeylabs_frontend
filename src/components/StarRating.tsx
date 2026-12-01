import React, { useState } from 'react'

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
  const current = hoverRating !== null ? hoverRating : rating;

  const textSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm';

  return (
    <div className={`inline-flex items-center gap-2 ${textSize}`}>
      {interactive ? (
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onChange?.(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(null)}
              className={`px-2 py-1 rounded-[6px] border font-mono text-xs cursor-pointer ${
                star <= current
                  ? 'border-[#E8A03A] bg-[#181818] text-[#E8A03A]'
                  : 'border-[#262626] bg-[#121212] text-[#A09FA8]'
              }`}
            >
              {star}
            </button>
          ))}
        </div>
      ) : (
        <span className="font-mono text-[#E8A03A]">
          {Number(current || 0).toFixed(1)} / 5
        </span>
      )}
      {count !== undefined && (
        <span className="text-sm text-[#A09FA8]">
          ({count} {count === 1 ? 'review' : 'reviews'})
        </span>
      )}
    </div>
  );
};
