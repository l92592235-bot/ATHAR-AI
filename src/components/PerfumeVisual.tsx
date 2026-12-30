import {useEffect, useState} from 'react';
import type {Perfume} from '../types/fragrance';

interface PerfumeVisualProps {
  perfume: Perfume;
  className?: string;
  compact?: boolean;
}

const TONE_PALETTE: Record<
  Perfume['flaconTone'],
  {bg: string; glass: string; liquid: string; cap: string; accent: string}
> = {
  obsidian: {
    bg: 'from-[#1D1610] via-[#120E0B] to-[#0B0908]',
    glass: '#2A2118',
    liquid: '#6E4C1B',
    cap: '#D4AF37',
    accent: '#F3E5AB',
  },
  amber: {
    bg: 'from-[#281B0E] via-[#16100A] to-[#0B0908]',
    glass: '#3E2712',
    liquid: '#B8761E',
    cap: '#D4AF37',
    accent: '#F3E5AB',
  },
  crimson: {
    bg: 'from-[#261116] via-[#150C0E] to-[#0B0908]',
    glass: '#3A1720',
    liquid: '#6B1D2F',
    cap: '#D4AF37',
    accent: '#E8C5B0',
  },
  ivory: {
    bg: 'from-[#241F18] via-[#15120E] to-[#0B0908]',
    glass: '#3A3227',
    liquid: '#C9A86A',
    cap: '#D4AF37',
    accent: '#F5EFE6',
  },
  smoked: {
    bg: 'from-[#221912] via-[#14100C] to-[#0B0908]',
    glass: '#322419',
    liquid: '#8D5B24',
    cap: '#C79B32',
    accent: '#F3E5AB',
  },
  emerald: {
    bg: 'from-[#121F1A] via-[#0E1512] to-[#0B0908]',
    glass: '#1A3027',
    liquid: '#4B7A62',
    cap: '#D4AF37',
    accent: '#DFD6C3',
  },
  citrus: {
    bg: 'from-[#1D2410] via-[#13170C] to-[#0B0908]',
    glass: '#2D3A18',
    liquid: '#9FB83B',
    cap: '#F3E5AB',
    accent: '#F7F2D0',
  },
  cobalt: {
    bg: 'from-[#0E1C2E] via-[#0B121D] to-[#08090B]',
    glass: '#142E4D',
    liquid: '#3B82B6',
    cap: '#D4AF37',
    accent: '#CFE9FF',
  },
  gourmand: {
    bg: 'from-[#261622] via-[#160E15] to-[#0B0908]',
    glass: '#3B2032',
    liquid: '#A45A3F',
    cap: '#D4AF37',
    accent: '#F5DFC6',
  },
  copper: {
    bg: 'from-[#28150E] via-[#170D0A] to-[#0B0908]',
    glass: '#3E1E14',
    liquid: '#8E4326',
    cap: '#D4AF37',
    accent: '#F6D1B8',
  },
};

export function PerfumeVisual({
  perfume,
  className = '',
  compact = false,
}: PerfumeVisualProps) {
  const [imageError, setImageError] = useState(false);
  const palette = TONE_PALETTE[perfume.flaconTone];

  useEffect(() => {
    setImageError(false);
  }, [perfume.imagePath]);

  if (perfume.imagePath && !imageError) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-b ${palette.bg} ${className}`}
      >
        {/* Soft blurred ambient backdrop matched to the bottle's own palette */}
        <img
          src={perfume.imagePath}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-45 blur-xl brightness-75 saturate-125"
        />

        {/* Warm boutique studio spotlight halo behind the bottle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 45%, rgba(255, 214, 120, 0.16) 0%, rgba(11, 9, 8, 0.35) 58%, rgba(11, 9, 8, 0.72) 100%)',
          }}
        />

        {/* Full uncropped foreground bottle */}
        <img
          src={perfume.imagePath}
          alt={`${perfume.nameAr} - ${perfume.nameEn}`}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className={`relative z-10 h-full w-full object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.72)] transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
            compact ? 'p-1' : 'p-2.5 sm:p-3'
          }`}
        />

        {/* Subtle bottom studio vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#0B0908]/55 via-transparent to-transparent"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b ${palette.bg} ${
        compact ? 'p-2' : 'p-6'
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 38%, rgba(212, 175, 55, 0.25), transparent 62%)',
        }}
      />
      <svg
        viewBox="0 0 180 240"
        className={`relative z-10 drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)] ${
          compact ? 'h-full w-full' : 'h-44 w-36'
        }`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`cap-${perfume.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F3E5AB" />
            <stop offset="50%" stopColor={palette.cap} />
            <stop offset="100%" stopColor="#8B6512" />
          </linearGradient>
          <linearGradient id={`body-${perfume.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.glass} stopOpacity="0.96" />
            <stop offset="55%" stopColor={palette.liquid} stopOpacity="0.88" />
            <stop offset="100%" stopColor="#0E0B09" stopOpacity="0.98" />
          </linearGradient>
        </defs>
        <rect x="70" y="24" width="40" height="32" rx="4" fill={`url(#cap-${perfume.id})`} />
        <rect x="75" y="56" width="30" height="10" rx="2" fill="#D4AF37" opacity="0.85" />
        <path
          d="M52 72 C52 66 128 66 128 72 L138 96 L138 198 C138 206 132 212 124 212 L56 212 C48 212 42 206 42 198 L42 96 Z"
          fill={`url(#body-${perfume.id})`}
          stroke="#D4AF37"
          strokeOpacity="0.45"
          strokeWidth="1.4"
        />
        <rect
          x="56"
          y="108"
          width="68"
          height="64"
          rx="2"
          fill="#0B0908"
          fillOpacity="0.72"
          stroke="#D4AF37"
          strokeOpacity="0.55"
          strokeWidth="1"
        />
        <text
          x="90"
          y="136"
          textAnchor="middle"
          fill="#F3E5AB"
          fontSize="11"
          fontFamily="Amiri, serif"
          fontWeight="700"
        >
          {perfume.nameEn.split(' ')[0]}
        </text>
        <text
          x="90"
          y="154"
          textAnchor="middle"
          fill="#D4AF37"
          fontSize="8"
          fontFamily="Tajawal, sans-serif"
          letterSpacing="1.5"
        >
          ELIXIR
        </text>
      </svg>
      {!compact && (
        <span className="relative z-10 mt-3 text-xs tracking-wide text-[#D4AF37]/80">
          {perfume.origin}
        </span>
      )}
    </div>
  );
}
