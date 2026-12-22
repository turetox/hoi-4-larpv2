import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Crown,
  Dices,
  FlaskConical,
  FolderOpen,
  Globe2,
  Map as MapIcon,
  Paintbrush,
  Search,
  Settings,
  Shield,
  Shuffle,
  SlidersHorizontal,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  EraId,
  REGION_LABELS,
  RegionId,
  StateRecord,
} from '../../data/types';
import {
  DIFFICULTY_CONFIGS,
  DIFFICULTY_LIST,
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
import { LeaderPortrait } from './LeaderPortrait';
import { LobbyWorldMap } from './LobbyWorldMap';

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
  onOpenLoadGame?: () => void;
  onOpenSettings?: () => void;
}

interface ScenarioMeta {
  id: EraId;
  dateBanner: string;
  title: string;
  subtitle: string;
  mapPreview: string;
  detailPreview?: string;
  summary: string;
  highlights: string[];
}

const SCENARIO_CATALOG: ScenarioMeta[] = [
  {
    id: 'ww1',
    dateBanner: '28 LUGLIO 1914 · VIGILIA 1911-1914',
    title: 'La Grande Guerra',
    subtitle: 'Prima Guerra Mondiale · Imperi Centrali vs Triplice Intesa',
    mapPreview: './assets/aistudio/image_843ad32e.png',
    summary:
      'L’Europa degli Imperi è sull’orlo del conflitto globale: Impero Tedesco, Austria-Ungheria e Impero Ottomano fronteggiano Regno Unito, Francia e Impero Russo, mentre l’Italia sceglie il proprio destino.',
    highlights: [
      'Confini storici imperiali e colonie del 1914 (Raj Britannico, Africa Francese/Tedesca, Impero Ottomano)',
      'Fronti di trincea, alleanze dinastiche e dissoluzione degli imperi multinazionali',
      'Ideologie classiche: Monarchia, Liberalismo, Nazionalismo e prime rivoluzioni socialiste',
    ],
  },
  {
    id: 'ww2',
    dateBanner: '1 GENNAIO 1936 · TEMPESTA IN ARRIVO',
    title: 'Tempesta in Arrivo',
    subtitle: 'Seconda Guerra Mondiale · Asse, Alleati e Comintern',
    mapPreview: './assets/aistudio/image_8a7cb118.png',
    detailPreview: './assets/aistudio/image_2f01734f.png',
    summary:
      'Nuovi regimi armati sfidano l’ordine di Versailles: Germania, Italia e Giappone si riarmano rapidamente mentre Regno Unito, Francia, Stati Uniti e Unione Sovietica si preparano allo scontro decisivo.',
    highlights: [
      'Geopolitica del 1936 con stati fantoccio coloniali, Manciukuò, Cina divisa e Jugoslavia',
      'Suddivisione dettagliata in province e regioni strategiche con bonus/malus di terreno',
      'Alberi Focus unificati (Politica + Industria + Marina) e 42 sotto-ideologie giocabili',
    ],
  },
  {
    id: 'modern',
    dateBanner: '1 GENNAIO 2025 · ORDINE GLOBALE',
    title: 'Era Moderna',
    subtitle: 'Geopolitica Contemporanea · 197 Stati Sovrani',
    mapPreview: './assets/aistudio/image_06a18c97.png',
    summary:
      'Il mondo multipolare del XXI secolo: Stati Uniti, Cina, Unione Europea, India e Russia competono su tecnologia, rotte navali, influenza regionale e stabilità interna tra 197 nazioni sovrane.',
    highlights: [
      'Confini contemporanei completi in tutti i 7 teatri geografici',
      'Tecnologie avanzate, potenza navale moderna e alleanze multipolari',
      'Scegli qualsiasi superpotenza o stato emergente e ridisegna la mappa globale',
    ],
  },
];

// 7 iconic major powers per theater & era (matching the 7-portrait HOI4 top row!)
const MAJORS_BY_THEATER_AND_ERA: Record<TheaterId, Record<EraId, string[]>> = {
  world: {
    ww1: ['francia', 'stati-uniti', 'regno-unito', 'germania', 'italia', 'austria', 'russia'],
    ww2: ['francia', 'stati-uniti', 'regno-unito', 'germania', 'italia', 'giappone', 'russia'],
    modern: ['stati-uniti', 'cina', 'russia', 'regno-unito', 'francia', 'germania', 'italia'],
  },
  europa_eurasia: {
    ww1: ['francia', 'regno-unito', 'germania', 'austria', 'italia', 'russia', 'turchia'],
    ww2: ['francia', 'regno-unito', 'germania', 'italia', 'russia', 'spagna', 'jugoslavia'],
    modern: ['italia', 'germania', 'francia', 'regno-unito', 'russia', 'turchia', 'spagna'],
  },
  nord_america: {
    ww1: ['stati-uniti', 'canada', 'messico', 'cuba', 'caraibi-britannici', 'guatemala', 'colombia'],
    ww2: ['stati-uniti', 'canada', 'messico', 'cuba', 'caraibi-britannici', 'guatemala', 'panama'],
    modern: ['stati-uniti', 'canada', 'messico', 'cuba', 'repubblica-dominicana', 'guatemala', 'panama'],
  },
  sud_america: {
    ww1: ['brasile', 'argentina', 'cile', 'colombia', 'peru', 'venezuela', 'bolivia'],
    ww2: ['brasile', 'argentina', 'cile', 'colombia', 'peru', 'venezuela', 'ecuador'],
    modern: ['brasile', 'argentina', 'cile', 'colombia', 'peru', 'venezuela', 'uruguay'],
  },
  asia: {
    ww1: ['giappone', 'cina', 'raj-britannico', 'indocina-francese', 'indie-orientali-olandesi', 'thailandia', 'iran'],
    ww2: ['giappone', 'cina', 'cina-comunista', 'raj-britannico', 'manciukuo', 'indocina-francese', 'indie-orientali-olandesi'],
    modern: ['cina', 'india', 'giappone', 'corea-del-sud', 'indonesia', 'vietnam', 'pakistan'],
  },
  medio_oriente: {
    ww1: ['turchia', 'iran', 'egitto-britannico', 'arabia-saudita', 'protettorati-del-golfo', 'grecia', 'afghanistan'],
    ww2: ['turchia', 'iran', 'iraq', 'egitto-britannico', 'arabia-saudita', 'mandato-di-siria', 'mandato-di-palestina'],
    modern: ['turchia', 'iran', 'arabia-saudita', 'egitto', 'israele', 'iraq', 'emirati-arabi-uniti'],
  },
  africa: {
    ww1: ['africa-francese', 'africa-britannica', 'egitto-britannico', 'africa-tedesca', 'congo-belga', 'sudafrica', 'etiopia'],
    ww2: ['africa-francese', 'africa-britannica', 'egitto-britannico', 'africa-italiana', 'congo-belga', 'sudafrica', 'etiopia'],
    modern: ['egitto', 'nigeria', 'sudafrica', 'algeria', 'marocco', 'etiopia', 'kenya'],
  },
  custom: {
    ww1: ['francia', 'stati-uniti', 'regno-unito', 'germania', 'italia', 'austria', 'russia'],
    ww2: ['francia', 'stati-uniti', 'regno-unito', 'germania', 'italia', 'giappone', 'russia'],
    modern: ['stati-uniti', 'cina', 'russia', 'regno-unito', 'francia', 'germania', 'italia'],
  },
};

// 12 secondary interesting countries shown in the iconic HOI4 flag ribbon directly beneath the 7 majors
const SECONDARY_BY_ERA: Record<EraId, string[]> = {
  ww1: [
    'turchia',
    'giappone',
    'spagna',
    'cina',
    'brasile',
    'argentina',
    'belgio',
    'paesi-bassi',
    'serbia',
    'grecia',
    'romania',
    'svezia',
  ],
  ww2: [
    'polonia',
    'spagna',
    'cina',
    'canada',
    'australia',
    'raj-britannico',
    'romania',
    'ungheria',
    'jugoslavia',
    'turchia',
    'brasile',
    'finlandia',
  ],
  modern: [
    'india',
    'giappone',
    'brasile',
    'turchia',
    'spagna',
    'polonia',
    'corea-del-sud',
    'canada',
    'australia',
    'egitto',
    'arabia-saudita',
    'ucraina',
  ],
};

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
  onOpenLoadGame,
  onOpenSettings,
}: GameTitleScreenProps) {
  const [isCountryModalOpen, setIsCountryModalOpen] = useState(true);
  const [showOtherDirectory, setShowOtherDirectory] = useState(false);
  const [isScenarioModalOpen, setIsScenarioModalOpen] = useState(false);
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
      overlordSlug: spec?.initialPuppetOf ?? null,
    };
  }, [selectedState, selectedEra]);

  // Resolve 7 Major Powers available in the active theater/era
  const majorStates = useMemo(() => {
    const stateMap = new Map(playableStates.map((s) => [s.slug, s]));
    const preferred = MAJORS_BY_THEATER_AND_ERA[selectedTheater][selectedEra] ?? [];
    const chosen: StateRecord[] = [];
    const used = new Set<string>();

    for (const slug of preferred) {
      const st = stateMap.get(slug);
      if (st && !used.has(st.slug)) {
        chosen.push(st);
        used.add(st.slug);
      }
      if (chosen.length === 7) break;
    }

    if (chosen.length < 7) {
      const sortedRest = [...playableStates]
        .filter((s) => !used.has(s.slug))
        .sort(
          (a, b) =>
            computeNationBaseline(b, selectedEra).powerScore -
            computeNationBaseline(a, selectedEra).powerScore
        );
      for (const st of sortedRest) {
        chosen.push(st);
        used.add(st.slug);
        if (chosen.length === 7) break;
      }
    }
    return chosen;
  }, [playableStates, selectedTheater, selectedEra]);

  // Resolve up to 12 Secondary Interesting Countries for the flag strip below the 7 majors
  const secondaryStates = useMemo(() => {
    const majorSet = new Set(majorStates.map((s) => s.slug));
    const stateMap = new Map(playableStates.map((s) => [s.slug, s]));
    const chosen: StateRecord[] = [];
    const used = new Set<string>(majorSet);

    for (const slug of SECONDARY_BY_ERA[selectedEra]) {
      const st = stateMap.get(slug);
      if (st && !used.has(st.slug)) {
        chosen.push(st);
        used.add(st.slug);
      }
      if (chosen.length === 12) break;
    }

    if (chosen.length < 12) {
      const sortedRest = [...playableStates]
        .filter((s) => !used.has(s.slug))
        .sort(
          (a, b) =>
            computeNationBaseline(b, selectedEra).powerScore -
            computeNationBaseline(a, selectedEra).powerScore
        );
      for (const st of sortedRest) {
        chosen.push(st);
        used.add(st.slug);
        if (chosen.length === 12) break;
      }
    }
    return chosen;
  }, [playableStates, majorStates, selectedEra]);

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

  const activeScenario =
    SCENARIO_CATALOG.find((s) => s.id === selectedEra) ?? SCENARIO_CATALOG[1];

  return (
    <div
      data-testid="nation-selection-lobby"
      className="relative h-screen w-screen overflow-hidden bg-[#0D1A28] text-[#EFECE4] select-none"
    >
      {/* FULL-BLEED LIVE INTERACTIVE ERA WORLD MAP */}
      <LobbyWorldMap
        era={selectedEra}
        theater={selectedTheater}
        playableStates={playableStates}
        selectedSlug={selectedState.slug}
        onSelectSlug={(slug) => {
          onSelectSlug(slug);
        }}
      />

      {/* TOP SLIM HOI4 COMMAND BAR */}
      <header className="pointer-events-auto relative z-30 flex h-12 items-center justify-between gap-2 border-b border-[#4E4535] bg-gradient-to-b from-[#23272D] to-[#13171C] px-3 shadow-lg">
        {/* Top-Left: Interesting Countries + Random + Theater Selector */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="toggle-interesting-countries-btn"
            aria-pressed={isCountryModalOpen}
            onClick={() => {
              setIsCountryModalOpen((open) => !open);
              setShowOtherDirectory(false);
            }}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 border px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
              isCountryModalOpen
                ? 'border-[#C89B3C] bg-[#2C281E] text-[#F7DC88]'
                : 'border-[#3E454E] bg-[#1A1F25] text-[#CFD5DC] hover:border-[#8D784B] hover:text-white'
            }`}
          >
            <Crown className="h-3.5 w-3.5 text-[#D8B25C]" />
            <span>Nazioni Principali</span>
          </button>

          <button
            type="button"
            data-testid="lobby-random-nation-btn"
            onClick={onRandomNation}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#3E454E] bg-[#1A1F25] px-2.5 text-xs font-medium text-[#CFD5DC] whitespace-nowrap transition-colors hover:border-[#C89B3C] hover:text-white"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#C89B3C]" />
            <span className="hidden sm:inline">Nazione Casuale</span>
          </button>

          <div className="relative flex items-center border border-[#3E454E] bg-[#14191F] px-2 h-8">
            <Globe2 className="mr-1.5 h-3.5 w-3.5 shrink-0 text-[#C89B3C]" />
            <label htmlFor="lobby-theater-select" className="sr-only">
              Seleziona Teatro Geografico
            </label>
            <select
              id="lobby-theater-select"
              data-testid="lobby-theater-select"
              value={selectedTheater}
              onChange={(e) => onSelectTheater(e.target.value as TheaterId)}
              className="cursor-pointer bg-transparent pr-1 text-xs font-medium text-[#E5E2D9] focus:outline-none"
            >
              {THEATER_OPTIONS.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#151A20] text-[#EEF1F5]">
                  Teatro: {t.shortLabel}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Top-Center: Floating Brass Scenario Plaque + Change Scenario */}
        <div className="absolute top-0 left-1/2 z-40 hidden -translate-x-1/2 flex-col items-center md:flex">
          <div className="flex flex-col items-center border-x border-b border-[#6C5C3D] bg-gradient-to-b from-[#25282C] to-[#12161B] px-5 pt-1 pb-1.5 shadow-2xl">
            <span
              data-testid="lobby-scenario-date"
              className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#E6C77A] uppercase whitespace-nowrap"
            >
              {activeScenario.dateBanner}
            </span>
            <div className="mt-0.5 flex items-center gap-2">
              <span className="font-serif text-xs font-semibold text-[#F4F0E4] whitespace-nowrap">
                {activeScenario.title}
              </span>
              <button
                type="button"
                data-testid="change-scenario-btn"
                onClick={() => setIsScenarioModalOpen(true)}
                className="cursor-pointer border border-[#6E5F42] bg-[#1E232A] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F2D58A] transition-colors hover:border-[#DFB963] hover:bg-[#2C2A21]"
              >
                Cambia Scenario
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Scenario Switch Trigger */}
        <button
          type="button"
          onClick={() => setIsScenarioModalOpen(true)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#6E5F42] bg-[#211E17] px-2.5 text-xs font-semibold text-[#F2D58A] md:hidden"
        >
          <span>{selectedEra.toUpperCase()}</span>
          <span>· Scenario</span>
        </button>

        {/* Top-Right: Selected Country Flag + Name Bar */}
        <div className="flex items-center gap-2 border border-[#4D4536] bg-[#14181E] px-2.5 py-1">
          <NationFlag
            slug={selectedState.slug}
            isoCode={selectedState.isoCode}
            era={selectedEra}
            size="sm"
            title={selectedState.name}
          />
          <span
            data-testid="lobby-top-selected-name"
            className="max-w-[170px] truncate font-serif text-sm font-semibold text-[#F6F2E7]"
          >
            {selectedState.name}
          </span>
        </div>
      </header>

      {/* TOP-RIGHT DOCKED SELECTED NATION INTEL CARD (EXACT HOI4 POSITION) */}
      <aside
        aria-label="Scheda nazione selezionata"
        data-testid="lobby-selected-intel-card"
        className="pointer-events-auto fixed top-14 right-3 z-20 hidden w-[274px] border border-[#564D3B] bg-[#12161C]/95 shadow-2xl xl:block"
      >
        <div className="flex items-center gap-2.5 border-b border-[#2E353F] bg-[#1B2027] p-2.5">
          <LeaderPortrait
            slug={selectedState.slug}
            era={selectedEra}
            leaderName={selectedPreview.dossier.headOfStateOrGov}
            ideologyColor={selectedPreview.subSpec.color}
            overlordSlug={selectedPreview.overlordSlug}
            size="compact"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-serif text-sm font-semibold text-[#F5F1E6]">
                {selectedState.name}
              </span>
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 border border-white/25"
                style={{ backgroundColor: selectedPreview.subSpec.color }}
                title={selectedPreview.subSpec.shortName}
              />
            </div>
            <p className="truncate text-[11px] text-[#A8B2BE]">
              {selectedPreview.dossier.stateTitle}
            </p>
            <div className="mt-1 flex items-center gap-2.5 font-mono text-[10px] text-[#DFBE6F] tabular-nums">
              <span>POT {selectedPreview.powerScore}</span>
              <span>·</span>
              <span>{selectedPreview.slots} SLOT</span>
              <span>·</span>
              <span>{POWER_TIER_LABELS[selectedPreview.tier].split(' ')[0]}</span>
            </div>
          </div>
        </div>

        <dl className="divide-y divide-[#222831] px-3 py-1.5 text-[11px]">
          <div className="flex items-center justify-between gap-2 py-1">
            <dt className="text-[#8F9AA7]">Leader</dt>
            <dd className="truncate font-medium text-[#ECE9E0]">
              {selectedPreview.dossier.headOfStateOrGov}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 py-1">
            <dt className="text-[#8F9AA7]">Ideologia</dt>
            <dd className="truncate font-medium text-[#ECE9E0]">
              {selectedPreview.subSpec.shortName}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 py-1">
            <dt className="text-[#8F9AA7]">Governo</dt>
            <dd className="truncate font-medium text-[#ECE9E0]">
              {IDEOLOGY_SHORT_LABELS[selectedPreview.ruling]}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 py-1">
            <dt className="text-[#8F9AA7]">Capitale</dt>
            <dd className="truncate font-medium text-[#ECE9E0]">{selectedState.capital}</dd>
          </div>
          <div className="flex items-center justify-between gap-2 py-1">
            <dt className="text-[#8F9AA7]">Popolazione</dt>
            <dd className="font-mono font-medium text-[#ECE9E0] tabular-nums">
              {formatManpower(selectedPreview.population)}
            </dd>
          </div>
          {selectedPreview.overlordName && (
            <div className="flex items-center justify-between gap-2 py-1">
              <dt className="text-[#7DD3FC]">Protettorato</dt>
              <dd className="truncate font-medium text-[#BAE6FD]">
                {selectedPreview.overlordName}
              </dd>
            </div>
          )}
        </dl>
      </aside>

      {/* CENTER-LEFT FLOATING "SELEZIONA NAZIONE" PANEL (FAITHFUL HOI4 ARCHITECTURE) */}
      {isCountryModalOpen && (
        <section
          aria-label="Seleziona Nazione"
          data-testid="select-country-modal"
          className="pointer-events-auto fixed top-16 bottom-14 left-3 z-20 flex w-[calc(100vw-24px)] max-w-[708px] flex-col justify-center lg:top-1/2 lg:bottom-auto lg:left-6 lg:-translate-y-1/2"
        >
          <div className="flex max-h-full flex-col border-2 border-[#594F3C] bg-[#14181E]/96 shadow-[0_24px_60px_rgba(0,0,0,0.8)]">
            {/* Decorative Header Plaque */}
            <div className="relative flex items-center justify-between border-b border-[#4D4433] bg-gradient-to-b from-[#2A2E34] to-[#171B21] px-4 py-2">
              <div className="flex items-center gap-2 text-[11px] text-[#B7B09E]">
                <span>{THEATER_LABELS[selectedTheater]}</span>
                <span>·</span>
                <span className="font-mono text-[#E5C068] tabular-nums">
                  {playableStates.length} nazioni
                </span>
              </div>
              <h1 className="font-serif text-sm font-bold tracking-[0.14em] text-[#F4EFE2] uppercase">
                Seleziona Nazione
              </h1>
              <button
                type="button"
                onClick={() => setIsCountryModalOpen(false)}
                title="Nascondi pannello per cliccare direttamente sulla mappa"
                className="inline-flex h-6 cursor-pointer items-center gap-1 border border-[#444B54] bg-[#1A2028] px-2 text-[10px] font-medium text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white"
              >
                <MapIcon className="h-3 w-3 text-[#C89B3C]" />
                <span>Mappa</span>
              </button>
            </div>

            {!showOtherDirectory ? (
              <div className="flex flex-col gap-2.5 overflow-y-auto p-3">
                {/* ROW 1: 7 MAJOR POWERS + 8th "ALTRE NAZIONI" CARD */}
                <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                  {majorStates.map((st) => {
                    const isSel = st.slug === selectedState.slug;
                    const stDossier = st.eras[selectedEra];
                    const stSpec = getPolitySpecForEra(selectedEra, st.slug);
                    const stRuling =
                      stSpec?.rulingIdeologyOverride ??
                      stDossier.ideologies[0]?.family ??
                      'liberalismo';
                    return (
                      <button
                        key={st.slug}
                        type="button"
                        data-testid={`major-card-${st.slug}`}
                        aria-pressed={isSel}
                        onClick={() => onSelectSlug(st.slug)}
                        className={`group flex cursor-pointer flex-col items-center border p-1 transition-all ${
                          isSel
                            ? 'border-[#E6C165] bg-[#2D2618] shadow-[inset_0_0_14px_rgba(230,193,101,0.3)]'
                            : 'border-[#383F49] bg-[#1A1F26] hover:border-[#8D784B] hover:bg-[#222831]'
                        }`}
                      >
                        <LeaderPortrait
                          slug={st.slug}
                          era={selectedEra}
                          leaderName={stDossier.headOfStateOrGov}
                          ideologyColor={IDEOLOGY_COLORS[stRuling]}
                          overlordSlug={stSpec?.initialPuppetOf ?? null}
                          size="card"
                        />
                        <div className="mt-1.5 flex items-center justify-center">
                          <NationFlag
                            slug={st.slug}
                            isoCode={st.isoCode}
                            era={selectedEra}
                            size="xs"
                            title={st.name}
                          />
                        </div>
                        <span
                          className={`mt-1 w-full truncate text-center text-[10px] font-semibold leading-tight ${
                            isSel ? 'text-[#FDE68A]' : 'text-[#D8D5CB] group-hover:text-white'
                          }`}
                        >
                          {st.name}
                        </span>
                      </button>
                    );
                  })}

                  {/* 8th Card: Altre Nazioni (Silhouette Bust -> opens full searchable list) */}
                  <button
                    type="button"
                    data-testid="other-countries-btn"
                    onClick={() => setShowOtherDirectory(true)}
                    className="group flex cursor-pointer flex-col items-center justify-between border border-[#49505B] bg-[#1A1F26] p-1 transition-colors hover:border-[#DFB963] hover:bg-[#242B34]"
                  >
                    <div className="flex h-[92px] w-full items-center justify-center border border-[#3E4652] bg-[#12161B]">
                      <Users className="h-9 w-9 text-[#8E9AA8] transition-colors group-hover:text-[#E5C068]" />
                    </div>
                    <div className="mt-1.5 flex h-4 items-center justify-center">
                      <Search className="h-3.5 w-3.5 text-[#C89B3C]" />
                    </div>
                    <span className="mt-1 w-full truncate text-center text-[10px] font-semibold text-[#D8D5CB] group-hover:text-[#FDE68A]">
                      Altre Nazioni
                    </span>
                  </button>
                </div>

                {/* ROW 2: 12 SECONDARY INTERESTING COUNTRIES FLAG STRIP */}
                <div className="flex items-center gap-1 overflow-x-auto border-y border-[#343B44] bg-[#0F1318] px-2 py-1.5">
                  {secondaryStates.map((st) => {
                    const isSel = st.slug === selectedState.slug;
                    return (
                      <button
                        key={st.slug}
                        type="button"
                        data-testid={`secondary-flag-${st.slug}`}
                        title={`${st.name} · ${st.eras[selectedEra].stateTitle}`}
                        onClick={() => onSelectSlug(st.slug)}
                        className={`shrink-0 cursor-pointer border p-0.5 transition-all ${
                          isSel
                            ? 'scale-105 border-[#E6C165] bg-[#362C17]'
                            : 'border-[#2E3540] bg-[#161B22] hover:border-[#8D784B]'
                        }`}
                      >
                        <NationFlag
                          slug={st.slug}
                          isoCode={st.isoCode}
                          era={selectedEra}
                          size="xs"
                          title={st.name}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* ROW 3: ICONIC 3-COLUMN BOTTOM SPLIT (PARCHMENT INFO · DARK TRAITS · PARCHMENT HISTORY) */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  {/* LEFT: Archival Parchment Card — Informazioni (with framed Leader Portrait like reference!) */}
                  <div className="flex flex-col justify-between border border-[#8E7B57] bg-[#DDD0B4] p-2.5 text-[#1C160E] shadow-inner sm:col-span-4">
                    <div>
                      <div className="flex items-center justify-between border-b border-[#A6926C] pb-1">
                        <h2 className="font-serif text-xs font-bold tracking-wide text-[#2A2013]">
                          Informazioni
                        </h2>
                        <NationFlag
                          slug={selectedState.slug}
                          isoCode={selectedState.isoCode}
                          era={selectedEra}
                          size="xs"
                          title={selectedState.name}
                        />
                      </div>

                      <div className="mt-1.5 flex items-start gap-2">
                        <dl className="min-w-0 flex-1 space-y-1 text-[11px] leading-snug">
                          <div>
                            <dt className="text-[9px] font-semibold uppercase tracking-wide text-[#5B4B33]">
                              Leader
                            </dt>
                            <dd className="line-clamp-2 font-semibold text-[#1B150D]">
                              {selectedPreview.dossier.headOfStateOrGov}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[9px] font-semibold uppercase tracking-wide text-[#5B4B33]">
                              Ideologia
                            </dt>
                            <dd className="truncate font-semibold text-[#1B150D]">
                              {selectedPreview.subSpec.shortName}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[9px] font-semibold uppercase tracking-wide text-[#5B4B33]">
                              Governo
                            </dt>
                            <dd className="truncate font-semibold text-[#1B150D]">
                              {IDEOLOGY_SHORT_LABELS[selectedPreview.ruling]}
                            </dd>
                          </div>
                        </dl>
                        <LeaderPortrait
                          slug={selectedState.slug}
                          era={selectedEra}
                          leaderName={selectedPreview.dossier.headOfStateOrGov}
                          ideologyColor={selectedPreview.subSpec.color}
                          overlordSlug={selectedPreview.overlordSlug}
                          size="parchment"
                        />
                      </div>

                      <div className="mt-1.5 grid grid-cols-2 gap-1.5 border-t border-[#BAA784] pt-1 text-[11px]">
                        <div>
                          <span className="block text-[9px] font-semibold uppercase text-[#5B4B33]">
                            Capitale
                          </span>
                          <span className="block truncate font-semibold text-[#1B150D]">
                            {selectedState.capital}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[9px] font-semibold uppercase text-[#5B4B33]">
                            Popolazione
                          </span>
                          <span className="block font-mono font-bold text-[#1B150D] tabular-nums">
                            {formatManpower(selectedPreview.population)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {selectedPreview.overlordName && (
                      <div className="mt-1.5 border-t border-[#A6926C] pt-1 text-[10px] font-semibold text-[#3B2B14]">
                        Colonia / Fantoccio di {selectedPreview.overlordName}
                      </div>
                    )}
                  </div>

                  {/* CENTER: Dark Military Capabilities Panel */}
                  <div className="flex flex-col justify-between border border-[#444A54] bg-[#181D24] p-2.5 sm:col-span-3">
                    <div>
                      <h2 className="truncate border-b border-[#323944] pb-1 text-center font-serif text-xs font-semibold text-[#F4EFE2]">
                        {selectedState.name}
                      </h2>

                      <div className="mt-2 grid grid-cols-2 gap-1.5">
                        <div className="flex flex-col items-center border border-[#323A45] bg-[#11151B] p-1.5 text-center">
                          <Swords className="h-4 w-4 text-[#E5C068]" />
                          <span className="mt-0.5 font-mono text-xs font-bold text-[#F6F2E7] tabular-nums">
                            {selectedPreview.powerScore}
                          </span>
                          <span className="text-[9px] text-[#96A2B0]">Potenza</span>
                        </div>
                        <div className="flex flex-col items-center border border-[#323A45] bg-[#11151B] p-1.5 text-center">
                          <FlaskConical className="h-4 w-4 text-[#7DD3FC]" />
                          <span className="mt-0.5 font-mono text-xs font-bold text-[#F6F2E7] tabular-nums">
                            {selectedPreview.slots}/5
                          </span>
                          <span className="text-[9px] text-[#96A2B0]">Ricerca</span>
                        </div>
                        <div className="col-span-2 flex items-center justify-center gap-1.5 border border-[#323A45] bg-[#11151B] px-2 py-1 text-center">
                          <Shield
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: selectedPreview.subSpec.color }}
                          />
                          <span className="truncate text-[10px] font-medium text-[#D8E0EA]">
                            {POWER_TIER_LABELS[selectedPreview.tier]}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIsCountryModalOpen(false)}
                        className="h-7 cursor-pointer border border-[#444E5B] bg-[#1F2630] text-[10px] font-semibold text-[#DCE3EC] hover:border-[#C89B3C] hover:text-white"
                      >
                        Mappa
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowOtherDirectory(true)}
                        className="h-7 cursor-pointer border border-[#6E5D3D] bg-[#29241A] text-[10px] font-semibold text-[#F4D688] hover:border-[#DFB963]"
                      >
                        Tutte ({playableStates.length})
                      </button>
                    </div>
                  </div>

                  {/* RIGHT: Archival Parchment Card — Cenni Storici */}
                  <div className="flex flex-col border border-[#8E7B57] bg-[#DDD0B4] p-2.5 text-[#1C160E] shadow-inner sm:col-span-5">
                    <div className="flex items-center justify-between border-b border-[#A6926C] pb-1">
                      <h2 className="font-serif text-xs font-bold tracking-wide text-[#2A2013]">
                        Cenni Storici
                      </h2>
                      <span className="font-mono text-[10px] font-semibold text-[#5B4B33]">
                        {selectedState.isoCode} · {REGION_LABELS[selectedState.region]}
                      </span>
                    </div>
                    <p className="mt-1.5 font-serif text-[11px] font-semibold text-[#2E2212]">
                      {selectedPreview.dossier.stateTitle}
                    </p>
                    <p className="mt-1 line-clamp-5 text-[11px] leading-relaxed text-[#2C2418]">
                      {selectedPreview.dossier.executiveSummary ||
                        selectedState.overview ||
                        `${selectedState.name} affronta le sfide strategiche dell'epoca (${activeScenario.title}) dalla capitale ${selectedState.capital}.`}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              /* VIEW MODE B: FULL SEARCHABLE DIRECTORY OF ALL PLAYABLE NATIONS */
              <div className="flex h-[410px] flex-col p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                  <button
                    type="button"
                    onClick={() => setShowOtherDirectory(false)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#4A5360] bg-[#1C222B] px-2.5 text-xs font-medium text-[#E5E9EF] hover:border-[#C89B3C]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 text-[#C89B3C]" />
                    <span>Torna alle Nazioni Principali</span>
                  </button>
                  <span className="font-mono text-xs text-[#E5C068] tabular-nums">
                    {filteredStates.length} / {playableStates.length} visibili
                  </span>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#8592A2]" />
                    <label htmlFor="nation-search-title" className="sr-only">
                      Cerca nazione per nome o capitale
                    </label>
                    <input
                      id="nation-search-title"
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={`Cerca nazione in ${THEATER_LABELS[selectedTheater]}...`}
                      className="h-9 w-full border border-[#3C4654] bg-[#0D1117] pr-3 pl-8 text-xs text-[#EEF1F5] placeholder-[#728092] focus:border-[#C89B3C] focus:outline-none"
                    />
                  </div>

                  {selectedTheater === 'world' && (
                    <div className="flex items-center gap-1 overflow-x-auto">
                      {(['all', 'europa', 'asia', 'americhe', 'africa', 'oceania'] as const).map(
                        (reg) => (
                          <button
                            key={reg}
                            type="button"
                            onClick={() => setRegionFilter(reg)}
                            className={`h-9 cursor-pointer border px-2 text-[11px] font-medium whitespace-nowrap ${
                              regionFilter === reg
                                ? 'border-[#C89B3C] bg-[#292316] text-[#F7DC88]'
                                : 'border-[#303844] bg-[#151A22] text-[#A2AFBE] hover:text-white'
                            }`}
                          >
                            {reg === 'all' ? 'Tutti' : REGION_LABELS[reg]}
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-2 flex-1 divide-y divide-[#1E2530] overflow-y-auto border border-[#2B333E] bg-[#0D1117]">
                  {filteredStates.length === 0 ? (
                    <div className="p-6 text-center text-xs text-[#8D99A8]">
                      Nessuna nazione trovata per &ldquo;{search}&rdquo;.
                    </div>
                  ) : (
                    filteredStates.map((st) => {
                      const active = st.slug === selectedState.slug;
                      const baseline = computeNationBaseline(st, selectedEra);
                      const spec = getPolitySpecForEra(selectedEra, st.slug);
                      const powerScore = Math.min(98, baseline.powerScore + (spec?.bonusPower ?? 0));
                      const overlordName = getOverlordDisplayName(selectedEra, spec?.initialPuppetOf);
                      return (
                        <button
                          key={st.slug}
                          type="button"
                          onClick={() => {
                            onSelectSlug(st.slug);
                            setShowOtherDirectory(false);
                          }}
                          className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between gap-3 px-3 py-1.5 text-left transition-colors ${
                            active
                              ? 'bg-[#292317] text-[#FDE68A]'
                              : 'text-[#D2D8E0] hover:bg-[#171D26]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <NationFlag
                              slug={st.slug}
                              isoCode={st.isoCode}
                              era={selectedEra}
                              size="xs"
                              title={st.name}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate text-xs font-semibold">{st.name}</span>
                                <span className="font-mono text-[10px] text-[#7D8A99]">
                                  {st.isoCode}
                                </span>
                                {overlordName && (
                                  <span className="truncate text-[10px] text-[#7DD3FC]">
                                    · {overlordName}
                                  </span>
                                )}
                              </div>
                              <span className="block truncate text-[10px] text-[#8E9AA8]">
                                {st.eras[selectedEra].stateTitle} · {st.capital}
                              </span>
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-xs text-[#E5C068] tabular-nums">
                            Pot. {powerScore}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* BOTTOM-RIGHT HOI4 DIFFICULTY, CUSTOM RULES & TUTORIAL BOX */}
      <aside
        aria-label="Difficoltà e Regole di Partita"
        className="pointer-events-auto fixed right-3 bottom-14 z-20 w-[328px] max-w-[calc(100vw-24px)] border border-[#564D3B] bg-[#14181E]/95 p-2.5 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2 pb-1.5">
          <span className="font-serif text-[11px] font-bold tracking-[0.14em] text-[#DDD6C4] uppercase">
            Difficoltà
          </span>
          <button
            type="button"
            data-testid="lobby-custom-game-btn"
            onClick={onOpenCustomEditor}
            className="inline-flex h-6 cursor-pointer items-center gap-1 border border-[#51647A] bg-[#192330] px-2 text-[10px] font-semibold text-[#CFE3F8] transition-colors hover:border-[#C89B3C] hover:text-[#F7DC88]"
          >
            <Paintbrush className="h-3 w-3 text-[#E5C068]" />
            <span>Partita Custom</span>
          </button>
        </div>

        <div
          role="group"
          aria-label="Selezione difficoltà di gioco"
          className="grid grid-cols-4 gap-1"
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
                title={cfg.description}
                className={`h-7 cursor-pointer border text-[11px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'border-[#E5C068] bg-[#2D2618] font-semibold text-[#FDE68A]'
                    : 'border-[#343C47] bg-[#1A2028] text-[#B3BDC8] hover:border-[#6C614B] hover:text-white'
                }`}
              >
                {cfg.label}
              </button>
            );
          })}
        </div>

        <p className="mt-1 truncate text-[10px] text-[#95A1B0]">
          {DIFFICULTY_CONFIGS[selectedDifficulty].description}
        </p>

        {/* Guided Tutorial & Random All Rows (HOI4 Ironman/Historical slots style) */}
        <div className="mt-2 grid grid-cols-2 gap-1.5 border-t border-[#2B323D] pt-2">
          <button
            type="button"
            data-testid="start-playable-tutorial-btn"
            onClick={onStartTutorialCampaign}
            className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 border border-[#4D8667] bg-[#142B1F] px-2 text-[11px] font-semibold text-[#C6F6D5] transition-colors hover:border-[#6EE7B7] hover:bg-[#1B3A2A] hover:text-white"
          >
            <Compass className="h-3.5 w-3.5 shrink-0 text-[#6EE7B7]" />
            <span className="truncate">Tutorial Guidato</span>
          </button>

          <button
            type="button"
            onClick={onRandomAll}
            className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 border border-[#3E4754] bg-[#1A2028] px-2 text-[11px] font-medium text-[#D5DCE4] transition-colors hover:border-[#C89B3C] hover:text-white"
          >
            <Dices className="h-3.5 w-3.5 shrink-0 text-[#C89B3C]" />
            <span className="truncate">Epoca Casuale</span>
          </button>
        </div>
      </aside>

      {/* BOTTOM FULL-WIDTH HOI4 ACTION BAR */}
      <footer className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex h-12 items-center justify-between gap-2 border-t border-[#4E4535] bg-gradient-to-b from-[#20242A] to-[#11151A] px-3 shadow-2xl">
        {/* Left Navigation Utilities */}
        <div className="flex items-center gap-1.5">
          {onBackToMainMenu && (
            <button
              type="button"
              data-testid="back-to-main-menu-btn"
              onClick={onBackToMainMenu}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#444B55] bg-[#1A1F26] px-3 text-xs font-medium text-[#D8DFE7] transition-colors hover:border-[#C89B3C] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#C89B3C]" />
              <span>Menu</span>
            </button>
          )}

          {(hasSavedCampaign || onOpenLoadGame) && (
            <button
              type="button"
              onClick={onOpenLoadGame ?? onContinueCampaign}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#444B55] bg-[#1A1F26] px-3 text-xs font-medium text-[#D8DFE7] transition-colors hover:border-[#C89B3C] hover:text-white"
            >
              <FolderOpen className="h-3.5 w-3.5 text-[#C89B3C]" />
              <span>Carica</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAtlas}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#444B55] bg-[#1A1F26] px-3 text-xs font-medium text-[#D8DFE7] transition-colors hover:border-[#C89B3C] hover:text-white"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#C89B3C]" />
            <span className="hidden sm:inline">Atlante</span>
          </button>

          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 border border-[#444B55] bg-[#1A1F26] px-3 text-xs font-medium text-[#D8DFE7] transition-colors hover:border-[#C89B3C] hover:text-white"
            >
              <Settings className="h-3.5 w-3.5 text-[#C89B3C]" />
              <span className="hidden sm:inline">Opzioni</span>
            </button>
          )}
        </div>

        {/* Center Subtle Map Hint */}
        <p className="hidden text-[11px] text-[#8E99A7] lg:block">
          Clicca qualsiasi stato sulla mappa · Trascina per spostare · Rotella per Zoom · Invio per Iniziare
        </p>

        {/* Right Iconic HOI4 Dark-Green Steel "INIZIA" CTA */}
        <button
          type="button"
          data-start="true"
          onClick={onStartCampaign}
          className="inline-flex h-9 min-w-[168px] cursor-pointer items-center justify-center gap-2 border-2 border-[#6FA87C] bg-gradient-to-b from-[#346941] to-[#1D4228] px-6 font-serif text-sm font-bold tracking-[0.14em] text-[#F5F9F4] uppercase shadow-[0_0_20px_rgba(62,138,82,0.35)] transition-all hover:border-[#94D3A2] hover:from-[#3F7E4E] hover:to-[#245333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6F3EC]"
        >
          <span>Inizia</span>
        </button>
      </footer>

      {/* SCENARIO / ERA PICKER MODAL WITH HISTORICAL REFERENCE MAPS (1WW · 2WW · ERA MODERNA) */}
      {isScenarioModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="scenario-picker-title"
          data-testid="scenario-picker-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060A10]/85 p-4"
        >
          <div className="flex max-h-[90vh] w-full max-w-[1060px] flex-col border-2 border-[#6C5C3D] bg-[#12171E] text-[#F2EFE7] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#3A352A] bg-gradient-to-b from-[#23272E] to-[#161A20] px-5 py-3">
              <div className="flex items-center gap-2.5">
                <SlidersHorizontal className="h-4 w-4 text-[#E5C068]" />
                <div>
                  <h2
                    id="scenario-picker-title"
                    className="font-serif text-lg font-bold tracking-wide text-[#F6F2E7]"
                  >
                    Seleziona Scenario Storico
                  </h2>
                  <p className="text-xs text-[#9BA6B4]">
                    Ogni epoca carica i confini politici, le colonie, le ideologie e gli equilibri storici dedicati
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsScenarioModalOpen(false)}
                aria-label="Chiudi selezione scenario"
                className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#3E4652] bg-[#181D24] text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 overflow-y-auto p-5 md:grid-cols-3">
              {SCENARIO_CATALOG.map((sc) => {
                const isSelected = selectedEra === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    data-testid={`scenario-option-${sc.id}`}
                    onClick={() => {
                      onSelectEra(sc.id);
                      setIsScenarioModalOpen(false);
                    }}
                    className={`group flex cursor-pointer flex-col border text-left transition-all ${
                      isSelected
                        ? 'border-[#E5C068] bg-[#1F1C14] shadow-[0_0_24px_rgba(229,192,104,0.2)]'
                        : 'border-[#333C48] bg-[#161C24] hover:border-[#9E844A] hover:bg-[#1B222C]'
                    }`}
                  >
                    {/* Historical Reference Map Preview */}
                    <div className="relative h-44 w-full overflow-hidden border-b border-[#2D3540] bg-[#0B121B]">
                      <img
                        src={sc.mapPreview}
                        alt={`Mappa storica ${sc.title}`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A0E14] via-[#0A0E14]/70 to-transparent px-3 pt-6 pb-2">
                        <span className="font-mono text-[10px] font-semibold tracking-wider text-[#F2D58A]">
                          {sc.dateBanner}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-3.5">
                      <div>
                        <h3 className="font-serif text-base font-bold text-[#F7F3E8]">
                          {sc.title}
                        </h3>
                        <p className="text-[11px] font-medium text-[#C89B3C]">{sc.subtitle}</p>
                        <p className="mt-2 text-xs leading-relaxed text-[#C2CCD8]">{sc.summary}</p>
                        <ul className="mt-2.5 space-y-1 border-t border-[#29323E] pt-2 text-[11px] text-[#9FB0C2]">
                          {sc.highlights.map((h, i) => (
                            <li key={i} className="leading-snug">
                              · {h}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-3 pt-2">
                        <span
                          className={`flex h-8 w-full items-center justify-center border text-xs font-semibold uppercase tracking-wider ${
                            isSelected
                              ? 'border-[#DFB963] bg-[#C89B3C] text-[#0E1319]'
                              : 'border-[#45505F] bg-[#1E2631] text-[#E3E8EE] group-hover:border-[#C89B3C] group-hover:text-[#F5D57A]'
                          }`}
                        >
                          {isSelected ? 'Scenario Attivo' : `Carica ${sc.title}`}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
