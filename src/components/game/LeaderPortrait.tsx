import { useEffect, useState } from 'react';
import { EraId } from '../../data/types';
import { getNationMapColor } from '../../game/historicalBorders';
import { getLeaderPortraitPath } from '../../game/leaderPortraits';

interface LeaderPortraitProps {
  slug: string;
  era: EraId;
  leaderName: string;
  ideologyColor: string;
  overlordSlug?: string | null;
  size?: 'card' | 'parchment' | 'compact';
}

function getLeaderInitials(name: string): string {
  const cleaned = name
    .replace(
      /^(Re|Imperatore|Presidente|Primo Ministro|Cancelliere|Duce|Segretario Generale|Sultano|Scià|Gen\.|Generale|Kaiser|Zar|Principe Reggente)\s+/i,
      ''
    )
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Displays a real bundled historical/modern photographic portrait of the nation's leader
 * with an archival frame, falling back gracefully to a dignified monogrammed silhouette if unavailable.
 */
export function LeaderPortrait({
  slug,
  era,
  leaderName,
  ideologyColor,
  overlordSlug,
  size = 'card',
}: LeaderPortraitProps) {
  const portraitSrc = getLeaderPortraitPath(slug, era, overlordSlug);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [portraitSrc]);

  const sizeClass =
    size === 'compact'
      ? 'h-13 w-11 shrink-0'
      : size === 'parchment'
        ? 'h-[82px] w-[66px] shrink-0'
        : 'h-[92px] w-full';

  if (portraitSrc && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden border border-[#6E5E42] bg-[#141920] shadow-inner ${sizeClass}`}
      >
        <img
          src={portraitSrc}
          alt={leaderName}
          referrerPolicy="no-referrer"
          loading="eager"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover object-top ${
            era === 'ww1'
              ? 'contrast-[1.06] sepia-[0.22]'
              : era === 'ww2'
                ? 'contrast-[1.05] saturate-[0.88]'
                : 'contrast-[1.03]'
          }`}
        />
        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_12px_rgba(0,0,0,0.45)]" />
        <div className="pointer-events-none absolute inset-0 border border-white/12" />
      </div>
    );
  }

  const mapColor = getNationMapColor(slug, era);
  const initials = getLeaderInitials(leaderName);

  return (
    <div
      className={`relative overflow-hidden border border-[#5B523F] bg-[#161B21] ${sizeClass}`}
    >
      <svg
        viewBox="0 0 80 96"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`lp-bg-${slug}-${era}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={mapColor} stopOpacity="0.48" />
            <stop offset="55%" stopColor="#1B212A" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#0E1218" stopOpacity="1" />
          </linearGradient>
        </defs>
        <rect width="80" height="96" fill={`url(#lp-bg-${slug}-${era})`} />
        <circle cx="40" cy="34" r="24" fill={ideologyColor} fillOpacity="0.16" />
        <path
          d="M12 96 C14 75 24 68 40 68 C56 68 66 75 68 96 Z"
          fill="#1B222C"
          stroke="#46515E"
          strokeWidth="1.2"
        />
        <path d="M29 69 L40 82 L51 69" fill="none" stroke="#C89B3C" strokeWidth="1.6" />
        <rect x="17" y="71" width="9" height="3.2" rx="1" fill="#C89B3C" fillOpacity="0.75" />
        <rect x="54" y="71" width="9" height="3.2" rx="1" fill="#C89B3C" fillOpacity="0.75" />
        <ellipse cx="40" cy="40" rx="13.5" ry="16" fill="#27313D" stroke="#6E7A88" strokeWidth="1" />
        {era !== 'modern' && (
          <path
            d="M25 32 Q40 21 55 32 L53 36 Q40 31 27 36 Z"
            fill="#141A22"
            stroke="#C89B3C"
            strokeWidth="0.9"
          />
        )}
        <text
          x="40"
          y="90"
          textAnchor="middle"
          fill="#E5C068"
          fontSize="10"
          fontFamily="Georgia, serif"
          fontWeight="700"
          letterSpacing="1"
        >
          {initials}
        </text>
      </svg>
      <div className="pointer-events-none absolute inset-0 border border-white/10" />
    </div>
  );
}
