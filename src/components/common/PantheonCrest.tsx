import React, { useState } from 'react';
import { CIVILIZATIONS } from '../../config/civilizations';
import type { CivilizationId } from '../../types/game';

interface PantheonCrestProps {
  civilization: CivilizationId;
  className?: string;
}

export const PantheonCrest: React.FC<PantheonCrestProps> = ({
  civilization,
  className = 'h-12 w-12',
}) => {
  const [imgError, setImgError] = useState(false);
  const civ = CIVILIZATIONS[civilization];
  const color = civ?.accentColor ?? '#38bdf8';

  if (!imgError) {
    return (
      <img
        src={`/assets/civs/${civilization}.png`}
        alt={civ?.name ?? civilization}
        onError={() => setImgError(true)}
        className={`${className} rounded-xl object-cover shadow-md`}
      />
    );
  }

  const monogram = (civ?.name ?? civilization).slice(0, 2).toUpperCase();

  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="16"
        fill="#0b1120"
        stroke={color}
        strokeWidth="2.2"
      />
      <circle cx="32" cy="32" r="21" stroke={color} strokeWidth="1.2" strokeOpacity="0.45" />
      <text
        x="32"
        y="37"
        textAnchor="middle"
        fill={color}
        fontSize="16"
        fontWeight="800"
        fontFamily="Cinzel, Georgia, serif"
      >
        {monogram}
      </text>
    </svg>
  );
};
