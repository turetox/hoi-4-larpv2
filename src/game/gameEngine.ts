import { EraId, IDEOLOGY_FAMILY_LABELS, IdeologyFamily, StateRecord } from '../data/types';
import {
  CONSCRIPTION_LAW_BY_ID,
  CONSCRIPTION_LAWS,
  generateNationFocusTree,
  getTechTreeForEra,
  isAuthoritarianIdeology,
  isDemocraticIdeology,
} from './focusAndTech';
import {
  ActiveWar,
  CampaignEvent,
  CampaignState,
  ConscriptionLawId,
  ContinentKey,
  CustomScenarioConfig,
  DIFFICULTY_CONFIGS,
  FocusNode,
  GAME_ERA_START_YEAR,
  GameDifficulty,
  IDEOLOGY_SHORT_LABELS,
  JustificationBreakdownItem,
  NationRuntimeState,
  NavalInvasionOrder,
  OverlordPuppetActionType,
  PoliticalActionType,
  POSITIONING_LABELS,
  PP_COSTS,
  ProvinceTile,
  PuppetSubjectActionType,
  StoryLogEntry,
  TechNode,
  TerritorialClaim,
  TerritorialPositioning,
  THEATER_LABELS,
  TheaterId,
  Ultimatum,
  UltimatumDemandType,
  WarJustificationEstimate,
  WarStance,
} from './gameTypes';
import {
  generateFocusTerritorialClaims,
  getActiveClaimsAgainst,
  getActiveClaimsHeldBy,
  getActiveClaimsOnProvince,
  pickBestBorderTileToFabricateClaim,
  seedHistoricalClaims,
} from './territorialClaims';
import {
  canOverlordAnnexPuppet,
  canPuppetRequestPeacefulIndependence,
  clampAutonomyScore,
  computeDailyAutonomyDrift,
  getAutonomyTierSpec,
  getEffectiveAutonomyScore,
  getOwnedPuppets,
} from './puppetSystem';
import {
  buildCustomNationStateRecord,
  CONTINENT_OPTIONS,
  createDefaultFlagForNation,
  formatContinentsSummary,
} from './customScenario';
import {
  defaultSubIdeologyForFamily,
  getSubIdeologySpec,
  inferInitialSubIdeology,
  type SubIdeologyId,
} from './ideologySystem';
import {
  checkNextIdeologyStoryEvent,
  findStoryChoice,
} from './ideologyStory';
import {
  buildEraMemberToSovereignMap,
  buildPlayableStatesForContinents,
  buildPlayableStatesForEraAndTheater,
  getNationMapColor,
  getOverlordDisplayName,
  getPolitySpecForEra,
} from './historicalBorders';
import {
  computeNationBaseline,
  getNationMapCoords,
  getPowerTier,
  getResearchSlotsForPower,
  getTerritorialPositioning,
} from './worldGeoData';
import {
  computeCustomGeoBounds,
  getEraWorldMapData,
  rebalanceNationProvinceValues,
} from './worldMapGeometry';
import {
  areNationsAtWar,
  callAllyIntoWar as callAllyIntoWarCore,
  claimAllAffordableProvinces,
  computeNationCapitulationStatus,
  deployRecruitedDivisionToMap,
  estimatePathMarchDays,
  finalizePeaceConference as finalizePeaceConferenceCore,
  findNearestPlayerArmyForProvince,
  findProvincePath,
  getNationCoastalProvinces,
  getProvinceTokenCostForClaimant,
  getWarParticipants,
  orderAllPlayerArmiesAdvance,
  orderArmyMove,
  orderMultipleArmiesMove,
  runCpuPeaceConferenceTurn,
  simulateDailyWarfareAndTroops,
  spawnInitialArmies,
  stopArmiesMovement,
  togglePeaceProvinceDemand,
  togglePeacePuppetDemand,
  togglePeaceReparationsDemand,
} from './warAndPeaceEngine';
import {
  configureTutorialCampaign,
  evaluateTutorialProgress,
  findTutorialTargetSlug,
} from './tutorialEngine';

import {
  evaluateFormableEmpiresForPlayer,
  getHistoricalEmpireById,
  HISTORICAL_EMPIRES,
} from './historicalEmpires';

import { getIdeologyStoryOverview } from './ideologyStory';

export {
  claimAllAffordableProvinces,
  computeNationCapitulationStatus,
  estimatePathMarchDays,
  evaluateFormableEmpiresForPlayer,
  evaluateTutorialProgress,
  findNearestPlayerArmyForProvince,
  findProvincePath,
  findTutorialTargetSlug,
  getHistoricalEmpireById,
  getIdeologyStoryOverview,
  getNationCoastalProvinces,
  getProvinceTokenCostForClaimant,
  HISTORICAL_EMPIRES,
  orderAllPlayerArmiesAdvance,
  orderArmyMove,
  orderMultipleArmiesMove,
  runCpuPeaceConferenceTurn,
  stopArmiesMovement,
  togglePeaceProvinceDemand,
  togglePeacePuppetDemand,
  togglePeaceReparationsDemand,
  getActiveClaimsAgainst,
  getActiveClaimsHeldBy,
  getActiveClaimsOnProvince,
  getOwnedPuppets,
};

const MONTHS_IT = [
  'Gen',
  'Feb',
  'Mar',
  'Apr',
  'Mag',
  'Giu',
  'Lug',
  'Ago',
  'Set',
  'Ott',
  'Nov',
  'Dic',
];

export const DIVISION_MANPOWER_COST = 10_000;

export function formatCampaignDate(
  startYear: number,
  startMonth: number,
  startDay: number,
  dayIndex: number
): string {
  const dt = new Date(Date.UTC(startYear, startMonth - 1, startDay + dayIndex));
  const d = dt.getUTCDate();
  const m = MONTHS_IT[dt.getUTCMonth()];
  const y = dt.getUTCFullYear();
  return `${d} ${m} ${y}`;
}

export function formatManpower(count: number): string {
  const n = Math.max(0, Math.round(count));
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(n);
}

export function pickRandomSetup(
  allStates: StateRecord[],
  mode: 'nation' | 'both',
  currentEra: EraId = 'ww2',
  rng: () => number = Math.random,
  theater: TheaterId = 'world'
): { era: EraId; playerSlug: string } {
  const eras: EraId[] = ['ww1', 'ww2', 'modern'];
  const era = mode === 'both' ? eras[Math.floor(rng() * eras.length) % eras.length] : currentEra;
  const playable = buildPlayableStatesForEraAndTheater(allStates, era, theater);
  const chosen = playable[Math.floor(rng() * playable.length) % playable.length];
  return { era, playerSlug: chosen.slug };
}

function normalizeSupport(
  raw: Partial<Record<IdeologyFamily, number>>
): Partial<Record<IdeologyFamily, number>> {
  const entries = Object.entries(raw).filter(([, v]) => (v ?? 0) > 0.01) as [
    IdeologyFamily,
    number,
  ][];
  const sum = entries.reduce((acc, [, v]) => acc + v, 0);
  if (sum <= 0) {
    return { liberalismo: 100 };
  }
  const normalized: Partial<Record<IdeologyFamily, number>> = {};
  let running = 0;
  entries.forEach(([k, v], i) => {
    if (i === entries.length - 1) {
      normalized[k] = Math.max(0, Number((100 - running).toFixed(1)));
    } else {
      const share = Number(((v / sum) * 100).toFixed(1));
      normalized[k] = share;
      running += share;
    }
  });
  return normalized;
}

export function shiftIdeologySupport(
  current: Partial<Record<IdeologyFamily, number>>,
  target: IdeologyFamily,
  delta: number
): Partial<Record<IdeologyFamily, number>> {
  const next: Partial<Record<IdeologyFamily, number>> = { ...current };
  const prevTarget = next[target] ?? 0;
  const clampedTarget = Math.max(2, Math.min(96, prevTarget + delta));
  const actualDelta = clampedTarget - prevTarget;
  next[target] = clampedTarget;

  const others = (Object.keys(next) as IdeologyFamily[]).filter((k) => k !== target);
  const otherTotal = others.reduce((acc, k) => acc + (next[k] ?? 0), 0);

  if (otherTotal > 0) {
    for (const k of others) {
      const share = (next[k] ?? 0) / otherTotal;
      next[k] = Math.max(1, (next[k] ?? 0) - actualDelta * share);
    }
  } else {
    next.liberalismo = Math.max(1, 100 - clampedTarget);
  }
  return normalizeSupport(next);
}

function buildInitialNation(
  state: StateRecord,
  era: EraId,
  isPlayer: boolean,
  overrideCoords?: [number, number]
): NationRuntimeState {
  const dossier = state.eras[era];
  const base = computeNationBaseline(state, era);
  const spec = getPolitySpecForEra(era, state.slug);
  const powerScore = Math.min(98, base.powerScore + (spec?.bonusPower ?? 0));
  const population = base.population;
  const powerTier = getPowerTier(powerScore);
  const coords = overrideCoords ?? getNationMapCoords(state);
  const mapColor = getNationMapColor(state.slug, era);

  const uniqueFamilies: IdeologyFamily[] = [];
  if (spec?.rulingIdeologyOverride) {
    uniqueFamilies.push(spec.rulingIdeologyOverride);
  }
  for (const entry of dossier.ideologies) {
    if (!uniqueFamilies.includes(entry.family)) {
      uniqueFamilies.push(entry.family);
    }
  }
  const rulingIdeology: IdeologyFamily =
    spec?.rulingIdeologyOverride ?? uniqueFamilies[0] ?? 'liberalismo';

  // Distribute initial ideological support realistically
  const supportRaw: Partial<Record<IdeologyFamily, number>> = {};
  if (uniqueFamilies.length === 1) {
    supportRaw[rulingIdeology] = 68;
    const alt: IdeologyFamily = isAuthoritarianIdeology(rulingIdeology)
      ? 'liberalismo'
      : 'nazionalismo';
    supportRaw[alt] = 20;
    supportRaw.socialdemocrazia = 12;
  } else {
    supportRaw[rulingIdeology] = 52;
    const rest = uniqueFamilies.slice(1);
    const each = 48 / rest.length;
    rest.forEach((f, idx) => {
      supportRaw[f] = idx === 0 ? each * 1.15 : each * 0.9;
    });
  }
  const ideologySupport = normalizeSupport(supportRaw);

  const isAuth = isAuthoritarianIdeology(rulingIdeology);
  const initialLaw: ConscriptionLawId =
    era === 'ww2' && isAuth
      ? 'extensive_conscription'
      : era === 'ww1' && powerScore >= 65
        ? 'limited_conscription'
        : powerScore >= 45
          ? 'limited_conscription'
          : 'volunteer_only';

  const lawObj = CONSCRIPTION_LAW_BY_ID[initialLaw];
  const civFactories = Math.max(2, Math.round((powerScore / 100) * 34));
  const milFactories = Math.max(1, Math.round((powerScore / 100) * 26 * (isAuth ? 1.15 : 0.92)));
  const infrastructure = Math.max(2, Math.min(9, Math.round(powerScore / 11)));
  const maxAffordableDivisions = Math.max(
    3,
    Math.floor((population * lawObj.rate * 0.55) / DIVISION_MANPOWER_COST)
  );
  const desiredDivisions = Math.max(
    powerScore < 35 ? 3 : 4,
    Math.round((powerScore / 100) * 58)
  );
  const divisions = Math.min(desiredDivisions, Math.max(3, maxAffordableDivisions));

  const subIdeology = inferInitialSubIdeology(state, era, rulingIdeology);

  const HISTORIC_NAVAL_BONUS: Record<string, number> = {
    'regno-unito': 14,
    'stati-uniti': 12,
    giappone: 11,
    italia: 8,
    francia: 9,
    germania: 7,
    russia: 6,
    spagna: 5,
    turchia: 4,
    'paesi-bassi': 5,
    cina: 5,
    brasile: 5,
    argentina: 4,
    grecia: 4,
    portogallo: 4,
    australia: 4,
    canada: 4,
  };
  const baseNavalShips = Math.max(
    2,
    Math.round((powerScore / 100) * 14) + (HISTORIC_NAVAL_BONUS[state.slug] ?? 0)
  );
  const baseDockyards = Math.max(1, Math.min(8, Math.round(baseNavalShips / 4)));

  return {
    slug: state.slug,
    name: state.name,
    officialName: state.officialName,
    isoCode: state.isoCode,
    region: state.region,
    subRegion: state.subRegion,
    capital: state.capital,
    stateTitle: dossier.stateTitle,
    leaderName: dossier.headOfStateOrGov,
    regimeType: dossier.regimeType,
    allianceOrBloc: dossier.allianceOrBloc,
    mapColor,
    powerScore,
    powerTier,
    population,
    coords,
    rulingIdeology,
    subIdeology,
    ideologySupport,
    stability: Math.round(Math.max(42, Math.min(82, 58 + (isAuth ? -4 : 8)))),
    warSupport: Math.round(
      Math.max(20, Math.min(80, (era === 'modern' ? 28 : 44) + (isAuth ? 18 : 0)))
    ),
    politicalPower: isPlayer ? 100 : 80,
    conscriptionLaw: initialLaw,
    mobilizedRate: lawObj.rate,
    manpowerRateBonus: 0,
    divisions,
    casualties: 0,
    militaryAttackBonus: 0,
    militaryDefenseBonus: 0,
    casualtyReductionBonus: 0,
    navalPower: baseNavalShips,
    navalDockyards: baseDockyards,
    navalAttackBonus: 0,
    civilianFactories: civFactories,
    militaryFactories: milFactories,
    infrastructure,
    industrialOutputBonus: 0,
    researchSlots: getResearchSlotsForPower(powerScore),
    researchSpeedBonus: 0,
    justificationSpeedBonus: 0,
    completedTechIds: [],
    activeResearch: [],
    completedFocusIds: [],
    activeFocus: null,
    annexedBy: null,
    puppetOf: spec?.initialPuppetOf ?? null,
    puppetOverlordName: getOverlordDisplayName(era, spec?.initialPuppetOf),
    autonomyScore: spec?.initialPuppetOf ? 45 : 100,
    tributeLevel: 'normale',
    refusingTribute: false,
    relationsWithPlayer: isPlayer ? 100 : 0,
    justificationsSent: [],
    casusBelliTargets: {},
  };
}

export function recalcNationPower(nation: NationRuntimeState): NationRuntimeState {
  const factoryScore = Math.min(42, (nation.civilianFactories + nation.militaryFactories * 1.25) * 0.62);
  const milScore = Math.min(34, nation.divisions * 0.55 + nation.militaryAttackBonus * 25);
  const techScore = Math.min(16, nation.completedTechIds.length * 1.8);
  const popScore = Math.min(12, Math.log10(Math.max(100_000, nation.population) / 100_000) * 3.1);
  const computed = Math.round(Math.max(10, Math.min(100, factoryScore + milScore + techScore + popScore)));
  // Keep continuity with baseline so power never collapses artificially on turn 1
  const blended = Math.max(10, Math.min(100, Math.round(nation.powerScore * 0.65 + computed * 0.35)));
  const baseSlots = getResearchSlotsForPower(blended);
  const hasBonusSlot = nation.completedFocusIds.includes('ind_sci_2') ? 1 : 0;
  return {
    ...nation,
    powerScore: blended,
    powerTier: getPowerTier(blended),
    researchSlots: Math.min(6, Math.max(nation.researchSlots, baseSlots + hasBonusSlot)),
  };
}

export function computeRecruitableManpower(nation: NationRuntimeState): {
  targetRate: number;
  mobilizedRate: number;
  totalRecruitable: number;
  mobilizedPool: number;
  deployedManpower: number;
  availableManpower: number;
} {
  const law = CONSCRIPTION_LAW_BY_ID[nation.conscriptionLaw];
  const subSpec = getSubIdeologySpec(nation.subIdeology);
  const targetRate = Math.max(0.005, Math.min(0.34, law.rate + nation.manpowerRateBonus + subSpec.recruitableBonus));
  const mobilizedRate = Math.min(0.34, nation.mobilizedRate);
  const totalRecruitable = Math.floor(nation.population * targetRate);
  const mobilizedPool = Math.floor(nation.population * mobilizedRate);
  const deployedManpower = nation.divisions * DIVISION_MANPOWER_COST;
  const availableManpower = Math.max(0, mobilizedPool - deployedManpower - nation.casualties);

  return {
    targetRate,
    mobilizedRate,
    totalRecruitable,
    mobilizedPool,
    deployedManpower,
    availableManpower,
  };
}

export function createTutorialCampaign(allStates: StateRecord[]): CampaignState {
  const base = createNewCampaign(allStates, 'ww2', 'italia', 'europa_eurasia', 'recluta');
  return configureTutorialCampaign(base, allStates);
}

export function createNewCampaign(
  allStates: StateRecord[],
  era: EraId,
  playerSlug: string,
  theater: TheaterId = 'world',
  difficulty: GameDifficulty = 'normale'
): CampaignState {
  const eraMergedSlugs = buildEraMemberToSovereignMap(era);
  const playableStates = buildPlayableStatesForEraAndTheater(allStates, era, theater);
  const resolvedSlug = eraMergedSlugs[playerSlug] ?? playerSlug;
  const playerRecord =
    playableStates.find((s) => s.slug === resolvedSlug) ?? playableStates[0];

  // 1WW starts 3 years earlier -> 1911; 2WW starts 3 years earlier -> 1936; Modern -> 2025
  const startYear = GAME_ERA_START_YEAR[era];
  const startMonth = 1;
  const startDay = 1;

  // Build real Natural Earth map & Voronoi-clipped land provinces for this era + theater
  const mapData = getEraWorldMapData(era, playableStates, theater);
  const provinces: Record<string, ProvinceTile> = {};
  for (const [id, p] of Object.entries(mapData.provinces)) {
    provinces[id] = { ...p, neighbors: [...p.neighbors] };
  }

  const nations: Record<string, NationRuntimeState> = {};
  for (const state of playableStates) {
    const nation = buildInitialNation(
      state,
      era,
      state.slug === playerRecord.slug,
      mapData.nationCenters[state.slug]
    );
    const coastalCount = getNationCoastalProvinces(provinces, state.slug).length;
    if (coastalCount === 0) {
      nation.navalPower = 0;
      nation.navalDockyards = 0;
    }
    nations[state.slug] = nation;
  }

  // Initialize ideological relations with player
  const playerNation = nations[playerRecord.slug];
  for (const nation of Object.values(nations)) {
    if (nation.slug === playerNation.slug) continue;
    let rel = 0;
    if (nation.rulingIdeology === playerNation.rulingIdeology) rel += 25;
    else if (
      isDemocraticIdeology(nation.rulingIdeology) &&
      isDemocraticIdeology(playerNation.rulingIdeology)
    ) {
      rel += 15;
    } else if (
      (nation.rulingIdeology === 'fascismo_autoritarismo' &&
        playerNation.rulingIdeology === 'comunismo') ||
      (nation.rulingIdeology === 'comunismo' &&
        playerNation.rulingIdeology === 'fascismo_autoritarismo')
    ) {
      rel -= 45;
    } else if (
      isAuthoritarianIdeology(nation.rulingIdeology) !==
      isAuthoritarianIdeology(playerNation.rulingIdeology)
    ) {
      rel -= 18;
    }
    if (
      isHistoricalFlashpoint(era, nation.slug, playerNation.slug) ||
      isHistoricalFlashpoint(era, playerNation.slug, nation.slug)
    ) {
      rel = Math.min(rel, -55);
    } else if (isStrategicPartnerPair(era, nation.slug, playerNation.slug)) {
      rel = Math.max(rel, 45);
    }
    if (nation.puppetOf === playerNation.slug || playerNation.puppetOf === nation.slug) {
      rel = 80;
    }
    nation.relationsWithPlayer = Math.max(-100, Math.min(100, rel));
  }

  const armies = spawnInitialArmies(nations, provinces);
  const playerFocusTree = generateNationFocusTree(playerRecord, era, {
    isPuppet: Boolean(playerNation.puppetOf),
    overlordName:
      (playerNation.puppetOf && nations[playerNation.puppetOf]?.name) ||
      playerNation.puppetOverlordName,
  });
  const techTree = getTechTreeForEra(era);
  const initialClaims = seedHistoricalClaims(provinces, nations, era);
  const dateLabel = formatCampaignDate(startYear, startMonth, startDay, 0);

  return {
    id: `camp_${era}_${theater}_${playerRecord.slug}_${Date.now()}`,
    phase: 'playing',
    era,
    theater,
    difficulty,
    playerSlug: playerRecord.slug,
    dayIndex: 0,
    startYear,
    startMonth,
    startDay,
    speed: 2,
    isSimPaused: false,
    worldTension: era === 'ww2' ? 18 : era === 'ww1' ? 22 : 24,
    nations,
    provinces,
    armies,
    navalInvasions: [],
    activeBattles: [],
    peaceConference: null,
    eraMergedSlugs,
    playerFocusTree,
    techTree,
    wars: [],
    claims: initialClaims,
    ultimatums: [],
    pendingIncomingUltimatum: null,
    activeStoryEvent: null,
    completedStoryIds: [],
    storyChronicle: [],
    events: [
      {
        id: 'evt_start',
        day: 0,
        dateLabel,
        tone: 'info',
        title: `Inizio Campagna (${startYear}${theater !== 'world' ? ` · ${THEATER_LABELS[theater]}` : ''} · ${DIFFICULTY_CONFIGS[difficulty].label}): ${playerNation.stateTitle}`,
        detail: `Hai assunto il comando di ${playerNation.name} (${IDEOLOGY_FAMILY_LABELS[playerNation.rulingIdeology]}${playerNation.puppetOverlordName ? `, Stato Fantoccio di ${playerNation.puppetOverlordName}` : ''}). Gestisci il Focus Unificato, la Flotta Navale (${playerNation.navalPower} navi) e la Storia Ideologica della tua nazione.`,
      },
    ],
    warsWon: 0,
    territoriesAnnexed: 0,
    endSnapshot: null,
  };
}

/**
 * Builds a complete playable Custom Campaign from user-selected continents,
 * custom nation names, custom SVG flags, custom doctrines, and hand-painted province borders.
 */
export function createCustomCampaign(
  allStates: StateRecord[],
  config: CustomScenarioConfig
): CampaignState {
  const era = config.era;
  const continents: ContinentKey[] =
    config.continents && config.continents.length > 0 ? [...config.continents] : ['europa_eurasia'];
  const customGeoBounds = computeCustomGeoBounds(continents);
  const eraMergedSlugs = buildEraMemberToSovereignMap(era);

  const basePlayableStates = buildPlayableStatesForContinents(allStates, era, continents);
  const baseMapData = getEraWorldMapData(era, basePlayableStates, 'custom', {
    customBounds: customGeoBounds,
    customContinents: continents,
  });

  // Track original province counts per historical nation so border expansion/contraction scales power cleanly
  const originalProvCount: Record<string, number> = {};
  for (const p of Object.values(baseMapData.provinces)) {
    originalProvCount[p.ownerSlug] = (originalProvCount[p.ownerSlug] ?? 0) + 1;
  }

  // Clone provinces & apply custom border ownership overrides
  const validSlugs = new Set<string>([
    ...basePlayableStates.map((s) => s.slug),
    ...Object.keys(config.nationOverrides),
  ]);

  const provinces: Record<string, ProvinceTile> = {};
  for (const [id, p] of Object.entries(baseMapData.provinces)) {
    const customOwner = config.provinceOwners[id];
    const resolvedOwner =
      customOwner && validSlugs.has(customOwner) ? customOwner : p.ownerSlug;
    provinces[id] = {
      ...p,
      ownerSlug: resolvedOwner,
      controllerSlug: resolvedOwner,
      originalSlug: resolvedOwner,
      isCapital: p.isCapital && resolvedOwner === p.ownerSlug,
      neighbors: [...p.neighbors],
    };
  }

  // Group provinces by final owner to prune landless nations and guarantee 1 capital per nation
  const provsByOwner: Record<string, ProvinceTile[]> = {};
  for (const prov of Object.values(provinces)) {
    if (!provsByOwner[prov.ownerSlug]) provsByOwner[prov.ownerSlug] = [];
    provsByOwner[prov.ownerSlug].push(prov);
  }

  for (const list of Object.values(provsByOwner)) {
    const existingCap = list.find((p) => p.isCapital);
    if (!existingCap && list.length > 0) {
      const sorted = [...list].sort((a, b) => b.victoryPoints - a.victoryPoints);
      sorted[0].isCapital = true;
    } else if (existingCap) {
      let seen = false;
      for (const p of list) {
        if (p.isCapital) {
          if (seen) p.isCapital = false;
          else seen = true;
        }
      }
    }
  }

  rebalanceNationProvinceValues(provinces);

  // Assemble active StateRecords (historical + custom overrides + brand-new custom nations)
  const baseStateBySlug = new Map(basePlayableStates.map((s) => [s.slug, s]));
  const defaultRegion =
    CONTINENT_OPTIONS.find((c) => c.id === continents[0])?.defaultRegion ?? 'europa';

  const activeRecords: StateRecord[] = [];
  for (const slug of Object.keys(provsByOwner)) {
    const override = config.nationOverrides[slug];
    const baseRec = baseStateBySlug.get(slug);
    if (baseRec) {
      const patched: StateRecord = override
        ? {
            ...baseRec,
            name: override.name.trim() || baseRec.name,
            officialName: override.officialName?.trim() || override.name.trim() || baseRec.officialName,
            isoCode: (override.isoCode || baseRec.isoCode).toUpperCase().slice(0, 3),
            eras: {
              ...baseRec.eras,
              [era]: {
                ...baseRec.eras[era],
                stateTitle: override.officialName?.trim() || override.name.trim() || baseRec.eras[era].stateTitle,
                headOfStateOrGov:
                  override.leaderName?.trim() || baseRec.eras[era].headOfStateOrGov,
              },
            },
          }
        : baseRec;
      activeRecords.push(patched);
    } else if (override) {
      activeRecords.push(buildCustomNationStateRecord(override, era, defaultRegion));
    }
  }

  activeRecords.sort((a, b) => a.name.localeCompare(b.name, 'it'));

  const playerRecord =
    activeRecords.find((s) => s.slug === config.playerSlug) ?? activeRecords[0];

  const startYear = GAME_ERA_START_YEAR[era];
  const startMonth = 1;
  const startDay = 1;

  // Build NationRuntimeStates with custom names, flags, colors, doctrines, and border-scaled strength
  const nations: Record<string, NationRuntimeState> = {};
  for (const rec of activeRecords) {
    const owned = provsByOwner[rec.slug] ?? [];
    const cap = owned.find((p) => p.isCapital) ?? owned[0];
    const nation = buildInitialNation(
      rec,
      era,
      rec.slug === playerRecord.slug,
      cap ? cap.center : baseMapData.nationCenters[rec.slug]
    );

    const override = config.nationOverrides[rec.slug];
    if (override) {
      nation.name = override.name.trim() || nation.name;
      nation.officialName = override.officialName?.trim() || nation.name;
      nation.stateTitle = override.officialName?.trim() || nation.name;
      if (override.leaderName?.trim()) nation.leaderName = override.leaderName.trim();
      if (override.isoCode?.trim()) nation.isoCode = override.isoCode.trim().toUpperCase().slice(0, 3);
      if (override.mapColor) nation.mapColor = override.mapColor;
      if (override.flag) {
        nation.customFlag = { ...override.flag };
      }
      if (override.subIdeology) {
        const subSpec = getSubIdeologySpec(override.subIdeology);
        nation.subIdeology = override.subIdeology;
        nation.rulingIdeology = subSpec.parentFamily;
        nation.ideologySupport = shiftIdeologySupport(
          nation.ideologySupport,
          subSpec.parentFamily,
          40
        );
      }
    }

    // Ensure every nation in Custom Mode has a crisp SVG flag ready for display
    if (!nation.customFlag) {
      nation.customFlag = createDefaultFlagForNation(nation.slug, nation.mapColor);
    }

    // Scale nation strength & factories proportionally when borders were customized or nation is brand new
    const origCount = originalProvCount[rec.slug] ?? 0;
    const totalVp = owned.reduce((acc, p) => acc + p.victoryPoints, 0);
    if (override?.isNew || origCount === 0) {
      const customPower = Math.max(18, Math.min(95, Math.round(18 + owned.length * 4.2 + totalVp * 0.45)));
      nation.powerScore = customPower;
      nation.powerTier = getPowerTier(customPower);
      nation.population = Math.max(800_000, owned.length * 4_500_000 + totalVp * 350_000);
      nation.civilianFactories = Math.max(3, Math.round((customPower / 100) * 32));
      nation.militaryFactories = Math.max(2, Math.round((customPower / 100) * 24));
      nation.researchSlots = getResearchSlotsForPower(customPower);
      nation.divisions = Math.max(4, Math.min(54, Math.round(owned.length * 2.4 + customPower * 0.25)));
    } else if (owned.length !== origCount) {
      const ratio = Math.max(0.25, Math.min(3.2, owned.length / Math.max(1, origCount)));
      nation.population = Math.max(250_000, Math.round(nation.population * ratio));
      const nextPower = Math.max(
        12,
        Math.min(98, Math.round(nation.powerScore * (0.55 + 0.45 * Math.sqrt(ratio))))
      );
      nation.powerScore = nextPower;
      nation.powerTier = getPowerTier(nextPower);
      nation.civilianFactories = Math.max(2, Math.round(nation.civilianFactories * Math.sqrt(ratio)));
      nation.militaryFactories = Math.max(1, Math.round(nation.militaryFactories * Math.sqrt(ratio)));
      nation.researchSlots = getResearchSlotsForPower(nextPower);
      nation.divisions = Math.max(3, Math.round(nation.divisions * Math.sqrt(ratio)));
    }

    if (!owned.some((p) => p.isCoastal)) {
      nation.navalPower = 0;
      nation.navalDockyards = 0;
    }

    nations[rec.slug] = nation;
  }

  // Initialize ideological relations with player
  const playerNation = nations[playerRecord.slug];
  for (const nation of Object.values(nations)) {
    if (nation.slug === playerNation.slug) continue;
    let rel = 0;
    if (nation.rulingIdeology === playerNation.rulingIdeology) rel += 25;
    else if (
      isDemocraticIdeology(nation.rulingIdeology) &&
      isDemocraticIdeology(playerNation.rulingIdeology)
    ) {
      rel += 15;
    } else if (
      isAuthoritarianIdeology(nation.rulingIdeology) !==
      isAuthoritarianIdeology(playerNation.rulingIdeology)
    ) {
      rel -= 20;
    }
    if (nation.puppetOf === playerNation.slug || playerNation.puppetOf === nation.slug) {
      rel = 80;
    }
    nation.relationsWithPlayer = Math.max(-100, Math.min(100, rel));
  }

  const armies = spawnInitialArmies(nations, provinces);
  const playerFocusTree = generateNationFocusTree(playerRecord, era, {
    isPuppet: Boolean(playerNation.puppetOf),
    overlordName:
      (playerNation.puppetOf && nations[playerNation.puppetOf]?.name) ||
      playerNation.puppetOverlordName,
  });
  const techTree = getTechTreeForEra(era);
  const initialClaims = seedHistoricalClaims(provinces, nations, era);
  const dateLabel = formatCampaignDate(startYear, startMonth, startDay, 0);
  const continentsLabel = formatContinentsSummary(continents);
  const difficulty: GameDifficulty = config.difficulty ?? 'normale';

  return {
    id: `camp_custom_${era}_${playerRecord.slug}_${Date.now()}`,
    phase: 'playing',
    era,
    theater: 'custom',
    difficulty,
    customContinents: continents,
    customGeoBounds,
    customConfig: config,
    playerSlug: playerRecord.slug,
    dayIndex: 0,
    startYear,
    startMonth,
    startDay,
    speed: 2,
    isSimPaused: false,
    worldTension: era === 'ww2' ? 20 : era === 'ww1' ? 22 : 24,
    nations,
    provinces,
    armies,
    navalInvasions: [],
    activeBattles: [],
    peaceConference: null,
    eraMergedSlugs,
    playerFocusTree,
    techTree,
    wars: [],
    claims: initialClaims,
    ultimatums: [],
    pendingIncomingUltimatum: null,
    activeStoryEvent: null,
    completedStoryIds: [],
    storyChronicle: [],
    events: [
      {
        id: 'evt_start',
        day: 0,
        dateLabel,
        tone: 'info',
        title: `Inizio Partita Custom (${startYear} · ${continentsLabel} · ${DIFFICULTY_CONFIGS[difficulty].label}): ${playerNation.name}`,
        detail: `Hai avviato uno scenario personalizzato con ${Object.keys(nations).length} nazioni in ${continentsLabel}, al comando di ${playerNation.name} (${getSubIdeologySpec(playerNation.subIdeology).name}).`,
      },
    ],
    warsWon: 0,
    territoriesAnnexed: 0,
    endSnapshot: null,
  };
}

/**
 * Calculates War Justification Days & Political Power Cost based on all 4 requested factors:
 * 1. Attacker strength (powerScore)
 * 2. Defender strength (powerScore)
 * 3. Both ideologies (attacker & defender)
 * 4. Territorial positioning (confine_diretto / stessa_subregione / stessa_regione / intercontinentale)
 */
export function calculateWarJustification(
  attacker: NationRuntimeState,
  defender: NationRuntimeState,
  activeClaimsCount = 0
): WarJustificationEstimate {
  const positioning = getTerritorialPositioning(attacker, defender);
  const baseDays = 110;
  const breakdown: JustificationBreakdownItem[] = [
    { label: 'Base diplomatica', detail: 'Preparazione casus belli', daysDelta: baseDays },
  ];

  // 1. Own Nation Strength: stronger nations project diplomatic machinery faster
  const ownStrengthDelta = Math.round((50 - attacker.powerScore) * 0.45);
  breakdown.push({
    label: 'Forza della tua nazione',
    detail: `Potenza ${attacker.powerScore}/100`,
    daysDelta: ownStrengthDelta,
  });

  // 2. Adversary Strength: justifying war against a stronger adversary requires longer preparation
  const enemyStrengthDelta = Math.round((defender.powerScore - 40) * 0.55);
  breakdown.push({
    label: 'Forza nazione avversaria',
    detail: `${defender.name} (${defender.powerScore}/100)`,
    daysDelta: enemyStrengthDelta,
  });

  // 3. Ideologies & Specific Doctrines of BOTH nations
  const attSub = getSubIdeologySpec(attacker.subIdeology);
  const defSub = getSubIdeologySpec(defender.subIdeology);
  let ideologyDelta = attSub.warJustifyDaysDelta;
  let ideologyDetail = `${attSub.shortName} vs ${defSub.shortName}`;

  if (attSub.macroGroup === 'nazismo') {
    ideologyDetail += ' · Espansionismo totalitario';
  } else if (attSub.macroGroup === 'fascismo') {
    ideologyDetail += ' · Dottrina espansionista';
  } else if (attSub.macroGroup === 'comunismo') {
    ideologyDetail += ' · Mobilitazione rivoluzionaria';
  } else if (attSub.macroGroup === 'teologismo') {
    ideologyDetail += ' · Dottrina confessionale';
  } else if (attSub.isDemocratic) {
    ideologyDetail += ' · Vincoli parlamentari';
  }

  // Bilateral ideology contrast
  if (attacker.subIdeology === defender.subIdeology || attacker.rulingIdeology === defender.rulingIdeology) {
    ideologyDelta += 24;
    ideologyDetail += ' · Stessa corrente';
  } else if (attSub.isDemocratic && defSub.isDemocratic) {
    ideologyDelta += 30;
    ideologyDetail += ' · Democrazie affini';
  } else if (
    ((attSub.macroGroup === 'fascismo' || attSub.macroGroup === 'nazismo') &&
      defSub.macroGroup === 'comunismo') ||
    (attSub.macroGroup === 'comunismo' &&
      (defSub.macroGroup === 'fascismo' || defSub.macroGroup === 'nazismo'))
  ) {
    ideologyDelta -= 24;
    ideologyDetail += ' · Rivalità ideologica totale';
  } else if (attSub.isDemocratic && defSub.isAuthoritarian) {
    ideologyDelta -= 14;
    ideologyDetail += ' · Contenimento autoritarismo';
  }

  breakdown.push({
    label: 'Ideologia & Dottrina (entrambe)',
    detail: ideologyDetail,
    daysDelta: ideologyDelta,
  });

  // 4. Territorial Positioning
  const posDeltaMap: Record<TerritorialPositioning, number> = {
    confine_diretto: -32,
    stessa_subregione: -10,
    stessa_regione: 14,
    intercontinentale: 48,
  };
  const posDelta = posDeltaMap[positioning];
  breakdown.push({
    label: 'Posizionamento territoriale',
    detail: POSITIONING_LABELS[positioning],
    daysDelta: posDelta,
  });

  // Bonus from Focuses & Tech
  let rawSum = breakdown.reduce((acc, item) => acc + item.daysDelta, 0);
  if (attacker.justificationSpeedBonus > 0) {
    const bonusDelta = -Math.round(rawSum * attacker.justificationSpeedBonus);
    breakdown.push({
      label: 'Bonus Focus & Scienza',
      detail: `-${Math.round(attacker.justificationSpeedBonus * 100)}% tempo`,
      daysDelta: bonusDelta,
    });
    rawSum += bonusDelta;
  }

  // Bonus from active Territorial Claims on target regions!
  if (activeClaimsCount > 0) {
    const claimDelta = -Math.round(Math.max(12, rawSum * 0.35));
    breakdown.push({
      label: 'Rivendicazioni territoriali',
      detail: `${activeClaimsCount} ${activeClaimsCount === 1 ? 'settore rivendicato' : 'settori rivendicati'} (-35% tempo, -30% PP)`,
      daysDelta: claimDelta,
    });
    rawSum += claimDelta;
  }

  const daysTotal = Math.max(16, Math.min(320, Math.round(rawSum)));
  const rawPpCost = Math.max(
    45,
    Math.min(150, Math.round(68 + (defender.powerScore - attacker.powerScore) * 0.35 + (isDemocraticIdeology(attacker.rulingIdeology) ? 24 : 0)))
  );
  const ppCost = activeClaimsCount > 0 ? Math.max(28, Math.round(rawPpCost * 0.7)) : rawPpCost;

  return {
    daysTotal,
    ppCost,
    positioning,
    breakdown,
  };
}

/**
 * Calculates CPU acceptance probability for an Ultimatum.
 * Rebalanced to be strictly hard: sovereign nations strongly resist coercion unless
 * facing overwhelming military/geopolitical superiority on a direct border.
 */
export function calculateUltimatumAcceptance(
  sender: NationRuntimeState,
  target: NationRuntimeState,
  demandType: UltimatumDemandType,
  difficulty: GameDifficulty = 'normale'
): { chance: number; factors: { label: string; impact: number }[] } {
  const positioning = getTerritorialPositioning(sender, target);
  const factors: { label: string; impact: number }[] = [];

  const powerRatio = sender.powerScore / Math.max(12, target.powerScore);
  const milRatio = sender.divisions / Math.max(1, target.divisions);

  const powerImpact = Math.round(Math.max(-35, Math.min(34, (powerRatio - 1.15) * 18)));
  factors.push({
    label: `Rapporto di forza (${sender.powerScore} vs ${target.powerScore})`,
    impact: powerImpact,
  });

  const armyImpact = Math.round(Math.max(-24, Math.min(18, (milRatio - 1.2) * 8)));
  factors.push({
    label: `Divisioni schierate (${sender.divisions} vs ${target.divisions})`,
    impact: armyImpact,
  });

  const posImpactMap: Record<TerritorialPositioning, number> = {
    confine_diretto: 10,
    stessa_subregione: 2,
    stessa_regione: -12,
    intercontinentale: -30,
  };
  const posImpact = posImpactMap[positioning];
  factors.push({
    label: `Posizionamento (${POSITIONING_LABELS[positioning]})`,
    impact: posImpact,
  });

  const demandPenalty =
    demandType === 'territorio' ? -22 : demandType === 'cambio_regime' ? -38 : -58;
  factors.push({
    label:
      demandType === 'territorio'
        ? 'Richiesta: Cessione territoriale & tributi'
        : demandType === 'cambio_regime'
          ? 'Richiesta: Cambio di regime ideologico'
          : 'Richiesta: Annessione totale',
    impact: demandPenalty,
  });

  // National sovereignty & pride resistance
  const pridePenalty =
    target.powerScore >= 60 ? -24 : target.powerScore >= 40 ? -15 : target.powerScore >= 24 ? -8 : 0;
  if (pridePenalty !== 0) {
    factors.push({ label: 'Sovranità e resistenza nazionale', impact: pridePenalty });
  }

  // Protected by overlord
  if (target.puppetOf && target.puppetOf !== sender.slug) {
    factors.push({ label: 'Protetto da potenza sovrana', impact: -26 });
  }

  let ideologyImpact = 0;
  if (sender.rulingIdeology === target.rulingIdeology) ideologyImpact = 5;
  else if (isAuthoritarianIdeology(target.rulingIdeology) && target.warSupport > 50) {
    ideologyImpact = -14;
  }
  if (ideologyImpact !== 0) {
    factors.push({ label: 'Affinità / resistenza ideologica', impact: ideologyImpact });
  }

  const stabilityImpact = target.stability < 35 ? 8 : target.stability > 65 ? -10 : -4;
  factors.push({ label: `Stabilità bersaglio (${Math.round(target.stability)}%)`, impact: stabilityImpact });

  if (target.warSupport >= 50) {
    const wsPenalty = -Math.round((target.warSupport - 40) * 0.25);
    factors.push({ label: `Determinazione bellica (${Math.round(target.warSupport)}%)`, impact: wsPenalty });
  }

  const diffPenalty = DIFFICULTY_CONFIGS[difficulty]?.ultimatumResistancePenalty ?? 0;
  if (diffPenalty !== 0) {
    factors.push({
      label: `Difficoltà (${DIFFICULTY_CONFIGS[difficulty].label})`,
      impact: -diffPenalty,
    });
  }

  const base = 6;
  const total = base + factors.reduce((acc, f) => acc + f.impact, 0);
  const maxCap = demandType === 'annessione' ? 35 : demandType === 'cambio_regime' ? 50 : 68;
  const chance = Math.max(2, Math.min(maxCap, Math.round(total)));
  return { chance, factors };
}

// Symmetric geopolitical partnerships where CPU ultimatums make no strategic sense
const STRATEGIC_PARTNERS_BY_ERA: Record<EraId, [string, string][]> = {
  modern: [
    ['russia', 'corea-del-nord'],
    ['russia', 'bielorussia'],
    ['russia', 'cina'],
    ['russia', 'iran'],
    ['russia', 'kazakistan'],
    ['russia', 'armenia'],
    ['russia', 'siria'],
    ['russia', 'venezuela'],
    ['russia', 'cuba'],
    ['cina', 'corea-del-nord'],
    ['cina', 'pakistan'],
    ['cina', 'laos'],
    ['cina', 'cambogia'],
    ['stati-uniti', 'canada'],
    ['stati-uniti', 'regno-unito'],
    ['stati-uniti', 'giappone'],
    ['stati-uniti', 'corea-del-sud'],
    ['stati-uniti', 'israele'],
    ['stati-uniti', 'australia'],
    ['stati-uniti', 'francia'],
    ['stati-uniti', 'germania'],
    ['stati-uniti', 'italia'],
    ['stati-uniti', 'polonia'],
    ['francia', 'germania'],
    ['francia', 'italia'],
    ['francia', 'spagna'],
    ['francia', 'belgio'],
    ['francia', 'andorra'],
    ['francia', 'monaco'],
    ['italia', 'germania'],
    ['italia', 'svizzera'],
    ['italia', 'spagna'],
    ['italia', 'san-marino'],
    ['italia', 'citta-del-vaticano'],
    ['spagna', 'portogallo'],
    ['spagna', 'andorra'],
    ['svizzera', 'liechtenstein'],
    ['austria', 'germania'],
    ['austria', 'liechtenstein'],
    ['regno-unito', 'irlanda'],
    ['turchia', 'azerbaigian'],
    ['arabia-saudita', 'emirati-arabi-uniti'],
    ['brasile', 'argentina'],
  ],
  ww2: [
    ['germania', 'italia'],
    ['germania', 'ungheria'],
    ['germania', 'giappone'],
    ['regno-unito', 'francia'],
    ['regno-unito', 'stati-uniti'],
    ['regno-unito', 'canada'],
    ['regno-unito', 'australia'],
    ['regno-unito', 'mandato-di-palestina'],
    ['francia', 'belgio'],
    ['francia', 'polonia'],
    ['francia', 'andorra'],
    ['francia', 'monaco'],
    ['spagna', 'portogallo'],
    ['spagna', 'andorra'],
    ['italia', 'san-marino'],
    ['italia', 'citta-del-vaticano'],
    ['svizzera', 'liechtenstein'],
    ['russia', 'mongolia'],
  ],
  ww1: [
    ['germania', 'austria'],
    ['germania', 'turchia'],
    ['regno-unito', 'francia'],
    ['francia', 'russia'],
    ['regno-unito', 'russia'],
    ['regno-unito', 'portogallo'],
    ['serbia', 'montenegro'],
    ['spagna', 'andorra'],
    ['francia', 'andorra'],
    ['italia', 'san-marino'],
    ['italia', 'citta-del-vaticano'],
  ],
};

// Directed historical & geopolitical flashpoints where an ultimatum makes strong strategic sense
const HISTORICAL_FLASHPOINTS_BY_ERA: Record<EraId, [string, string][]> = {
  modern: [
    ['russia', 'ucraina'],
    ['russia', 'georgia'],
    ['russia', 'moldavia'],
    ['cina', 'taiwan'],
    ['corea-del-nord', 'corea-del-sud'],
    ['azerbaigian', 'armenia'],
    ['turchia', 'siria'],
    ['turchia', 'cipro'],
    ['india', 'pakistan'],
    ['pakistan', 'india'],
    ['venezuela', 'guyana'],
    ['etiopia', 'eritrea'],
    ['marocco', 'algeria'],
  ],
  ww2: [
    ['germania', 'austria'],
    ['germania', 'cecoslovacchia'],
    ['germania', 'polonia'],
    ['germania', 'francia'],
    ['germania', 'belgio'],
    ['germania', 'paesi-bassi'],
    ['germania', 'danimarca'],
    ['germania', 'norvegia'],
    ['germania', 'jugoslavia'],
    ['germania', 'russia'],
    ['italia', 'albania'],
    ['italia', 'grecia'],
    ['italia', 'etiopia'],
    ['italia', 'jugoslavia'],
    ['russia', 'finlandia'],
    ['russia', 'polonia'],
    ['russia', 'estonia'],
    ['russia', 'lettonia'],
    ['russia', 'lituania'],
    ['russia', 'romania'],
    ['giappone', 'cina'],
    ['ungheria', 'romania'],
    ['ungheria', 'cecoslovacchia'],
    ['bulgaria', 'grecia'],
  ],
  ww1: [
    ['austria', 'serbia'],
    ['austria', 'italia'],
    ['germania', 'belgio'],
    ['germania', 'francia'],
    ['germania', 'russia'],
    ['italia', 'austria'],
    ['italia', 'turchia'],
    ['russia', 'austria'],
    ['russia', 'turchia'],
    ['bulgaria', 'serbia'],
    ['grecia', 'turchia'],
    ['turchia', 'russia'],
    ['giappone', 'cina'],
  ],
};

function isStrategicPartnerPair(era: EraId, slugA: string, slugB: string): boolean {
  const list = STRATEGIC_PARTNERS_BY_ERA[era] ?? [];
  return list.some(
    ([a, b]) => (a === slugA && b === slugB) || (a === slugB && b === slugA)
  );
}

function isHistoricalFlashpoint(era: EraId, aggressorSlug: string, targetSlug: string): boolean {
  const list = HISTORICAL_FLASHPOINTS_BY_ERA[era] ?? [];
  return list.some(([a, b]) => a === aggressorSlug && b === targetSlug);
}

function hasSharedAllianceBloc(a: NationRuntimeState, b: NationRuntimeState): boolean {
  const ba = (a.allianceOrBloc || '').toLowerCase();
  const bb = (b.allianceOrBloc || '').toLowerCase();
  if (!ba || !bb) return false;
  const blocs = [
    'nato',
    'unione europea',
    ' ue',
    'ue ',
    'commonwealth',
    'csto',
    'asse',
    'tripartito',
    'intesa',
    'triplice alleanza',
    'alleati',
  ];
  return blocs.some((kw) => ba.includes(kw) && bb.includes(kw));
}

/**
 * Evaluates whether a CPU aggressor has genuine geopolitical, ideological, and strategic grounds
 * to send an ultimatum to `target`. Prevents nonsensical ultimatums (e.g. Russia -> North Korea,
 * EU/NATO allies against each other, or harassment of neutral microstates).
 */
export function canCpuSendUltimatumTo(
  state: CampaignState,
  aggressor: NationRuntimeState,
  target: NationRuntimeState
): boolean {
  if (aggressor.slug === target.slug) return false;
  if (aggressor.annexedBy || target.annexedBy) return false;
  if (isAtWarWith(state, aggressor.slug, target.slug)) return false;

  // Never send ultimatums between puppet and overlord, or between puppets of the same overlord
  if (
    aggressor.puppetOf === target.slug ||
    target.puppetOf === aggressor.slug ||
    (aggressor.puppetOf && aggressor.puppetOf === target.puppetOf)
  ) {
    return false;
  }

  // Respect era-specific strategic partnerships (e.g. Russia <-> North Korea, US <-> Canada, FR <-> DE)
  if (isStrategicPartnerPair(state.era, aggressor.slug, target.slug)) return false;

  // Never send ultimatums inside the same alliance/bloc (NATO, UE, Asse, Intesa, CSTO, etc.)
  if (hasSharedAllianceBloc(aggressor, target)) return false;

  const flashpoint = isHistoricalFlashpoint(state.era, aggressor.slug, target.slug);

  // Neutral microstates (Andorra, Monaco, San Marino, Vaticano, Liechtenstein) are off-limits unless flashpoint
  if (!flashpoint && target.powerScore < 20) return false;

  // Aggressor must be an actual regional/major power able to project coercion
  if (aggressor.powerScore < (flashpoint ? 34 : 44)) return false;
  if (aggressor.powerScore < target.powerScore * (flashpoint ? 0.8 : 0.96)) return false;

  // Never coerce friendly partners
  if (target.slug === state.playerSlug && aggressor.relationsWithPlayer >= 15) return false;

  // Require direct land border (or same subregion ONLY for historical maritime flashpoints like China -> Taiwan)
  const pos = getTerritorialPositioning(aggressor, target);
  if (pos !== 'confine_diretto' && !(flashpoint && pos === 'stessa_subregione')) {
    return false;
  }

  if (flashpoint) return true;

  // Democracies never issue aggressive ultimatums to other democracies (outside explicit flashpoints)
  if (
    isDemocraticIdeology(aggressor.rulingIdeology) &&
    isDemocraticIdeology(target.rulingIdeology)
  ) {
    return false;
  }

  // Without a historical flashpoint, only expansionist/authoritarian powers coerce ideologically
  // incompatible or actively hostile neighbors — never friendly ideological cousins (e.g. modern
  // Russia vs communist North Korea/China).
  const aggressorExpansionist =
    aggressor.rulingIdeology === 'fascismo_autoritarismo' ||
    aggressor.rulingIdeology === 'nazionalismo' ||
    aggressor.rulingIdeology === 'comunismo' ||
    (state.era === 'ww1' && aggressor.rulingIdeology === 'conservatorismo');

  if (!aggressorExpansionist) return false;
  if (aggressor.rulingIdeology === target.rulingIdeology) return false;

  const ideologicallyOpposed =
    (aggressor.rulingIdeology === 'fascismo_autoritarismo' &&
      (target.rulingIdeology === 'comunismo' || isDemocraticIdeology(target.rulingIdeology))) ||
    (aggressor.rulingIdeology === 'comunismo' &&
      (target.rulingIdeology === 'fascismo_autoritarismo' ||
        isDemocraticIdeology(target.rulingIdeology))) ||
    (aggressor.rulingIdeology === 'nazionalismo' && isDemocraticIdeology(target.rulingIdeology));

  const deeplyHostile = target.slug === state.playerSlug && aggressor.relationsWithPlayer <= -25;
  return ideologicallyOpposed || deeplyHostile;
}

export function scoreCpuUltimatumTarget(
  state: CampaignState,
  aggressor: NationRuntimeState,
  target: NationRuntimeState
): number {
  if (!canCpuSendUltimatumTo(state, aggressor, target)) return 0;
  let score = 20;
  if (isHistoricalFlashpoint(state.era, aggressor.slug, target.slug)) score += 100;
  if (getTerritorialPositioning(aggressor, target) === 'confine_diretto') score += 25;
  if (aggressor.powerScore > target.powerScore + 15) score += 15;
  if (target.slug === state.playerSlug && aggressor.relationsWithPlayer < -20) score += 20;
  return score;
}

export function isAtWarWith(state: CampaignState, slugA: string, slugB: string): boolean {
  return areNationsAtWar(state, slugA, slugB);
}

export function isNationAtWar(state: CampaignState, slug: string): boolean {
  return state.wars.some((w) => {
    const p = getWarParticipants(w);
    return p.attackers.includes(slug) || p.defenders.includes(slug);
  });
}

export function callAllyIntoWar(
  state: CampaignState,
  warId: string,
  allySlug: string
): CampaignState {
  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  return callAllyIntoWarCore(state, warId, allySlug, dateLabel);
}

export function finalizePeaceConference(state: CampaignState): CampaignState {
  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  return finalizePeaceConferenceCore(state, dateLabel, recalcNationPower);
}

export function canStartFocus(
  state: CampaignState,
  focus: FocusNode
): { allowed: boolean; reason?: string } {
  const player = state.nations[state.playerSlug];
  if (player.completedFocusIds.includes(focus.id)) {
    return { allowed: false, reason: 'Focus già completato' };
  }
  if (player.activeFocus) {
    return { allowed: false, reason: 'Un altro Focus è già in corso' };
  }
  for (const req of focus.prerequisites) {
    if (!player.completedFocusIds.includes(req)) {
      return { allowed: false, reason: 'Richiede il completamento del Focus precedente' };
    }
  }
  for (const excl of focus.mutuallyExclusiveWith) {
    if (player.completedFocusIds.includes(excl)) {
      return { allowed: false, reason: 'Escluso da una scelta ideologica alternativa' };
    }
  }
  return { allowed: true };
}

export function startFocus(state: CampaignState, focusId: string): CampaignState {
  const focus = state.playerFocusTree.find((f) => f.id === focusId);
  if (!focus) return state;
  const check = canStartFocus(state, focus);
  if (!check.allowed) return state;

  const player = state.nations[state.playerSlug];
  const updatedPlayer: NationRuntimeState = {
    ...player,
    activeFocus: {
      focusId: focus.id,
      daysProgress: 0,
      daysTotal: focus.daysRequired,
    },
  };

  return {
    ...state,
    nations: { ...state.nations, [player.slug]: updatedPlayer },
  };
}

export function canResearchTech(
  state: CampaignState,
  tech: TechNode
): { allowed: boolean; reason?: string; adjustedDays: number } {
  const player = state.nations[state.playerSlug];
  const subSpec = getSubIdeologySpec(player.subIdeology);
  // Speed scales proportionally with nation power, scientific bonuses, and active sub-ideology doctrine
  const powerSpeedMult = 0.72 + (player.powerScore / 100) * 0.56;
  const totalSpeed = Math.max(0.5, powerSpeedMult + player.researchSpeedBonus + subSpec.researchSpeedBonus);
  const adjustedDays = Math.max(18, Math.round(tech.baseDays / totalSpeed));

  if (player.completedTechIds.includes(tech.id)) {
    return { allowed: false, reason: 'Tecnologia già completata', adjustedDays };
  }
  if (player.activeResearch.some((r) => r.techId === tech.id)) {
    return { allowed: false, reason: 'Ricerca già attiva', adjustedDays };
  }
  if (player.activeResearch.length >= player.researchSlots) {
    return {
      allowed: false,
      reason: `Tutti i ${player.researchSlots} slot di ricerca sono occupati`,
      adjustedDays,
    };
  }
  if (player.powerScore < tech.minPowerRequired) {
    return {
      allowed: false,
      reason: `Richiede Potenza Nazionale ≥ ${tech.minPowerRequired} (attuale: ${player.powerScore})`,
      adjustedDays,
    };
  }
  for (const pre of tech.prerequisites) {
    if (!player.completedTechIds.includes(pre)) {
      return { allowed: false, reason: 'Richiede la tecnologia di livello precedente', adjustedDays };
    }
  }
  return { allowed: true, adjustedDays };
}

export function startResearch(state: CampaignState, techId: string): CampaignState {
  const tech = state.techTree.find((t) => t.id === techId);
  if (!tech) return state;
  const check = canResearchTech(state, tech);
  if (!check.allowed) return state;

  const player = state.nations[state.playerSlug];
  const updatedPlayer: NationRuntimeState = {
    ...player,
    activeResearch: [
      ...player.activeResearch,
      {
        techId: tech.id,
        daysProgress: 0,
        daysTotal: check.adjustedDays,
      },
    ],
  };

  return {
    ...state,
    nations: { ...state.nations, [player.slug]: updatedPlayer },
  };
}

export function cancelResearch(state: CampaignState, techId: string): CampaignState {
  const player = state.nations[state.playerSlug];
  if (!player.activeResearch.some((r) => r.techId === techId)) return state;
  const updatedPlayer: NationRuntimeState = {
    ...player,
    activeResearch: player.activeResearch.filter((r) => r.techId !== techId),
  };
  return {
    ...state,
    nations: { ...state.nations, [player.slug]: updatedPlayer },
  };
}

function prependEvent(events: CampaignEvent[], ev: CampaignEvent): CampaignEvent[] {
  return [ev, ...events].slice(0, 40);
}

export function startWarJustification(state: CampaignState, targetSlug: string): CampaignState {
  const player = state.nations[state.playerSlug];
  const target = state.nations[targetSlug];
  if (!target || target.slug === player.slug || target.annexedBy) return state;
  if (isAtWarWith(state, player.slug, targetSlug)) return state;
  if (player.justificationsSent.some((j) => j.targetSlug === targetSlug)) return state;
  if ((player.casusBelliTargets[targetSlug] ?? 0) > 0) return state;

  const activeClaimsCount = getActiveClaimsAgainst(
    state.claims,
    state.provinces,
    player.slug,
    targetSlug
  ).length;
  const estimate = calculateWarJustification(player, target, activeClaimsCount);
  if (player.politicalPower < estimate.ppCost) return state;

  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  const newJustification = {
    id: `just_${player.slug}_${targetSlug}_${state.dayIndex}`,
    attackerSlug: player.slug,
    targetSlug,
    daysTotal: estimate.daysTotal,
    daysRemaining: estimate.daysTotal,
    status: 'in_progress' as const,
    readyExpiresInDays: 60,
    positioning: estimate.positioning,
    breakdown: estimate.breakdown,
  };

  const updatedPlayer: NationRuntimeState = {
    ...player,
    politicalPower: Math.max(0, player.politicalPower - estimate.ppCost),
    justificationsSent: [...player.justificationsSent, newJustification],
  };
  const updatedTarget: NationRuntimeState = {
    ...target,
    relationsWithPlayer: Math.max(-100, target.relationsWithPlayer - 30),
  };

  return {
    ...state,
    worldTension: Math.min(100, Number((state.worldTension + 3.5).toFixed(1))),
    nations: {
      ...state.nations,
      [player.slug]: updatedPlayer,
      [target.slug]: updatedTarget,
    },
    events: prependEvent(state.events, {
      id: `evt_just_${state.dayIndex}_${targetSlug}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'warning',
      title: `Giustificazione di guerra su ${target.name}`,
      detail: `Preparazione del casus belli avviata: ${estimate.daysTotal} giorni stimati (${POSITIONING_LABELS[estimate.positioning]}).`,
    }),
  };
}

export function declareWar(
  state: CampaignState,
  attackerSlug: string,
  defenderSlug: string,
  bypassCasusBelli = false
): CampaignState {
  const attacker = state.nations[attackerSlug];
  const defender = state.nations[defenderSlug];
  if (!attacker || !defender || attackerSlug === defenderSlug || defender.annexedBy) return state;
  if (isAtWarWith(state, attackerSlug, defenderSlug)) return state;

  const hasReadyJustification =
    attacker.justificationsSent.some(
      (j) => j.targetSlug === defenderSlug && j.status === 'ready'
    ) || (attacker.casusBelliTargets[defenderSlug] ?? 0) > 0;

  if (!bypassCasusBelli && !hasReadyJustification) {
    return state;
  }

  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  const positioning = getTerritorialPositioning(attacker, defender);

  const defendersList = [defenderSlug];
  const initialContributions: ActiveWar['contributions'] = {
    [attackerSlug]: {
      slug: attackerSlug,
      provincesConquered: 0,
      vpConquered: 0,
      casualtiesInflicted: 0,
      casualtiesSuffered: 0,
      warScorePoints: 10,
    },
    [defenderSlug]: {
      slug: defenderSlug,
      provincesConquered: 0,
      vpConquered: 0,
      casualtiesInflicted: 0,
      casualtiesSuffered: 0,
      warScorePoints: 10,
    },
  };

  // If the target is a Puppet state (e.g. Mandato di Palestina -> Impero Britannico), its overlord automatically defends it!
  const overlordSlug =
    defender.puppetOf &&
    defender.puppetOf !== attackerSlug &&
    state.nations[defender.puppetOf] &&
    !state.nations[defender.puppetOf].annexedBy
      ? defender.puppetOf
      : null;
  if (overlordSlug) {
    defendersList.push(overlordSlug);
    initialContributions[overlordSlug] = {
      slug: overlordSlug,
      provincesConquered: 0,
      vpConquered: 0,
      casualtiesInflicted: 0,
      casualtiesSuffered: 0,
      warScorePoints: 10,
    };
  }

  const newWar: ActiveWar = {
    id: `war_${attackerSlug}_${defenderSlug}_${state.dayIndex}`,
    attackerSlug,
    defenderSlug,
    attackers: [attackerSlug],
    defenders: defendersList,
    startedDateLabel: dateLabel,
    warScore: 0,
    attackerCasualties: 0,
    defenderCasualties: 0,
    attackerStance: 'offensiva',
    positioning,
    daysActive: 0,
    contributions: initialContributions,
    capitulatedSlugs: [],
  };

  const nextCasus = { ...attacker.casusBelliTargets };
  delete nextCasus[defenderSlug];

  const updatedAttacker: NationRuntimeState = {
    ...attacker,
    justificationsSent: attacker.justificationsSent.filter((j) => j.targetSlug !== defenderSlug),
    casusBelliTargets: nextCasus,
    warSupport: Math.min(100, attacker.warSupport + 6),
  };

  const updatedDefender: NationRuntimeState = {
    ...defender,
    warSupport: Math.min(100, defender.warSupport + 18),
    relationsWithPlayer:
      attackerSlug === state.playerSlug ? -100 : defender.relationsWithPlayer,
  };

  const nextNations: Record<string, NationRuntimeState> = {
    ...state.nations,
    [attackerSlug]: updatedAttacker,
    [defenderSlug]: updatedDefender,
  };
  if (overlordSlug && nextNations[overlordSlug]) {
    nextNations[overlordSlug] = {
      ...nextNations[overlordSlug],
      warSupport: Math.min(100, nextNations[overlordSlug].warSupport + 12),
      relationsWithPlayer:
        attackerSlug === state.playerSlug ? -100 : nextNations[overlordSlug].relationsWithPlayer,
    };
  }

  const overlordName = overlordSlug ? state.nations[overlordSlug]?.name : null;

  return {
    ...state,
    worldTension: Math.min(100, Number((state.worldTension + 8).toFixed(1))),
    wars: [newWar, ...state.wars],
    nations: nextNations,
    events: prependEvent(state.events, {
      id: `evt_war_${state.dayIndex}_${attackerSlug}_${defenderSlug}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'war',
      title: `Guerra dichiarata: ${attacker.name} contro ${defender.name}`,
      detail: overlordName
        ? `${overlordName} interviene automaticamente in difesa del proprio stato fantoccio ${defender.name} su teatro ${POSITIONING_LABELS[positioning].toLowerCase()}.`
        : `Le forze armate si scontrano su teatro ${POSITIONING_LABELS[positioning].toLowerCase()}.`,
    }),
  };
}

export function sendPlayerUltimatum(
  state: CampaignState,
  targetSlug: string,
  demandType: UltimatumDemandType
): CampaignState {
  const player = state.nations[state.playerSlug];
  const target = state.nations[targetSlug];
  const ppCost =
    demandType === 'territorio'
      ? PP_COSTS.ultimatumTerritorio
      : demandType === 'cambio_regime'
        ? PP_COSTS.ultimatumCambioRegime
        : PP_COSTS.ultimatumAnnessione;

  if (!target || target.slug === player.slug || target.annexedBy) return state;
  if (isAtWarWith(state, player.slug, targetSlug)) return state;
  if (player.politicalPower < ppCost) return state;
  if (
    state.ultimatums.some(
      (u) => u.senderSlug === player.slug && u.targetSlug === targetSlug && u.status === 'pending'
    )
  ) {
    return state;
  }

  const { chance, factors } = calculateUltimatumAcceptance(
    player,
    target,
    demandType,
    state.difficulty ?? 'normale'
  );
  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);

  const ultimatum: Ultimatum = {
    id: `ult_${player.slug}_${targetSlug}_${state.dayIndex}`,
    senderSlug: player.slug,
    targetSlug,
    demandType,
    daysRemaining: 4,
    acceptanceChance: chance,
    status: 'pending',
    factors,
    createdDay: state.dayIndex,
  };

  return {
    ...state,
    worldTension: Math.min(100, Number((state.worldTension + 4).toFixed(1))),
    nations: {
      ...state.nations,
      [player.slug]: {
        ...player,
        politicalPower: Math.max(0, player.politicalPower - ppCost),
      },
      [targetSlug]: {
        ...target,
        relationsWithPlayer: Math.max(-100, target.relationsWithPlayer - 25),
      },
    },
    ultimatums: [ultimatum, ...state.ultimatums],
    events: prependEvent(state.events, {
      id: `evt_ult_sent_${state.dayIndex}_${targetSlug}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'warning',
      title: `Ultimatum inviato a ${target.name}`,
      detail: `Risposta attesa entro 4 giorni · Probabilità di accettazione stimata: ${chance}%.`,
    }),
  };
}

function applyAcceptedUltimatum(
  state: CampaignState,
  ultimatum: Ultimatum
): CampaignState {
  const sender = state.nations[ultimatum.senderSlug];
  const target = state.nations[ultimatum.targetSlug];
  if (!sender || !target) return state;

  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  let nextSender = { ...sender };
  let nextTarget = { ...target };
  let annexedDelta = 0;
  let summary = '';

  const nextProvinces: Record<string, ProvinceTile> = { ...state.provinces };
  let nextArmies = state.armies;

  if (ultimatum.demandType === 'territorio') {
    const civGain = Math.max(1, Math.round(target.civilianFactories * 0.25));
    const milGain = Math.max(1, Math.round(target.militaryFactories * 0.25));
    nextSender.civilianFactories += civGain;
    nextSender.militaryFactories += milGain;
    nextSender.population += Math.round(target.population * 0.14);
    nextTarget.civilianFactories = Math.max(1, target.civilianFactories - civGain);
    nextTarget.militaryFactories = Math.max(1, target.militaryFactories - milGain);
    nextTarget.population = Math.max(100_000, Math.round(target.population * 0.86));

    // Also transfer 1 border/non-capital province on the map!
    const targetProvs = Object.values(nextProvinces).filter(
      (p) => p.ownerSlug === target.slug && !p.isCapital
    );
    const borderProv =
      targetProvs.find((p) =>
        p.neighbors.some((nid) => nextProvinces[nid]?.ownerSlug === sender.slug)
      ) ?? targetProvs[0];
    if (borderProv) {
      nextProvinces[borderProv.id] = {
        ...borderProv,
        ownerSlug: sender.slug,
        controllerSlug: sender.slug,
      };
      summary = `${target.name} ha ceduto l'appezzamento di ${borderProv.name} (+${civGain} fabbriche civili, +${milGain} militari).`;
    } else {
      summary = `${target.name} ha ceduto territori strategici (+${civGain} fabbriche civili, +${milGain} militari).`;
    }
  } else if (ultimatum.demandType === 'cambio_regime') {
    nextTarget.rulingIdeology = sender.rulingIdeology;
    nextTarget.ideologySupport = shiftIdeologySupport(
      target.ideologySupport,
      sender.rulingIdeology,
      45
    );
    nextTarget.puppetOf = sender.slug;
    nextTarget.relationsWithPlayer = sender.slug === state.playerSlug ? 75 : target.relationsWithPlayer;
    nextSender.politicalPower = Math.min(2000, sender.politicalPower + 60);
    summary = `${target.name} ha accettato la transizione a ${IDEOLOGY_FAMILY_LABELS[sender.rulingIdeology]} diventando Stato satellite.`;
  } else {
    nextSender.civilianFactories += Math.max(1, Math.round(target.civilianFactories * 0.75));
    nextSender.militaryFactories += Math.max(1, Math.round(target.militaryFactories * 0.75));
    nextSender.population += Math.round(target.population * 0.55);
    nextTarget.annexedBy = sender.slug;
    nextTarget.divisions = 0;
    for (const p of Object.values(nextProvinces)) {
      if (p.ownerSlug === target.slug) {
        nextProvinces[p.id] = {
          ...p,
          ownerSlug: sender.slug,
          controllerSlug: sender.slug,
          isCapital: false,
        };
      }
    }
    nextArmies = state.armies.filter((a) => a.ownerSlug !== target.slug);
    if (sender.slug === state.playerSlug) annexedDelta = 1;
    summary = `${target.name} si è arresa senza combattere ed è stata annessa da ${sender.name}.`;
  }

  rebalanceNationProvinceValues(nextProvinces);
  nextSender = recalcNationPower(nextSender);
  nextTarget = recalcNationPower(nextTarget);

  const isPlayerDefeated = target.slug === state.playerSlug && ultimatum.demandType === 'annessione';

  return {
    ...state,
    phase: isPlayerDefeated ? 'defeat' : state.phase,
    territoriesAnnexed: state.territoriesAnnexed + annexedDelta,
    provinces: nextProvinces,
    armies: nextArmies,
    nations: {
      ...state.nations,
      [sender.slug]: nextSender,
      [target.slug]: nextTarget,
    },
    endSnapshot: isPlayerDefeated
      ? {
          era: state.era,
          nationName: target.name,
          daysElapsed: state.dayIndex,
          finalDate: dateLabel,
          finalPowerScore: nextTarget.powerScore,
          territoriesAnnexed: state.territoriesAnnexed,
          techsCompleted: target.completedTechIds.length,
          focusesCompleted: target.completedFocusIds.length,
          warsWon: state.warsWon,
          outcomeReason: `Annessione accettata tramite ultimatum di ${sender.name}.`,
        }
      : state.endSnapshot,
    events: prependEvent(state.events, {
      id: `evt_ult_acc_${state.dayIndex}_${ultimatum.id}`,
      day: state.dayIndex,
      dateLabel,
      tone: sender.slug === state.playerSlug ? 'success' : 'warning',
      title: `Ultimatum accettato da ${target.name}`,
      detail: summary,
    }),
  };
}

export function respondToIncomingUltimatum(
  state: CampaignState,
  accept: boolean
): CampaignState {
  const incoming = state.pendingIncomingUltimatum;
  if (!incoming) return state;

  const updatedList = state.ultimatums.map((u) =>
    u.id === incoming.id ? { ...u, status: accept ? ('accepted' as const) : ('rejected' as const), daysRemaining: 0 } : u
  );

  let nextState: CampaignState = {
    ...state,
    ultimatums: updatedList,
    pendingIncomingUltimatum: null,
  };

  if (accept) {
    return applyAcceptedUltimatum(nextState, incoming);
  }

  // Refusing a CPU ultimatum triggers immediate war!
  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  const sender = state.nations[incoming.senderSlug];
  nextState = {
    ...nextState,
    events: prependEvent(nextState.events, {
      id: `evt_ult_ref_player_${state.dayIndex}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'war',
      title: `Ultimatum di ${sender?.name ?? incoming.senderSlug} respinto!`,
      detail: 'Hai respinto le pretese avversarie. Le ostilità si aprono immediatamente.',
    }),
  };

  return declareWar(nextState, incoming.senderSlug, incoming.targetSlug, true);
}

export function canChangeConscriptionLaw(
  state: CampaignState,
  lawId: ConscriptionLawId
): { allowed: boolean; reason?: string } {
  const player = state.nations[state.playerSlug];
  const law = CONSCRIPTION_LAW_BY_ID[lawId];
  if (player.conscriptionLaw === lawId) {
    return { allowed: false, reason: 'Legge già in vigore' };
  }
  if (player.politicalPower < law.ppCost) {
    return { allowed: false, reason: `Richiede ${law.ppCost} Potere Politico` };
  }
  const atWar = isNationAtWar(state, player.slug);
  const isAuth = isAuthoritarianIdeology(player.rulingIdeology);

  if (law.requiresWar && !atWar) {
    return { allowed: false, reason: 'Disponibile solo in stato di guerra' };
  }
  if (law.requiresWarOrAuthoritarian && !atWar && !isAuth) {
    return { allowed: false, reason: 'Richiede guerra attiva o regime autoritario' };
  }
  if (player.warSupport < law.minWarSupport && !atWar) {
    return {
      allowed: false,
      reason: `Richiede Supporto Bellico ≥ ${law.minWarSupport}% (attuale: ${Math.round(player.warSupport)}%)`,
    };
  }
  return { allowed: true };
}

export function changeConscriptionLaw(
  state: CampaignState,
  lawId: ConscriptionLawId
): CampaignState {
  const check = canChangeConscriptionLaw(state, lawId);
  if (!check.allowed) return state;

  const player = state.nations[state.playerSlug];
  const law = CONSCRIPTION_LAW_BY_ID[lawId];
  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);

  const updatedPlayer: NationRuntimeState = {
    ...player,
    politicalPower: Math.max(0, player.politicalPower - law.ppCost),
    conscriptionLaw: lawId,
    stability: Math.max(10, Math.min(100, player.stability + Math.round(law.stabilityModifier * 25))),
  };

  return {
    ...state,
    nations: { ...state.nations, [player.slug]: updatedPlayer },
    events: prependEvent(state.events, {
      id: `evt_law_${state.dayIndex}_${lawId}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'info',
      title: `Nuova legge di coscrizione: ${law.label}`,
      detail: `Percentuale arruolabile impostata al ${(law.rate * 100).toFixed(1)}% della popolazione. La mobilitazione procede gradualmente.`,
    }),
  };
}

export function recruitDivision(state: CampaignState): CampaignState {
  const player = state.nations[state.playerSlug];
  const mp = computeRecruitableManpower(player);
  if (mp.availableManpower < DIVISION_MANPOWER_COST || player.politicalPower < PP_COSTS.recruitDivision) {
    return state;
  }

  const updatedPlayer = recalcNationPower({
    ...player,
    divisions: player.divisions + 1,
    politicalPower: Math.max(0, player.politicalPower - PP_COSTS.recruitDivision),
  });

  return {
    ...state,
    nations: { ...state.nations, [player.slug]: updatedPlayer },
    armies: deployRecruitedDivisionToMap(state, player.slug),
  };
}

export function performPoliticalAction(
  state: CampaignState,
  actionType: PoliticalActionType,
  targetIdeology?: IdeologyFamily,
  targetNationSlug?: string
): CampaignState {
  const player = state.nations[state.playerSlug];
  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);

  if (actionType === 'improve_relations' && targetNationSlug) {
    const target = state.nations[targetNationSlug];
    if (!target || player.politicalPower < PP_COSTS.improveRelations) return state;
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: { ...player, politicalPower: player.politicalPower - PP_COSTS.improveRelations },
        [targetSlugOrFallback(target)]: {
          ...target,
          relationsWithPlayer: Math.min(100, target.relationsWithPlayer + 22),
        },
      },
      events: prependEvent(state.events, {
        id: `evt_rel_${state.dayIndex}_${target.slug}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'info',
        title: `Missione diplomatica verso ${target.name}`,
        detail: 'Le relazioni bilaterali migliorano di +22 punti.',
      }),
    };
  }

  if (actionType === 'propaganda_ruling') {
    if (player.politicalPower < PP_COSTS.propagandaRuling) return state;
    const nextSupport = shiftIdeologySupport(player.ideologySupport, player.rulingIdeology, 9);
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: {
          ...player,
          politicalPower: player.politicalPower - PP_COSTS.propagandaRuling,
          ideologySupport: nextSupport,
          stability: Math.min(100, player.stability + 3),
        },
      },
      events: prependEvent(state.events, {
        id: `evt_prop_${state.dayIndex}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'info',
        title: 'Campagna di consenso governativo',
        detail: `Il consenso di ${IDEOLOGY_FAMILY_LABELS[player.rulingIdeology]} sale del +9%.`,
      }),
    };
  }

  if (actionType === 'boost_ideology' && targetIdeology) {
    if (player.politicalPower < PP_COSTS.boostIdeology) return state;
    const nextSupport = shiftIdeologySupport(player.ideologySupport, targetIdeology, 12);
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: {
          ...player,
          politicalPower: player.politicalPower - PP_COSTS.boostIdeology,
          ideologySupport: nextSupport,
        },
      },
      events: prependEvent(state.events, {
        id: `evt_boost_${state.dayIndex}_${targetIdeology}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'info',
        title: `Sostegno a ${IDEOLOGY_FAMILY_LABELS[targetIdeology]}`,
        detail: `L'influenza politica di questa corrente aumenta del +12% nel Paese.`,
      }),
    };
  }

  if (actionType === 'stabilize_country') {
    if (player.politicalPower < PP_COSTS.stabilizeCountry) return state;
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: {
          ...player,
          politicalPower: player.politicalPower - PP_COSTS.stabilizeCountry,
          stability: Math.min(100, player.stability + 11),
        },
      },
      events: prependEvent(state.events, {
        id: `evt_stab_${state.dayIndex}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'success',
        title: 'Misure di coesione nazionale',
        detail: 'La stabilità interna sale del +11%, migliorando la resa industriale e politica.',
      }),
    };
  }

  if (actionType === 'war_propaganda') {
    if (player.politicalPower < PP_COSTS.warPropaganda) return state;
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: {
          ...player,
          politicalPower: player.politicalPower - PP_COSTS.warPropaganda,
          warSupport: Math.min(100, player.warSupport + 12),
        },
      },
      events: prependEvent(state.events, {
        id: `evt_ws_${state.dayIndex}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'warning',
        title: 'Discorso alla Nazione & Mobilitazione',
        detail: 'Il supporto bellico sale del +12%, aprendo leggi di coscrizione più estese.',
      }),
    };
  }

  if (actionType === 'regime_transition' && targetIdeology) {
    const share = player.ideologySupport[targetIdeology] ?? 0;
    if (
      targetIdeology === player.rulingIdeology ||
      share < 50 ||
      player.politicalPower < PP_COSTS.regimeTransition
    ) {
      return state;
    }
    const nextSub = defaultSubIdeologyForFamily(targetIdeology, state.era, player.slug);
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: {
          ...player,
          politicalPower: player.politicalPower - PP_COSTS.regimeTransition,
          rulingIdeology: targetIdeology,
          subIdeology: nextSub,
          stability: Math.max(25, player.stability - 8),
        },
      },
      events: prependEvent(state.events, {
        id: `evt_trans_${state.dayIndex}_${targetIdeology}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'success',
        title: `Transizione di Regime: ${getSubIdeologySpec(nextSub).name}`,
        detail: `Con oltre il 50% di consenso popolare, ${player.name} adotta un nuovo ordinamento ideologico.`,
      }),
    };
  }

  return state;
}

export const ADOPT_SUB_IDEOLOGY_PP_COST = PP_COSTS.adoptSubIdeology;

/**
 * Allows the player to proclaim/adopt ANY of the 42 specific political sub-ideologies
 * (all variants of Communism, Fascism, Nazism, Democracy, Theology/Theocracy, Monarchy, Anarchism, etc.).
 */
export function adoptSubIdeology(
  state: CampaignState,
  subIdeologyId: SubIdeologyId
): CampaignState {
  const player = state.nations[state.playerSlug];
  const spec = getSubIdeologySpec(subIdeologyId);
  if (!player || player.subIdeology === subIdeologyId) return state;
  if (player.politicalPower < ADOPT_SUB_IDEOLOGY_PP_COST) return state;

  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  const nextSupport = shiftIdeologySupport(player.ideologySupport, spec.parentFamily, 28);
  const updatedPlayer = recalcNationPower({
    ...player,
    politicalPower: Math.max(0, player.politicalPower - ADOPT_SUB_IDEOLOGY_PP_COST),
    rulingIdeology: spec.parentFamily,
    subIdeology: spec.id,
    ideologySupport: nextSupport,
    stability: Math.max(15, Math.min(100, player.stability + spec.stabilityShiftOnAdopt)),
    warSupport: Math.max(5, Math.min(100, player.warSupport + spec.warSupportShiftOnAdopt)),
  });

  return {
    ...state,
    nations: {
      ...state.nations,
      [player.slug]: updatedPlayer,
    },
    events: prependEvent(state.events, {
      id: `evt_subideo_${state.dayIndex}_${spec.id}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'success',
      title: `Dottrina di Stato: ${spec.name}`,
      detail: `${player.name} proclama ${spec.name} (${spec.summary})`,
    }),
  };
}

/**
 * Proclaims a Historical Empire (e.g. Impero Romano, Impero di Cartagine, Impero Bizantino, etc.)
 * during an active campaign once the player controls the required historical territories & capital.
 * Transforms the player's nation in place with its imperial name, title, ISO code, color, flag, and bonuses.
 */
export function formHistoricalEmpire(
  state: CampaignState,
  empireId: string
): CampaignState {
  const player = state.nations[state.playerSlug];
  if (!player) return state;

  const evaluations = evaluateFormableEmpiresForPlayer(
    state.provinces,
    state.playerSlug,
    player.formedEmpireIds ?? [],
    state.theater,
    state.customGeoBounds
  );
  const progress = evaluations.find((ev) => ev.empire.id === empireId);
  if (!progress || !progress.canForm) return state;

  const { empire, targetProvinceIds } = progress;
  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  const targetSet = new Set(targetProvinceIds);

  // Consolidate full ownership over any empire target provinces the player currently occupies in wartime
  const nextProvinces: Record<string, ProvinceTile> = { ...state.provinces };
  let provincesConsolidated = 0;
  for (const prov of Object.values(nextProvinces)) {
    if (targetSet.has(prov.id) && prov.controllerSlug === player.slug && prov.ownerSlug !== player.slug) {
      nextProvinces[prov.id] = {
        ...prov,
        ownerSlug: player.slug,
        controllerSlug: player.slug,
        isCapital: false,
      };
      provincesConsolidated++;
    }
  }
  if (provincesConsolidated > 0) {
    rebalanceNationProvinceValues(nextProvinces);
  }

  const prevName = player.name;
  const nextFormedIds = Array.from(new Set([...(player.formedEmpireIds ?? []), empire.id]));

  const upgraded = recalcNationPower({
    ...player,
    name: empire.name,
    stateTitle: empire.officialName,
    isoCode: empire.isoCode,
    mapColor: empire.mapColor,
    customFlag: { ...empire.flag },
    formedEmpireId: empire.id,
    formedEmpireIds: nextFormedIds,
    politicalPower: Math.min(2000, player.politicalPower + empire.bonuses.politicalPower),
    stability: Math.min(100, player.stability + empire.bonuses.stability),
    warSupport: Math.min(100, player.warSupport + empire.bonuses.warSupport),
    manpowerRateBonus: Number((player.manpowerRateBonus + empire.bonuses.manpowerRateBonus).toFixed(4)),
    civilianFactories: player.civilianFactories + empire.bonuses.civilianFactories,
    militaryFactories: player.militaryFactories + empire.bonuses.militaryFactories,
  });

  const boostedPower = Math.min(100, upgraded.powerScore + empire.bonuses.powerBonus);
  const finalPlayer: NationRuntimeState = {
    ...upgraded,
    powerScore: boostedPower,
    powerTier: getPowerTier(boostedPower),
    researchSlots: Math.max(upgraded.researchSlots, getResearchSlotsForPower(boostedPower)),
  };

  return {
    ...state,
    provinces: nextProvinces,
    nations: {
      ...state.nations,
      [player.slug]: finalPlayer,
    },
    events: prependEvent(state.events, {
      id: `evt_empire_${state.dayIndex}_${empire.id}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'success',
      title: `PROCLAMAZIONE IMPERIALE: ${empire.name.toUpperCase()}!`,
      detail: `${prevName} si trasforma ufficialmente in ${empire.officialName} (+${empire.bonuses.politicalPower} PP, +${empire.bonuses.stability}% Stabilità, +${(empire.bonuses.manpowerRateBonus * 100).toFixed(1)}% Leva, +${empire.bonuses.civilianFactories}C/+${empire.bonuses.militaryFactories}M Fabbriche).`,
    }),
  };
}

function targetSlugOrFallback(target: NationRuntimeState): string {
  return target.slug;
}

export function setWarStance(
  state: CampaignState,
  warId: string,
  stance: WarStance
): CampaignState {
  return {
    ...state,
    wars: state.wars.map((w) => (w.id === warId ? { ...w, attackerStance: stance } : w)),
  };
}

/**
 * Computes the player's (or any nation's) live daily Political Power gain.
 * Deliberately paced so PP is a genuine strategic resource scaled by Difficulty.
 */
export function computeDailyPoliticalPowerGain(
  state: CampaignState,
  nation: NationRuntimeState
): number {
  const subSpec = getSubIdeologySpec(nation.subIdeology);
  const rulingShare = nation.ideologySupport[nation.rulingIdeology] ?? 50;
  const raw =
    0.55 +
    (nation.stability / 100) * 0.42 +
    (rulingShare / 100) * 0.24 +
    subSpec.ppDailyBonus * 0.55 -
    (nation.activeFocus ? 0.32 : 0);
  const diffMult =
    nation.slug === state.playerSlug
      ? DIFFICULTY_CONFIGS[state.difficulty ?? 'normale'].playerPpMult
      : 1.0;
  return Number(Math.max(0.25, raw * diffMult).toFixed(2));
}

/**
 * Constructs warships & amphibious vessels at the player's coastal dockyards.
 */
export function buildNavalShips(state: CampaignState): CampaignState {
  const player = state.nations[state.playerSlug];
  if (!player || player.politicalPower < PP_COSTS.buildNavalShips) return state;
  const coastalProvs = getNationCoastalProvinces(state.provinces, player.slug);
  if (coastalProvs.length === 0) return state;

  const shipsBuilt = Math.max(2, Math.min(6, 2 + Math.floor((player.navalDockyards ?? 1) / 2)));
  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  const updatedPlayer: NationRuntimeState = recalcNationPower({
    ...player,
    politicalPower: Math.max(0, player.politicalPower - PP_COSTS.buildNavalShips),
    navalPower: (player.navalPower ?? 0) + shipsBuilt,
    navalDockyards: Math.min(12, (player.navalDockyards ?? 0) + 1),
  });

  return {
    ...state,
    nations: { ...state.nations, [player.slug]: updatedPlayer },
    events: prependEvent(state.events, {
      id: `evt_ship_${state.dayIndex}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'info',
      title: `Varo Navale: +${shipsBuilt} Navi da Guerra`,
      detail: `I cantieri costieri di ${player.name} hanno varato ${shipsBuilt} nuove unità navali (Flotta totale: ${updatedPlayer.navalPower}).`,
    }),
  };
}

/**
 * Checks whether the player can launch an amphibious naval invasion between two coastal provinces.
 */
export function canLaunchNavalInvasion(
  state: CampaignState,
  originProvinceId: string,
  targetProvinceId: string,
  divisions: number
): { allowed: boolean; reason?: string; shipsNeeded: number; transitDays: number } {
  const player = state.nations[state.playerSlug];
  const origin = state.provinces[originProvinceId];
  const target = state.provinces[targetProvinceId];
  const shipsNeeded = Math.max(2, divisions * 2);

  if (!player || !origin || !target) {
    return { allowed: false, reason: 'Seleziona un porto di partenza e una costa bersaglio', shipsNeeded, transitDays: 5 };
  }
  if (origin.controllerSlug !== player.slug) {
    return { allowed: false, reason: 'Il porto di partenza deve essere sotto il tuo controllo', shipsNeeded, transitDays: 5 };
  }
  if (!origin.isCoastal) {
    return { allowed: false, reason: `${origin.name} non ha sbocco sul mare`, shipsNeeded, transitDays: 5 };
  }
  if (!target.isCoastal) {
    return { allowed: false, reason: `${target.name} è una provincia interna senza costa`, shipsNeeded, transitDays: 5 };
  }
  if (!areNationsAtWar(state, player.slug, target.controllerSlug)) {
    return { allowed: false, reason: 'Devi essere in guerra con il controllore della costa bersaglio', shipsNeeded, transitDays: 5 };
  }
  const dist = Math.hypot(target.center[0] - origin.center[0], target.center[1] - origin.center[1]);
  const transitDays = Math.max(3, Math.min(11, Math.round(2.5 + dist / 45)));

  if (divisions < 1) {
    return { allowed: false, reason: 'Seleziona almeno 1 divisione da imbarcare', shipsNeeded, transitDays };
  }
  if ((player.navalPower ?? 0) < shipsNeeded) {
    return {
      allowed: false,
      reason: `Servono almeno ${shipsNeeded} navi per ${divisions} divisioni (flotta attuale: ${player.navalPower ?? 0})`,
      shipsNeeded,
      transitDays,
    };
  }
  if (player.politicalPower < PP_COSTS.navalInvasionLaunch) {
    return {
      allowed: false,
      reason: `Servono ${PP_COSTS.navalInvasionLaunch} PP per pianificare lo sbarco`,
      shipsNeeded,
      transitDays,
    };
  }
  const totalPlayerDivsOnMap = state.armies
    .filter((a) => a.ownerSlug === player.slug)
    .reduce((sum, a) => sum + a.divisions, 0);
  if (totalPlayerDivsOnMap <= divisions) {
    return {
      allowed: false,
      reason: 'Devi mantenere almeno 1 divisione a presidio del territorio nazionale',
      shipsNeeded,
      transitDays,
    };
  }
  return { allowed: true, shipsNeeded, transitDays };
}

/**
 * Launches a live Amphibious Naval Invasion order from a friendly coastal province to an enemy coastal province.
 */
export function launchNavalInvasion(
  state: CampaignState,
  originProvinceId: string,
  targetProvinceId: string,
  divisions: number
): CampaignState {
  const check = canLaunchNavalInvasion(state, originProvinceId, targetProvinceId, divisions);
  if (!check.allowed) return state;

  const player = state.nations[state.playerSlug];
  const origin = state.provinces[originProvinceId];
  const target = state.provinces[targetProvinceId];
  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);

  // Pull embarked divisions from army at origin first, then closest player armies
  let toEmbark = divisions;
  const playerArmies = state.armies
    .filter((a) => a.ownerSlug === player.slug)
    .sort((a, b) => {
      if (a.provinceId === originProvinceId && b.provinceId !== originProvinceId) return -1;
      if (b.provinceId === originProvinceId && a.provinceId !== originProvinceId) return 1;
      return b.divisions - a.divisions;
    });

  const deductedById = new Map<string, number>();
  for (const u of playerArmies) {
    if (toEmbark <= 0) break;
    const take = Math.min(toEmbark, Math.max(0, u.divisions - (playerArmies.length === 1 ? 1 : 0)));
    if (take > 0) {
      deductedById.set(u.id, take);
      toEmbark -= take;
    }
  }
  if (toEmbark > 0) return state;

  const nextArmies = state.armies
    .map((u) => {
      const taken = deductedById.get(u.id) ?? 0;
      return taken > 0 ? { ...u, divisions: u.divisions - taken } : u;
    })
    .filter((u) => u.divisions > 0);

  const newOrder: NavalInvasionOrder = {
    id: `nav_pl_${state.dayIndex}_${originProvinceId}_${targetProvinceId}`,
    ownerSlug: player.slug,
    targetSlug: target.controllerSlug,
    originProvinceId,
    targetProvinceId,
    divisions,
    shipsAssigned: Math.min(player.navalPower ?? check.shipsNeeded, Math.max(check.shipsNeeded, Math.round((player.navalPower ?? 0) * 0.65))),
    daysTotal: check.transitDays,
    daysRemaining: check.transitDays,
    status: 'preparing',
  };

  return {
    ...state,
    nations: {
      ...state.nations,
      [player.slug]: {
        ...player,
        politicalPower: Math.max(0, player.politicalPower - PP_COSTS.navalInvasionLaunch),
      },
    },
    armies: nextArmies,
    navalInvasions: [newOrder, ...(state.navalInvasions ?? [])],
    events: prependEvent(state.events, {
      id: `evt_nav_launch_${state.dayIndex}_${target.id}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'warning',
      title: `Sbarco Navale avviato verso ${target.name}`,
      detail: `${divisions} divisioni e ${newOrder.shipsAssigned} navi salpano da ${origin.name} verso ${target.name} (arrivo previsto in ${check.transitDays} giorni).`,
    }),
  };
}

/**
 * Uses the player's fleet to bombard an enemy coastal province, weakening enemy garrisons before an assault.
 */
export function coastalNavalBombardment(
  state: CampaignState,
  targetProvinceId: string
): CampaignState {
  const player = state.nations[state.playerSlug];
  const target = state.provinces[targetProvinceId];
  if (!player || !target || !target.isCoastal) return state;
  if (!areNationsAtWar(state, player.slug, target.controllerSlug)) return state;
  if ((player.navalPower ?? 0) < 3 || player.politicalPower < PP_COSTS.coastalBombardment) {
    return state;
  }

  const defNation = state.nations[target.controllerSlug];
  const orgDmg = Math.min(
    42,
    Math.max(18, Math.round(20 + ((player.navalPower ?? 0) / Math.max(2, (defNation?.navalPower ?? 2) + 2)) * 12))
  );
  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);

  let hitCount = 0;
  const nextArmies = state.armies.map((u) => {
    if (u.provinceId === target.id && areNationsAtWar(state, player.slug, u.ownerSlug)) {
      hitCount++;
      return { ...u, organization: Math.max(10, u.organization - orgDmg) };
    }
    return u;
  });

  return {
    ...state,
    nations: {
      ...state.nations,
      [player.slug]: {
        ...player,
        politicalPower: Math.max(0, player.politicalPower - PP_COSTS.coastalBombardment),
      },
    },
    armies: nextArmies,
    events: prependEvent(state.events, {
      id: `evt_bomb_${state.dayIndex}_${target.id}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'info',
      title: `Bombardamento Navale su ${target.name}`,
      detail:
        hitCount > 0
          ? `Le batterie della flotta colpiscono le guarnigioni nemiche a ${target.name} (-${orgDmg}% organizzazione).`
          : `Le corazzate bombardano le fortificazioni costiere di ${target.name} preparando lo sbarco.`,
    }),
  };
}

/**
 * Resolves the player's choice on an active Ideology Story Chapter modal.
 */
export function resolveIdeologyStoryChoice(
  state: CampaignState,
  choiceId: string
): CampaignState {
  const storyEvent = state.activeStoryEvent;
  if (!storyEvent) return state;
  const choice = findStoryChoice(storyEvent, choiceId);
  if (!choice) return state;

  const player = state.nations[state.playerSlug];
  if (!player) return state;

  const ef = choice.effects;
  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  let nextPlayer: NationRuntimeState = { ...player };
  const nextNations: Record<string, NationRuntimeState> = { ...state.nations };

  if (ef.politicalPower) {
    nextPlayer.politicalPower = Math.max(0, Math.min(2000, nextPlayer.politicalPower + ef.politicalPower));
  }
  if (ef.stability) {
    nextPlayer.stability = Math.max(10, Math.min(100, nextPlayer.stability + ef.stability));
  }
  if (ef.warSupport) {
    nextPlayer.warSupport = Math.max(5, Math.min(100, nextPlayer.warSupport + ef.warSupport));
  }
  if (ef.civilianFactories) nextPlayer.civilianFactories += ef.civilianFactories;
  if (ef.militaryFactories) nextPlayer.militaryFactories += ef.militaryFactories;
  if (ef.navalShips) {
    const hasCoast = getNationCoastalProvinces(state.provinces, player.slug).length > 0;
    if (hasCoast) {
      nextPlayer.navalPower = (nextPlayer.navalPower ?? 0) + ef.navalShips;
    } else {
      nextPlayer.politicalPower = Math.min(2000, nextPlayer.politicalPower + 25);
    }
  }
  if (ef.researchSpeedBonus) nextPlayer.researchSpeedBonus += ef.researchSpeedBonus;
  if (ef.militaryAttackBonus) nextPlayer.militaryAttackBonus += ef.militaryAttackBonus;
  if (ef.militaryDefenseBonus) nextPlayer.militaryDefenseBonus += ef.militaryDefenseBonus;
  if (ef.manpowerRateBonus) nextPlayer.manpowerRateBonus += ef.manpowerRateBonus;
  if (ef.ideologyShift) {
    nextPlayer.ideologySupport = shiftIdeologySupport(
      nextPlayer.ideologySupport,
      ef.ideologyShift.family,
      ef.ideologyShift.amount
    );
  }

  let nextArmies = state.armies;
  if (ef.freeDivisions && ef.freeDivisions > 0) {
    nextPlayer.divisions += ef.freeDivisions;
    let tempState = { ...state, armies: nextArmies };
    for (let i = 0; i < ef.freeDivisions; i++) {
      nextArmies = deployRecruitedDivisionToMap(tempState, player.slug);
      tempState = { ...tempState, armies: nextArmies };
    }
  }

  if (ef.relationsAllDelta) {
    for (const [slug, n] of Object.entries(nextNations)) {
      if (slug === player.slug || n.annexedBy) continue;
      nextNations[slug] = {
        ...n,
        relationsWithPlayer: Math.max(-100, Math.min(100, n.relationsWithPlayer + ef.relationsAllDelta)),
      };
    }
  }

  nextNations[player.slug] = recalcNationPower(nextPlayer);

  const logEntry: StoryLogEntry = {
    id: `${storyEvent.id}_${state.dayIndex}`,
    day: state.dayIndex,
    dateLabel,
    chapterRoman: storyEvent.chapterRoman,
    ideologyGroup: storyEvent.ideologyGroup,
    title: storyEvent.title,
    choiceLabel: choice.label,
    outcomeSummary: choice.outcomeSummary,
  };

  return {
    ...state,
    nations: nextNations,
    armies: nextArmies,
    activeStoryEvent: null,
    isSimPaused: false,
    completedStoryIds: Array.from(new Set([...(state.completedStoryIds ?? []), storyEvent.id])),
    storyChronicle: [logEntry, ...(state.storyChronicle ?? [])],
    events: prependEvent(state.events, {
      id: `evt_story_${state.dayIndex}_${storyEvent.id}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'success',
      title: `${storyEvent.chapterRoman}: ${storyEvent.title}`,
      detail: `Scelta: "${choice.label}" (${choice.outcomeSummary}).`,
    }),
  };
}

function applyFocusEffects(
  nation: NationRuntimeState,
  focus: FocusNode,
  hasCoast = true
): NationRuntimeState {
  let next = { ...nation };
  const ef = focus.effects;
  if (ef.politicalPower) next.politicalPower = Math.min(2000, next.politicalPower + ef.politicalPower);
  if (ef.stability) next.stability = Math.max(10, Math.min(100, next.stability + ef.stability));
  if (ef.warSupport) next.warSupport = Math.max(5, Math.min(100, next.warSupport + ef.warSupport));
  if (ef.ideologyShift) {
    next.ideologySupport = shiftIdeologySupport(
      next.ideologySupport,
      ef.ideologyShift.family,
      ef.ideologyShift.amount
    );
  }
  if (ef.setSubIdeology) {
    const subSpec = getSubIdeologySpec(ef.setSubIdeology);
    next.subIdeology = subSpec.id;
    next.rulingIdeology = subSpec.parentFamily;
  } else if (ef.setRulingIdeology) {
    next.rulingIdeology = ef.setRulingIdeology;
    next.subIdeology = defaultSubIdeologyForFamily(ef.setRulingIdeology, 'ww2', next.slug);
  }
  if (ef.civilianFactories) next.civilianFactories += ef.civilianFactories;
  if (ef.militaryFactories) next.militaryFactories += ef.militaryFactories;
  if (ef.infrastructure) next.infrastructure = Math.min(10, next.infrastructure + ef.infrastructure);
  if (ef.extraResearchSlot) next.researchSlots = Math.min(6, next.researchSlots + ef.extraResearchSlot);
  if (ef.researchSpeedBonus) next.researchSpeedBonus += ef.researchSpeedBonus;
  if (ef.manpowerRateBonus) next.manpowerRateBonus += ef.manpowerRateBonus;
  if (ef.justificationSpeedBonus) next.justificationSpeedBonus += ef.justificationSpeedBonus;
  if (ef.militaryAttackBonus) next.militaryAttackBonus += ef.militaryAttackBonus;
  if (ef.militaryDefenseBonus) next.militaryDefenseBonus += ef.militaryDefenseBonus;
  if (ef.freeDivisions) next.divisions += ef.freeDivisions;
  if (ef.navalShips && hasCoast) next.navalPower = (next.navalPower ?? 0) + ef.navalShips;
  if (ef.navalDockyards && hasCoast) {
    next.navalDockyards = Math.min(12, (next.navalDockyards ?? 0) + ef.navalDockyards);
  }
  if (ef.navalAttackBonus) {
    next.navalAttackBonus = Number(((next.navalAttackBonus ?? 0) + ef.navalAttackBonus).toFixed(3));
  }
  if (ef.autonomyDelta && next.puppetOf) {
    next.autonomyScore = clampAutonomyScore(getEffectiveAutonomyScore(next) + ef.autonomyDelta);
  }

  return recalcNationPower(next);
}

function applyTechEffects(nation: NationRuntimeState, tech: TechNode): NationRuntimeState {
  let next = { ...nation };
  const ef = tech.effects;
  if (ef.militaryAttack) next.militaryAttackBonus += ef.militaryAttack;
  if (ef.militaryDefense) next.militaryDefenseBonus += ef.militaryDefense;
  if (ef.industrialOutput) next.industrialOutputBonus += ef.industrialOutput;
  if (ef.researchSpeed) next.researchSpeedBonus += ef.researchSpeed;
  if (ef.manpowerEfficiency) next.casualtyReductionBonus += ef.manpowerEfficiency;
  if (ef.justificationSpeed) next.justificationSpeedBonus += ef.justificationSpeed;
  if (ef.stabilityBonus) next.stability = Math.min(100, next.stability + ef.stabilityBonus);
  if (ef.navalAttackBonus) {
    next.navalAttackBonus = Number(((next.navalAttackBonus ?? 0) + ef.navalAttackBonus).toFixed(3));
  }
  return recalcNationPower(next);
}

/**
 * Executes a political emancipation / freedom action when the player is a Puppet State.
 */
export function performPuppetSubjectAction(
  state: CampaignState,
  action: PuppetSubjectActionType
): CampaignState {
  const player = state.nations[state.playerSlug];
  if (!player || !player.puppetOf) return state;

  const overlordSlug = player.puppetOf;
  const overlord = state.nations[overlordSlug];
  const overlordName = overlord?.name || player.puppetOverlordName || overlordSlug;
  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  const currentAutonomy = getEffectiveAutonomyScore(player);

  if (action === 'claim_autonomy') {
    if (player.politicalPower < PP_COSTS.puppetClaimAutonomy) return state;
    const nextAutonomy = clampAutonomyScore(currentAutonomy + 16);
    const tier = getAutonomyTierSpec(nextAutonomy);
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: {
          ...player,
          politicalPower: player.politicalPower - PP_COSTS.puppetClaimAutonomy,
          autonomyScore: nextAutonomy,
          stability: Math.min(100, player.stability + 4),
        },
        ...(overlord
          ? {
              [overlordSlug]: {
                ...overlord,
                relationsWithPlayer: Math.max(-100, overlord.relationsWithPlayer - 8),
              },
            }
          : {}),
      },
      events: prependEvent(state.events, {
        id: `evt_pup_aut_${state.dayIndex}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'success',
        title: `Autonomia Rivendicata (${nextAutonomy}/100 · ${tier.shortLabel})`,
        detail: `${player.name} amplia il proprio autogoverno nei confronti di ${overlordName} (+16 Autonomia, +4% Stabilità).`,
      }),
    };
  }

  if (action === 'refuse_tribute') {
    if (player.refusingTribute || player.politicalPower < PP_COSTS.puppetRefuseTribute) return state;
    const nextAutonomy = clampAutonomyScore(currentAutonomy + 12);
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: {
          ...player,
          politicalPower: player.politicalPower - PP_COSTS.puppetRefuseTribute,
          refusingTribute: true,
          autonomyScore: nextAutonomy,
          civilianFactories: player.civilianFactories + 1,
        },
        ...(overlord
          ? {
              [overlordSlug]: {
                ...overlord,
                relationsWithPlayer: Math.max(-100, overlord.relationsWithPlayer - 22),
              },
            }
          : {}),
      },
      events: prependEvent(state.events, {
        id: `evt_pup_ref_${state.dayIndex}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'warning',
        title: `Tributi Rifiutati a ${overlordName}`,
        detail: `${player.name} sospende i tributi industriali verso ${overlordName} (+12 Autonomia, +1 Fabbrica Civile, autonomia in crescita giornaliera).`,
      }),
    };
  }

  if (action === 'raise_liberation_militia') {
    if (player.politicalPower < PP_COSTS.puppetRaiseMilitia) return state;
    const nextAutonomy = clampAutonomyScore(currentAutonomy + 10);
    let nextArmies = state.armies;
    let tmp = state;
    for (let i = 0; i < 2; i++) {
      nextArmies = deployRecruitedDivisionToMap(tmp, player.slug);
      tmp = { ...tmp, armies: nextArmies };
    }
    const updatedPlayer = recalcNationPower({
      ...player,
      politicalPower: player.politicalPower - PP_COSTS.puppetRaiseMilitia,
      autonomyScore: nextAutonomy,
      divisions: player.divisions + 2,
      warSupport: Math.min(100, player.warSupport + 8),
    });
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: updatedPlayer,
        ...(overlord
          ? {
              [overlordSlug]: {
                ...overlord,
                relationsWithPlayer: Math.max(-100, overlord.relationsWithPlayer - 14),
              },
            }
          : {}),
      },
      armies: nextArmies,
      events: prependEvent(state.events, {
        id: `evt_pup_mil_${state.dayIndex}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'success',
        title: 'Milizie Patriottiche Mobilitate (+2 Divisioni)',
        detail: `Nuove brigate nazionali si schierano per preparare l’emancipazione di ${player.name} (+10 Autonomia, +8% Supporto Bellico).`,
      }),
    };
  }

  if (action === 'request_independence') {
    if (
      !canPuppetRequestPeacefulIndependence(player) ||
      player.politicalPower < PP_COSTS.puppetRequestIndependence
    ) {
      return state;
    }
    const freedPlayer = recalcNationPower({
      ...player,
      politicalPower: player.politicalPower - PP_COSTS.puppetRequestIndependence,
      puppetOf: null,
      puppetOverlordName: null,
      autonomyScore: 100,
      refusingTribute: false,
      stability: Math.min(100, player.stability + 10),
    });
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: freedPlayer,
        ...(overlord
          ? {
              [overlordSlug]: {
                ...overlord,
                relationsWithPlayer: Math.max(-40, overlord.relationsWithPlayer - 15),
              },
            }
          : {}),
      },
      events: prependEvent(state.events, {
        id: `evt_pup_free_${state.dayIndex}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'success',
        title: `INDIPENDENZA PROCLAMATA: ${player.name.toUpperCase()} È LIBERA!`,
        detail: `Grazie all’alta autonomia raggiunta, ${player.name} ha negoziato la piena sovranità da ${overlordName} senza spargimento di sangue.`,
      }),
    };
  }

  if (action === 'war_of_liberation') {
    let nextArmies = state.armies;
    let tmp = state;
    for (let i = 0; i < 3; i++) {
      nextArmies = deployRecruitedDivisionToMap(tmp, player.slug);
      tmp = { ...tmp, armies: nextArmies };
    }
    const freedPlayer = recalcNationPower({
      ...player,
      puppetOf: null,
      puppetOverlordName: null,
      autonomyScore: 100,
      refusingTribute: false,
      divisions: player.divisions + 3,
      warSupport: Math.min(100, player.warSupport + 15),
    });
    let nextState: CampaignState = {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: freedPlayer,
      },
      armies: nextArmies,
      events: prependEvent(state.events, {
        id: `evt_pup_warlib_${state.dayIndex}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'war',
        title: `GUERRA DI LIBERAZIONE CONTRO ${overlordName.toUpperCase()}!`,
        detail: `${player.name} spezza le catene dello stato fantoccio e mobilita +3 divisioni patriottiche per conquistare la libertà sul campo!`,
      }),
    };
    if (overlord && !overlord.annexedBy && !isAtWarWith(nextState, player.slug, overlordSlug)) {
      nextState = declareWar(nextState, player.slug, overlordSlug, true);
    }
    return nextState;
  }

  return state;
}

/**
 * Executes a political management action by the Overlord (Padrone) on one of its Puppet States.
 */
export function performOverlordPuppetAction(
  state: CampaignState,
  puppetSlug: string,
  action: OverlordPuppetActionType
): CampaignState {
  const player = state.nations[state.playerSlug];
  const puppet = state.nations[puppetSlug];
  if (!player || !puppet || puppet.annexedBy || puppet.puppetOf !== player.slug) return state;

  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  const currentAutonomy = getEffectiveAutonomyScore(puppet);

  if (action === 'demand_tribute') {
    if (player.politicalPower < PP_COSTS.overlordDemandTribute) return state;
    const nextAutonomy = clampAutonomyScore(currentAutonomy - 6);
    const updatedPlayer = recalcNationPower({
      ...player,
      politicalPower: player.politicalPower - PP_COSTS.overlordDemandTribute,
      civilianFactories: player.civilianFactories + 2,
    });
    const updatedPuppet = recalcNationPower({
      ...puppet,
      tributeLevel: 'pesante',
      refusingTribute: false,
      autonomyScore: nextAutonomy,
      civilianFactories: Math.max(1, puppet.civilianFactories - 1),
      relationsWithPlayer: Math.max(-100, puppet.relationsWithPlayer - 18),
    });
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: updatedPlayer,
        [puppet.slug]: updatedPuppet,
      },
      events: prependEvent(state.events, {
        id: `evt_ov_trib_${state.dayIndex}_${puppet.slug}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'info',
        title: `Tributi Industriali da ${puppet.name}`,
        detail: `${puppet.name} versa quote industriali pesanti (+2 Fabbriche Civili, autonomia fantoccio a ${nextAutonomy}/100).`,
      }),
    };
  }

  if (action === 'levy_divisions') {
    if (player.politicalPower < PP_COSTS.overlordLevyDivisions) return state;
    const nextAutonomy = clampAutonomyScore(currentAutonomy - 5);
    let nextArmies = state.armies;
    let tmp = state;
    for (let i = 0; i < 2; i++) {
      nextArmies = deployRecruitedDivisionToMap(tmp, player.slug);
      tmp = { ...tmp, armies: nextArmies };
    }
    const updatedPlayer = recalcNationPower({
      ...player,
      politicalPower: player.politicalPower - PP_COSTS.overlordLevyDivisions,
      divisions: player.divisions + 2,
    });
    const updatedPuppet = recalcNationPower({
      ...puppet,
      autonomyScore: nextAutonomy,
      relationsWithPlayer: Math.max(-100, puppet.relationsWithPlayer - 12),
    });
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: updatedPlayer,
        [puppet.slug]: updatedPuppet,
      },
      armies: nextArmies,
      events: prependEvent(state.events, {
        id: `evt_ov_levy_${state.dayIndex}_${puppet.slug}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'success',
        title: `Leva Coloniale da ${puppet.name} (+2 Divisioni)`,
        detail: `Due divisioni ausiliarie vengono arruolate da ${puppet.name} e inquadrate nel tuo esercito.`,
      }),
    };
  }

  if (action === 'reduce_autonomy') {
    if (player.politicalPower < PP_COSTS.overlordReduceAutonomy) return state;
    const nextAutonomy = clampAutonomyScore(currentAutonomy - 18);
    const tier = getAutonomyTierSpec(nextAutonomy);
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: {
          ...player,
          politicalPower: player.politicalPower - PP_COSTS.overlordReduceAutonomy,
        },
        [puppet.slug]: {
          ...puppet,
          autonomyScore: nextAutonomy,
          relationsWithPlayer: Math.max(-100, puppet.relationsWithPlayer - 10),
        },
      },
      events: prependEvent(state.events, {
        id: `evt_ov_red_${state.dayIndex}_${puppet.slug}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'warning',
        title: `Centralizzazione di ${puppet.name} (${nextAutonomy}/100 · ${tier.shortLabel})`,
        detail: `L’autonomia di ${puppet.name} scende di -18 punti.${nextAutonomy <= 22 ? ' Ora lo stato fantoccio è pronto per l’annessione pacifica!' : ''}`,
      }),
    };
  }

  if (action === 'grant_autonomy') {
    if (player.politicalPower < PP_COSTS.overlordGrantAutonomy) return state;
    const nextAutonomy = clampAutonomyScore(currentAutonomy + 18);
    const tier = getAutonomyTierSpec(nextAutonomy);
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: {
          ...player,
          politicalPower: player.politicalPower - PP_COSTS.overlordGrantAutonomy,
          stability: Math.min(100, player.stability + 4),
        },
        [puppet.slug]: {
          ...puppet,
          tributeLevel: 'basso',
          autonomyScore: nextAutonomy,
          relationsWithPlayer: Math.min(100, puppet.relationsWithPlayer + 22),
        },
      },
      events: prependEvent(state.events, {
        id: `evt_ov_grt_${state.dayIndex}_${puppet.slug}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'success',
        title: `Concessione di Autonomia a ${puppet.name} (${nextAutonomy}/100 · ${tier.shortLabel})`,
        detail: `Le relazioni con ${puppet.name} migliorano (+22) e la stabilità interna sale (+4%).`,
      }),
    };
  }

  if (action === 'align_ideology') {
    if (player.politicalPower < PP_COSTS.overlordAlignIdeology) return state;
    const nextAutonomy = clampAutonomyScore(currentAutonomy - 8);
    return {
      ...state,
      nations: {
        ...state.nations,
        [player.slug]: {
          ...player,
          politicalPower: player.politicalPower - PP_COSTS.overlordAlignIdeology,
        },
        [puppet.slug]: {
          ...puppet,
          rulingIdeology: player.rulingIdeology,
          subIdeology: player.subIdeology,
          ideologySupport: shiftIdeologySupport(puppet.ideologySupport, player.rulingIdeology, 45),
          autonomyScore: nextAutonomy,
        },
      },
      events: prependEvent(state.events, {
        id: `evt_ov_align_${state.dayIndex}_${puppet.slug}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'info',
        title: `Allineamento Ideologico di ${puppet.name}`,
        detail: `Il governo di ${puppet.name} adotta la dottrina ${getSubIdeologySpec(player.subIdeology).name} (-8 Autonomia).`,
      }),
    };
  }

  if (action === 'annex_puppet') {
    if (
      !canOverlordAnnexPuppet(player, puppet) ||
      player.politicalPower < PP_COSTS.overlordAnnexPuppet
    ) {
      return state;
    }
    const nextProvinces: Record<string, ProvinceTile> = { ...state.provinces };
    for (const prov of Object.values(nextProvinces)) {
      if (prov.ownerSlug === puppet.slug) {
        nextProvinces[prov.id] = {
          ...prov,
          ownerSlug: player.slug,
          controllerSlug: player.slug,
          isCapital: false,
        };
      }
    }
    rebalanceNationProvinceValues(nextProvinces);
    const nextArmies = state.armies.filter((a) => a.ownerSlug !== puppet.slug);
    const updatedPlayer = recalcNationPower({
      ...player,
      politicalPower: player.politicalPower - PP_COSTS.overlordAnnexPuppet,
      civilianFactories: player.civilianFactories + Math.max(1, Math.round(puppet.civilianFactories * 0.8)),
      militaryFactories: player.militaryFactories + Math.max(1, Math.round(puppet.militaryFactories * 0.8)),
      population: player.population + Math.round(puppet.population * 0.65),
    });
    const annexedPuppet: NationRuntimeState = {
      ...puppet,
      annexedBy: player.slug,
      puppetOf: null,
      divisions: 0,
    };
    return {
      ...state,
      provinces: nextProvinces,
      armies: nextArmies,
      territoriesAnnexed: state.territoriesAnnexed + 1,
      nations: {
        ...state.nations,
        [player.slug]: updatedPlayer,
        [puppet.slug]: annexedPuppet,
      },
      events: prependEvent(state.events, {
        id: `evt_ov_annex_${state.dayIndex}_${puppet.slug}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'success',
        title: `Integrazione Completa: ${puppet.name} Annessa!`,
        detail: `Lo stato integrato di ${puppet.name} viene assorbito pacificamente nei confini di ${player.name} insieme a industrie e territori.`,
      }),
    };
  }

  if (action === 'release_puppet') {
    if (player.politicalPower < PP_COSTS.overlordReleasePuppet) return state;
    return {
      ...state,
      worldTension: Math.max(0, Number((state.worldTension - 4).toFixed(1))),
      nations: {
        ...state.nations,
        [player.slug]: {
          ...player,
          politicalPower: player.politicalPower - PP_COSTS.overlordReleasePuppet,
          stability: Math.min(100, player.stability + 6),
        },
        [puppet.slug]: {
          ...puppet,
          puppetOf: null,
          puppetOverlordName: null,
          autonomyScore: 100,
          refusingTribute: false,
          relationsWithPlayer: Math.min(100, puppet.relationsWithPlayer + 35),
        },
      },
      events: prependEvent(state.events, {
        id: `evt_ov_rel_${state.dayIndex}_${puppet.slug}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'success',
        title: `Indipendenza Concessa a ${puppet.name}`,
        detail: `${player.name} riconosce la piena sovranità di ${puppet.name} (+35 Relazioni, +6% Stabilità, -4% Tensione).`,
      }),
    };
  }

  return state;
}

/**
 * Fabricates a territorial claim on a specific border sub-tile (part of a region) of `targetSlug`.
 */
export function fabricateBorderClaim(
  state: CampaignState,
  targetSlug: string,
  preferredProvinceId?: string
): CampaignState {
  const player = state.nations[state.playerSlug];
  const target = state.nations[targetSlug];
  if (!player || !target || target.slug === player.slug || target.annexedBy) return state;
  if (player.politicalPower < PP_COSTS.fabricateBorderClaim) return state;

  const tile = pickBestBorderTileToFabricateClaim(state, player.slug, targetSlug, preferredProvinceId);
  if (!tile) return state;

  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  const newClaim: TerritorialClaim = {
    id: `clm_fab_${state.dayIndex}_${player.slug}_${tile.id}`,
    claimantSlug: player.slug,
    provinceId: tile.id,
    regionName: tile.regionName || tile.name,
    source: 'fabricated',
    reason: `Rivendicazione di confine su ${tile.name} (${tile.regionName || tile.name})`,
    createdDay: state.dayIndex,
  };

  return {
    ...state,
    worldTension: Math.min(100, Number((state.worldTension + 2).toFixed(1))),
    claims: [newClaim, ...(state.claims ?? [])],
    nations: {
      ...state.nations,
      [player.slug]: {
        ...player,
        politicalPower: player.politicalPower - PP_COSTS.fabricateBorderClaim,
      },
      [target.slug]: {
        ...target,
        relationsWithPlayer: Math.max(-100, target.relationsWithPlayer - 15),
      },
    },
    events: prependEvent(state.events, {
      id: `evt_clm_fab_${state.dayIndex}_${tile.id}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'warning',
      title: `Nuova Rivendicazione: ${tile.name} (${target.name})`,
      detail: `${player.name} rivendica ufficialmente il settore ${tile.name} nella regione ${tile.regionName || tile.name}. Giustificazione di guerra scontata (-35% tempo, -30% PP).`,
    }),
  };
}

/**
 * Demands ONLY the specific claimed sub-tiles from `targetSlug`.
 * If accepted, transfers just those partial-region tiles; if refused, grants immediate 45-day Casus Belli!
 */
export function demandClaimedTerritories(
  state: CampaignState,
  targetSlug: string,
  rng: () => number = Math.random
): CampaignState {
  const player = state.nations[state.playerSlug];
  const target = state.nations[targetSlug];
  if (!player || !target || target.slug === player.slug || target.annexedBy) return state;
  if (isAtWarWith(state, player.slug, targetSlug)) return state;
  if (player.politicalPower < PP_COSTS.demandClaimedTerritories) return state;

  const claimed = getActiveClaimsAgainst(state.claims, state.provinces, player.slug, targetSlug);
  if (claimed.length === 0) return state;

  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  const diffPenalty = DIFFICULTY_CONFIGS[state.difficulty ?? 'normale'].ultimatumResistancePenalty;
  const powerRatio = player.powerScore / Math.max(12, target.powerScore);
  const divRatio = player.divisions / Math.max(1, target.divisions);
  const targetOwnedCount = Object.values(state.provinces).filter((p) => p.ownerSlug === targetSlug).length;

  // Partial-region cession is more achievable than total annexation, yet still tough against strong states
  const rawChance =
    14 +
    (powerRatio - 1.1) * 28 +
    (divRatio - 1.1) * 12 -
    claimed.length * 7 -
    (target.powerScore >= 60 ? 22 : target.powerScore >= 40 ? 12 : 0) -
    diffPenalty;
  const acceptanceChance = Math.max(4, Math.min(72, Math.round(rawChance)));
  const accepted = rng() * 100 < acceptanceChance;

  if (accepted) {
    const nextProvinces: Record<string, ProvinceTile> = { ...state.provinces };
    const transferredNames: string[] = [];
    let remainingTargetTiles = targetOwnedCount;

    for (const c of claimed) {
      const prov = nextProvinces[c.provinceId];
      if (!prov || prov.ownerSlug !== targetSlug) continue;
      // Preserve at least 1 tile if target had multiple tiles, so partial claims don't silently full-annex
      if (remainingTargetTiles <= 1 && targetOwnedCount > 1) break;
      nextProvinces[prov.id] = {
        ...prov,
        ownerSlug: player.slug,
        controllerSlug: player.slug,
        isCapital: false,
      };
      transferredNames.push(prov.name);
      remainingTargetTiles--;
    }

    // Ensure target still has a capital if it still owns provinces
    const targetLeft = Object.values(nextProvinces).filter((p) => p.ownerSlug === targetSlug);
    if (targetLeft.length > 0 && !targetLeft.some((p) => p.isCapital)) {
      targetLeft.sort((a, b) => b.victoryPoints - a.victoryPoints);
      nextProvinces[targetLeft[0].id] = { ...targetLeft[0], isCapital: true };
    }
    rebalanceNationProvinceValues(nextProvinces);

    const updatedPlayer = recalcNationPower({
      ...player,
      politicalPower: player.politicalPower - PP_COSTS.demandClaimedTerritories,
      civilianFactories: player.civilianFactories + 1,
    });
    const updatedTarget = recalcNationPower({
      ...target,
      annexedBy: targetLeft.length === 0 ? player.slug : target.annexedBy,
      relationsWithPlayer: Math.max(-100, target.relationsWithPlayer - 35),
    });

    return {
      ...state,
      worldTension: Math.min(100, Number((state.worldTension + 5).toFixed(1))),
      provinces: nextProvinces,
      nations: {
        ...state.nations,
        [player.slug]: updatedPlayer,
        [target.slug]: updatedTarget,
      },
      events: prependEvent(state.events, {
        id: `evt_clm_acc_${state.dayIndex}_${targetSlug}`,
        day: state.dayIndex,
        dateLabel,
        tone: 'success',
        title: `${target.name} Cede i Territori Rivendicati!`,
        detail: `Sotto pressione diplomatica (${acceptanceChance}%), ${target.name} ha ceduto ${transferredNames.join(', ')} a ${player.name}.`,
      }),
    };
  }

  // Refused: grant immediate Casus Belli!
  return {
    ...state,
    worldTension: Math.min(100, Number((state.worldTension + 4).toFixed(1))),
    nations: {
      ...state.nations,
      [player.slug]: {
        ...player,
        politicalPower: player.politicalPower - PP_COSTS.demandClaimedTerritories,
        casusBelliTargets: {
          ...player.casusBelliTargets,
          [targetSlug]: 45,
        },
      },
      [target.slug]: {
        ...target,
        relationsWithPlayer: Math.max(-100, target.relationsWithPlayer - 30),
      },
    },
    events: prependEvent(state.events, {
      id: `evt_clm_rej_${state.dayIndex}_${targetSlug}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'war',
      title: `${target.name} Respinge le Rivendicazioni!`,
      detail: `${target.name} rifiuta di cedere i settori rivendicati (probabilità ${acceptanceChance}%). Hai ottenuto un Casus Belli immediato valido 45 giorni!`,
    }),
  };
}

/**
 * Allows the player to peacefully cede specific sub-tiles claimed by `claimantSlug`
 * to defuse tensions, improve relations, and gain stability/PP.
 */
export function cedeClaimedTerritories(
  state: CampaignState,
  claimantSlug: string
): CampaignState {
  const player = state.nations[state.playerSlug];
  const claimant = state.nations[claimantSlug];
  if (!player || !claimant || claimant.annexedBy || claimant.slug === player.slug) return state;

  const foreignClaims = getActiveClaimsAgainst(state.claims, state.provinces, claimantSlug, player.slug);
  if (foreignClaims.length === 0) return state;

  const playerProvs = Object.values(state.provinces).filter((p) => p.ownerSlug === player.slug);
  if (playerProvs.length <= 1) return state;

  const nextProvinces: Record<string, ProvinceTile> = { ...state.provinces };
  const cededNames: string[] = [];
  let remainingPlayerTiles = playerProvs.length;

  for (const c of foreignClaims) {
    if (remainingPlayerTiles <= 1) break;
    const prov = nextProvinces[c.provinceId];
    if (!prov || prov.ownerSlug !== player.slug || prov.isCapital) continue;
    nextProvinces[prov.id] = {
      ...prov,
      ownerSlug: claimantSlug,
      controllerSlug: claimantSlug,
      isCapital: false,
    };
    cededNames.push(prov.name);
    remainingPlayerTiles--;
  }

  if (cededNames.length === 0) return state;
  rebalanceNationProvinceValues(nextProvinces);

  const dateLabel = formatCampaignDate(state.startYear, state.startMonth, state.startDay, state.dayIndex);
  return {
    ...state,
    worldTension: Math.max(0, Number((state.worldTension - 4).toFixed(1))),
    provinces: nextProvinces,
    nations: {
      ...state.nations,
      [player.slug]: {
        ...player,
        politicalPower: Math.min(2000, player.politicalPower + 35),
        stability: Math.min(100, player.stability + 4),
      },
      [claimantSlug]: {
        ...claimant,
        relationsWithPlayer: Math.min(100, claimant.relationsWithPlayer + 40),
      },
    },
    events: prependEvent(state.events, {
      id: `evt_clm_cede_${state.dayIndex}_${claimantSlug}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'info',
      title: `Accordo di Confine con ${claimant.name}`,
      detail: `${player.name} cede pacificamente ${cededNames.join(', ')} a ${claimant.name} (+40 Relazioni, +35 PP, -4% Tensione).`,
    }),
  };
}

/**
 * Advances the grand strategy simulation by 1 in-game day.
 * Pure & deterministic when given a seeded `rng`.
 */
export function advanceCampaignDay(
  prev: CampaignState,
  rng: () => number = Math.random
): CampaignState {
  if (prev.phase !== 'playing') return prev;
  // Pause simulation while player must answer an urgent incoming CPU ultimatum or Ideology Story chapter
  if (prev.pendingIncomingUltimatum || prev.activeStoryEvent) return prev;

  const dayIndex = prev.dayIndex + 1;
  const dateLabel = formatCampaignDate(prev.startYear, prev.startMonth, prev.startDay, dayIndex);
  const nations: Record<string, NationRuntimeState> = { ...prev.nations };
  const events: CampaignEvent[] = [...prev.events];
  let armies = prev.armies;
  let warsWon = prev.warsWon;
  let territoriesAnnexed = prev.territoriesAnnexed;
  let phase = prev.phase;
  let endSnapshot = prev.endSnapshot;
  let worldTension = prev.worldTension;

  // 1. Player daily progression
  let player = { ...nations[prev.playerSlug] };
  const playerSubSpec = getSubIdeologySpec(player.subIdeology);
  const dailyPP = computeDailyPoliticalPowerGain(prev, player);
  player.politicalPower = Math.min(2000, Number((player.politicalPower + dailyPP).toFixed(2)));

  // Gradual manpower mobilization toward target conscription law rate + sub-ideology doctrine bonus
  const law = CONSCRIPTION_LAW_BY_ID[player.conscriptionLaw];
  const targetRate = Math.max(0.005, Math.min(0.34, law.rate + player.manpowerRateBonus + playerSubSpec.recruitableBonus));
  if (player.mobilizedRate < targetRate) {
    player.mobilizedRate = Math.min(targetRate, player.mobilizedRate + law.mobilizationSpeedPerDay);
  } else if (player.mobilizedRate > targetRate) {
    player.mobilizedRate = Math.max(targetRate, player.mobilizedRate - 0.0012);
  }

  // Passive daily autonomy drift for player if puppet
  if (player.puppetOf) {
    const drift = computeDailyAutonomyDrift(player);
    if (drift !== 0) {
      player.autonomyScore = Math.max(
        0,
        Math.min(100, Number(((player.autonomyScore ?? 45) + drift).toFixed(2)))
      );
    }
  }

  let claims = prev.claims ?? [];
  let pendingLiberationOverlordSlug: string | null = null;

  // Active Focus progress
  if (player.activeFocus) {
    const nextProgress = player.activeFocus.daysProgress + 1;
    if (nextProgress >= player.activeFocus.daysTotal) {
      const focusNode = prev.playerFocusTree.find((f) => f.id === player.activeFocus?.focusId);
      if (focusNode) {
        player.completedFocusIds = [...player.completedFocusIds, focusNode.id];
        player.activeFocus = null;
        const playerHasCoast = getNationCoastalProvinces(prev.provinces, player.slug).length > 0;
        const prevOverlordSlug = player.puppetOf;
        player = applyFocusEffects(player, focusNode, playerHasCoast);
        if (focusNode.effects.freeDivisions && focusNode.effects.freeDivisions > 0) {
          let tmp = { ...prev, armies };
          for (let k = 0; k < focusNode.effects.freeDivisions; k++) {
            armies = deployRecruitedDivisionToMap(tmp, player.slug);
            tmp = { ...tmp, armies };
          }
        }

        // Handle Focus-Tree Territorial Claims generation!
        if (
          focusNode.effects.grantHistoricalClaims ||
          (focusNode.effects.grantBorderClaimsCount && focusNode.effects.grantBorderClaimsCount > 0)
        ) {
          const newClaims = generateFocusTerritorialClaims(
            { ...prev, claims, nations: { ...nations, [player.slug]: player } },
            player.slug,
            {
              historicalFirst: Boolean(focusNode.effects.grantHistoricalClaims),
              count: focusNode.effects.grantBorderClaimsCount ?? 2,
              reason: `Focus: ${focusNode.title}`,
            }
          );
          if (newClaims.length > 0) {
            claims = [...newClaims, ...claims];
          }
        }

        // Handle Overlord Puppet Loyalty bonus from Focus!
        if (focusNode.effects.puppetLoyaltyBonus && focusNode.effects.puppetLoyaltyBonus > 0) {
          for (const [slug, n] of Object.entries(nations)) {
            if (!n.annexedBy && n.puppetOf === player.slug) {
              nations[slug] = {
                ...n,
                autonomyScore: clampAutonomyScore(
                  getEffectiveAutonomyScore(n) - focusNode.effects.puppetLoyaltyBonus
                ),
              };
            }
          }
        }

        // Handle Independence declaration from Freedom Focus Tree apex!
        if (focusNode.effects.declareIndependence && prevOverlordSlug) {
          player = {
            ...player,
            puppetOf: null,
            puppetOverlordName: null,
            autonomyScore: 100,
            refusingTribute: false,
          };
          // Armed insurrection focus starts War of Liberation against former overlord
          if (focusNode.id === 'lib_armed_3') {
            pendingLiberationOverlordSlug = prevOverlordSlug;
          }
        }

        events.unshift({
          id: `evt_foc_${dayIndex}_${focusNode.id}`,
          day: dayIndex,
          dateLabel,
          tone: 'success',
          title: `Focus completato: ${focusNode.title}`,
          detail: focusNode.description,
        });
      }
    } else {
      player.activeFocus = { ...player.activeFocus, daysProgress: nextProgress };
    }
  }

  // Active Research slots progress
  if (player.activeResearch.length > 0) {
    const stillActive = [];
    for (const slot of player.activeResearch) {
      const nextP = slot.daysProgress + 1;
      if (nextP >= slot.daysTotal) {
        const techNode = prev.techTree.find((t) => t.id === slot.techId);
        if (techNode) {
          player.completedTechIds = [...player.completedTechIds, techNode.id];
          player = applyTechEffects(player, techNode);
          events.unshift({
            id: `evt_tech_${dayIndex}_${techNode.id}`,
            day: dayIndex,
            dateLabel,
            tone: 'success',
            title: `Ricerca completata: ${techNode.title}`,
            detail: `Nuove capacità ${techNode.domain === 'military' ? 'militari' : techNode.domain === 'industrial' ? 'industriali' : 'scientifiche'} integrate.`,
          });
        }
      } else {
        stillActive.push({ ...slot, daysProgress: nextP });
      }
    }
    player.activeResearch = stillActive;
  }

  // War Justifications countdown
  if (player.justificationsSent.length > 0) {
    const nextJustifications = [];
    for (const j of player.justificationsSent) {
      if (j.status === 'in_progress') {
        const rem = j.daysRemaining - 1;
        if (rem <= 0) {
          const targetName = nations[j.targetSlug]?.name ?? j.targetSlug;
          nextJustifications.push({ ...j, daysRemaining: 0, status: 'ready' as const });
          events.unshift({
            id: `evt_jready_${dayIndex}_${j.targetSlug}`,
            day: dayIndex,
            dateLabel,
            tone: 'warning',
            title: `Casus Belli pronto contro ${targetName}`,
            detail: `La giustificazione è completata: puoi dichiarare guerra a ${targetName} entro 60 giorni.`,
          });
        } else {
          nextJustifications.push({ ...j, daysRemaining: rem });
        }
      } else {
        const exp = j.readyExpiresInDays - 1;
        if (exp > 0) {
          nextJustifications.push({ ...j, readyExpiresInDays: exp });
        }
      }
    }
    player.justificationsSent = nextJustifications;
  }

  // Decay Casus Belli from rejected ultimatums
  const nextCasus: Record<string, number> = {};
  for (const [slug, daysLeft] of Object.entries(player.casusBelliTargets)) {
    if (daysLeft - 1 > 0) nextCasus[slug] = daysLeft - 1;
  }
  player.casusBelliTargets = nextCasus;

  nations[player.slug] = player;

  // 2. Process pending Player -> CPU Ultimatums
  let nextState: CampaignState = {
    ...prev,
    dayIndex,
    worldTension,
    nations,
    armies,
    claims,
    events: events.slice(0, 40),
    warsWon,
    territoriesAnnexed,
    phase,
    endSnapshot,
  };

  if (
    pendingLiberationOverlordSlug &&
    nextState.nations[pendingLiberationOverlordSlug] &&
    !nextState.nations[pendingLiberationOverlordSlug].annexedBy &&
    !isAtWarWith(nextState, nextState.playerSlug, pendingLiberationOverlordSlug)
  ) {
    nextState = declareWar(nextState, nextState.playerSlug, pendingLiberationOverlordSlug, true);
  }

  const resolvedUltimatums: Ultimatum[] = [];
  for (const u of prev.ultimatums) {
    if (u.status !== 'pending' || u.targetSlug === prev.playerSlug) {
      resolvedUltimatums.push(u);
      continue;
    }
    const rem = u.daysRemaining - 1;
    if (rem > 0) {
      resolvedUltimatums.push({ ...u, daysRemaining: rem });
      continue;
    }
    // CPU decides based on acceptanceChance
    const roll = rng() * 100;
    const accepted = roll < u.acceptanceChance;
    const updatedUlt: Ultimatum = {
      ...u,
      daysRemaining: 0,
      status: accepted ? 'accepted' : 'rejected',
    };
    resolvedUltimatums.push(updatedUlt);

    if (accepted) {
      nextState = applyAcceptedUltimatum(nextState, updatedUlt);
    } else {
      const target = nextState.nations[u.targetSlug];
      const sender = nextState.nations[u.senderSlug];
      if (target && sender) {
        const updatedSender: NationRuntimeState = {
          ...sender,
          casusBelliTargets: {
            ...sender.casusBelliTargets,
            [target.slug]: 45,
          },
        };
        nextState = {
          ...nextState,
          nations: { ...nextState.nations, [sender.slug]: updatedSender },
          events: prependEvent(nextState.events, {
            id: `evt_ult_rej_${dayIndex}_${target.slug}`,
            day: dayIndex,
            dateLabel,
            tone: 'war',
            title: `${target.name} ha RIFIUTATO l'ultimatum!`,
            detail: `Hai ottenuto un Casus Belli immediato contro ${target.name} valido per 45 giorni: puoi dichiarare guerra subito.`,
          }),
        };
      }
    }
  }
  nextState = { ...nextState, ultimatums: resolvedUltimatums };

  // 2b. Strategic CPU AI Growth (Research, Division Recruitment, Naval Shipbuilding & War Mobilization)
  const diffCfg = DIFFICULTY_CONFIGS[nextState.difficulty ?? 'normale'];
  if (dayIndex > 0 && dayIndex % diffCfg.cpuGrowthIntervalDays === 0) {
    const updatedNations = { ...nextState.nations };
    let updatedArmies = nextState.armies;
    for (const nation of Object.values(updatedNations)) {
      if (nation.slug === nextState.playerSlug || nation.annexedBy) continue;
      let cpu = { ...nation };
      const cpuAtWar = isNationAtWar(nextState, cpu.slug);

      // 1. CPU completes eligible technologies gradually
      if (rng() < 0.32 * diffCfg.cpuAggressionMult) {
        const availableTech = nextState.techTree.find(
          (t) =>
            !cpu.completedTechIds.includes(t.id) &&
            cpu.powerScore >= t.minPowerRequired &&
            t.prerequisites.every((p) => cpu.completedTechIds.includes(p))
        );
        if (availableTech) {
          cpu.completedTechIds = [...cpu.completedTechIds, availableTech.id];
          cpu = applyTechEffects(cpu, availableTech);
        }
      }

      // 2. CPU recruits divisions when it has manpower & capacity (prioritized when at war!)
      const maxCpuDivs = Math.min(72, Math.max(6, Math.round(cpu.powerScore * 0.68) + (cpuAtWar ? 8 : 0)));
      const mp = computeRecruitableManpower(cpu);
      if (
        cpu.divisions < maxCpuDivs &&
        mp.availableManpower >= DIVISION_MANPOWER_COST &&
        rng() < (cpuAtWar ? 0.55 : 0.22) * diffCfg.cpuAggressionMult
      ) {
        cpu.divisions += 1;
        updatedArmies = deployRecruitedDivisionToMap({ ...nextState, armies: updatedArmies }, cpu.slug);
      }

      // 3. Coastal CPU builds ships to contest sea lanes
      if ((cpu.navalDockyards ?? 0) > 0 && (cpu.navalPower ?? 0) < 42 && rng() < 0.25 * diffCfg.cpuAggressionMult) {
        cpu.navalPower = (cpu.navalPower ?? 0) + 1;
      }

      // 4. Wartime mobilization of war support & conscription
      if (cpuAtWar) {
        cpu.warSupport = Math.min(100, cpu.warSupport + 2);
        if (cpu.conscriptionLaw === 'volunteer_only') {
          cpu.conscriptionLaw = 'limited_conscription';
          cpu.mobilizedRate = Math.max(cpu.mobilizedRate, 0.025);
        } else if (cpu.conscriptionLaw === 'limited_conscription' && cpu.warSupport >= 45) {
          cpu.conscriptionLaw = 'extensive_conscription';
          cpu.mobilizedRate = Math.max(cpu.mobilizedRate, 0.05);
        }
      }

      updatedNations[cpu.slug] = recalcNationPower(cpu);
    }
    nextState = { ...nextState, nations: updatedNations, armies: updatedArmies };
  }

  // 3. Physical Province Troop Movement, Tactical Battles, Naval Invasions, Tile Conquest & Peace Conference!
  const currentYear = new Date(
    Date.UTC(nextState.startYear, nextState.startMonth - 1, nextState.startDay + dayIndex)
  ).getUTCFullYear();
  nextState = simulateDailyWarfareAndTroops(
    nextState,
    dateLabel,
    currentYear,
    rng,
    recalcNationPower
  );

  // 4. Rare, Geopolitically Sensible CPU -> Player Ultimatum check (scaled by Difficulty)
  const recentCpuUltimatum = nextState.ultimatums.some(
    (u) => u.targetSlug === nextState.playerSlug && dayIndex - u.createdDay < 150
  );
  if (
    nextState.phase === 'playing' &&
    dayIndex >= 65 &&
    dayIndex % 90 === 0 &&
    !nextState.pendingIncomingUltimatum &&
    !recentCpuUltimatum
  ) {
    const currentPlayer = nextState.nations[nextState.playerSlug];
    const scoredAggressors = Object.values(nextState.nations)
      .map((n) => ({
        nation: n,
        score: scoreCpuUltimatumTarget(nextState, n, currentPlayer),
      }))
      .filter((entry) => entry.score > 0);

    const hasFlashpoint = scoredAggressors.some((e) => e.score >= 100);
    const baseTriggerChance = hasFlashpoint
      ? nextState.worldTension >= 40
        ? 0.28
        : 0.2
      : nextState.worldTension >= 55
        ? 0.16
        : 0.1;
    const triggerChance = Math.min(0.45, baseTriggerChance * diffCfg.cpuAggressionMult);

    if (scoredAggressors.length > 0 && rng() < triggerChance) {
      const totalWeight = scoredAggressors.reduce((acc, e) => acc + e.score, 0);
      let roll = rng() * totalWeight;
      let aggressor = scoredAggressors[0].nation;
      for (const entry of scoredAggressors) {
        roll -= entry.score;
        if (roll <= 0) {
          aggressor = entry.nation;
          break;
        }
      }

      const demandType: UltimatumDemandType =
        aggressor.powerScore > currentPlayer.powerScore + 22 ? 'cambio_regime' : 'territorio';
      const { chance, factors } = calculateUltimatumAcceptance(
        aggressor,
        currentPlayer,
        demandType,
        nextState.difficulty ?? 'normale'
      );
      const incoming: Ultimatum = {
        id: `ult_cpu_${aggressor.slug}_${currentPlayer.slug}_${dayIndex}`,
        senderSlug: aggressor.slug,
        targetSlug: currentPlayer.slug,
        demandType,
        daysRemaining: 1,
        acceptanceChance: chance,
        status: 'pending',
        factors,
        createdDay: dayIndex,
      };
      nextState.pendingIncomingUltimatum = incoming;
      nextState.ultimatums = [incoming, ...nextState.ultimatums];
      nextState.events = prependEvent(nextState.events, {
        id: `evt_cpu_ult_${dayIndex}_${aggressor.slug}`,
        day: dayIndex,
        dateLabel,
        tone: 'war',
        title: `ULTIMATUM RICEVUTO DA ${aggressor.name.toUpperCase()}!`,
        detail: `${aggressor.name} intima ${demandType === 'territorio' ? 'cessioni territoriali e tributi' : 'un cambio di regime'}. Accetta o respingi per entrare in guerra.`,
      });
    }
  }

  // 5. Ideology-Driven Narrative Story Event check!
  if (
    nextState.phase === 'playing' &&
    !nextState.pendingIncomingUltimatum &&
    !nextState.peaceConference &&
    !nextState.activeStoryEvent
  ) {
    const nextStory = checkNextIdeologyStoryEvent(nextState);
    if (nextStory) {
      nextState = {
        ...nextState,
        activeStoryEvent: nextStory,
        isSimPaused: true,
      };
    }
  }

  return nextState;
}
