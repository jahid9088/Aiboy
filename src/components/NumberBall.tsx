import { useState } from 'react';
import { getDigitMeta, getNumberBallUrl } from '../utils/prediction';

interface NumberBallProps {
  digit: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<NumberBallProps['size']>, string> = {
  xs: 'h-7 w-7 text-xs',
  sm: 'h-8 w-8 text-sm',
  md: 'h-14 w-14 text-2xl',
  lg: 'h-24 w-24 text-4xl',
};

export function NumberBall({ digit, size = 'lg', className = '' }: NumberBallProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeDigit = Math.abs(Math.floor(digit)) % 10;
  const meta = getDigitMeta(safeDigit);
  const url = getNumberBallUrl(safeDigit);

  const ringColor =
    meta.color === 'RED'
      ? 'from-[#ff7078] via-[#eb1c2c] to-[#870611] shadow-[0_0_24px_rgba(255,34,54,0.45)]'
      : 'from-[#6df5b2] via-[#13b96d] to-[#08633a] shadow-[0_0_24px_rgba(19,185,109,0.4)]';

  const glowStyle =
    meta.color === 'RED'
      ? 'drop-shadow(0 0 18px rgba(255, 34, 54, 0.5))'
      : 'drop-shadow(0 0 18px rgba(34, 211, 130, 0.45))';

  if (imgFailed) {
    return (
      <div
        className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${ringColor} p-[12%] font-extrabold select-none ${SIZE_CLASSES[size]} ${className}`}
        role="img"
        aria-label={`Number ${safeDigit}`}
      >
        {meta.hasViolet && (
          <span
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#9333ea]/75 via-transparent to-transparent"
            aria-hidden="true"
          />
        )}
        <span className="relative z-10 flex h-full w-full items-center justify-center rounded-full bg-gradient-to-b from-white to-[#f1e5e5] font-mono-tabular font-black text-[#1a0507] shadow-inner">
          {safeDigit}
        </span>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={`Number ${safeDigit}`}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      style={{ filter: size === 'lg' ? glowStyle : undefined }}
      className={`shrink-0 rounded-full object-contain select-none ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}
