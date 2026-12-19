import React, { useMemo, useRef, useState } from 'react';
import { Crosshair, Minus, Plus, RotateCcw, Shield, Swords } from 'lucide-react';
import { IDEOLOGY_FAMILY_LABELS, RegionId } from '../../data/types';
import {
  ArmyUnit,
  CampaignState,
  IDEOLOGY_COLORS,
  MapLensMode,
  NationRuntimeState,
  POSITIONING_LABELS,
  ProvinceTile,
  TERRAIN_LABELS,
  THEATER_LABELS,
  THEATER_VIEWBOXES,
} from '../../game/gameTypes';
import { getTerritorialPositioning } from '../../game/worldGeoData';
import { findProvincePath, isAtWarWith } from '../../game/gameEngine';
import {
  getCachedEraOutlinePaths,
  getCachedTheaterBackgroundPath,
  MAP_HEIGHT,
  MAP_WIDTH,
  projectMapLonLat,
} from '../../game/worldMapGeometry';
import { getSubIdeologySpec } from '../../game/ideologySystem';
import { formatContinentsSummary } from '../../game/customScenario';
import { NationFlag } from './NationFlag';

interface WorldWarMapProps {
  campaign: CampaignState;
  selectedNationSlug: string | null;
  selectedArmyId: string | null;
  lensMode: MapLensMode;
  highlightedProvinceIds?: Set<string> | null;
  highlightedEmpireName?: string | null;
  onClearEmpireHighlight?: () => void;
  onOpenEmpiresPanel?: () => void;
  onChangeLensMode: (mode: MapLensMode) => void;
  onSelectNation: (slug: string) => void;
  onSelectArmy: (armyId: string | null) => void;
  onOrderArmyMove: (armyId: string, targetProvinceId: string) => void;
  onAutoAdvanceArmies: () => void;
}

interface ViewportPreset {
  id: 'world' | 'balcani' | RegionId;
  label: string;
  viewBox: [number, number, number, number]; // [x, y, w, h] on 1200 x 600
}

const REGION_PRESETS: ViewportPreset[] = [
  { id: 'world', label: 'Mondo', viewBox: [0, 0, MAP_WIDTH, MAP_HEIGHT] },
  { id: 'europa', label: 'Europa', viewBox: [545, 76, 225, 165] },
  { id: 'balcani', label: 'Italia & Balcani', viewBox: [612, 134, 108, 76] },
  { id: 'africa', label: 'Africa', viewBox: [500, 185, 290, 325] },
  { id: 'asia', label: 'Asia', viewBox: [690, 68, 455, 330] },
  { id: 'americhe', label: 'Americhe', viewBox: [45, 50, 450, 510] },
  { id: 'oceania', label: 'Oceania', viewBox: [910, 340, 275, 220] },
];

const MICROSTATE_SLUGS = new Set([
  'san-marino',
  'citta-del-vaticano',
  'monaco',
  'liechtenstein',
  'andorra',
]);

// Enclaves & small states that must paint AFTER larger surrounding neighbors in SVG z-order
const TOP_PAINT_SLUGS = new Set([
  ...MICROSTATE_SLUGS,
  'malta',
  'lussemburgo',
  'singapore',
  'brunei',
  'lesotho',
  'eswatini',
  'gambia',
  'bahrain',
  'qatar',
  'kuwait',
  'mandato-di-palestina',
  'israele',
  'palestina',
]);

function getProvinceFillColor(
  prov: ProvinceTile,
  owner: NationRuntimeState | undefined,
  campaign: CampaignState,
  lensMode: MapLensMode
): string {
  if (!owner) return '#27384B';
  if (lensMode === 'ideology') {
    return getSubIdeologySpec(owner.subIdeology).color || IDEOLOGY_COLORS[owner.rulingIdeology] || '#64748B';
  }
  if (lensMode === 'strength') {
    if (owner.powerScore >= 82) return '#C53030';
    if (owner.powerScore >= 65) return '#D96B27';
    if (owner.powerScore >= 45) return '#C6922C';
    if (owner.powerScore >= 28) return '#3B6FA8';
    return '#475569';
  }
  // Authentic HoI4 cartographic political color!
  if (prov.ownerSlug === campaign.playerSlug) {
    return owner.mapColor || '#4E8F5B';
  }
  if (isAtWarWith(campaign, campaign.playerSlug, prov.ownerSlug)) {
    return '#9E2A2B';
  }
  return owner.mapColor || '#546E85';
}

export function WorldWarMap({
  campaign,
  selectedNationSlug,
  selectedArmyId,
  lensMode,
  highlightedProvinceIds,
  highlightedEmpireName,
  onClearEmpireHighlight,
  onOpenEmpiresPanel,
  onChangeLensMode,
  onSelectNation,
  onSelectArmy,
  onOrderArmyMove,
  onAutoAdvanceArmies,
}: WorldWarMapProps) {
  // Start focused on the active Regional Theater (or Europe/World in full-world mode)
  const defaultViewBox = useMemo<[number, number, number, number]>(() => {
    if (campaign.theater && campaign.theater !== 'world') {
      return THEATER_VIEWBOXES[campaign.theater];
    }
    const pReg = campaign.nations[campaign.playerSlug]?.region;
    if (pReg === 'europa') return REGION_PRESETS[1].viewBox;
    return REGION_PRESETS[0].viewBox;
  }, [campaign.id]); // Only on new campaign

  const [activeRegion, setActiveRegion] = useState<ViewportPreset['id']>(() =>
    campaign.theater === 'world' && campaign.nations[campaign.playerSlug]?.region === 'europa'
      ? 'europa'
      : 'world'
  );
  const [viewBox, setViewBox] = useState<[number, number, number, number]>(defaultViewBox);
  const [hoveredProvId, setHoveredProvId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    startVb: [number, number, number, number];
    moved: boolean;
  } | null>(null);

  const player = campaign.nations[campaign.playerSlug];
  // Paint larger nations first, then small enclaves, then microstates LAST so Andorra & enclaves sit on top of neighbors
  const provincesList = useMemo(() => {
    return Object.values(campaign.provinces).sort((a, b) => {
      const rank = (slug: string) =>
        MICROSTATE_SLUGS.has(slug) ? 2 : TOP_PAINT_SLUGS.has(slug) ? 1 : 0;
      const diff = rank(a.ownerSlug) - rank(b.ownerSlug);
      if (diff !== 0) return diff;
      return a.id.localeCompare(b.id);
    });
  }, [campaign.provinces]);
  const microstateProvinces = useMemo(
    () => provincesList.filter((p) => MICROSTATE_SLUGS.has(p.ownerSlug)),
    [provincesList]
  );
  const selectedArmy: ArmyUnit | null = useMemo(
    () => (selectedArmyId ? campaign.armies.find((a) => a.id === selectedArmyId) ?? null : null),
    [campaign.armies, selectedArmyId]
  );

  // Highlight provinces reachable in 1 step or by war path when an army is selected
  const reachablePreviewSet = useMemo(() => {
    const set = new Set<string>();
    if (!selectedArmy) return set;
    const curr = campaign.provinces[selectedArmy.provinceId];
    if (!curr) return set;
    for (const nid of curr.neighbors) {
      const np = campaign.provinces[nid];
      if (!np) continue;
      if (
        np.ownerSlug === selectedArmy.ownerSlug ||
        np.controllerSlug === selectedArmy.ownerSlug ||
        isAtWarWith(campaign, selectedArmy.ownerSlug, np.controllerSlug) ||
        isAtWarWith(campaign, selectedArmy.ownerSlug, np.ownerSlug)
      ) {
        set.add(nid);
      }
    }
    return set;
  }, [campaign, selectedArmy]);

  // Compute dynamic label centers per active nation based on its owned provinces
  const nationLabelAnchors = useMemo(() => {
    const anchors: { nation: NationRuntimeState; x: number; y: number; provCount: number }[] = [];
    const byOwner: Record<string, ProvinceTile[]> = {};
    for (const p of provincesList) {
      if (!byOwner[p.ownerSlug]) byOwner[p.ownerSlug] = [];
      byOwner[p.ownerSlug].push(p);
    }
    for (const [slug, provs] of Object.entries(byOwner)) {
      const nation = campaign.nations[slug];
      if (!nation || nation.annexedBy) continue;
      const cap = provs.find((p) => p.isCapital) ?? provs[0];
      anchors.push({
        nation,
        x: cap.center[0],
        y: cap.center[1],
        provCount: provs.length,
      });
    }
    return anchors;
  }, [campaign.nations, provincesList]);

  const customCacheSuffix = useMemo(
    () =>
      campaign.customContinents && campaign.customContinents.length > 0
        ? [...campaign.customContinents].sort().join('+')
        : undefined,
    [campaign.customContinents]
  );

  // Crisp exterior border paths for nations whose historical borders haven't been redrawn by treaties
  const intactNationOutlines = useMemo(() => {
    if (campaign.theater === 'custom') return [];
    const cached = getCachedEraOutlinePaths(
      campaign.era,
      campaign.theater ?? 'world',
      customCacheSuffix
    );
    if (!cached) return [];
    const changedOwners = new Set<string>();
    for (const p of provincesList) {
      if (p.ownerSlug !== p.originalSlug) {
        changedOwners.add(p.ownerSlug);
        changedOwners.add(p.originalSlug);
      }
    }
    const list: { slug: string; d: string }[] = [];
    for (const [slug, d] of Object.entries(cached)) {
      if (!d || changedOwners.has(slug)) continue;
      const nation = campaign.nations[slug];
      if (!nation || nation.annexedBy) continue;
      list.push({ slug, d });
    }
    return list;
  }, [campaign.era, campaign.theater, customCacheSuffix, campaign.nations, provincesList]);

  const backgroundLandPath = useMemo(
    () =>
      campaign.theater && campaign.theater !== 'world'
        ? getCachedTheaterBackgroundPath(campaign.era, campaign.theater, customCacheSuffix)
        : '',
    [campaign.era, campaign.theater, customCacheSuffix]
  );

  // Group armies by provinceId for clean counter stacking
  const armiesByProvince = useMemo(() => {
    const map: Record<string, ArmyUnit[]> = {};
    for (const a of campaign.armies) {
      if (!map[a.provinceId]) map[a.provinceId] = [];
      map[a.provinceId].push(a);
    }
    return map;
  }, [campaign.armies]);

  const hoveredProv = hoveredProvId ? campaign.provinces[hoveredProvId] : null;
  const hoveredOwner = hoveredProv ? campaign.nations[hoveredProv.ownerSlug] : null;
  const hoveredController = hoveredProv ? campaign.nations[hoveredProv.controllerSlug] : null;

  const zoomScale = MAP_WIDTH / viewBox[2];
  const isRegionalTheater = Boolean(
    campaign.theater &&
      campaign.theater !== 'world' &&
      !(campaign.theater === 'custom' && (campaign.customContinents?.length ?? 7) >= 5)
  );
  const effectiveZoom = isRegionalTheater ? zoomScale * 2.8 : zoomScale;
  const equatorY = projectMapLonLat(
    0,
    0,
    campaign.theater ?? 'world',
    campaign.customGeoBounds
  )[1];
  const playerAtWar = campaign.wars.some(
    (w) =>
      (w.attackers ?? [w.attackerSlug]).includes(player.slug) ||
      (w.defenders ?? [w.defenderSlug]).includes(player.slug)
  );

  const handlePreset = (preset: ViewportPreset) => {
    setActiveRegion(preset.id);
    setViewBox(preset.viewBox);
  };

  const handleZoom = (factor: number) => {
    setViewBox(([vx, vy, vw, vh]) => {
      const nextW = Math.max(85, Math.min(MAP_WIDTH, vw * factor));
      const nextH = nextW / 2;
      const cx = vx + vw / 2;
      const cy = vy + vh / 2;
      const nextX = Math.max(0, Math.min(MAP_WIDTH - nextW, cx - nextW / 2));
      const nextY = Math.max(0, Math.min(MAP_HEIGHT - nextH, cy - nextH / 2));
      return [nextX, nextY, nextW, nextH];
    });
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    handleZoom(e.deltaY > 0 ? 1.18 : 0.84);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startVb: viewBox,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragStartRef.current;
    if (!drag || !svgRef.current) return;
    const dxPx = e.clientX - drag.clientX;
    const dyPx = e.clientY - drag.clientY;
    if (!drag.moved && Math.hypot(dxPx, dyPx) < 6) return;
    drag.moved = true;
    setIsDragging(true);

    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = drag.startVb[2] / Math.max(1, rect.width);
    const scaleY = drag.startVb[3] / Math.max(1, rect.height);
    const nextX = Math.max(
      0,
      Math.min(MAP_WIDTH - drag.startVb[2], drag.startVb[0] - dxPx * scaleX)
    );
    const nextY = Math.max(
      0,
      Math.min(MAP_HEIGHT - drag.startVb[3], drag.startVb[1] - dyPx * scaleY)
    );
    setViewBox([nextX, nextY, drag.startVb[2], drag.startVb[3]]);
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
    if (isDragging) {
      window.setTimeout(() => setIsDragging(false), 30);
    }
  };

  const handleProvinceClick = (prov: ProvinceTile) => {
    if (isDragging) return;

    // If a player army is selected, try ordering it to march to this province!
    if (selectedArmy) {
      const path = findProvincePath(
        campaign,
        selectedArmy.ownerSlug,
        selectedArmy.provinceId,
        prov.id
      );
      if (path.length > 0) {
        onOrderArmyMove(selectedArmy.id, prov.id);
        return;
      }
      // Clicked own province with another army? Switch selection
      const ownArmyHere = campaign.armies.find(
        (a) => a.ownerSlug === player.slug && a.provinceId === prov.id
      );
      if (ownArmyHere) {
        onSelectArmy(ownArmyHere.id);
        return;
      }
      // Otherwise clear army selection and inspect clicked foreign nation
      onSelectArmy(null);
      if (prov.ownerSlug !== player.slug) {
        onSelectNation(prov.ownerSlug);
      }
      return;
    }

    // No army selected: clicking own province with army selects that army; clicking foreign opens Diplomacy!
    if (prov.ownerSlug === player.slug || prov.controllerSlug === player.slug) {
      const ownArmyHere = campaign.armies.find(
        (a) => a.ownerSlug === player.slug && a.provinceId === prov.id
      );
      if (ownArmyHere) {
        onSelectArmy(ownArmyHere.id);
        return;
      }
    }
    onSelectNation(prov.ownerSlug);
  };

  // Focus camera on a chosen diplomacy nation when selected from dropdown
  const handleDropdownSelect = (slug: string) => {
    onSelectArmy(null);
    onSelectNation(slug);
    const anchor = nationLabelAnchors.find((a) => a.nation.slug === slug);
    if (anchor) {
      const w = Math.min(viewBox[2], 260);
      const h = w / 2;
      const nx = Math.max(0, Math.min(MAP_WIDTH - w, anchor.x - w / 2));
      const ny = Math.max(0, Math.min(MAP_HEIGHT - h, anchor.y - h / 2));
      setViewBox([nx, ny, w, h]);
    }
  };

  return (
    <div
      data-testid="world-war-map"
      className="relative h-full w-full overflow-hidden bg-[#0A1624] select-none"
    >
      <svg
        ref={svgRef}
        viewBox={`${viewBox[0]} ${viewBox[1]} ${viewBox[2]} ${viewBox[3]}`}
        role="img"
        aria-label="Mappa Strategica Mondiale con confini realistici e appezzamenti di terreno"
        className={`h-full w-full ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        preserveAspectRatio="xMidYMid meet"
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <defs>
          {/* Cartographic Ocean Graticule */}
          <pattern id="ocean-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#13263B" strokeWidth="0.45" />
          </pattern>

          {/* Diagonal Occupation Hatch Pattern (Player & Enemy occupation) */}
          <pattern
            id="occupied-player-hatch"
            width="5"
            height="5"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line x1="0" y1="0" x2="0" y2="5" stroke="#F5D57A" strokeWidth="2.1" strokeOpacity="0.88" />
          </pattern>
          <pattern
            id="occupied-enemy-hatch"
            width="5"
            height="5"
            patternTransform="rotate(-45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line x1="0" y1="0" x2="0" y2="5" stroke="#EF4444" strokeWidth="2.1" strokeOpacity="0.85" />
          </pattern>

          <marker
            id="march-arrow-player"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#F5D57A" />
          </marker>
          <marker
            id="march-arrow-enemy"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="4.5"
            markerHeight="4.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#F87171" />
          </marker>
        </defs>

        {/* Deep Naval Ocean Canvas */}
        <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="#0B1929" />
        <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#ocean-grid)" />

        {/* Equator subtle cartographic rule (dynamically positioned for each theater projection) */}
        {equatorY > 10 && equatorY < MAP_HEIGHT - 10 && (
          <line
            x1="0"
            y1={equatorY}
            x2={MAP_WIDTH}
            y2={equatorY}
            stroke="#1C3550"
            strokeWidth="0.65"
            strokeDasharray="4 4"
            style={{ pointerEvents: 'none' }}
          />
        )}

        {/* LAYER 0: Muted non-interactive background landmasses when playing a Regional Theater */}
        {backgroundLandPath && (
          <path
            d={backgroundLandPath}
            fill="#101D2B"
            stroke="#1A2D42"
            strokeWidth={0.55 / Math.pow(zoomScale, 0.55)}
            strokeLinejoin="round"
            style={{ pointerEvents: 'none' }}
          />
        )}

        {/* LAYER 1: Real Natural Earth Clipped Land Provinces ("Appezzamenti di Terreno") */}
        <g>
          {provincesList.map((prov) => {
            const owner = campaign.nations[prov.ownerSlug];
            const isOccupied = prov.controllerSlug !== prov.ownerSlug;
            const isSelectedNation = prov.ownerSlug === selectedNationSlug;
            const isPlayerOwned = prov.ownerSlug === player.slug;
            const isHovered = prov.id === hoveredProvId;
            const isReachable = reachablePreviewSet.has(prov.id);
            const isInSelectedPath = selectedArmy?.path.includes(prov.id) ?? false;

            const fill = getProvinceFillColor(prov, owner, campaign, lensMode);
            const borderRedrawn = prov.ownerSlug !== prov.originalSlug;
            const strokeColor = isHovered
              ? '#FFF5D1'
              : isInSelectedPath
                ? '#F5D57A'
                : isReachable
                  ? '#93C5FD'
                  : isSelectedNation
                    ? '#E2E8F0'
                    : isPlayerOwned
                      ? '#D6B35E'
                      : '#0F1B29';

            const strokeW =
              (isHovered || isInSelectedPath
                ? 1.5
                : borderRedrawn
                  ? 0.9
                  : isSelectedNation || isPlayerOwned
                    ? 0.55
                    : 0.36) / Math.pow(zoomScale, 0.55);

            const strokeOpacity =
              isHovered || isInSelectedPath || isReachable || borderRedrawn
                ? 0.96
                : isSelectedNation || isPlayerOwned
                  ? 0.58
                  : 0.42;

            return (
              <g
                key={prov.id}
                onClick={() => handleProvinceClick(prov)}
                onMouseEnter={() => setHoveredProvId(prov.id)}
                onMouseLeave={() => setHoveredProvId((prev) => (prev === prov.id ? null : prev))}
                style={{ cursor: selectedArmy ? 'crosshair' : 'pointer' }}
                role="button"
                tabIndex={0}
                aria-label={`Appezzamento ${prov.name} (${owner?.name ?? prov.ownerSlug}${isOccupied ? `, occupato da ${campaign.nations[prov.controllerSlug]?.name ?? prov.controllerSlug}` : ''})`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleProvinceClick(prov);
                  }
                }}
              >
                <path
                  d={prov.svgPath}
                  fill={fill}
                  fillOpacity={isHovered ? 0.96 : isSelectedNation || isPlayerOwned ? 0.9 : 0.8}
                  stroke={strokeColor}
                  strokeOpacity={strokeOpacity}
                  strokeWidth={strokeW}
                  strokeLinejoin="round"
                />
                {/* Live Occupation Overlay when troops have conquered this tile during war! */}
                {isOccupied && (
                  <path
                    d={prov.svgPath}
                    fill={
                      prov.controllerSlug === player.slug
                        ? 'url(#occupied-player-hatch)'
                        : 'url(#occupied-enemy-hatch)'
                    }
                    stroke={prov.controllerSlug === player.slug ? '#F5D57A' : '#F87171'}
                    strokeWidth={0.9 / Math.pow(zoomScale, 0.55)}
                    style={{ pointerEvents: 'none' }}
                  />
                )}
              </g>
            );
          })}
        </g>

        {/* LAYER 1A-EMPIRE: Golden Historical Empire Target Borders Overlay (from Imperi Formabili) */}
        {highlightedProvinceIds && highlightedProvinceIds.size > 0 && (
          <g style={{ pointerEvents: 'none' }}>
            {provincesList
              .filter((p) => highlightedProvinceIds.has(p.id))
              .map((prov) => {
                const isHeld =
                  prov.ownerSlug === player.slug || prov.controllerSlug === player.slug;
                return (
                  <path
                    key={`emp_hl_${prov.id}`}
                    d={prov.svgPath}
                    fill={isHeld ? '#34D399' : '#F5D57A'}
                    fillOpacity={isHeld ? 0.22 : 0.32}
                    stroke={isHeld ? '#6EE7B7' : '#FDE68A'}
                    strokeWidth={1.35 / Math.pow(zoomScale, 0.55)}
                    strokeDasharray={`${3.2 / Math.pow(zoomScale, 0.55)} ${2 / Math.pow(zoomScale, 0.55)}`}
                    strokeLinejoin="round"
                  />
                );
              })}
          </g>
        )}

        {/* LAYER 1B: Crisp Outer National Borders (distinguishing countries from internal parcels) */}
        <g style={{ pointerEvents: 'none' }}>
          {intactNationOutlines.map(({ slug, d }) => {
            const isPlayer = slug === player.slug;
            const isSelected = slug === selectedNationSlug;
            return (
              <path
                key={`outline_${slug}`}
                d={d}
                fill="none"
                stroke={isSelected ? '#F8FAFC' : isPlayer ? '#E5C068' : '#060E17'}
                strokeWidth={
                  (isSelected ? 1.55 : isPlayer ? 1.45 : 1.05) / Math.pow(zoomScale, 0.55)
                }
                strokeLinejoin="round"
                strokeOpacity={isSelected || isPlayer ? 0.95 : 0.82}
              />
            );
          })}
        </g>

        {/* LAYER 1C: Dedicated Top-Layer Clickable Hit-Targets for Microstates (Andorra, Monaco, San Marino, Vaticano, Liechtenstein) */}
        <g>
          {microstateProvinces.map((prov) => {
            const owner = campaign.nations[prov.ownerSlug];
            if (!owner || owner.annexedBy) return null;
            const isSelected = prov.ownerSlug === selectedNationSlug;
            const isHovered = prov.id === hoveredProvId;
            const isPlayerOwned = prov.ownerSlug === player.slug;
            const s = 1 / Math.pow(zoomScale, 0.55);
            const pinR = (isHovered || isSelected ? 2.6 : 1.95) * s;
            const hitR = 4.8 * s;

            return (
              <g
                key={`micro_hit_${prov.id}`}
                data-testid={`microstate-${owner.slug}`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleProvinceClick(prov);
                }}
                onMouseEnter={() => setHoveredProvId(prov.id)}
                onMouseLeave={() => setHoveredProvId((prev) => (prev === prov.id ? null : prev))}
                style={{ cursor: selectedArmy ? 'crosshair' : 'pointer' }}
                role="button"
                tabIndex={0}
                aria-label={`Microstato ${owner.name} (${prov.name})`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    handleProvinceClick(prov);
                  }
                }}
              >
                {/* Generous invisible hit circle so Andorra & microstates are effortlessly clickable */}
                <circle cx={prov.center[0]} cy={prov.center[1]} r={hitR} fill="transparent" />
                <circle
                  cx={prov.center[0]}
                  cy={prov.center[1]}
                  r={pinR}
                  fill={getProvinceFillColor(prov, owner, campaign, lensMode)}
                  stroke={isHovered || isSelected ? '#FFF5D1' : isPlayerOwned ? '#E5C068' : '#E2E8F0'}
                  strokeWidth={(isHovered || isSelected ? 1.1 : 0.65) * s}
                  fillOpacity={0.95}
                />
              </g>
            );
          })}
        </g>

        {/* LAYER 2: Active Army March Arrows along Province Paths */}
        <g style={{ pointerEvents: 'none' }}>
          {campaign.armies
            .filter((a) => a.path.length > 0)
            .map((army) => {
              const startProv = campaign.provinces[army.provinceId];
              if (!startProv) return null;
              const pts: [number, number][] = [startProv.center];
              for (const pid of army.path) {
                const p = campaign.provinces[pid];
                if (p) pts.push(p.center);
              }
              if (pts.length < 2) return null;
              const d = pts
                .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt[0]},${pt[1]}`)
                .join(' ');
              const isMine = army.ownerSlug === player.slug;
              return (
                <path
                  key={`path_${army.id}`}
                  d={d}
                  fill="none"
                  stroke={isMine ? '#F5D57A' : '#F87171'}
                  strokeWidth={(isMine ? 2.1 : 1.5) / Math.pow(zoomScale, 0.6)}
                  strokeDasharray={`${4 / Math.pow(zoomScale, 0.5)} ${2.5 / Math.pow(zoomScale, 0.5)}`}
                  markerEnd={isMine ? 'url(#march-arrow-player)' : 'url(#march-arrow-enemy)'}
                />
              );
            })}
        </g>

        {/* LAYER 3: Nation Labels & Province Sub-Names (Non-Interactive, zero-overlap vertical bands) */}
        <g style={{ pointerEvents: 'none' }}>
          {nationLabelAnchors.map(({ nation, x, y, provCount }) => {
            const isPlayer = nation.slug === player.slug;
            const isSelected = nation.slug === selectedNationSlug;
            const isWarEnemy = isAtWarWith(campaign, player.slug, nation.slug);
            const isMicrostate =
              MICROSTATE_SLUGS.has(nation.slug) || (nation.powerScore < 20 && provCount === 1);

            const showLabel = isMicrostate
              ? isPlayer || isSelected || isWarEnemy || effectiveZoom >= 12
              : isPlayer ||
                isSelected ||
                isWarEnemy ||
                isRegionalTheater ||
                effectiveZoom >= 4.2 ||
                (effectiveZoom >= 2.2 && (nation.powerScore >= 40 || provCount >= 2)) ||
                (effectiveZoom < 2.2 && (nation.powerScore >= 62 || provCount >= 4));

            if (!showLabel) return null;
            const fontSize =
              (isRegionalTheater
                ? isPlayer || nation.powerScore >= 65
                  ? 11
                  : 9
                : isPlayer || nation.powerScore >= 75
                  ? 9.5
                  : 7.6) / Math.pow(zoomScale, 0.62);

            return (
              <text
                key={`lbl_${nation.slug}`}
                x={x}
                y={y - (isRegionalTheater ? 10.5 : 9.2) / Math.pow(zoomScale, 0.65)}
                textAnchor="middle"
                fill={isPlayer ? '#FFF4CC' : isWarEnemy ? '#FECACA' : '#E8EEF5'}
                fontSize={fontSize}
                fontWeight={isPlayer || isSelected || nation.powerScore >= 70 ? 700 : 500}
                letterSpacing={0.3 / Math.pow(zoomScale, 0.5)}
                style={{
                  paintOrder: 'stroke',
                  stroke: '#07111C',
                  strokeWidth: 2.4 / Math.pow(zoomScale, 0.62),
                }}
              >
                {nation.name}
              </text>
            );
          })}

          {/* Province Sub-Names when zoomed into a theater (sits cleanly BELOW army counters) */}
          {effectiveZoom >= 6.2 &&
            provincesList.map((prov) => {
              const owner = campaign.nations[prov.ownerSlug];
              if (
                owner &&
                (MICROSTATE_SLUGS.has(owner.slug) || owner.powerScore < 20) &&
                effectiveZoom < 12
              ) {
                return null;
              }
              return (
                <text
                  key={`plbl_${prov.id}`}
                  x={prov.center[0]}
                  y={prov.center[1] + 9.4 / Math.pow(zoomScale, 0.65)}
                  textAnchor="middle"
                  fill="#C4D3E3"
                  fillOpacity="0.88"
                  fontSize={5.0 / Math.pow(zoomScale, 0.62)}
                  style={{
                    paintOrder: 'stroke',
                    stroke: '#071019',
                    strokeWidth: 1.4 / Math.pow(zoomScale, 0.62),
                  }}
                >
                  {prov.name.split(' (')[0]}
                </text>
              );
            })}
        </g>

        {/* LAYER 4: Physical On-Map Army Counters (HoI4 NATO-style Division Chits) */}
        <g>
          {Object.entries(armiesByProvince).map(([provId, unitList]) => {
            const prov = campaign.provinces[provId];
            if (!prov) return null;

            return unitList.map((army, idx) => {
              const isMine = army.ownerSlug === player.slug;
              const isEnemy = isAtWarWith(campaign, player.slug, army.ownerSlug);
              const isSelected = army.id === selectedArmyId;
              const owner = campaign.nations[army.ownerSlug];
              // Suppress microstate neutral counters at low/mid zoom to keep Europe & Balkans crisp
              if (
                !isMine &&
                !isEnemy &&
                (MICROSTATE_SLUGS.has(army.ownerSlug) ||
                  (army.divisions <= 2 && (owner?.powerScore ?? 0) < 22)) &&
                zoomScale < 15
              ) {
                return null;
              }
              // Show player armies, warring armies, all armies in enlarged regional theaters, and major armies in world mode
              if (!isMine && !isEnemy && !isRegionalTheater && zoomScale < 3.0 && army.divisions < 10) return null;

              const s = 1 / Math.pow(zoomScale, 0.68);
              const w = 15.5 * s;
              const h = 9.5 * s;
              const offsetX = (idx - (unitList.length - 1) / 2) * (w * 0.9);
              const cx = prov.center[0] + offsetX;
              const cy = prov.center[1];

              const bg = isMine
                ? '#1F3A26'
                : isEnemy
                  ? '#5C181A'
                  : '#1B2A3B';
              const border = isSelected
                ? '#FFF3B0'
                : isMine
                  ? '#E5C068'
                  : isEnemy
                    ? '#F87171'
                    : owner?.mapColor ?? '#7A92AC';

              return (
                <g
                  key={army.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isDragging) return;
                    if (isMine) {
                      onSelectArmy(isSelected ? null : army.id);
                    } else if (selectedArmy) {
                      // Attack this enemy army's province!
                      onOrderArmyMove(selectedArmy.id, prov.id);
                    } else {
                      onSelectNation(army.ownerSlug);
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${army.name}: ${army.divisions} divisioni di ${owner?.name ?? army.ownerSlug} a ${prov.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      if (isMine) onSelectArmy(isSelected ? null : army.id);
                      else onSelectNation(army.ownerSlug);
                    }
                  }}
                >
                  {isSelected && (
                    <rect
                      x={cx - w / 2 - 2 * s}
                      y={cy - h / 2 - 2 * s}
                      width={w + 4 * s}
                      height={h + 4 * s}
                      fill="none"
                      stroke="#F5D57A"
                      strokeWidth={1.4 * s}
                    />
                  )}
                  <rect
                    x={cx - w / 2}
                    y={cy - h / 2}
                    width={w}
                    height={h}
                    rx={1.2 * s}
                    fill={bg}
                    stroke={border}
                    strokeWidth={(isSelected ? 1.5 : 1.0) * s}
                  />
                  {/* Org bar strip along left edge */}
                  <rect
                    x={cx - w / 2 + 0.8 * s}
                    y={cy - h / 2 + 0.8 * s}
                    width={1.8 * s}
                    height={Math.max(1 * s, (h - 1.6 * s) * (army.organization / 100))}
                    fill={army.organization > 50 ? '#34D399' : '#F59E0B'}
                  />
                  {/* Division count */}
                  <text
                    x={cx + 1.2 * s}
                    y={cy + 2.3 * s}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize={6.5 * s}
                    fontWeight={700}
                    fontFamily="ui-monospace, monospace"
                  >
                    {army.divisions}
                  </text>
                  {/* Tiny march progress bar underneath if moving */}
                  {army.path.length > 0 && (
                    <rect
                      x={cx - w / 2}
                      y={cy + h / 2 + 0.8 * s}
                      width={w * Math.max(0.15, army.moveProgress / 100)}
                      height={1.6 * s}
                      fill="#F5D57A"
                    />
                  )}
                </g>
              );
            });
          })}
        </g>

        {/* LAYER 5: Live Tactical Battle Clash Badges */}
        <g style={{ pointerEvents: 'none' }}>
          {campaign.activeBattles.map((battle) => {
            const prov = campaign.provinces[battle.provinceId];
            if (!prov) return null;
            const s = 1 / Math.pow(zoomScale, 0.65);
            return (
              <g key={battle.id}>
                <circle
                  cx={prov.center[0]}
                  cy={prov.center[1] - 7 * s}
                  r={6.2 * s}
                  fill="#991B1B"
                  stroke="#FDE68A"
                  strokeWidth={1.2 * s}
                />
                <text
                  x={prov.center[0]}
                  y={prov.center[1] - 5 * s}
                  textAnchor="middle"
                  fill="#FEF3C7"
                  fontSize={5.5 * s}
                  fontWeight={700}
                  fontFamily="ui-monospace, monospace"
                >
                  {battle.progress}%
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Top-Right Quick Diplomacy Nation Selector */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-2 border border-[#2B3C50] bg-[#0E1723]/95 px-2.5 py-1.5 text-xs">
        <label
          htmlFor="quick-diplomacy-select"
          className="text-[11px] whitespace-nowrap text-[#95A6B8]"
        >
          Diplomazia:
        </label>
        <select
          id="quick-diplomacy-select"
          value={selectedNationSlug ?? ''}
          onChange={(e) => {
            if (e.target.value) handleDropdownSelect(e.target.value);
          }}
          className="max-w-[190px] cursor-pointer bg-[#14202E] px-2 py-1 text-xs text-[#EEF1F5] focus:outline-none"
        >
          <option value="">
            Scegli stato ({Object.keys(campaign.nations).length})...
          </option>
          {Object.values(campaign.nations)
            .filter((n) => n.slug !== player.slug && !n.annexedBy)
            .sort((a, b) => a.name.localeCompare(b.name, 'it'))
            .map((n) => (
              <option key={n.slug} value={n.slug}>
                {n.name} (Pot. {n.powerScore})
              </option>
            ))}
        </select>
      </div>

      {/* Active Historical Empire Border Preview Legend (top-left) */}
      {highlightedEmpireName && highlightedProvinceIds && highlightedProvinceIds.size > 0 && (
        <div
          data-testid="empire-highlight-banner"
          className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2 border border-[#DFB963] bg-[#18140C]/95 px-3 py-1.5 text-xs text-[#FDE68A] shadow-xl"
        >
          <span className="font-semibold">
            Confini Storici: {highlightedEmpireName} ({highlightedProvinceIds.size} prov.)
          </span>
          <span className="text-[10px] text-[#C9D5E3]">
            Verde = controllati · Oro = da conquistare
          </span>
          {onOpenEmpiresPanel && (
            <button
              type="button"
              onClick={onOpenEmpiresPanel}
              className="cursor-pointer border border-[#DFB963] bg-[#C89B3C] px-2 py-0.5 text-[11px] font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
            >
              Apri Imperi
            </button>
          )}
          {onClearEmpireHighlight && (
            <button
              type="button"
              onClick={onClearEmpireHighlight}
              className="cursor-pointer border border-[#46596E] bg-[#162130] px-2 py-0.5 text-[11px] text-[#CBD5E1] hover:text-white"
            >
              Chiudi
            </button>
          )}
        </div>
      )}

      {/* Hover Province & Nation Tactical Tooltip (top-left) */}
      {hoveredProv && hoveredOwner && (
        <div
          className={`pointer-events-none absolute left-3 z-10 max-w-[320px] border border-[#304358] bg-[#0D1621]/95 px-3 py-2 text-xs text-[#E8EEF5] shadow-lg ${
            highlightedEmpireName ? 'top-14' : 'top-3'
          }`}
        >
          <div className="flex items-center gap-2">
            <NationFlag
              flag={hoveredOwner.customFlag}
              slug={hoveredOwner.slug}
              isoCode={hoveredOwner.isoCode}
              era={campaign.era}
              size="xs"
              title={hoveredOwner.name}
            />
            <span className="truncate font-semibold">
              {hoveredProv.name}
              {hoveredProv.isCapital ? ' ★' : ''}
            </span>
            <span className="shrink-0 font-mono text-[11px] text-[#E5C068] tabular-nums">
              {hoveredProv.territoryValuePct}% · {hoveredProv.victoryPoints} PV
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-[#B6C4D4]">
            {hoveredOwner.name} · {TERRAIN_LABELS[hoveredProv.terrain]} · Pot.{' '}
            {hoveredOwner.powerScore}
          </div>
          {(hoveredOwner.puppetOf || hoveredOwner.puppetOverlordName) && (
            <div className="mt-0.5 text-[11px] font-medium text-[#7DD3FC]">
              Stato Fantoccio di:{' '}
              {(hoveredOwner.puppetOf && campaign.nations[hoveredOwner.puppetOf]?.name) ||
                hoveredOwner.puppetOverlordName ||
                hoveredOwner.puppetOf}
            </div>
          )}
          {hoveredController && hoveredProv.controllerSlug !== hoveredProv.ownerSlug && (
            <div className="mt-0.5 text-[11px] font-semibold text-[#F5D57A]">
              Occupato da: {hoveredController.name}
            </div>
          )}
          <div className="mt-0.5 text-[10px] text-[#8E9FAD]">
            {getSubIdeologySpec(hoveredOwner.subIdeology).name}
            {hoveredOwner.slug !== player.slug && (
              <> · {POSITIONING_LABELS[getTerritorialPositioning(player, hoveredOwner)]}</>
            )}
          </div>
          {selectedArmy && (
            <div className="mt-1 border-t border-[#223244] pt-1 text-[10px] text-[#7DD3FC]">
              {reachablePreviewSet.has(hoveredProv.id) ||
              findProvincePath(campaign, selectedArmy.ownerSlug, selectedArmy.provinceId, hoveredProv.id)
                .length > 0
                ? 'Clicca per ordinare la marcia della tua armata qui'
                : 'Territorio neutrale: dichiara guerra prima di invadere'}
            </div>
          )}
        </div>
      )}

      {/* Selected Army Tactical Command Bar (floating cleanly above bottom dock) */}
      {(selectedArmy || playerAtWar) && (
        <div className="absolute bottom-14 left-3 z-10 flex flex-wrap items-center gap-2 border border-[#C89B3C] bg-[#0F1824]/95 px-3 py-2 text-xs shadow-xl">
          {selectedArmy ? (
            <>
              <Crosshair className="h-4 w-4 text-[#E5C068]" />
              <div>
                <span className="font-semibold text-[#F6F3EC]">
                  {selectedArmy.name} · {selectedArmy.divisions} div. (Org.{' '}
                  {selectedArmy.organization}%)
                </span>
                <span className="block text-[11px] text-[#9EB0C3]">
                  Posizione: {campaign.provinces[selectedArmy.provinceId]?.name}
                  {selectedArmy.path.length > 0
                    ? ` → Marcia verso ${campaign.provinces[selectedArmy.path[selectedArmy.path.length - 1]]?.name} (${selectedArmy.moveProgress}%)`
                    : ' · Clicca un appezzamento amico o nemico per muovere'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectArmy(null)}
                className="ml-1 cursor-pointer border border-[#34485E] bg-[#162231] px-2 py-1 text-[11px] text-[#CBD5E1] hover:text-white"
              >
                Deseleziona
              </button>
            </>
          ) : (
            <>
              <Shield className="h-4 w-4 text-[#F87171]" />
              <span className="text-[#E8EEF5]">
                Guerra attiva: clicca una tua armata sulla mappa per muoverla sugli appezzamenti
              </span>
            </>
          )}
          {playerAtWar && (
            <button
              type="button"
              onClick={onAutoAdvanceArmies}
              className="inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 border border-[#DFB963] bg-[#C89B3C] px-2.5 py-1 text-[11px] font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
            >
              <Swords className="h-3.5 w-3.5" />
              Avanza Tutto sul Fronte
            </button>
          )}
        </div>
      )}

      {/* Bottom Perimeter Map Dock: Region Focus + Map Lens + Zoom */}
      <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-10 flex flex-wrap items-center justify-between gap-2">
        {/* Region camera presets (or active Regional Theater focus button) */}
        <div className="pointer-events-auto flex items-center gap-1 overflow-x-auto border border-[#2B3C50] bg-[#0E1723]/95 p-1">
          {campaign.theater && campaign.theater !== 'world' ? (
            <button
              type="button"
              onClick={() => setViewBox(THEATER_VIEWBOXES[campaign.theater])}
              className="min-h-[32px] shrink-0 cursor-pointer bg-[#C89B3C] px-3 text-xs font-semibold text-[#0C1219] whitespace-nowrap"
            >
              {campaign.theater === 'custom' && campaign.customContinents
                ? `Custom: ${formatContinentsSummary(campaign.customContinents)} (${Object.keys(campaign.nations).length} stati)`
                : `Teatro: ${THEATER_LABELS[campaign.theater]} (${Object.keys(campaign.nations).length} stati)`}
            </button>
          ) : (
            REGION_PRESETS.map((p) => {
              const active = activeRegion === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handlePreset(p)}
                  className={`min-h-[32px] shrink-0 cursor-pointer px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#C89B3C] text-[#0C1219]'
                      : 'text-[#A6B4C4] hover:bg-[#192636] hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              );
            })
          )}
        </div>

        {/* Map Lens Mode & Zoom controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div
            role="group"
            aria-label="Modalità mappa"
            className="flex items-center gap-1 border border-[#2B3C50] bg-[#0E1723]/95 p-1"
          >
            {(
              [
                ['political', 'Politica'],
                ['ideology', 'Ideologia'],
                ['strength', 'Potenza'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChangeLensMode(mode)}
                aria-pressed={lensMode === mode}
                className={`min-h-[32px] shrink-0 cursor-pointer px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  lensMode === mode
                    ? 'bg-[#24374D] text-[#F5D57A]'
                    : 'text-[#9FB0C2] hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center border border-[#2B3C50] bg-[#0E1723]/95">
            <button
              type="button"
              onClick={() => handleZoom(0.75)}
              aria-label="Ingrandisci mappa"
              className="flex h-[38px] w-[36px] cursor-pointer items-center justify-center text-[#CBD5E1] hover:bg-[#192636] hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(1.32)}
              aria-label="Riduci zoom mappa"
              className="flex h-[38px] w-[36px] cursor-pointer items-center justify-center border-l border-[#243447] text-[#CBD5E1] hover:bg-[#192636] hover:text-white"
            >
              <Minus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (campaign.theater && campaign.theater !== 'world') {
                  setViewBox(THEATER_VIEWBOXES[campaign.theater]);
                } else {
                  handlePreset(REGION_PRESETS[0]);
                }
              }}
              aria-label="Ripristina vista teatro"
              className="flex h-[38px] w-[36px] cursor-pointer items-center justify-center border-l border-[#243447] text-[#CBD5E1] hover:bg-[#192636] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
