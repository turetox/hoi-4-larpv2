import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Crown,
  Flag,
  Globe2,
  MapPin,
  Minus,
  Paintbrush,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { EraId, StateRecord } from '../../data/types';
import {
  ContinentKey,
  CustomFlagSpec,
  CustomNationOverride,
  CustomScenarioConfig,
  DIFFICULTY_CONFIGS,
  DIFFICULTY_LIST,
  FlagEmblemId,
  FlagPatternId,
  GameDifficulty,
  ProvinceTile,
} from '../../game/gameTypes';
import {
  CONTINENT_COMBO_PRESETS,
  CONTINENT_OPTIONS,
  createDefaultFlagForNation,
  FLAG_COLOR_SWATCHES,
  FLAG_EMBLEM_OPTIONS,
  FLAG_PATTERN_OPTIONS,
  FLAG_STYLE_PRESETS,
  formatContinentsSummary,
  generateRandomFlag,
  NATION_MAP_COLOR_SWATCHES,
  sanitizeCustomNationSlug,
} from '../../game/customScenario';
import {
  buildPlayableStatesForContinents,
  getNationMapColor,
  getPolitySpecForEra,
} from '../../game/historicalBorders';
import {
  inferInitialSubIdeology,
  MACRO_GROUP_META,
  MACRO_GROUP_ORDER,
  SUB_IDEOLOGIES,
  type SubIdeologyId,
} from '../../game/ideologySystem';
import {
  computeCustomGeoBounds,
  getEraWorldMapData,
  MAP_HEIGHT,
  MAP_WIDTH,
  projectMapLonLat,
} from '../../game/worldMapGeometry';
import {
  buildCustomEmpirePlacement,
  EMPIRE_CATEGORY_LABELS,
  HISTORICAL_EMPIRES,
  resolveEmpireProvincesOnMap,
  type EmpireCategory,
  type HistoricalEmpirePreset,
} from '../../game/historicalEmpires';
import { NationFlag } from './NationFlag';

interface CustomGameEditorProps {
  allStates: StateRecord[];
  initialEra: EraId;
  initialDifficulty?: GameDifficulty;
  onBack: () => void;
  onStartCustomCampaign: (config: CustomScenarioConfig) => void;
}

type EditorTab = 'continents' | 'empires' | 'nations' | 'borders';
type BrushScope = 'province' | 'nation';

const ERA_CHOICES: { id: EraId; label: string; year: string }[] = [
  { id: 'ww1', label: '1WW', year: '1911' },
  { id: 'ww2', label: '2WW', year: '1936' },
  { id: 'modern', label: 'Moderna', year: '2025' },
];

export function CustomGameEditor({
  allStates,
  initialEra,
  initialDifficulty = 'normale',
  onBack,
  onStartCustomCampaign,
}: CustomGameEditorProps) {
  const [era, setEra] = useState<EraId>(initialEra);
  const [difficulty, setDifficulty] = useState<GameDifficulty>(initialDifficulty);
  const [continents, setContinents] = useState<ContinentKey[]>(['europa_eurasia', 'africa']);
  const [activeTab, setActiveTab] = useState<EditorTab>('continents');
  const [nationOverrides, setNationOverrides] = useState<Record<string, CustomNationOverride>>({});
  const [provinceOwners, setProvinceOwners] = useState<Record<string, string>>({});
  const [selectedSlug, setSelectedSlug] = useState<string>('italia');
  const [playerSlug, setPlayerSlug] = useState<string>('italia');
  const [brushScope, setBrushScope] = useState<BrushScope>('province');
  const [paintModeActive, setPaintModeActive] = useState<boolean>(false);
  const [nationSearch, setNationSearch] = useState('');
  const [empireSearch, setEmpireSearch] = useState('');
  const [empireCategory, setEmpireCategory] = useState<'all' | EmpireCategory>('all');
  const [newNationName, setNewNationName] = useState('');
  const [hoveredProvId, setHoveredProvId] = useState<string | null>(null);
  const [viewBox, setViewBox] = useState<[number, number, number, number]>([
    0,
    0,
    MAP_WIDTH,
    MAP_HEIGHT,
  ]);
  const [isPaintingDrag, setIsPaintingDrag] = useState(false);

  const pendingEmpireRef = useRef<HistoricalEmpirePreset | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const panRef = useRef<{
    clientX: number;
    clientY: number;
    startVb: [number, number, number, number];
    moved: boolean;
  } | null>(null);
  const [isPanning, setIsPanning] = useState(false);

  const customBounds = useMemo(() => computeCustomGeoBounds(continents), [continents]);

  const baseStates = useMemo(
    () => buildPlayableStatesForContinents(allStates, era, continents),
    [allStates, era, continents]
  );

  const mapData = useMemo(
    () =>
      getEraWorldMapData(era, baseStates, 'custom', {
        customBounds,
        customContinents: continents,
      }),
    [era, baseStates, customBounds, continents]
  );

  // Reset camera cleanly when continent bounds change
  useEffect(() => {
    setViewBox([0, 0, MAP_WIDTH, MAP_HEIGHT]);
  }, [customBounds.minLon, customBounds.maxLon, customBounds.minLat, customBounds.maxLat]);

  // Turn paint mode on automatically when entering Borders tab
  useEffect(() => {
    if (activeTab === 'borders') {
      setPaintModeActive(true);
    } else if (activeTab === 'continents' || activeTab === 'empires') {
      setPaintModeActive(false);
    }
  }, [activeTab]);

  // Apply queued historical empire immediately after enabling its recommended continents
  useEffect(() => {
    const queued = pendingEmpireRef.current;
    if (!queued) return;
    const { override, provinceOwnersPatch, matchedCount } = buildCustomEmpirePlacement(
      queued,
      mapData.provinces,
      customBounds
    );
    if (matchedCount > 0) {
      pendingEmpireRef.current = null;
      setNationOverrides((prev) => ({ ...prev, [override.slug]: override }));
      setProvinceOwners((prev) => ({ ...prev, ...provinceOwnersPatch }));
      setSelectedSlug(override.slug);
      setPlayerSlug(override.slug);
    }
  }, [mapData.provinces, customBounds]);

  // Compute effective nation directory (base states in selected continents + user-created custom nations)
  const nationMetaBySlug = useMemo(() => {
    const map: Record<
      string,
      {
        slug: string;
        isNew: boolean;
        name: string;
        officialName: string;
        leaderName: string;
        isoCode: string;
        mapColor: string;
        subIdeology: SubIdeologyId;
        customFlag?: CustomFlagSpec;
        designerFlag: CustomFlagSpec;
      }
    > = {};

    for (const st of baseStates) {
      const ov = nationOverrides[st.slug];
      const spec = getPolitySpecForEra(era, st.slug);
      const baseColor = getNationMapColor(st.slug, era);
      const ruling = spec?.rulingIdeologyOverride ?? st.eras[era].ideologies[0]?.family ?? 'liberalismo';
      const defaultSub = inferInitialSubIdeology(st, era, ruling);
      const mapColor = ov?.mapColor ?? baseColor;
      map[st.slug] = {
        slug: st.slug,
        isNew: false,
        name: ov?.name ?? st.name,
        officialName: ov?.officialName ?? st.eras[era].stateTitle,
        leaderName: ov?.leaderName ?? st.eras[era].headOfStateOrGov,
        isoCode: ov?.isoCode ?? st.isoCode,
        mapColor,
        subIdeology: ov?.subIdeology ?? defaultSub,
        customFlag: ov?.flag,
        designerFlag: ov?.flag ?? createDefaultFlagForNation(st.slug, mapColor),
      };
    }

    for (const ov of Object.values(nationOverrides)) {
      if (!ov.isNew || map[ov.slug]) continue;
      const fallbackFlag = ov.flag ?? createDefaultFlagForNation(ov.slug, ov.mapColor);
      map[ov.slug] = {
        slug: ov.slug,
        isNew: true,
        name: ov.name,
        officialName: ov.officialName ?? ov.name,
        leaderName: ov.leaderName ?? `Comando Supremo di ${ov.name}`,
        isoCode: ov.isoCode,
        mapColor: ov.mapColor,
        subIdeology: ov.subIdeology ?? 'democrazia_liberale',
        customFlag: fallbackFlag,
        designerFlag: fallbackFlag,
      };
    }
    return map;
  }, [baseStates, nationOverrides, era]);

  // Count provinces owned by each nation with current border edits applied
  const { provinceCountBySlug, provincesList, labelAnchors, modifiedProvincesCount } = useMemo(() => {
    const counts: Record<string, number> = {};
    const provsByOwner: Record<string, ProvinceTile[]> = {};
    const list: (ProvinceTile & { effectiveOwner: string })[] = [];
    let modified = 0;

    for (const p of Object.values(mapData.provinces)) {
      const ovOwner = provinceOwners[p.id];
      const effectiveOwner = ovOwner && nationMetaBySlug[ovOwner] ? ovOwner : p.ownerSlug;
      if (effectiveOwner !== p.ownerSlug) modified++;
      counts[effectiveOwner] = (counts[effectiveOwner] ?? 0) + 1;
      if (!provsByOwner[effectiveOwner]) provsByOwner[effectiveOwner] = [];
      provsByOwner[effectiveOwner].push(p);
      list.push({ ...p, effectiveOwner });
    }

    const anchors: { slug: string; name: string; x: number; y: number; count: number }[] = [];
    for (const [slug, owned] of Object.entries(provsByOwner)) {
      const meta = nationMetaBySlug[slug];
      if (!meta || owned.length === 0) continue;
      const anchorProv =
        owned.find((p) => p.isCapital && p.ownerSlug === slug) ??
        [...owned].sort((a, b) => b.victoryPoints - a.victoryPoints)[0];
      anchors.push({
        slug,
        name: meta.name,
        x: anchorProv.center[0],
        y: anchorProv.center[1],
        count: owned.length,
      });
    }

    return {
      provinceCountBySlug: counts,
      provincesList: list,
      labelAnchors: anchors,
      modifiedProvincesCount: modified,
    };
  }, [mapData.provinces, provinceOwners, nationMetaBySlug]);

  // Keep selectedSlug & playerSlug valid when continents/era change
  const allNationList = useMemo(() => {
    return Object.values(nationMetaBySlug).sort((a, b) => {
      if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
      return a.name.localeCompare(b.name, 'it');
    });
  }, [nationMetaBySlug]);

  useEffect(() => {
    if (!nationMetaBySlug[selectedSlug] && allNationList.length > 0) {
      setSelectedSlug(allNationList[0].slug);
    }
    if (!nationMetaBySlug[playerSlug] && allNationList.length > 0) {
      const withLand = allNationList.find((n) => (provinceCountBySlug[n.slug] ?? 0) > 0);
      setPlayerSlug((withLand ?? allNationList[0]).slug);
    }
  }, [nationMetaBySlug, allNationList, selectedSlug, playerSlug, provinceCountBySlug]);

  const activeNation = nationMetaBySlug[selectedSlug] ?? allNationList[0];
  const playerNation = nationMetaBySlug[playerSlug] ?? activeNation;
  const playerProvCount = playerNation ? provinceCountBySlug[playerNation.slug] ?? 0 : 0;

  const filteredNations = useMemo(() => {
    const q = nationSearch
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    if (!q) return allNationList;
    return allNationList.filter((n) => {
      const hay = `${n.name} ${n.isoCode} ${n.officialName}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return hay.includes(q);
    });
  }, [allNationList, nationSearch]);

  const updateActiveNation = (patch: Partial<CustomNationOverride>) => {
    if (!activeNation) return;
    setNationOverrides((prev) => {
      const existing = prev[activeNation.slug];
      return {
        ...prev,
        [activeNation.slug]: {
          slug: activeNation.slug,
          isNew: existing?.isNew ?? activeNation.isNew,
          name: existing?.name ?? activeNation.name,
          officialName: existing?.officialName ?? activeNation.officialName,
          leaderName: existing?.leaderName ?? activeNation.leaderName,
          isoCode: existing?.isoCode ?? activeNation.isoCode,
          mapColor: existing?.mapColor ?? activeNation.mapColor,
          subIdeology: existing?.subIdeology ?? activeNation.subIdeology,
          flag: existing?.flag ?? activeNation.customFlag,
          ...patch,
        },
      };
    });
  };

  const updateActiveFlag = (flagPatch: Partial<CustomFlagSpec>) => {
    if (!activeNation) return;
    updateActiveNation({
      flag: {
        ...activeNation.designerFlag,
        ...flagPatch,
      },
    });
  };

  const handleToggleContinent = (cid: ContinentKey) => {
    setContinents((prev) => {
      if (prev.includes(cid)) {
        if (prev.length === 1) return prev; // Keep at least 1 continent active
        return prev.filter((x) => x !== cid);
      }
      return [...prev, cid];
    });
  };

  const handleCreateCustomNation = () => {
    const trimmed = newNationName.trim() || `Nuovo Impero ${Object.values(nationOverrides).filter((n) => n.isNew).length + 1}`;
    const existingSet = new Set(Object.keys(nationMetaBySlug));
    const slug = sanitizeCustomNationSlug(trimmed, existingSet);
    const iso = trimmed
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 3)
      .toUpperCase()
      .padEnd(3, 'X');
    const color =
      NATION_MAP_COLOR_SWATCHES[
        (Object.keys(nationOverrides).length + 5) % NATION_MAP_COLOR_SWATCHES.length
      ];
    const flag = generateRandomFlag();

    const created: CustomNationOverride = {
      slug,
      isNew: true,
      name: trimmed,
      officialName: trimmed,
      leaderName: `Comando Supremo di ${trimmed}`,
      isoCode: iso,
      mapColor: color,
      subIdeology: 'democrazia_liberale',
      flag,
    };

    setNationOverrides((prev) => ({ ...prev, [slug]: created }));
    setSelectedSlug(slug);
    setPlayerSlug(slug);
    setNewNationName('');
    setActiveTab('borders');
    setPaintModeActive(true);
  };

  const handleDeleteCustomNation = (slug: string) => {
    setNationOverrides((prev) => {
      const next = { ...prev };
      delete next[slug];
      return next;
    });
    setProvinceOwners((prev) => {
      const next: Record<string, string> = {};
      for (const [pid, owner] of Object.entries(prev)) {
        if (owner !== slug) next[pid] = owner;
      }
      return next;
    });
  };

  const empireCatalogWithCounts = useMemo(() => {
    const q = empireSearch
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return HISTORICAL_EMPIRES.map((empire) => {
      const { provinceIds } = resolveEmpireProvincesOnMap(
        empire,
        mapData.provinces,
        'custom',
        customBounds
      );
      const placedCount = provinceCountBySlug[empire.slug] ?? 0;
      const isPlaced = placedCount > 0 && Boolean(nationOverrides[empire.slug]);
      const missingContinents = empire.recommendedContinents.filter(
        (c) => !continents.includes(c)
      );
      return {
        empire,
        matchedCount: provinceIds.length,
        placedCount,
        isPlaced,
        missingContinents,
      };
    }).filter((entry) => {
      if (empireCategory !== 'all' && entry.empire.category !== empireCategory) return false;
      if (!q) return true;
      const hay = `${entry.empire.name} ${entry.empire.officialName} ${entry.empire.description}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return hay.includes(q);
    });
  }, [
    empireSearch,
    empireCategory,
    mapData.provinces,
    customBounds,
    provinceCountBySlug,
    nationOverrides,
    continents,
  ]);

  const placedEmpires = useMemo(
    () =>
      HISTORICAL_EMPIRES.filter(
        (emp) => (provinceCountBySlug[emp.slug] ?? 0) > 0 && Boolean(nationOverrides[emp.slug])
      ),
    [provinceCountBySlug, nationOverrides]
  );

  const handleApplyHistoricalEmpire = (
    empire: HistoricalEmpirePreset,
    enableRecommendedContinents = false
  ) => {
    if (enableRecommendedContinents) {
      const merged = Array.from(
        new Set<ContinentKey>([...continents, ...empire.recommendedContinents])
      );
      pendingEmpireRef.current = empire;
      setContinents(merged);
      return;
    }
    const { override, provinceOwnersPatch, matchedCount } = buildCustomEmpirePlacement(
      empire,
      mapData.provinces,
      customBounds
    );
    if (matchedCount === 0) {
      const merged = Array.from(
        new Set<ContinentKey>([...continents, ...empire.recommendedContinents])
      );
      pendingEmpireRef.current = empire;
      setContinents(merged);
      return;
    }
    setNationOverrides((prev) => ({ ...prev, [override.slug]: override }));
    setProvinceOwners((prev) => ({ ...prev, ...provinceOwnersPatch }));
    setSelectedSlug(override.slug);
    setPlayerSlug(override.slug);
  };

  const paintProvince = (prov: ProvinceTile & { effectiveOwner: string }, forceWholeNation = false) => {
    if (!activeNation) return;
    if (brushScope === 'nation' || forceWholeNation) {
      const targetOwner = prov.effectiveOwner;
      setProvinceOwners((prev) => {
        const next = { ...prev };
        for (const p of provincesList) {
          if (p.effectiveOwner === targetOwner) {
            next[p.id] = activeNation.slug;
          }
        }
        return next;
      });
    } else {
      setProvinceOwners((prev) => {
        if (prev[prov.id] === activeNation.slug) return prev;
        return { ...prev, [prov.id]: activeNation.slug };
      });
    }
  };

  const handleZoom = (factor: number) => {
    setViewBox(([vx, vy, vw, vh]) => {
      const nextW = Math.max(120, Math.min(MAP_WIDTH, vw * factor));
      const nextH = nextW / 2;
      const cx = vx + vw / 2;
      const cy = vy + vh / 2;
      const nextX = Math.max(0, Math.min(MAP_WIDTH - nextW, cx - nextW / 2));
      const nextY = Math.max(0, Math.min(MAP_HEIGHT - nextH, cy - nextH / 2));
      return [nextX, nextY, nextW, nextH];
    });
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    if (paintModeActive) {
      setIsPaintingDrag(true);
      return;
    }
    panRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startVb: viewBox,
      moved: false,
    };
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const pan = panRef.current;
    if (!pan || !svgRef.current) return;
    const dx = e.clientX - pan.clientX;
    const dy = e.clientY - pan.clientY;
    if (!pan.moved && Math.hypot(dx, dy) < 6) return;
    pan.moved = true;
    setIsPanning(true);
    const rect = svgRef.current.getBoundingClientRect();
    const sx = pan.startVb[2] / Math.max(1, rect.width);
    const sy = pan.startVb[3] / Math.max(1, rect.height);
    const nx = Math.max(0, Math.min(MAP_WIDTH - pan.startVb[2], pan.startVb[0] - dx * sx));
    const ny = Math.max(0, Math.min(MAP_HEIGHT - pan.startVb[3], pan.startVb[1] - dy * sy));
    setViewBox([nx, ny, pan.startVb[2], pan.startVb[3]]);
  };

  const handleSvgPointerUp = () => {
    setIsPaintingDrag(false);
    panRef.current = null;
    if (isPanning) {
      window.setTimeout(() => setIsPanning(false), 30);
    }
  };

  const handleLaunch = () => {
    if (!playerNation || playerProvCount === 0) return;
    onStartCustomCampaign({
      era,
      difficulty,
      continents,
      playerSlug: playerNation.slug,
      nationOverrides,
      provinceOwners,
    });
  };

  const zoomScale = MAP_WIDTH / viewBox[2];
  const equatorY = projectMapLonLat(0, 0, 'custom', customBounds)[1];
  const hoveredProv = hoveredProvId
    ? provincesList.find((p) => p.id === hoveredProvId) ?? null
    : null;
  const hoveredOwnerMeta = hoveredProv ? nationMetaBySlug[hoveredProv.effectiveOwner] : null;

  return (
    <div
      data-testid="custom-game-editor"
      className="flex h-screen w-screen flex-col overflow-hidden bg-[#0A121C] text-[#EEF1F5]"
    >
      {/* TOP BAR */}
      <header className="z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#29394D] bg-[#0E1621] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-[#2C3E54] bg-[#141F2D] px-3 text-xs font-medium text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Menu</span>
          </button>
          <div>
            <h1 className="font-serif text-xl font-semibold text-[#F6F3EC] leading-none">
              Editor Partita Custom
            </h1>
            <p className="mt-0.5 text-[11px] text-[#95A6B8]">
              {formatContinentsSummary(continents)} · {Object.keys(provinceCountBySlug).length} stati attivi ·{' '}
              {provincesList.length} appezzamenti
            </p>
          </div>
        </div>

        {/* Era & Difficulty Quick Switch */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Epoca base dello scenario custom"
            className="flex items-center border border-[#293A4E] bg-[#121C29]"
          >
            {ERA_CHOICES.map((opt) => {
              const active = era === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setEra(opt.id);
                    setProvinceOwners({});
                  }}
                  className={`min-h-[34px] cursor-pointer px-2.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#C89B3C] text-[#0C1219] font-semibold'
                      : 'text-[#A6B4C4] hover:text-white'
                  }`}
                >
                  {opt.label} ({opt.year})
                </button>
              );
            })}
          </div>

          <label className="sr-only" htmlFor="custom-difficulty-select">
            Difficoltà partita custom
          </label>
          <select
            id="custom-difficulty-select"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as GameDifficulty)}
            className="min-h-[34px] cursor-pointer border border-[#293A4E] bg-[#121C29] px-2.5 text-xs font-medium text-[#E5C068] focus:border-[#C89B3C] focus:outline-none"
          >
            {DIFFICULTY_LIST.map((cfg) => (
              <option key={cfg.id} value={cfg.id}>
                Difficoltà: {cfg.label}
              </option>
            ))}
          </select>
        </div>

        {/* Active Player & Start Custom Match CTA */}
        <div className="flex items-center gap-3">
          {playerNation && (
            <div className="hidden items-center gap-2 border border-[#28394C] bg-[#121C28] px-2.5 py-1 sm:flex">
              <NationFlag
                flag={playerNation.customFlag}
                slug={playerNation.slug}
                isoCode={playerNation.isoCode}
                era={era}
                size="sm"
                title={playerNation.name}
              />
              <div className="leading-tight">
                <span className="block text-[10px] uppercase tracking-wider text-[#8C9FB3]">
                  Giochi come
                </span>
                <span className="block max-w-[150px] truncate text-xs font-semibold text-[#F5D57A]">
                  {playerNation.name} ({playerProvCount} prov.)
                </span>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!playerNation || playerProvCount === 0}
            onClick={handleLaunch}
            className={`inline-flex min-h-[38px] items-center gap-2 px-4 text-xs font-semibold transition-colors ${
              playerNation && playerProvCount > 0
                ? 'cursor-pointer border border-[#DFB963] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                : 'cursor-not-allowed border border-[#2B3B4E] bg-[#16202C] text-[#6D7E91]'
            }`}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Avvia Partita Custom</span>
          </button>
        </div>
      </header>

      {/* MAIN STUDIO WORKSPACE */}
      <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
        {/* LEFT EDITOR PANEL */}
        <aside className="flex h-[46vh] w-full flex-col border-b border-[#27384B] bg-[#0F1722] lg:h-full lg:w-[420px] lg:shrink-0 lg:border-r lg:border-b-0">
          {/* 4-Step Editor Tabs */}
          <div role="tablist" aria-label="Sezioni editor partita custom" className="grid grid-cols-4 border-b border-[#243447] bg-[#121C29]">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'continents'}
              onClick={() => setActiveTab('continents')}
              className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1 border-b-2 px-1.5 text-[11px] font-semibold transition-colors ${
                activeTab === 'continents'
                  ? 'border-[#C89B3C] bg-[#192636] text-[#F5D57A]'
                  : 'border-transparent text-[#9FB0C2] hover:text-white'
              }`}
            >
              <Globe2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">1. Continenti</span>
            </button>
            <button
              type="button"
              role="tab"
              data-testid="custom-tab-empires"
              aria-selected={activeTab === 'empires'}
              onClick={() => setActiveTab('empires')}
              className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1 border-b-2 px-1.5 text-[11px] font-semibold transition-colors ${
                activeTab === 'empires'
                  ? 'border-[#C89B3C] bg-[#192636] text-[#F5D57A]'
                  : 'border-transparent text-[#9FB0C2] hover:text-white'
              }`}
            >
              <Crown className="h-3.5 w-3.5 shrink-0 text-[#E5C068]" />
              <span className="truncate">
                2. Imperi{placedEmpires.length > 0 ? ` (${placedEmpires.length})` : ''}
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'nations'}
              onClick={() => setActiveTab('nations')}
              className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1 border-b-2 px-1.5 text-[11px] font-semibold transition-colors ${
                activeTab === 'nations'
                  ? 'border-[#C89B3C] bg-[#192636] text-[#F5D57A]'
                  : 'border-transparent text-[#9FB0C2] hover:text-white'
              }`}
            >
              <Flag className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">3. Bandiere</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'borders'}
              onClick={() => setActiveTab('borders')}
              className={`flex min-h-[42px] cursor-pointer items-center justify-center gap-1 border-b-2 px-1.5 text-[11px] font-semibold transition-colors ${
                activeTab === 'borders'
                  ? 'border-[#C89B3C] bg-[#192636] text-[#F5D57A]'
                  : 'border-transparent text-[#9FB0C2] hover:text-white'
              }`}
            >
              <Paintbrush className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">4. Confini</span>
            </button>
          </div>

          {/* TAB 1: CONTINENTS MULTI-SELECTOR */}
          {activeTab === 'continents' && (
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#F6F3EC]">
                  Scegli con quali continenti giocare
                </h2>
                <p className="mt-1 text-xs text-[#95A6B8]">
                  Puoi combinare liberamente uno o più continenti: la mappa si adatta e si ingrandisce automaticamente.
                </p>
              </div>

              {/* Quick Combinations */}
              <div>
                <span className="block text-[11px] font-medium uppercase tracking-wider text-[#8497AB]">
                  Combinazioni Rapide
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {CONTINENT_COMBO_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setContinents([...preset.continents]);
                        setProvinceOwners({});
                      }}
                      className="cursor-pointer border border-[#2B3D52] bg-[#14202F] px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Individual Continent Toggles */}
              <div className="space-y-2">
                {CONTINENT_OPTIONS.map((c) => {
                  const selected = continents.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleToggleContinent(c.id)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 border p-3 text-left transition-colors ${
                        selected
                          ? 'border-[#C89B3C] bg-[#1A283A] text-[#F6F3EC]'
                          : 'border-[#233245] bg-[#0C131D] text-[#95A6B8] hover:border-[#3F5570]'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="block text-sm font-semibold">{c.label}</span>
                        <span className="block text-[11px] text-[#8DA0B5]">{c.description}</span>
                      </div>
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center border ${
                          selected
                            ? 'border-[#DFB963] bg-[#C89B3C] text-[#0C1219]'
                            : 'border-[#33465D] bg-[#0B121B]'
                        }`}
                      >
                        {selected && <Check className="h-4 w-4 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('empires')}
                className="w-full cursor-pointer border border-[#3C536E] bg-[#182636] py-2.5 text-xs font-semibold text-[#F5D57A] hover:border-[#C89B3C]"
              >
                Avanti: Inserisci Imperi Storici (Roma, Cartagine...) →
              </button>
            </div>
          )}

          {/* TAB 2: HISTORICAL EMPIRES CATALOG (Place Real Historical Empires onto the Custom Map) */}
          {activeTab === 'empires' && (
            <div className="flex flex-1 flex-col overflow-hidden">
              <div className="space-y-2.5 border-b border-[#223244] bg-[#111B27] p-3.5">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#F6F3EC]">
                    Ricrea Imperi Storici sulla Mappa
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[#95A6B8]">
                    Sostituisci intere regioni con imperi realmente esistiti (Impero Romano, Cartagine, Bizantino, Ottomano, Mongolo, ecc.). Puoi combinarne anche più di uno!
                  </p>
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#7E90A4]" />
                  <label htmlFor="custom-empire-search" className="sr-only">
                    Cerca impero storico
                  </label>
                  <input
                    id="custom-empire-search"
                    type="search"
                    value={empireSearch}
                    onChange={(e) => setEmpireSearch(e.target.value)}
                    placeholder="Cerca impero (es. Romano, Cartagine, Ottomano...)"
                    className="min-h-[34px] w-full border border-[#27384C] bg-[#0B121B] pr-2.5 pl-8 text-xs text-[#EEF1F5] placeholder-[#6D7E91] focus:border-[#C89B3C] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      ['all', `Tutti (${HISTORICAL_EMPIRES.length})`],
                      ['antichita', 'Antichità'],
                      ['medioevo_moderna', 'Medioevo & Mod.'],
                      ['imperiale', 'Grandi Imperi'],
                    ] as const
                  ).map(([cat, label]) => (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={empireCategory === cat}
                      onClick={() => setEmpireCategory(cat)}
                      className={`cursor-pointer border px-2 py-1 text-[10px] font-semibold transition-colors ${
                        empireCategory === cat
                          ? 'border-[#C89B3C] bg-[#1E2C3E] text-[#F5D57A]'
                          : 'border-[#25364A] bg-[#0C131D] text-[#9FB0C2] hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active placed empires quick summary */}
              {placedEmpires.length > 0 && (
                <div className="border-b border-[#4A3B1B] bg-[#1E190E] px-3.5 py-2 text-[11px]">
                  <span className="block font-semibold text-[#F5D57A]">
                    Imperi attivi sulla mappa ({placedEmpires.length}):
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {placedEmpires.map((emp) => (
                      <span
                        key={emp.id}
                        className="inline-flex items-center gap-1.5 border border-[#6E5422] bg-[#121822] px-2 py-0.5 text-[11px] text-[#EEF1F5]"
                      >
                        <NationFlag flag={emp.flag} size="xs" />
                        <span>{emp.name}</span>
                        <span className="font-mono text-[10px] text-[#E5C068]">
                          ({provinceCountBySlug[emp.slug] ?? 0})
                        </span>
                        <button
                          type="button"
                          aria-label={`Rimuovi ${emp.name}`}
                          onClick={() => handleDeleteCustomNation(emp.slug)}
                          className="ml-0.5 cursor-pointer text-[#FCA5A5] hover:text-white"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Scrollable Empire Cards */}
              <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
                {empireCatalogWithCounts.map(
                  ({ empire, matchedCount, placedCount, isPlaced, missingContinents }) => (
                    <div
                      key={empire.id}
                      data-testid={`custom-empire-card-${empire.id}`}
                      className={`border p-3 transition-colors ${
                        isPlaced
                          ? 'border-[#C89B3C] bg-[#1A2433]'
                          : 'border-[#233245] bg-[#0D1520] hover:border-[#3A506B]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5">
                          <NationFlag flag={empire.flag} size="sm" title={empire.name} />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-serif text-base font-semibold text-[#F6F3EC] leading-tight">
                                {empire.name}
                              </h3>
                              <span className="font-mono text-[10px] text-[#8DA0B5]">
                                {empire.isoCode}
                              </span>
                            </div>
                            <span className="block text-[10px] text-[#95A6B8]">
                              {empire.periodLabel} · {EMPIRE_CATEGORY_LABELS[empire.category]}
                            </span>
                          </div>
                        </div>
                        <span
                          className="h-4 w-4 shrink-0 border border-white/40"
                          style={{ backgroundColor: empire.mapColor }}
                        />
                      </div>

                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#A8B7C7]">
                        {empire.description}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#1D2B3B] pt-2">
                        <span className="font-mono text-[10px] text-[#94A6B8] tabular-nums">
                          {isPlaced
                            ? `Attivo: ${placedCount} appezzamenti`
                            : matchedCount > 0
                              ? `${matchedCount} appezzamenti su questa mappa`
                              : 'Fuori dai continenti attuali'}
                        </span>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {isPlaced ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedSlug(empire.slug);
                                  setPlayerSlug(empire.slug);
                                }}
                                className={`cursor-pointer border px-2 py-1 text-[11px] font-semibold ${
                                  playerSlug === empire.slug
                                    ? 'border-[#DFB963] bg-[#C89B3C] text-[#0C1219]'
                                    : 'border-[#334861] bg-[#162333] text-[#DCE4EE] hover:border-[#C89B3C]'
                                }`}
                              >
                                {playerSlug === empire.slug ? '★ Giocatore' : 'Gioca come'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomNation(empire.slug)}
                                className="inline-flex cursor-pointer items-center gap-1 border border-[#7F1D1D] bg-[#2A1316] px-2 py-1 text-[11px] text-[#FCA5A5] hover:bg-[#451A1F]"
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>Rimuovi</span>
                              </button>
                            </>
                          ) : matchedCount > 0 ? (
                            <>
                              {missingContinents.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleApplyHistoricalEmpire(empire, true)}
                                  title="Attiva anche i continenti consigliati per coprire tutti i confini storici"
                                  className="cursor-pointer border border-[#344A64] bg-[#132030] px-2 py-1 text-[10px] font-medium text-[#7DD3FC] hover:border-[#7DD3FC]"
                                >
                                  +Continenti &amp; Applica
                                </button>
                              )}
                              <button
                                type="button"
                                data-testid={`apply-empire-${empire.id}`}
                                onClick={() => handleApplyHistoricalEmpire(empire, false)}
                                className="inline-flex cursor-pointer items-center gap-1 border border-[#DFB963] bg-[#C89B3C] px-2.5 py-1 text-[11px] font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
                              >
                                <Crown className="h-3 w-3" />
                                <span>Applica Impero</span>
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              data-testid={`apply-empire-${empire.id}`}
                              onClick={() => handleApplyHistoricalEmpire(empire, true)}
                              className="inline-flex cursor-pointer items-center gap-1 border border-[#38BDF8] bg-[#122638] px-2.5 py-1 text-[11px] font-semibold text-[#7DD3FC] hover:bg-[#19354F]"
                            >
                              <Globe2 className="h-3 w-3" />
                              <span>Attiva Continenti &amp; Applica</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* TAB 3: NATIONS, NAMES, DOCTRINES & SVG FLAG DESIGNER */}
          {activeTab === 'nations' && activeNation && (
            <div className="flex flex-1 flex-col overflow-hidden">
              {/* Create New Custom Nation Bar */}
              <div className="border-b border-[#223244] bg-[#111B27] p-3">
                <label htmlFor="new-custom-nation-input" className="block text-[11px] font-medium text-[#9EB0C3]">
                  Crea una nuova nazione da zero (poi dipingine i confini sulla mappa)
                </label>
                <div className="mt-1.5 flex gap-1.5">
                  <input
                    id="new-custom-nation-input"
                    type="text"
                    value={newNationName}
                    onChange={(e) => setNewNationName(e.target.value)}
                    placeholder="Es. Impero Mediterraneo, Federazione Alpina..."
                    className="min-h-[36px] flex-1 border border-[#2B3D52] bg-[#0B121B] px-2.5 text-xs text-[#EEF1F5] placeholder-[#6F7E91] focus:border-[#C89B3C] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCreateCustomNation}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 border border-[#DFB963] bg-[#C89B3C] px-3 text-xs font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Crea</span>
                  </button>
                </div>
              </div>

              {/* Scrollable Editor Body */}
              <div className="flex-1 space-y-4 overflow-y-auto p-3.5">
                {/* Nation Selector Dropdown + Search */}
                <div>
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#7E90A4]" />
                    <label htmlFor="custom-nation-search" className="sr-only">
                      Cerca nazione da modificare
                    </label>
                    <input
                      id="custom-nation-search"
                      type="search"
                      value={nationSearch}
                      onChange={(e) => setNationSearch(e.target.value)}
                      placeholder="Cerca stato o cliccalo sulla mappa..."
                      className="min-h-[34px] w-full border border-[#27384C] bg-[#0B121B] pr-2.5 pl-8 text-xs text-[#EEF1F5] placeholder-[#6D7E91] focus:border-[#C89B3C] focus:outline-none"
                    />
                  </div>
                  <div className="mt-1.5 max-h-[124px] divide-y divide-[#182330] overflow-y-auto border border-[#1E2C3D] bg-[#0B1119]">
                    {filteredNations.map((n) => {
                      const isSel = n.slug === activeNation.slug;
                      const isPl = n.slug === playerSlug;
                      const count = provinceCountBySlug[n.slug] ?? 0;
                      return (
                        <button
                          key={n.slug}
                          type="button"
                          onClick={() => setSelectedSlug(n.slug)}
                          className={`flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs ${
                            isSel ? 'bg-[#1D2D40] text-white' : 'text-[#C6D2DF] hover:bg-[#131E2C]'
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <NationFlag
                              flag={n.customFlag}
                              slug={n.slug}
                              isoCode={n.isoCode}
                              era={era}
                              size="xs"
                            />
                            <span className="truncate font-medium">{n.name}</span>
                            {n.isNew && (
                              <span className="text-[10px] font-semibold text-[#7DD3FC]">CUSTOM</span>
                            )}
                            {isPl && (
                              <span className="text-[10px] font-semibold text-[#F5D57A]">★ TU</span>
                            )}
                          </span>
                          <span className="shrink-0 font-mono text-[11px] text-[#8DA0B5] tabular-nums">
                            {count} prov.
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Nation Identity & Flag Studio */}
                <div className="space-y-3 border border-[#2B3D52] bg-[#121C29] p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <NationFlag
                        flag={activeNation.customFlag}
                        slug={activeNation.slug}
                        isoCode={activeNation.isoCode}
                        era={era}
                        size="lg"
                        title={activeNation.name}
                      />
                      <div>
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-[#C89B3C]">
                          {activeNation.isNew ? 'Nazione Custom' : 'Stato Selezionato'} ·{' '}
                          {provinceCountBySlug[activeNation.slug] ?? 0} appezzamenti
                        </span>
                        <h3 className="font-serif text-lg font-semibold text-[#F6F3EC]">
                          {activeNation.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPlayerSlug(activeNation.slug)}
                            className={`inline-flex cursor-pointer items-center gap-1 border px-2 py-1 text-[11px] font-semibold ${
                              playerSlug === activeNation.slug
                                ? 'border-[#DFB963] bg-[#C89B3C] text-[#0C1219]'
                                : 'border-[#334861] bg-[#162333] text-[#DCE4EE] hover:border-[#C89B3C]'
                            }`}
                          >
                            <Crown className="h-3 w-3" />
                            <span>
                              {playerSlug === activeNation.slug ? 'Nazione Giocatore' : 'Gioca come questa'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('borders');
                              setPaintModeActive(true);
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 border border-[#334861] bg-[#162333] px-2 py-1 text-[11px] font-medium text-[#7DD3FC] hover:border-[#7DD3FC]"
                          >
                            <Paintbrush className="h-3 w-3" />
                            <span>Confini</span>
                          </button>
                          {activeNation.isNew && (
                            <button
                              type="button"
                              aria-label={`Elimina ${activeNation.name}`}
                              onClick={() => handleDeleteCustomNation(activeNation.slug)}
                              className="inline-flex cursor-pointer items-center border border-[#7F1D1D] bg-[#2A1316] px-2 py-1 text-[11px] text-[#FCA5A5] hover:bg-[#451A1F]"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Name, ISO, Leader */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label htmlFor="custom-name-field" className="block text-[11px] text-[#95A6B8]">
                        Nome Nazione
                      </label>
                      <input
                        id="custom-name-field"
                        type="text"
                        value={activeNation.name}
                        onChange={(e) => updateActiveNation({ name: e.target.value })}
                        className="mt-1 min-h-[34px] w-full border border-[#2A3B4F] bg-[#0B121B] px-2.5 text-xs text-white focus:border-[#C89B3C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="custom-iso-field" className="block text-[11px] text-[#95A6B8]">
                        Sigla (3 lett.)
                      </label>
                      <input
                        id="custom-iso-field"
                        type="text"
                        maxLength={3}
                        value={activeNation.isoCode}
                        onChange={(e) =>
                          updateActiveNation({ isoCode: e.target.value.toUpperCase().slice(0, 3) })
                        }
                        className="mt-1 min-h-[34px] w-full border border-[#2A3B4F] bg-[#0B121B] px-2.5 font-mono text-xs uppercase text-white focus:border-[#C89B3C] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="custom-leader-field" className="block text-[11px] text-[#95A6B8]">
                        Leader / Capo di Stato
                      </label>
                      <input
                        id="custom-leader-field"
                        type="text"
                        value={activeNation.leaderName}
                        onChange={(e) => updateActiveNation({ leaderName: e.target.value })}
                        className="mt-1 min-h-[34px] w-full border border-[#2A3B4F] bg-[#0B121B] px-2.5 text-xs text-white focus:border-[#C89B3C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="custom-doctrine-select" className="block text-[11px] text-[#95A6B8]">
                        Dottrina Politica (42)
                      </label>
                      <select
                        id="custom-doctrine-select"
                        value={activeNation.subIdeology}
                        onChange={(e) =>
                          updateActiveNation({ subIdeology: e.target.value as SubIdeologyId })
                        }
                        className="mt-1 min-h-[34px] w-full cursor-pointer border border-[#2A3B4F] bg-[#0B121B] px-2 text-xs text-white focus:border-[#C89B3C] focus:outline-none"
                      >
                        {MACRO_GROUP_ORDER.map((group) => (
                          <optgroup key={group} label={MACRO_GROUP_META[group].label}>
                            {SUB_IDEOLOGIES.filter((s) => s.macroGroup === group).map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.shortName}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Map Territory Color */}
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[#95A6B8]">Colore Territorio sulla Mappa</span>
                      <input
                        type="color"
                        aria-label="Colore personalizzato territorio"
                        value={activeNation.mapColor}
                        onChange={(e) => updateActiveNation({ mapColor: e.target.value })}
                        className="h-6 w-10 cursor-pointer border border-[#2C3E54] bg-transparent"
                      />
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {NATION_MAP_COLOR_SWATCHES.map((col) => (
                        <button
                          key={col}
                          type="button"
                          aria-label={`Colore mappa ${col}`}
                          onClick={() => updateActiveNation({ mapColor: col })}
                          className={`h-5 w-5 cursor-pointer border ${
                            activeNation.mapColor.toLowerCase() === col.toLowerCase()
                              ? 'border-white scale-110'
                              : 'border-[#0B121B]'
                          }`}
                          style={{ backgroundColor: col }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Flag Designer Section */}
                  <div className="space-y-2.5 border-t border-[#223244] pt-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="block text-xs font-semibold text-[#E5C068]">
                          Bandiera Nazionale
                        </span>
                        <span className="block text-[10px] text-[#8DA0B5]">
                          {activeNation.customFlag
                            ? 'Bandiera personalizzata attiva'
                            : 'Bandiera reale storica/ufficiale attiva'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {!activeNation.isNew && activeNation.customFlag && (
                          <button
                            type="button"
                            onClick={() => updateActiveNation({ flag: undefined })}
                            className="inline-flex cursor-pointer items-center gap-1 border border-[#3B526D] bg-[#132030] px-2 py-1 text-[11px] text-[#7DD3FC] hover:border-[#7DD3FC]"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Reale</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => updateActiveNation({ flag: generateRandomFlag() })}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[#2E4158] bg-[#162333] px-2 py-1 text-[11px] text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white"
                        >
                          <Shuffle className="h-3 w-3 text-[#C89B3C]" />
                          <span>Casuale</span>
                        </button>
                      </div>
                    </div>

                    {/* Flag Style Presets */}
                    <div className="flex flex-wrap gap-1">
                      {FLAG_STYLE_PRESETS.map((pr) => (
                        <button
                          key={pr.id}
                          type="button"
                          onClick={() => updateActiveNation({ flag: { ...pr.flag } })}
                          className="cursor-pointer border border-[#28394D] bg-[#0D1520] px-2 py-0.5 text-[10px] font-medium text-[#B8C5D4] hover:border-[#C89B3C] hover:text-white"
                        >
                          {pr.label}
                        </button>
                      ))}
                    </div>

                    {/* Pattern & Emblem Selects */}
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor="flag-pattern-select" className="block text-[10px] uppercase text-[#889BB0]">
                          Motivo Bandiera
                        </label>
                        <select
                          id="flag-pattern-select"
                          value={activeNation.designerFlag.pattern}
                          onChange={(e) =>
                            updateActiveFlag({ pattern: e.target.value as FlagPatternId })
                          }
                          className="mt-1 min-h-[32px] w-full cursor-pointer border border-[#2A3B4F] bg-[#0B121B] px-2 text-xs text-white"
                        >
                          {FLAG_PATTERN_OPTIONS.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="flag-emblem-select" className="block text-[10px] uppercase text-[#889BB0]">
                          Simbolo / Stemma
                        </label>
                        <select
                          id="flag-emblem-select"
                          value={activeNation.designerFlag.emblem}
                          onChange={(e) =>
                            updateActiveFlag({ emblem: e.target.value as FlagEmblemId })
                          }
                          className="mt-1 min-h-[32px] w-full cursor-pointer border border-[#2A3B4F] bg-[#0B121B] px-2 text-xs text-white"
                        >
                          {FLAG_EMBLEM_OPTIONS.map((em) => (
                            <option key={em.id} value={em.id}>
                              {em.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* 4 Flag Color Pickers */}
                    <div className="grid grid-cols-4 gap-1.5 text-[10px] text-[#95A6B8]">
                      <label className="flex flex-col items-center gap-1 border border-[#223244] bg-[#0B121B] p-1.5">
                        <span>Colore 1</span>
                        <input
                          type="color"
                          aria-label="Colore primario bandiera"
                          value={activeNation.designerFlag.primaryColor}
                          onChange={(e) => updateActiveFlag({ primaryColor: e.target.value })}
                          className="h-6 w-full cursor-pointer bg-transparent"
                        />
                      </label>
                      <label className="flex flex-col items-center gap-1 border border-[#223244] bg-[#0B121B] p-1.5">
                        <span>Colore 2</span>
                        <input
                          type="color"
                          aria-label="Colore secondario bandiera"
                          value={activeNation.designerFlag.secondaryColor}
                          onChange={(e) => updateActiveFlag({ secondaryColor: e.target.value })}
                          className="h-6 w-full cursor-pointer bg-transparent"
                        />
                      </label>
                      <label className="flex flex-col items-center gap-1 border border-[#223244] bg-[#0B121B] p-1.5">
                        <span>Colore 3</span>
                        <input
                          type="color"
                          aria-label="Colore terziario bandiera"
                          value={activeNation.designerFlag.tertiaryColor}
                          onChange={(e) => updateActiveFlag({ tertiaryColor: e.target.value })}
                          className="h-6 w-full cursor-pointer bg-transparent"
                        />
                      </label>
                      <label className="flex flex-col items-center gap-1 border border-[#223244] bg-[#0B121B] p-1.5">
                        <span>Simbolo</span>
                        <input
                          type="color"
                          aria-label="Colore simbolo bandiera"
                          value={activeNation.designerFlag.emblemColor}
                          onChange={(e) => updateActiveFlag({ emblemColor: e.target.value })}
                          className="h-6 w-full cursor-pointer bg-transparent"
                        />
                      </label>
                    </div>

                    {/* Quick Flag Swatch Strip for Primary */}
                    <div className="flex flex-wrap gap-1">
                      {FLAG_COLOR_SWATCHES.map((sw) => (
                        <button
                          key={sw}
                          type="button"
                          aria-label={`Imposta colore primario bandiera ${sw}`}
                          onClick={() => updateActiveFlag({ primaryColor: sw })}
                          className="h-4 w-4 cursor-pointer border border-[#0A111A]"
                          style={{ backgroundColor: sw }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: INTERACTIVE BORDERS PAINTER */}
          {activeTab === 'borders' && activeNation && (
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              <div>
                <h2 className="font-serif text-lg font-semibold text-[#F6F3EC]">
                  Pennello Confini delle Nazioni
                </h2>
                <p className="mt-1 text-xs text-[#95A6B8]">
                  Clicca o trascina sugli appezzamenti della mappa a destra per assegnarli alla nazione selezionata.
                </p>
              </div>

              {/* Active Brush Nation */}
              <div className="border border-[#C89B3C] bg-[#162231] p-3">
                <div className="flex items-center gap-3">
                  <NationFlag
                    flag={activeNation.customFlag}
                    slug={activeNation.slug}
                    isoCode={activeNation.isoCode}
                    era={era}
                    size="md"
                    title={activeNation.name}
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] uppercase tracking-wider text-[#E5C068]">
                      Nazione Pennello Attiva
                    </span>
                    <span className="block truncate font-serif text-base font-semibold text-white">
                      {activeNation.name}
                    </span>
                    <span className="block font-mono text-[11px] text-[#9EB0C3]">
                      {provinceCountBySlug[activeNation.slug] ?? 0} appezzamenti controllati
                    </span>
                  </div>
                  <span
                    className="h-7 w-7 shrink-0 border border-white/60"
                    style={{ backgroundColor: activeNation.mapColor }}
                  />
                </div>

                <div className="mt-3">
                  <label htmlFor="brush-nation-select" className="block text-[11px] text-[#95A6B8]">
                    Cambia Nazione Pennello
                  </label>
                  <select
                    id="brush-nation-select"
                    value={activeNation.slug}
                    onChange={(e) => setSelectedSlug(e.target.value)}
                    className="mt-1 min-h-[36px] w-full cursor-pointer border border-[#2C3F56] bg-[#0B121B] px-2.5 text-xs text-white"
                  >
                    {allNationList.map((n) => (
                      <option key={n.slug} value={n.slug}>
                        {n.name} ({provinceCountBySlug[n.slug] ?? 0} prov.){n.isNew ? ' [CUSTOM]' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {(provinceCountBySlug[activeNation.slug] ?? 0) === 0 && (
                  <p className="mt-2 border border-[#B45309] bg-[#291B0E] px-2.5 py-1.5 text-[11px] text-[#FCD34D]">
                    Questa nazione non ha ancora territori: clicca uno o più appezzamenti sulla mappa per disegnarne i confini!
                  </p>
                )}
              </div>

              {/* Brush Mode: Single Province vs Whole Nation */}
              <div>
                <span className="block text-[11px] font-medium uppercase tracking-wider text-[#8497AB]">
                  Modalità Pennello
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={brushScope === 'province'}
                    onClick={() => setBrushScope('province')}
                    className={`min-h-[40px] cursor-pointer border px-2.5 py-1.5 text-xs font-semibold ${
                      brushScope === 'province'
                        ? 'border-[#C89B3C] bg-[#1E2E42] text-[#F5D57A]'
                        : 'border-[#25364A] bg-[#0D1520] text-[#9FB0C2]'
                    }`}
                  >
                    <MapPin className="mx-auto mb-0.5 h-3.5 w-3.5" />
                    Singolo Appezzamento
                  </button>
                  <button
                    type="button"
                    aria-pressed={brushScope === 'nation'}
                    onClick={() => setBrushScope('nation')}
                    className={`min-h-[40px] cursor-pointer border px-2.5 py-1.5 text-xs font-semibold ${
                      brushScope === 'nation'
                        ? 'border-[#C89B3C] bg-[#1E2E42] text-[#F5D57A]'
                        : 'border-[#25364A] bg-[#0D1520] text-[#9FB0C2]'
                    }`}
                  >
                    <Globe2 className="mx-auto mb-0.5 h-3.5 w-3.5" />
                    Intera Nazione
                  </button>
                </div>
              </div>

              {/* Modified Borders Summary & Reset */}
              <div className="flex items-center justify-between border border-[#243447] bg-[#111B27] p-3 text-xs">
                <div>
                  <span className="block font-semibold text-[#EEF1F5]">
                    Confini modificati: {modifiedProvincesCount}
                  </span>
                  <span className="block text-[11px] text-[#8DA0B5]">
                    Ogni territorio ridisegnato ricalcola capitale, potenza e divisioni.
                  </span>
                </div>
                <button
                  type="button"
                  disabled={modifiedProvincesCount === 0}
                  onClick={() => setProvinceOwners({})}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 border px-2.5 text-xs font-medium ${
                    modifiedProvincesCount > 0
                      ? 'cursor-pointer border-[#3B526C] bg-[#19283A] text-[#E2E8F0] hover:border-[#C89B3C]'
                      : 'cursor-not-allowed border-[#223143] bg-[#0E1621] text-[#5F7184]'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          )}
        </aside>

        {/* RIGHT LIVE INTERACTIVE MAP CANVAS */}
        <main className="relative flex-1 overflow-hidden bg-[#0A1624] select-none">
          <svg
            ref={svgRef}
            viewBox={`${viewBox[0]} ${viewBox[1]} ${viewBox[2]} ${viewBox[3]}`}
            role="img"
            aria-label="Mappa interattiva dell'Editor Partita Custom"
            className={`h-full w-full ${
              paintModeActive ? 'cursor-crosshair' : isPanning ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            preserveAspectRatio="xMidYMid meet"
            onWheel={(e) => {
              e.preventDefault();
              handleZoom(e.deltaY > 0 ? 1.18 : 0.84);
            }}
            onPointerDown={handleSvgPointerDown}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            onPointerLeave={handleSvgPointerUp}
          >
            <defs>
              <pattern id="custom-ocean-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#13263B" strokeWidth="0.45" />
              </pattern>
            </defs>

            <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="#0B1929" />
            <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#custom-ocean-grid)" />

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

            {/* Non-selected continents dimmed silhouette */}
            {mapData.backgroundLandPath && (
              <path
                d={mapData.backgroundLandPath}
                fill="#101D2B"
                stroke="#1A2D42"
                strokeWidth={0.55 / Math.pow(zoomScale, 0.55)}
                style={{ pointerEvents: 'none' }}
              />
            )}

            {/* Paintable Land Provinces */}
            <g>
              {provincesList.map((prov) => {
                const ownerMeta = nationMetaBySlug[prov.effectiveOwner];
                const isSelectedOwner = prov.effectiveOwner === activeNation?.slug;
                const isHovered = prov.id === hoveredProvId;
                const wasRedrawn = prov.effectiveOwner !== prov.ownerSlug;

                return (
                  <path
                    key={prov.id}
                    d={prov.svgPath}
                    fill={ownerMeta?.mapColor ?? '#475569'}
                    fillOpacity={isHovered ? 0.98 : isSelectedOwner ? 0.92 : 0.78}
                    stroke={
                      isHovered
                        ? '#FFF5D1'
                        : isSelectedOwner
                          ? '#F5D57A'
                          : wasRedrawn
                            ? '#E2E8F0'
                            : '#0D1926'
                    }
                    strokeWidth={
                      (isHovered ? 1.5 : isSelectedOwner ? 0.85 : wasRedrawn ? 0.8 : 0.42) /
                      Math.pow(zoomScale, 0.55)
                    }
                    strokeLinejoin="round"
                    onMouseEnter={() => {
                      setHoveredProvId(prov.id);
                      if (isPaintingDrag && paintModeActive) {
                        paintProvince(prov);
                      }
                    }}
                    onMouseLeave={() =>
                      setHoveredProvId((prev) => (prev === prov.id ? null : prev))
                    }
                    onPointerDown={(e) => {
                      if (e.button !== 0) return;
                      if (paintModeActive) {
                        e.stopPropagation();
                        setIsPaintingDrag(true);
                        paintProvince(prov, e.shiftKey);
                      }
                    }}
                    onClick={(e) => {
                      if (isPanning) return;
                      if (paintModeActive) {
                        e.stopPropagation();
                        paintProvince(prov, e.shiftKey);
                      } else {
                        setSelectedSlug(prov.effectiveOwner);
                        if (activeTab === 'continents') setActiveTab('nations');
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    aria-label={`Appezzamento ${prov.name} (${ownerMeta?.name ?? prov.effectiveOwner})`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (paintModeActive) paintProvince(prov);
                        else setSelectedSlug(prov.effectiveOwner);
                      }
                    }}
                  />
                );
              })}
            </g>

            {/* Live Nation Labels */}
            <g style={{ pointerEvents: 'none' }}>
              {labelAnchors.map((a) => {
                const isSel = a.slug === activeNation?.slug;
                const isPl = a.slug === playerSlug;
                const show =
                  isSel ||
                  isPl ||
                  a.count >= 2 ||
                  continents.length <= 2 ||
                  zoomScale >= 2.2;
                if (!show) return null;
                return (
                  <text
                    key={`clbl_${a.slug}`}
                    x={a.x}
                    y={a.y}
                    textAnchor="middle"
                    fill={isPl ? '#FFF4CC' : isSel ? '#BAE6FD' : '#E8EEF5'}
                    fontSize={(isPl || isSel ? 10.5 : 8.5) / Math.pow(zoomScale, 0.6)}
                    fontWeight={isPl || isSel ? 700 : 500}
                    style={{
                      paintOrder: 'stroke',
                      stroke: '#07111C',
                      strokeWidth: 2.4 / Math.pow(zoomScale, 0.6),
                    }}
                  >
                    {a.name}
                  </text>
                );
              })}
            </g>
          </svg>

          {/* Top-Left Live Status / Hover Readout */}
          <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-col gap-2">
            {paintModeActive && activeNation && (
              <div className="flex items-center gap-2 border border-[#C89B3C] bg-[#0F1824]/95 px-3 py-1.5 text-xs shadow-lg">
                <Paintbrush className="h-3.5 w-3.5 text-[#E5C068]" />
                <NationFlag
                  flag={activeNation.customFlag}
                  slug={activeNation.slug}
                  isoCode={activeNation.isoCode}
                  era={era}
                  size="xs"
                />
                <span className="font-semibold text-[#F5D57A]">
                  Pennello: {activeNation.name}
                </span>
                <span className="text-[11px] text-[#9EB0C3]">
                  ({brushScope === 'nation' ? 'Intera Nazione' : 'Singolo Appezzamento'})
                </span>
              </div>
            )}

            {hoveredProv && hoveredOwnerMeta && (
              <div className="border border-[#2C4056] bg-[#0D1621]/95 px-3 py-2 text-xs shadow-lg">
                <div className="flex items-center gap-2">
                  <NationFlag
                    flag={hoveredOwnerMeta.customFlag}
                    slug={hoveredOwnerMeta.slug}
                    isoCode={hoveredOwnerMeta.isoCode}
                    era={era}
                    size="xs"
                  />
                  <span className="font-semibold text-[#F6F3EC]">{hoveredProv.name}</span>
                </div>
                <span className="mt-0.5 block text-[11px] text-[#A8B8C9]">
                  Proprietario: <strong>{hoveredOwnerMeta.name}</strong> ·{' '}
                  {paintModeActive
                    ? `Clicca per assegnare a ${activeNation?.name}`
                    : 'Clicca per modificare nome & bandiera'}
                </span>
              </div>
            )}
          </div>

          {/* Top-Right Quick Paint/Pan Toggle + Zoom Controls */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
            <button
              type="button"
              aria-pressed={paintModeActive}
              onClick={() => setPaintModeActive((v) => !v)}
              className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border px-3 text-xs font-semibold transition-colors ${
                paintModeActive
                  ? 'border-[#DFB963] bg-[#C89B3C] text-[#0C1219]'
                  : 'border-[#2C3E54] bg-[#0E1723]/95 text-[#CBD5E1] hover:border-[#C89B3C]'
              }`}
            >
              <Paintbrush className="h-3.5 w-3.5" />
              <span>{paintModeActive ? 'Pennello Confini: ON' : 'Muovi Mappa (Pan)'}</span>
            </button>

            <div className="flex items-center border border-[#2B3C50] bg-[#0E1723]/95">
              <button
                type="button"
                onClick={() => handleZoom(0.75)}
                aria-label="Ingrandisci mappa editor"
                className="flex h-[36px] w-[34px] cursor-pointer items-center justify-center text-[#CBD5E1] hover:bg-[#192636] hover:text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleZoom(1.32)}
                aria-label="Riduci zoom mappa editor"
                className="flex h-[36px] w-[34px] cursor-pointer items-center justify-center border-l border-[#243447] text-[#CBD5E1] hover:bg-[#192636] hover:text-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewBox([0, 0, MAP_WIDTH, MAP_HEIGHT])}
                aria-label="Ripristina vista mappa editor"
                className="flex h-[36px] w-[34px] cursor-pointer items-center justify-center border-l border-[#243447] text-[#CBD5E1] hover:bg-[#192636] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
