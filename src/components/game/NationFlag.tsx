import type { ComponentType, SVGProps } from 'react';
import * as IsoFlags from 'country-flag-icons/react/3x2';
import type { EraId } from '../../data/types';
import { CustomFlagSpec, FlagEmblemId } from '../../game/gameTypes';
import { HistoricalFlagId, resolveNationFlagSource } from '../../game/realFlags';

interface NationFlagProps {
  /** Custom user-created or overridden flag (from Partita Custom). Takes precedence over real flag when provided. */
  flag?: CustomFlagSpec;
  /** Nation slug for accurate historical era & colonial flag resolution (e.g. 'italia', 'congo-belga', 'russia'). */
  slug?: string;
  /** ISO-2 or historical code (e.g. 'IT', 'FR', 'SOV', 'AUH'). */
  isoCode?: string;
  /** Campaign or Atlas era ('ww1' | 'ww2' | 'modern') so WW1/WW2 show authentic historical era flags. */
  era?: EraId;
  accentColor?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  title?: string;
}

const SIZE_CLASSES: Record<NonNullable<NationFlagProps['size']>, string> = {
  xs: 'h-4 w-6',
  sm: 'h-5 w-8',
  md: 'h-7 w-11',
  lg: 'h-16 w-24',
};

const ISO_FLAG_COMPONENTS = IsoFlags as unknown as Record<
  string,
  ComponentType<SVGProps<SVGSVGElement>>
>;

/** Reusable crisp miniature Union Jack canton (18 x 12) for British Colonial Red/Blue Ensigns */
function UnionJackCanton() {
  return (
    <g>
      <rect x="0" y="0" width="18" height="12" fill="#012169" />
      <path d="M0,0 L18,12 M18,0 L0,12" stroke="#FFFFFF" strokeWidth="2.4" />
      <path d="M0,0 L18,12 M18,0 L0,12" stroke="#C8102E" strokeWidth="1.1" />
      <path d="M9,0 V12 M0,6 H18" stroke="#FFFFFF" strokeWidth="3.6" />
      <path d="M9,0 V12 M0,6 H18" stroke="#C8102E" strokeWidth="2.1" />
    </g>
  );
}

/** Reusable crisp miniature French Tricolore canton (15 x 10) for French Colonial Ensigns */
function FrenchCanton() {
  return (
    <g>
      <rect x="0" y="0" width="5" height="10" fill="#002395" />
      <rect x="5" y="0" width="5" height="10" fill="#FFFFFF" />
      <rect x="10" y="0" width="5" height="10" fill="#ED2939" />
      <rect x="0" y="0" width="15" height="10" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.4" />
    </g>
  );
}

/** Bespoke crisp historical vector SVGs (3:2 ratio, viewBox 0 0 36 24) for WW1 & WW2 polities */
function HistoricalFlagSvg({
  id,
  label,
  dims,
  className,
}: {
  id: HistoricalFlagId;
  label: string;
  dims: string;
  className: string;
}) {
  return (
    <svg
      viewBox="0 0 36 24"
      role="img"
      data-nation-flag="historical"
      data-flag-id={id}
      aria-label={`Bandiera ${label}`}
      className={`shrink-0 border border-[#C89B3C]/65 shadow-sm ${dims} ${className}`}
    >
      <title>{label}</title>

      {id === 'kingdom_of_italy' && (
        <>
          <rect x="0" y="0" width="12" height="24" fill="#008C45" />
          <rect x="12" y="0" width="12" height="24" fill="#F4F5F0" />
          <rect x="24" y="0" width="12" height="24" fill="#CD212A" />
          {/* Royal Crown of Savoy */}
          <path d="M15.2,6.4 L15.8,4.6 L17.1,5.6 L18,4.1 L18.9,5.6 L20.2,4.6 L20.8,6.4 Z" fill="#D4AF37" />
          {/* Savoy Shield (blue border, crimson shield, white cross) */}
          <path
            d="M14.6,7.2 H21.4 V12.8 C21.4,15.6 18,17.4 18,17.4 C18,17.4 14.6,15.6 14.6,12.8 Z"
            fill="#0047AB"
          />
          <path
            d="M15.4,8 H20.6 V12.5 C20.6,14.8 18,16.3 18,16.3 C18,16.3 15.4,14.8 15.4,12.5 Z"
            fill="#C8102E"
          />
          <rect x="17.3" y="8.2" width="1.4" height="7.8" fill="#FFFFFF" />
          <rect x="15.5" y="11" width="5" height="1.4" fill="#FFFFFF" />
        </>
      )}

      {id === 'german_empire' && (
        <>
          <rect x="0" y="0" width="36" height="8" fill="#111111" />
          <rect x="0" y="8" width="36" height="8" fill="#FFFFFF" />
          <rect x="0" y="16" width="36" height="8" fill="#CE1126" />
        </>
      )}

      {id === 'german_africa' && (
        <>
          <rect x="0" y="0" width="36" height="8" fill="#111111" />
          <rect x="0" y="8" width="36" height="8" fill="#FFFFFF" />
          <rect x="0" y="16" width="36" height="8" fill="#CE1126" />
          <circle cx="18" cy="12" r="5" fill="#FFFFFF" stroke="#111111" strokeWidth="0.7" />
          <path
            d="M18,8.5 L19,10.2 L21.6,9.8 L20.6,11.8 L21.3,13 L19.4,13 L19,15.2 L18,14.2 L17,15.2 L16.6,13 L14.7,13 L15.4,11.8 L14.4,9.8 L17,10.2 Z"
            fill="#111111"
          />
        </>
      )}

      {id === 'germany_1936' && (
        <>
          {/* Historical Reich War/Iron Cross Ensign styling */}
          <rect x="0" y="0" width="36" height="24" fill="#C41E28" />
          <rect x="13" y="0" width="5.2" height="24" fill="#FFFFFF" />
          <rect x="0" y="9.4" width="36" height="5.2" fill="#FFFFFF" />
          <rect x="14.1" y="0" width="3" height="24" fill="#111111" />
          <rect x="0" y="10.5" width="36" height="3" fill="#111111" />
          <circle cx="15.6" cy="12" r="4.8" fill="#FFFFFF" stroke="#111111" strokeWidth="0.9" />
          {/* Geometric Iron Cross (Eisernes Kreuz) */}
          <path
            d="M14.2,8.4 H17 L16.3,11.2 L19.2,10.6 V13.4 L16.3,12.8 L17,15.6 H14.2 L14.9,12.8 L12,13.4 V10.6 L14.9,11.2 Z"
            fill="#111111"
          />
        </>
      )}

      {id === 'austria_hungary' && (
        <>
          <rect x="0" y="0" width="36" height="8" fill="#D81E05" />
          <rect x="0" y="8" width="36" height="8" fill="#FFFFFF" />
          <rect x="0" y="16" width="18" height="8" fill="#D81E05" />
          <rect x="18" y="16" width="18" height="8" fill="#007A3D" />
          {/* Austrian Shield (left) */}
          <path d="M9.5,6.2 L10.3,4.8 L11.5,5.6 L12.7,4.8 L13.5,6.2 Z" fill="#D4AF37" />
          <rect x="9.5" y="6.8" width="4" height="5.6" rx="0.6" fill="#D81E05" stroke="#D4AF37" strokeWidth="0.5" />
          <rect x="9.8" y="8.8" width="3.4" height="1.6" fill="#FFFFFF" />
          {/* Hungarian Shield (right) */}
          <path d="M22.5,6.2 L23.3,4.8 L24.5,5.6 L25.7,4.8 L26.5,6.2 Z" fill="#D4AF37" />
          <rect x="22.5" y="6.8" width="4" height="5.6" rx="0.6" fill="#007A3D" stroke="#D4AF37" strokeWidth="0.5" />
          <rect x="22.8" y="7.1" width="1.7" height="5" fill="#D81E05" />
          <rect x="23.9" y="7.8" width="0.6" height="3.2" fill="#FFFFFF" />
          <rect x="23.2" y="8.8" width="2" height="0.6" fill="#FFFFFF" />
        </>
      )}

      {id === 'russian_empire' && (
        <>
          <rect x="0" y="0" width="36" height="8" fill="#FFFFFF" />
          <rect x="0" y="8" width="36" height="8" fill="#0039A6" />
          <rect x="0" y="16" width="36" height="8" fill="#D52B1E" />
          {/* 1914 Romanov Imperial Gold Canton with Double-Headed Eagle */}
          <rect x="0" y="0" width="15" height="11.5" fill="#F2C94C" stroke="#B8860B" strokeWidth="0.4" />
          <path
            d="M7.5,2.2 L8.7,4 L12,3.4 L10.8,5.8 L11.7,7.6 L9,7.6 L8.6,9.8 L7.5,8.6 L6.4,9.8 L6,7.6 L3.3,7.6 L4.2,5.8 L3,3.4 L6.3,4 Z"
            fill="#111111"
          />
        </>
      )}

      {id === 'soviet_union' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#CC0000" />
          {/* Gold Star */}
          <polygon
            points="7.2,2.1 7.65,3.4 9,3.4 7.9,4.2 8.3,5.5 7.2,4.7 6.1,5.5 6.5,4.2 5.4,3.4 6.75,3.4"
            fill="#FFD700"
          />
          {/* Gold Hammer & Sickle */}
          <g fill="none" stroke="#FFD700" strokeWidth="1.25" strokeLinecap="round">
            <path d="M5.4,10.6 C9.1,10.8 10.6,7.2 7.6,5.6" />
            <line x1="4.7" y1="6.8" x2="9.4" y2="10.8" />
            <line x1="4.1" y1="7.7" x2="6" y2="5.9" strokeWidth="1.8" />
          </g>
        </>
      )}

      {id === 'ottoman_empire' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#C8102E" />
          <circle cx="14.5" cy="12" r="5.6" fill="#FFFFFF" />
          <circle cx="16" cy="12" r="4.4" fill="#C8102E" />
          <polygon
            points="21.4,9.4 22.1,11.3 24.1,11.3 22.5,12.4 23.1,14.3 21.4,13.1 19.8,14.3 20.4,12.4 18.8,11.3 20.8,11.3"
            fill="#FFFFFF"
          />
        </>
      )}

      {id === 'qing_empire' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#F5C518" />
          {/* Red Imperial Sun */}
          <circle cx="8" cy="6.2" r="2.7" fill="#CE1126" />
          {/* Stylized Azure Qing Dragon */}
          <path
            d="M10.5,18.2 C13.5,14.5 14.5,17.2 18,13.8 C21.5,10.4 22.5,13.2 26.8,8.5 C28.5,6.8 30.5,7.2 31.2,9.2 C29.5,11 28.4,13.5 25.5,14.8 C22.5,16 20.8,18.5 16.5,19.4 Z"
            fill="#0047AB"
            stroke="#062B66"
            strokeWidth="0.6"
          />
        </>
      )}

      {id === 'republic_of_china' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#DE2910" />
          <rect x="0" y="0" width="18" height="12" fill="#000095" />
          {/* 12-Rayed White Sun (Blue Sky, White Sun) */}
          <g transform="translate(9,6)" fill="#FFFFFF">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <polygon key={deg} points="0,-4.4 0.7,-2.2 -0.7,-2.2" transform={`rotate(${deg})`} />
            ))}
            <circle cx="0" cy="0" r="2.2" fill="#000095" />
            <circle cx="0" cy="0" r="1.75" fill="#FFFFFF" />
          </g>
        </>
      )}

      {id === 'imperial_japan' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#FFFFFF" />
          <g transform="translate(15.5,12)" fill="#BC002D">
            {Array.from({ length: 16 }).map((_, idx) => (
              <polygon
                key={idx}
                points="0,0 26,-2.2 26,2.2"
                transform={`rotate(${idx * 22.5})`}
              />
            ))}
            <circle cx="0" cy="0" r="5.3" />
          </g>
        </>
      )}

      {id === 'kingdom_of_yugoslavia' && (
        <>
          <rect x="0" y="0" width="36" height="8" fill="#003893" />
          <rect x="0" y="8" width="36" height="8" fill="#FFFFFF" />
          <rect x="0" y="16" width="36" height="8" fill="#DD0000" />
          {/* Royal Yugoslav Shield */}
          <path d="M15.8,6.6 L16.6,5.2 L18,6 L19.4,5.2 L20.2,6.6 Z" fill="#D4AF37" />
          <path d="M15.4,7.4 H20.6 V13 C20.6,15.2 18,16.8 18,16.8 C18,16.8 15.4,15.2 15.4,13 Z" fill="#C8102E" stroke="#D4AF37" strokeWidth="0.6" />
          <path d="M18,8.8 L19.8,10.5 L18.8,14.2 L18,13.2 L17.2,14.2 L16.2,10.5 Z" fill="#FFFFFF" />
        </>
      )}

      {id === 'spanish_republic' && (
        <>
          <rect x="0" y="0" width="36" height="8" fill="#C60B1E" />
          <rect x="0" y="8" width="36" height="8" fill="#FFC400" />
          <rect x="0" y="16" width="36" height="8" fill="#630B57" />
          <rect x="11.5" y="9" width="4.4" height="6" rx="0.8" fill="#C60B1E" stroke="#7A4F01" strokeWidth="0.5" />
          <rect x="12.2" y="9.8" width="3" height="2" fill="#FFC400" />
        </>
      )}

      {id === 'spanish_monarchy' && (
        <>
          <rect x="0" y="0" width="36" height="6" fill="#AA151B" />
          <rect x="0" y="6" width="36" height="12" fill="#F1BF00" />
          <rect x="0" y="18" width="36" height="6" fill="#AA151B" />
          <path d="M11,8.5 H15.4 V13.2 C15.4,14.8 13.2,15.8 13.2,15.8 C13.2,15.8 11,14.8 11,13.2 Z" fill="#AA151B" stroke="#854D0E" strokeWidth="0.5" />
          <path d="M11.4,8 L12.2,6.8 L13.2,7.5 L14.2,6.8 L15,8 Z" fill="#D4AF37" />
        </>
      )}

      {id === 'kingdom_of_greece' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#0D5EAF" />
          <rect x="15.4" y="0" width="5.2" height="24" fill="#FFFFFF" />
          <rect x="0" y="9.4" width="36" height="5.2" fill="#FFFFFF" />
          <path d="M15.4,13.4 L16,10.2 L17.2,11.6 L18,9.6 L18.8,11.6 L20,10.2 L20.6,13.4 Z" fill="#D4AF37" />
        </>
      )}

      {id === 'kingdom_of_montenegro' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#FFFFFF" />
          <rect x="1.8" y="1.8" width="32.4" height="20.4" fill="#C8102E" />
          <path
            d="M18,6.2 L19.6,8.8 L24,8 L22.2,11.4 L23.5,13.4 L20,13.4 L19.4,17.2 L18,15.6 L16.6,17.2 L16,13.4 L12.5,13.4 L13.8,11.4 L12,8 L16.4,8.8 Z"
            fill="#E8B923"
          />
        </>
      )}

      {id === 'kingdom_of_serbia' && (
        <>
          <rect x="0" y="0" width="36" height="8" fill="#C6363C" />
          <rect x="0" y="8" width="36" height="8" fill="#0C4076" />
          <rect x="0" y="16" width="36" height="8" fill="#FFFFFF" />
          <path d="M10.5,7.2 H15.5 V13.2 C15.5,15.2 13,16.5 13,16.5 C13,16.5 10.5,15.2 10.5,13.2 Z" fill="#C6363C" stroke="#D4AF37" strokeWidth="0.6" />
          <path d="M13,8.8 L14.6,11 L13.8,14 L13,13 L12.2,14 L11.4,11 Z" fill="#FFFFFF" />
        </>
      )}

      {id === 'ethiopian_empire' && (
        <>
          <rect x="0" y="0" width="36" height="8" fill="#078930" />
          <rect x="0" y="8" width="36" height="8" fill="#FCDD09" />
          <rect x="0" y="16" width="36" height="8" fill="#DA121A" />
          {/* Lion of Judah emblem */}
          <path d="M14.5,14.5 C14.5,11 16.5,9.5 19.5,9.5 C21.5,9.5 22.5,11 22,13.2 L20.5,15 H15.2 Z" fill="#9A5B0B" />
          <circle cx="20.6" cy="10.4" r="1.5" fill="#7C2D12" />
        </>
      )}

      {id === 'imperial_iran' && (
        <>
          <rect x="0" y="0" width="36" height="8" fill="#239F40" />
          <rect x="0" y="8" width="36" height="8" fill="#FFFFFF" />
          <rect x="0" y="16" width="36" height="8" fill="#DA0000" />
          {/* Golden Lion & Sun */}
          <circle cx="18" cy="11.2" r="2.1" fill="#E8B923" />
          <rect x="14.5" y="11.8" width="7" height="2.4" rx="1" fill="#C89B3C" />
        </>
      )}

      {id === 'kingdom_of_egypt' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#006B3F" />
          <circle cx="16.5" cy="12" r="6" fill="#FFFFFF" />
          <circle cx="18.2" cy="12" r="4.8" fill="#006B3F" />
          <polygon points="20.5,8.2 21,9.5 22.3,9.5 21.2,10.3 21.6,11.6 20.5,10.8 19.4,11.6 19.8,10.3 18.7,9.5 20,9.5" fill="#FFFFFF" />
          <polygon points="23.5,10.6 24,11.9 25.3,11.9 24.2,12.7 24.6,14 23.5,13.2 22.4,14 22.8,12.7 21.7,11.9 23,11.9" fill="#FFFFFF" />
          <polygon points="20.5,13 21,14.3 22.3,14.3 21.2,15.1 21.6,16.4 20.5,15.6 19.4,16.4 19.8,15.1 18.7,14.3 20,14.3" fill="#FFFFFF" />
        </>
      )}

      {id === 'belgian_congo' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#0052A5" />
          <polygon
            points="18,4.2 19.9,9.8 25.8,9.8 21,13.2 22.8,18.8 18,15.4 13.2,18.8 15,13.2 10.2,9.8 16.1,9.8"
            fill="#F7D618"
          />
        </>
      )}

      {id === 'british_raj' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#CF142B" />
          <UnionJackCanton />
          {/* Star of India Badge */}
          <g transform="translate(27,13.2)">
            <circle cx="0" cy="0" r="4.4" fill="#F2C94C" stroke="#854D0E" strokeWidth="0.5" />
            <circle cx="0" cy="0" r="2.7" fill="#0B5394" />
            <polygon points="0,-2.1 0.6,-0.6 2.1,-0.6 0.9,0.3 1.3,1.8 0,0.9 -1.3,1.8 -0.9,0.3 -2.1,-0.6 -0.6,-0.6" fill="#FFFFFF" />
          </g>
        </>
      )}

      {id === 'british_palestine' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#CF142B" />
          <UnionJackCanton />
          <circle cx="27" cy="13.2" r="4.8" fill="#FFFFFF" stroke="#B91C1C" strokeWidth="0.5" />
          <text x="27" y="14.6" textAnchor="middle" fill="#111111" fontSize="4.2" fontWeight="700" fontFamily="monospace">
            PAL
          </text>
        </>
      )}

      {id === 'canada_red_ensign' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#CF142B" />
          <UnionJackCanton />
          <path d="M24,8.6 H30 V14.2 C30,16.8 27,18.4 27,18.4 C27,18.4 24,16.8 24,14.2 Z" fill="#FFFFFF" stroke="#D4AF37" strokeWidth="0.6" />
          <rect x="24.5" y="9.1" width="2.5" height="2.6" fill="#CF142B" />
          <rect x="27" y="9.1" width="2.5" height="2.6" fill="#F2C94C" />
          <rect x="24.5" y="11.7" width="2.5" height="2.6" fill="#0038A8" />
          <rect x="27" y="11.7" width="2.5" height="2.6" fill="#007A3D" />
        </>
      )}

      {id === 'south_africa_union' && (
        <>
          <rect x="0" y="0" width="36" height="8" fill="#FF7F00" />
          <rect x="0" y="8" width="36" height="8" fill="#FFFFFF" />
          <rect x="0" y="16" width="36" height="8" fill="#002395" />
          {/* Central miniature flags cluster */}
          <rect x="13" y="9.5" width="3.4" height="5" fill="#012169" />
          <rect x="16.8" y="9.2" width="2.4" height="5.6" fill="#FF7F00" />
          <rect x="19.6" y="9.5" width="3.4" height="5" fill="#007A3D" />
        </>
      )}

      {id === 'british_red_ensign' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#CF142B" />
          <UnionJackCanton />
          <circle cx="27" cy="13.4" r="3.8" fill="#012169" stroke="#F2C94C" strokeWidth="0.7" />
          <path d="M24.8,14.4 L25.4,11.6 L26.5,12.8 L27,11.2 L27.5,12.8 L28.6,11.6 L29.2,14.4 Z" fill="#F2C94C" />
        </>
      )}

      {id === 'british_blue_ensign' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#012169" />
          <UnionJackCanton />
          <circle cx="27" cy="13.4" r="3.8" fill="#FFFFFF" stroke="#D4AF37" strokeWidth="0.7" />
          <path d="M24.8,14.4 L25.4,11.6 L26.5,12.8 L27,11.2 L27.5,12.8 L28.6,11.6 L29.2,14.4 Z" fill="#C8102E" />
        </>
      )}

      {id === 'french_africa' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#003170" />
          <FrenchCanton />
          <polygon
            points="25.5,9 26.6,12 29.8,12 27.2,13.9 28.2,17 25.5,15.1 22.8,17 23.8,13.9 21.2,12 24.4,12"
            fill="#F2C94C"
          />
        </>
      )}

      {id === 'french_indochina' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#F2C94C" />
          <FrenchCanton />
        </>
      )}

      {id === 'french_syria' && (
        <>
          <rect x="0" y="0" width="36" height="8" fill="#007A3D" />
          <rect x="0" y="8" width="36" height="8" fill="#FFFFFF" />
          <rect x="0" y="16" width="36" height="8" fill="#111111" />
          <FrenchCanton />
          <polygon points="19,10.2 19.5,11.6 21,11.6 19.8,12.4 20.2,13.8 19,12.9 17.8,13.8 18.2,12.4 17,11.6 18.5,11.6" fill="#CE1126" />
          <polygon points="24.5,10.2 25,11.6 26.5,11.6 25.3,12.4 25.7,13.8 24.5,12.9 23.3,13.8 23.7,12.4 22.5,11.6 24,11.6" fill="#CE1126" />
          <polygon points="30,10.2 30.5,11.6 32,11.6 30.8,12.4 31.2,13.8 30,12.9 28.8,13.8 29.2,12.4 28,11.6 29.5,11.6" fill="#CE1126" />
        </>
      )}

      {id === 'chinese_soviet_republic' && (
        <>
          <rect x="0" y="0" width="36" height="24" fill="#C41E24" />
          {/* Chinese Soviet Republic / Yan'an golden star with hammer & sickle */}
          <polygon
            points="18,4.4 20.1,10.1 26.2,10.1 21.3,13.6 23.1,19.4 18,15.8 12.9,19.4 14.7,13.6 9.8,10.1 15.9,10.1"
            fill="#F5C518"
          />
          <circle cx="18" cy="12.2" r="2.7" fill="#C41E24" />
          <path d="M16.8,13.6 L19.4,11 M18.7,10.5 L19.8,11.6" stroke="#F5C518" strokeWidth="0.9" strokeLinecap="round" />
          <path d="M17.2,10.6 A2.1,2.1 0 1,1 19.3,13.3" fill="none" stroke="#F5C518" strokeWidth="0.85" />
        </>
      )}

      {id === 'manchukuo' && (
        <>
          {/* Authentic 1932–1945 Manchukuo Five-Color Imperial Flag */}
          <rect x="0" y="0" width="36" height="24" fill="#F2C22C" />
          <rect x="0" y="0" width="16" height="3" fill="#D21034" />
          <rect x="0" y="3" width="16" height="3" fill="#0038A8" />
          <rect x="0" y="6" width="16" height="3" fill="#FFFFFF" />
          <rect x="0" y="9" width="16" height="3" fill="#111111" />
        </>
      )}

      {id === 'tibet_snow_lion' && (
        <>
          {/* Authentic 1912–1951 Tibetan Snow Lion Flag */}
          <rect x="0" y="0" width="36" height="24" fill="#F5C518" />
          <rect x="1.6" y="1.6" width="34.4" height="20.8" fill="#0038A8" />
          {/* Radiating red sunbeams from lower center */}
          <polygon points="18,16 1.6,1.6 8,1.6" fill="#C8102E" />
          <polygon points="18,16 14.5,1.6 21.5,1.6" fill="#C8102E" />
          <polygon points="18,16 28,1.6 36,1.6" fill="#C8102E" />
          <polygon points="18,16 36,7.5 36,14.5" fill="#C8102E" />
          <polygon points="18,16 1.6,7.5 1.6,14.5" fill="#C8102E" />
          {/* Rising golden sun */}
          <circle cx="18" cy="14.2" r="3.4" fill="#F5C518" />
          {/* White Himalayan snow mountain */}
          <polygon points="1.6,22.4 18,13.6 36,22.4" fill="#FFFFFF" />
          {/* Twin snow lions & flaming jewel silhouette */}
          <circle cx="14.5" cy="19.2" r="1.4" fill="#1F8A4C" />
          <circle cx="21.5" cy="19.2" r="1.4" fill="#1F8A4C" />
          <circle cx="18" cy="16.8" r="1.1" fill="#E89A1C" />
        </>
      )}

      {id === 'sinkiang_six_star' && (
        <>
          {/* Authentic 1933–1944 Sheng Shicai Sinkiang Six-Pointed Yellow Star on Red Field */}
          <rect x="0" y="0" width="36" height="24" fill="#C8102E" />
          <polygon points="18,4.8 24.4,15.8 11.6,15.8" fill="#F7D117" />
          <polygon points="18,19.2 11.6,8.2 24.4,8.2" fill="#F7D117" />
        </>
      )}

      {id === 'shanxi_clique' && (
        <>
          {/* Shanxi Clique Provincial Banner (Yan Xishan) */}
          <rect x="0" y="0" width="36" height="24" fill="#2A586B" />
          <rect x="0" y="0" width="16" height="12" fill="#001D6E" />
          <circle cx="8" cy="6" r="3.3" fill="#FFFFFF" />
          <circle cx="8" cy="6" r="2.2" fill="#001D6E" />
          <circle cx="8" cy="6" r="1.7" fill="#FFFFFF" />
          {/* Provincial gold mountain crest */}
          <polygon points="21,17.5 25.5,9.5 30,17.5" fill="#E8C05A" />
          <polygon points="23.5,17.5 27.5,11.8 31.5,17.5" fill="#F3DA8B" />
        </>
      )}

      {id === 'ma_clique' && (
        <>
          {/* Xibei San Ma (Northwestern Ma Clique) Banner */}
          <rect x="0" y="0" width="36" height="24" fill="#8C5B32" />
          <rect x="0" y="0" width="16" height="12" fill="#001D6E" />
          <circle cx="8" cy="6" r="3.2" fill="#FFFFFF" />
          <circle cx="8" cy="6" r="2.0" fill="#001D6E" />
          <circle cx="8" cy="6" r="1.5" fill="#FFFFFF" />
          {/* Golden crescent emblem representing Hui cavalry of Ma Clique */}
          <circle cx="25.5" cy="13.2" r="4.4" fill="#F5C518" />
          <circle cx="27.2" cy="13.2" r="3.5" fill="#8C5B32" />
        </>
      )}

      {id === 'yunnan_clique' && (
        <>
          {/* Yunnan Clique Provincial KMT Banner (Long Yun) */}
          <rect x="0" y="0" width="36" height="24" fill="#5B447A" />
          <rect x="0" y="0" width="16" height="12" fill="#001D6E" />
          <circle cx="8" cy="6" r="3.2" fill="#FFFFFF" />
          <circle cx="8" cy="6" r="2.0" fill="#001D6E" />
          <circle cx="8" cy="6" r="1.5" fill="#FFFFFF" />
          {/* Southern cloud & star motif */}
          <polygon points="25.5,8.6 26.8,11.8 30.2,11.8 27.4,13.8 28.5,17 25.5,15.1 22.5,17 23.6,13.8 20.8,11.8 24.2,11.8" fill="#F2C94C" />
        </>
      )}

      {id === 'guangxi_clique' && (
        <>
          {/* New Guangxi Clique Banner (Li Zongren & Bai Chongxi) */}
          <rect x="0" y="0" width="36" height="24" fill="#2B6B58" />
          <rect x="0" y="0" width="16" height="12" fill="#001D6E" />
          <circle cx="8" cy="6" r="3.2" fill="#FFFFFF" />
          <circle cx="8" cy="6" r="2.0" fill="#001D6E" />
          <circle cx="8" cy="6" r="1.5" fill="#FFFFFF" />
          {/* White & gold military chevron of the 4th Army */}
          <path d="M20.5,16.5 L25.5,9.5 L30.5,16.5" fill="none" stroke="#F5C518" strokeWidth="2.1" strokeLinejoin="round" />
          <path d="M22.5,18.2 L25.5,13.6 L28.5,18.2" fill="none" stroke="#FFFFFF" strokeWidth="1.2" strokeLinejoin="round" />
        </>
      )}

      {/* Subtle silk highlight bevel */}
      <rect
        x="0.3"
        y="0.3"
        width="35.4"
        height="23.4"
        fill="none"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="0.6"
      />
    </svg>
  );
}

function renderEmblem(emblem: FlagEmblemId, color: string, cx = 18, cy = 12, scale = 1) {
  if (emblem === 'none') return null;
  const tf = `translate(${cx}, ${cy}) scale(${scale})`;

  switch (emblem) {
    case 'star':
      return (
        <polygon
          transform={tf}
          points="0,-5.2 1.4,-1.6 5.2,-1.6 2.1,0.7 3.2,4.4 0,2.2 -3.2,4.4 -2.1,0.7 -5.2,-1.6 -1.4,-1.6"
          fill={color}
        />
      );
    case 'eagle':
      return (
        <g transform={tf} fill={color}>
          <path d="M0,-4.8 L1.4,-2.5 L5.6,-3.2 L4.2,-0.5 L5.2,1.2 L2,1.2 L1.4,4.6 L0,3.2 L-1.4,4.6 L-2,1.2 L-5.2,1.2 L-4.2,-0.5 L-5.6,-3.2 L-1.4,-2.5 Z" />
        </g>
      );
    case 'crown':
      return (
        <g transform={tf} fill={color}>
          <path d="M-5.2,3.4 L-4.4,-2.6 L-1.8,0.4 L0,-3.8 L1.8,0.4 L4.4,-2.6 L5.2,3.4 Z" />
          <rect x="-5.2" y="3.8" width="10.4" height="1.3" />
        </g>
      );
    case 'cross':
      return (
        <g transform={tf} fill={color}>
          <rect x="-1.4" y="-5" width="2.8" height="10" />
          <rect x="-4.8" y="-1.4" width="9.6" height="2.8" />
        </g>
      );
    case 'hammer_sickle':
      return (
        <g transform={tf} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round">
          <path d="M-2.2,3.5 C2.8,3.8 4.4,-1.6 0.8,-4.2" />
          <line x1="-3.8" y1="-2.2" x2="3.2" y2="3.6" />
          <line x1="-4.6" y1="-1" x2="-2.2" y2="-3.4" strokeWidth="2.1" />
        </g>
      );
    case 'crescent':
      return (
        <g transform={tf} fill={color}>
          <path d="M1.4,-4.4 A4.6,4.6 0 1,0 1.4,4.4 A3.5,3.5 0 1,1 1.4,-4.4 Z" />
          <polygon points="3.1,-1.5 3.6,-0.2 4.9,-0.2 3.9,0.5 4.3,1.8 3.1,1 1.9,1.8 2.3,0.5 1.3,-0.2 2.6,-0.2" />
        </g>
      );
    case 'sun':
      return (
        <g transform={tf} fill={color} stroke={color} strokeWidth="0.9">
          <circle cx="0" cy="0" r="2.6" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="0"
              y1="-3.4"
              x2="0"
              y2="-5.4"
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
      );
    case 'shield':
      return (
        <path
          transform={tf}
          d="M-4,-4.6 H4 V0.2 C4,3 0,5 0,5 C0,5 -4,3 -4,0.2 Z"
          fill={color}
          stroke="#0B121B"
          strokeWidth="0.5"
        />
      );
    case 'sword':
      return (
        <g transform={tf} fill={color}>
          <polygon points="0,-5.4 1.1,-2.2 0.9,2.2 -0.9,2.2 -1.1,-2.2" />
          <rect x="-3.4" y="1.8" width="6.8" height="1.2" />
          <rect x="-0.7" y="3" width="1.4" height="2.4" />
        </g>
      );
    default:
      return null;
  }
}

export function NationFlag({
  flag,
  slug,
  isoCode,
  era = 'modern',
  accentColor,
  size = 'md',
  className = '',
  title,
}: NationFlagProps) {
  const dims = SIZE_CLASSES[size];

  // 1. Custom Flag (created/customized by the player in Partita Custom)
  if (flag) {
    const { pattern, primaryColor, secondaryColor, tertiaryColor, emblem, emblemColor } = flag;

    let emblemCx = 18;
    let emblemCy = 12;
    let emblemScale = 1;
    if (pattern === 'canton_stripes') {
      emblemCx = 7.5;
      emblemCy = 6.5;
      emblemScale = 0.72;
    } else if (pattern === 'nordic_cross') {
      emblemCx = 12.5;
      emblemCy = 12;
      emblemScale = 0.75;
    } else if (pattern === 'triangle_hoist') {
      emblemCx = 6.8;
      emblemCy = 12;
      emblemScale = 0.72;
    }

    return (
      <svg
        viewBox="0 0 36 24"
        role="img"
        data-nation-flag="custom"
        aria-label={title ? `Bandiera ${title}` : 'Bandiera personalizzata'}
        className={`shrink-0 border border-[#C89B3C]/70 shadow-sm ${dims} ${className}`}
      >
        {title && <title>{title}</title>}

        {pattern === 'tricolor_v' && (
          <>
            <rect x="0" y="0" width="12" height="24" fill={primaryColor} />
            <rect x="12" y="0" width="12" height="24" fill={secondaryColor} />
            <rect x="24" y="0" width="12" height="24" fill={tertiaryColor} />
          </>
        )}

        {pattern === 'tricolor_h' && (
          <>
            <rect x="0" y="0" width="36" height="8" fill={primaryColor} />
            <rect x="0" y="8" width="36" height="8" fill={secondaryColor} />
            <rect x="0" y="16" width="36" height="8" fill={tertiaryColor} />
          </>
        )}

        {pattern === 'bicolor_h' && (
          <>
            <rect x="0" y="0" width="36" height="12" fill={primaryColor} />
            <rect x="0" y="12" width="36" height="12" fill={secondaryColor} />
          </>
        )}

        {pattern === 'bicolor_v' && (
          <>
            <rect x="0" y="0" width="18" height="24" fill={primaryColor} />
            <rect x="18" y="0" width="18" height="24" fill={secondaryColor} />
          </>
        )}

        {pattern === 'nordic_cross' && (
          <>
            <rect x="0" y="0" width="36" height="24" fill={primaryColor} />
            <rect x="9.5" y="0" width="6" height="24" fill={tertiaryColor} />
            <rect x="0" y="9" width="36" height="6" fill={tertiaryColor} />
            <rect x="10.7" y="0" width="3.6" height="24" fill={secondaryColor} />
            <rect x="0" y="10.2" width="36" height="3.6" fill={secondaryColor} />
          </>
        )}

        {pattern === 'centered_cross' && (
          <>
            <rect x="0" y="0" width="36" height="24" fill={primaryColor} />
            <rect x="14.5" y="0" width="7" height="24" fill={tertiaryColor} />
            <rect x="0" y="8.5" width="36" height="7" fill={tertiaryColor} />
            <rect x="15.8" y="0" width="4.4" height="24" fill={secondaryColor} />
            <rect x="0" y="9.8" width="36" height="4.4" fill={secondaryColor} />
          </>
        )}

        {pattern === 'saltire' && (
          <>
            <rect x="0" y="0" width="36" height="24" fill={primaryColor} />
            <line x1="0" y1="0" x2="36" y2="24" stroke={tertiaryColor} strokeWidth="6.4" />
            <line x1="36" y1="0" x2="0" y2="24" stroke={tertiaryColor} strokeWidth="6.4" />
            <line x1="0" y1="0" x2="36" y2="24" stroke={secondaryColor} strokeWidth="3.8" />
            <line x1="36" y1="0" x2="0" y2="24" stroke={secondaryColor} strokeWidth="3.8" />
          </>
        )}

        {pattern === 'diagonal' && (
          <>
            <polygon points="0,0 36,0 0,24" fill={primaryColor} />
            <polygon points="36,0 36,24 0,24" fill={tertiaryColor} />
            <line x1="0" y1="24" x2="36" y2="0" stroke={secondaryColor} strokeWidth="6.5" />
          </>
        )}

        {pattern === 'canton_stripes' && (
          <>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <rect
                key={i}
                x="0"
                y={(24 / 7) * i}
                width="36"
                height={24 / 7 + 0.15}
                fill={i % 2 === 0 ? primaryColor : secondaryColor}
              />
            ))}
            <rect x="0" y="0" width="15" height="13.2" fill={tertiaryColor} />
          </>
        )}

        {pattern === 'solid_disc' && (
          <>
            <rect x="0" y="0" width="36" height="24" fill={primaryColor} />
            <circle cx="18" cy="12" r="6.4" fill={secondaryColor} />
          </>
        )}

        {pattern === 'triangle_hoist' && (
          <>
            <rect x="0" y="0" width="36" height="12" fill={primaryColor} />
            <rect x="0" y="12" width="36" height="12" fill={secondaryColor} />
            <polygon points="0,0 16,12 0,24" fill={tertiaryColor} />
          </>
        )}

        {renderEmblem(emblem, emblemColor, emblemCx, emblemCy, emblemScale)}

        <rect
          x="0.3"
          y="0.3"
          width="35.4"
          height="23.4"
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="0.6"
        />
      </svg>
    );
  }

  // 2. Real Historical Era Flag or Real Official ISO-2 Flag
  const resolved = resolveNationFlagSource(slug, isoCode, era);

  if (resolved.kind === 'historical') {
    return (
      <HistoricalFlagSvg
        id={resolved.historicalId}
        label={title ? `${title} · ${resolved.label}` : resolved.label}
        dims={dims}
        className={className}
      />
    );
  }

  if (resolved.kind === 'iso') {
    const IsoComp = ISO_FLAG_COMPONENTS[resolved.iso2];
    if (IsoComp) {
      return (
        <span
          title={title ?? resolved.label}
          data-nation-flag="real-iso"
          data-flag-iso={resolved.iso2}
          className={`inline-flex shrink-0 overflow-hidden border border-[#C89B3C]/65 bg-[#0C1420] shadow-sm ${dims} ${className}`}
        >
          <IsoComp
            aria-label={title ? `Bandiera ${title}` : `Bandiera ${resolved.iso2}`}
            className="h-full w-full object-cover"
          />
        </span>
      );
    }
  }

  // 3. Fallback badge (only if an unmapped custom code has no flag)
  return (
    <span
      title={title}
      className={`inline-flex shrink-0 items-center justify-center border border-[#C89B3C] bg-[#162231] font-mono text-[10px] font-semibold text-[#F5D57A] ${dims} ${className}`}
      style={accentColor ? { boxShadow: `inset 0 0 0 2px ${accentColor}` } : undefined}
    >
      {isoCode ?? '---'}
    </span>
  );
}
