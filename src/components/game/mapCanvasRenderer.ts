import {
  MapLensMode,
  ProvinceTile,
  TERRAIN_MODIFIERS,
} from '../../game/gameTypes';
import { MAP_HEIGHT, MAP_WIDTH } from '../../game/worldMapGeometry';

export interface CachedPathGeometry {
  path: Path2D;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface ActiveClaimMeta {
  hasPlayerClaim: boolean;
  hasForeignOnPlayer: boolean;
  count: number;
}

export interface OutlineEntry {
  id: string;
  d: string;
  geom: CachedPathGeometry;
}

export interface ProvinceSpatialEntry {
  prov: ProvinceTile;
  geom: CachedPathGeometry;
}

export interface ProvinceSpatialIndex {
  entries: ProvinceSpatialEntry[];
  gridCols: number;
  gridRows: number;
  cellW: number;
  cellH: number;
  cells: Int32Array[];
}

export interface StaticMapRenderInput {
  entries: ProvinceSpatialEntry[];
  backgroundLandGeom: CachedPathGeometry | null;
  nationFillBySlug: Record<string, string>;
  activeClaimsByProvince: Record<string, ActiveClaimMeta>;
  lensMode: MapLensMode;
  playerSlug: string;
  selectedNationSlug: string | null;
  hasSelectedArmies: boolean;
  reachablePreviewSet: Set<string>;
  selectedPathProvIds: Set<string>;
  regionOutlines: OutlineEntry[];
  nationOutlines: OutlineEntry[];
  highlightedProvinceIds?: Set<string> | null;
  provinceById: Record<string, ProvinceTile>;
  showAmbientEffects: boolean;
}

export interface ViewportTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
  minVx: number;
  minVy: number;
  maxVx: number;
  maxVy: number;
}

export const CACHE_PAD = 40;
export const CACHE_WORLD_W = MAP_WIDTH + CACHE_PAD * 2;
export const CACHE_WORLD_H = MAP_HEIGHT + CACHE_PAD * 2;

const MAX_GEOM_CACHE_SIZE = 24000;
const pathGeometryCache = new Map<string, CachedPathGeometry>();

/**
 * Fast, allocation-light SVG path AABB extractor + Path2D parser with memoization.
 * Because `prov.svgPath` strings are immutable across campaign turns, all 6,000+ Path2D
 * objects are built ONCE per era/theater and reused instantaneously across war/peace ticks.
 */
export function getCachedPathGeometry(svgPath: string): CachedPathGeometry {
  const existing = pathGeometryCache.get(svgPath);
  if (existing) return existing;

  if (pathGeometryCache.size >= MAX_GEOM_CACHE_SIZE) {
    pathGeometryCache.clear();
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  const len = svgPath.length;
  let i = 0;
  let readingY = false;
  let curX = 0;

  while (i < len) {
    const ch = svgPath.charCodeAt(i);
    // Digit 0-9 (48-57), '-' (45), '.' (46)
    if ((ch >= 48 && ch <= 57) || ch === 45 || ch === 46) {
      let start = i;
      i++;
      while (i < len) {
        const c = svgPath.charCodeAt(i);
        if ((c >= 48 && c <= 57) || c === 46) {
          i++;
        } else {
          break;
        }
      }
      const val = Number(svgPath.slice(start, i));
      if (Number.isFinite(val)) {
        if (!readingY) {
          curX = val;
          readingY = true;
        } else {
          if (curX < minX) minX = curX;
          if (curX > maxX) maxX = curX;
          if (val < minY) minY = val;
          if (val > maxY) maxY = val;
          readingY = false;
        }
      }
    } else {
      // Command letters M/L/Z reset pair tracking cleanly
      if (ch === 77 || ch === 76 || ch === 90 || ch === 109 || ch === 108 || ch === 122) {
        readingY = false;
      }
      i++;
    }
  }

  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = 0;
    maxY = 0;
  }

  const geom: CachedPathGeometry = {
    path: new Path2D(svgPath),
    minX,
    minY,
    maxX,
    maxY,
  };
  pathGeometryCache.set(svgPath, geom);
  return geom;
}

export function getProvinceFillColorFast(
  prov: ProvinceTile,
  nationFillBySlug: Record<string, string>,
  activeClaimsByProvince: Record<string, ActiveClaimMeta>,
  playerSlug: string,
  lensMode: MapLensMode
): string {
  if (lensMode === 'terrain') {
    return TERRAIN_MODIFIERS[prov.terrain]?.mapColor ?? '#6E7F5B';
  }
  if (lensMode === 'claims') {
    const claimMeta = activeClaimsByProvince[prov.id];
    if (claimMeta) {
      if (claimMeta.hasPlayerClaim) return '#D97706';
      if (claimMeta.hasForeignOnPlayer) return '#B91C1C';
      return '#7C3AED';
    }
    if (prov.ownerSlug === playerSlug) return '#2D5A4B';
    return '#243242';
  }
  return nationFillBySlug[prov.ownerSlug] ?? '#27384B';
}

/**
 * Computes exact SVG `preserveAspectRatio="xMidYMid meet"` transform parameters so
 * Canvas2D and the lightweight overlay SVG stay pixel-locked at every viewport size.
 */
export function computeViewportTransform(
  viewBox: [number, number, number, number],
  widthCss: number,
  heightCss: number
): ViewportTransform {
  const [vx, vy, vw, vh] = viewBox;
  const safeW = Math.max(1, widthCss);
  const safeH = Math.max(1, heightCss);
  const scale = Math.min(safeW / Math.max(1, vw), safeH / Math.max(1, vh));
  const offsetX = (safeW - vw * scale) / 2;
  const offsetY = (safeH - vh * scale) / 2;

  const minVx = vx - offsetX / scale;
  const minVy = vy - offsetY / scale;
  const maxVx = vx + (safeW - offsetX) / scale;
  const maxVy = vy + (safeH - offsetY) / scale;

  return { scale, offsetX, offsetY, minVx, minVy, maxVx, maxVy };
}

export function clientToMapCoords(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  viewBox: [number, number, number, number]
): [number, number] {
  const tf = computeViewportTransform(viewBox, rect.width, rect.height);
  const px = clientX - rect.left;
  const py = clientY - rect.top;
  return [
    viewBox[0] + (px - tf.offsetX) / tf.scale,
    viewBox[1] + (py - tf.offsetY) / tf.scale,
  ];
}

/**
 * Builds an O(1) spatial hash grid over provinces for instant hover/click hit-testing.
 * Entries inside each grid cell are stored in reverse paint order so microstates & enclaves win hits.
 */
export function buildProvinceSpatialIndex(provincesList: ProvinceTile[]): ProvinceSpatialIndex {
  const gridCols = 120;
  const gridRows = 60;
  const cellW = MAP_WIDTH / gridCols;
  const cellH = MAP_HEIGHT / gridRows;
  const totalCells = gridCols * gridRows;

  const entries: ProvinceSpatialEntry[] = new Array(provincesList.length);
  const buckets: number[][] = Array.from({ length: totalCells }, () => []);

  for (let idx = 0; idx < provincesList.length; idx++) {
    const prov = provincesList[idx];
    const geom = getCachedPathGeometry(prov.svgPath);
    entries[idx] = { prov, geom };
  }

  // Insert in reverse paint order so top-painted microstates/enclaves are tested first
  for (let idx = entries.length - 1; idx >= 0; idx--) {
    const g = entries[idx].geom;
    const c0 = Math.max(0, Math.min(gridCols - 1, Math.floor(g.minX / cellW)));
    const c1 = Math.max(0, Math.min(gridCols - 1, Math.floor(g.maxX / cellW)));
    const r0 = Math.max(0, Math.min(gridRows - 1, Math.floor(g.minY / cellH)));
    const r1 = Math.max(0, Math.min(gridRows - 1, Math.floor(g.maxY / cellH)));
    for (let r = r0; r <= r1; r++) {
      const rowOff = r * gridCols;
      for (let c = c0; c <= c1; c++) {
        buckets[rowOff + c].push(idx);
      }
    }
  }

  const cells = buckets.map((b) => Int32Array.from(b));
  return { entries, gridCols, gridRows, cellW, cellH, cells };
}

let sharedHitCtx: CanvasRenderingContext2D | null = null;
function getHitTestContext(): CanvasRenderingContext2D | null {
  if (sharedHitCtx) return sharedHitCtx;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 1;
  c.height = 1;
  sharedHitCtx = c.getContext('2d');
  return sharedHitCtx;
}

/**
 * Instantaneous (<0.02ms) hit-test for province at map coordinates (mapX, mapY).
 */
export function hitTestProvinceAtMapPoint(
  index: ProvinceSpatialIndex,
  mapX: number,
  mapY: number
): ProvinceTile | null {
  if (mapX < 0 || mapX > MAP_WIDTH || mapY < 0 || mapY > MAP_HEIGHT) return null;
  const ctx = getHitTestContext();
  if (!ctx) return null;

  const col = Math.max(0, Math.min(index.gridCols - 1, Math.floor(mapX / index.cellW)));
  const row = Math.max(0, Math.min(index.gridRows - 1, Math.floor(mapY / index.cellH)));
  const cell = index.cells[row * index.gridCols + col];
  if (!cell || cell.length === 0) return null;

  for (let i = 0; i < cell.length; i++) {
    const entry = index.entries[cell[i]];
    const g = entry.geom;
    if (mapX < g.minX || mapX > g.maxX || mapY < g.minY || mapY > g.maxY) continue;
    if (ctx.isPointInPath(g.path, mapX, mapY)) {
      return entry.prov;
    }
  }
  return null;
}

interface HatchPatterns {
  occupiedPlayer: CanvasPattern | null;
  occupiedEnemy: CanvasPattern | null;
  claimPlayer: CanvasPattern | null;
  claimForeign: CanvasPattern | null;
}

function makeDiagonalHatchCanvas(
  color: string,
  alpha: number,
  size: number,
  lineW: number,
  flip: boolean
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  if (g) {
    g.strokeStyle = color;
    g.globalAlpha = alpha;
    g.lineWidth = lineW;
    g.beginPath();
    if (!flip) {
      g.moveTo(-size, size);
      g.lineTo(size, -size);
      g.moveTo(0, size);
      g.lineTo(size, 0);
      g.moveTo(0, 2 * size);
      g.lineTo(2 * size, 0);
    } else {
      g.moveTo(0, 0);
      g.lineTo(size, size);
      g.moveTo(-size, 0);
      g.lineTo(size, 2 * size);
      g.moveTo(0, -size);
      g.lineTo(2 * size, size);
    }
    g.stroke();
  }
  return c;
}

let cachedHatchCanvases: {
  occPlayer: HTMLCanvasElement;
  occEnemy: HTMLCanvasElement;
  claimPlayer: HTMLCanvasElement;
  claimForeign: HTMLCanvasElement;
} | null = null;

function getHatchPatternsForContext(
  ctx: CanvasRenderingContext2D,
  mapScale: number
): HatchPatterns {
  if (!cachedHatchCanvases && typeof document !== 'undefined') {
    cachedHatchCanvases = {
      occPlayer: makeDiagonalHatchCanvas('#F5D57A', 0.88, 12, 3.2, false),
      occEnemy: makeDiagonalHatchCanvas('#EF4444', 0.85, 12, 3.2, true),
      claimPlayer: makeDiagonalHatchCanvas('#FDE047', 0.85, 14, 2.8, false),
      claimForeign: makeDiagonalHatchCanvas('#F87171', 0.82, 14, 2.8, true),
    };
  }
  if (!cachedHatchCanvases) {
    return {
      occupiedPlayer: null,
      occupiedEnemy: null,
      claimPlayer: null,
      claimForeign: null,
    };
  }
  const patScale = 0.5 / Math.max(0.45, Math.min(4, mapScale * 0.5));
  const createScaled = (src: HTMLCanvasElement): CanvasPattern | null => {
    const p = ctx.createPattern(src, 'repeat');
    if (p && typeof DOMMatrix !== 'undefined') {
      p.setTransform(new DOMMatrix().scale(patScale, patScale));
    }
    return p;
  };
  return {
    occupiedPlayer: createScaled(cachedHatchCanvases.occPlayer),
    occupiedEnemy: createScaled(cachedHatchCanvases.occEnemy),
    claimPlayer: createScaled(cachedHatchCanvases.claimPlayer),
    claimForeign: createScaled(cachedHatchCanvases.claimForeign),
  };
}

/**
 * Draws the vector map layers directly onto `ctx` (which already has map-space transform applied).
 * When `cullBounds` is supplied, every province & outline outside the viewport AABB is skipped!
 */
export function drawVectorMapLayers(
  ctx: CanvasRenderingContext2D,
  input: StaticMapRenderInput,
  pixelScale: number,
  cullBounds: [number, number, number, number] | null
): void {
  const {
    entries,
    backgroundLandGeom,
    nationFillBySlug,
    activeClaimsByProvince,
    lensMode,
    playerSlug,
    selectedNationSlug,
    hasSelectedArmies,
    reachablePreviewSet,
    selectedPathProvIds,
    regionOutlines,
    nationOutlines,
    highlightedProvinceIds,
    provinceById,
  } = input;

  const invScale = 1 / Math.max(0.25, pixelScale);
  const minVx = cullBounds ? cullBounds[0] : -Infinity;
  const minVy = cullBounds ? cullBounds[1] : -Infinity;
  const maxVx = cullBounds ? cullBounds[2] : Infinity;
  const maxVy = cullBounds ? cullBounds[3] : Infinity;

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // LAYER 0: Muted non-interactive background landmasses in regional theaters
  if (backgroundLandGeom) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#101D2B';
    ctx.fill(backgroundLandGeom.path);
    ctx.strokeStyle = '#1A2D42';
    ctx.lineWidth = 0.65 * invScale;
    ctx.stroke(backgroundLandGeom.path);
  }

  // LAYER 1: Provinces (AABB-culled!)
  const occupiedVisible: ProvinceSpatialEntry[] = [];
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const g = entry.geom;
    if (g.maxX < minVx || g.minX > maxVx || g.maxY < minVy || g.minY > maxVy) continue;

    const prov = entry.prov;
    const isSelectedNation = prov.ownerSlug === selectedNationSlug;
    const isPlayerOwned = prov.ownerSlug === playerSlug;
    const isReachable = hasSelectedArmies && reachablePreviewSet.has(prov.id);
    const isInSelectedPath = hasSelectedArmies && selectedPathProvIds.has(prov.id);
    const borderRedrawn = prov.ownerSlug !== prov.originalSlug;

    ctx.fillStyle = getProvinceFillColorFast(
      prov,
      nationFillBySlug,
      activeClaimsByProvince,
      playerSlug,
      lensMode
    );
    ctx.globalAlpha = isSelectedNation || isPlayerOwned ? 0.88 : 0.79;
    ctx.fill(g.path);

    const strokeColor = isInSelectedPath
      ? '#F5D57A'
      : isReachable
        ? '#7DD3FC'
        : isSelectedNation
          ? '#CBD5E1'
          : isPlayerOwned
            ? '#D6B35E'
            : '#0F1B29';

    const strokeW = isInSelectedPath
      ? 2.0
      : borderRedrawn
        ? 1.25
        : isSelectedNation || isPlayerOwned
          ? 0.65
          : 0.42;

    const strokeAlpha =
      isInSelectedPath || isReachable || borderRedrawn
        ? 0.94
        : isSelectedNation || isPlayerOwned
          ? 0.46
          : 0.36;

    ctx.strokeStyle = strokeColor;
    ctx.globalAlpha = strokeAlpha;
    ctx.lineWidth = strokeW * invScale;
    ctx.stroke(g.path);

    if (prov.controllerSlug !== prov.ownerSlug) {
      occupiedVisible.push(entry);
    }
  }

  const patterns =
    occupiedVisible.length > 0 || Object.keys(activeClaimsByProvince).length > 0
      ? getHatchPatternsForContext(ctx, pixelScale)
      : null;

  // Live Occupation Overlay
  if (occupiedVisible.length > 0 && patterns) {
    ctx.globalAlpha = 1;
    for (let i = 0; i < occupiedVisible.length; i++) {
      const { prov, geom } = occupiedVisible[i];
      const isMine = prov.controllerSlug === playerSlug;
      const pat = isMine ? patterns.occupiedPlayer : patterns.occupiedEnemy;
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fill(geom.path);
      }
      ctx.strokeStyle = isMine ? '#F5D57A' : '#F87171';
      ctx.lineWidth = 1.35 * invScale;
      ctx.stroke(geom.path);
    }
  }

  // LAYER 1A-REGIONS: Administrative Region Outlines (AABB-culled)
  if (regionOutlines.length > 0) {
    ctx.strokeStyle = '#08121D';
    ctx.globalAlpha = 0.62;
    ctx.lineWidth = 0.95 * invScale;
    for (let i = 0; i < regionOutlines.length; i++) {
      const g = regionOutlines[i].geom;
      if (g.maxX < minVx || g.minX > maxVx || g.maxY < minVy || g.minY > maxVy) continue;
      ctx.stroke(g.path);
    }
  }

  // LAYER 1B-NATIONS: Crisp Intact Nation Outlines (AABB-culled)
  if (nationOutlines.length > 0) {
    for (let i = 0; i < nationOutlines.length; i++) {
      const entry = nationOutlines[i];
      const g = entry.geom;
      if (g.maxX < minVx || g.minX > maxVx || g.maxY < minVy || g.minY > maxVy) continue;
      const isPlayer = entry.id === playerSlug;
      const isSelected = entry.id === selectedNationSlug;
      ctx.strokeStyle = isSelected ? '#F8FAFC' : isPlayer ? '#E5C068' : '#060E17';
      ctx.globalAlpha = isSelected || isPlayer ? 0.95 : 0.82;
      ctx.lineWidth = (isSelected ? 2.35 : isPlayer ? 2.1 : 1.55) * invScale;
      ctx.stroke(g.path);
    }
  }

  // LAYER 1A-EMPIRE: Historical Empire Target Borders Overlay
  if (highlightedProvinceIds && highlightedProvinceIds.size > 0) {
    ctx.setLineDash([4 * invScale, 2.5 * invScale]);
    for (const pid of highlightedProvinceIds) {
      const prov = provinceById[pid];
      if (!prov) continue;
      const g = getCachedPathGeometry(prov.svgPath);
      if (g.maxX < minVx || g.minX > maxVx || g.maxY < minVy || g.minY > maxVy) continue;
      const isHeld = prov.ownerSlug === playerSlug || prov.controllerSlug === playerSlug;
      ctx.fillStyle = isHeld ? '#34D399' : '#F5D57A';
      ctx.globalAlpha = isHeld ? 0.22 : 0.32;
      ctx.fill(g.path);
      ctx.strokeStyle = isHeld ? '#6EE7B7' : '#FDE68A';
      ctx.globalAlpha = 0.95;
      ctx.lineWidth = 2.0 * invScale;
      ctx.stroke(g.path);
    }
    ctx.setLineDash([]);
  }

  // LAYER 1A-CLAIMS: Territorial Claims Overlay
  if (patterns) {
    const claimEntries = Object.entries(activeClaimsByProvince);
    if (claimEntries.length > 0) {
      ctx.setLineDash([4 * invScale, 2.5 * invScale]);
      for (let i = 0; i < claimEntries.length; i++) {
        const [provId, claimMeta] = claimEntries[i];
        if (lensMode !== 'claims' && !claimMeta.hasPlayerClaim) continue;
        const prov = provinceById[provId];
        if (!prov) continue;
        const g = getCachedPathGeometry(prov.svgPath);
        if (g.maxX < minVx || g.minX > maxVx || g.maxY < minVy || g.minY > maxVy) continue;

        const pat =
          lensMode === 'claims' && !claimMeta.hasPlayerClaim && claimMeta.hasForeignOnPlayer
            ? patterns.claimForeign
            : patterns.claimPlayer;
        if (pat) {
          ctx.fillStyle = pat;
          ctx.globalAlpha = lensMode === 'claims' ? 0.92 : 0.42;
          ctx.fill(g.path);
        }
        ctx.strokeStyle = claimMeta.hasPlayerClaim
          ? '#FDE047'
          : claimMeta.hasForeignOnPlayer
            ? '#FCA5A5'
            : '#C4B5FD';
        ctx.globalAlpha = 0.95;
        ctx.lineWidth = (lensMode === 'claims' ? 1.9 : 1.3) * invScale;
        ctx.stroke(g.path);
      }
      ctx.setLineDash([]);
    }
  }

  ctx.globalAlpha = 1;
}

/**
 * Renders the static base map ONCE onto an offscreen bitmap canvas for 120 FPS wide-view pan/zoom blitting.
 */
export function renderStaticBaseMapCache(
  cacheCanvas: HTMLCanvasElement,
  input: StaticMapRenderInput,
  cacheScale: number
): void {
  const targetW = Math.round(CACHE_WORLD_W * cacheScale);
  const targetH = Math.round(CACHE_WORLD_H * cacheScale);
  if (cacheCanvas.width !== targetW || cacheCanvas.height !== targetH) {
    cacheCanvas.width = targetW;
    cacheCanvas.height = targetH;
  }
  const ctx = cacheCanvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, targetW, targetH);

  // Transform maps [-CACHE_PAD..MAP_WIDTH+CACHE_PAD] -> [0..targetW]
  ctx.setTransform(cacheScale, 0, 0, cacheScale, CACHE_PAD * cacheScale, CACHE_PAD * cacheScale);
  drawVectorMapLayers(ctx, input, cacheScale, null);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export interface CrispViewportSnapshot {
  canvas: HTMLCanvasElement | null;
  worldRect: [number, number, number, number] | null;
  staticRev: number;
  backingW: number;
  backingH: number;
}

export interface ViewportFrameOptions {
  canvas: HTMLCanvasElement;
  baseCacheCanvas: HTMLCanvasElement | null;
  baseCacheScale: number;
  crispSnapshot?: CrispViewportSnapshot | null;
  staticRev?: number;
  staticInput: StaticMapRenderInput;
  viewBox: [number, number, number, number];
  widthCss: number;
  heightCss: number;
  dpr: number;
  equatorY: number;
  hoveredProv: ProvinceTile | null;
  hoveredRegionGeom: CachedPathGeometry | null;
  isInteracting: boolean;
}

/**
 * Renders a single 60 FPS frame of the strategic map onto the main visible `<canvas>`.
 * - Active pan/zoom (`isInteracting`): ALWAYS takes the <0.8ms GPU blit path (blitting
 *   `baseCacheCanvas` + the latest native-DPR `crispSnapshot` on top) at EVERY zoom level.
 * - Hover-only repaints at an unchanged camera/staticRev: blits `crispSnapshot` 1:1 in ~0.2ms
 *   and strokes only the 2-path hover outline on top.
 * - Settled zoomed-in frames: draws crisp AABB-culled native Path2D vectors and updates
 *   `crispSnapshot` cleanly before hover overlay.
 */
export function renderMapViewportFrame(opts: ViewportFrameOptions): void {
  const {
    canvas,
    baseCacheCanvas,
    baseCacheScale,
    crispSnapshot,
    staticRev = 0,
    staticInput,
    viewBox,
    widthCss,
    heightCss,
    dpr,
    equatorY,
    hoveredProv,
    hoveredRegionGeom,
    isInteracting,
  } = opts;

  const backingW = Math.max(1, Math.round(widthCss * dpr));
  const backingH = Math.max(1, Math.round(heightCss * dpr));
  if (canvas.width !== backingW || canvas.height !== backingH) {
    canvas.width = backingW;
    canvas.height = backingH;
  }

  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  const tf = computeViewportTransform(viewBox, widthCss, heightCss);
  const screenMapScale = tf.scale * dpr;
  const invScale = 1 / Math.max(0.25, tf.scale);
  const worldW = tf.maxVx - tf.minVx;
  const worldH = tf.maxVy - tf.minVy;

  const hasValidSnapshot = Boolean(
    crispSnapshot &&
      crispSnapshot.canvas &&
      crispSnapshot.worldRect &&
      crispSnapshot.staticRev === staticRev &&
      crispSnapshot.backingW > 0 &&
      crispSnapshot.backingH > 0
  );

  // FAST PATH A: Hover-only repaint at identical camera + staticRev + dimensions (~0.2ms!)
  if (
    !isInteracting &&
    hasValidSnapshot &&
    crispSnapshot &&
    crispSnapshot.canvas &&
    crispSnapshot.worldRect &&
    crispSnapshot.backingW === backingW &&
    crispSnapshot.backingH === backingH &&
    Math.abs(crispSnapshot.worldRect[0] - tf.minVx) < 0.001 &&
    Math.abs(crispSnapshot.worldRect[1] - tf.minVy) < 0.001 &&
    Math.abs(crispSnapshot.worldRect[2] - worldW) < 0.001 &&
    Math.abs(crispSnapshot.worldRect[3] - worldH) < 0.001
  ) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(crispSnapshot.canvas, 0, 0);
    if (hoveredProv) {
      ctx.setTransform(
        tf.scale * dpr,
        0,
        0,
        tf.scale * dpr,
        (tf.offsetX - viewBox[0] * tf.scale) * dpr,
        (tf.offsetY - viewBox[1] * tf.scale) * dpr
      );
      drawHoverHighlight(ctx, hoveredProv, hoveredRegionGeom, invScale);
    }
    return;
  }

  // 1. Deep Naval Ocean Fill
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0B1929';
  ctx.fillRect(0, 0, backingW, backingH);

  // Switch to map-coordinate transform (pixel-locked to SVG viewBox!)
  ctx.setTransform(
    tf.scale * dpr,
    0,
    0,
    tf.scale * dpr,
    (tf.offsetX - viewBox[0] * tf.scale) * dpr,
    (tf.offsetY - viewBox[1] * tf.scale) * dpr
  );

  // 2. Cartographic 40x40 Ocean Graticule (only lines intersecting current viewport!)
  const gridStep = 40;
  const gx0 = Math.floor(tf.minVx / gridStep) * gridStep;
  const gx1 = Math.ceil(tf.maxVx / gridStep) * gridStep;
  const gy0 = Math.floor(tf.minVy / gridStep) * gridStep;
  const gy1 = Math.ceil(tf.maxVy / gridStep) * gridStep;
  ctx.strokeStyle = '#13263B';
  ctx.lineWidth = Math.max(0.45, 0.55 * invScale);
  ctx.beginPath();
  for (let x = gx0; x <= gx1; x += gridStep) {
    ctx.moveTo(x, gy0);
    ctx.lineTo(x, gy1);
  }
  for (let y = gy0; y <= gy1; y += gridStep) {
    ctx.moveTo(gx0, y);
    ctx.lineTo(gx1, y);
  }
  ctx.stroke();

  // 3. Equator subtle cartographic rule
  if (equatorY >= tf.minVy - 20 && equatorY <= tf.maxVy + 20) {
    ctx.strokeStyle = '#1C3550';
    ctx.lineWidth = Math.max(0.6, 0.7 * invScale);
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(tf.minVx - 40, equatorY);
    ctx.lineTo(tf.maxVx + 40, equatorY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 4. Hybrid Crisp Land Layer:
  //    - FAST PATH B (Active Pan/Zoom): ALWAYS blit offscreen caches (<0.8ms at ANY zoom level!)
  //      Draw `baseCacheCanvas` for newly revealed edges, then overlay `crispSnapshot` on top
  //      so zoomed-in details stay razor-sharp while dragging/wheeling.
  //    - Wide settled view (`screenMapScale <= baseCacheScale * 1.2`): blit `baseCacheCanvas`.
  //    - Zoomed-in settled view: draw AABB-culled native Path2D vector shapes and snapshot!
  const useWideCache = Boolean(baseCacheCanvas) && screenMapScale <= baseCacheScale * 1.2;

  if (isInteracting && (baseCacheCanvas || hasValidSnapshot)) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'medium';
    if (baseCacheCanvas) {
      ctx.drawImage(
        baseCacheCanvas,
        -CACHE_PAD,
        -CACHE_PAD,
        CACHE_WORLD_W,
        CACHE_WORLD_H
      );
    }
    if (hasValidSnapshot && crispSnapshot && crispSnapshot.canvas && crispSnapshot.worldRect) {
      const [rx, ry, rw, rh] = crispSnapshot.worldRect;
      ctx.drawImage(crispSnapshot.canvas, rx, ry, rw, rh);
    }
  } else if (useWideCache && baseCacheCanvas) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      baseCacheCanvas,
      -CACHE_PAD,
      -CACHE_PAD,
      CACHE_WORLD_W,
      CACHE_WORLD_H
    );
    captureCrispSnapshot(crispSnapshot, canvas, backingW, backingH, tf.minVx, tf.minVy, worldW, worldH, staticRev);
  } else {
    const padX = worldW * 0.04;
    const padY = worldH * 0.04;
    drawVectorMapLayers(ctx, staticInput, tf.scale, [
      tf.minVx - padX,
      tf.minVy - padY,
      tf.maxVx + padX,
      tf.maxVy + padY,
    ]);
    captureCrispSnapshot(crispSnapshot, canvas, backingW, backingH, tf.minVx, tf.minVy, worldW, worldH, staticRev);
  }

  // 5. Ultra-fast 2-path Hover Overlay (Region border + Active hovered tile)
  if (hoveredProv) {
    drawHoverHighlight(ctx, hoveredProv, hoveredRegionGeom, invScale);
  }
}

function captureCrispSnapshot(
  crispSnapshot: CrispViewportSnapshot | null | undefined,
  sourceCanvas: HTMLCanvasElement,
  backingW: number,
  backingH: number,
  minVx: number,
  minVy: number,
  worldW: number,
  worldH: number,
  staticRev: number
): void {
  if (!crispSnapshot || typeof document === 'undefined') return;
  if (!crispSnapshot.canvas) {
    crispSnapshot.canvas = document.createElement('canvas');
  }
  const snap = crispSnapshot.canvas;
  if (snap.width !== backingW || snap.height !== backingH) {
    snap.width = backingW;
    snap.height = backingH;
  }
  const sCtx = snap.getContext('2d', { alpha: false });
  if (!sCtx) return;
  sCtx.setTransform(1, 0, 0, 1, 0, 0);
  sCtx.drawImage(sourceCanvas, 0, 0);
  crispSnapshot.worldRect = [minVx, minVy, worldW, worldH];
  crispSnapshot.staticRev = staticRev;
  crispSnapshot.backingW = backingW;
  crispSnapshot.backingH = backingH;
}

function drawHoverHighlight(
  ctx: CanvasRenderingContext2D,
  hoveredProv: ProvinceTile,
  hoveredRegionGeom: CachedPathGeometry | null,
  invScale: number
): void {
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  if (hoveredRegionGeom) {
    ctx.strokeStyle = '#93C5FD';
    ctx.globalAlpha = 0.92;
    ctx.lineWidth = 2.0 * invScale;
    ctx.stroke(hoveredRegionGeom.path);
  }
  const provGeom = getCachedPathGeometry(hoveredProv.svgPath);
  ctx.fillStyle = '#FFFFFF';
  ctx.globalAlpha = 0.14;
  ctx.fill(provGeom.path);
  ctx.strokeStyle = '#FFF5D1';
  ctx.globalAlpha = 0.96;
  ctx.lineWidth = 2.2 * invScale;
  ctx.stroke(provGeom.path);
  ctx.globalAlpha = 1;
}
