import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Lock,
  Maximize2,
  Play,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { IDEOLOGY_FAMILY_LABELS } from '../../data/types';
import { CampaignState, FocusNode } from '../../game/gameTypes';
import { canStartFocus } from '../../game/gameEngine';

function getFocusAvailability(
  campaign: CampaignState,
  node: FocusNode
): { status: 'completed' | 'active' | 'available' | 'locked' | 'blocked'; reason?: string } {
  const player = campaign.nations[campaign.playerSlug];
  if (player.completedFocusIds.includes(node.id)) {
    return { status: 'completed' };
  }
  if (player.activeFocus?.focusId === node.id) {
    return { status: 'active' };
  }
  const excluded = node.mutuallyExclusiveWith.some(
    (ex) => player.completedFocusIds.includes(ex) || player.activeFocus?.focusId === ex
  );
  if (excluded) {
    return { status: 'blocked', reason: 'Escluso da una scelta ideologica alternativa.' };
  }
  const check = canStartFocus(campaign, node);
  if (check.allowed) {
    return { status: 'available' };
  }
  return { status: 'locked', reason: check.reason };
}

interface FocusTreePanelProps {
  campaign: CampaignState;
  onStartFocus: (focusId: string) => void;
  onClose: () => void;
}

const COL_W = 148;
const ROW_H = 122;
const PAD_X = 24;
const PAD_Y = 34;
const NODE_W = 132;
const NODE_H = 96;
const MEDALLION_SIZE = 52;

/**
 * Custom crisp military-heraldic SVG emblem rendered inside each HOI4-style circular medallion.
 */
function FocusEmblemSvg({ node }: { node: FocusNode }) {
  const id = node.id;
  const fam = node.ideologyFamily;
  const branch = node.branchId;

  if (node.category === 'industrial') {
    // Naval
    if (id.includes('nav') || branch === 'industrial_naval') {
      return (
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
          <path
            d="M18 6v19M13 11h10M9 20c0 5.5 4 9.5 9 9.5s9-4 9-9.5"
            fill="none"
            stroke="#DCE6F2"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <circle cx="18" cy="7.5" r="2.2" fill="none" stroke="#E5C068" strokeWidth="1.8" />
          <path d="M7.5 19.5l3 1.5M28.5 19.5l-3 1.5" stroke="#E5C068" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    }

    // Science / Research
    if (id.includes('sci') || branch === 'industrial_sci') {
      return (
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
          <path
            d="M14 7h8M15.5 7v7.5L9.5 26a2 2 0 001.7 3h13.6a2 2 0 001.7-3l-6-11.5V7"
            fill="none"
            stroke="#93C5FD"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <path d="M12 22.5h12l2 4.5H10z" fill="#3B82F6" fillOpacity="0.65" />
          <circle cx="16.5" cy="19.5" r="1.4" fill="#E5C068" />
          <circle cx="20.5" cy="17" r="1.1" fill="#FDE68A" />
        </svg>
      );
    }

    // Military / Army / Apex
    if (id.includes('mil') || id.includes('apex') || branch === 'industrial_mil') {
      return (
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
          <path
            d="M9 26L25 10M27 26L11 10"
            stroke="#CBD5E1"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path d="M22 8l6 2-2 6" fill="none" stroke="#E5C068" strokeWidth="2" strokeLinecap="round" />
          <path d="M14 8L8 10l2 6" fill="none" stroke="#E5C068" strokeWidth="2" strokeLinecap="round" />
          <circle cx="18" cy="18" r="3.5" fill="#7F1D1D" stroke="#E5C068" strokeWidth="1.5" />
        </svg>
      );
    }

    if (id.startsWith('ind_air')) {
      return (
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
          <path
            d="M4 18l11-2 3-8 3 8 11 2-11 3-2 7-2-7-11-3z"
            fill="#1E3A5F"
            stroke="#7DD3FC"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    }

    if (id.startsWith('ind_fort')) {
      return (
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
          <path
            d="M9 11h4v4h3v-4h4v4h3v-4h4v16H9V11z"
            fill="#475569"
            stroke="#E5C068"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <rect x="15.5" y="19" width="5" height="8" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.2" />
        </svg>
      );
    }

    // Industry / Construction / Root
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
        <path
          d="M7 27V17l6 3.5V17l6 3.5V14h4.5l1.5 13H7z"
          fill="#475569"
          stroke="#E5C068"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M21 14V8h3.5v6" fill="#94A3B8" stroke="#CBD5E1" strokeWidth="1.4" />
        <rect x="10.5" y="21.5" width="3" height="3" fill="#F5D57A" />
        <rect x="15.5" y="21.5" width="3" height="3" fill="#F5D57A" />
      </svg>
    );
  }

  // Freedom & Autonomy Wing (Broken chains & Liberty torch)
  if (node.category === 'freedom') {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
        <path
          d="M18 7c2.4 3 3.2 5.4 1.2 8 1.5-0.8 2.6-0.4 2.4 1.3-0.3 2.4-2.1 3.7-3.6 3.7s-3.3-1.3-3.6-3.7c-0.2-1.7 0.9-2.1 2.4-1.3-2-2.6-1.2-5 1.2-8z"
          fill="#F59E0B"
          stroke="#FEF08A"
          strokeWidth="1.3"
        />
        <path
          d="M15 20h6l-1.5 9h-3L15 20z"
          fill="#34D399"
          stroke="#064E3B"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M7 22l4-3M29 22l-4-3"
          stroke="#6EE7B7"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Irredentist Territorial Claims Branch
  if (node.branchId === 'branch_claims') {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
        <circle cx="18" cy="18" r="9.5" fill="none" stroke="#F59E0B" strokeWidth="1.7" />
        <path d="M18 6v5M18 25v5M6 18h5M25 18h5" stroke="#FDE68A" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M16 12v12M16 12l8 3-8 3" fill="#DC2626" stroke="#FEF08A" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    );
  }

  // Political Root
  if (id === 'pol_root') {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
        <path
          d="M7 27h22M10 24V15M15.3 24V15M20.7 24V15M26 24V15M8 15l10-7 10 7H8z"
          fill="none"
          stroke="#E5C068"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // Communism
  if (fam === 'comunismo' || fam === 'anarchismo_sindacalismo') {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
        <polygon
          points="18,6 21.4,13.6 29.6,14.4 23.3,19.8 25.2,28 18,23.6 10.8,28 12.7,19.8 6.4,14.4 14.6,13.6"
          fill="#B91C1C"
          stroke="#F5D57A"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // Fascism / Authoritarianism / Nationalism
  if (fam === 'fascismo_autoritarismo' || fam === 'nazionalismo') {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
        <path
          d="M6 14l7 2 5-6 5 6 7-2-4 7-8-2-8 2-4-7z"
          fill="#92400E"
          stroke="#F5D57A"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M18 17v11M13 24h10" stroke="#E5C068" strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }

  // Theology (Christian / Islamic)
  if (fam === 'cristianesimo_politico' || fam === 'islamismo_religioso') {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
        <path
          d="M18 7v22M11 14h14"
          stroke="#F5D57A"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="18" cy="14" r="7.5" fill="none" stroke="#93C5FD" strokeWidth="1.3" strokeDasharray="3 2" />
      </svg>
    );
  }

  // Democracy / Liberalism / Conservatism / Socialdemocrazia / Default Political
  return (
    <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
      <path
        d="M18 8v19M11 27h14M10 13h16"
        stroke="#E5C068"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M10 13l-3 7h6l-3-7zM26 13l-3 7h6l-3-7z" fill="#3B82F6" fillOpacity="0.6" stroke="#CBD5E1" strokeWidth="1.4" />
    </svg>
  );
}

/**
 * Renders the circular HOI4 brass/laurel-wreathed medallion with live progress ring.
 */
function MedallionBadge({
  node,
  status,
  isSelected,
  progressPct,
}: {
  node: FocusNode;
  status: 'completed' | 'active' | 'available' | 'locked' | 'blocked';
  isSelected: boolean;
  progressPct: number;
}) {
  const ringColor =
    status === 'completed'
      ? '#47B580'
      : status === 'active'
        ? '#F5D57A'
        : isSelected
          ? '#E5C068'
          : status === 'available'
            ? '#B59B69'
            : '#4A4E54';

  const discFill =
    status === 'completed'
      ? 'from-[#1F3A2D] via-[#15281F] to-[#0E1B15]'
      : status === 'active'
        ? 'from-[#473717] via-[#2F240F] to-[#1D160A]'
        : status === 'available'
          ? 'from-[#2A3442] via-[#1C232D] to-[#13171D]'
          : 'from-[#212327] via-[#181A1D] to-[#111214]';

  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressPct / 100);

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: MEDALLION_SIZE, height: MEDALLION_SIZE }}
    >
      {/* Outer Laurel & Metallic Rim SVG */}
      <svg
        viewBox="0 0 60 60"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {/* Subtle dark shadow halo */}
        <circle cx="30" cy="30" r="28" fill="#0A0B0D" fillOpacity="0.85" />
        {/* Laurel Wreath arcs */}
        <path
          d="M11 40 C6 30, 8 18, 16 11"
          fill="none"
          stroke={ringColor}
          strokeWidth="2.6"
          strokeDasharray="3.2 2.4"
          strokeLinecap="round"
        />
        <path
          d="M49 40 C54 30, 52 18, 44 11"
          fill="none"
          stroke={ringColor}
          strokeWidth="2.6"
          strokeDasharray="3.2 2.4"
          strokeLinecap="round"
        />
        {/* Metallic inner bezel */}
        <circle
          cx="30"
          cy="30"
          r="23.5"
          fill="none"
          stroke={ringColor}
          strokeWidth={isSelected || status === 'active' ? '2.2' : '1.5'}
        />
        {/* Active Progress Arc */}
        {status === 'active' && (
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            stroke="#FDE68A"
            strokeWidth="2.8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 30 30)"
          />
        )}
      </svg>

      {/* Enamel Inner Disc */}
      <div
        className={`relative z-10 flex h-[42px] w-[42px] items-center justify-center rounded-full bg-gradient-to-b shadow-inner ${discFill} ${
          status === 'locked' || status === 'blocked' ? 'opacity-55 grayscale-[45%]' : ''
        }`}
      >
        <FocusEmblemSvg node={node} />
      </div>

      {/* Tiny corner state badge */}
      {status === 'completed' && (
        <span className="absolute -top-0.5 -right-0.5 z-20 flex h-4 w-4 items-center justify-center rounded-full border border-[#14291F] bg-[#34D399] text-[#081510]">
          <Check className="h-2.5 w-2.5 stroke-[3]" />
        </span>
      )}
      {(status === 'locked' || status === 'blocked') && (
        <span className="absolute -top-0.5 -right-0.5 z-20 flex h-4 w-4 items-center justify-center rounded-full border border-[#2F3338] bg-[#16181B] text-[#7A818C]">
          <Lock className="h-2.5 w-2.5" />
        </span>
      )}
    </div>
  );
}

export function FocusTreePanel({ campaign, onStartFocus, onClose }: FocusTreePanelProps) {
  const player = campaign.nations[campaign.playerSlug];
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState<number>(0.78);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; scrollLeft: number; scrollTop: number } | null>(null);

  const nodes = campaign.playerFocusTree;
  const politicalNodes = useMemo(() => nodes.filter((n) => n.category === 'political'), [nodes]);
  const industrialNodes = useMemo(() => nodes.filter((n) => n.category === 'industrial'), [nodes]);
  const freedomNodes = useMemo(() => nodes.filter((n) => n.category === 'freedom'), [nodes]);

  const politicalMaxCol = useMemo(
    () => Math.max(0, ...politicalNodes.map((n) => n.col)),
    [politicalNodes]
  );
  const industrialMinCol = useMemo(
    () =>
      industrialNodes.length > 0
        ? Math.min(...industrialNodes.map((n) => n.col))
        : politicalMaxCol + 1,
    [industrialNodes, politicalMaxCol]
  );
  const industrialMaxCol = useMemo(
    () =>
      industrialNodes.length > 0
        ? Math.max(...industrialNodes.map((n) => n.col))
        : industrialMinCol,
    [industrialNodes, industrialMinCol]
  );
  const freedomMinCol = useMemo(
    () =>
      freedomNodes.length > 0
        ? Math.min(...freedomNodes.map((n) => n.col))
        : industrialMaxCol + 1,
    [freedomNodes, industrialMaxCol]
  );

  const [selectedId, setSelectedId] = useState<string>(() => {
    if (player.activeFocus) return player.activeFocus.focusId;
    const firstAvail = nodes.find(
      (n) => getFocusAvailability(campaign, n).status === 'available'
    );
    return firstAvail?.id ?? nodes[0]?.id ?? '';
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const selectedNode: FocusNode | undefined =
    nodes.find((n) => n.id === selectedId) ?? nodes[0];

  const maxCol = Math.max(1, ...nodes.map((n) => n.col));
  const maxRow = Math.max(1, ...nodes.map((n) => n.row));
  const canvasW = (maxCol + 1) * COL_W + PAD_X * 2;
  const canvasH = (maxRow + 1) * ROW_H + PAD_Y * 2 + 28;

  const nodePos = (n: FocusNode) => ({
    x: PAD_X + n.col * COL_W,
    y: PAD_Y + n.row * ROW_H,
  });

  const nodeById = useMemo(() => {
    const m: Record<string, FocusNode> = {};
    for (const n of nodes) m[n.id] = n;
    return m;
  }, [nodes]);

  // Compute adjacent mutually-exclusive pairs on the same row for HOI4 ◄ ✕ ► horizontal connectors
  const mutualExclusionPairs = useMemo(() => {
    const pairs: { left: FocusNode; right: FocusNode; midX: number; midY: number }[] = [];
    const seen = new Set<string>();
    for (const a of nodes) {
      if (!a.mutuallyExclusiveWith.length) continue;
      for (const bId of a.mutuallyExclusiveWith) {
        const b = nodeById[bId];
        if (!b || b.row !== a.row || Math.abs(b.col - a.col) !== 1) continue;
        const left = a.col < b.col ? a : b;
        const right = a.col < b.col ? b : a;
        const key = `${left.id}__${right.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const lp = nodePos(left);
        const rp = nodePos(right);
        pairs.push({
          left,
          right,
          midX: (lp.x + NODE_W + rp.x) / 2,
          midY: lp.y + MEDALLION_SIZE + 12,
        });
      }
    }
    return pairs;
  }, [nodes, nodeById]);

  const selectedAvail = selectedNode ? getFocusAvailability(campaign, selectedNode) : null;

  const jumpToWing = (wing: 'political' | 'industrial' | 'freedom') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (wing === 'political') {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (wing === 'industrial') {
      const targetX = Math.max(0, (PAD_X + industrialMinCol * COL_W - 40) * zoom);
      el.scrollTo({ left: targetX, behavior: 'smooth' });
    } else {
      const targetX = Math.max(0, (PAD_X + freedomMinCol * COL_W - 40) * zoom);
      el.scrollTo({ left: targetX, behavior: 'smooth' });
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      scrollLeft: el.scrollLeft,
      scrollTop: el.scrollTop,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current || !scrollContainerRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    scrollContainerRef.current.scrollLeft = dragStartRef.current.scrollLeft - dx;
    scrollContainerRef.current.scrollTop = dragStartRef.current.scrollTop - dy;
  };

  const handleMouseUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const dividerX =
    industrialNodes.length > 0 && politicalNodes.length > 0
      ? PAD_X + (politicalMaxCol + 1) * COL_W - 10
      : null;

  const freedomDividerX =
    freedomNodes.length > 0 && industrialNodes.length > 0
      ? PAD_X + (industrialMaxCol + 1) * COL_W - 10
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Albero Focus Nazionale"
      data-testid="focus-tree-panel"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#07080A]/86 p-2 sm:p-4"
    >
      {/* Ornate Iron & Brass Frame matching HOI4 Focus Tree */}
      <div className="relative flex h-[92vh] w-full max-w-[1440px] flex-col overflow-hidden border-2 border-[#463F33] bg-[#141517] text-[#EEF1F5] shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
        {/* Inner brass hairline */}
        <div
          className="pointer-events-none absolute inset-[3px] z-30 border border-[#2C2822]"
          aria-hidden="true"
        />

        {/* TOP HEADER BAR — Classic HOI4 Dark Charcoal Bar */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[#3A342A] bg-gradient-to-b from-[#232427] to-[#18191B] px-5 py-2.5">
          <div className="flex items-center gap-4">
            <h2 className="font-serif text-base font-semibold tracking-[0.22em] text-[#DED5C4] uppercase">
              FOCUS TREE
            </h2>
            <span className="hidden text-xs text-[#9C9486] sm:inline">
              {player.name} ·{' '}
              <strong className="font-mono text-[#E5C068] tabular-nums">
                {player.completedFocusIds.length}/{nodes.length}
              </strong>{' '}
              completati
            </span>
          </div>

          {/* Wing Jumps + Zoom + Active Indicator + Close */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center border border-[#3B362D] bg-[#121315]">
              <button
                type="button"
                data-testid="focus-wing-political"
                onClick={() => jumpToWing('political')}
                className="min-h-[30px] cursor-pointer px-2.5 text-[11px] font-medium text-[#D6CFC2] hover:bg-[#232529] hover:text-[#F5D57A]"
              >
                Politica &amp; Rivendicazioni
              </button>
              <button
                type="button"
                data-testid="focus-wing-industrial"
                onClick={() => jumpToWing('industrial')}
                className="min-h-[30px] cursor-pointer border-l border-[#3B362D] px-2.5 text-[11px] font-medium text-[#D6CFC2] hover:bg-[#232529] hover:text-[#93C5FD]"
              >
                Industria · Forze · Marina
              </button>
              {freedomNodes.length > 0 && (
                <button
                  type="button"
                  data-testid="focus-wing-freedom"
                  onClick={() => jumpToWing('freedom')}
                  className={`min-h-[30px] cursor-pointer border-l border-[#3B362D] px-2.5 text-[11px] font-semibold transition-colors ${
                    player.puppetOf
                      ? 'bg-[#132920] text-[#6EE7B7] hover:bg-[#1B3A2D]'
                      : 'text-[#A7F3D0] hover:bg-[#232529] hover:text-[#6EE7B7]'
                  }`}
                >
                  Libertà &amp; Autonomia
                </button>
              )}
            </div>

            <div className="flex items-center border border-[#3B362D] bg-[#121315]">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
                aria-label="Riduci zoom albero focus"
                className="flex h-[30px] w-7 cursor-pointer items-center justify-center text-[#BEB6A7] hover:bg-[#232529] hover:text-white"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[42px] text-center font-mono text-[11px] text-[#DED5C4] tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.15, Number((z + 0.1).toFixed(2))))}
                aria-label="Aumenta zoom albero focus"
                className="flex h-[30px] w-7 cursor-pointer items-center justify-center border-l border-[#3B362D] text-[#BEB6A7] hover:bg-[#232529] hover:text-white"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(0.85)}
                aria-label="Adatta zoom"
                title="Adatta vista"
                className="flex h-[30px] w-7 cursor-pointer items-center justify-center border-l border-[#3B362D] text-[#BEB6A7] hover:bg-[#232529] hover:text-white"
              >
                <Maximize2 className="h-3 w-3" />
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Chiudi Albero Focus"
              className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#4D4538] bg-[#24201B] text-[#E5DFD2] hover:border-[#E5C068] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* MAIN BODY: Dark Iron Interactive Tree Canvas + Compact Side Inspector */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden lg:flex-row">
          {/* Draggable HOI4 Tree Canvas Wrapper */}
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
            <div
              ref={scrollContainerRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className={`relative min-h-0 flex-1 overflow-auto select-none bg-[radial-gradient(ellipse_at_center,_#1D1E21_0%,_#141517_68%,_#0D0E10_100%)] ${
                dragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
            {/* Subtle top wing headers */}
            <div
              className="relative origin-top-left"
              style={{
                width: canvasW * zoom,
                height: canvasH * zoom,
              }}
            >
              <div
                className="relative origin-top-left"
                style={{
                  width: canvasW,
                  height: canvasH,
                  transform: `scale(${zoom})`,
                }}
              >
                {/* Wing Subtle Etched Labels */}
                <div
                  className="pointer-events-none absolute top-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8E8473]"
                  style={{ left: PAD_X + 6 }}
                >
                  Ala Politica · Ideologia · Rivendicazioni
                </div>
                {industrialNodes.length > 0 && (
                  <div
                    className="pointer-events-none absolute top-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7D95AE]"
                    style={{ left: PAD_X + industrialMinCol * COL_W + 6 }}
                  >
                    Ala Industriale · Esercito · Ricerca · Marina · Aviazione
                  </div>
                )}
                {freedomNodes.length > 0 && (
                  <div
                    className="pointer-events-none absolute top-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#6EE7B7]"
                    style={{ left: PAD_X + freedomMinCol * COL_W + 6 }}
                  >
                    Ala Libertà · Autonomia &amp; Emancipazione
                  </div>
                )}

                {/* Orthogonal Connector Lines + Mutual Exclusion Arrows SVG */}
                <svg
                  width={canvasW}
                  height={canvasH}
                  className="pointer-events-none absolute inset-0"
                  aria-hidden="true"
                >
                  {/* Subtle wing dividers */}
                  {dividerX !== null && (
                    <line
                      x1={dividerX}
                      y1={14}
                      x2={dividerX}
                      y2={canvasH - 18}
                      stroke="#2B2924"
                      strokeWidth="1.5"
                      strokeDasharray="6 6"
                    />
                  )}
                  {freedomDividerX !== null && (
                    <line
                      x1={freedomDividerX}
                      y1={14}
                      x2={freedomDividerX}
                      y2={canvasH - 18}
                      stroke="#233B31"
                      strokeWidth="1.5"
                      strokeDasharray="6 6"
                    />
                  )}

                  {/* Parent -> Child Orthogonal Connectors */}
                  {nodes.map((node) =>
                    node.prerequisites.map((preId) => {
                      const pre = nodeById[preId];
                      if (!pre) return null;
                      const p1 = nodePos(pre);
                      const p2 = nodePos(node);
                      const x1 = p1.x + NODE_W / 2;
                      const y1 = p1.y + NODE_H - 2;
                      const x2 = p2.x + NODE_W / 2;
                      const y2 = p2.y + 4;
                      const midY = Math.round((y1 + y2) / 2);

                      const preDone = player.completedFocusIds.includes(pre.id);
                      const nodeDone = player.completedFocusIds.includes(node.id);
                      const nodeActive = player.activeFocus?.focusId === node.id;

                      const stroke =
                        preDone && nodeDone
                          ? '#47B580'
                          : nodeActive
                            ? '#E5C068'
                            : preDone
                              ? '#829AB1'
                              : '#414952';

                      return (
                        <path
                          key={`${pre.id}->${node.id}`}
                          d={`M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`}
                          fill="none"
                          stroke={stroke}
                          strokeWidth={preDone ? 2.1 : 1.5}
                        />
                      );
                    })
                  )}

                  {/* HOI4-Style Mutually Exclusive Horizontal Split Arrows ◄ ✕ ► */}
                  {mutualExclusionPairs.map(({ left, right, midX, midY }) => {
                    const leftDone =
                      player.completedFocusIds.includes(left.id) ||
                      player.activeFocus?.focusId === left.id;
                    const rightDone =
                      player.completedFocusIds.includes(right.id) ||
                      player.activeFocus?.focusId === right.id;

                    const leftColor = rightDone ? '#991B1B' : leftDone ? '#34D399' : '#65A30D';
                    const rightColor = leftDone ? '#991B1B' : rightDone ? '#34D399' : '#DC2626';

                    return (
                      <g key={`mex_${left.id}_${right.id}`}>
                        {/* Left pointing half-arrow */}
                        <path
                          d={`M ${midX - 2} ${midY} L ${midX - 10} ${midY} M ${midX - 7} ${midY - 3} L ${midX - 11} ${midY} L ${midX - 7} ${midY + 3}`}
                          fill="none"
                          stroke={leftColor}
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {/* Right pointing half-arrow */}
                        <path
                          d={`M ${midX + 2} ${midY} L ${midX + 10} ${midY} M ${midX + 7} ${midY - 3} L ${midX + 11} ${midY} L ${midX + 7} ${midY + 3}`}
                          fill="none"
                          stroke={rightColor}
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {/* Central split diamond */}
                        <rect
                          x={midX - 2.5}
                          y={midY - 2.5}
                          width="5"
                          height="5"
                          transform={`rotate(45 ${midX} ${midY})`}
                          fill="#1B1D20"
                          stroke="#9C8A65"
                          strokeWidth="1.1"
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* HOI4 Medallion + Beveled Nameplate Nodes */}
                {nodes.map((node) => {
                  const pos = nodePos(node);
                  const avail = getFocusAvailability(campaign, node);
                  const isSelected = selectedNode?.id === node.id;
                  const isActive = avail.status === 'active' && player.activeFocus?.focusId === node.id;
                  const progressPct =
                    isActive && player.activeFocus
                      ? Math.min(
                          100,
                          Math.round(
                            (player.activeFocus.daysProgress / Math.max(1, player.activeFocus.daysTotal)) *
                              100
                          )
                        )
                      : 0;

                  const plateClass =
                    avail.status === 'completed'
                      ? 'border-[#47B580] bg-gradient-to-b from-[#1E3B2E] to-[#13261E] text-[#C6F6D5]'
                      : avail.status === 'active'
                        ? 'border-[#E5C068] bg-gradient-to-b from-[#493818] to-[#2C210D] text-[#FEF08A]'
                        : avail.status === 'available'
                          ? node.row === 0
                            ? 'border-[#6482A3] bg-gradient-to-b from-[#2E465E] to-[#1D2D3E] text-[#F1F5F9] hover:border-[#E5C068]'
                            : 'border-[#506378] bg-gradient-to-b from-[#243140] to-[#18212B] text-[#E6ECF2] hover:border-[#E5C068]'
                          : 'border-[#33373D] bg-gradient-to-b from-[#1F2226] to-[#15171A] text-[#858D98] hover:border-[#555B64]';

                  return (
                    <button
                      key={node.id}
                      type="button"
                      data-testid={`focus-node-${node.id}`}
                      onClick={() => setSelectedId(node.id)}
                      onDoubleClick={() => {
                        if (avail.status === 'available') {
                          onStartFocus(node.id);
                        }
                      }}
                      title={`${node.title} (${node.daysRequired}g) — Doppio clic per avviare se disponibile`}
                      style={{
                        left: pos.x,
                        top: pos.y,
                        width: NODE_W,
                        height: NODE_H,
                      }}
                      className={`group absolute flex cursor-pointer flex-col items-center focus:outline-none ${
                        isSelected ? 'z-20' : 'z-10'
                      }`}
                    >
                      {/* Circular Medallion sitting directly above nameplate */}
                      <div className="relative z-10 -mb-2 transition-transform duration-150 group-hover:scale-105">
                        <MedallionBadge
                          node={node}
                          status={avail.status}
                          isSelected={isSelected}
                          progressPct={progressPct}
                        />
                      </div>

                      {/* Beveled Dark Metallic Nameplate Banner */}
                      <div
                        className={`relative flex w-full flex-col items-center justify-center rounded-[4px] border px-1.5 pt-2.5 pb-1 text-center shadow-[0_4px_12px_rgba(0,0,0,0.65)] transition-colors ${plateClass} ${
                          isSelected ? 'ring-1 ring-[#F5D57A]' : ''
                        }`}
                      >
                        <span className="line-clamp-2 w-full text-[10.5px] font-semibold leading-[1.2] tracking-tight">
                          {node.title}
                        </span>
                        <span className="mt-0.5 font-mono text-[9px] opacity-80 tabular-nums">
                          {isActive && player.activeFocus
                            ? `${player.activeFocus.daysProgress}/${player.activeFocus.daysTotal}g`
                            : avail.status === 'completed'
                              ? 'Completato'
                              : `${node.daysRequired}g`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            </div>

            {/* Pinned Bottom-Left Legend Strip */}
            <div className="pointer-events-none absolute bottom-2.5 left-3 z-20 inline-flex flex-wrap items-center gap-x-4 gap-y-1 border border-[#343028] bg-[#121316]/94 px-3 py-1.5 text-[10.5px] text-[#B8B0A0]">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#6482A3]" />
                Disponibile (doppio clic avvia)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#E5C068]" />
                In corso
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#47B580]" />
                Completato
              </span>
              <span className="flex items-center gap-1.5">
                <span className="font-mono text-[#DC2626]">◄◆►</span>
                Mutuamente esclusivo
              </span>
              <span className="hidden text-[#8B8477] sm:inline">Trascina per esplorare</span>
            </div>
          </div>

          {/* RIGHT SIDE BRIEFING INSPECTOR (Matching Dark Iron + Brass Palette) */}
          {selectedNode && selectedAvail && (
            <aside className="flex w-full shrink-0 flex-col border-t border-[#3A342A] bg-[#17181B] p-4 lg:w-[320px] lg:border-t-0 lg:border-l">
              <div className="flex items-center gap-3 border-b border-[#2C2822] pb-3">
                <MedallionBadge
                  node={selectedNode}
                  status={selectedAvail.status}
                  isSelected={true}
                  progressPct={
                    selectedAvail.status === 'active' && player.activeFocus
                      ? Math.round(
                          (player.activeFocus.daysProgress /
                            Math.max(1, player.activeFocus.daysTotal)) *
                            100
                        )
                      : 0
                  }
                />
                <div className="min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#C8A86B]">
                    {selectedNode.category === 'political'
                      ? 'Ala Politica'
                      : selectedNode.category === 'freedom'
                        ? 'Ala Libertà & Autonomia'
                        : 'Ala Industriale'}{' '}
                    · {selectedNode.branchLabel}
                  </span>
                  <h3 className="mt-0.5 font-serif text-lg font-semibold leading-snug text-[#F5EFE4]">
                    {selectedNode.title}
                  </h3>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-[#A9A091]">
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-[#E5C068]" />
                  Durata: {selectedNode.daysRequired} giorni
                </span>
                <span
                  className={`font-semibold ${
                    selectedAvail.status === 'completed'
                      ? 'text-[#6EE7B7]'
                      : selectedAvail.status === 'active'
                        ? 'text-[#FDE68A]'
                        : selectedAvail.status === 'available'
                          ? 'text-[#93C5FD]'
                          : 'text-[#8B8F96]'
                  }`}
                >
                  {selectedAvail.status === 'completed'
                    ? 'Completato'
                    : selectedAvail.status === 'active'
                      ? 'In corso'
                      : selectedAvail.status === 'available'
                        ? 'Pronto'
                        : selectedAvail.status === 'blocked'
                          ? 'Escluso'
                          : 'Bloccato'}
                </span>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-[#CFC8BC]">
                {selectedNode.description}
              </p>

              {(selectedNode.partyRef || selectedNode.exponentRef) && (
                <div className="mt-3 border border-[#2F2B24] bg-[#121316] px-3 py-2 text-[11px] text-[#BFB6A7]">
                  {selectedNode.partyRef && (
                    <div>
                      Partito: <strong className="text-[#F5EFE4]">{selectedNode.partyRef}</strong>
                    </div>
                  )}
                  {selectedNode.exponentRef && (
                    <div className="mt-0.5">
                      Guida: <strong className="text-[#F5EFE4]">{selectedNode.exponentRef}</strong>
                    </div>
                  )}
                </div>
              )}

              {/* Effects List */}
              <div className="mt-3.5 flex-1 overflow-y-auto border-t border-[#2A2721] pt-3">
                <h4 className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#A89C89]">
                  Effetti al Completamento
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {selectedNode.effects.politicalPower ? (
                    <li className="text-[#F5D57A]">
                      +{selectedNode.effects.politicalPower} Potere Politico
                    </li>
                  ) : null}
                  {selectedNode.effects.stability ? (
                    <li
                      className={
                        selectedNode.effects.stability > 0 ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'
                      }
                    >
                      {selectedNode.effects.stability > 0 ? '+' : ''}
                      {selectedNode.effects.stability}% Stabilità
                    </li>
                  ) : null}
                  {selectedNode.effects.warSupport ? (
                    <li
                      className={
                        selectedNode.effects.warSupport > 0 ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'
                      }
                    >
                      {selectedNode.effects.warSupport > 0 ? '+' : ''}
                      {selectedNode.effects.warSupport}% Supporto Bellico
                    </li>
                  ) : null}
                  {selectedNode.effects.ideologyShift ? (
                    <li className="text-[#93C5FD]">
                      +{selectedNode.effects.ideologyShift.amount}% Consenso{' '}
                      {IDEOLOGY_FAMILY_LABELS[selectedNode.effects.ideologyShift.family]}
                    </li>
                  ) : null}
                  {selectedNode.effects.setRulingIdeology ? (
                    <li className="font-semibold text-[#FDE68A]">
                      Nuovo Governo:{' '}
                      {IDEOLOGY_FAMILY_LABELS[selectedNode.effects.setRulingIdeology]}
                    </li>
                  ) : null}
                  {selectedNode.effects.civilianFactories ? (
                    <li className="text-[#6EE7B7]">
                      +{selectedNode.effects.civilianFactories} Fabbriche Civili
                    </li>
                  ) : null}
                  {selectedNode.effects.militaryFactories ? (
                    <li className="text-[#6EE7B7]">
                      +{selectedNode.effects.militaryFactories} Fabbriche Militari
                    </li>
                  ) : null}
                  {selectedNode.effects.infrastructure ? (
                    <li className="text-[#6EE7B7]">
                      +{selectedNode.effects.infrastructure} Infrastruttura
                    </li>
                  ) : null}
                  {selectedNode.effects.extraResearchSlot ? (
                    <li className="font-semibold text-[#7DD3FC]">
                      +{selectedNode.effects.extraResearchSlot} Slot Ricerca Permanente
                    </li>
                  ) : null}
                  {selectedNode.effects.researchSpeedBonus ? (
                    <li className="text-[#7DD3FC]">
                      +{Math.round(selectedNode.effects.researchSpeedBonus * 100)}% Velocità Ricerca
                    </li>
                  ) : null}
                  {selectedNode.effects.manpowerRateBonus ? (
                    <li className="text-[#6EE7B7]">
                      +{(selectedNode.effects.manpowerRateBonus * 100).toFixed(1)}% Popolazione Reclutabile
                    </li>
                  ) : null}
                  {selectedNode.effects.militaryAttackBonus ? (
                    <li className="text-[#FDE68A]">
                      +{Math.round(selectedNode.effects.militaryAttackBonus * 100)}% Attacco Militare
                    </li>
                  ) : null}
                  {selectedNode.effects.militaryDefenseBonus ? (
                    <li className="text-[#7DD3FC]">
                      +{Math.round(selectedNode.effects.militaryDefenseBonus * 100)}% Difesa Militare
                    </li>
                  ) : null}
                  {selectedNode.effects.justificationSpeedBonus ? (
                    <li className="text-[#FDE68A]">
                      -{Math.round(selectedNode.effects.justificationSpeedBonus * 100)}% Giorni Giustificazione
                    </li>
                  ) : null}
                  {selectedNode.effects.freeDivisions ? (
                    <li className="text-[#6EE7B7]">
                      +{selectedNode.effects.freeDivisions} Divisioni Pronte al Fronte
                    </li>
                  ) : null}
                  {selectedNode.effects.navalDockyards ? (
                    <li className="text-[#7DD3FC]">
                      +{selectedNode.effects.navalDockyards} Cantieri Navali
                    </li>
                  ) : null}
                  {selectedNode.effects.navalShips ? (
                    <li className="text-[#7DD3FC]">
                      +{selectedNode.effects.navalShips} Navi da Guerra &amp; Trasporti
                    </li>
                  ) : null}
                  {selectedNode.effects.navalAttackBonus ? (
                    <li className="text-[#7DD3FC]">
                      +{Math.round(selectedNode.effects.navalAttackBonus * 100)}% Potenza Navale
                    </li>
                  ) : null}
                  {selectedNode.effects.autonomyDelta ? (
                    <li className="font-semibold text-[#6EE7B7]">
                      {selectedNode.effects.autonomyDelta > 0 ? '+' : ''}
                      {selectedNode.effects.autonomyDelta} Autonomia Nazionale (Stato Fantoccio)
                    </li>
                  ) : null}
                  {selectedNode.effects.declareIndependence ? (
                    <li className="font-semibold text-[#34D399]">
                      Proclama l’Indipendenza Sovrana (scioglie lo Stato Fantoccio)
                    </li>
                  ) : null}
                  {selectedNode.effects.grantHistoricalClaims ? (
                    <li className="font-semibold text-[#F59E0B]">
                      Attiva Rivendicazioni Territoriali Storiche su regioni contese
                    </li>
                  ) : null}
                  {selectedNode.effects.grantBorderClaimsCount ? (
                    <li className="font-semibold text-[#F59E0B]">
                      Genera +{selectedNode.effects.grantBorderClaimsCount} Rivendicazioni su settori regionali di confine
                    </li>
                  ) : null}
                  {selectedNode.effects.puppetLoyaltyBonus ? (
                    <li className="text-[#7DD3FC]">
                      -{selectedNode.effects.puppetLoyaltyBonus} Autonomia su tutti i tuoi Stati Fantoccio
                    </li>
                  ) : null}
                </ul>
              </div>

              {/* Action Footer */}
              <div className="mt-3 border-t border-[#2C2822] pt-3">
                {selectedAvail.status === 'available' ? (
                  <button
                    type="button"
                    data-testid="start-focus-btn"
                    onClick={() => onStartFocus(selectedNode.id)}
                    className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 border border-[#DFB963] bg-gradient-to-b from-[#D2A445] to-[#B0832A] text-sm font-semibold text-[#110E08] shadow hover:from-[#DFB356] hover:to-[#BF9134]"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Avvia Focus ({selectedNode.daysRequired}g)</span>
                  </button>
                ) : (
                  <div className="border border-[#2E2B25] bg-[#121316] px-3 py-2.5 text-center text-xs text-[#9C9486]">
                    {selectedAvail.status === 'active' && player.activeFocus
                      ? `In progresso: ${player.activeFocus.daysProgress} / ${player.activeFocus.daysTotal} giorni`
                      : selectedAvail.status === 'completed'
                        ? 'Focus già completato.'
                        : selectedAvail.reason ?? 'Requisiti non ancora soddisfatti.'}
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
