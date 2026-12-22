import { useEffect, useMemo, useRef, useState } from 'react';
import { EraId, StateRecord } from '../../data/types';
import { TheaterId } from '../../game/gameTypes';
import { getNationMapColor } from '../../game/historicalBorders';
import {
  getEraWorldMapData,
  MAP_HEIGHT,
  MAP_WIDTH,
} from '../../game/worldMapGeometry';
import {
  computeTerritoryLabelFromPath,
  TerritoryLabelPlacement,
} from '../../game/territoryLabels';
import { NationFlag } from './NationFlag';

interface LobbyWorldMapProps {
  era: EraId;
  theater: TheaterId;
  playableStates: StateRecord[];
  selectedSlug: string;
  onSelectSlug: (slug: string) => void;
}

interface CompiledNationShape {
  slug: string;
  name: string;
  isoCode: string;
  stateTitle: string;
  color: string;
  path2D: Path2D;
  center: [number, number];
  approxRadius: number;
  label: TerritoryLabelPlacement;
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  tracking: number,
  strokeWidth: number,
  strokeStyle: string,
  fillStyle: string
) {
  if (tracking <= 0.05 || text.length <= 1) {
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = strokeStyle;
    ctx.strokeText(text, centerX, y);
    ctx.fillStyle = fillStyle;
    ctx.fillText(text, centerX, y);
    return;
  }
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((acc, w) => acc + w, 0) + tracking * (chars.length - 1);
  let cursor = centerX - totalWidth * 0.5;
  ctx.lineWidth = strokeWidth;
  ctx.strokeStyle = strokeStyle;
  ctx.fillStyle = fillStyle;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const x = cursor + widths[i] * 0.5;
    ctx.strokeText(ch, x, y);
    ctx.fillText(ch, x, y);
    cursor += widths[i] + tracking;
  }
}

function estimatePathRadius(d: string): number {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const nums = d.match(/-?\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 4) return 6;
  const step = Math.max(2, Math.floor(nums.length / 80) * 2);
  for (let i = 0; i + 1 < nums.length; i += step) {
    const x = parseFloat(nums[i]);
    const y = parseFloat(nums[i + 1]);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  if (!Number.isFinite(minX)) return 6;
  return Math.hypot(maxX - minX, maxY - minY) * 0.5;
}

/**
 * Interactive HOI4-style full-bleed era political map rendered behind the Nation Selection lobby.
 * Supports smooth pan, wheel zoom, hover inspection, and direct click-to-select on any nation.
 */
export function LobbyWorldMap({
  era,
  theater,
  playableStates,
  selectedSlug,
  onSelectSlug,
}: LobbyWorldMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [viewport, setViewport] = useState<{ w: number; h: number }>({ w: 1440, h: 900 });

  // Camera state in map coordinates (1200x600 space)
  const cameraRef = useRef<{ scale: number; tx: number; ty: number }>({
    scale: 1.55,
    tx: -240,
    ty: -45,
  });
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startTx: number;
    startTy: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    startTx: 0,
    startTy: 0,
    moved: false,
  });

  const [renderTick, setRenderTick] = useState(0);

  const mapData = useMemo(
    () => getEraWorldMapData(era, playableStates, theater),
    [era, playableStates, theater]
  );

  const compiled = useMemo(() => {
    const stateBySlug = new Map(playableStates.map((s) => [s.slug, s]));
    const shapes: CompiledNationShape[] = [];
    for (const [slug, d] of Object.entries(mapData.nationOutlinePaths)) {
      if (!d) continue;
      const st = stateBySlug.get(slug);
      if (!st) continue;
      try {
        const path2D = new Path2D(d);
        const center = mapData.nationCenters[slug] ?? [MAP_WIDTH / 2, MAP_HEIGHT / 2];
        const approxRadius = estimatePathRadius(d);
        const label = computeTerritoryLabelFromPath(st.name, d, center);
        shapes.push({
          slug,
          name: st.name,
          isoCode: st.isoCode,
          stateTitle: st.eras[era]?.stateTitle ?? st.name,
          color: getNationMapColor(slug, era),
          path2D,
          center,
          approxRadius,
          label,
        });
      } catch {
        // Ignore malformed SVG path fallback
      }
    }
    const bgPath = mapData.backgroundLandPath ? new Path2D(mapData.backgroundLandPath) : null;
    return { shapes, bgPath };
  }, [mapData, playableStates, era]);

  // Measure viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setViewport({ w: Math.round(rect.width), h: Math.round(rect.height) });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Re-frame camera cleanly whenever theater or viewport changes
  useEffect(() => {
    const { w, h } = viewport;
    const coverScale = Math.max(w / MAP_WIDTH, h / MAP_HEIGHT);
    if (theater === 'world') {
      // Frame Europe/Mediterranean/Africa/Asia on center-right & Americas on top-left (matching HOI4 lobby framing)
      const scale = Math.max(coverScale * 1.24, 1.48);
      const focusX = 575;
      const focusY = 232;
      cameraRef.current = {
        scale,
        tx: w * 0.54 - focusX * scale,
        ty: h * 0.48 - focusY * scale,
      };
    } else {
      const fitScale = Math.min(w / MAP_WIDTH, h / MAP_HEIGHT) * 1.04;
      cameraRef.current = {
        scale: Math.max(coverScale * 0.95, fitScale),
        tx: (w - MAP_WIDTH * Math.max(coverScale * 0.95, fitScale)) * 0.56,
        ty: (h - MAP_HEIGHT * Math.max(coverScale * 0.95, fitScale)) * 0.5,
      };
    }
    setRenderTick((t) => t + 1);
  }, [theater, viewport]);

  // Non-passive wheel zoom listener
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const cam = cameraRef.current;
      const factor = e.deltaY < 0 ? 1.14 : 0.88;
      const minScale = Math.max(viewport.w / MAP_WIDTH, viewport.h / MAP_HEIGHT) * 0.92;
      const nextScale = Math.max(minScale, Math.min(7.5, cam.scale * factor));
      const worldX = (mx - cam.tx) / cam.scale;
      const worldY = (my - cam.ty) / cam.scale;
      cameraRef.current = {
        scale: nextScale,
        tx: mx - worldX * nextScale,
        ty: my - worldY * nextScale,
      };
      setRenderTick((t) => t + 1);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [viewport]);

  // Render Canvas 2D map
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { w, h } = viewport;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Deep dark HOI4 ocean gradient
    const oceanGrad = ctx.createRadialGradient(w * 0.58, h * 0.45, 60, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
    oceanGrad.addColorStop(0, '#1D334A');
    oceanGrad.addColorStop(0.55, '#132436');
    oceanGrad.addColorStop(1, '#0A1522');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, w, h);

    const { scale, tx, ty } = cameraRef.current;
    ctx.translate(tx, ty);
    ctx.scale(scale, scale);

    // 2. Subtle cartographic graticule lines
    ctx.strokeStyle = 'rgba(130, 170, 210, 0.075)';
    ctx.lineWidth = 0.7 / scale;
    for (let x = 0; x <= MAP_WIDTH; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, MAP_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= MAP_HEIGHT; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(MAP_WIDTH, y);
      ctx.stroke();
    }

    // 3. Out-of-theater context landmass
    if (compiled.bgPath) {
      ctx.fillStyle = '#182430';
      ctx.fill(compiled.bgPath);
      ctx.strokeStyle = 'rgba(9, 15, 22, 0.65)';
      ctx.lineWidth = 0.8 / scale;
      ctx.stroke(compiled.bgPath);
    }

    // 4. Playable nation fills & borders
    const borderWidth = Math.max(0.45, 1.05 / scale);
    for (const shape of compiled.shapes) {
      const isSelected = shape.slug === selectedSlug;
      const isHovered = shape.slug === hoveredSlug;

      ctx.fillStyle = shape.color;
      ctx.globalAlpha = isSelected ? 0.96 : isHovered ? 0.9 : 0.76;
      ctx.fill(shape.path2D);

      if (isHovered && !isSelected) {
        ctx.fillStyle = 'rgba(255, 248, 225, 0.18)';
        ctx.globalAlpha = 1;
        ctx.fill(shape.path2D);
      }

      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(10, 16, 24, 0.78)';
      ctx.lineWidth = borderWidth;
      ctx.stroke(shape.path2D);
    }

    // 5. Crisp gold highlight on selected nation
    const selectedShape = compiled.shapes.find((s) => s.slug === selectedSlug);
    if (selectedShape) {
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 213, 122, 0.42)';
      ctx.lineWidth = 5 / scale;
      ctx.stroke(selectedShape.path2D);

      ctx.strokeStyle = '#F7DC88';
      ctx.lineWidth = 1.9 / scale;
      ctx.stroke(selectedShape.path2D);
      ctx.restore();
    }

    // 6. HOI4-style Territory-Spanning Cartographic Country Names (angled & sized across full landmass)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    const sortedForLabels = [...compiled.shapes].sort((a, b) => {
      if (a.slug === selectedSlug) return 1; // Draw selected nation label on top
      if (b.slug === selectedSlug) return -1;
      return b.label.spanWidth * b.label.spanHeight - a.label.spanWidth * a.label.spanHeight;
    });

    for (const shape of sortedForLabels) {
      const isSelected = shape.slug === selectedSlug;
      const lbl = shape.label;
      const screenFontPx = lbl.fontSize * scale;
      // Hide microscopic labels until zoomed in (always show selected nation)
      if (!isSelected && screenFontPx < 4.5) continue;

      const effectiveFont = isSelected ? Math.max(lbl.fontSize, 5.2 / scale) : lbl.fontSize;
      const lineHeight = effectiveFont * 1.12;
      const totalH = lineHeight * (lbl.lines.length - 1);

      ctx.save();
      ctx.translate(lbl.cx, lbl.cy);
      if (Math.abs(lbl.angleDeg) > 1.5) {
        ctx.rotate((lbl.angleDeg * Math.PI) / 180);
      }
      ctx.font = `700 ${effectiveFont}px Georgia, "Times New Roman", serif`;

      const strokeW = Math.max(effectiveFont * 0.16, 1.4 / scale);
      const strokeStyle = 'rgba(6, 10, 16, 0.9)';
      const fillStyle = isSelected ? '#FDE68A' : 'rgba(243, 239, 228, 0.9)';

      for (let i = 0; i < lbl.lines.length; i++) {
        const yOff = -totalH * 0.5 + i * lineHeight;
        drawTrackedText(
          ctx,
          lbl.lines[i],
          0,
          yOff,
          lbl.letterSpacing,
          strokeW,
          strokeStyle,
          fillStyle
        );
      }
      ctx.restore();
    }

    ctx.restore();
  }, [compiled, selectedSlug, hoveredSlug, viewport, renderTick]);

  // Hit-test world coordinates against compiled nation Path2Ds
  const hitTestNation = (clientX: number, clientY: number): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const { scale, tx, ty } = cameraRef.current;
    const wx = (sx - tx) / scale;
    const wy = (sy - ty) / scale;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // Test smaller shapes first so micro/enclave nations win over enclosing neighbors
    for (let i = compiled.shapes.length - 1; i >= 0; i--) {
      const shape = compiled.shapes[i];
      if (ctx.isPointInPath(shape.path2D, wx, wy)) {
        ctx.restore();
        return shape.slug;
      }
    }
    ctx.restore();
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startTx: cameraRef.current.tx,
      startTy: cameraRef.current.ty,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCursorPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 4) {
        dragRef.current.moved = true;
      }
      if (dragRef.current.moved) {
        cameraRef.current = {
          ...cameraRef.current,
          tx: dragRef.current.startTx + dx,
          ty: dragRef.current.startTy + dy,
        };
        setRenderTick((t) => t + 1);
      }
      return;
    }

    const hit = hitTestNation(e.clientX, e.clientY);
    if (hit !== hoveredSlug) {
      setHoveredSlug(hit);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    dragRef.current.moved = false;
    if (!wasMoved) {
      const hit = hitTestNation(e.clientX, e.clientY);
      if (hit) {
        onSelectSlug(hit);
      }
    }
  };

  const hoveredShape = useMemo(
    () => (hoveredSlug ? compiled.shapes.find((s) => s.slug === hoveredSlug) ?? null : null),
    [compiled.shapes, hoveredSlug]
  );

  return (
    <div
      ref={containerRef}
      data-testid="lobby-world-map"
      className="fixed inset-0 z-0 overflow-hidden bg-[#0D1A28] select-none"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          dragRef.current.active = false;
          setHoveredSlug(null);
        }}
        className={`block h-full w-full ${
          dragRef.current.active ? 'cursor-grabbing' : hoveredShape ? 'cursor-pointer' : 'cursor-grab'
        }`}
      />

      {/* Subtle atmospheric dark vignette around edges so top/bottom HUD stays ultra legible */}
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#060B11]/60 via-transparent to-[#060B11]/70" />

      {/* Live Map Hover Tooltip */}
      {hoveredShape && (
        <div
          className="pointer-events-none fixed z-20 flex items-center gap-2.5 border border-[#C89B3C]/80 bg-[#0D141E]/95 px-3 py-2 text-xs text-[#F4F1E8] shadow-xl"
          style={{
            left: Math.min(viewport.w - 230, Math.max(12, cursorPos.x + 16)),
            top: Math.min(viewport.h - 80, Math.max(56, cursorPos.y + 14)),
          }}
        >
          <NationFlag
            slug={hoveredShape.slug}
            isoCode={hoveredShape.isoCode}
            era={era}
            size="xs"
            title={hoveredShape.name}
          />
          <div className="min-w-0">
            <div className="font-serif text-sm font-semibold leading-tight text-[#F7F1E3]">
              {hoveredShape.name}
            </div>
            <div className="truncate text-[11px] text-[#9FB0C3]">{hoveredShape.stateTitle}</div>
            <div className="mt-0.5 text-[10px] font-medium text-[#E5C068]">
              Clicca sulla mappa per selezionare
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
