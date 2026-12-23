import { useState } from 'react';
import { Compass } from 'lucide-react';
import { ASSETS } from '../data/levels';
import { CharacterMood } from '../types/game';

interface ExplorerSpriteProps {
  mood?: CharacterMood;
  size?: number;
  hopping?: boolean;
  className?: string;
}

/**
 * ორიგინალური 2D ანიმირებული პერსონაჟი „ნია“ (SVG Sprite)
 * იცვლის ემოციებს, ახამხამებს თვალებს, აქვს მოფრიალე იისფერი შარფი და მანათობელი ფარანი.
 */
export function ExplorerSprite({
  mood = 'idle',
  size = 96,
  hopping = false,
  className = '',
}: ExplorerSpriteProps) {
  const browTilt = mood === 'thinking' ? -4 : mood === 'sad' ? 6 : mood === 'excited' ? -3 : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 110 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${hopping ? 'animate-hop' : 'animate-float-gentle'} ${className}`}
      role="img"
      aria-label="ნია — SkillUp-ის მთავარი გმირი"
    >
      {/* Ground shadow */}
      <ellipse cx="52" cy="100" rx="22" ry="5" fill="#050814" fillOpacity="0.55" />

      {/* Flowing violet scarf tails */}
      <g className="animate-scarf-wave">
        <path
          d="M52 57C64 56 76 52 88 55C84 61 75 64 62 63L52 62V57Z"
          fill="#7C5CFF"
          stroke="#19163B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M56 61C68 62 79 65 89 69C82 72 72 72 60 67L54 64L56 61Z"
          fill="#5D3FD3"
          stroke="#19163B"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>

      {/* Lantern arm & glowing lantern */}
      <g>
        <path
          d="M36 63L22 61"
          stroke="#25346B"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M36 63L22 61"
          stroke="#19163B"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="20" cy="70" r="14" fill="#F5B841" fillOpacity="0.18" className="animate-lantern-glow" />
        <rect x="13" y="65" width="14" height="16" rx="5" fill="#F5B841" stroke="#5A3912" strokeWidth="2" />
        <rect x="16" y="68" width="8" height="10" rx="3" fill="#FFF3C4" />
        <path d="M12 65H28" stroke="#8C5D19" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M16 62C16 59 24 59 24 62" stroke="#D19A2E" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Legs & boots */}
      <rect x="42" y="84" width="7" height="11" rx="3" fill="#1C2242" stroke="#11152C" strokeWidth="1.5" />
      <rect x="53" y="84" width="7" height="11" rx="3" fill="#1C2242" stroke="#11152C" strokeWidth="1.5" />
      <path d="M40 94H51V97C51 98.5 49.5 99 48 99H41C39.5 99 39 97 40 94Z" fill="#5D3A29" stroke="#19163B" strokeWidth="1.5" />
      <path d="M51 94H62V97C62 98.5 60.5 99 59 99H52C50.5 99 50 97 51 94Z" fill="#5D3A29" stroke="#19163B" strokeWidth="1.5" />

      {/* Navy tunic body */}
      <path
        d="M36 60C36 56 42 54 51 54C60 54 66 56 66 60L69 86H33L36 60Z"
        fill="#23326E"
        stroke="#131833"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Gold tunic trim */}
      <path d="M51 56V86" stroke="#F5B841" strokeWidth="2" strokeDasharray="3 2" />
      {/* Leather belt & satchel strap */}
      <rect x="34" y="74" width="34" height="5" rx="2" fill="#6D442E" stroke="#131833" strokeWidth="1.5" />
      <rect x="48" y="73.5" width="6" height="6" rx="1.5" fill="#F5B841" stroke="#5A3912" strokeWidth="1.2" />
      <path d="M40 57L62 76" stroke="#7A4E34" strokeWidth="3.5" strokeLinecap="round" />

      {/* Right arm */}
      <path
        d="M64 62L71 74"
        stroke="#25346B"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <circle cx="71" cy="75" r="3.6" fill="#F2C6A5" stroke="#131833" strokeWidth="1.5" />

      {/* Scarf collar */}
      <path
        d="M37 54C37 50 65 50 65 54C65 59 59 62 51 62C43 62 37 59 37 54Z"
        fill="#7C5CFF"
        stroke="#19163B"
        strokeWidth="2"
      />
      <circle cx="59" cy="56" r="3.5" fill="#F5B841" stroke="#19163B" strokeWidth="1.4" />

      {/* Hair back */}
      <path
        d="M29 36C29 21 39 14 51 14C63 14 73 21 73 36C73 46 69 51 64 52H38C33 51 29 46 29 36Z"
        fill="#2E1E1B"
        stroke="#131833"
        strokeWidth="2"
      />

      {/* Head / Face */}
      <ellipse cx="51" cy="39" rx="16.5" ry="15.5" fill="#F4C7A6" stroke="#19163B" strokeWidth="2" />

      {/* Hair bangs */}
      <path
        d="M33 35C35 23 45 18 56 19C64 20 69 27 69 35C63 29 57 27 51 28C45 29 39 30 33 35Z"
        fill="#3B2622"
      />

      {/* Rosy cheeks */}
      <ellipse cx="40" cy="43" rx="3" ry="1.8" fill="#E68A7B" fillOpacity="0.45" />
      <ellipse cx="62" cy="43" rx="3" ry="1.8" fill="#E68A7B" fillOpacity="0.45" />

      {/* Eyes with blinking */}
      <g className="animate-blink" style={{ transformOrigin: '51px 39px' }}>
        {mood === 'happy' || mood === 'excited' ? (
          <>
            <path d="M41 39C42.5 36.5 45.5 36.5 47 39" stroke="#1F1829" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M55 39C56.5 36.5 59.5 36.5 61 39" stroke="#1F1829" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="44" cy="39" r="3" fill="#1F1829" />
            <circle cx="58" cy="39" r="3" fill="#1F1829" />
            <circle cx="45" cy="37.8" r="1.1" fill="#FFFFFF" />
            <circle cx="59" cy="37.8" r="1.1" fill="#FFFFFF" />
          </>
        )}
      </g>

      {/* Eyebrows */}
      <path
        d={`M40 ${34 + browTilt * 0.2}Q44 ${32.5 - browTilt * 0.2} 47 ${34 - browTilt * 0.2}`}
        stroke="#2E1E1B"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d={`M55 ${34 - browTilt * 0.2}Q58 ${32.5 - browTilt * 0.2} 62 ${34 + browTilt * 0.2}`}
        stroke="#2E1E1B"
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* Mouth based on mood */}
      {mood === 'excited' && (
        <path d="M45 45.5C47 50.5 55 50.5 57 45.5H45Z" fill="#B84B59" stroke="#19163B" strokeWidth="1.3" strokeLinejoin="round" />
      )}
      {mood === 'happy' && (
        <path d="M46 46C48 49 54 49 56 46" stroke="#19163B" strokeWidth="2" strokeLinecap="round" />
      )}
      {mood === 'idle' && (
        <path d="M47 46.5C49 48.2 53 48.2 55 46.5" stroke="#19163B" strokeWidth="1.9" strokeLinecap="round" />
      )}
      {mood === 'thinking' && (
        <path d="M47 47H54" stroke="#19163B" strokeWidth="2" strokeLinecap="round" />
      )}
      {mood === 'sad' && (
        <path d="M47 48.5C49 46 53 46 55 48.5" stroke="#19163B" strokeWidth="2" strokeLinecap="round" />
      )}

      {/* Excited star accents */}
      {mood === 'excited' && (
        <>
          <path d="M84 22L86 27L91 29L86 31L84 36L82 31L77 29L82 27L84 22Z" fill="#F5B841" />
          <path d="M22 24L23.5 27.5L27 29L23.5 30.5L22 34L20.5 30.5L17 29L20.5 27.5L22 24Z" fill="#A78BFA" />
        </>
      )}
    </svg>
  );
}

interface MascotPortraitProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function MascotPortrait({ className = '', size = 'md' }: MascotPortraitProps) {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-full aspect-square max-w-[380px]' : 'w-20 h-20';

  if (imgError) {
    return (
      <div
        className={`${dims} rounded-2xl bg-gradient-to-br from-[#2C1F5C] via-[#171F45] to-[#0E132B] flex flex-col items-center justify-center border border-[#7C5CFF]/35 ${className}`}
      >
        <ExplorerSprite size={size === 'lg' ? 180 : 60} mood="happy" />
        {size === 'lg' && (
          <div className="mt-2 inline-flex items-center gap-1.5 text-sm text-[#C7C2F5]">
            <Compass className="w-4 h-4 text-[#F5B841]" />
            <span>ნია — შენი მეგზური</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src={ASSETS.mascotPortrait}
      alt="ნია — SkillUp-ის მკვლევარი და მეგზური"
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${dims} object-cover object-top ${className}`}
    />
  );
}
