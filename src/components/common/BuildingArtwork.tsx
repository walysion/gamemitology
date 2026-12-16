import React, { useState } from 'react';
import type { BuildingType } from '../../types/game';

interface BuildingArtworkProps {
  type: BuildingType;
  level: number;
  className?: string;
}

export const BuildingArtwork: React.FC<BuildingArtworkProps> = ({
  type,
  level,
  className = 'h-28 w-full',
}) => {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src={`/assets/buildings/${type}.png`}
        alt={type}
        onError={() => setImgError(true)}
        className={`${className} object-cover`}
      />
    );
  }

  switch (type) {
    case 'lumber_camp':
      return (
        <svg viewBox="0 0 320 120" className={className} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="skyWood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#064e3b" />
              <stop offset="100%" stopColor="#022c22" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill="url(#skyWood)" />
          <circle cx="255" cy="28" r="14" fill="#6ee7b7" fillOpacity="0.22" />
          <path d="M0 92 Q80 74 170 90 T320 84 L320 120 L0 120 Z" fill="#065f46" />
          <path d="M35 96 L52 44 L69 96 Z" fill="#10b981" fillOpacity="0.85" />
          <path d="M72 98 L94 34 L116 98 Z" fill="#059669" />
          <path d="M122 96 L140 50 L158 96 Z" fill="#34d399" fillOpacity="0.8" />
          <path d="M210 96 L232 38 L254 96 Z" fill="#047857" />
          <rect x="165" y="74" width="34" height="22" rx="3" fill="#78350f" />
          <path d="M160 76 L182 60 L204 76 Z" fill="#d97706" />
        </svg>
      );

    case 'quarry':
      return (
        <svg viewBox="0 0 320 120" className={className} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="skyStone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#451a03" />
              <stop offset="100%" stopColor="#1c1917" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill="url(#skyStone)" />
          <circle cx="65" cy="30" r="16" fill="#fbbf24" fillOpacity="0.25" />
          <path d="M15 105 L85 32 L155 105 Z" fill="#57534e" />
          <path d="M110 105 L195 24 L285 105 Z" fill="#78716c" />
          <path d="M195 24 L225 62 L185 68 Z" fill="#d6d3d1" fillOpacity="0.35" />
          <rect x="125" y="80" width="24" height="14" rx="2" fill="#f59e0b" fillOpacity="0.7" />
          <rect x="154" y="82" width="22" height="12" rx="2" fill="#fbbf24" fillOpacity="0.55" />
        </svg>
      );

    case 'foundry':
      return (
        <svg viewBox="0 0 320 120" className={className} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="skyMetal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0c4a6e" />
              <stop offset="100%" stopColor="#090d16" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill="url(#skyMetal)" />
          <path d="M0 95 L75 42 L145 95 Z" fill="#1e293b" />
          <path d="M175 95 L245 36 L320 95 Z" fill="#0f172a" />
          <circle cx="160" cy="78" r="26" fill="#38bdf8" fillOpacity="0.2" />
          <path d="M132 95 L146 62 H174 L188 95 Z" fill="#334155" />
          <circle cx="160" cy="82" r="9" fill="#38bdf8" />
          <circle cx="160" cy="82" r="4" fill="#e0f2fe" />
        </svg>
      );

    case 'farm':
      return (
        <svg viewBox="0 0 320 120" className={className} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="skyFood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#713f12" />
              <stop offset="100%" stopColor="#1c1917" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill="url(#skyFood)" />
          <circle cx="250" cy="30" r="18" fill="#facc15" fillOpacity="0.35" />
          <path d="M0 72 Q160 54 320 72 L320 120 L0 120 Z" fill="#a16207" />
          <path d="M0 88 Q160 72 320 88 L320 120 L0 120 Z" fill="#ca8a04" />
          <path d="M0 104 Q160 92 320 104 L320 120 L0 120 Z" fill="#eab308" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 320 120" className={className} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="skyCenter" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>
          <rect width="320" height="120" fill="url(#skyCenter)" />
          <circle cx="160" cy="48" r="34" fill="#818cf8" fillOpacity={level > 0 ? '0.22' : '0.08'} />
          <path d="M90 98 L160 32 L230 98 Z" fill="#312e81" fillOpacity="0.7" />
          <rect x="115" y="68" width="90" height="32" rx="4" fill="#1e293b" stroke="#6366f1" strokeOpacity="0.4" />
        </svg>
      );
  }
};
