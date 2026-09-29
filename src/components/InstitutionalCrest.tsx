import React from 'react';

export const InstitutionalCrest: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="EMRS Shahpur Official Crest"
    >
      {/* Outer Ceremonial Seal Ring */}
      <circle cx="60" cy="60" r="56" fill="#143628" stroke="#D99B26" strokeWidth="3" />
      <circle cx="60" cy="60" r="49" stroke="#C85A32" strokeWidth="1.5" strokeDasharray="4 3" />

      {/* Satpura Mountain Silhouettes */}
      <path
        d="M20 76 L42 52 L58 68 L76 46 L100 76 Z"
        fill="#1E4D39"
        stroke="#D99B26"
        strokeWidth="1.2"
      />

      {/* Rising Sun of Knowledge */}
      <circle cx="60" cy="44" r="11" fill="#D99B26" />
      <path
        d="M60 27V30M45 34L47.5 36.5M75 34L72.5 36.5M39 44H43M77 44H81"
        stroke="#FAF7F2"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Eklavya Bow & Arrow Motif */}
      <path
        d="M36 68 C42 36, 78 36, 84 68"
        stroke="#FAF7F2"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <line x1="35" y1="68" x2="85" y2="68" stroke="#D99B26" strokeWidth="1.5" />
      <line x1="60" y1="74" x2="60" y2="29" stroke="#FAF7F2" strokeWidth="2.2" />
      <polygon points="60,24 55,32 65,32" fill="#C85A32" />

      {/* Open Book at Base */}
      <path
        d="M38 78 Q49 74 60 79 Q71 74 82 78 L82 90 Q71 86 60 91 Q49 86 38 90 Z"
        fill="#FAF7F2"
        stroke="#143628"
        strokeWidth="1.5"
      />
      <line x1="60" y1="79" x2="60" y2="91" stroke="#C85A32" strokeWidth="1.5" />

      {/* Bottom Ribbon Motto */}
      <path
        d="M24 96 Q60 106 96 96"
        stroke="#D99B26"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const GondGeometricDivider: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`w-full overflow-hidden py-2 flex items-center justify-center ${className}`} aria-hidden="true">
      <svg className="w-full max-w-5xl h-5" viewBox="0 0 800 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="0" y1="10" x2="320" y2="10" stroke="#DCD3C2" strokeWidth="1.5" />
        <g transform="translate(335, 2)">
          <polygon points="10,8 18,0 26,8 18,16" fill="#C85A32" />
          <polygon points="34,8 42,0 50,8 42,16" fill="#143628" />
          <polygon points="58,8 66,0 74,8 66,16" fill="#D99B26" />
          <polygon points="82,8 90,0 98,8 90,16" fill="#143628" />
          <polygon points="106,8 114,0 122,8 114,16" fill="#C85A32" />
        </g>
        <line x1="480" y1="10" x2="800" y2="10" stroke="#DCD3C2" strokeWidth="1.5" />
      </svg>
    </div>
  );
};
