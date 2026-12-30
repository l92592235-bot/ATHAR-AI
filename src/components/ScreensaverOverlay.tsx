import {useEffect, useState} from 'react';
import {Sparkles} from 'lucide-react';
import type {StoreBranding} from '../types/fragrance';

interface ScreensaverOverlayProps {
  isActive: boolean;
  branding: StoreBranding;
  onWake: () => void;
}

const LEGACY_DEFAULT_IMAGE_PATH =
  '/src/assets/images/boutique_emblem_default_1796393870177.jpg';
const ENHANCED_LOGO_PATH =
  '/src/assets/images/dar_aljawhar_logo_hd_1796483004803.jpg';
const ENHANCED_EMBLEM_PATH =
  '/src/assets/images/dar_aljawhar_emblem_hd_1796483004149.jpg';

export function ScreensaverOverlay({
  isActive,
  branding,
  onWake,
}: ScreensaverOverlayProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [branding.logoUrl]);

  const isLegacyVectorOnly = branding.logoUrl === 'default-emblem';
  const isDefaultLogo =
    !branding.logoUrl ||
    branding.logoUrl === ENHANCED_LOGO_PATH ||
    branding.logoUrl === LEGACY_DEFAULT_IMAGE_PATH;
  const isDefaultStoreName = branding.name.trim() === 'دار الجوهر للعطور';

  // If using default logo AND default store name, showcase the wide 16:9 HD calligraphy+lotus logo directly
  const showFullDefaultLogo = isDefaultLogo && isDefaultStoreName && !imgError;

  const customOrEmblemSrc = isDefaultLogo ? ENHANCED_EMBLEM_PATH : branding.logoUrl;
  const showSquareImage = !showFullDefaultLogo && !isLegacyVectorOnly && !imgError;

  return (
    <div
      role="button"
      tabIndex={isActive ? 0 : -1}
      aria-hidden={!isActive}
      aria-label={`${branding.name} - المس الشاشة لاكتشاف عطرك`}
      onClick={() => {
        if (isActive) onWake();
      }}
      onKeyDown={(e) => {
        if (isActive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onWake();
        }
      }}
      className={`fixed inset-0 z-40 flex cursor-pointer touch-manipulation select-none flex-col items-center justify-center overflow-hidden bg-[#050403] px-6 text-center transition-opacity ${
        isActive
          ? 'pointer-events-auto opacity-100 duration-700 ease-out'
          : 'pointer-events-none opacity-0 duration-200 ease-in'
      }`}
    >
      {/* Pure luxury obsidian backdrop with subtle ambient gold dust */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 44%, rgba(92, 62, 24, 0.24) 0%, rgba(8, 6, 5, 0.94) 58%, #040302 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="ambient-dust pointer-events-none absolute inset-0 opacity-20"
      />

      {/* Centered Store Logo with Serene Golden Glow */}
      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center justify-center">
        {showFullDefaultLogo ? (
          <div className="relative flex w-full items-center justify-center">
            {/* Serene golden ambient aura behind wide HD logo */}
            <div
              aria-hidden="true"
              className="animate-screensaver-glow pointer-events-none absolute h-[135%] w-[95%] rounded-full blur-3xl"
              style={{
                backgroundImage:
                  'radial-gradient(circle, rgba(255, 209, 102, 0.28) 0%, rgba(212, 175, 55, 0.12) 48%, transparent 74%)',
              }}
            />

            <div className="relative w-[min(92vw,760px)] overflow-hidden rounded-[2rem] border border-[#FFD166]/30 bg-[#050403] shadow-[0_0_80px_rgba(255,209,102,0.22)]">
              <img
                src={ENHANCED_LOGO_PATH}
                alt={branding.name}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="relative z-10 aspect-video w-full object-contain"
              />
              {/* Soft inner vignette blending the logo into the dark obsidian screensaver */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20"
                style={{
                  boxShadow: 'inset 0 0 42px 14px #050403',
                }}
              />
            </div>
          </div>
        ) : (
          <>
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="animate-screensaver-glow pointer-events-none absolute h-[138%] w-[138%] rounded-full blur-3xl"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(255, 209, 102, 0.36) 0%, rgba(212, 175, 55, 0.16) 45%, transparent 72%)',
                }}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[112%] w-[112%] rounded-full border border-[#FFD166]/20 shadow-[0_0_60px_rgba(212,175,55,0.22)]"
              />

              <div className="relative flex h-[min(46vh,66vw)] w-[min(46vh,66vw)] items-center justify-center overflow-hidden rounded-[2.5rem] border-2 border-[#FFD166]/65 bg-[#050403] p-4 shadow-[0_0_70px_rgba(255,209,102,0.3)] sm:h-[min(48vh,44vw)] sm:w-[min(48vh,44vw)] sm:p-6">
                {showSquareImage ? (
                  <img
                    src={customOrEmblemSrc}
                    alt={branding.name}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="relative z-10 h-full w-full rounded-[1.75rem] object-contain"
                  />
                ) : (
                  <svg
                    viewBox="0 0 120 120"
                    className="relative z-10 h-[82%] w-[82%] drop-shadow-[0_4px_24px_rgba(255,209,102,0.55)]"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="screensaverGoldBright"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="30%" stopColor="#FFF0B8" />
                        <stop offset="70%" stopColor="#FFD166" />
                        <stop offset="100%" stopColor="#C98A18" />
                      </linearGradient>
                    </defs>
                    <polygon
                      points="60,8 73,32 99,21 88,47 112,60 88,73 99,99 73,88 60,112 47,88 21,99 32,73 8,60 32,47 21,21 47,32"
                      fill="none"
                      stroke="url(#screensaverGoldBright)"
                      strokeWidth="3.4"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M60 31 C60 31 79 54 79 68 C79 79 70.5 88 60 88 C49.5 88 41 79 41 68 C41 54 60 31 60 31 Z"
                      fill="url(#screensaverGoldBright)"
                    />
                  </svg>
                )}
              </div>
            </div>

            <h1 className="mt-7 font-display text-3xl font-bold tracking-wide gold-shimmer-text sm:mt-8 sm:text-5xl">
              {branding.name}
            </h1>
          </>
        )}

        {branding.subtitle && (
          <p className="mt-4 text-sm tracking-wide text-[#C7BDB0] sm:text-base">
            {branding.subtitle}
          </p>
        )}

        {/* Touch Invitation Prompt */}
        <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-[#FFD166]/45 bg-[#1B1308]/80 px-7 py-3.5 shadow-[0_0_32px_rgba(255,209,102,0.22)]">
          <Sparkles className="h-5 w-5 text-[#FFD166]" />
          <span className="font-display text-xl font-bold text-[#FFF3D1] sm:text-2xl">
            المس الشاشة لاكتشاف عطرك
          </span>
        </div>
      </div>
    </div>
  );
}
