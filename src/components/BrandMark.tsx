import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ compact = false, className = '' }) => {
  if (compact) {
    return (
      <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
        <svg
          width="32"
          height="32"
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <circle cx="20" cy="20" r="18" stroke="#EAB308" strokeWidth="2.5" />
          <circle cx="20" cy="20" r="13.5" stroke="#EAB308" strokeWidth="1" strokeOpacity="0.45" />
          <path d="M20 4 A16 16 0 1 1 6.5 28.5" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
          <text
            x="20"
            y="24.5"
            textAnchor="middle"
            fill="#F8FAFC"
            fontFamily="Outfit, sans-serif"
            fontWeight="800"
            fontSize="12.5"
          >
            %
          </text>
        </svg>
        <span className="font-display font-bold tracking-tight text-lg text-slate-50">
          100% Logique
        </span>
      </span>
    );
  }

  return (
    <div className={`flex flex-col items-center text-center select-none ${className}`}>
      <svg
        width="88"
        height="88"
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
        className="mb-3 drop-shadow-[0_6px_24px_rgba(234,179,8,0.22)]"
      >
        <circle cx="50" cy="50" r="45" fill="#0B162C" fillOpacity="0.88" stroke="#EAB308" strokeWidth="3.2" />
        <circle cx="50" cy="50" r="37" stroke="#EAB308" strokeWidth="1.2" strokeOpacity="0.42" strokeDasharray="3 5" />
        <path
          d="M50 11 A39 39 0 1 1 17.5 71.5"
          stroke="#F8FAFC"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <text
          x="50"
          y="58"
          textAnchor="middle"
          fill="#EAB308"
          fontFamily="Outfit, sans-serif"
          fontWeight="800"
          fontSize="26"
          letterSpacing="-0.5"
        >
          100%
        </text>
      </svg>
      <h1
        className="font-display font-extrabold tracking-tight text-slate-50 leading-none"
        style={{ fontSize: 'clamp(2.35rem, 5vw, 3.6rem)', textWrap: 'balance' }}
      >
        100% Logique
      </h1>
    </div>
  );
};
