interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandMark({ size = 'md', className = '' }: BrandMarkProps) {
  const iconSize = size === 'lg' ? 40 : size === 'sm' ? 24 : 30;
  const textClass =
    size === 'lg'
      ? 'text-3xl tracking-tight'
      : size === 'sm'
      ? 'text-lg tracking-tight'
      : 'text-xl tracking-tight';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect x="2" y="2" width="36" height="36" rx="11" fill="#1D1B4B" stroke="#7C5CFF" strokeWidth="1.5" />
        <path
          d="M20 8L24.5 16.5L32 20L23.5 23.5L20 32L16.5 23.5L8 20L15.5 16.5L20 8Z"
          fill="#6D4AFF"
          fillOpacity="0.45"
        />
        <path
          d="M20 10L23.2 16.8L30 20L23.2 23.2L20 30L16.8 23.2L10 20L16.8 16.8L20 10Z"
          fill="#F5B841"
        />
        <circle cx="20" cy="20" r="3" fill="#121833" />
      </svg>
      <span className={`font-bold text-[#F4F2FF] ${textClass}`} style={{ fontFamily: 'var(--font-display)' }}>
        Skill<span className="text-[#A78BFA]">Up</span>
      </span>
    </span>
  );
}
