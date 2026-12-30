import {useEffect, useState} from 'react';

interface StoreEmblemProps {
  logoUrl: string;
  storeName: string;
  size?: 'sm' | 'md' | 'lg';
}

const LEGACY_DEFAULT_IMAGE_PATH =
  '/src/assets/images/boutique_emblem_default_1796393870177.jpg';
const ENHANCED_LOGO_PATH =
  '/src/assets/images/dar_aljawhar_logo_hd_1796483004803.jpg';
const ENHANCED_EMBLEM_PATH =
  '/src/assets/images/dar_aljawhar_emblem_hd_1796483004149.jpg';

export function StoreEmblem({
  logoUrl,
  storeName,
  size = 'md',
}: StoreEmblemProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [logoUrl]);

  const isLegacyVectorOnly = logoUrl === 'default-emblem';
  const isDefaultLotusBranding =
    !logoUrl ||
    logoUrl === ENHANCED_LOGO_PATH ||
    logoUrl === LEGACY_DEFAULT_IMAGE_PATH;

  const displaySrc = isDefaultLotusBranding ? ENHANCED_EMBLEM_PATH : logoUrl;
  const showImage = !isLegacyVectorOnly && !imgError && Boolean(displaySrc);

  const sizeClasses =
    size === 'lg'
      ? 'h-16 w-16 rounded-2xl'
      : size === 'sm'
        ? 'h-11 w-11 rounded-xl'
        : 'h-13 w-13 sm:h-14 sm:w-14 rounded-2xl';

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-[#FFD166]/65 bg-[#050403] shadow-[0_0_20px_rgba(255,209,102,0.34),inset_0_1px_4px_rgba(255,255,255,0.22)] transition-transform duration-150 group-hover:scale-105 ${sizeClasses}`}
    >
      {showImage ? (
        <img
          src={displaySrc}
          alt={storeName}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`relative z-10 h-full w-full ${
            isDefaultLotusBranding ? 'object-contain p-1' : 'object-cover'
          }`}
        />
      ) : (
        <svg
          viewBox="0 0 64 64"
          className="relative z-10 h-[78%] w-[78%] drop-shadow-[0_2px_8px_rgba(255,209,102,0.55)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="emblemGoldBright" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="32%" stopColor="#FFF0B8" />
              <stop offset="70%" stopColor="#FFD166" />
              <stop offset="100%" stopColor="#E09F1F" />
            </linearGradient>
          </defs>
          <polygon
            points="32,4 39,17 53,11 47,25 60,32 47,39 53,53 39,47 32,60 25,47 11,53 17,39 4,32 17,25 11,11 25,17"
            fill="none"
            stroke="url(#emblemGoldBright)"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M32 17 C32 17 42 29.5 42 36.5 C42 42.3 37.5 47 32 47 C26.5 47 22 42.3 22 36.5 C22 29.5 32 17 32 17 Z"
            fill="url(#emblemGoldBright)"
          />
          <path
            d="M28.5 31.5 C26.8 34 26.5 37.5 28 40.5"
            fill="none"
            stroke="#5C3607"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      )}
    </span>
  );
}
