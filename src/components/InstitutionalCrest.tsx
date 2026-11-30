import React, { useState, useEffect } from 'react';
import { loadCustomLogo } from '../utils/photoStorage';

/**
 * Official Crest of Eklavya Model Residential School (EMRS)
 * Under National Education Society for Tribal Students (NESTS), Ministry of Tribal Affairs
 * Supports dynamically updated custom logo images with fallback to vector official crest.
 */
export const InstitutionalCrest: React.FC<{
  className?: string;
  title?: string;
  customLogoUrl?: string | null;
}> = ({
  className = 'w-16 h-16',
  title = 'Eklavya Model Residential School (NESTS - Ministry of Tribal Affairs)',
  customLogoUrl,
}) => {
  const [activeLogo, setActiveLogo] = useState<string | null>(customLogoUrl || null);

  useEffect(() => {
    if (customLogoUrl !== undefined) {
      setActiveLogo(customLogoUrl);
      return;
    }

    loadCustomLogo().then((logo) => {
      if (logo) setActiveLogo(logo);
    });

    const handleLogoUpdate = (e: Event) => {
      const customEvt = e as CustomEvent<string | null>;
      setActiveLogo(customEvt.detail || null);
    };

    window.addEventListener('emrs_logo_updated', handleLogoUpdate);
    return () => window.removeEventListener('emrs_logo_updated', handleLogoUpdate);
  }, [customLogoUrl]);

  if (activeLogo) {
    return (
      <img
        src={activeLogo}
        alt={title}
        className={`${className} object-contain rounded-full shadow-xs bg-white border border-[#143628]/25`}
        onError={() => setActiveLogo(null)}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 500 500"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label={title}
      role="img"
    >
      <defs>
        {/* Top Text Arc (Clockwise, Radius 213, centered on equator) */}
        <path
          id="emrsTopTextArc"
          d="M 68,250 A 213,213 0 1,1 432,250"
          fill="none"
        />

        {/* Bottom Text Arc (Clockwise, Radius 228 so letters hang inside ring upright from left to right) */}
        <path
          id="emrsBottomTextArc"
          d="M 72,250 A 228,228 0 0,0 428,250"
          fill="none"
        />

        {/* Book Emerald Gradient */}
        <linearGradient id="emrsBookGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#96E552" />
          <stop offset="100%" stopColor="#4FA625" />
        </linearGradient>

        {/* Leaf Spring Green Gradient */}
        <linearGradient id="emrsLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8FDE42" />
          <stop offset="100%" stopColor="#589F24" />
        </linearGradient>

        {/* 5-Pointed Star matching official purple */}
        <g id="crestStar">
          <polygon
            points="0,-7.5 2.3,-2 8,-2 3.4,2 5.2,7.5 0,4.2 -5.2,7.5 -3.4,2 -8,-2 -2.3,-2"
            fill="#361254"
          />
        </g>
      </defs>

      {/* 1. Outer Ring (White Background with Black Outer Stroke) */}
      <circle cx="250" cy="250" r="245" fill="#FFFFFF" stroke="#000000" strokeWidth="3.5" />

      {/* 2. Inner Circle (Deep Royal Purple with Black Stroke) */}
      <circle cx="250" cy="250" r="182" fill="#361254" stroke="#000000" strokeWidth="3.5" />

      {/* 3. Top Text: EKLAVYA MODEL RESIDENTIAL SCHOOL */}
      <text
        fill="#000000"
        fontSize="18.5"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        letterSpacing="2.2"
      >
        <textPath href="#emrsTopTextArc" startOffset="50%" textAnchor="middle">
          EKLAVYA MODEL RESIDENTIAL SCHOOL
        </textPath>
      </text>

      {/* 4. Bottom Text: NESTS-MINISTRY OF TRIBAL AFFAIRS */}
      <text
        fill="#000000"
        fontSize="17.5"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        letterSpacing="2.1"
      >
        <textPath href="#emrsBottomTextArc" startOffset="50%" textAnchor="middle">
          NESTS-MINISTRY OF TRIBAL AFFAIRS
        </textPath>
      </text>

      {/* 5. Left Stars (3 Purple Stars, isolated with 45px clear space from text) */}
      <use href="#crestStar" x="48" y="184" />
      <use href="#crestStar" x="37" y="250" />
      <use href="#crestStar" x="48" y="316" />

      {/* 6. Right Stars (3 Purple Stars, isolated with 45px clear space from text) */}
      <use href="#crestStar" x="452" y="184" />
      <use href="#crestStar" x="463" y="250" />
      <use href="#crestStar" x="452" y="316" />

      {/* ================= INNER LOGO GRAPHICS ================= */}

      {/* Base Ribbon Frame for Sanskrit Motto */}
      <g>
        {/* Main Upper Shelf */}
        <line x1="120" y1="324" x2="380" y2="324" stroke="#B0B1B6" strokeWidth="5" strokeLinecap="round" />
        {/* Left Vertical Post */}
        <line x1="130" y1="324" x2="130" y2="352" stroke="#B0B1B6" strokeWidth="3.5" />
        {/* Right Vertical Post */}
        <line x1="370" y1="324" x2="370" y2="352" stroke="#B0B1B6" strokeWidth="3.5" />
        {/* Bottom Connecting Bar */}
        <line x1="130" y1="352" x2="370" y2="352" stroke="#B0B1B6" strokeWidth="3.5" />
      </g>

      {/* Sanskrit Motto: सा विद्या या विमुक्तये */}
      <text
        x="250"
        y="346"
        fill="#EB5B46"
        fontSize="19"
        fontWeight="700"
        fontFamily="'Noto Sans Devanagari', system-ui, sans-serif"
        textAnchor="middle"
        letterSpacing="0.8"
      >
        सा विद्या या विमुक्तये
      </text>

      {/* Tree Trunk Base (Crimson Core) */}
      <path
        d="M 226,230 C 226,265 214,300 186,324 L 314,324 C 286,300 274,265 274,230 Z"
        fill="#9E1B24"
      />

      {/* Silver Tree Trunk Pillars & Roots */}
      <path
        d="M 228,230 C 228,265 212,298 176,324 M 214,230 C 214,270 198,302 156,324"
        stroke="#B0B1B6"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 272,230 C 272,265 288,298 324,324 M 286,230 C 286,270 302,302 344,324"
        stroke="#B0B1B6"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />

      {/* Central Red Schoolhouse Outline */}
      <polygon
        points="250,136 172,175 190,230 250,248 310,230 328,175"
        fill="#9E1B24"
        stroke="#B0B1B6"
        strokeWidth="7"
        strokeLinejoin="round"
      />

      {/* Central Open Book */}
      {/* Book Outer Dark Frame */}
      <rect
        x="208"
        y="158"
        width="84"
        height="56"
        rx="4"
        fill="#661015"
        stroke="#000000"
        strokeWidth="1.5"
      />

      {/* Left Green Page */}
      <path
        d="M 248,165 C 236,162 222,165 214,169 L 214,207 C 222,203 236,201 248,203 Z"
        fill="url(#emrsBookGrad)"
        stroke="#000000"
        strokeWidth="1.5"
      />
      {/* Right Green Page */}
      <path
        d="M 252,165 C 264,162 278,165 286,169 L 286,207 C 278,203 264,201 252,203 Z"
        fill="url(#emrsBookGrad)"
        stroke="#000000"
        strokeWidth="1.5"
      />
      {/* Book Spine */}
      <line x1="250" y1="163" x2="250" y2="207" stroke="#000000" strokeWidth="2.5" />

      {/* TREE BRANCHES & LEAVES */}

      {/* Top Vertical Branch */}
      <path
        d="M 250,136 L 250,102 M 250,102 C 238,92 218,80 192,80 M 250,102 C 262,92 282,80 308,80 M 250,102 L 250,74"
        stroke="#B0B1B6"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Top Leaves */}
      <ellipse cx="182" cy="78" rx="8" ry="13" transform="rotate(-40 182 78)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="198" cy="68" rx="8" ry="13" transform="rotate(20 198 68)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="318" cy="78" rx="8" ry="13" transform="rotate(40 318 78)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="302" cy="68" rx="8" ry="13" transform="rotate(-20 302 68)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="242" cy="66" rx="7.5" ry="12" transform="rotate(-25 242 66)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="258" cy="66" rx="7.5" ry="12" transform="rotate(25 258 66)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />

      {/* Left Branches */}
      <path
        d="M 180,182 C 158,182 140,170 115,172 M 150,178 C 138,194 122,206 102,206 M 134,178 C 126,162 116,152 98,152"
        stroke="#B0B1B6"
        strokeWidth="5.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Left Branch Leaves */}
      <ellipse cx="94" cy="150" rx="8" ry="13" transform="rotate(-50 94 150)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="106" cy="142" rx="8" ry="13" transform="rotate(10 106 142)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="128" cy="148" rx="8" ry="13" transform="rotate(45 128 148)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="108" cy="170" rx="8" ry="13" transform="rotate(-40 108 170)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="122" cy="163" rx="8" ry="13" transform="rotate(20 122 163)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="96" cy="206" rx="8" ry="13" transform="rotate(-60 96 206)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="110" cy="216" rx="8" ry="13" transform="rotate(15 110 216)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="138" cy="214" rx="8" ry="13" transform="rotate(50 138 214)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />

      {/* Right Branches */}
      <path
        d="M 320,182 C 342,182 360,170 385,172 M 350,178 C 362,194 378,206 398,206 M 366,178 C 374,162 384,152 402,152"
        stroke="#B0B1B6"
        strokeWidth="5.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Right Branch Leaves */}
      <ellipse cx="406" cy="150" rx="8" ry="13" transform="rotate(50 406 150)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="394" cy="142" rx="8" ry="13" transform="rotate(-10 394 142)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="372" cy="148" rx="8" ry="13" transform="rotate(-45 372 148)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="392" cy="170" rx="8" ry="13" transform="rotate(40 392 170)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="378" cy="163" rx="8" ry="13" transform="rotate(-20 378 163)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="404" cy="206" rx="8" ry="13" transform="rotate(60 404 206)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="390" cy="216" rx="8" ry="13" transform="rotate(-15 390 216)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
      <ellipse cx="362" cy="214" rx="8" ry="13" transform="rotate(-50 362 214)" fill="url(#emrsLeafGrad)" stroke="#000000" strokeWidth="1.2" />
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
