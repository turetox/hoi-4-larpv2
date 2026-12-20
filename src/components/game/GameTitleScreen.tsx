import { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Compass, Dices, Globe2, Paintbrush, Play, RotateCcw, Search, Shuffle } from 'lucide-react';
import {
  EraId,
  REGION_LABELS,
  RegionId,
  StateRecord,
} from '../../data/types';
import {
  DIFFICULTY_CONFIGS,
  DIFFICULTY_LIST,
  GAME_ERA_LABELS,
  GameDifficulty,
  IDEOLOGY_COLORS,
  IDEOLOGY_SHORT_LABELS,
  POWER_TIER_LABELS,
  THEATER_LABELS,
  THEATER_OPTIONS,
  TheaterId,
} from '../../game/gameTypes';
import {
  buildEraMemberToSovereignMap,
  buildPlayableStatesForEraAndTheater,
  getOverlordDisplayName,
  getPolitySpecForEra,
} from '../../game/historicalBorders';
import {
  computeNationBaseline,
  getPowerTier,
  getResearchSlotsForPower,
} from '../../game/worldGeoData';
import { getSubIdeologySpec, inferInitialSubIdeology } from '../../game/ideologySystem';
import { formatManpower } from '../../game/gameEngine';
import { NationFlag } from './NationFlag';

interface GameTitleScreenProps {
  allStates: StateRecord[];
  selectedEra: EraId;
  selectedTheater: TheaterId;
  selectedDifficulty: GameDifficulty;
  selectedSlug: string;
  hasSavedCampaign: boolean;
  onSelectEra: (era: EraId) => void;
  onSelectTheater: (theater: TheaterId) => void;
  onSelectDifficulty: (difficulty: GameDifficulty) => void;
  onSelectSlug: (slug: string) => void;
  onRandomNation: () => void;
  onRandomAll: () => void;
  onStartCampaign: () => void;
  onStartTutorialCampaign: () => void;
  onOpenCustomEditor: () => void;
  onContinueCampaign: () => void;
  onOpenAtlas: () => void;
  onBackToMainMenu?: () => void;
}

const FEATURED_BY_THEATER_AND_ERA: Record<TheaterId, Record<EraId, string[]>> = {
  world: {
    ww1: ['italia', 'germania', 'francia', 'regno-unito', 'austria', 'russia', 'turchia', 'stati-uniti', 'giappone'],
    ww2: ['italia', 'germania', 'francia', 'regno-unito', 'jugoslavia', 'russia', 'stati-uniti', 'giappone', 'cina'],
    modern: ['italia', 'germania', 'francia', 'regno-unito', 'russia', 'stati-uniti', 'cina', 'giappone', 'brasile'],
  },
  europa_eurasia: {
    ww1: ['italia', 'germania', 'francia', 'regno-unito', 'austria', 'russia', 'turchia', 'africa-francese', 'egitto-britannico'],
    ww2: ['italia', 'germania', 'francia', 'regno-unito', 'jugoslavia', 'russia', 'spagna', 'africa-francese', 'egitto-britannico'],
    modern: ['italia', 'germania', 'francia', 'regno-unito', 'russia', 'turchia', 'spagna', 'egitto', 'marocco'],
  },
  nord_america: {
    ww1: ['stati-uniti', 'canada', 'messico', 'cuba', 'caraibi-britannici', 'guatemala', 'colombia'],
    ww2: ['stati-uniti', 'canada', 'messico', 'cuba', 'caraibi-britannici', 'guatemala', 'panama'],
    modern: ['stati-uniti', 'canada', 'messico', 'cuba', 'repubblica-dominicana', 'guatemala', 'panama'],
  },
  sud_america: {
    ww1: ['brasile', 'argentina', 'cile', 'colombia', 'peru', 'venezuela', 'guiana-britannica', 'suriname-olandese', 'guyana-francese'],
    ww2: ['brasile', 'argentina', 'cile', 'colombia', 'peru', 'venezuela', 'guiana-britannica', 'suriname-olandese', 'guyana-francese'],
    modern: ['brasile', 'argentina', 'cile', 'colombia', 'peru', 'venezuela', 'ecuador', 'uruguay', 'guyana-francese'],
  },
  asia: {
    ww1: ['giappone', 'cina', 'raj-britannico', 'indocina-francese', 'indie-orientali-olandesi', 'corea-giapponese', 'thailandia', 'malesia-britannica'],
    ww2: ['giappone', 'cina', 'cina-comunista', 'manciukuo', 'guangxi', 'raj-britannico', 'indocina-francese', 'indie-orientali-olandesi', 'corea-giapponese'],
    modern: ['cina', 'india', 'giappone', 'corea-del-sud', 'indonesia', 'vietnam', 'pakistan', 'thailandia', 'kazakistan'],
  },
  medio_oriente: {
    ww1: ['turchia', 'iran', 'egitto-britannico', 'arabia-saudita', 'protettorati-del-golfo'],
    ww2: ['turchia', 'iran', 'iraq', 'egitto-britannico', 'arabia-saudita', 'mandato-di-palestina', 'mandato-di-siria', 'transgiordania', 'protettorati-del-golfo'],
    modern: ['turchia', 'iran', 'arabia-saudita', 'egitto', 'israele', 'iraq', 'siria', 'emirati-arabi-uniti', 'giordania'],
  },
  africa: {
    ww1: ['africa-francese', 'africa-britannica', 'egitto-britannico', 'congo-belga', 'angola-portoghese', 'mozambico-portoghese', 'africa-tedesca', 'sudafrica', 'etiopia'],
    ww2: ['congo-belga', 'angola-portoghese', 'mozambico-portoghese', 'africa-francese', 'africa-britannica', 'egitto-britannico', 'africa-italiana', 'sudafrica', 'etiopia'],
    modern: ['egitto', 'nigeria', 'sudafrica', 'algeria', 'marocco', 'etiopia', 'kenya', 'repubblica-democratica-del-congo', 'angola'],
  },
  custom: {
    ww1: ['italia', 'germania', 'francia', 'regno-unito', 'russia', 'stati-uniti'],
    ww2: ['italia', 'germania', 'francia', 'regno-unito', 'jugoslavia', 'russia'],
    modern: ['italia', 'germania', 'francia', 'regno-unito', 'russia', 'stati-uniti'],
  },
};

const ERA_OPTIONS: { id: EraId; label: string; year: string }[] = [
  { id: 'ww1', label: '1WW · Vigilia', year: '1911' },
  { id: 'ww2', label: '2WW · Vigilia', year: '1936' },
  { id: 'modern', label: 'Era Moderna', year: '2025' },
];

export function GameTitleScreen({
  allStates,
  selectedEra,
  selectedTheater,
  selectedDifficulty,
  selectedSlug,
  hasSavedCampaign,
  onSelectEra,
  onSelectTheater,
  onSelectDifficulty,
  onSelectSlug,
  onRandomNation,
  onRandomAll,
  onStartCampaign,
  onStartTutorialCampaign,
  onOpenCustomEditor,
  onContinueCampaign,
  onOpenAtlas,
  onBackToMainMenu,
}: GameTitleScreenProps) {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionId | 'all'>('all');

  const playableStates = useMemo(
    () => buildPlayableStatesForEraAndTheater(allStates, selectedEra, selectedTheater),
    [allStates, selectedEra, selectedTheater]
  );

  const eraMemberMap = useMemo(
    () => buildEraMemberToSovereignMap(selectedEra),
    [selectedEra]
  );

  const effectiveSlug = eraMemberMap[selectedSlug] ?? selectedSlug;

  const selectedState = useMemo(
    () => playableStates.find((s) => s.slug === effectiveSlug) ?? playableStates[0],
    [playableStates, effectiveSlug]
  );

  const selectedPreview = useMemo(() => {
    const dossier = selectedState.eras[selectedEra];
    const baseline = computeNationBaseline(selectedState, selectedEra);
    const spec = getPolitySpecForEra(selectedEra, selectedState.slug);
    const powerScore = Math.min(98, baseline.powerScore + (spec?.bonusPower ?? 0));
    const tier = getPowerTier(powerScore);
    const slots = getResearchSlotsForPower(powerScore);
    const ruling =
      spec?.rulingIdeologyOverride ?? dossier.ideologies[0]?.family ?? 'liberalismo';
    const subIdeology = inferInitialSubIdeology(selectedState, selectedEra, ruling);
    const subSpec = getSubIdeologySpec(subIdeology);
    const overlordName = getOverlordDisplayName(selectedEra, spec?.initialPuppetOf);
    return {
      dossier,
      powerScore,
      population: baseline.population,
      tier,
      slots,
      ruling,
      subSpec,
      overlordName,
    };
  }, [selectedState, selectedEra]);

  const filteredStates = useMemo(() => {
    const q = search
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return playableStates.filter((s) => {
      if (selectedTheater === 'world' && regionFilter !== 'all' && s.region !== regionFilter) {
        return false;
      }
      if (!q) return true;
      const hay = `${s.name} ${s.officialName} ${s.capital} ${s.eras[selectedEra].stateTitle}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return hay.includes(q);
    });
  }, [playableStates, selectedTheater, regionFilter, search, selectedEra]);

  const featuredSlugs = FEATURED_BY_THEATER_AND_ERA[selectedTheater][selectedEra];
  const activeTheaterMeta =
    THEATER_OPTIONS.find((t) => t.id === selectedTheater) ?? THEATER_OPTIONS[0];

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#0C1219] text-[#EEF1F5]">
      {/* Matching Atlantic Battleship Key Art Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <img
          src="./assets/aistudio/Corazzata_nell_Atlantico_in_tempesta_0f0abe06.png"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-right opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080E15]/96 via-[#0A111A]/88 to-[#0B121C]/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070C12] via-transparent to-[#070C12]/65" />
      </div>

      {/* Main asymmetric two-column layout */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-between gap-7 px-5 py-6 lg:flex-row lg:items-center lg:gap-10 lg:px-10 lg:py-7">
        {/* LEFT COLUMN: Emblem + Era + Theater Mode + Briefing + Primary CTA */}
        <section className="flex w-full flex-col justify-center lg:w-[45%]">
          {onBackToMainMenu && (
            <div className="mb-3">
              <button
                type="button"
                data-testid="back-to-main-menu-btn"
                onClick={onBackToMainMenu}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-[#2B3C50] bg-[#101924]/90 px-3 py-1 text-xs font-medium text-[#B8C6D6] transition-colors hover:border-[#C89B3C] hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#C89B3C]" />
                <span>Menu Principale</span>
              </button>
            </div>
          )}
          {/* Custom inline SVG Crest & Title Lockup */}
          <div className="flex items-center gap-4">
            <svg
              viewBox="0 0 64 64"
              className="h-13 w-13 shrink-0"
              aria-hidden="true"
            >
              <polygon
                points="32,3 59,18 59,46 32,61 5,46 5,18"
                fill="#141E2B"
                stroke="#C89B3C"
                strokeWidth="2.2"
              />
              <polygon
                points="32,9 53,21 53,43 32,55 11,43 11,21"
                fill="none"
                stroke="#C89B3C"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <circle cx="32" cy="32" r="14" fill="none" stroke="#C89B3C" strokeWidth="1.4" />
              <path d="M18 32 H46 M32 18 V46" stroke="#C89B3C" strokeWidth="1.2" />
              <polygon points="32,14 35,28 32,25 29,28" fill="#E5C068" />
              <circle cx="32" cy="32" r="3" fill="#C89B3C" />
            </svg>
            <div>
              <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#F6F3EC] sm:text-[42px] leading-none">
                Nuova Partita
              </h1>
              <p className="mt-1 text-xs text-[#A9B4C2]">
                Iron Atlas · 7 Teatri Ingranditi · 42 Dottrine Politiche · 3 Epoche
              </p>
            </div>
          </div>

          {/* Step 1: Era Selector */}
          <div className="mt-5">
            <span className="block text-xs font-medium tracking-wide text-[#9AA6B5]">
              1. Scegli l&apos;epoca storica
            </span>
            <div
              role="group"
              aria-label="Selezione epoca storica"
              className="mt-2 grid grid-cols-3 gap-2"
            >
              {ERA_OPTIONS.map((opt) => {
                const active = selectedEra === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectEra(opt.id)}
                    aria-pressed={active}
                    className={`cursor-pointer border px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] ${
                      active
                        ? 'border-[#C89B3C] bg-[#1C2736] text-[#F6F3EC]'
                        : 'border-[#273547] bg-[#111A24]/90 text-[#A5B1C0] hover:border-[#495F7A] hover:text-[#EEF1F5]'
                    }`}
                  >
                    <span className="block font-mono text-xs text-[#C89B3C] tabular-nums">
                      {opt.year}
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-semibold">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Regional Theater Mode Selector */}
          <div className="mt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-[#9AA6B5]">
                <Globe2 className="h-3.5 w-3.5 text-[#C89B3C]" />
                2. Modalità Teatro Geografico
              </span>
              <span className="truncate text-[11px] text-[#7E90A4]">
                {activeTheaterMeta.description}
              </span>
            </div>
            <div
              role="group"
              aria-label="Selezione modalità teatro geografico"
              className="mt-2 flex flex-wrap gap-1.5"
            >
              {THEATER_OPTIONS.map((t) => {
                const active = selectedTheater === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTheater(t.id)}
                    aria-pressed={active}
                    className={`min-h-[34px] cursor-pointer border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] ${
                      active
                        ? 'border-[#C89B3C] bg-[#C89B3C] text-[#0C1219] font-semibold'
                        : 'border-[#273547] bg-[#111A24]/90 text-[#B4C0CE] hover:border-[#495F7A] hover:text-white'
                    }`}
                  >
                    {t.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2B: Difficulty Selector */}
          <div className="mt-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium tracking-wide text-[#9AA6B5]">
                Difficoltà della Campagna
              </span>
              <span className="truncate text-[11px] text-[#7E90A4]">
                {DIFFICULTY_CONFIGS[selectedDifficulty].description}
              </span>
            </div>
            <div
              role="group"
              aria-label="Selezione difficoltà di gioco"
              className="mt-1.5 grid grid-cols-4 gap-1.5"
            >
              {DIFFICULTY_LIST.map((cfg) => {
                const active = selectedDifficulty === cfg.id;
                return (
                  <button
                    key={cfg.id}
                    type="button"
                    data-testid={`difficulty-${cfg.id}`}
                    aria-pressed={active}
                    onClick={() => onSelectDifficulty(cfg.id)}
                    className={`min-h-[34px] cursor-pointer border px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] ${
                      active
                        ? 'border-[#C89B3C] bg-[#1E2C3E] text-[#F5D57A] font-semibold'
                        : 'border-[#273547] bg-[#111A24]/90 text-[#A9B6C6] hover:border-[#495F7A] hover:text-white'
                    }`}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Nation Briefing Summary */}
          <div className="mt-4 border border-[#29384A] bg-[#101822]/95 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <NationFlag
                  slug={selectedState.slug}
                  isoCode={selectedState.isoCode}
                  era={selectedEra}
                  size="md"
                  title={selectedState.name}
                  className="mt-1"
                />
                <div className="min-w-0">
                  <p className="text-xs text-[#9AA6B5]">
                    {selectedState.isoCode} · {REGION_LABELS[selectedState.region]} ·{' '}
                    {POWER_TIER_LABELS[selectedPreview.tier]}
                  </p>
                  <h2 className="mt-0.5 truncate font-serif text-2xl font-semibold text-[#F6F3EC]">
                    {selectedState.name}
                  </h2>
                  <p className="truncate text-xs text-[#B7C2D0]">
                    {selectedPreview.dossier.stateTitle} · {selectedPreview.dossier.headOfStateOrGov}
                  </p>
                  {selectedPreview.overlordName && (
                    <p className="mt-1 text-xs font-medium text-[#7DD3FC]">
                      Stato Fantoccio (Colonia) di: {selectedPreview.overlordName}
                    </p>
                  )}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <span className="block text-[11px] text-[#9AA6B5]">Potenza</span>
                <span className="font-mono text-2xl font-semibold text-[#E5C068] tabular-nums">
                  {selectedPreview.powerScore}
                </span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-3 border-t border-[#223041] pt-3 text-xs">
              <div>
                <span className="block text-[#8E9BA9]">Dottrina guida</span>
                <span className="mt-0.5 flex items-center gap-1.5 font-medium text-[#EEF1F5]">
                  <span
                    className="inline-block h-2 w-2 shrink-0"
                    style={{ backgroundColor: selectedPreview.subSpec.color }}
                  />
                  <span className="truncate">
                    {selectedPreview.subSpec.shortName}
                  </span>
                </span>
              </div>
              <div>
                <span className="block text-[#8E9BA9]">Popolazione</span>
                <span className="mt-0.5 block font-mono font-semibold text-[#EEF1F5] tabular-nums">
                  {formatManpower(selectedPreview.population)}
                </span>
              </div>
              <div>
                <span className="block text-[#8E9BA9]">Slot Ricerca</span>
                <span className="mt-0.5 block font-mono font-semibold text-[#EEF1F5] tabular-nums">
                  {selectedPreview.slots} / 5
                </span>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-4 flex flex-col gap-2.5">
            <button
              type="button"
              data-start="true"
              onClick={onStartCampaign}
              className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 border border-[#DFB963] bg-[#C89B3C] px-6 py-2.5 text-sm font-semibold text-[#0C1219] transition-colors duration-150 hover:bg-[#D9AE52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F3EC]"
            >
              <Play className="h-4 w-4 fill-current" />
              <span className="truncate">
                Inizia Campagna con {selectedState.name}
                {selectedTheater !== 'world' ? ` (${activeTheaterMeta.shortLabel})` : ''}
              </span>
            </button>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                data-testid="start-playable-tutorial-btn"
                onClick={onStartTutorialCampaign}
                className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 border border-[#518468] bg-[#13291F] px-3.5 py-2 text-xs font-semibold text-[#C6F6D5] transition-colors hover:border-[#6EE7B7] hover:bg-[#19382A] hover:text-white"
              >
                <Compass className="h-3.5 w-3.5 text-[#6EE7B7]" />
                <span>Gioca Tutorial Guidato</span>
              </button>

              <button
                type="button"
                onClick={onOpenCustomEditor}
                className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 border border-[#5B7A9E] bg-[#162538] px-3.5 py-2 text-xs font-semibold text-[#E8F2FC] transition-colors hover:border-[#C89B3C] hover:bg-[#1D3149] hover:text-[#F5D57A]"
              >
                <Paintbrush className="h-3.5 w-3.5 text-[#E5C068]" />
                <span>Partita Custom</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onRandomNation}
                className="flex min-h-[40px] cursor-pointer items-center justify-center gap-2 border border-[#2E3F54] bg-[#141E2B] px-3 py-2 text-xs font-medium text-[#DCE3EC] transition-colors hover:border-[#C89B3C] hover:text-white"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#C89B3C]" />
                <span className="whitespace-nowrap">Nazione Casuale</span>
              </button>
              <button
                type="button"
                onClick={onRandomAll}
                className="flex min-h-[40px] cursor-pointer items-center justify-center gap-2 border border-[#2E3F54] bg-[#141E2B] px-3 py-2 text-xs font-medium text-[#DCE3EC] transition-colors hover:border-[#C89B3C] hover:text-white"
              >
                <Dices className="h-3.5 w-3.5 text-[#C89B3C]" />
                <span className="whitespace-nowrap">Epoca + Nazione Casuale</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              {hasSavedCampaign && (
                <button
                  type="button"
                  onClick={onContinueCampaign}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 border border-[#3B526D] bg-[#182534] px-3.5 py-1.5 text-xs font-medium text-[#E5EDF7] transition-colors hover:bg-[#223448]"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#C89B3C]" />
                  <span className="whitespace-nowrap">Riprendi Campagna Salvata</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenAtlas}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 text-xs font-medium text-[#A9B8CA] underline-offset-4 transition-colors hover:text-[#F6F3EC] hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span className="whitespace-nowrap">Consulta Atlante Storico (197 Stati)</span>
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Searchable Theater-Filtered Nation Selector */}
        <section
          aria-label="Selezione Nazione"
          className="flex w-full flex-col border border-[#2A394C] bg-[#0F1722]/94 p-4 sm:p-5 lg:h-[640px] lg:w-[53%]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#223041] pb-3">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#F6F3EC]">
                3. Scegli tra {playableStates.length} Potenze · {THEATER_LABELS[selectedTheater]}
              </h2>
              <p className="text-xs text-[#9AA6B5]">
                {GAME_ERA_LABELS[selectedEra]} ·{' '}
                {selectedEra === 'ww2'
                  ? 'Colonie puppet attive (Congo Belga, Angola & Mozambico Portoghese, Africa Francese/Britannica, Mandati)'
                  : selectedEra === 'ww1'
                    ? 'Imperi 1911 e colonie puppet (Congo Belga, Africa Tedesca, Portoghese, Francese, Britannica)'
                    : 'Tutti gli stati sovrani moderni del teatro selezionato'}
              </p>
            </div>
            <span className="font-mono text-xs text-[#C89B3C] tabular-nums">
              {filteredStates.length} visibili
            </span>
          </div>

          {/* Quick-pick Major / Regional Powers */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {featuredSlugs.map((slug) => {
              const st = playableStates.find((x) => x.slug === slug);
              if (!st) return null;
              const isSel = slug === selectedState.slug;
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => onSelectSlug(slug)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isSel
                      ? 'border-[#C89B3C] bg-[#C89B3C] text-[#0C1219]'
                      : 'border-[#29384B] bg-[#162130] text-[#CBD5E1] hover:border-[#4F6886]'
                  }`}
                >
                  <NationFlag
                    slug={st.slug}
                    isoCode={st.isoCode}
                    era={selectedEra}
                    size="xs"
                    title={st.name}
                  />
                  <span>{st.name}</span>
                </button>
              );
            })}
          </div>

          {/* Search & Optional World Region Filter */}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7E8D9F]" />
              <label htmlFor="nation-search-title" className="sr-only">
                Cerca nazione per nome o capitale
              </label>
              <input
                id="nation-search-title"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Cerca in ${THEATER_LABELS[selectedTheater]}...`}
                className="min-h-[40px] w-full border border-[#2B3B4E] bg-[#0B121B] py-2 pr-3 pl-9 text-xs text-[#EEF1F5] placeholder-[#6F7E91] focus:border-[#C89B3C] focus:outline-none"
              />
            </div>

            {selectedTheater === 'world' && (
              <div className="flex items-center gap-1 overflow-x-auto">
                {(['all', 'europa', 'asia', 'americhe', 'africa', 'oceania'] as const).map((reg) => {
                  const active = regionFilter === reg;
                  return (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => setRegionFilter(reg)}
                      className={`min-h-[40px] cursor-pointer border px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'border-[#C89B3C] bg-[#1E2B3C] text-[#F6F3EC]'
                          : 'border-[#243244] bg-[#111A24] text-[#95A4B5] hover:text-[#EEF1F5]'
                      }`}
                    >
                      {reg === 'all' ? 'Tutti' : REGION_LABELS[reg]}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Scrollable Nation Directory */}
          <div className="mt-3 flex-1 overflow-y-auto border border-[#1E2A39] bg-[#0B1119] divide-y divide-[#182230]">
            {filteredStates.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#8E9BA9]">
                Nessuna nazione trovata per &ldquo;{search}&rdquo;.
              </div>
            ) : (
              filteredStates.map((st) => {
                const active = st.slug === selectedState.slug;
                const baseline = computeNationBaseline(st, selectedEra);
                const spec = getPolitySpecForEra(selectedEra, st.slug);
                const powerScore = Math.min(98, baseline.powerScore + (spec?.bonusPower ?? 0));
                const ruling =
                  spec?.rulingIdeologyOverride ??
                  st.eras[selectedEra].ideologies[0]?.family ??
                  'liberalismo';
                const overlordName = getOverlordDisplayName(selectedEra, spec?.initialPuppetOf);
                return (
                  <button
                    key={st.slug}
                    type="button"
                    onClick={() => onSelectSlug(st.slug)}
                    className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left transition-colors ${
                      active
                        ? 'bg-[#1D2B3E] text-[#F6F3EC]'
                        : 'text-[#C8D2DE] hover:bg-[#131D2A]'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <NationFlag
                        slug={st.slug}
                        isoCode={st.isoCode}
                        era={selectedEra}
                        size="xs"
                        title={st.name}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium">{st.name}</span>
                          <span className="font-mono text-[11px] text-[#7D8C9E]">
                            {st.isoCode}
                          </span>
                          {overlordName && (
                            <span className="truncate text-[10px] font-medium text-[#7DD3FC]">
                              · Puppet di {overlordName}
                            </span>
                          )}
                        </div>
                        <p className="flex items-center gap-1.5 truncate text-[11px] text-[#8A99AA]">
                          <span
                            className="inline-block h-1.5 w-1.5 shrink-0"
                            style={{ backgroundColor: IDEOLOGY_COLORS[ruling] }}
                          />
                          <span className="truncate">
                            {st.eras[selectedEra].stateTitle} · {IDEOLOGY_SHORT_LABELS[ruling]}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono text-xs tabular-nums">
                      <span className="text-[#E5C068]">Pot. {powerScore}</span>
                      <span className="block text-[10px] text-[#7D8C9E]">
                        {getResearchSlotsForPower(powerScore)} slot
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Bottom safe-margin flat inline control hint */}
      <div className="relative z-10 mx-auto w-full max-w-[1380px] px-5 pb-4 text-center text-xs text-[#7E8D9F] lg:text-left lg:px-10">
        Invio / Spazio Inizia Campagna · Clicca nazioni sulla mappa per Diplomazia &amp; Ultimatum · Spazio Pausa tempo · Esc Menu
      </div>
    </div>
  );
}
