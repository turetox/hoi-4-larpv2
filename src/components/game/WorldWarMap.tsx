import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, Minus, Mountain, Plus, RotateCcw, Shield, Square, Swords, Users } from 'lucide-react';
import { RegionId } from '../../data/types';
import {
  ArmyUnit,
  CampaignState,
  IDEOLOGY_COLORS,
  MapLensMode,
  NationRuntimeState,
  POSITIONING_LABELS,
  ProvinceTile,
  TERRAIN_LABELS,
  TERRAIN_MODIFIERS,
  TerrainType,
  THEATER_LABELS,
  THEATER_VIEWBOXES,
} from '../../game/gameTypes';
import { getTerritorialPositioning } from '../../game/worldGeoData';
import {
  estimatePathMarchDays,
  findNearestPlayerArmyForProvince,
  findProvincePath,
} from '../../game/gameEngine';
import {
  getCachedEraOutlinePaths,
  getCachedEraRegionOutlinePaths,
  getCachedTheaterBackgroundPath,
  MAP_HEIGHT,
  MAP_WIDTH,
  projectMapLonLat,
} from '../../game/worldMapGeometry';
import { getSubIdeologySpec } from '../../game/ideologySystem';
import {
  CLAIM_SOURCE_LABELS,
  getActiveClaimsOnProvince,
} from '../../game/territorialClaims';
import { formatContinentsSummary } from '../../game/customScenario';
import { GRAPHICS_QUALITY_SPECS, GraphicsQuality } from '../../game/gameSettings';
import {
  computeTerritoryLabelFromProvinces,
  TerritoryLabelPlacement,
} from '../../game/territoryLabels';
import { NationFlag } from './NationFlag';
import {
  ActiveClaimMeta,
  buildProvinceSpatialIndex,
  CachedPathGeometry,
  clientToMapCoords,
  computeViewportTransform,
  CrispViewportSnapshot,
  getCachedPathGeometry,
  getProvinceFillColorFast,
  hitTestProvinceAtMapPoint,
  OutlineEntry,
  renderMapViewportFrame,
  renderStaticBaseMapCache,
  StaticMapRenderInput,
} from './mapCanvasRenderer';

interface WorldWarMapProps {
  campaign: CampaignState;
  selectedNationSlug: string | null;
  selectedArmyIds: string[];
  lensMode: MapLensMode;
  graphicsQuality?: GraphicsQuality;
  hasTutorialBanner?: boolean;
  highlightedProvinceIds?: Set<string> | null;
  highlightedEmpireName?: string | null;
  onClearEmpireHighlight?: () => void;
  onOpenEmpiresPanel?: () => void;
  onChangeLensMode: (mode: MapLensMode) => void;
  onSelectNation: (slug: string) => void;
  onSelectArmies: (armyIds: string[]) => void;
  onOrderArmiesMove: (armyIds: string[], targetProvinceId: string) => void;
  onStopArmies: (armyIds: string[]) => void;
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

// Enclaves & small states that must paint AFTER larger surrounding neighbors in z-order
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

function formatSignedPct(val: number): string {
  const pct = Math.round(val * 100);
  if (pct > 0) return `+${pct}%`;
  return `${pct}%`;
}

/**
 * Extracts tight [minX, minY, maxX, maxY] bounds across a list of ProvinceTiles using cached Path2D AABBs.
 */
function computeProvincesBounds(
  provs: ProvinceTile[]
): [number, number, number, number] | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const acceptPt = (x: number, y: number) => {
    if (x < -12 || x > MAP_WIDTH + 12 || y < -12 || y > MAP_HEIGHT + 12) return;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };

  for (const p of provs) {
    if (p.center) {
      acceptPt(p.center[0], p.center[1]);
    }
    if (p.svgPath) {
      const g = getCachedPathGeometry(p.svgPath);
      acceptPt(g.minX, g.minY);
      acceptPt(g.maxX, g.maxY);
    }
  }
  if (!Number.isFinite(minX) || !Number.isFinite(maxX)) return null;
  return [minX, minY, maxX, maxY];
}

/**
 * Fits a target [x, y, w, h] box tightly to the live container aspect ratio so non-world
 * regional theaters fill the viewport at full scale with ZERO letterboxing and ZERO stretching.
 */
function fitBoxToAspect(
  box: [number, number, number, number],
  aspect: number
): [number, number, number, number] {
  const safeAspect = Math.max(0.65, Math.min(3.2, aspect || 1.75));
  const [bx, by, bw, bh] = box;
  const cx = bx + bw / 2;
  const cy = by + bh / 2;
  let vw = bw;
  let vh = bh;
  if (vw / Math.max(1, vh) > safeAspect) {
    vh = vw / safeAspect;
  } else {
    vw = vh * safeAspect;
  }
  return [cx - vw / 2, cy - vh / 2, vw, vh];
}

/**
 * Generates a crisp 5-point star SVG polygon centered at (cx, cy).
 */
function buildStarPoints(cx: number, cy: number, outerR: number, innerR: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (-Math.PI / 2) + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`);
  }
  return pts.join(' ');
}

interface QuickDiplomacySelectProps {
  options: { slug: string; name: string; powerScore: number }[];
  totalCount: number;
  selectedNationSlug: string | null;
  onSelect: (slug: string) => void;
}

const QuickDiplomacySelect = React.memo(function QuickDiplomacySelect({
  options,
  totalCount,
  selectedNationSlug,
  onSelect,
}: QuickDiplomacySelectProps) {
  return (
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
          if (e.target.value) onSelect(e.target.value);
        }}
        className="max-w-[190px] cursor-pointer bg-[#14202E] px-2 py-1 text-xs text-[#EEF1F5] focus:outline-none"
      >
        <option value="">Scegli stato ({totalCount})...</option>
        {options.map((n) => (
          <option key={n.slug} value={n.slug}>
            {n.name} (Pot. {n.powerScore})
          </option>
        ))}
      </select>
    </div>
  );
});

export function WorldWarMap({
  campaign,
  selectedNationSlug,
  selectedArmyIds,
  lensMode,
  graphicsQuality = 'high',
  hasTutorialBanner = false,
  highlightedProvinceIds,
  highlightedEmpireName,
  onClearEmpireHighlight,
  onOpenEmpiresPanel,
  onChangeLensMode,
  onSelectNation,
  onSelectArmies,
  onOrderArmiesMove,
  onStopArmies,
  onAutoAdvanceArmies,
}: WorldWarMapProps) {
  const qualitySpec = GRAPHICS_QUALITY_SPECS[graphicsQuality];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseCacheCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const crispSnapshotRef = useRef<CrispViewportSnapshot>({
    canvas: null,
    worldRect: null,
    staticRev: -1,
    backingW: 0,
    backingH: 0,
  });
  const staticRevRef = useRef<number>(0);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>({
    width: 1280,
    height: 740,
  });
  const containerAspect = viewportSize.width / Math.max(1, viewportSize.height);
  const userMovedCameraRef = useRef<boolean>(false);

  // Measure live map viewport size so Canvas2D backing store & aspect-fitted camera stay razor-sharp
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 64 && rect.height > 64) {
        const w = Math.round(rect.width);
        const h = Math.round(rect.height);
        setViewportSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
      }
    };
    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateSize);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Compute exact land-fitted viewBox for the active theater (full-size & undistorted)
  const theaterLandBox = useMemo<[number, number, number, number]>(() => {
    if (campaign.theater && campaign.theater !== 'world') {
      const bounds = computeProvincesBounds(Object.values(campaign.provinces));
      if (bounds) {
        const [minX, minY, maxX, maxY] = bounds;
        const spanX = Math.max(40, maxX - minX);
        const spanY = Math.max(40, maxY - minY);
        const padX = Math.max(10, spanX * 0.045);
        const padY = Math.max(10, spanY * 0.045);
        return [minX - padX, minY - padY, spanX + padX * 2, spanY + padY * 2];
      }
      return THEATER_VIEWBOXES[campaign.theater];
    }
    const pReg = campaign.nations[campaign.playerSlug]?.region;
    if (pReg === 'europa') return REGION_PRESETS[1].viewBox;
    return REGION_PRESETS[0].viewBox;
  }, [campaign.id]);

  const computeDefaultViewBox = useCallback(
    (aspect: number): [number, number, number, number] => fitBoxToAspect(theaterLandBox, aspect),
    [theaterLandBox]
  );

  const [activeRegion, setActiveRegion] = useState<ViewportPreset['id']>(() =>
    campaign.theater === 'world' && campaign.nations[campaign.playerSlug]?.region === 'europa'
      ? 'europa'
      : 'world'
  );
  const [viewBox, setViewBox] = useState<[number, number, number, number]>(() =>
    computeDefaultViewBox(1.72)
  );
  const [hoveredProvId, setHoveredProvId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Reset camera when starting a new campaign / switching theater
  useEffect(() => {
    userMovedCameraRef.current = false;
    setViewBox(computeDefaultViewBox(containerAspect));
    setActiveRegion(
      campaign.theater === 'world' && campaign.nations[campaign.playerSlug]?.region === 'europa'
        ? 'europa'
        : 'world'
    );
  }, [campaign.id]);

  // Refit initial camera cleanly once the real viewport size arrives (if user hasn't panned yet)
  useEffect(() => {
    if (!userMovedCameraRef.current) {
      setViewBox(computeDefaultViewBox(containerAspect));
    }
  }, [containerAspect, computeDefaultViewBox]);

  const committedViewBoxRef = useRef<[number, number, number, number]>(viewBox);
  committedViewBoxRef.current = viewBox;
  const liveViewBoxRef = useRef<[number, number, number, number]>(viewBox);
  liveViewBoxRef.current = viewBox;
  const hoveredProvIdRef = useRef<string | null>(hoveredProvId);
  hoveredProvIdRef.current = hoveredProvId;

  const rafFrameIdRef = useRef<number | null>(null);
  const rafHoverIdRef = useRef<number | null>(null);
  const pendingHoverClientRef = useRef<{ x: number; y: number } | null>(null);
  const wheelSyncTimerRef = useRef<number | null>(null);
  const isInteractingRef = useRef<boolean>(false);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    startVb: [number, number, number, number];
    moved: boolean;
  } | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  // Clean up any pending rAF / timers on unmount
  useEffect(() => {
    return () => {
      if (rafFrameIdRef.current !== null) cancelAnimationFrame(rafFrameIdRef.current);
      if (rafHoverIdRef.current !== null) cancelAnimationFrame(rafHoverIdRef.current);
      if (wheelSyncTimerRef.current !== null) window.clearTimeout(wheelSyncTimerRef.current);
    };
  }, []);

  const player = campaign.nations[campaign.playerSlug];

  // Precomputed active war enemies set (O(1) lookup across labels, armies & fill colors!)
  const warEnemySet = useMemo(() => {
    const set = new Set<string>();
    for (const w of campaign.wars) {
      const atk = w.attackers ?? [w.attackerSlug];
      const def = w.defenders ?? [w.defenderSlug];
      if (atk.includes(player.slug)) {
        for (const s of def) set.add(s);
      } else if (def.includes(player.slug)) {
        for (const s of atk) set.add(s);
      }
    }
    return set;
  }, [campaign.wars, player.slug]);

  // Paint larger nations first, then small enclaves, then microstates LAST
  const provincesList = useMemo(() => {
    return Object.values(campaign.provinces).sort((a, b) => {
      const rank = (slug: string) =>
        MICROSTATE_SLUGS.has(slug) ? 2 : TOP_PAINT_SLUGS.has(slug) ? 1 : 0;
      const diff = rank(a.ownerSlug) - rank(b.ownerSlug);
      if (diff !== 0) return diff;
      return a.id.localeCompare(b.id);
    });
  }, [campaign.provinces]);

  // O(1) spatial hash grid + pre-parsed Path2D cache for 6,000+ tiles
  const spatialIndex = useMemo(
    () => buildProvinceSpatialIndex(provincesList),
    [provincesList]
  );

  const microstateProvinces = useMemo(
    () => provincesList.filter((p) => MICROSTATE_SLUGS.has(p.ownerSlug)),
    [provincesList]
  );
  const capitalProvinces = useMemo(
    () => provincesList.filter((p) => p.isCapital && p.cities && p.cities.length > 0),
    [provincesList]
  );
  const majorCityProvinces = useMemo(
    () => provincesList.filter((p) => !p.isCapital && p.victoryPoints >= 6 && p.cities && p.cities.length > 0),
    [provincesList]
  );
  // Only tiles with authentic real cities (skips empty rural tiles in city marker loop!)
  const urbanProvinces = useMemo(
    () => provincesList.filter((p) => p.cities && p.cities.length > 0),
    [provincesList]
  );

  const playerArmies = useMemo(
    () => campaign.armies.filter((a) => a.ownerSlug === player.slug),
    [campaign.armies, player.slug]
  );

  const selectedArmyIdSet = useMemo(() => new Set(selectedArmyIds), [selectedArmyIds]);

  const selectedArmies = useMemo(
    () => playerArmies.filter((a) => selectedArmyIdSet.has(a.id)),
    [playerArmies, selectedArmyIdSet]
  );

  const selectedArmy: ArmyUnit | null = selectedArmies[0] ?? null;
  const emptyStringSetRef = useRef<Set<string>>(new Set());

  // Highlight provinces reachable for any currently selected army
  const reachablePreviewSet = useMemo(() => {
    if (selectedArmies.length === 0) return emptyStringSetRef.current;
    const set = new Set<string>();
    for (const p of provincesList) {
      if (
        p.ownerSlug === player.slug ||
        p.controllerSlug === player.slug ||
        warEnemySet.has(p.controllerSlug) ||
        warEnemySet.has(p.ownerSlug) ||
        campaign.nations[p.controllerSlug]?.puppetOf === player.slug
      ) {
        set.add(p.id);
      }
    }
    return set;
  }, [warEnemySet, campaign.nations, player.slug, provincesList, selectedArmies.length]);

  const selectedPathProvIds = useMemo(() => {
    if (selectedArmies.length === 0) return emptyStringSetRef.current;
    let totalLen = 0;
    for (const a of selectedArmies) totalLen += a.path.length;
    if (totalLen === 0) return emptyStringSetRef.current;
    const set = new Set<string>();
    for (const a of selectedArmies) {
      for (const pid of a.path) set.add(pid);
    }
    return set;
  }, [selectedArmies]);

  // Stable nation visual fill-color map: keeps identical reference across daily PP/manpower ticks
  const nationFillCacheRef = useRef<{ sig: string; map: Record<string, string> }>({
    sig: '',
    map: {},
  });
  const nationFillBySlug = useMemo(() => {
    const nextMap: Record<string, string> = {};
    let sig = `${lensMode}|${player.slug}|`;
    for (const [slug, owner] of Object.entries(campaign.nations)) {
      let color: string;
      if (lensMode === 'ideology') {
        color =
          getSubIdeologySpec(owner.subIdeology).color ||
          IDEOLOGY_COLORS[owner.rulingIdeology] ||
          '#64748B';
      } else if (lensMode === 'strength') {
        if (owner.powerScore >= 82) color = '#C53030';
        else if (owner.powerScore >= 65) color = '#D96B27';
        else if (owner.powerScore >= 45) color = '#C6922C';
        else if (owner.powerScore >= 28) color = '#3B6FA8';
        else color = '#475569';
      } else if (slug === player.slug) {
        color = owner.mapColor || '#4E8F5B';
      } else if (warEnemySet.has(slug)) {
        color = '#9E2A2B';
      } else {
        color = owner.mapColor || '#546E85';
      }
      nextMap[slug] = color;
      sig += `${slug}:${color};`;
    }
    if (nationFillCacheRef.current.sig === sig) {
      return nationFillCacheRef.current.map;
    }
    nationFillCacheRef.current = { sig, map: nextMap };
    return nextMap;
  }, [campaign.nations, warEnemySet, lensMode, player.slug]);

  // Live hover path previews (depends on hoveredProvId, selectedArmies, provinces & wars — NOT daily PP ticks!)
  const campaignForPathRef = useRef(campaign);
  campaignForPathRef.current = campaign;
  const hoverPathPreviews = useMemo(() => {
    if (!hoveredProvId || selectedArmies.length === 0) return [];
    const curCamp = campaignForPathRef.current;
    const list: { army: ArmyUnit; path: string[]; days: number }[] = [];
    for (const army of selectedArmies) {
      if (army.provinceId === hoveredProvId) continue;
      const path = findProvincePath(curCamp, army.ownerSlug, army.provinceId, hoveredProvId);
      if (path.length > 0) {
        list.push({
          army,
          path,
          days: estimatePathMarchDays(curCamp.provinces, path),
        });
      }
    }
    return list;
  }, [hoveredProvId, selectedArmies, campaign.provinces, campaign.wars]);

  const annexedKey = useMemo(() => {
    const annexed: string[] = [];
    for (const [slug, n] of Object.entries(campaign.nations)) {
      if (n.annexedBy) annexed.push(slug);
    }
    return annexed.join(',');
  }, [campaign.nations]);

  // Memoized sorted nation options for QuickDiplomacySelect (no sorting 197 nations on every hover/tick!)
  const diplomacyOptions = useMemo(() => {
    return Object.values(campaign.nations)
      .filter((n) => n.slug !== player.slug && !n.annexedBy)
      .sort((a, b) => a.name.localeCompare(b.name, 'it'))
      .map((n) => ({ slug: n.slug, name: n.name, powerScore: n.powerScore }));
  }, [annexedKey, player.slug, campaign.id, Math.floor(campaign.dayIndex / 15)]);
  const totalNationsCount = useMemo(() => Object.keys(campaign.nations).length, [campaign.nations]);

  const nationLabelAnchors = useMemo(() => {
    const anchors: {
      nation: NationRuntimeState;
      x: number;
      y: number;
      provCount: number;
      placement: TerritoryLabelPlacement;
    }[] = [];
    const byOwner: Record<string, ProvinceTile[]> = {};
    for (const p of provincesList) {
      if (!byOwner[p.ownerSlug]) byOwner[p.ownerSlug] = [];
      byOwner[p.ownerSlug].push(p);
    }
    for (const [slug, provs] of Object.entries(byOwner)) {
      const nation = campaign.nations[slug];
      if (!nation || nation.annexedBy) continue;
      const placement = computeTerritoryLabelFromProvinces(nation.name, provs);
      anchors.push({
        nation,
        x: placement.cx,
        y: placement.cy,
        provCount: provs.length,
        placement,
      });
    }
    return anchors;
  }, [annexedKey, provincesList]);

  const customCacheSuffix = useMemo(
    () =>
      campaign.customContinents && campaign.customContinents.length > 0
        ? [...campaign.customContinents].sort().join('+')
        : undefined,
    [campaign.customContinents]
  );

  // Pre-parsed intact nation outlines (Path2D + AABB)
  const intactNationOutlines = useMemo<OutlineEntry[]>(() => {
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
    const list: OutlineEntry[] = [];
    for (const [slug, d] of Object.entries(cached)) {
      if (!d || changedOwners.has(slug)) continue;
      const nation = campaign.nations[slug];
      if (!nation || nation.annexedBy) continue;
      list.push({ id: slug, d, geom: getCachedPathGeometry(d) });
    }
    return list;
  }, [campaign.era, campaign.theater, customCacheSuffix, annexedKey, provincesList]);

  // Pre-parsed real administrative region outlines (Path2D + AABB)
  const regionOutlineEntries = useMemo<OutlineEntry[]>(() => {
    const cached = getCachedEraRegionOutlinePaths(
      campaign.era,
      campaign.theater ?? 'world',
      customCacheSuffix
    );
    if (!cached) return [];
    const activeRegionIds = new Set<string>();
    for (const p of provincesList) {
      if (p.regionId) activeRegionIds.add(p.regionId);
    }
    const list: OutlineEntry[] = [];
    for (const [regionId, d] of Object.entries(cached)) {
      if (!d || !activeRegionIds.has(regionId)) continue;
      list.push({ id: regionId, d, geom: getCachedPathGeometry(d) });
    }
    return list;
  }, [campaign.era, campaign.theater, customCacheSuffix, provincesList]);

  const regionOutlineGeomById = useMemo(() => {
    const map: Record<string, CachedPathGeometry> = {};
    for (const entry of regionOutlineEntries) {
      map[entry.id] = entry.geom;
    }
    return map;
  }, [regionOutlineEntries]);

  const regionStatsById = useMemo(() => {
    const map: Record<string, { tileCount: number; totalVp: number; regionName: string }> = {};
    for (const p of provincesList) {
      const key = p.regionId || p.id;
      const prev = map[key];
      if (prev) {
        prev.tileCount += 1;
        prev.totalVp += p.victoryPoints;
      } else {
        map[key] = {
          tileCount: 1,
          totalVp: p.victoryPoints,
          regionName: p.regionName || p.name,
        };
      }
    }
    return map;
  }, [provincesList]);

  const backgroundLandGeom = useMemo(() => {
    if (!campaign.theater || campaign.theater === 'world') return null;
    const d = getCachedTheaterBackgroundPath(campaign.era, campaign.theater, customCacheSuffix);
    return d ? getCachedPathGeometry(d) : null;
  }, [campaign.era, campaign.theater, customCacheSuffix]);

  const armiesByProvince = useMemo(() => {
    const map: Record<string, ArmyUnit[]> = {};
    for (const a of campaign.armies) {
      if (!map[a.provinceId]) map[a.provinceId] = [];
      map[a.provinceId].push(a);
    }
    return map;
  }, [campaign.armies]);

  const activeClaimsByProvince = useMemo(() => {
    const map: Record<string, ActiveClaimMeta> = {};
    for (const claim of campaign.claims ?? []) {
      const prov = campaign.provinces[claim.provinceId];
      if (!prov || prov.ownerSlug === claim.claimantSlug) continue;
      const claimant = campaign.nations[claim.claimantSlug];
      if (!claimant || claimant.annexedBy) continue;
      const prev = map[prov.id] ?? { hasPlayerClaim: false, hasForeignOnPlayer: false, count: 0 };
      prev.count += 1;
      if (claim.claimantSlug === player.slug) prev.hasPlayerClaim = true;
      if (prov.ownerSlug === player.slug && claim.claimantSlug !== player.slug) {
        prev.hasForeignOnPlayer = true;
      }
      map[prov.id] = prev;
    }
    return map;
  }, [campaign.claims, annexedKey, campaign.provinces, player.slug]);

  const equatorY = useMemo(
    () =>
      projectMapLonLat(0, 0, campaign.theater ?? 'world', campaign.customGeoBounds)[1],
    [campaign.theater, campaign.customGeoBounds]
  );

  // Assemble static canvas render input (only changes when ownership/lens/selection/claims/empires change!)
  const staticRenderInput = useMemo<StaticMapRenderInput>(
    () => ({
      entries: spatialIndex.entries,
      backgroundLandGeom,
      nationFillBySlug,
      activeClaimsByProvince,
      lensMode,
      playerSlug: player.slug,
      selectedNationSlug,
      hasSelectedArmies: selectedArmies.length > 0,
      reachablePreviewSet,
      selectedPathProvIds,
      regionOutlines: regionOutlineEntries,
      nationOutlines: intactNationOutlines,
      highlightedProvinceIds,
      provinceById: campaign.provinces,
      showAmbientEffects: qualitySpec.showAmbientEffects,
    }),
    [
      spatialIndex,
      backgroundLandGeom,
      nationFillBySlug,
      activeClaimsByProvince,
      lensMode,
      player.slug,
      selectedNationSlug,
      selectedArmies.length,
      reachablePreviewSet,
      selectedPathProvIds,
      regionOutlineEntries,
      intactNationOutlines,
      highlightedProvinceIds,
      campaign.provinces,
      qualitySpec.showAmbientEffects,
    ]
  );

  const baseCacheScale =
    graphicsQuality === 'low' ? 1.25 : graphicsQuality === 'medium' ? 1.65 : 2.1;
  const effectiveDpr = useMemo(() => {
    const raw = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    if (graphicsQuality === 'low') return 1;
    if (graphicsQuality === 'medium') return Math.min(1.5, raw);
    return Math.min(2, raw);
  }, [graphicsQuality]);

  // Ref snapshot so rAF pan/zoom/hover draws NEVER depend on React state round-trips!
  const renderCtxRef = useRef({
    staticRenderInput,
    viewportSize,
    effectiveDpr,
    baseCacheScale,
    equatorY,
    regionOutlineGeomById,
    provincesById: campaign.provinces,
  });
  renderCtxRef.current = {
    staticRenderInput,
    viewportSize,
    effectiveDpr,
    baseCacheScale,
    equatorY,
    regionOutlineGeomById,
    provincesById: campaign.provinces,
  };

  const paintCanvasNow = useCallback((vb: [number, number, number, number], interacting: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rc = renderCtxRef.current;
    const hId = hoveredProvIdRef.current;
    const hProv = hId ? rc.provincesById[hId] ?? null : null;
    const hRegGeom =
      hProv && hProv.regionId ? rc.regionOutlineGeomById[hProv.regionId] ?? null : null;

    renderMapViewportFrame({
      canvas,
      baseCacheCanvas: baseCacheCanvasRef.current,
      baseCacheScale: rc.baseCacheScale,
      crispSnapshot: crispSnapshotRef.current,
      staticRev: staticRevRef.current,
      staticInput: rc.staticRenderInput,
      viewBox: vb,
      widthCss: rc.viewportSize.width,
      heightCss: rc.viewportSize.height,
      dpr: rc.effectiveDpr,
      equatorY: rc.equatorY,
      hoveredProv: hProv,
      hoveredRegionGeom: hRegGeom,
      isInteracting: interacting,
    });
  }, []);

  // Rebuild offscreen static base bitmap cache ONCE when map colors/ownership/lens/outlines change
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (!baseCacheCanvasRef.current) {
      baseCacheCanvasRef.current = document.createElement('canvas');
    }
    staticRevRef.current += 1;
    renderStaticBaseMapCache(baseCacheCanvasRef.current, staticRenderInput, baseCacheScale);
    paintCanvasNow(liveViewBoxRef.current, false);
  }, [staticRenderInput, baseCacheScale, paintCanvasNow]);

  // Synchronously clear temporary GPU CSS transform on overlay SVG the instant React commits `viewBox`
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (svg && svg.style.transform) {
      svg.style.transform = '';
    }
  }, [viewBox, viewportSize]);

  // Repaint visible viewport cleanly whenever viewBox, container size, DPR, or hovered province settles
  useEffect(() => {
    paintCanvasNow(viewBox, false);
  }, [viewBox, viewportSize, effectiveDpr, hoveredProvId, paintCanvasNow]);

  // Synchronized rAF update for BOTH `<canvas>` (<0.8ms blit) AND overlay `<svg>` (GPU CSS transform!)
  const applyViewBoxImmediate = useCallback(
    (vb: [number, number, number, number]) => {
      liveViewBoxRef.current = vb;
      isInteractingRef.current = true;
      if (rafFrameIdRef.current !== null) return;
      rafFrameIdRef.current = requestAnimationFrame(() => {
        rafFrameIdRef.current = null;
        const cur = liveViewBoxRef.current;
        paintCanvasNow(cur, isInteractingRef.current);
        const svg = svgRef.current;
        if (svg) {
          const baseVb = committedViewBoxRef.current;
          const { width, height } = renderCtxRef.current.viewportSize;
          const tfBase = computeViewportTransform(baseVb, width, height);
          const tfLive = computeViewportTransform(cur, width, height);
          const sc = tfLive.scale / Math.max(0.0001, tfBase.scale);
          const tx =
            tfLive.offsetX -
            cur[0] * tfLive.scale -
            sc * (tfBase.offsetX - baseVb[0] * tfBase.scale);
          const ty =
            tfLive.offsetY -
            cur[1] * tfLive.scale -
            sc * (tfBase.offsetY - baseVb[1] * tfBase.scale);
          svg.style.transformOrigin = '0 0';
          svg.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(5)})`;
        }
      });
    },
    [paintCanvasNow]
  );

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
  const playerAtWar = warEnemySet.size > 0;

  const clampViewBox = useCallback(
    (nx: number, ny: number, nw: number, nh: number): [number, number, number, number] => {
      const marginX = Math.max(120, nw * 0.25);
      const marginY = Math.max(90, nh * 0.25);
      const minX = -marginX;
      const maxX = MAP_WIDTH + marginX - nw;
      const minY = -marginY;
      const maxY = MAP_HEIGHT + marginY - nh;
      const cx = maxX >= minX ? Math.max(minX, Math.min(maxX, nx)) : (MAP_WIDTH - nw) / 2;
      const cy = maxY >= minY ? Math.max(minY, Math.min(maxY, ny)) : (MAP_HEIGHT - nh) / 2;
      return [cx, cy, nw, nh];
    },
    []
  );

  const handlePreset = (preset: ViewportPreset) => {
    userMovedCameraRef.current = true;
    setActiveRegion(preset.id);
    setViewBox(fitBoxToAspect(preset.viewBox, containerAspect));
  };

  const handleResetTheaterView = () => {
    userMovedCameraRef.current = false;
    if (campaign.theater && campaign.theater !== 'world') {
      setViewBox(computeDefaultViewBox(containerAspect));
    } else {
      setActiveRegion('world');
      setViewBox(fitBoxToAspect(REGION_PRESETS[0].viewBox, containerAspect));
    }
  };

  const handleZoom = (factor: number) => {
    userMovedCameraRef.current = true;
    const safeAspect = Math.max(0.65, Math.min(3.2, containerAspect || 1.72));
    const maxW = Math.max(MAP_WIDTH, MAP_HEIGHT * safeAspect * 1.15);
    const [vx, vy, vw, vh] = liveViewBoxRef.current;
    const nextW = Math.max(75, Math.min(maxW, vw * factor));
    const nextH = nextW / safeAspect;
    const cx = vx + vw / 2;
    const cy = vy + vh / 2;
    const nextVb = clampViewBox(cx - nextW / 2, cy - nextH / 2, nextW, nextH);
    setViewBox(nextVb);
  };

  // Native non-passive wheel listener (avoids React 19 passive-listener preventDefault errors!)
  const handleNativeWheelRef = useRef<(e: WheelEvent) => void>(() => {});
  handleNativeWheelRef.current = (e: WheelEvent) => {
    e.preventDefault();
    userMovedCameraRef.current = true;
    const factor = e.deltaY > 0 ? 1.18 : 0.84;
    const safeAspect = Math.max(0.65, Math.min(3.2, containerAspect || 1.72));
    const maxW = Math.max(MAP_WIDTH, MAP_HEIGHT * safeAspect * 1.15);
    const [vx, vy, vw, vh] = liveViewBoxRef.current;
    const nextW = Math.max(75, Math.min(maxW, vw * factor));
    const nextH = nextW / safeAspect;

    // Cursor-anchored smooth zoom (falls back to center if rect unavailable)
    let anchorX = vx + vw / 2;
    let anchorY = vy + vh / 2;
    const el = containerRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const [mx, my] = clientToMapCoords(e.clientX, e.clientY, rect, liveViewBoxRef.current);
        anchorX = mx;
        anchorY = my;
      }
    }
    const rx = (anchorX - vx) / Math.max(1, vw);
    const ry = (anchorY - vy) / Math.max(1, vh);
    const nextVb = clampViewBox(anchorX - rx * nextW, anchorY - ry * nextH, nextW, nextH);

    applyViewBoxImmediate(nextVb);
    if (wheelSyncTimerRef.current !== null) {
      window.clearTimeout(wheelSyncTimerRef.current);
    }
    wheelSyncTimerRef.current = window.setTimeout(() => {
      wheelSyncTimerRef.current = null;
      isInteractingRef.current = false;
      setViewBox(liveViewBoxRef.current);
    }, 85);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => handleNativeWheelRef.current(e);
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // Do not hijack pointer down on HUD buttons/selects
    const target = e.target as HTMLElement | null;
    if (target && target.closest('button, select, input, a')) return;
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startVb: liveViewBoxRef.current,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current;
    const el = containerRef.current;
    if (!el) return;

    if (drag) {
      const dxPx = e.clientX - drag.clientX;
      const dyPx = e.clientY - drag.clientY;
      if (!drag.moved && Math.hypot(dxPx, dyPx) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        userMovedCameraRef.current = true;
        isDraggingRef.current = true;
        setIsDragging(true);
      }

      const rect = el.getBoundingClientRect();
      const scale = Math.min(
        Math.max(1, rect.width) / drag.startVb[2],
        Math.max(1, rect.height) / drag.startVb[3]
      );
      const nextVb = clampViewBox(
        drag.startVb[0] - dxPx / scale,
        drag.startVb[1] - dyPx / scale,
        drag.startVb[2],
        drag.startVb[3]
      );
      applyViewBoxImmediate(nextVb);
      return;
    }

    // Ignore hover hit-testing when cursor is over HUD overlays
    const target = e.target as HTMLElement | null;
    if (target && target !== canvasRef.current && target.closest('button, select, input, a, [data-map-hud="true"]')) {
      return;
    }

    // rAF-throttled O(1) spatial hash hit-test (never blocks mousemove or triggers 120Hz React re-renders!)
    pendingHoverClientRef.current = { x: e.clientX, y: e.clientY };
    if (rafHoverIdRef.current !== null) return;
    rafHoverIdRef.current = requestAnimationFrame(() => {
      rafHoverIdRef.current = null;
      const pt = pendingHoverClientRef.current;
      const boxEl = containerRef.current;
      if (!pt || !boxEl || isDraggingRef.current) return;
      const rect = boxEl.getBoundingClientRect();
      const [mx, my] = clientToMapCoords(pt.x, pt.y, rect, liveViewBoxRef.current);
      const hit = hitTestProvinceAtMapPoint(spatialIndex, mx, my);
      const nextId = hit ? hit.id : null;
      if (nextId !== hoveredProvIdRef.current) {
        hoveredProvIdRef.current = nextId;
        paintCanvasNow(liveViewBoxRef.current, false);
        setHoveredProvId(nextId);
      }
    });
  };

  const handlePointerUp = () => {
    const wasMoved = Boolean(dragStartRef.current?.moved);
    dragStartRef.current = null;
    if (wasMoved) {
      isInteractingRef.current = false;
      setViewBox(liveViewBoxRef.current);
    }
    if (isDraggingRef.current) {
      window.setTimeout(() => {
        isDraggingRef.current = false;
        setIsDragging(false);
      }, 30);
    }
  };

  const handlePointerLeave = () => {
    handlePointerUp();
    if (hoveredProvIdRef.current !== null) {
      hoveredProvIdRef.current = null;
      paintCanvasNow(liveViewBoxRef.current, false);
      setHoveredProvId(null);
    }
  };

  const handleProvinceClick = useCallback(
    (prov: ProvinceTile) => {
      if (isDraggingRef.current) return;

      // If one or more player armies are selected, try ordering ALL of them to march here
      if (selectedArmies.length > 0) {
        const movableIds = selectedArmies
          .filter((a) => {
            if (a.provinceId === prov.id) return true;
            return findProvincePath(campaign, a.ownerSlug, a.provinceId, prov.id).length > 0;
          })
          .map((a) => a.id);

        if (movableIds.length > 0) {
          const allAlreadyHereIdle =
            movableIds.length === selectedArmies.length &&
            selectedArmies.every((a) => a.provinceId === prov.id && a.path.length === 0);
          if (!allAlreadyHereIdle) {
            onOrderArmiesMove(movableIds, prov.id);
            return;
          }
        }

        const ownArmyHere = playerArmies.find((a) => a.provinceId === prov.id);
        if (ownArmyHere) {
          onSelectArmies([ownArmyHere.id]);
          return;
        }
        onSelectArmies([]);
        if (prov.ownerSlug !== player.slug) {
          onSelectNation(prov.ownerSlug);
        }
        return;
      }

      if (prov.ownerSlug === player.slug || prov.controllerSlug === player.slug) {
        const ownArmyHere = playerArmies.find((a) => a.provinceId === prov.id);
        if (ownArmyHere) {
          onSelectArmies([ownArmyHere.id]);
          return;
        }
      }
      onSelectNation(prov.ownerSlug);
    },
    [
      campaign,
      onOrderArmiesMove,
      onSelectArmies,
      onSelectNation,
      player.slug,
      playerArmies,
      selectedArmies,
    ]
  );

  // Effortless RTS / HOI4 Right-Click to Move: dispatches selected armies, or nearest idle player army
  const handleProvinceContextMenu = useCallback(
    (e: React.MouseEvent, prov: ProvinceTile) => {
      e.preventDefault();
      e.stopPropagation();
      if (selectedArmies.length > 0) {
        const movableIds = selectedArmies
          .filter(
            (a) =>
              a.provinceId === prov.id ||
              findProvincePath(campaign, a.ownerSlug, a.provinceId, prov.id).length > 0
          )
          .map((a) => a.id);
        if (movableIds.length > 0) {
          onOrderArmiesMove(movableIds, prov.id);
        }
        return;
      }
      const nearest = findNearestPlayerArmyForProvince(campaign, prov.id);
      if (nearest) {
        onSelectArmies([nearest.id]);
        onOrderArmiesMove([nearest.id], prov.id);
      }
    },
    [campaign, onOrderArmiesMove, onSelectArmies, selectedArmies]
  );

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDraggingRef.current) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const [mx, my] = clientToMapCoords(e.clientX, e.clientY, rect, liveViewBoxRef.current);
    const hit = hitTestProvinceAtMapPoint(spatialIndex, mx, my);
    if (hit) handleProvinceClick(hit);
  };

  const handleCanvasContextMenu = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const [mx, my] = clientToMapCoords(e.clientX, e.clientY, rect, liveViewBoxRef.current);
    const hit = hitTestProvinceAtMapPoint(spatialIndex, mx, my);
    if (hit) handleProvinceContextMenu(e, hit);
  };

  const centerOnProvince = (provId: string) => {
    const prov = campaign.provinces[provId];
    if (!prov) return;
    userMovedCameraRef.current = true;
    const safeAspect = Math.max(0.65, Math.min(3.2, containerAspect || 1.72));
    const w = Math.min(liveViewBoxRef.current[2], 320);
    const h = w / safeAspect;
    setViewBox(clampViewBox(prov.center[0] - w / 2, prov.center[1] - h / 2, w, h));
  };

  const handleDropdownSelect = useCallback(
    (slug: string) => {
      onSelectArmies([]);
      onSelectNation(slug);
      const anchor = nationLabelAnchors.find((a) => a.nation.slug === slug);
      if (anchor) {
        userMovedCameraRef.current = true;
        const safeAspect = Math.max(0.65, Math.min(3.2, containerAspect || 1.72));
        const w = Math.min(liveViewBoxRef.current[2], 260);
        const h = w / safeAspect;
        setViewBox(clampViewBox(anchor.x - w / 2, anchor.y - h / 2, w, h));
      }
    },
    [clampViewBox, containerAspect, nationLabelAnchors, onSelectArmies, onSelectNation]
  );

  // Viewport culling bounds for lightweight overlay SVG (labels, real cities, armies, battles)
  const overlayPadX = viewBox[2] * 0.14;
  const overlayPadY = viewBox[3] * 0.14;
  const minOverlayX = viewBox[0] - overlayPadX;
  const maxOverlayX = viewBox[0] + viewBox[2] + overlayPadX;
  const minOverlayY = viewBox[1] - overlayPadY;
  const maxOverlayY = viewBox[1] + viewBox[3] + overlayPadY;

  return (
    <div
      ref={containerRef}
      data-testid="world-war-map"
      data-graphics-quality={graphicsQuality}
      className="relative h-full w-full overflow-hidden bg-[#0A1624] select-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* HARDWARE-ACCELERATED CANVAS 2D MAP ENGINE (6,000+ tiles @ 60 FPS with AABB culling & Path2D cache) */}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Mappa Strategica Mondiale con confini realistici e appezzamenti di terreno"
        data-graphics-quality={graphicsQuality}
        onClick={handleCanvasClick}
        onContextMenu={handleCanvasContextMenu}
        className={`block h-full w-full ${
          isDragging
            ? 'cursor-grabbing'
            : selectedArmies.length > 0
              ? 'cursor-crosshair'
              : 'cursor-grab'
        }`}
      />

      {/* LIGHTWEIGHT VIEWPORT-CULLED SVG OVERLAY (ONLY ~60–180 live elements: arrows, labels, real cities, armies, microstates) */}
      <svg
        ref={svgRef}
        viewBox={`${viewBox[0]} ${viewBox[1]} ${viewBox[2]} ${viewBox[3]}`}
        data-graphics-quality={graphicsQuality}
        shapeRendering={qualitySpec.svgShapeRendering}
        className="pointer-events-none absolute inset-0 h-full w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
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
          <marker
            id="naval-arrow-player"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
          </marker>
          <marker
            id="naval-arrow-enemy"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#FB7185" />
          </marker>
        </defs>

        {/* LAYER 1C: Dedicated Clickable Hit-Targets for Microstates (Andorra, Monaco, San Marino, Vaticano, Liechtenstein) */}
        <g style={{ pointerEvents: 'auto' }}>
          {microstateProvinces.map((prov) => {
            const owner = campaign.nations[prov.ownerSlug];
            if (!owner || owner.annexedBy) return null;
            const [cx, cy] = prov.center;
            if (cx < minOverlayX || cx > maxOverlayX || cy < minOverlayY || cy > maxOverlayY) {
              return null;
            }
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
                onContextMenu={(e) => handleProvinceContextMenu(e, prov)}
                onMouseEnter={() => {
                  hoveredProvIdRef.current = prov.id;
                  setHoveredProvId(prov.id);
                }}
                onMouseLeave={() => {
                  if (hoveredProvIdRef.current === prov.id) {
                    hoveredProvIdRef.current = null;
                    setHoveredProvId(null);
                  }
                }}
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
                <circle cx={cx} cy={cy} r={hitR} fill="transparent" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={pinR}
                  fill={getProvinceFillColorFast(
                    prov,
                    nationFillBySlug,
                    activeClaimsByProvince,
                    player.slug,
                    lensMode
                  )}
                  stroke={isHovered || isSelected ? '#FFF5D1' : isPlayerOwned ? '#E5C068' : '#E2E8F0'}
                  strokeWidth={(isHovered || isSelected ? 1.1 : 0.65) * s}
                  fillOpacity={0.95}
                />
              </g>
            );
          })}
        </g>

        {/* LAYER 2: Active Army March Arrows & Naval Invasion Arcs */}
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

          {hoverPathPreviews.map(({ army, path }) => {
            const startProv = campaign.provinces[army.provinceId];
            if (!startProv) return null;
            const pts: [number, number][] = [startProv.center];
            for (const pid of path) {
              const p = campaign.provinces[pid];
              if (p) pts.push(p.center);
            }
            if (pts.length < 2) return null;
            const d = pts
              .map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt[0]},${pt[1]}`)
              .join(' ');
            return (
              <path
                key={`hover_preview_${army.id}`}
                d={d}
                fill="none"
                stroke="#38BDF8"
                strokeOpacity={0.92}
                strokeWidth={2.0 / Math.pow(zoomScale, 0.6)}
                strokeDasharray={`${3.2 / Math.pow(zoomScale, 0.5)} ${2.4 / Math.pow(zoomScale, 0.5)}`}
                markerEnd="url(#naval-arrow-player)"
              />
            );
          })}

          {(campaign.navalInvasions ?? []).map((inv) => {
            const origin = campaign.provinces[inv.originProvinceId];
            const target = campaign.provinces[inv.targetProvinceId];
            if (!origin || !target) return null;
            const [x1, y1] = origin.center;
            const [x2, y2] = target.center;
            const dx = x2 - x1;
            const dy = y2 - y1;
            const dist = Math.max(1, Math.hypot(dx, dy));
            const curveLift = Math.min(48, Math.max(10, dist * 0.24));
            const mx = (x1 + x2) / 2 - (dy / dist) * curveLift;
            const my = (y1 + y2) / 2 + (dx / dist) * curveLift;

            const progress = Math.max(
              0.08,
              Math.min(0.92, (inv.daysTotal - inv.daysRemaining) / Math.max(1, inv.daysTotal))
            );
            const t = progress;
            const shipX = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
            const shipY = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;

            const isMine = inv.ownerSlug === player.slug;
            const s = 1 / Math.pow(zoomScale, 0.65);

            return (
              <g key={`naval_${inv.id}`}>
                <path
                  d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                  fill="none"
                  stroke={isMine ? '#38BDF8' : '#FB7185'}
                  strokeWidth={(isMine ? 2.2 : 1.7) * s}
                  strokeDasharray={`${5 * s} ${3 * s}`}
                  markerEnd={isMine ? 'url(#naval-arrow-player)' : 'url(#naval-arrow-enemy)'}
                />
                <rect
                  x={shipX - 11 * s}
                  y={shipY - 5.2 * s}
                  width={22 * s}
                  height={10.4 * s}
                  rx={1.8 * s}
                  fill={isMine ? '#0C2D48' : '#4C1420'}
                  stroke={isMine ? '#7DD3FC' : '#FDA4AF'}
                  strokeWidth={1.0 * s}
                />
                <text
                  x={shipX}
                  y={shipY + 2.1 * s}
                  textAnchor="middle"
                  fill="#F0F9FF"
                  fontSize={5.4 * s}
                  fontWeight={700}
                  fontFamily="ui-monospace, monospace"
                >
                  ⚓{inv.divisions}·{inv.daysRemaining}g
                </text>
              </g>
            );
          })}
        </g>

        {/* LAYER 3: HOI4 Territory-Spanning Nation Names & Authentic Real City Markers */}
        <g style={{ pointerEvents: 'none' }}>
          {nationLabelAnchors.map(({ nation, x, y, provCount, placement }) => {
            const padX = placement.spanWidth * 0.65;
            const padY = placement.spanHeight * 0.65;
            if (
              x + padX < minOverlayX ||
              x - padX > maxOverlayX ||
              y + padY < minOverlayY ||
              y - padY > maxOverlayY
            ) {
              return null;
            }
            const isPlayer = nation.slug === player.slug;
            const isSelected = nation.slug === selectedNationSlug;
            const isWarEnemy = warEnemySet.has(nation.slug);
            const isMicrostate =
              MICROSTATE_SLUGS.has(nation.slug) || (nation.powerScore < 20 && provCount === 1);

            const screenFontPx = placement.fontSize * zoomScale;
            const showLabel = isMicrostate
              ? isPlayer || isSelected || isWarEnemy || effectiveZoom >= 10
              : isPlayer || isSelected || isWarEnemy || screenFontPx >= 5.2;

            if (!showLabel) return null;

            const effectiveFontSize =
              isPlayer || isSelected
                ? Math.max(placement.fontSize, 4.6 / Math.pow(zoomScale, 0.65))
                : placement.fontSize;
            const lineHeight = effectiveFontSize * 1.12;
            const totalH = lineHeight * (placement.lines.length - 1);
            // Gently soften grand territory watermark when zoomed super close so cities/armies stay crisp
            const labelOpacity =
              zoomScale > 4.5
                ? Math.max(0.36, 0.88 - (zoomScale - 4.5) * 0.08)
                : isPlayer || isSelected
                  ? 0.94
                  : 0.84;

            return (
              <g
                key={`lbl_${nation.slug}`}
                data-testid={`territory-label-${nation.slug}`}
                transform={
                  Math.abs(placement.angleDeg) > 1.5
                    ? `translate(${x} ${y}) rotate(${placement.angleDeg.toFixed(1)})`
                    : `translate(${x} ${y})`
                }
                opacity={labelOpacity}
              >
                {placement.lines.map((lineText, idx) => (
                  <text
                    key={idx}
                    x={0}
                    y={-totalH * 0.5 + idx * lineHeight}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isPlayer ? '#FDE68A' : isWarEnemy ? '#FECACA' : '#F2EEE2'}
                    fontFamily='Georgia, "Times New Roman", serif'
                    fontSize={effectiveFontSize}
                    fontWeight={700}
                    letterSpacing={placement.letterSpacing}
                    style={{
                      paintOrder: 'stroke',
                      stroke: '#07111C',
                      strokeWidth: Math.max(effectiveFontSize * 0.14, 1.35 / Math.pow(zoomScale, 0.6)),
                      strokeLinejoin: 'round',
                    }}
                  >
                    {lineText}
                  </text>
                ))}
              </g>
            );
          })}

          {/* LAYER 3B: Capital Stars (★), Major City Markers (■) & Viewport-Culled Real City Dots (●) */}
          {(() => {
            const qZoom = effectiveZoom + qualitySpec.cityLabelZoomBoost;
            const showDivisions = qZoom >= 4.9 || (isRegionalTheater && qZoom >= 3.8);
            const showMajors = qZoom >= 3.4 || isRegionalTheater;
            const candidates = showDivisions
              ? urbanProvinces
              : showMajors
                ? [...capitalProvinces, ...majorCityProvinces]
                : capitalProvinces;

            const s = 1 / Math.pow(zoomScale, 0.62);
            const maxMicro = qualitySpec.maxVisibleMicroCities;
            let microCount = 0;

            return candidates.map((prov) => {
              const [cx, cy] = prov.center;
              if (cx < minOverlayX || cx > maxOverlayX || cy < minOverlayY || cy > maxOverlayY) {
                return null;
              }

              const owner = campaign.nations[prov.ownerSlug];
              if (!owner || owner.annexedBy) return null;
              const isMicro = MICROSTATE_SLUGS.has(owner.slug);
              if (isMicro && effectiveZoom < 12) return null;

              const cities = prov.cities ?? [];
              const mainCity = cities.find((c) => c.isCapital) ?? cities[0];
              if (!mainCity) return null;

              const showCapitalStar =
                prov.isCapital &&
                (isRegionalTheater ||
                  effectiveZoom >= 2.2 ||
                  owner.slug === player.slug ||
                  owner.powerScore >= 52);
              const showMajorCityMarker =
                !prov.isCapital &&
                prov.victoryPoints >= 6 &&
                (qZoom >= 3.4 || (isRegionalTheater && prov.victoryPoints >= 8));
              const showDivisionCityMarker =
                !prov.isCapital && !showMajorCityMarker && showDivisions;

              if (!showCapitalStar && !showMajorCityMarker && !showDivisionCityMarker) return null;
              if (showDivisionCityMarker) {
                if (microCount >= maxMicro) return null;
                microCount++;
              }

              const markerX = cx - (prov.isCapital ? 5.2 : 0) * s;
              const markerY = cy + (prov.isCapital ? 6.8 : 4.2) * s;
              const showCityText =
                (prov.isCapital && (qZoom >= 3.6 || (isRegionalTheater && owner.powerScore >= 36))) ||
                (showMajorCityMarker && qZoom >= 5.2) ||
                (showDivisionCityMarker && qZoom >= 6.8);

              return (
                <g key={`city_vp_${prov.id}`}>
                  {showCapitalStar ? (
                    <polygon
                      points={buildStarPoints(markerX, markerY, 3.6 * s, 1.55 * s)}
                      fill="#FACC15"
                      stroke="#1C1404"
                      strokeWidth={0.75 * s}
                    />
                  ) : showMajorCityMarker ? (
                    <rect
                      x={markerX - 1.65 * s}
                      y={markerY - 1.65 * s}
                      width={3.3 * s}
                      height={3.3 * s}
                      fill={prov.victoryPoints >= 10 ? '#FDE68A' : '#E2E8F0'}
                      stroke="#0A131E"
                      strokeWidth={0.65 * s}
                    />
                  ) : (
                    <circle
                      cx={markerX}
                      cy={markerY}
                      r={1.25 * s}
                      fill="#CBD5E1"
                      fillOpacity={0.86}
                      stroke="#0A131E"
                      strokeWidth={0.5 * s}
                    />
                  )}
                  {showCityText && (
                    <text
                      x={markerX + (prov.isCapital ? 4.8 : showMajorCityMarker ? 3.1 : 2.3) * s}
                      y={markerY + 1.5 * s}
                      textAnchor="start"
                      fill={
                        prov.isCapital
                          ? '#FDE68A'
                          : showMajorCityMarker
                            ? '#D5E0EC'
                            : '#B7C7D8'
                      }
                      fillOpacity={prov.isCapital ? 0.96 : showMajorCityMarker ? 0.88 : 0.82}
                      fontSize={(prov.isCapital ? 5.1 : showMajorCityMarker ? 4.3 : 3.6) * s}
                      fontWeight={prov.isCapital ? 700 : 500}
                      style={{
                        paintOrder: 'stroke',
                        stroke: '#071019',
                        strokeWidth: (showDivisionCityMarker ? 1.15 : 1.4) * s,
                      }}
                    >
                      {mainCity.name} ({prov.victoryPoints})
                    </text>
                  )}
                </g>
              );
            });
          })()}
        </g>

        {/* LAYER 4: Viewport-Culled Physical On-Map Army Counters (HoI4 NATO-style Division Chits) */}
        <g style={{ pointerEvents: 'auto' }}>
          {Object.entries(armiesByProvince).map(([provId, unitList]) => {
            const prov = campaign.provinces[provId];
            if (!prov) return null;
            const [pcx, pcy] = prov.center;
            if (pcx < minOverlayX || pcx > maxOverlayX || pcy < minOverlayY || pcy > maxOverlayY) {
              return null;
            }

            return unitList.map((army, idx) => {
              const isMine = army.ownerSlug === player.slug;
              const isEnemy = warEnemySet.has(army.ownerSlug);
              const isSelected = selectedArmyIdSet.has(army.id);
              const owner = campaign.nations[army.ownerSlug];
              if (
                !isMine &&
                !isEnemy &&
                (MICROSTATE_SLUGS.has(army.ownerSlug) ||
                  (army.divisions <= 2 && (owner?.powerScore ?? 0) < 22)) &&
                zoomScale < 15
              ) {
                return null;
              }
              const isWideEurasiaOverview = campaign.theater === 'europa_eurasia' && zoomScale < 1.5;
              if (!isMine && !isEnemy && isWideEurasiaOverview && army.divisions < 7) return null;
              if (!isMine && !isEnemy && !isRegionalTheater && zoomScale < 3.0 && army.divisions < 10) return null;

              const s = (isWideEurasiaOverview ? 0.78 : 1) / Math.pow(zoomScale, 0.68);
              const w = 15.5 * s;
              const h = 9.5 * s;
              const offsetX = (idx - (unitList.length - 1) / 2) * (w * 0.9);
              const cx = pcx + offsetX;
              const cy = pcy;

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
                    if (isDraggingRef.current) return;
                    if (isMine) {
                      if (e.shiftKey) {
                        const next = isSelected
                          ? selectedArmyIds.filter((id) => id !== army.id)
                          : [...selectedArmyIds, army.id];
                        onSelectArmies(next);
                      } else {
                        onSelectArmies(isSelected && selectedArmyIds.length === 1 ? [] : [army.id]);
                      }
                    } else if (selectedArmies.length > 0) {
                      onOrderArmiesMove(
                        selectedArmies.map((a) => a.id),
                        prov.id
                      );
                    } else {
                      onSelectNation(army.ownerSlug);
                    }
                  }}
                  onContextMenu={(e) => handleProvinceContextMenu(e, prov)}
                  style={{ cursor: 'pointer' }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${army.name}: ${army.divisions} divisioni di ${owner?.name ?? army.ownerSlug} a ${prov.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      if (isMine) onSelectArmies(isSelected ? [] : [army.id]);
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
                  <rect
                    x={cx - w / 2 + 0.8 * s}
                    y={cy - h / 2 + 0.8 * s}
                    width={1.8 * s}
                    height={Math.max(1 * s, (h - 1.6 * s) * (army.organization / 100))}
                    fill={army.organization > 50 ? '#34D399' : '#F59E0B'}
                  />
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
            const [bx, by] = prov.center;
            if (bx < minOverlayX || bx > maxOverlayX || by < minOverlayY || by > maxOverlayY) {
              return null;
            }
            const s = 1 / Math.pow(zoomScale, 0.65);
            return (
              <g key={battle.id}>
                <circle
                  cx={bx}
                  cy={by - 7 * s}
                  r={6.2 * s}
                  fill="#991B1B"
                  stroke="#FDE68A"
                  strokeWidth={1.2 * s}
                />
                <text
                  x={bx}
                  y={by - 5 * s}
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

      {/* Top-Right Quick Diplomacy Nation Selector (Memoized) */}
      <div data-map-hud="true">
        <QuickDiplomacySelect
          options={diplomacyOptions}
          totalCount={totalNationsCount}
          selectedNationSlug={selectedNationSlug}
          onSelect={handleDropdownSelect}
        />
      </div>

      {/* Active Historical Empire Border Preview Legend (top-left) */}
      {highlightedEmpireName && highlightedProvinceIds && highlightedProvinceIds.size > 0 && (
        <div
          data-map-hud="true"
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

      {/* Hover Province & Nation Tactical Tooltip (shows ONLY real cities when present!) */}
      {hoveredProv && hoveredOwner && (() => {
        const tSpec = TERRAIN_MODIFIERS[hoveredProv.terrain];
        const previewHit = hoverPathPreviews[0];
        return (
          <div
            data-testid="province-hover-tooltip"
            className={`pointer-events-none absolute z-10 w-[320px] max-w-[calc(100vw-24px)] border border-[#304358] bg-[#0D1621]/96 px-3 py-2 text-xs text-[#E8EEF5] shadow-xl ${
              hasTutorialBanner ? 'top-14 right-3' : highlightedEmpireName ? 'top-14 left-3' : 'top-3 left-3'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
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
              </div>
              <span className="shrink-0 font-mono text-[11px] font-bold text-[#F5D57A] tabular-nums">
                {hoveredProv.victoryPoints} PV · {hoveredProv.territoryValuePct}%
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-[#B6C4D4]">
              <span className="font-medium text-[#DCE4EE]">{hoveredOwner.name}</span>
              <span>· Regione:</span>
              <span className="font-semibold text-[#93C5FD]">
                {hoveredProv.regionName || hoveredProv.name}
              </span>
              {(() => {
                const regStat = regionStatsById[hoveredProv.regionId || hoveredProv.id];
                if (!regStat || regStat.tileCount <= 1) return null;
                return (
                  <span className="font-mono text-[10px] text-[#8AA0B8] tabular-nums">
                    ({regStat.tileCount} tile · {regStat.totalVp} PV reg.)
                  </span>
                );
              })()}
            </div>
            <div className="mt-0.5 text-[11px] text-[#A8B7C8]">
              <span className="inline-flex items-center gap-1 font-semibold text-[#F6F3EC]">
                <span
                  className="inline-block h-2 w-2"
                  style={{ backgroundColor: tSpec.mapColor }}
                />
                {TERRAIN_LABELS[hoveredProv.terrain]}
              </span>
              {hoveredProv.isCoastal ? ' · Porto' : ''} · Pot. {hoveredOwner.powerScore}
            </div>

            {hoveredProv.cities && hoveredProv.cities.length > 0 && (
              <div className="mt-1.5 border-t border-[#1E2E40] pt-1 text-[10.5px]">
                <span className="block text-[9.5px] font-semibold tracking-wider text-[#7F93A8] uppercase">
                  Città nella tile &amp; Punti Vittoria
                </span>
                <div className="mt-0.5 flex flex-wrap gap-x-2.5 gap-y-0.5 font-mono tabular-nums">
                  {hoveredProv.cities.map((c) => (
                    <span
                      key={c.name}
                      className={c.isCapital ? 'font-bold text-[#FDE68A]' : 'text-[#DCE5F0]'}
                    >
                      {c.isCapital ? '★ ' : '▪ '}
                      {c.name} ({c.vp} PV)
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 border-t border-[#1E2E40] pt-1 font-mono text-[10.5px] tabular-nums">
              <span className={tSpec.attackMod >= 0 ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'}>
                Att {formatSignedPct(tSpec.attackMod)}
              </span>
              <span className={tSpec.defenseMod > 0 ? 'text-[#7DD3FC]' : 'text-[#94A3B8]'}>
                Dif {formatSignedPct(tSpec.defenseMod)}
              </span>
              <span className={tSpec.speedPctDelta >= 0 ? 'text-[#6EE7B7]' : 'text-[#FCD34D]'}>
                Vel {tSpec.speedPctDelta >= 0 ? `+${tSpec.speedPctDelta}%` : `${tSpec.speedPctDelta}%`}
              </span>
              {tSpec.attritionPerDay > 0 && (
                <span className="text-[#FB923C]">Logoramento</span>
              )}
            </div>
            <p className="mt-0.5 text-[10px] leading-snug text-[#8FA2B6]">{tSpec.summary}</p>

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
            {(() => {
              const provClaims = getActiveClaimsOnProvince(
                campaign.claims ?? [],
                campaign.provinces,
                hoveredProv.id
              );
              if (provClaims.length === 0) return null;
              return (
                <div className="mt-1 border-t border-[#2E2614] pt-1 text-[10.5px]">
                  <span className="block font-semibold text-[#FDE047]">
                    Rivendicata da:
                  </span>
                  {provClaims.slice(0, 3).map((c) => {
                    const claimant = campaign.nations[c.claimantSlug];
                    return (
                      <div key={c.id} className="text-[#F5DFB0]">
                        • {claimant?.name ?? c.claimantSlug}{' '}
                        <span className="font-mono text-[9.5px] text-[#F59E0B]">
                          [{CLAIM_SOURCE_LABELS[c.source]}]
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
            <div className="mt-0.5 text-[10px] text-[#8E9FAD]">
              {getSubIdeologySpec(hoveredOwner.subIdeology).name}
              {hoveredOwner.slug !== player.slug && (
                <> · {POSITIONING_LABELS[getTerritorialPositioning(player, hoveredOwner)]}</>
              )}
            </div>
            {selectedArmies.length > 0 && (
              <div className="mt-1 border-t border-[#223244] pt-1 text-[10.5px] text-[#7DD3FC]">
                {previewHit
                  ? `Marcia stimata: ~${previewHit.days}g (${hoverPathPreviews.length} arm.) · Clic o Tasto Destro per muovere`
                  : reachablePreviewSet.has(hoveredProv.id)
                    ? 'Clic o Tasto Destro per ordinare la marcia qui'
                    : 'Territorio neutrale: dichiara guerra prima di invadere'}
              </div>
            )}
          </div>
        );
      })()}

      {/* Terrain Lens Cartographic Legend */}
      {lensMode === 'terrain' && (
        <div
          data-map-hud="true"
          data-testid="terrain-lens-legend"
          className="absolute right-3 bottom-14 z-10 w-[268px] border border-[#31455C] bg-[#0D1621]/96 px-3 py-2 text-[11px] text-[#DCE4EE] shadow-xl"
        >
          <div className="flex items-center gap-1.5 border-b border-[#223244] pb-1 font-semibold text-[#F5D57A]">
            <Mountain className="h-3.5 w-3.5" />
            <span>Legenda Terreni (Att / Dif / Vel)</span>
          </div>
          <div className="mt-1.5 space-y-1">
            {(Object.keys(TERRAIN_MODIFIERS) as TerrainType[]).map((tid) => {
              const t = TERRAIN_MODIFIERS[tid];
              return (
                <div key={tid} className="flex items-center justify-between gap-2 text-[10.5px]">
                  <span className="flex items-center gap-1.5 text-[#E2E8F0]">
                    <span className="inline-block h-2.5 w-2.5 shrink-0" style={{ backgroundColor: t.mapColor }} />
                    {t.label}
                  </span>
                  <span className="font-mono tabular-nums text-[10px]">
                    <span className={t.attackMod >= 0 ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'}>
                      {formatSignedPct(t.attackMod)}
                    </span>
                    {' / '}
                    <span className={t.defenseMod > 0 ? 'text-[#7DD3FC]' : 'text-[#94A3B8]'}>
                      {formatSignedPct(t.defenseMod)}
                    </span>
                    {' / '}
                    <span className={t.speedPctDelta >= 0 ? 'text-[#6EE7B7]' : 'text-[#FCD34D]'}>
                      {t.speedPctDelta >= 0 ? `+${t.speedPctDelta}%` : `${t.speedPctDelta}%`}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Claims Lens Legend */}
      {lensMode === 'claims' && (
        <div
          data-map-hud="true"
          data-testid="claims-lens-legend"
          className="absolute right-3 bottom-14 z-10 w-[268px] border border-[#3B4E64] bg-[#0D1621]/96 px-3 py-2 text-[11px] text-[#DCE4EE] shadow-xl"
        >
          <div className="border-b border-[#223244] pb-1 font-semibold text-[#F5D57A]">
            Legenda Rivendicazioni Territoriali
          </div>
          <div className="mt-1.5 space-y-1 text-[10.5px]">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 shrink-0 bg-[#D97706]" />
              <span>Parti di regioni rivendicate da te</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 shrink-0 bg-[#B91C1C]" />
              <span>Tuoi territori rivendicati da altri stati</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 shrink-0 bg-[#7C3AED]" />
              <span>Dispute storiche o da focus tra terzi</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 shrink-0 bg-[#2D5A4B]" />
              <span>Tuo territorio nazionale sicuro</span>
            </div>
          </div>
        </div>
      )}

      {/* Simplified Quick Army Roster & Tactical Movement Command Bar */}
      {playerArmies.length > 0 && (() => {
        const primaryProv = selectedArmy ? campaign.provinces[selectedArmy.provinceId] : null;
        const primaryTerrain = primaryProv ? TERRAIN_MODIFIERS[primaryProv.terrain] : null;
        const anyMoving = selectedArmies.some((a) => a.path.length > 0);
        const allSelected = selectedArmies.length === playerArmies.length;
        const totalSelectedDivs = selectedArmies.reduce((s, a) => s + a.divisions, 0);

        return (
          <div
            data-map-hud="true"
            data-testid="army-command-bar"
            className="absolute bottom-14 left-3 z-10 flex max-w-[min(740px,calc(100vw-24px))] flex-col gap-1.5 border border-[#34485E] bg-[#0D1622]/96 px-3 py-2 text-xs shadow-xl"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-wider text-[#9FB0C3]">
                <Users className="h-3.5 w-3.5 text-[#E5C068]" />
                Armate:
              </span>

              <button
                type="button"
                data-testid="select-all-armies-btn"
                onClick={() =>
                  onSelectArmies(allSelected ? [] : playerArmies.map((a) => a.id))
                }
                className={`min-h-[26px] cursor-pointer border px-2 text-[11px] font-semibold transition-colors ${
                  allSelected
                    ? 'border-[#DFB963] bg-[#C89B3C] text-[#0C1219]'
                    : 'border-[#2D4055] bg-[#142130] text-[#DCE4EE] hover:border-[#C89B3C]'
                }`}
              >
                Tutte ({playerArmies.length})
              </button>

              {playerArmies.slice(0, 6).map((army, idx) => {
                const active = selectedArmyIdSet.has(army.id);
                const prov = campaign.provinces[army.provinceId];
                return (
                  <button
                    key={army.id}
                    type="button"
                    data-testid={`roster-army-${idx}`}
                    onClick={(e) => {
                      if (e.shiftKey) {
                        const next = active
                          ? selectedArmyIds.filter((id) => id !== army.id)
                          : [...selectedArmyIds, army.id];
                        onSelectArmies(next);
                      } else {
                        onSelectArmies([army.id]);
                        centerOnProvince(army.provinceId);
                      }
                    }}
                    title={`${army.name} a ${prov?.name ?? ''} (${army.divisions} div., Org ${army.organization}%)`}
                    className={`min-h-[26px] cursor-pointer border px-2 font-mono text-[11px] tabular-nums transition-colors ${
                      active
                        ? 'border-[#F5D57A] bg-[#24364B] text-[#FDE68A]'
                        : 'border-[#243447] bg-[#111B27] text-[#B8C6D6] hover:border-[#4F6987] hover:text-white'
                    }`}
                  >
                    {idx + 1}ª ({army.divisions})
                    {army.path.length > 0 ? ' →' : ''}
                  </button>
                );
              })}

              {selectedArmies.length > 0 && anyMoving && (
                <button
                  type="button"
                  onClick={() => onStopArmies(selectedArmyIds)}
                  className="inline-flex min-h-[26px] cursor-pointer items-center gap-1 border border-[#5C3A3A] bg-[#29171A] px-2 text-[11px] font-medium text-[#FCA5A5] hover:border-[#EF4444]"
                >
                  <Square className="h-2.5 w-2.5 fill-current" />
                  Ferma
                </button>
              )}

              {selectedArmies.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectArmies([])}
                  className="min-h-[26px] cursor-pointer border border-[#2D3E52] bg-[#131E2B] px-2 text-[11px] text-[#9EB0C3] hover:text-white"
                >
                  Esci
                </button>
              )}

              {playerAtWar && (
                <button
                  type="button"
                  data-testid="auto-advance-armies-btn"
                  onClick={onAutoAdvanceArmies}
                  className="ml-auto inline-flex min-h-[28px] cursor-pointer items-center gap-1.5 border border-[#DFB963] bg-[#C89B3C] px-2.5 text-[11px] font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
                >
                  <Swords className="h-3.5 w-3.5" />
                  Avanza Fronte
                </button>
              )}
            </div>

            {selectedArmies.length > 0 ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#1F2E40] pt-1.5 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#F6F3EC]">
                  <Crosshair className="h-3.5 w-3.5 text-[#E5C068]" />
                  {selectedArmies.length === 1 && selectedArmy
                    ? `${selectedArmy.name} · ${selectedArmy.divisions} div. (Org. ${selectedArmy.organization}%)`
                    : `${selectedArmies.length} armate selezionate · ${totalSelectedDivs} div. totali`}
                </span>

                {primaryProv && primaryTerrain && (
                  <span
                    data-testid="selected-army-terrain-badge"
                    className="inline-flex items-center gap-1.5 font-mono text-[10.5px] tabular-nums"
                  >
                    <span
                      className="inline-block h-2 w-2"
                      style={{ backgroundColor: primaryTerrain.mapColor }}
                    />
                    <span className="text-[#DCE4EE]">{primaryTerrain.label}:</span>
                    <span className={primaryTerrain.attackMod >= 0 ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'}>
                      Att {formatSignedPct(primaryTerrain.attackMod)}
                    </span>
                    <span className="text-[#7DD3FC]">
                      Dif {formatSignedPct(primaryTerrain.defenseMod)}
                    </span>
                    <span className={primaryTerrain.speedPctDelta >= 0 ? 'text-[#6EE7B7]' : 'text-[#FCD34D]'}>
                      Vel {primaryTerrain.speedPctDelta >= 0 ? `+${primaryTerrain.speedPctDelta}%` : `${primaryTerrain.speedPctDelta}%`}
                    </span>
                  </span>
                )}

                <span className="text-[#8FA2B6]">
                  · Clic o Tasto Destro su una provincia per muovere
                </span>
              </div>
            ) : (
              <div className="text-[11px] text-[#8FA2B6]">
                <Shield className="mr-1 inline h-3 w-3 text-[#7DD3FC]" />
                Scegli un’armata sopra (o <strong className="text-[#DCE4EE]">Tasto Destro</strong> su una provincia) per muovere subito le truppe.
              </div>
            )}
          </div>
        );
      })()}

      {/* Bottom Perimeter Map Dock: Region Focus + Map Lens + Zoom */}
      <div
        data-map-hud="true"
        className="pointer-events-none absolute right-3 bottom-3 left-3 z-10 flex flex-wrap items-center justify-between gap-2"
      >
        <div className="pointer-events-auto flex items-center gap-1 overflow-x-auto border border-[#2B3C50] bg-[#0E1723]/95 p-1">
          {campaign.theater && campaign.theater !== 'world' ? (
            <button
              type="button"
              onClick={handleResetTheaterView}
              className="min-h-[32px] shrink-0 cursor-pointer bg-[#C89B3C] px-3 text-xs font-semibold text-[#0C1219] whitespace-nowrap"
            >
              {campaign.theater === 'custom' && campaign.customContinents
                ? `Custom: ${formatContinentsSummary(campaign.customContinents)} (${totalNationsCount} stati)`
                : `Teatro: ${THEATER_LABELS[campaign.theater]} (${totalNationsCount} stati)`}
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

        <div className="pointer-events-auto flex items-center gap-2">
          <div
            role="group"
            aria-label="Modalità mappa"
            className="flex items-center gap-1 border border-[#2B3C50] bg-[#0E1723]/95 p-1"
          >
            {(
              [
                ['political', 'Politica'],
                ['terrain', 'Terreno'],
                ['claims', 'Rivendicazioni'],
                ['ideology', 'Ideologia'],
                ['strength', 'Potenza'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                data-testid={`lens-btn-${mode}`}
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
              onClick={handleResetTheaterView}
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
