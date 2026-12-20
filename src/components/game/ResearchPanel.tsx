import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Cpu,
  Factory,
  FlaskConical,
  Lock,
  Plus,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CampaignState,
  POWER_TIER_LABELS,
  TechDomain,
  TechIconType,
  TechNode,
} from '../../game/gameTypes';
import { canResearchTech } from '../../game/gameEngine';

interface ResearchPanelProps {
  campaign: CampaignState;
  onStartResearch: (techId: string) => void;
  onCancelResearch: (techId: string) => void;
  onClose: () => void;
}

const ROMAN_TIER: Record<1 | 2 | 3 | 4, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
};

const DOMAIN_TABS: {
  id: TechDomain;
  label: string;
  shortLabel: string;
  subtitle: string;
  accent: string;
  Icon: typeof Shield;
}[] = [
  {
    id: 'military',
    label: 'Militare & Dottrina',
    shortLabel: 'Militare',
    subtitle: 'Fanteria, Artiglieria, Corazzati, Marina & Aviazione',
    accent: '#E07A5F',
    Icon: Shield,
  },
  {
    id: 'industrial',
    label: 'Industria & Risorse',
    shortLabel: 'Industria',
    subtitle: 'Scavi Minerari, Manifattura, Sintetici & Logistica',
    accent: '#E5C068',
    Icon: Factory,
  },
  {
    id: 'scientific',
    label: 'Elettronica, Scienza & Progetti Speciali',
    shortLabel: 'Elettronica & Atomica',
    subtitle: 'Calcolo, Crittografia, Radar, Atomica & Razzi Sperimentali',
    accent: '#7DD3FC',
    Icon: Cpu,
  },
];

function summarizeTechEffects(tech: TechNode): string[] {
  const ef = tech.effects;
  const out: string[] = [];
  if (ef.militaryAttack) out.push(`+${Math.round(ef.militaryAttack * 100)}% Attacco Divisioni`);
  if (ef.militaryDefense) out.push(`+${Math.round(ef.militaryDefense * 100)}% Difesa Divisioni`);
  if (ef.industrialOutput) out.push(`+${Math.round(ef.industrialOutput * 100)}% Resa Industriale`);
  if (ef.researchSpeed) out.push(`+${Math.round(ef.researchSpeed * 100)}% Velocità Ricerca`);
  if (ef.manpowerEfficiency) out.push(`-${Math.round(ef.manpowerEfficiency * 100)}% Perdite Umane`);
  if (ef.justificationSpeed) out.push(`-${Math.round(ef.justificationSpeed * 100)}% Tempo Giustificazione`);
  if (ef.stabilityBonus) out.push(`+${ef.stabilityBonus}% Stabilità`);
  if (ef.navalAttackBonus) out.push(`+${Math.round(ef.navalAttackBonus * 100)}% Potenza Navale`);
  return out;
}

/**
 * Custom HOI4-inspired technical equipment SVG illustrations for Research Slots & Tech Tree Tiles.
 */
function TechEquipmentGlyph({
  iconType,
  className = 'h-12 w-12',
}: {
  iconType: TechIconType;
  className?: string;
}) {
  switch (iconType) {
    case 'infantry':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="gunSteel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#DCE4EC" />
              <stop offset="55%" stopColor="#85929E" />
              <stop offset="100%" stopColor="#3B454F" />
            </linearGradient>
          </defs>
          {/* Rifle silhouette angled diagonally like HOI4 Rifle Grenade icon */}
          <g transform="rotate(-36 32 32)">
            <rect x="6" y="30" width="14" height="5.5" rx="1.2" fill="#8B5A2B" stroke="#23160A" strokeWidth="1.2" />
            <rect x="19" y="29" width="24" height="4.5" rx="0.8" fill="url(#gunSteel)" stroke="#1B2228" strokeWidth="1.2" />
            <rect x="43" y="30" width="15" height="2.6" fill="#B8C4CF" stroke="#1B2228" strokeWidth="1" />
            <rect x="26" y="33.5" width="4" height="7" rx="0.8" fill="#525F6B" stroke="#1B2228" strokeWidth="1" />
            <circle cx="57" cy="31.3" r="2.2" fill="#D4AF37" stroke="#261D09" strokeWidth="0.9" />
          </g>
          {/* Side grenade / helmet accent */}
          <ellipse cx="18" cy="18" rx="4" ry="6" fill="#5B7052" stroke="#1B2618" strokeWidth="1.3" />
          <rect x="16.5" y="10.5" width="3" height="2.6" fill="#B9C5B0" />
        </svg>
      );
    case 'artillery':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Warning amber triangle above artillery piece */}
          <polygon points="31,10 38,22 24,22" fill="#E67E22" stroke="#2D1605" strokeWidth="1.4" />
          <rect x="30.2" y="14.2" width="1.6" height="4.2" fill="#FFF7E6" />
          <circle cx="31" cy="20.1" r="1" fill="#FFF7E6" />
          {/* Field howitzer barrel */}
          <g transform="rotate(-30 34 38)">
            <rect x="24" y="31" width="32" height="5.5" rx="1.5" fill="#9AA7B2" stroke="#1B2329" strokeWidth="1.4" />
            <rect x="52" y="30" width="5" height="7.5" rx="1" fill="#D9822B" stroke="#241507" strokeWidth="1.2" />
            <rect x="12" y="38" width="22" height="3.2" fill="#5C6872" stroke="#1B2329" strokeWidth="1.2" />
          </g>
          {/* Armored gun shield + carriage wheel */}
          <path d="M27 32 L38 28 L41 44 L29 45 Z" fill="#63707B" stroke="#182026" strokeWidth="1.4" />
          <circle cx="29" cy="46" r="8.5" fill="#3B464F" stroke="#141A1F" strokeWidth="1.8" />
          <circle cx="29" cy="46" r="4" fill="#8D9BA6" stroke="#1A2229" strokeWidth="1.2" />
        </svg>
      );
    case 'armor':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Turret & long main gun */}
          <rect x="34" y="21.5" width="25" height="3.5" rx="1" fill="#A6B4BE" stroke="#182026" strokeWidth="1.2" />
          <path d="M18 29 L23 19 L40 19 L43 29 Z" fill="#6E7F6B" stroke="#192319" strokeWidth="1.5" />
          <rect x="26" y="16" width="7" height="3" fill="#899C85" stroke="#192319" strokeWidth="1.1" />
          {/* Sloped armored hull */}
          <path d="M8 38 L15 29 L49 29 L56 38 L52 46 L12 46 Z" fill="#566954" stroke="#141E14" strokeWidth="1.6" />
          {/* Tracks & road wheels */}
          <rect x="10" y="42" width="44" height="9" rx="4.5" fill="#2A3238" stroke="#0F1418" strokeWidth="1.6" />
          {[16, 24, 32, 40, 48].map((cx) => (
            <circle key={cx} cx={cx} cy="46.5" r="2.6" fill="#7D8B96" stroke="#12181C" strokeWidth="1" />
          ))}
        </svg>
      );
    case 'air':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Side profile fighter aircraft like Ki-43 Hayabusa */}
          <path d="M10 31 L14 23 L19 29 L42 28 L53 32 L54 36 L44 38 L16 36 Z" fill="#5F7E66" stroke="#162319" strokeWidth="1.5" />
          {/* Cockpit canopy */}
          <path d="M29 28 Q35 23 41 28 Z" fill="#9BD7F0" stroke="#172A36" strokeWidth="1.2" />
          {/* Wing & tail fin accent */}
          <path d="M11 29 L14 23 L17 29 Z" fill="#C94A38" stroke="#2D100C" strokeWidth="1" />
          <path d="M27 34 L42 35 L38 41 L24 38 Z" fill="#46604C" stroke="#141F17" strokeWidth="1.2" />
          {/* Propeller spinner */}
          <ellipse cx="55.5" cy="34" rx="2.5" ry="3.2" fill="#D9A441" stroke="#2B1D06" strokeWidth="1" />
          <line x1="57" y1="24" x2="57" y2="44" stroke="#DCE7EE" strokeWidth="1.5" strokeOpacity="0.85" />
        </svg>
      );
    case 'naval':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Aircraft Carrier / Battleship frontal-angled battlegroup like HOI4 Carrier Battlegroups */}
          <path d="M10 46 L16 36 L48 36 L54 46 L48 51 L16 51 Z" fill="#4D7E96" stroke="#0F202B" strokeWidth="1.6" />
          {/* Flight deck */}
          <polygon points="14,36 24,25 42,25 50,36" fill="#678A9E" stroke="#132530" strokeWidth="1.4" />
          {/* Superstructure tower & radar mast */}
          <rect x="34" y="18" width="8" height="12" fill="#8AA6B8" stroke="#15242E" strokeWidth="1.2" />
          <line x1="38" y1="10" x2="38" y2="18" stroke="#B7D0DF" strokeWidth="1.5" />
          <line x1="33" y1="13" x2="43" y2="13" stroke="#B7D0DF" strokeWidth="1.3" />
          {/* Escort silhouette + sea foam */}
          <path d="M6 52 Q20 49 32 52 T58 52" fill="none" stroke="#93D2EE" strokeWidth="1.8" strokeOpacity="0.85" />
          <rect x="20" y="30" width="10" height="2" fill="#DCE9F2" />
        </svg>
      );
    case 'excavation':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Timber mining derrick & ore cart like HOI4 Excavation IV */}
          <path d="M36 14 L50 18 L42 36 L34 36 Z" fill="none" stroke="#B77843" strokeWidth="2.4" strokeLinejoin="round" />
          <line x1="39" y1="15" x2="39" y2="42" stroke="#D19258" strokeWidth="2.4" />
          <line x1="46" y1="18" x2="46" y2="38" stroke="#C58B55" strokeWidth="1.6" />
          {/* Ore mine cart */}
          <path d="M12 32 L34 32 L31 45 L15 45 Z" fill="#6D7D88" stroke="#182026" strokeWidth="1.5" />
          <path d="M15 32 Q23 25 31 32 Z" fill="#8F6948" stroke="#261B12" strokeWidth="1.2" />
          <circle cx="18" cy="48" r="3.2" fill="#9FB0BC" stroke="#161D22" strokeWidth="1.3" />
          <circle cx="29" cy="48" r="3.2" fill="#9FB0BC" stroke="#161D22" strokeWidth="1.3" />
          {/* Barrel / drill rig right */}
          <rect x="40" y="35" width="13" height="14" rx="2" fill="#8D5836" stroke="#22140B" strokeWidth="1.4" />
          <line x1="40" y1="40" x2="53" y2="40" stroke="#D8C2A2" strokeWidth="1.2" />
          <line x1="40" y1="44" x2="53" y2="44" stroke="#D8C2A2" strokeWidth="1.2" />
        </svg>
      );
    case 'industry':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Sawtooth industrial plant + twin smokestacks + cog */}
          <rect x="42" y="12" width="5.5" height="22" fill="#7D8C96" stroke="#161E24" strokeWidth="1.3" />
          <rect x="50" y="16" width="5" height="18" fill="#697780" stroke="#161E24" strokeWidth="1.3" />
          <path d="M10 49 L10 30 L21 24 L21 30 L32 24 L32 30 L56 30 L56 49 Z" fill="#5D6D78" stroke="#151D22" strokeWidth="1.6" />
          {/* Factory illuminated windows */}
          {[15, 23, 31, 39, 47].map((x) => (
            <rect key={x} x={x} y="36" width="4.5" height="6" fill="#F2C864" stroke="#29200C" strokeWidth="0.9" />
          ))}
          <circle cx="20" cy="18" r="6" fill="none" stroke="#C8A24A" strokeWidth="2.4" strokeDasharray="3 2" />
          <circle cx="20" cy="18" r="2.2" fill="#C8A24A" />
        </svg>
      );
    case 'synthetic':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Synthetic oil & chemical distillation towers */}
          <rect x="14" y="16" width="11" height="32" rx="4" fill="#7B8B96" stroke="#172026" strokeWidth="1.5" />
          <rect x="30" y="22" width="10" height="26" rx="3" fill="#63747F" stroke="#172026" strokeWidth="1.5" />
          <path d="M25 26 H30 M40 30 H48 V48" fill="none" stroke="#D4AF37" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Oil droplet emblem */}
          <path d="M49 16 C49 16 55 24 55 28 A6 6 0 1 1 43 28 C43 24 49 16 49 16 Z" fill="#E5B94C" stroke="#2B2007" strokeWidth="1.3" />
          <rect x="10" y="47" width="44" height="4" fill="#3B4750" stroke="#141A1F" strokeWidth="1.2" />
        </svg>
      );
    case 'logistics':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Supply truck & rail freight */}
          <rect x="10" y="22" width="29" height="20" rx="1.5" fill="#647B5E" stroke="#162115" strokeWidth="1.6" />
          <path d="M39 28 L50 28 L54 35 L54 42 L39 42 Z" fill="#7F9478" stroke="#162115" strokeWidth="1.5" />
          <polygon points="41,30 48,30 51,35 41,35" fill="#9BD1E8" stroke="#172830" strokeWidth="1" />
          <circle cx="20" cy="45" r="5" fill="#2E363C" stroke="#0F1418" strokeWidth="1.5" />
          <circle cx="20" cy="45" r="2" fill="#9AA8B2" />
          <circle cx="46" cy="45" r="5" fill="#2E363C" stroke="#0F1418" strokeWidth="1.5" />
          <circle cx="46" cy="45" r="2" fill="#9AA8B2" />
          <line x1="14" y1="28" x2="35" y2="28" stroke="#9EB596" strokeWidth="1.4" />
        </svg>
      );
    case 'computing':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Vacuum tube / mechanical cipher machine like HOI4 Electronic Engineering */}
          <rect x="14" y="14" width="36" height="36" rx="3" fill="#3A4754" stroke="#12181E" strokeWidth="1.6" />
          {/* Illuminated cipher rotors / tube */}
          <rect x="20" y="20" width="24" height="12" rx="1.5" fill="#1C2733" stroke="#6F8699" strokeWidth="1.2" />
          {[24, 32, 40].map((cx) => (
            <circle key={cx} cx={cx} cy="26" r="2.8" fill="#E5C068" stroke="#2D2209" strokeWidth="1" />
          ))}
          {/* Patchboard plugs */}
          {[21, 27, 33, 39, 43].map((x) => (
            <rect key={x} x={x - 1.5} y="37" width="3" height="7" rx="0.8" fill="#8FB8DE" />
          ))}
          <path d="M18 11 V14 M32 10 V14 M46 11 V14" stroke="#9FB3C4" strokeWidth="2" />
        </svg>
      );
    case 'radar':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Radar lattice tower + parabolic dish + signal waves */}
          <path d="M22 52 L29 22 L35 22 L42 52" fill="none" stroke="#90A3B2" strokeWidth="2" />
          <path d="M25 42 L39 42 M27 32 L37 32 M26 42 L37 32 M38 42 L27 32" stroke="#708494" strokeWidth="1.4" />
          <path d="M21 15 Q32 28 43 15" fill="none" stroke="#E2ECF4" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="32" y1="22" x2="32" y2="12" stroke="#F4D35E" strokeWidth="1.8" />
          <circle cx="32" cy="12" r="2" fill="#F4D35E" />
          {/* Radio arcs */}
          <path d="M44 12 Q52 18 46 26" fill="none" stroke="#7DD3FC" strokeWidth="1.6" />
          <path d="M49 9 Q59 18 52 30" fill="none" stroke="#7DD3FC" strokeWidth="1.3" strokeOpacity="0.7" />
        </svg>
      );
    case 'rocket':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Experimental Rocket angled 45° like HOI4 Experimental Rockets */}
          <g transform="rotate(42 32 32)">
            <path d="M32 8 C37 16 38 26 37 42 L27 42 C26 26 27 16 32 8 Z" fill="#C4CFD8" stroke="#182026" strokeWidth="1.5" />
            <path d="M27 20 L37 20 L37 26 L27 26 Z" fill="#2E373E" />
            {/* Stabilizer fins */}
            <polygon points="27,34 19,46 27,44" fill="#914D3B" stroke="#22100C" strokeWidth="1.3" />
            <polygon points="37,34 45,46 37,44" fill="#914D3B" stroke="#22100C" strokeWidth="1.3" />
            {/* Exhaust plume */}
            <polygon points="29,43 32,56 35,43" fill="#F59E0B" />
            <polygon points="30.5,43 32,51 33.5,43" fill="#FEF08A" />
          </g>
        </svg>
      );
    case 'atomic':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          {/* Golden Atomic Orbitals matching HOI4 Atomic Research */}
          <g stroke="#E9C76B" strokeWidth="2.1" fill="none">
            <ellipse cx="32" cy="32" rx="22" ry="8.5" transform="rotate(0 32 32)" />
            <ellipse cx="32" cy="32" rx="22" ry="8.5" transform="rotate(60 32 32)" />
            <ellipse cx="32" cy="32" rx="22" ry="8.5" transform="rotate(120 32 32)" />
          </g>
          <circle cx="32" cy="32" r="5" fill="#FDE68A" stroke="#4D350A" strokeWidth="1.4" />
          <circle cx="52" cy="32" r="2.2" fill="#FEF3C7" />
          <circle cx="22" cy="15" r="2.2" fill="#FEF3C7" />
          <circle cx="22" cy="49" r="2.2" fill="#FEF3C7" />
        </svg>
      );
  }
}

export function ResearchPanel({
  campaign,
  onStartResearch,
  onCancelResearch,
  onClose,
}: ResearchPanelProps) {
  const player = campaign.nations[campaign.playerSlug];
  // Default view: HOI4 Left-Side Research Slots Drawer (Reference 1) -> click any slot to open Full Tech Tree (Reference 2)!
  const [viewMode, setViewMode] = useState<'slots' | 'tree'>('slots');
  const [activeDomain, setActiveDomain] = useState<TechDomain>('military');
  const [selectedTechId, setSelectedTechId] = useState<string | null>(() => {
    const firstActive = player.activeResearch[0]?.techId;
    return firstActive ?? campaign.techTree[0]?.id ?? null;
  });

  const techById = useMemo(
    () => Object.fromEntries(campaign.techTree.map((t) => [t.id, t])) as Record<string, TechNode>,
    [campaign.techTree]
  );

  const eraYears = useMemo<[number, number, number, number, number]>(() => {
    if (campaign.era === 'ww1') return [1911, 1913, 1915, 1917, 1918];
    if (campaign.era === 'modern') return [2025, 2027, 2029, 2031, 2034];
    return [1936, 1938, 1940, 1942, 1944];
  }, [campaign.era]);

  const domainNodes = useMemo(
    () => campaign.techTree.filter((t) => t.domain === activeDomain),
    [campaign.techTree, activeDomain]
  );

  const mainNodes = useMemo(
    () => domainNodes.filter((t) => !t.specialProject),
    [domainNodes]
  );

  const specialNodes = useMemo(
    () => domainNodes.filter((t) => Boolean(t.specialProject)),
    [domainNodes]
  );

  const selectedTech: TechNode | null =
    (selectedTechId && techById[selectedTechId]) || domainNodes[0] || campaign.techTree[0] || null;

  const openTreeForDomain = (domain?: TechDomain, focusTechId?: string) => {
    if (domain) setActiveDomain(domain);
    if (focusTechId) {
      setSelectedTechId(focusTechId);
    } else {
      const targetDom = domain ?? activeDomain;
      const firstAvail = campaign.techTree.find(
        (t) =>
          t.domain === targetDom &&
          !player.completedTechIds.includes(t.id) &&
          !player.activeResearch.some((r) => r.techId === t.id) &&
          canResearchTech(campaign, t).allowed
      );
      if (firstAvail) setSelectedTechId(firstAvail.id);
    }
    setViewMode('tree');
  };

  // =========================================================================
  // VIEW 1: HOI4 LEFT-SIDE RESEARCH SLOTS DRAWER (Reference 1: ricerche.jpg)
  // Floats cleanly on the left over the live world map!
  // =========================================================================
  if (viewMode === 'slots') {
    const freeSlots = Math.max(0, player.researchSlots - player.activeResearch.length);
    return (
      <aside
        data-testid="research-slots-drawer"
        aria-label="Slot di Ricerca Nazionale"
        className="pointer-events-auto flex h-full w-[440px] max-w-[95vw] flex-col border-r-2 border-[#2A352C] bg-[#0F1311] text-[#EEF2EC] shadow-[8px_0_32px_rgba(0,0,0,0.78)]"
      >
        {/* Top Military Iron Header */}
        <div
          className="flex items-center justify-between gap-2 border-b-2 border-[#080B09] px-3.5 py-2.5"
          style={{
            background: 'linear-gradient(180deg, #252C27 0%, #151A17 100%)',
          }}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 shrink-0 text-[#9AD68B]" />
              <h2 className="truncate font-serif text-lg font-bold tracking-wide text-[#F3F5EE]">
                Ricerca · {player.name}
              </h2>
            </div>
            <p className="mt-0.5 text-[11px] text-[#A2B2A2]">
              {POWER_TIER_LABELS[player.powerTier]} · Velocità{' '}
              <span className="font-mono text-[#9AD68B] tabular-nums">
                +{Math.round(player.researchSpeedBonus * 100)}%
              </span>{' '}
              · {player.completedTechIds.length}/{campaign.techTree.length} completate
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi pannello Ricerca"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-[#3C4A3F] bg-[#1B221D] text-[#C8D4C6] transition-colors hover:border-[#8DB883] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Tech-Tree Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-[#242F26] bg-[#131815] px-3.5 py-2 text-xs">
          <span className="text-[#B8C7B6]">
            Slot attivi:{' '}
            <strong className="font-mono text-[#F4D35E] tabular-nums">
              {player.activeResearch.length}/{player.researchSlots}
            </strong>
            {freeSlots > 0 && (
              <span className="ml-1.5 text-[#7DD3FC]">({freeSlots} liberi)</span>
            )}
          </span>
          <button
            type="button"
            data-testid="open-tech-tree-btn"
            onClick={() => openTreeForDomain()}
            className="cursor-pointer border border-[#8E7739] bg-gradient-to-b from-[#453A1E] to-[#2B2412] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#F7E097] transition-colors hover:from-[#574925] hover:to-[#3A3018]"
          >
            Apri Albero Tecnologie
          </button>
        </div>

        {/* Stacked HOI4 Research Slot Cards */}
        <div className="flex-1 space-y-2 overflow-y-auto bg-[#0C100E] p-2.5">
          {Array.from({ length: player.researchSlots }).map((_, idx) => {
            const slot = player.activeResearch[idx];
            const tech = slot ? techById[slot.techId] : null;

            if (slot && tech) {
              const daysRemaining = Math.max(1, slot.daysTotal - slot.daysProgress);
              const pct = Math.max(
                4,
                Math.min(100, Math.round((slot.daysProgress / Math.max(1, slot.daysTotal)) * 100))
              );

              return (
                <div
                  key={`slot_${idx}`}
                  data-testid={`research-slot-active-${idx}`}
                  onClick={() => openTreeForDomain(tech.domain, tech.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openTreeForDomain(tech.domain, tech.id);
                    }
                  }}
                  className="group relative cursor-pointer border-2 border-[#080B09] p-1 shadow-[inset_0_1px_0_rgba(182,216,178,0.16),0_4px_10px_rgba(0,0,0,0.65)] transition-transform hover:brightness-110"
                  style={{
                    background: 'linear-gradient(180deg, #273029 0%, #19201B 100%)',
                  }}
                >
                  {/* Inner Beveled Olive Backlit Card matching Reference 1 */}
                  <div
                    className="relative flex min-h-[104px] flex-col justify-between overflow-hidden border border-[#445646]/70 px-3 pt-2 pb-2"
                    style={{
                      background:
                        'radial-gradient(ellipse 68% 92% at 50% 44%, #3D5440 0%, #202E23 56%, #111813 100%)',
                      boxShadow:
                        'inset 0 0 18px rgba(0,0,0,0.68), inset 0 1px 0 rgba(210,242,204,0.14)',
                    }}
                  >
                    {/* Centered Circular Blueprint Halo + Equipment Icon + Roman Tier */}
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div
                        className="relative flex h-[74px] w-[74px] items-center justify-center rounded-full border border-[#8EB68C]/20"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(112,154,114,0.22) 0%, rgba(20,30,22,0.04) 70%)',
                        }}
                      >
                        <TechEquipmentGlyph iconType={tech.iconType} className="h-[58px] w-[58px] drop-shadow-[0_3px_5px_rgba(0,0,0,0.75)]" />
                        <span className="absolute right-0.5 bottom-0.5 font-serif text-xs font-bold text-[#E7A243] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                          {ROMAN_TIER[tech.tier]}
                        </span>
                      </div>
                    </div>

                    {/* Top Row: Tech Title (Left) + Yellow Remaining Days & Cancel (Right) */}
                    <div className="relative z-10 flex items-start justify-between gap-2">
                      <span className="max-w-[66%] truncate text-[13.5px] font-bold tracking-tight text-[#F6F8F3] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                        {tech.title}
                      </span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="font-mono text-[13px] font-bold text-[#F5D65C] tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                          {daysRemaining} {daysRemaining === 1 ? 'giorno' : 'giorni'}
                        </span>
                        <button
                          type="button"
                          title="Annulla ricerca"
                          aria-label={`Annulla ricerca ${tech.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onCancelResearch(tech.id);
                          }}
                          className="flex h-5 w-5 cursor-pointer items-center justify-center border border-[#5A3232] bg-[#241314]/90 text-[#FCA5A5] opacity-80 transition-opacity hover:bg-[#4B1C1F] hover:opacity-100"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    {/* Bottom Row: Year (Left) + Recessed Glowing Green Progress Bar */}
                    <div className="relative z-10 mt-5">
                      <div className="mb-1 flex items-baseline justify-between">
                        <span className="font-mono text-[12px] font-semibold text-[#E2ECE1] tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                          {tech.year}
                        </span>
                        <span className="font-mono text-[10px] text-[#A8C4A7] tabular-nums">
                          {pct}%
                        </span>
                      </div>

                      {/* Iconic HOI4 Recessed Glowing Green Bar */}
                      <div className="h-[9px] w-full overflow-hidden border border-[#2C3A2E] bg-[#070B08] p-[1px] shadow-[inset_0_1px_3px_rgba(0,0,0,0.9)]">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            background:
                              'linear-gradient(90deg, #277E32 0%, #4DC656 68%, #9BF493 92%, #E8FFE6 100%)',
                            boxShadow: '0 0 8px rgba(107, 232, 114, 0.72)',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            // Free Research Slot Card
            return (
              <button
                key={`slot_${idx}`}
                type="button"
                data-testid={`research-slot-free-${idx}`}
                onClick={() => openTreeForDomain()}
                className="group relative flex min-h-[108px] w-full cursor-pointer flex-col justify-between border-2 border-[#080B09] p-1 text-left shadow-[inset_0_1px_0_rgba(165,180,170,0.12)] transition-all hover:border-[#C89B3C]"
                style={{
                  background: 'linear-gradient(180deg, #222824 0%, #141815 100%)',
                }}
              >
                <div
                  className="flex flex-1 flex-col items-center justify-center gap-1.5 border border-dashed border-[#3B493E] px-3 py-3 transition-colors group-hover:border-[#C89B3C]/80"
                  style={{
                    background:
                      'radial-gradient(ellipse 70% 80% at 50% 50%, #1F2722 0%, #101412 100%)',
                  }}
                >
                  <div className="flex h-8 w-8 items-center justify-center border border-[#465649] bg-[#18201A] text-[#C89B3C] transition-colors group-hover:border-[#E5C068] group-hover:bg-[#2A2312]">
                    <Plus className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-semibold tracking-wide text-[#E6ECE4]">
                    Slot di Ricerca #{idx + 1} · Libero
                  </span>
                  <span className="text-[11px] text-[#90A292]">
                    Clicca per scegliere una tecnologia dall’Albero
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer: Quick Domain Shortcuts into Tech Tree */}
        <div className="border-t-2 border-[#232D25] bg-[#121714] p-2.5">
          <div className="grid grid-cols-3 gap-1.5">
            {DOMAIN_TABS.map(({ id, shortLabel, accent, Icon }) => {
              const done = campaign.techTree.filter(
                (t) => t.domain === id && player.completedTechIds.includes(t.id)
              ).length;
              const tot = campaign.techTree.filter((t) => t.domain === id).length;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => openTreeForDomain(id)}
                  className="flex cursor-pointer flex-col items-center justify-center gap-0.5 border border-[#2F3B32] bg-[#181F1A] px-2 py-2 text-center transition-colors hover:border-[#C89B3C] hover:bg-[#222B24]"
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: accent }} />
                  <span className="truncate text-[10.5px] font-semibold text-[#E8EEE6]">
                    {shortLabel}
                  </span>
                  <span className="font-mono text-[10px] text-[#95A695] tabular-nums">
                    {done}/{tot}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    );
  }

  // =========================================================================
  // VIEW 2: FULL-SCREEN HOI4 TECHNOLOGY TREE (Reference 2: ricerche 2.jpg)
  // Vertical year ruler, thick orthogonal steel pipes, square beveled tiles,
  // and warm reddish-brown right-hand Special Projects (Atomica & Razzi) wing!
  // =========================================================================
  const hasSpecialWing = specialNodes.length > 0;
  const maxMainCol = Math.max(1, ...mainNodes.map((n) => n.col));
  const maxMainRow = Math.max(3, ...mainNodes.map((n) => n.row));

  // Layout geometry adapts cleanly to 4-col x 5-row domains (military/industrial) and 2-col + Special Projects (scientific)
  const MAIN_COL_X = hasSpecialWing
    ? [188, 428]
    : maxMainCol >= 3
      ? [164, 368, 572, 776]
      : [210, 470, 730];
  const MAIN_ROW_Y =
    maxMainRow >= 4 ? [104, 214, 324, 434, 544] : [108, 232, 356, 480];
  const MAIN_W = hasSpecialWing ? 570 : maxMainCol >= 3 ? 910 : 940;
  const TREE_H = maxMainRow >= 4 ? 640 : 576;

  // Layout geometry for right-hand Special Projects wing (2 columns x 3 rows)
  const SPEC_COL_X = [148, 324];
  const SPEC_ROW_Y = [140, 290, 440];
  const SPEC_W = 436;

  const getMainPos = (node: TechNode) => ({
    x: MAIN_COL_X[Math.max(0, Math.min(MAIN_COL_X.length - 1, node.col))],
    y: MAIN_ROW_Y[Math.max(0, Math.min(MAIN_ROW_Y.length - 1, node.row))],
  });

  const getSpecPos = (node: TechNode) => ({
    x: SPEC_COL_X[Math.max(0, Math.min(SPEC_COL_X.length - 1, node.col))],
    y: SPEC_ROW_Y[Math.max(0, Math.min(SPEC_ROW_Y.length - 1, node.row))],
  });

  const buildOrthogonalPipe = (
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): string => {
    if (Math.abs(x1 - x2) < 2) {
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    }
    const midY = Math.round(y1 + (y2 - y1) * 0.48);
    return `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`;
  };

  const renderTechSquareTile = (
    tech: TechNode,
    pos: { x: number; y: number },
    isSpecial: boolean
  ) => {
    const isDone = player.completedTechIds.includes(tech.id);
    const activeSlot = player.activeResearch.find((r) => r.techId === tech.id);
    const check = canResearchTech(campaign, tech);
    const isSelected = selectedTech?.id === tech.id;

    // Corner status triangle color (matching Reference 2 green/gold/red corners)
    const cornerColor = isDone
      ? '#4ADE80'
      : activeSlot
        ? '#FACC15'
        : check.allowed
          ? '#60A5FA'
          : '#DC2626';

    const tileBg = isDone
      ? 'linear-gradient(145deg, #52593B 0%, #2D3624 55%, #1E2419 100%)'
      : activeSlot
        ? 'linear-gradient(145deg, #6E5D2D 0%, #3E3418 55%, #231D0E 100%)'
        : check.allowed
          ? isSpecial
            ? 'linear-gradient(145deg, #62463B 0%, #3B2822 55%, #221714 100%)'
            : 'linear-gradient(145deg, #505960 0%, #2F363B 55%, #1E2327 100%)'
          : 'linear-gradient(145deg, #32373C 0%, #202428 55%, #14171A 100%)';

    const borderOuter = isSelected
      ? '#F7DC79'
      : isDone
        ? '#77B668'
        : activeSlot
          ? '#E5C068'
          : check.allowed
            ? '#7F8E99'
            : '#3D444B';

    const activePct = activeSlot
      ? Math.max(5, Math.min(100, Math.round((activeSlot.daysProgress / Math.max(1, activeSlot.daysTotal)) * 100)))
      : 0;

    return (
      <div
        key={tech.id}
        style={{
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          transform: 'translate(-50%, -50%)',
        }}
        className="absolute z-10 flex w-[132px] flex-col items-center"
      >
        <button
          type="button"
          data-testid={`tech-node-${tech.id}`}
          onClick={() => setSelectedTechId(tech.id)}
          onDoubleClick={() => {
            if (!isDone && !activeSlot && check.allowed) {
              onStartResearch(tech.id);
            }
          }}
          title={`${tech.title} (${tech.year}) — ${check.allowed ? `${check.adjustedDays}g` : check.reason ?? ''}`}
          className={`group relative flex h-[68px] w-[68px] cursor-pointer items-center justify-center border-2 transition-transform hover:scale-105 ${
            isSelected ? 'ring-2 ring-[#F5D57A]/70' : ''
          }`}
          style={{
            background: tileBg,
            borderColor: borderOuter,
            boxShadow:
              'inset 0 2px 0 rgba(255,255,255,0.22), inset 0 -2px 0 rgba(0,0,0,0.75), 0 6px 14px rgba(0,0,0,0.72)',
          }}
        >
          {/* Inner metallic bevel frame */}
          <div className="pointer-events-none absolute inset-[3px] border border-white/10" />

          {/* Equipment Illustration */}
          <TechEquipmentGlyph
            iconType={tech.iconType}
            className={`h-[48px] w-[48px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] ${
              !isDone && !activeSlot && !check.allowed ? 'opacity-65 saturate-50' : ''
            }`}
          />

          {/* Roman Tier Badge bottom-left */}
          <span className="pointer-events-none absolute bottom-0.5 left-1 font-serif text-[11px] font-bold text-[#F1BE62] drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
            {ROMAN_TIER[tech.tier]}
          </span>

          {/* Corner Status Triangle bottom-right (Green / Gold / Blue / Red like Reference 2) */}
          <svg
            viewBox="0 0 16 16"
            className="pointer-events-none absolute right-0 bottom-0 h-3.5 w-3.5"
            aria-hidden="true"
          >
            <polygon points="16,0 16,16 0,16" fill={cornerColor} />
          </svg>

          {/* Completed check icon top-right */}
          {isDone && (
            <span className="pointer-events-none absolute top-0.5 right-0.5 flex h-4 w-4 items-center justify-center bg-[#14331C] text-[#4ADE80]">
              <Check className="h-3 w-3" />
            </span>
          )}

          {/* Active Research bottom glowing strip */}
          {activeSlot && (
            <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-[5px] bg-[#090D0A]">
              <div
                className="h-full"
                style={{
                  width: `${activePct}%`,
                  background: 'linear-gradient(90deg, #2FA33D, #95F78E)',
                }}
              />
            </div>
          )}
        </button>

        {/* Crisp short title under tile */}
        <span
          className={`mt-1 line-clamp-2 max-w-[128px] text-center text-[10.5px] leading-tight font-medium drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] ${
            isSelected
              ? 'text-[#FDE68A]'
              : isDone
                ? 'text-[#A7F3B5]'
                : check.allowed
                  ? 'text-[#E3EAEF]'
                  : 'text-[#8F9BA6]'
          }`}
        >
          {tech.title}
        </span>
      </div>
    );
  };

  const renderPipesForList = (
    nodes: TechNode[],
    getPos: (n: TechNode) => { x: number; y: number },
    width: number
  ) => {
    const localIds = new Set(nodes.map((n) => n.id));
    const segments: {
      key: string;
      d: string;
      status: 'done' | 'active' | 'unlocked' | 'locked';
    }[] = [];

    for (const child of nodes) {
      for (const preId of child.prerequisites) {
        if (!localIds.has(preId)) continue;
        const parent = techById[preId];
        if (!parent) continue;
        const p1 = getPos(parent);
        const p2 = getPos(child);
        const d = buildOrthogonalPipe(p1.x, p1.y + 34, p2.x, p2.y - 34);
        const pDone = player.completedTechIds.includes(parent.id);
        const cDone = player.completedTechIds.includes(child.id);
        const cActive = player.activeResearch.some((r) => r.techId === child.id);
        const status =
          pDone && cDone
            ? 'done'
            : pDone && cActive
              ? 'active'
              : pDone
                ? 'unlocked'
                : 'locked';
        segments.push({ key: `${preId}_${child.id}`, d, status });
      }
    }

    return (
      <svg
        width={width}
        height={TREE_H}
        viewBox={`0 0 ${width} ${TREE_H}`}
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        {segments.map((seg) => {
          const coreColor =
            seg.status === 'done'
              ? '#52C466'
              : seg.status === 'active'
                ? '#E5C068'
                : seg.status === 'unlocked'
                  ? '#8E9CA6'
                  : '#4E565D';
          return (
            <g key={seg.key}>
              {/* Thick outer dark iron pipe casing */}
              <path
                d={seg.d}
                fill="none"
                stroke="#0B0E11"
                strokeWidth="8"
                strokeLinejoin="miter"
                strokeLinecap="square"
              />
              {/* Metallic inner steel pipe */}
              <path
                d={seg.d}
                fill="none"
                stroke={coreColor}
                strokeWidth="4"
                strokeLinejoin="miter"
                strokeLinecap="square"
              />
              {/* Thin center specular highlight */}
              <path
                d={seg.d}
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity={seg.status === 'locked' ? 0.12 : 0.34}
                strokeWidth="1"
                strokeLinejoin="miter"
              />
            </g>
          );
        })}
      </svg>
    );
  };

  const selectedCheck = selectedTech ? canResearchTech(campaign, selectedTech) : null;
  const selectedDone = selectedTech ? player.completedTechIds.includes(selectedTech.id) : false;
  const selectedActive = selectedTech
    ? player.activeResearch.find((r) => r.techId === selectedTech.id)
    : undefined;
  const selectedPowerLocked = selectedTech
    ? player.powerScore < selectedTech.minPowerRequired
    : false;

  const branchColumnHeaders: Record<TechDomain, string[]> = {
    military: ['Fanteria & Corazzati', 'Artiglieria & Controcarro', 'Marina & Sbarchi', 'Aviazione & Cieli'],
    industrial: ['Industria & Produzione', 'Estrazione & Risorse', 'Logistica & Ferrovie', 'Sintetici & Fortificazioni'],
    scientific: ['Elettronica, Medicina & Scienza', 'Calcolo, Crittografia & Radar'],
  };

  return (
    <section
      data-testid="research-tech-tree-modal"
      aria-label="Albero Tecnologie Nazionale"
      className="pointer-events-auto fixed inset-0 z-30 flex flex-col bg-[#0B0E11]/96 text-[#EEF2EC]"
    >
      {/* Top HOI4 Folder Tabs & Slot Status Bar */}
      <header
        className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#080B0D] px-4 py-2.5"
        style={{
          background: 'linear-gradient(180deg, #242A2F 0%, #15191D 100%)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            data-testid="back-to-slots-btn"
            onClick={() => setViewMode('slots')}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-[#44515C] bg-[#1B2228] px-3 text-xs font-semibold text-[#DCE4EC] transition-colors hover:border-[#C89B3C] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Slot ({player.activeResearch.length}/{player.researchSlots})</span>
          </button>

          <div className="flex items-center gap-1">
            {DOMAIN_TABS.map(({ id, label, accent, Icon }) => {
              const active = activeDomain === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`tech-tab-${id}`}
                  onClick={() => {
                    setActiveDomain(id);
                    const firstInDom = campaign.techTree.find((t) => t.domain === id);
                    if (firstInDom) setSelectedTechId(firstInDom.id);
                  }}
                  className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border px-3 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#C89B3C] bg-[#2B2618] text-[#F8E29D]'
                      : 'border-[#313B44] bg-[#171C21] text-[#A2B0BD] hover:border-[#536270] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="hidden text-[#A6B5C2] xl:inline">
            Potenza{' '}
            <strong className="font-mono text-[#E5C068] tabular-nums">{player.powerScore}/100</strong>
            {' · '}Velocità{' '}
            <strong className="font-mono text-[#6EE7B7] tabular-nums">
              +{Math.round(player.researchSpeedBonus * 100)}%
            </strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Albero Tecnologie"
            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#3E4952] bg-[#1A2026] text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Center Scrollable Blueprint Canvas + Right Tech Briefing Inspector */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Main Tech Tree Canvas (Dark Blueprint Left + Optional Reddish-Brown Special Projects Wing Right) */}
        <div className="relative flex-1 overflow-auto bg-[#0D1114]">
          <div className="flex min-h-full min-w-max items-stretch">
            {/* LEFT / MAIN BLUEPRINT WING */}
            <div
              className="relative flex-1 shrink-0"
              style={{
                minWidth: `${MAIN_W}px`,
                minHeight: `${TREE_H}px`,
                background:
                  'radial-gradient(ellipse 85% 65% at 50% 18%, #252C32 0%, #151A1E 56%, #0D1114 100%)',
              }}
            >
              {/* Subtle vertical blueprint columns & horizontal year guidelines */}
              {MAIN_ROW_Y.map((ry, idx) => (
                <div
                  key={`yr_${idx}`}
                  style={{ top: `${ry}px` }}
                  className="pointer-events-none absolute right-0 left-0 flex items-center"
                >
                  <span className="w-[58px] pl-3 font-serif text-[13px] font-bold tracking-wide text-[#CBD5DF] tabular-nums">
                    {eraYears[idx]}
                  </span>
                  <div className="h-[1px] flex-1 bg-white/[0.06]" />
                </div>
              ))}

              {/* Branch Column Headings */}
              <div className="pointer-events-none absolute top-4 right-0 left-0 flex">
                {MAIN_COL_X.map((cx, idx) => (
                  <span
                    key={idx}
                    style={{ left: `${cx}px`, transform: 'translateX(-50%)' }}
                    className="absolute whitespace-nowrap text-[11px] font-semibold tracking-wider text-[#9FB0BF] uppercase"
                  >
                    {branchColumnHeaders[activeDomain][idx]}
                  </span>
                ))}
              </div>

              {/* Orthogonal Steel Pipe Connectors */}
              {renderPipesForList(mainNodes, getMainPos, MAIN_W)}

              {/* Beveled Square Tech Tiles */}
              {mainNodes.map((tech) => renderTechSquareTile(tech, getMainPos(tech), false))}
            </div>

            {/* RIGHT-HAND WARM REDDISH-BROWN SPECIAL PROJECTS WING (Reference 2: Atomic Research & Experimental Rockets!) */}
            {hasSpecialWing && (
              <div
                data-testid="special-projects-wing"
                className="relative shrink-0 border-l-2 border-[#4A2F28]"
                style={{
                  width: `${SPEC_W}px`,
                  minHeight: `${TREE_H}px`,
                  background:
                    'radial-gradient(ellipse 80% 55% at 52% 14%, #57362D 0%, #34201B 48%, #1C110F 100%)',
                }}
              >
                {/* Wing Header Titles */}
                <div className="pointer-events-none absolute top-3 right-0 left-0">
                  <span
                    style={{ left: `${SPEC_COL_X[0]}px`, transform: 'translateX(-50%)' }}
                    className="absolute text-[11px] font-bold tracking-wider text-[#E8C5B0] uppercase"
                  >
                    Ricerca Atomica
                  </span>
                  <span
                    style={{ left: `${SPEC_COL_X[1]}px`, transform: 'translateX(-50%)' }}
                    className="absolute text-[11px] font-bold tracking-wider text-[#E8C5B0] uppercase"
                  >
                    Razzi Sperimentali
                  </span>
                </div>

                {/* Vertical Year Timeline for Special Projects Wing */}
                {[eraYears[2], eraYears[3], eraYears[4]].map((yr, idx) => (
                  <div
                    key={`syr_${idx}`}
                    style={{ top: `${SPEC_ROW_Y[idx]}px` }}
                    className="pointer-events-none absolute right-0 left-0 flex items-center"
                  >
                    <span className="w-[58px] pl-3 font-serif text-[13px] font-bold tracking-wide text-[#E7CFC2] tabular-nums">
                      {yr}
                    </span>
                    <div className="h-[1px] flex-1 bg-[#E5B29A]/15" />
                  </div>
                ))}

                {/* Pipes inside Special Projects wing */}
                {renderPipesForList(specialNodes, getSpecPos, SPEC_W)}

                {/* Special Project Square Tech Tiles */}
                {specialNodes.map((tech) => renderTechSquareTile(tech, getSpecPos(tech), true))}
              </div>
            )}
          </div>
        </div>

        {/* Right-Hand Selected Tech Dossier & Action Panel */}
        <aside className="flex w-full shrink-0 flex-col border-t-2 border-[#253038] bg-[#11161A] lg:w-[340px] lg:border-t-0 lg:border-l-2">
          {selectedTech && selectedCheck ? (
            <div className="flex flex-1 flex-col justify-between overflow-y-auto p-4">
              <div>
                <div className="flex items-start gap-3 border-b border-[#232D35] pb-3.5">
                  <div
                    className="flex h-[68px] w-[68px] shrink-0 items-center justify-center border-2 border-[#7E8C96]"
                    style={{
                      background: selectedTech.specialProject
                        ? 'linear-gradient(145deg, #5F3D33, #241612)'
                        : 'linear-gradient(145deg, #434E55, #1D2328)',
                    }}
                  >
                    <TechEquipmentGlyph iconType={selectedTech.iconType} className="h-12 w-12" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-mono text-[11px] text-[#E5C068] tabular-nums">
                      <span>Anno {selectedTech.year}</span>
                      <span>·</span>
                      <span>Tier {ROMAN_TIER[selectedTech.tier]}</span>
                      {selectedTech.specialProject && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-0.5 text-[#FCA5A5]">
                            <Sparkles className="h-3 w-3" />
                            Speciale
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-0.5 font-serif text-lg leading-snug font-bold text-[#F5F7F4]">
                      {selectedTech.title}
                    </h3>
                    <p className="text-[11px] text-[#95A5B3]">{selectedTech.subtitle}</p>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#BCC8D4]">
                  {selectedTech.description}
                </p>

                {/* Duration & Power Requirement */}
                <div className="mt-3 grid grid-cols-2 gap-2 border border-[#222C34] bg-[#0B0F13] p-2.5 text-xs">
                  <div>
                    <span className="block text-[10px] tracking-wider text-[#80909E] uppercase">
                      Tempo stimato
                    </span>
                    <span className="font-mono text-sm font-bold text-[#F4D35E] tabular-nums">
                      {selectedCheck.adjustedDays} giorni
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] tracking-wider text-[#80909E] uppercase">
                      Potenza minima
                    </span>
                    <span
                      className={`font-mono text-sm font-bold tabular-nums ${
                        selectedPowerLocked ? 'text-[#F87171]' : 'text-[#6EE7B7]'
                      }`}
                    >
                      ≥ {selectedTech.minPowerRequired} ({player.powerScore})
                    </span>
                  </div>
                </div>

                {/* Prerequisites */}
                {selectedTech.prerequisites.length > 0 && (
                  <div className="mt-3">
                    <span className="block text-[10px] font-semibold tracking-wider text-[#8293A3] uppercase">
                      Prerequisiti
                    </span>
                    <ul className="mt-1 space-y-1 text-xs">
                      {selectedTech.prerequisites.map((pid) => {
                        const pre = techById[pid];
                        const ok = player.completedTechIds.includes(pid);
                        return (
                          <li
                            key={pid}
                            className={`flex items-center gap-1.5 ${
                              ok ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'
                            }`}
                          >
                            {ok ? <Check className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                            <span>{pre?.title ?? pid}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Concrete Gameplay Modifiers */}
                <div className="mt-3">
                  <span className="block text-[10px] font-semibold tracking-wider text-[#8293A3] uppercase">
                    Effetti Militari &amp; Industriali
                  </span>
                  <ul className="mt-1.5 space-y-1 border border-[#213026] bg-[#0E1711] p-2.5 font-mono text-[11.5px] text-[#98E6A4]">
                    {summarizeTechEffects(selectedTech).map((ef) => (
                      <li key={ef}>• {ef}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action CTA */}
              <div className="mt-4 border-t border-[#222C34] pt-3">
                {selectedDone ? (
                  <div className="flex items-center justify-center gap-2 border border-[#2D6A3E] bg-[#132919] px-3 py-2.5 text-xs font-semibold text-[#6EE7B7]">
                    <Check className="h-4 w-4" />
                    <span>Tecnologia già completata</span>
                  </div>
                ) : selectedActive ? (
                  <div className="space-y-2">
                    <div className="border border-[#6D5F2B] bg-[#1E1A0E] px-3 py-2 text-xs">
                      <div className="flex items-center justify-between text-[#F4D35E]">
                        <span className="inline-flex items-center gap-1.5 font-semibold">
                          <Clock className="h-3.5 w-3.5" />
                          Ricerca in corso
                        </span>
                        <span className="font-mono tabular-nums">
                          {Math.max(1, selectedActive.daysTotal - selectedActive.daysProgress)} giorni
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full bg-[#090D0A]">
                        <div
                          className="h-full"
                          style={{
                            width: `${Math.min(100, (selectedActive.daysProgress / Math.max(1, selectedActive.daysTotal)) * 100)}%`,
                            background: 'linear-gradient(90deg, #2D8E38, #9BF493)',
                          }}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCancelResearch(selectedTech.id)}
                      className="min-h-[36px] w-full cursor-pointer border border-[#7F2E2E] bg-[#2D1416] px-3 py-1.5 text-xs font-semibold text-[#FCA5A5] hover:bg-[#421B1E]"
                    >
                      Annulla Ricerca e Libera Slot
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      data-testid="start-selected-research-btn"
                      disabled={!selectedCheck.allowed}
                      onClick={() => {
                        onStartResearch(selectedTech.id);
                        setViewMode('slots');
                      }}
                      className={`min-h-[42px] w-full px-4 py-2 text-xs font-bold tracking-wide transition-colors ${
                        selectedCheck.allowed
                          ? 'cursor-pointer border border-[#7AC772] bg-gradient-to-b from-[#3A6D3C] to-[#234725] text-[#F3FFF2] hover:from-[#478349] hover:to-[#2B582E]'
                          : 'cursor-not-allowed border border-[#2B343C] bg-[#181E23] text-[#6F7E8C]'
                      }`}
                    >
                      {selectedPowerLocked ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Lock className="h-3.5 w-3.5" />
                          Richiede Potenza ≥ {selectedTech.minPowerRequired}
                        </span>
                      ) : (
                        `Avvia Ricerca (${selectedCheck.adjustedDays} giorni)`
                      )}
                    </button>
                    {!selectedCheck.allowed && !selectedPowerLocked && selectedCheck.reason && (
                      <p className="text-center text-[11px] text-[#FCA5A5]">
                        {selectedCheck.reason}
                      </p>
                    )}
                    {selectedCheck.allowed && (
                      <p className="text-center text-[10.5px] text-[#8FA0AF]">
                        Suggerimento: puoi anche fare doppio clic su qualsiasi nodo disponibile.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  );
}
