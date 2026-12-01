import React from 'react';
import { MeshSymbolType } from '../data/curriculumData';

export const SambungMenyambungTitleLockup: React.FC<{ className?: string }> = ({
  className = 'w-full max-w-[360px] h-auto',
}) => (
  <svg
    viewBox="0 0 520 128"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Sambung Menyambung"
  >
    <defs>
      <linearGradient id="smGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="45%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
      <linearGradient id="smEmeraldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#10B981" />
        <stop offset="50%" stopColor="#34D399" />
        <stop offset="100%" stopColor="#059669" />
      </linearGradient>
      <linearGradient id="smCyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
    </defs>

    {/* Interwoven Luminous Harmony Conduits Behind Lockup */}
    <path
      d="M24 64 C 95 22, 165 106, 260 64 C 355 22, 425 106, 496 64"
      stroke="url(#smEmeraldGrad)"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeDasharray="8 6"
      opacity="0.45"
    />
    <path
      d="M24 76 C 110 112, 180 26, 260 72 C 340 112, 410 26, 496 76"
      stroke="url(#smGoldGrad)"
      strokeWidth="2.5"
      strokeLinecap="round"
      opacity="0.4"
    />

    {/* Left & Right Nusantara Candi Bentar Gate Pillars */}
    <path
      d="M16 96 L16 36 L26 24 L26 96 Z M8 96 L32 96 L32 102 L8 102 Z"
      fill="url(#smGoldGrad)"
      opacity="0.85"
    />
    <path
      d="M504 96 L504 36 L494 24 L494 96 Z M488 96 L512 96 L512 102 L488 102 Z"
      fill="url(#smGoldGrad)"
      opacity="0.85"
    />

    {/* Top Center Arek Lancor Golden Flame & Star Crest */}
    <path
      d="M260 4 L265 16 L278 16 L267 23 L271 35 L260 27 L249 35 L253 23 L242 16 L255 16 Z"
      fill="url(#smGoldGrad)"
    />
    <circle cx="204" cy="20" r="3" fill="#34D399" />
    <circle cx="316" cy="20" r="3" fill="#38BDF8" />
    <path d="M140 20 H196 M324 20 H380" stroke="url(#smGoldGrad)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />

    {/* Main Display Typography: SAMBUNG */}
    <text
      x="260"
      y="68"
      textAnchor="middle"
      fill="url(#smGoldGrad)"
      fontFamily="'Bricolage Grotesque', sans-serif"
      fontWeight="800"
      fontSize="40"
      letterSpacing="3"
    >
      SAMBUNG
    </text>

    {/* Sub Display Typography: MENYAMBUNG */}
    <text
      x="260"
      y="102"
      textAnchor="middle"
      fill="#F8FAFC"
      fontFamily="'Bricolage Grotesque', sans-serif"
      fontWeight="800"
      fontSize="27"
      letterSpacing="5.5"
    >
      MENYAMBUNG
    </text>

    {/* Bottom Connecting Conduit Nodes */}
    <path d="M110 118 H410" stroke="url(#smEmeraldGrad)" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="110" cy="118" r="4.5" fill="#F59E0B" stroke="#0B0F17" strokeWidth="1.5" />
    <circle cx="260" cy="118" r="5.5" fill="#10B981" stroke="#0B0F17" strokeWidth="1.5" />
    <circle cx="410" cy="118" r="4.5" fill="#38BDF8" stroke="#0B0F17" strokeWidth="1.5" />
  </svg>
);

/**
 * Bespoke Pancasila Character Hero Illustration for the Lobby
 * Features two Indonesian 4th-grade Pelajar Pancasila characters (Boy with Peci & Batik Sash,
 * Girl with Merah-Putih Hijab/Ribbon & Batik Collar) flanking the Golden Garuda & 5-Sila Shield.
 */
export const PancasilaCharacterHero: React.FC<{ className?: string }> = ({
  className = 'w-full max-w-[300px] h-auto',
}) => (
  <svg
    viewBox="0 0 360 148"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Karakter Pelajar Pancasila"
  >
    <defs>
      <linearGradient id="pcGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="45%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
      <linearGradient id="pcRed" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FB7185" />
        <stop offset="100%" stopColor="#E11D48" />
      </linearGradient>
      <linearGradient id="pcGlow" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0" />
        <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
      </linearGradient>
    </defs>

    {/* Soft Radiant Aura Base */}
    <ellipse cx="180" cy="128" rx="145" ry="14" fill="url(#pcGlow)" />

    {/* Majestic Golden Garuda Wings Backdrop */}
    <g opacity="0.92">
      {/* Left Wing Feathers */}
      <path
        d="M148 56 C 118 32, 86 24, 52 30 C 68 42, 86 48, 108 54 C 80 50, 56 50, 34 56 C 54 66, 78 70, 114 72 C 88 72, 66 74, 48 80 C 70 88, 104 88, 144 84 Z"
        fill="url(#pcGold)"
        opacity="0.38"
      />
      <path
        d="M148 56 C 118 34, 88 26, 56 32 M142 68 C 110 54, 80 52, 44 58 M140 80 C 110 74, 82 74, 54 80"
        stroke="url(#pcGold)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Right Wing Feathers */}
      <path
        d="M212 56 C 242 32, 274 24, 308 30 C 292 42, 274 48, 252 54 C 280 50, 304 50, 326 56 C 306 66, 282 70, 246 72 C 272 72, 294 74, 312 80 C 290 88, 256 88, 216 84 Z"
        fill="url(#pcGold)"
        opacity="0.38"
      />
      <path
        d="M212 56 C 242 34, 272 26, 304 32 M218 68 C 250 54, 280 52, 316 58 M220 80 C 250 74, 278 74, 306 80"
        stroke="url(#pcGold)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>

    {/* ============================================================ */}
    {/* LEFT CHARACTER: ANAK LAKI-LAKI PELAJAR PANCASILA (BERPECI)   */}
    {/* ============================================================ */}
    <g transform="translate(56, 24)">
      {/* Body / Uniform SD Merah Putih + Selempang Batik */}
      <path
        d="M16 74 C 16 58, 52 58, 52 74 L 56 102 L 12 102 Z"
        fill="#F8FAFC"
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />
      {/* Batik Sash & Red Tie */}
      <path d="M22 63 L48 98 L55 94 L29 60 Z" fill="#D97706" opacity="0.9" />
      <circle cx="32" cy="72" r="1.5" fill="#FEF08A" />
      <circle cx="38" cy="80" r="1.5" fill="#FEF08A" />
      <circle cx="44" cy="88" r="1.5" fill="#FEF08A" />
      <path d="M31 61 L37 61 L36 82 L34 86 L32 82 Z" fill="url(#pcRed)" />
      {/* Collar */}
      <path d="M25 58 L34 65 L43 58" stroke="#E11D48" strokeWidth="2" strokeLinecap="round" />

      {/* Waving / Saluting Hand */}
      <path
        d="M50 68 C 60 60, 66 50, 64 42"
        stroke="#FDBA74"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <circle cx="64" cy="41" r="4" fill="#FDBA74" />

      {/* Head & Smiling Face */}
      <circle cx="34" cy="40" r="15.5" fill="#FDBA74" stroke="#F59E0B" strokeWidth="1.2" />
      {/* Eyes & Warm Smile */}
      <circle cx="28.5" cy="39" r="1.8" fill="#0F172A" />
      <circle cx="39.5" cy="39" r="1.8" fill="#0F172A" />
      <circle cx="29" cy="38.3" r="0.6" fill="#FFFFFF" />
      <circle cx="40" cy="38.3" r="0.6" fill="#FFFFFF" />
      <path
        d="M29 45.5 Q34 50 39 45.5"
        stroke="#9A3412"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Cheeks */}
      <circle cx="24.5" cy="43" r="2.2" fill="#FB7185" opacity="0.45" />
      <circle cx="43.5" cy="43" r="2.2" fill="#FB7185" opacity="0.45" />

      {/* Peci Hitam Nusantara with Golden Garuda Pin */}
      <path
        d="M18 31 L20 18 C 26 15, 42 15, 48 18 L50 31 Z"
        fill="#0F172A"
        stroke="#F59E0B"
        strokeWidth="1.5"
      />
      <circle cx="41" cy="24" r="2.3" fill="#FBBF24" />
    </g>

    {/* ============================================================ */}
    {/* RIGHT CHARACTER: ANAK PEREMPUAN PELAJAR PANCASILA            */}
    {/* ============================================================ */}
    <g transform="translate(236, 24)">
      {/* Hijab / Hair Silhouette */}
      <path
        d="M14 40 C 14 20, 54 20, 54 40 C 56 56, 54 68, 48 72 L 20 72 C 14 68, 12 56, 14 40 Z"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.5"
      />
      {/* Body / Uniform SD + Batik Vest */}
      <path
        d="M16 74 C 16 58, 52 58, 52 74 L 56 102 L 12 102 Z"
        fill="#F8FAFC"
        stroke="#CBD5E1"
        strokeWidth="1.5"
      />
      {/* Red & Gold Batik Collar Accent */}
      <path d="M22 61 L34 74 L46 61" fill="url(#pcRed)" />
      <path d="M20 62 L34 77 L48 62" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />

      {/* Folded Salam Pancasila Hands in Front */}
      <path
        d="M29 84 L34 73 L39 84 Z"
        fill="#FDBA74"
        stroke="#EA580C"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Head & Smiling Face */}
      <circle cx="34" cy="41" r="14.5" fill="#FDBA74" stroke="#F59E0B" strokeWidth="1.2" />
      {/* Merah-Putih Crown Band */}
      <path
        d="M19.5 34 Q34 25 48.5 34"
        stroke="#E11D48"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Eyes & Warm Smile */}
      <circle cx="28.5" cy="40" r="1.8" fill="#0F172A" />
      <circle cx="39.5" cy="40" r="1.8" fill="#0F172A" />
      <circle cx="29" cy="39.3" r="0.6" fill="#FFFFFF" />
      <circle cx="40" cy="39.3" r="0.6" fill="#FFFFFF" />
      <path
        d="M29.5 46 Q34 50.5 38.5 46"
        stroke="#9A3412"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="24.5" cy="43.5" r="2.2" fill="#FB7185" opacity="0.45" />
      <circle cx="43.5" cy="43.5" r="2.2" fill="#FB7185" opacity="0.45" />
    </g>

    {/* ============================================================ */}
    {/* CENTERPIECE: PERISAI GARUDA PANCASILA 5 SILA                 */}
    {/* ============================================================ */}
    <g transform="translate(180, 64)">
      {/* Top Crown Star Ray */}
      <circle cx="0" cy="-48" r="5" fill="url(#pcGold)" />
      <path d="M0 -57 L0 -39 M-9 -48 L9 -48" stroke="#FEF08A" strokeWidth="1.8" strokeLinecap="round" />

      {/* Outer Golden Shield Frame */}
      <path
        d="M-36 -36 H36 V2 C36 25, 18 40, 0 48 C-18 40, -36 25, -36 2 Z"
        fill="#0F172A"
        stroke="url(#pcGold)"
        strokeWidth="4"
        strokeLinejoin="round"
      />

      {/* Top-Left Quadrant (Red - Kepala Banteng / Sila 4) */}
      <path d="M-33 -33 H0 V0 H-33 Z" fill="#DC2626" />
      {/* Top-Right Quadrant (White - Pohon Beringin / Sila 3) */}
      <path d="M0 -33 H33 V0 H0 Z" fill="#F8FAFC" />
      {/* Bottom-Left Quadrant (White - Padi & Kapas / Sila 5) */}
      <path d="M-33 0 H0 V44 C-16 37, -33 23, -33 2 Z" fill="#F8FAFC" />
      {/* Bottom-Right Quadrant (Red - Rantai Emas / Sila 2) */}
      <path d="M0 0 H33 V2 C33 23, 16 37, 0 44 Z" fill="#DC2626" />

      {/* Quadrant Equator Line (Garis Khatulistiwa) */}
      <path d="M-34 0 H34 M0 -34 V44" stroke="#0F172A" strokeWidth="1.8" />

      {/* Sila 4 Symbol (Top-Left: Bull Head & Horns) */}
      <path
        d="M-25 -22 C-25 -17, -21 -15, -17 -15 C-13 -15, -9 -17, -9 -22"
        stroke="#FDE68A"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <polygon points="-21,-17 -13,-17 -15,-9 -19,-9" fill="#0F172A" />

      {/* Sila 3 Symbol (Top-Right: Banyan Tree) */}
      <rect x="15" y="-15" width="3.5" height="7" fill="#78350F" />
      <circle cx="16.8" cy="-20" r="6.5" fill="#15803D" />

      {/* Sila 5 Symbol (Bottom-Left: Golden Rice & Cotton) */}
      <path d="M-21 26 C-22 17, -18 10, -11 7" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="-13" cy="20" r="3" fill="#10B981" />
      <circle cx="-16" cy="25" r="2.5" fill="#10B981" />

      {/* Sila 2 Symbol (Bottom-Right: Golden Chain) */}
      <ellipse cx="16" cy="19" rx="7" ry="9" stroke="#FBBF24" strokeWidth="2.3" strokeDasharray="3 2" />

      {/* Center Black Escutcheon Shield + Sila 1 Golden Star */}
      <path
        d="M-13 -13 H13 V2 C13 10, 6 16, 0 19 C-6 16, -13 10, -13 2 Z"
        fill="#090D16"
        stroke="url(#pcGold)"
        strokeWidth="2"
      />
      <path
        d="M0 -8.5 L2.6 -2.6 L9 -1.8 L4.2 2.4 L5.5 8.6 L0 5.3 L-5.5 8.6 L-4.2 2.4 L-9 -1.8 L-2.6 -2.6 Z"
        fill="url(#pcGold)"
      />
    </g>

    {/* Bottom Scroll Ribbon: PELAJAR PANCASILA */}
    <g transform="translate(180, 130)">
      <rect
        x="-88"
        y="-11"
        width="176"
        height="20"
        rx="10"
        fill="#0F172A"
        stroke="url(#pcGold)"
        strokeWidth="1.8"
      />
      <text
        x="0"
        y="3"
        textAnchor="middle"
        fill="#FDE68A"
        fontFamily="'Bricolage Grotesque', sans-serif"
        fontWeight="800"
        fontSize="10.5"
        letterSpacing="2"
      >
        KARAKTER PELAJAR PANCASILA
      </text>
    </g>
  </svg>
);

export const IconAudioWave: React.FC<{ muted: boolean; className?: string }> = ({
  muted,
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M11 4.5L6.2 8.5H3C2.45 8.5 2 8.95 2 9.5V14.5C2 15.05 2.45 15.5 3 15.5H6.2L11 19.5V4.5Z"
      fill={muted ? 'rgba(244,63,94,0.2)' : 'rgba(16,185,129,0.2)'}
      stroke={muted ? '#F43F5E' : '#10B981'}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {muted ? (
      <path
        d="M21 9L15 15M15 9L21 15"
        stroke="#F43F5E"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    ) : (
      <>
        <path
          d="M15.5 8.5C17.2 10.2 17.2 13.8 15.5 15.5"
          stroke="#10B981"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M18.8 5.8C22 9 22 15 18.8 18.2"
          stroke="#F59E0B"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </>
    )}
  </svg>
);

export const IconFullscreenFrame: React.FC<{ isFullscreen: boolean; className?: string }> = ({
  isFullscreen,
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    {isFullscreen ? (
      <>
        <path
          d="M9 4V9H4M15 4V9H20M9 20V15H4M15 20V15H20"
          stroke="#38BDF8"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="10" y="10" width="4" height="4" rx="1" fill="#F59E0B" />
      </>
    ) : (
      <>
        <path
          d="M4 9V4H9M20 9V4H15M4 15V20H9M20 15V20H15"
          stroke="#38BDF8"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M12 8L16 12L12 16L8 12L12 8Z" fill="rgba(56,189,248,0.25)" stroke="#F59E0B" strokeWidth="1.6" />
      </>
    )}
  </svg>
);

export const IconTrophyChalice: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M7 3H17V9C17 11.76 14.76 14 12 14C9.24 14 7 11.76 7 9V3Z"
      fill="rgba(245,158,11,0.25)"
      stroke="#F59E0B"
      strokeWidth="2"
    />
    <path
      d="M7 5H4V7.5C4 9.43 5.57 11 7.5 11M17 5H20V7.5C20 9.43 18.43 11 16.5 11"
      stroke="#FBBF24"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path d="M12 14V18M8 21H16M9.5 18H14.5V21H9.5V18Z" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
    <path d="M12 5.8L12.8 7.5L14.6 7.7L13.3 8.9L13.6 10.7L12 9.8L10.4 10.7L10.7 8.9L9.4 7.7L11.2 7.5L12 5.8Z" fill="#FDE68A" />
  </svg>
);

export const IconDeveloperCrest: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <polygon
      points="12,2 21,7 21,17 12,22 3,17 3,7"
      fill="rgba(56,189,248,0.18)"
      stroke="#38BDF8"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="8.2" r="1.5" fill="#F59E0B" />
    <path d="M12 11.5V17" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M9.5 17H14.5" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const IconTeacherVault: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <rect
      x="5"
      y="10.5"
      width="14"
      height="10.5"
      rx="2.5"
      fill="rgba(245,158,11,0.18)"
      stroke="#F59E0B"
      strokeWidth="2"
    />
    <path
      d="M8.2 10.5V7.2C8.2 5.1 9.9 3.4 12 3.4C14.1 3.4 15.8 5.1 15.8 7.2V10.5"
      stroke="#FDE68A"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="12" cy="15" r="1.5" fill="#10B981" />
    <path d="M12 16.5V18.5" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const IconGatePortal: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M4 21V6L9 3V21H4ZM20 21V6L15 3V21H20Z"
      fill="rgba(245,158,11,0.25)"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M2 21H22" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="12" cy="11" r="2.2" fill="currentColor" />
  </svg>
);

export const IconHomeLobby: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M3 10.5L12 3L21 10.5V20C21 20.55 20.55 21 20 21H4C3.45 21 3 20.55 3 20V10.5Z"
      fill="rgba(245,158,11,0.22)"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M9.5 21V14H14.5V21"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="9" r="1.6" fill="currentColor" />
  </svg>
);

export const IconUndoPipe: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M9 14L4 9L9 4"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4 9H14.5C17.54 9 20 11.46 20 14.5C20 17.54 17.54 20 14.5 20H10"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
  </svg>
);

export const IconResetBoard: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M3 12C3 7.03 7.03 3 12 3C15.3 3 18.19 4.78 19.75 7.43M21 12C21 16.97 16.97 21 12 21C8.7 21 5.81 19.22 4.25 16.57"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path d="M20 3V8H15M4 21V16H9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconSmartHint: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <path
      d="M12 2L14.4 8.2L21 9.2L16.2 13.8L17.4 20.4L12 17.2L6.6 20.4L7.8 13.8L3 9.2L9.6 8.2L12 2Z"
      fill="rgba(253,230,138,0.28)"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

export const IconAwardSeal: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <circle cx="12" cy="9.5" r="6.5" fill="rgba(245,158,11,0.25)" stroke="currentColor" strokeWidth="2" />
    <path d="M8.5 15L7 22L12 19.2L17 22L15.5 15" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="12" cy="9.5" r="2.5" fill="currentColor" />
  </svg>
);

export const IconVideoReel: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="2.5" y="5.5" width="13.5" height="13" rx="2.5" fill="rgba(244,63,94,0.2)" stroke="currentColor" strokeWidth="2" />
    <path d="M16 10L21.5 7V17L16 14V10Z" fill="rgba(245,158,11,0.3)" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="7.5" cy="10.5" r="1.5" fill="currentColor" />
  </svg>
);

export const IconCheckCrest: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M20 6.5L9.5 17L4.5 12" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconLockCrest: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2" />
    <path d="M8 11V7.5C8 5.29 9.79 3.5 12 3.5C14.21 3.5 16 5.29 16 7.5V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/**
 * Bespoke Non-Generic Symbolic Concept SVG Crests for all 23 PPKn Node Types
 */
export const BespokeSymbolIcon: React.FC<{
  type: MeshSymbolType;
  color?: string;
  className?: string;
}> = ({ type, color = '#F59E0B', className = 'w-6 h-6' }) => {
  switch (type) {
    case 'star':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <path
            d="M12 2.2L14.9 8.4L21.7 9.3L16.7 14L18 20.8L12 17.5L6 20.8L7.3 14L2.3 9.3L9.1 8.4L12 2.2Z"
            fill={color}
            stroke="#FDE68A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="2.2" fill="#FFFBEB" />
        </svg>
      );
    case 'pray':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <path
            d="M11 4L7.5 12L4.5 15.5L8 19.5L11.5 15V4H11ZM13 4L16.5 12L19.5 15.5L16 19.5L12.5 15V4H13Z"
            fill={color}
            stroke="#FDE68A"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="2.5" r="1.3" fill="#FDE68A" />
        </svg>
      );
    case 'chain':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <rect x="3" y="8" width="10" height="8" rx="4" stroke={color} strokeWidth="2.4" />
          <rect x="11" y="8" width="10" height="8" rx="2" stroke="#FDE68A" strokeWidth="2.4" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <path
            d="M12 20.5C12 20.5 3.5 15 3.5 8.8C3.5 5.9 5.8 3.8 8.5 3.8C10.2 3.8 11.4 4.7 12 5.8C12.6 4.7 13.8 3.8 15.5 3.8C18.2 3.8 20.5 5.9 20.5 8.8C20.5 15 12 20.5 12 20.5Z"
            fill={color}
            stroke="#FDE68A"
            strokeWidth="1.6"
          />
        </svg>
      );
    case 'tree':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <path d="M10 21L10.8 13H13.2L14 21H10Z" fill="#B45309" />
          <circle cx="12" cy="8.5" r="5.5" fill={color} stroke="#A7F3D0" strokeWidth="1.4" />
          <circle cx="8" cy="11" r="3.5" fill={color} />
          <circle cx="16" cy="11" r="3.5" fill={color} />
        </svg>
      );
    case 'handshake':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <path
            d="M3 11L7.5 6.5L12 9.5L16.5 6.5L21 11L16.5 16.5H7.5L3 11Z"
            fill={color}
            stroke="#F8FAFC"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M8.5 13L11.5 16M12 12L15 15" stroke="#0B0F17" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'bull':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <path
            d="M3 5C3 9 6 11 8 11L12 19L16 11C18 11 21 9 21 5"
            stroke="#FDE68A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <polygon points="7.5,9 16.5,9 15,19 9,19" fill={color} stroke="#F8FAFC" strokeWidth="1.5" />
          <circle cx="10" cy="12.5" r="1" fill="#FFF" />
          <circle cx="14" cy="12.5" r="1" fill="#FFF" />
        </svg>
      );
    case 'mic':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <rect x="9" y="3" width="6" height="10" rx="3" fill={color} stroke="#FDE68A" strokeWidth="1.6" />
          <path d="M6 10.5C6 13.8 8.7 16.5 12 16.5C15.3 16.5 18 13.8 18 10.5M12 16.5V21M8.5 21H15.5" stroke="#F8FAFC" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'rice':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <path d="M7 20C7 13 10 7 16 4" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="9" cy="11" rx="2.5" ry="1.5" transform="rotate(-30 9 11)" fill="#FDE68A" />
          <ellipse cx="11.5" cy="7.5" rx="2.5" ry="1.5" transform="rotate(-30 11.5 7.5)" fill="#FDE68A" />
          <circle cx="15.5" cy="13.5" r="3" fill="#F8FAFC" stroke={color} strokeWidth="1.5" />
          <circle cx="13" cy="17" r="2.6" fill="#F8FAFC" stroke={color} strokeWidth="1.5" />
        </svg>
      );
    case 'scales':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <path d="M12 3V20M5 7H19M8 20H16" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
          <polygon points="5,7 2.5,14 7.5,14" fill={color} />
          <polygon points="19,7 16.5,14 21.5,14" fill={color} />
        </svg>
      );
    case 'scroll':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <rect x="6" y="4" width="12" height="16" rx="2" fill={color} stroke="#FDE68A" strokeWidth="1.6" />
          <path d="M9 8.5H15M9 12H15M9 15.5H13" stroke="#FFFBEB" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'book':
    case 'rulebook':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <path
            d="M4 5.5C4 4.4 4.9 3.5 6 3.5H19V19.5H6C4.9 19.5 4 18.6 4 17.5V5.5Z"
            fill={color}
            stroke="#F8FAFC"
            strokeWidth="1.6"
          />
          <path d="M8 7.5H15M8 11H15M8 14.5H12" stroke="#FFF" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'flag':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <path d="M5 3V21" stroke="#FDE68A" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="5" y="4" width="14" height="5" fill="#EF4444" />
          <rect x="5" y="9" width="14" height="5" fill="#F8FAFC" />
        </svg>
      );
    case 'batik':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <polygon points="12,2 22,12 12,22 2,12" fill={color} stroke="#FDE68A" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="3.2" fill="#FDE68A" />
          <circle cx="12" cy="6.5" r="1.2" fill="#FFF" />
          <circle cx="12" cy="17.5" r="1.2" fill="#FFF" />
          <circle cx="6.5" cy="12" r="1.2" fill="#FFF" />
          <circle cx="17.5" cy="12" r="1.2" fill="#FFF" />
        </svg>
      );
    case 'gift':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <rect x="4" y="10" width="16" height="10" rx="2" fill={color} stroke="#F8FAFC" strokeWidth="1.5" />
          <rect x="3" y="6.5" width="18" height="3.5" rx="1" fill="#F59E0B" />
          <path d="M12 6.5V20" stroke="#FDE68A" strokeWidth="2.2" />
        </svg>
      );
    case 'coin':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <circle cx="12" cy="12" r="8.5" fill="#F59E0B" stroke="#FDE68A" strokeWidth="2" />
          <polygon points="12,6.5 16.5,12 12,17.5 7.5,12" fill="#FFFBEB" />
        </svg>
      );
    case 'home':
    case 'school':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <polygon points="12,3 21,10.5 3,10.5" fill={color} stroke="#FDE68A" strokeWidth="1.5" />
          <rect x="5.5" y="10.5" width="13" height="9.5" rx="1" fill="#F8FAFC" />
          <rect x="10" y="14" width="4" height="6" fill={color} />
        </svg>
      );
    case 'clock':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <circle cx="12" cy="12" r="8.5" fill={color} stroke="#F8FAFC" strokeWidth="1.8" />
          <path d="M12 7.5V12L15.5 14" stroke="#FFF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'bow':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <circle cx="12" cy="6.5" r="3.2" fill="#FDE68A" />
          <path d="M6.5 19.5C6.5 14.5 9 11.5 12 11.5C15 11.5 17.5 14.5 17.5 19.5" fill={color} stroke="#F8FAFC" strokeWidth="1.6" />
        </svg>
      );
    case 'stop':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <polygon
            points="8.5,3 15.5,3 21,8.5 21,15.5 15.5,21 8.5,21 3,15.5 3,8.5"
            fill="#EF4444"
            stroke="#FCA5A5"
            strokeWidth="1.8"
          />
          <rect x="7" y="10.6" width="10" height="2.8" rx="1" fill="#FFF" />
        </svg>
      );
    case 'broom':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <path d="M15.5 3.5L10.5 12.5" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M7 12L14 15.5L11 21L4.5 17.5L7 12Z" fill={color} stroke="#F8FAFC" strokeWidth="1.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
          <circle cx="12" cy="12" r="8" fill={color} stroke="#FDE68A" strokeWidth="1.8" />
        </svg>
      );
  }
};
