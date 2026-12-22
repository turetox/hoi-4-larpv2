import { ProvinceTile } from './gameTypes';

export interface TerritoryLabelPlacement {
  cx: number;
  cy: number;
  angleDeg: number;
  spanWidth: number;
  spanHeight: number;
  fontSize: number;
  letterSpacing: number;
  lines: string[];
}

interface Point2D {
  x: number;
  y: number;
}

/**
 * Splits a country display name into 1 or 2 balanced uppercase lines
 * when the territory shape is compact/tall relative to the name length.
 */
export function splitCartographicLabel(
  rawName: string,
  spanWidth: number,
  spanHeight: number
): string[] {
  const upper = rawName.trim().toUpperCase();
  if (!upper) return [''];
  const words = upper.split(/\s+/).filter(Boolean);
  if (words.length < 2) return [upper];

  const aspect = spanWidth / Math.max(1, spanHeight);
  // Keep 1 sweeping line if territory is wide enough or text is short
  if (upper.length <= 10 || (aspect >= 1.95 && upper.length <= 18)) {
    return [upper];
  }

  // Split into 2 balanced lines at the word boundary closest to midpoint
  let bestSplit = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const leftLen = words.slice(0, i).join(' ').length;
    const rightLen = words.slice(i).join(' ').length;
    const diff = Math.abs(leftLen - rightLen);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i;
    }
  }
  return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
}

/**
 * Parses SVG path `d` into closed polygon point rings (handles M/L/H/V/Z absolute commands used by TopoJSON).
 */
export function parseSvgRings(d: string): Point2D[][] {
  const rings: Point2D[][] = [];
  if (!d) return rings;
  const subpaths = d.split(/[Mm]/).slice(1);
  for (const sub of subpaths) {
    const nums = sub.match(/-?\d+(?:\.\d+)?/g);
    if (!nums || nums.length < 6) continue;
    const ring: Point2D[] = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      const x = parseFloat(nums[i]);
      const y = parseFloat(nums[i + 1]);
      if (Number.isFinite(x) && Number.isFinite(y)) {
        ring.push({ x, y });
      }
    }
    if (ring.length >= 3) {
      rings.push(ring);
    }
  }
  return rings;
}

function polygonAreaAndCentroid(ring: Point2D[]): { area: number; cx: number; cy: number } {
  let twiceArea = 0;
  let cx = 0;
  let cy = 0;
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const p1 = ring[i];
    const p2 = ring[(i + 1) % n];
    const cross = p1.x * p2.y - p2.x * p1.y;
    twiceArea += cross;
    cx += (p1.x + p2.x) * cross;
    cy += (p1.y + p2.y) * cross;
  }
  if (Math.abs(twiceArea) < 1e-4) {
    let sx = 0;
    let sy = 0;
    for (const p of ring) {
      sx += p.x;
      sy += p.y;
    }
    return { area: 0, cx: sx / n, cy: sy / n };
  }
  return {
    area: Math.abs(twiceArea) * 0.5,
    cx: cx / (3 * twiceArea),
    cy: cy / (3 * twiceArea),
  };
}

function isPointInRing(pt: Point2D, ring: Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i].x;
    const yi = ring[i].y;
    const xj = ring[j].x;
    const yj = ring[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y && pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Computes principal axis orientation (clamped so text is always right-side-up and legible)
 * and projected territory span width & height for a set of 2D points around a center.
 */
function computePrincipalBox(
  points: Point2D[],
  cx: number,
  cy: number
): { angleDeg: number; spanWidth: number; spanHeight: number } {
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const p of points) {
    const dx = p.x - cx;
    const dy = p.y - cy;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }

  let angleRad = 0;
  const anisotropy = Math.hypot(sxx - syy, 2 * sxy) / Math.max(1e-6, sxx + syy);
  // Only tilt labels when the territory is clearly elongated; otherwise keep crisp horizontal!
  if (anisotropy > 0.24) {
    angleRad = 0.5 * Math.atan2(2 * sxy, sxx - syy);
    // Keep angle in [-90°, +90°] then clamp smoothly to [-36°, +36°] for readable HOI4 cartography
    while (angleRad > Math.PI / 2) angleRad -= Math.PI;
    while (angleRad < -Math.PI / 2) angleRad += Math.PI;
    const maxTiltRad = (36 * Math.PI) / 180;
    if (Math.abs(angleRad) > maxTiltRad) {
      // Very tall vertical territories (e.g., Chile, Norway, Italy): tilt softly along their spine
      angleRad = Math.sign(angleRad) * Math.min((42 * Math.PI) / 180, Math.abs(angleRad) * 0.52);
    }
  }

  const cos = Math.cos(-angleRad);
  const sin = Math.sin(-angleRad);
  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;

  for (const p of points) {
    const dx = p.x - cx;
    const dy = p.y - cy;
    const u = dx * cos - dy * sin;
    const v = dx * sin + dy * cos;
    if (u < minU) minU = u;
    if (u > maxU) maxU = u;
    if (v < minV) minV = v;
    if (v > maxV) maxV = v;
  }

  // Use a gentle 82% core span so narrow coastal peninsulas/islands don't blow out label width
  const spanWidth = Math.max(4, (maxU - minU) * 0.86);
  const spanHeight = Math.max(3, (maxV - minV) * 0.82);

  return {
    angleDeg: (angleRad * 180) / Math.PI,
    spanWidth,
    spanHeight,
  };
}

function buildPlacementFromSpan(
  name: string,
  cx: number,
  cy: number,
  angleDeg: number,
  spanWidth: number,
  spanHeight: number
): TerritoryLabelPlacement {
  const lines = splitCartographicLabel(name, spanWidth, spanHeight);
  const longestLineChars = Math.max(1, ...lines.map((l) => l.length));
  const lineCount = lines.length;

  // Approximate serif uppercase glyph aspect (~0.66 width per fontSize) + tracking
  const targetWidth = spanWidth * 0.82;
  const maxHeightPerLine = (spanHeight * 0.56) / lineCount;
  const sizeFromWidth = targetWidth / (longestLineChars * 0.72);

  const fontSize = Math.max(2.6, Math.min(34, Math.min(sizeFromWidth, maxHeightPerLine)));
  // Compute extra letter-spacing to gracefully sweep across wide territories (HOI4 hallmark!)
  const rawTextWidth = longestLineChars * fontSize * 0.64;
  const extraSpace = Math.max(0, targetWidth - rawTextWidth);
  const letterSpacing =
    longestLineChars > 1
      ? Math.min(fontSize * 0.48, extraSpace / (longestLineChars - 1))
      : 0;

  return {
    cx,
    cy,
    angleDeg,
    spanWidth,
    spanHeight,
    fontSize,
    letterSpacing,
    lines,
  };
}

/**
 * Computes a territory-spanning cartographic label placement directly from a nation's SVG outline path.
 * Picks the largest contiguous landmass polygon so overseas exclaves never pull the label into the sea.
 */
export function computeTerritoryLabelFromPath(
  name: string,
  outlinePath: string,
  fallbackCenter: [number, number]
): TerritoryLabelPlacement {
  const rings = parseSvgRings(outlinePath);
  if (rings.length === 0) {
    return buildPlacementFromSpan(name, fallbackCenter[0], fallbackCenter[1], 0, 18, 10);
  }

  let bestRing = rings[0];
  let bestMeta = polygonAreaAndCentroid(bestRing);

  for (let i = 1; i < rings.length; i++) {
    const meta = polygonAreaAndCentroid(rings[i]);
    if (meta.area > bestMeta.area) {
      bestRing = rings[i];
      bestMeta = meta;
    }
  }

  let cx = bestMeta.cx;
  let cy = bestMeta.cy;

  // Ensure centroid lies inside concave polygons (e.g. crescent-shaped states)
  if (!isPointInRing({ x: cx, y: cy }, bestRing)) {
    // Fallback to nearest interior midpoint between horizontal scanline intersections at cy
    const xs: number[] = [];
    for (let i = 0, j = bestRing.length - 1; i < bestRing.length; j = i++) {
      const p1 = bestRing[i];
      const p2 = bestRing[j];
      if ((p1.y > cy) !== (p2.y > cy)) {
        xs.push(p1.x + ((cy - p1.y) * (p2.x - p1.x)) / (p2.y - p1.y + 1e-9));
      }
    }
    xs.sort((a, b) => a - b);
    if (xs.length >= 2) {
      let bestSpan = -1;
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const span = xs[k + 1] - xs[k];
        if (span > bestSpan) {
          bestSpan = span;
          cx = (xs[k] + xs[k + 1]) * 0.5;
        }
      }
    } else {
      cx = fallbackCenter[0];
      cy = fallbackCenter[1];
    }
  }

  const { angleDeg, spanWidth, spanHeight } = computePrincipalBox(bestRing, cx, cy);
  return buildPlacementFromSpan(name, cx, cy, angleDeg, spanWidth, spanHeight);
}

/**
 * Computes a dynamic territory-spanning cartographic label placement from a nation's owned provinces.
 * Automatically updates & expands as the nation conquers new provinces during gameplay!
 */
export function computeTerritoryLabelFromProvinces(
  name: string,
  provinces: ProvinceTile[]
): TerritoryLabelPlacement {
  if (provinces.length === 0) {
    return buildPlacementFromSpan(name, 0, 0, 0, 12, 8);
  }

  // Group owned provinces into connected components via neighbor graph
  const byId = new Map(provinces.map((p) => [p.id, p]));
  const visited = new Set<string>();
  let largestCluster: ProvinceTile[] = [];
  let largestScore = -1;

  for (const start of provinces) {
    if (visited.has(start.id)) continue;
    const cluster: ProvinceTile[] = [];
    const queue: ProvinceTile[] = [start];
    visited.add(start.id);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      cluster.push(cur);
      for (const nid of cur.neighbors) {
        if (visited.has(nid)) continue;
        const nb = byId.get(nid);
        if (nb) {
          visited.add(nid);
          queue.push(nb);
        }
      }
    }
    // Score by tile count + tiny bonus for holding capital so main homeland wins ties
    const score = cluster.length + (cluster.some((p) => p.isCapital) ? 0.5 : 0);
    if (score > largestScore) {
      largestScore = score;
      largestCluster = cluster;
    }
  }

  // Sample vertices from the cluster's province SVG paths for exact visual footprint
  const samplePoints: Point2D[] = [];
  let sumX = 0;
  let sumY = 0;

  for (const p of largestCluster) {
    sumX += p.center[0];
    sumY += p.center[1];
    const nums = p.svgPath?.match(/-?\d+(?:\.\d+)?/g);
    if (nums && nums.length >= 6) {
      const step = Math.max(2, Math.floor(nums.length / 28) * 2);
      for (let i = 0; i + 1 < nums.length; i += step) {
        const x = parseFloat(nums[i]);
        const y = parseFloat(nums[i + 1]);
        if (Number.isFinite(x) && Number.isFinite(y)) {
          samplePoints.push({ x, y });
        }
      }
    } else {
      samplePoints.push({ x: p.center[0], y: p.center[1] });
    }
  }

  let cx = sumX / largestCluster.length;
  let cy = sumY / largestCluster.length;

  // Snap center closer to the nearest province center if raw average drifted over water
  let nearestDist = Infinity;
  let nearestProv = largestCluster[0];
  for (const p of largestCluster) {
    const d = Math.hypot(p.center[0] - cx, p.center[1] - cy);
    if (d < nearestDist) {
      nearestDist = d;
      nearestProv = p;
    }
  }
  const { angleDeg, spanWidth, spanHeight } = computePrincipalBox(samplePoints, cx, cy);
  if (nearestDist > Math.max(18, spanHeight * 0.45)) {
    cx = cx * 0.45 + nearestProv.center[0] * 0.55;
    cy = cy * 0.45 + nearestProv.center[1] * 0.55;
  }

  return buildPlacementFromSpan(name, cx, cy, angleDeg, spanWidth, spanHeight);
}
