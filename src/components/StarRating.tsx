import { Star } from 'lucide-react';

interface StarRatingProps {
  stars: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
}

export function StarRating({ stars, max = 3, size = 'sm' }: StarRatingProps) {
  const iconClass = size === 'lg' ? 'w-7 h-7' : size === 'md' ? 'w-5 h-5' : 'w-4 h-4';

  return (
    <span
      className="inline-flex items-center gap-1"
      aria-label={`${stars} ვარსკვლავი ${max}-დან`}
    >
      {Array.from({ length: max }).map((_, idx) => {
        const filled = idx < stars;
        return (
          <Star
            key={idx}
            className={`${iconClass} ${
              filled ? 'text-[#F5B841] fill-[#F5B841]' : 'text-[#394473]'
            }`}
          />
        );
      })}
    </span>
  );
}
