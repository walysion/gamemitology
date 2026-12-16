import React, { useState } from 'react';
import type { CivilizationId } from '../../types/game';

interface PantheonCrestProps {
  civilization: CivilizationId;
  className?: string;
}

export const PantheonCrest: React.FC<PantheonCrestProps> = ({
  civilization,
  className = 'h-12 w-12',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (!imgFailed) {
    return (
      <img
        src={`/assets/civs/${civilization}.png`}
        alt={civilization}
        onError={() => setImgFailed(true)}
        className={`${className} rounded-xl object-cover shadow-lg`}
      />
    );
  }

  switch (civilization) {
    case 'greece':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect width="64" height="64" rx="14" fill="#0c192c" />
          <path d="M12 24L32 12L52 24H12Z" stroke="#38bdf8" strokeWidth="2.5" fill="#38bdf8" fillOpacity="0.15" />
          <path d="M18 26V46M27 26V46M37 26V46M46 26V46" stroke="#bae6fd" strokeWidth="3" strokeLinecap="round" />
          <path d="M12 48H52" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="19" r="2.5" fill="#facc15" />
        </svg>
      );
    case 'egypt':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect width="64" height="64" rx="14" fill="#1f1809" />
          <circle cx="32" cy="21" r="8" stroke="#facc15" strokeWidth="2.5" fill="#facc15" fillOpacity="0.2" />
          <path d="M14 48L32 24L50 48H14Z" stroke="#fde047" strokeWidth="2.5" fill="#facc15" fillOpacity="0.15" />
          <path d="M24 48L32 34L40 48" stroke="#f59e0b" strokeWidth="2" />
        </svg>
      );
    case 'wallmapu':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect width="64" height="64" rx="14" fill="#071f17" />
          <circle cx="32" cy="32" r="18" stroke="#34d399" strokeWidth="2.5" fill="#10b981" fillOpacity="0.12" />
          <path d="M32 14V50M14 32H50" stroke="#6ee7b7" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="24" cy="24" r="2.5" fill="#facc15" />
          <circle cx="40" cy="24" r="2.5" fill="#facc15" />
          <circle cx="24" cy="40" r="2.5" fill="#facc15" />
          <circle cx="40" cy="40" r="2.5" fill="#facc15" />
        </svg>
      );
    case 'rapanui':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect width="64" height="64" rx="14" fill="#190e29" />
          <path
            d="M24 14H40L43 48H21L24 14Z"
            stroke="#c084fc"
            strokeWidth="2.5"
            fill="#a855f7"
            fillOpacity="0.18"
          />
          <path d="M26 24H38M32 24V35M27 41H37" stroke="#e9d5ff" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="32" cy="10" r="2.5" fill="#38bdf8" />
        </svg>
      );
  }
};
