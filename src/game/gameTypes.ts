import { EraId, IdeologyFamily, RegionId } from '../data/types';
import type { SubIdeologyId } from './ideologySystem';

export type GamePhase = 'title' | 'playing' | 'paused' | 'victory' | 'defeat';

export type GameDifficulty = 'recluta' | 'normale' | 'veterano' | 'elite';

export interface DifficultyConfig {
  id: GameDifficulty;
  label: string;
  shortLabel: string;
  description: string;
  playerPpMult: number;
  cpuCombatMult: number;
  cpuOrgRecoveryBonus: number;
  cpuGrowthIntervalDays: number;
  cpuAggressionMult: number;
  ultimatumResistancePenalty: number; // subtracted from player ultimatum acceptance %
}

export const DIFFICULTY_CONFIGS: Record<GameDifficulty, DifficultyConfig> = {
  recluta: {
    id: 'recluta',
    label: 'Recluta',
    shortLabel: 'Recluta',
    description: 'Più Potere Politico (+25%), IA prudente, combattimenti più favorevoli.',
    playerPpMult: 1.25,
    cpuCombatMult: 0.85,
    cpuOrgRecoveryBonus: 0,
    cpuGrowthIntervalDays: 42,
    cpuAggressionMult: 0.7,
    ultimatumResistancePenalty: -6,
  },
  normale: {
    id: 'normale',
    label: 'Normale',
    shortLabel: 'Normale',
    description: 'Equilibrio strategico standard tra economia, diplomazia e IA.',
    playerPpMult: 1.0,
    cpuCombatMult: 1.0,
    cpuOrgRecoveryBonus: 1,
    cpuGrowthIntervalDays: 28,
    cpuAggressionMult: 1.0,
    ultimatumResistancePenalty: 0,
  },
  veterano: {
    id: 'veterano',
    label: 'Veterano',
    shortLabel: 'Veterano',
    description: 'PP più scarso (-18%), IA attiva su ricerca, flotta e difese (+15% combattimento).',
    playerPpMult: 0.82,
    cpuCombatMult: 1.15,
    cpuOrgRecoveryBonus: 2,
    cpuGrowthIntervalDays: 20,
    cpuAggressionMult: 1.25,
    ultimatumResistancePenalty: 10,
  },
  elite: {
    id: 'elite',
    label: 'Élite',
    shortLabel: 'Élite',
    description: 'Sfida estrema: PP ristretto (-30%), IA spietata (+30% forza), ultimatum quasi impossibili.',
    playerPpMult: 0.7,
    cpuCombatMult: 1.3,
    cpuOrgRecoveryBonus: 3,
    cpuGrowthIntervalDays: 14,
    cpuAggressionMult: 1.5,
    ultimatumResistancePenalty: 18,
  },
};

export const DIFFICULTY_LIST: DifficultyConfig[] = [
  DIFFICULTY_CONFIGS.recluta,
  DIFFICULTY_CONFIGS.normale,
  DIFFICULTY_CONFIGS.veterano,
  DIFFICULTY_CONFIGS.elite,
];

export const PP_COSTS = {
  recruitDivision: 25,
  improveRelations: 35,
  propagandaRuling: 65,
  boostIdeology: 75,
  stabilizeCountry: 80,
  warPropaganda: 80,
  regimeTransition: 120,
  adoptSubIdeology: 110,
  ultimatumTerritorio: 75,
  ultimatumCambioRegime: 105,
  ultimatumAnnessione: 140,
  buildNavalShips: 45,
  navalInvasionLaunch: 30,
  coastalBombardment: 20,
  puppetClaimAutonomy: 45,
  puppetRefuseTribute: 35,
  puppetRaiseMilitia: 50,
  puppetRequestIndependence: 85,
  overlordDemandTribute: 30,
  overlordLevyDivisions: 45,
  overlordReduceAutonomy: 50,
  overlordGrantAutonomy: 25,
  overlordAlignIdeology: 55,
  overlordAnnexPuppet: 110,
  overlordReleasePuppet: 20,
  fabricateBorderClaim: 55,
  demandClaimedTerritories: 45,
} as const;

export type PowerTier =
  | 'superpotenza'
  | 'grande_potenza'
  | 'potenza_regionale'
  | 'stato_medio'
  | 'stato_minore';

export type TerritorialPositioning =
  | 'confine_diretto'
  | 'stessa_subregione'
  | 'stessa_regione'
  | 'intercontinentale';

export type ConscriptionLawId =
  | 'disarmed'
  | 'volunteer_only'
  | 'limited_conscription'
  | 'extensive_conscription'
  | 'service_by_requirement'
  | 'all_adults_serve'
  | 'scraping_the_barrel';

export type FocusCategory = 'political' | 'industrial' | 'freedom';

export type TechDomain = 'military' | 'industrial' | 'scientific';

export type UltimatumDemandType = 'territorio' | 'cambio_regime' | 'annessione';

export type WarStance = 'offensiva' | 'difensiva' | 'blitz';

export type PoliticalActionType =
  | 'propaganda_ruling'
  | 'boost_ideology'
  | 'stabilize_country'
  | 'war_propaganda'
  | 'regime_transition'
  | 'improve_relations';

export type AutonomyTier =
  | 'stato_integrato'
  | 'protettorato'
  | 'stato_fantoccio'
  | 'dominio_autonomo';

export type PuppetTributeLevel = 'basso' | 'normale' | 'pesante';

export type PuppetSubjectActionType =
  | 'claim_autonomy'
  | 'refuse_tribute'
  | 'raise_liberation_militia'
  | 'request_independence'
  | 'war_of_liberation';

export type OverlordPuppetActionType =
  | 'demand_tribute'
  | 'levy_divisions'
  | 'reduce_autonomy'
  | 'grant_autonomy'
  | 'align_ideology'
  | 'annex_puppet'
  | 'release_puppet';

export type ClaimSource = 'historical' | 'focus' | 'fabricated';

export interface TerritorialClaim {
  id: string;
  claimantSlug: string;
  provinceId: string;
  regionName: string;
  source: ClaimSource;
  reason: string;
  createdDay: number;
}

export type MapLensMode = 'political' | 'terrain' | 'ideology' | 'strength' | 'claims';

export type TerrainType =
  | 'pianura'
  | 'collina'
  | 'montagna'
  | 'foresta'
  | 'deserto'
  | 'giungla'
  | 'urbano';

export interface TerrainModifierSpec {
  id: TerrainType;
  label: string;
  attackMod: number; // e.g. +0.10 = +10%, -0.30 = -30%
  defenseMod: number; // e.g. +0.42 = +42%
  speedPointsPerDay: number; // progress points out of 100 per day
  speedPctDelta: number; // relative to baseline 30 pts/day, e.g. +15%, -40%
  orgRecoveryDelta: number; // added to base +5 org/day when resting
  attritionPerDay: number; // daily attrition casualties when marching/stationed at war
  mapColor: string;
  summary: string;
}

export interface ConscriptionLaw {
  id: ConscriptionLawId;
  label: string;
  rate: number; // e.g. 0.025 = 2.5%
  ppCost: number;
  minWarSupport: number;
  requiresWarOrAuthoritarian: boolean;
  requiresWar: boolean;
  factoryOutputModifier: number; // e.g. -0.10
  stabilityModifier: number; // e.g. -0.15
  mobilizationSpeedPerDay: number; // fraction of target rate per day
  description: string;
}

export interface FocusEffect {
  politicalPower?: number;
  stability?: number; // -100..100 delta
  warSupport?: number;
  ideologyShift?: { family: IdeologyFamily; amount: number };
  setRulingIdeology?: IdeologyFamily;
  setSubIdeology?: SubIdeologyId;
  civilianFactories?: number;
  militaryFactories?: number;
  infrastructure?: number;
  extraResearchSlot?: number;
  researchSpeedBonus?: number; // e.g. 0.08 = +8%
  manpowerRateBonus?: number; // e.g. 0.015 = +1.5%
  justificationSpeedBonus?: number; // e.g. 0.15 = -15% days
  militaryAttackBonus?: number; // e.g. 0.08
  militaryDefenseBonus?: number; // e.g. 0.08
  freeDivisions?: number;
  navalShips?: number;
  navalDockyards?: number;
  navalAttackBonus?: number;
  autonomyDelta?: number; // positive moves puppet toward freedom (+20), negative tightens control
  declareIndependence?: boolean; // frees a puppet peacefully or opens war of liberation
  grantHistoricalClaims?: boolean; // activates curated historical partial-region claims
  grantBorderClaimsCount?: number; // grants territorial claims on N neighboring border sub-tiles
  puppetLoyaltyBonus?: number; // lowers autonomy of all owned puppets
}

export interface FocusNode {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: FocusCategory;
  branchId: string;
  branchLabel: string;
  ideologyFamily?: IdeologyFamily;
  partyRef?: string;
  exponentRef?: string;
  daysRequired: number;
  prerequisites: string[];
  mutuallyExclusiveWith: string[];
  col: number;
  row: number;
  effects: FocusEffect;
}

export interface TechEffect {
  militaryAttack?: number; // +0.10
  militaryDefense?: number;
  industrialOutput?: number;
  researchSpeed?: number;
  manpowerEfficiency?: number; // reduces casualties
  justificationSpeed?: number;
  stabilityBonus?: number;
  navalAttackBonus?: number;
}

export type TechIconType =
  | 'infantry'
  | 'artillery'
  | 'armor'
  | 'air'
  | 'naval'
  | 'industry'
  | 'excavation'
  | 'synthetic'
  | 'logistics'
  | 'computing'
  | 'radar'
  | 'rocket'
  | 'atomic';

export interface TechNode {
  id: string;
  domain: TechDomain;
  tier: 1 | 2 | 3 | 4;
  year: number;
  iconType: TechIconType;
  col: number;
  row: number;
  specialProject?: boolean;
  title: string;
  subtitle: string;
  description: string;
  minPowerRequired: number; // proportional to nation strength
  baseDays: number;
  prerequisites: string[];
  effects: TechEffect;
}

export interface ActiveResearchSlot {
  techId: string;
  daysProgress: number;
  daysTotal: number;
}

export interface ActiveFocusProgress {
  focusId: string;
  daysProgress: number;
  daysTotal: number;
}

export interface JustificationBreakdownItem {
  label: string;
  detail: string;
  daysDelta: number;
}

export interface WarJustificationEstimate {
  daysTotal: number;
  ppCost: number;
  positioning: TerritorialPositioning;
  breakdown: JustificationBreakdownItem[];
}

export interface WarJustification {
  id: string;
  attackerSlug: string;
  targetSlug: string;
  daysTotal: number;
  daysRemaining: number;
  status: 'in_progress' | 'ready';
  readyExpiresInDays: number;
  positioning: TerritorialPositioning;
  breakdown: JustificationBreakdownItem[];
}

export interface Ultimatum {
  id: string;
  senderSlug: string;
  targetSlug: string;
  demandType: UltimatumDemandType;
  daysRemaining: number;
  acceptanceChance: number; // 0..95
  status: 'pending' | 'accepted' | 'rejected';
  factors: { label: string; impact: number }[];
  createdDay: number;
}

export interface TileCity {
  name: string;
  isCapital?: boolean;
  vp: number;
}

export interface ProvinceTile {
  id: string;
  name: string;
  regionId: string;
  regionName: string;
  cities: TileCity[];
  ownerSlug: string;
  controllerSlug: string;
  originalSlug: string;
  center: [number, number]; // projected 1200 x 600
  svgPath: string;
  terrain: TerrainType;
  victoryPoints: number;
  territoryValuePct: number; // proportional % of its owner nation's total territorial value (sums to 100 per nation)
  isCapital: boolean;
  isCoastal?: boolean;
  neighbors: string[];
}

export interface NavalInvasionOrder {
  id: string;
  ownerSlug: string;
  targetSlug: string;
  originProvinceId: string;
  targetProvinceId: string;
  divisions: number;
  shipsAssigned: number;
  daysTotal: number;
  daysRemaining: number;
  status: 'preparing' | 'at_sea' | 'landing';
}

export interface IdeologyStoryChoiceEffect {
  politicalPower?: number;
  stability?: number;
  warSupport?: number;
  civilianFactories?: number;
  militaryFactories?: number;
  navalShips?: number;
  freeDivisions?: number;
  researchSpeedBonus?: number;
  militaryAttackBonus?: number;
  militaryDefenseBonus?: number;
  manpowerRateBonus?: number;
  relationsAllDelta?: number;
  ideologyShift?: { family: IdeologyFamily; amount: number };
}

export interface IdeologyStoryChoice {
  id: string;
  label: string;
  outcomeSummary: string;
  effects: IdeologyStoryChoiceEffect;
}

export interface IdeologyStoryEvent {
  id: string;
  chapterNumber: number;
  chapterRoman: string;
  ideologyGroup: 'comunismo' | 'fascismo' | 'nazismo' | 'democrazia' | 'teologismo' | 'altre';
  ideologyLabel: string;
  title: string;
  subtitle: string;
  narrative: string;
  choices: IdeologyStoryChoice[];
}

export interface StoryLogEntry {
  id: string;
  day: number;
  dateLabel: string;
  chapterRoman: string;
  ideologyGroup: 'comunismo' | 'fascismo' | 'nazismo' | 'democrazia' | 'teologismo' | 'altre';
  title: string;
  choiceLabel: string;
  outcomeSummary: string;
}

export interface ArmyUnit {
  id: string;
  ownerSlug: string;
  name: string;
  divisions: number;
  organization: number; // 0..100
  provinceId: string;
  path: string[];
  moveProgress: number; // 0..100 progress toward path[0]
  inCombatWithProvinceId: string | null;
}

export interface ProvinceBattle {
  id: string;
  provinceId: string;
  attackerSlug: string;
  defenderSlug: string;
  progress: number; // 0..100 (100 = attacker wins)
  attackerDivisions: number;
  defenderDivisions: number;
}

export interface WarParticipantContribution {
  slug: string;
  provincesConquered: number;
  vpConquered: number;
  casualtiesInflicted: number;
  casualtiesSuffered: number;
  warScorePoints: number;
}

export interface ActiveWar {
  id: string;
  attackerSlug: string;
  defenderSlug: string;
  attackers: string[];
  defenders: string[];
  startedDateLabel: string;
  warScore: number; // -100 (defender wins) .. +100 (attacker wins)
  attackerCasualties: number;
  defenderCasualties: number;
  attackerStance: WarStance;
  positioning: TerritorialPositioning;
  daysActive: number;
  contributions: Record<string, WarParticipantContribution>;
  capitulatedSlugs: string[];
}

export interface PeaceConferenceDemand {
  id: string;
  claimantSlug: string;
  type: 'annex_province' | 'puppet_nation' | 'war_reparations';
  targetNationSlug: string;
  provinceId?: string;
  label: string;
  tokenCost: number;
}

export interface PeaceConferenceParticipant {
  slug: string;
  name: string;
  contributionPct: number;
  totalTokens: number;
  remainingTokens: number;
  isPlayer: boolean;
}

export interface PeaceConferenceState {
  id: string;
  warId: string;
  treatyTitle: string;
  round: number;
  winners: PeaceConferenceParticipant[];
  losers: string[];
  demands: PeaceConferenceDemand[];
  provinceCosts: Record<
    string,
    { baseCost: number; occupiedBySlug: string | null; ownerSlug: string }
  >;
}

export interface CampaignEvent {
  id: string;
  day: number;
  dateLabel: string;
  tone: 'info' | 'warning' | 'war' | 'success';
  title: string;
  detail: string;
}

export interface NationRuntimeState {
  slug: string;
  name: string;
  officialName: string;
  isoCode: string;
  region: RegionId;
  subRegion: string;
  capital: string;
  stateTitle: string;
  leaderName: string;
  regimeType: string;
  allianceOrBloc: string;
  mapColor: string;

  // Geopolitical & Power metrics
  powerScore: number; // 10..100
  powerTier: PowerTier;
  population: number; // total citizens
  coords: [number, number]; // [x: 0..1200, y: 0..600]

  // Politics & Consensus
  rulingIdeology: IdeologyFamily;
  subIdeology: SubIdeologyId;
  ideologySupport: Partial<Record<IdeologyFamily, number>>; // sums to 100
  stability: number; // 0..100
  warSupport: number; // 0..100
  politicalPower: number; // 0..2000

  // Manpower & Military
  conscriptionLaw: ConscriptionLawId;
  mobilizedRate: number; // gradually approaches law.rate + focus bonus
  manpowerRateBonus: number;
  divisions: number;
  casualties: number;
  militaryAttackBonus: number;
  militaryDefenseBonus: number;
  casualtyReductionBonus: number;
  navalPower: number; // active warships & amphibious squadrons
  navalDockyards: number; // naval shipyards
  navalAttackBonus?: number;

  // Economy & Research
  civilianFactories: number;
  militaryFactories: number;
  infrastructure: number; // 1..10
  industrialOutputBonus: number;
  researchSlots: number; // 1..5 (+1 focus max 6)
  researchSpeedBonus: number;
  justificationSpeedBonus: number;
  completedTechIds: string[];
  activeResearch: ActiveResearchSlot[];

  // Focus Tree
  completedFocusIds: string[];
  activeFocus: ActiveFocusProgress | null;

  // Diplomacy & Conquest state
  annexedBy: string | null;
  puppetOf: string | null;
  puppetOverlordName?: string | null;
  autonomyScore?: number; // 0 (integrato) .. 100 (sovrano / pronto all'indipendenza)
  tributeLevel?: PuppetTributeLevel;
  refusingTribute?: boolean;
  relationsWithPlayer: number; // -100..+100
  justificationsSent: WarJustification[];
  casusBelliTargets: Record<string, number>; // targetSlug -> remaining days
  customFlag?: CustomFlagSpec;
  formedEmpireId?: string;
  formedEmpireIds?: string[];
}

export type TheaterId =
  | 'world'
  | 'europa_eurasia'
  | 'nord_america'
  | 'sud_america'
  | 'asia'
  | 'medio_oriente'
  | 'africa'
  | 'custom';

export type ContinentKey =
  | 'europa_eurasia'
  | 'nord_america'
  | 'sud_america'
  | 'asia'
  | 'medio_oriente'
  | 'africa'
  | 'oceania';

export type FlagPatternId =
  | 'tricolor_v'
  | 'tricolor_h'
  | 'bicolor_h'
  | 'bicolor_v'
  | 'nordic_cross'
  | 'centered_cross'
  | 'saltire'
  | 'diagonal'
  | 'canton_stripes'
  | 'solid_disc'
  | 'triangle_hoist';

export type FlagEmblemId =
  | 'none'
  | 'star'
  | 'eagle'
  | 'crown'
  | 'cross'
  | 'hammer_sickle'
  | 'crescent'
  | 'sun'
  | 'shield'
  | 'sword';

export interface CustomFlagSpec {
  pattern: FlagPatternId;
  primaryColor: string;
  secondaryColor: string;
  tertiaryColor: string;
  emblem: FlagEmblemId;
  emblemColor: string;
}

export interface CustomNationOverride {
  slug: string;
  isNew?: boolean;
  name: string;
  officialName?: string;
  leaderName?: string;
  isoCode: string;
  mapColor: string;
  subIdeology?: SubIdeologyId;
  flag?: CustomFlagSpec;
}

export interface CustomScenarioConfig {
  title?: string;
  era: EraId;
  difficulty?: GameDifficulty;
  continents: ContinentKey[];
  playerSlug: string;
  nationOverrides: Record<string, CustomNationOverride>;
  provinceOwners: Record<string, string>;
}

export interface CustomGeoBounds {
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
}

export interface CampaignSnapshot {
  era: EraId;
  nationName: string;
  daysElapsed: number;
  finalDate: string;
  finalPowerScore: number;
  territoriesAnnexed: number;
  techsCompleted: number;
  focusesCompleted: number;
  warsWon: number;
  outcomeReason: string;
}

export interface CampaignState {
  id: string;
  phase: GamePhase;
  era: EraId;
  theater: TheaterId;
  difficulty: GameDifficulty;
  customContinents?: ContinentKey[];
  customGeoBounds?: CustomGeoBounds;
  customConfig?: CustomScenarioConfig;
  playerSlug: string;
  dayIndex: number;
  startYear: number;
  startMonth: number; // 1..12
  startDay: number;
  speed: 1 | 2 | 3 | 5;
  isSimPaused: boolean;
  worldTension: number; // 0..100
  nations: Record<string, NationRuntimeState>;
  provinces: Record<string, ProvinceTile>;
  armies: ArmyUnit[];
  navalInvasions: NavalInvasionOrder[];
  activeBattles: ProvinceBattle[];
  peaceConference: PeaceConferenceState | null;
  eraMergedSlugs: Record<string, string>; // absorbed modern slug -> era sovereign slug
  playerFocusTree: FocusNode[];
  techTree: TechNode[];
  wars: ActiveWar[];
  claims: TerritorialClaim[];
  ultimatums: Ultimatum[];
  pendingIncomingUltimatum: Ultimatum | null;
  activeStoryEvent: IdeologyStoryEvent | null;
  completedStoryIds: string[];
  storyChronicle: StoryLogEntry[];
  events: CampaignEvent[];
  warsWon: number;
  territoriesAnnexed: number;
  isTutorial?: boolean;
  endSnapshot: CampaignSnapshot | null;
}

export const THEATER_OPTIONS: {
  id: TheaterId;
  label: string;
  shortLabel: string;
  description: string;
  viewBox: [number, number, number, number];
}[] = [
  {
    id: 'world',
    label: 'Mondo Completo',
    shortLabel: 'Mondo',
    description: 'Tutte le potenze e colonie puppet del globo',
    viewBox: [0, 0, 1200, 600],
  },
  {
    id: 'europa_eurasia',
    label: 'Europa & Eurasia',
    shortLabel: 'Europa & Eurasia',
    description: 'Europa, Nord Africa Mediterraneo, Russia/URSS, Turchia/Ottomani, Caucaso e Asia Centrale',
    viewBox: [535, 58, 360, 215],
  },
  {
    id: 'nord_america',
    label: 'America del Nord',
    shortLabel: 'Nord America',
    description: 'Stati Uniti, Canada, Messico, Centro America e Caraibi',
    viewBox: [70, 52, 365, 295],
  },
  {
    id: 'sud_america',
    label: 'America del Sud',
    shortLabel: 'Sud America',
    description: 'Tutte le repubbliche sudamericane e colonie guianesi',
    viewBox: [285, 295, 225, 265],
  },
  {
    id: 'asia',
    label: 'Asia',
    shortLabel: 'Asia',
    description: 'Asia Orientale, Meridionale, Sud-Est Asiatico e Asia Centrale',
    viewBox: [755, 110, 395, 290],
  },
  {
    id: 'medio_oriente',
    label: 'Medio Oriente',
    shortLabel: 'Medio Oriente',
    description: 'Anatolia, Levante, Egitto, Persia, Mesopotamia e Golfo',
    viewBox: [648, 172, 180, 138],
  },
  {
    id: 'africa',
    label: 'Africa',
    shortLabel: 'Africa',
    description: 'Stati africani e colonie puppet (Congo Belga, Angola, Mozambico, AOF)',
    viewBox: [502, 182, 290, 330],
  },
];

export const THEATER_LABELS: Record<TheaterId, string> = {
  world: 'Mondo Completo',
  europa_eurasia: 'Europa & Eurasia',
  nord_america: 'America del Nord',
  sud_america: 'America del Sud',
  asia: 'Asia',
  medio_oriente: 'Medio Oriente',
  africa: 'Africa',
  custom: 'Partita Custom',
};

export const THEATER_VIEWBOXES: Record<TheaterId, [number, number, number, number]> = {
  world: [0, 0, 1200, 600],
  europa_eurasia: [0, 0, 1200, 600],
  nord_america: [0, 0, 1200, 600],
  sud_america: [0, 0, 1200, 600],
  asia: [0, 0, 1200, 600],
  medio_oriente: [0, 0, 1200, 600],
  africa: [0, 0, 1200, 600],
  custom: [0, 0, 1200, 600],
};

export const GAME_ERA_START_YEAR: Record<EraId, number> = {
  ww1: 1911, // 3 anni prima della 1WW (1914)
  ww2: 1936, // 3 anni prima della 2WW (1939)
  modern: 2025,
};

export const GAME_ERA_LABELS: Record<EraId, string> = {
  ww1: '1WW · Vigilia Grande Guerra (1911)',
  ww2: '2WW · Vigilia Conflitto Totale (1936)',
  modern: 'Era Moderna (2025)',
};

export const TERRAIN_MODIFIERS: Record<TerrainType, TerrainModifierSpec> = {
  pianura: {
    id: 'pianura',
    label: 'Pianura',
    attackMod: 0.10,
    defenseMod: 0.0,
    speedPointsPerDay: 35,
    speedPctDelta: 15,
    orgRecoveryDelta: 2,
    attritionPerDay: 0,
    mapColor: '#7A9A58',
    summary: 'Terreno aperto ideale per manovre rapide e offensive corazzate.',
  },
  urbano: {
    id: 'urbano',
    label: 'Metropoli',
    attackMod: -0.15,
    defenseMod: 0.25,
    speedPointsPerDay: 30,
    speedPctDelta: 0,
    orgRecoveryDelta: 1,
    attritionPerDay: 0,
    mapColor: '#7E8796',
    summary: 'Combattimenti casa per casa: penalizza l’attacco ma favorisce la difesa.',
  },
  collina: {
    id: 'collina',
    label: 'Colline',
    attackMod: -0.08,
    defenseMod: 0.15,
    speedPointsPerDay: 26,
    speedPctDelta: -12,
    orgRecoveryDelta: 0,
    attritionPerDay: 0,
    mapColor: '#9C8A5B',
    summary: 'Alture tattiche con buon vantaggio difensivo e marcia moderata.',
  },
  foresta: {
    id: 'foresta',
    label: 'Foresta',
    attackMod: -0.12,
    defenseMod: 0.18,
    speedPointsPerDay: 24,
    speedPctDelta: -18,
    orgRecoveryDelta: 0,
    attritionPerDay: 0,
    mapColor: '#3E6B47',
    summary: 'Fitta copertura boschiva: frena le offensive e protegge le truppe.',
  },
  deserto: {
    id: 'deserto',
    label: 'Deserto',
    attackMod: -0.10,
    defenseMod: 0.05,
    speedPointsPerDay: 22,
    speedPctDelta: -22,
    orgRecoveryDelta: -2,
    attritionPerDay: 28,
    mapColor: '#C5A467',
    summary: 'Clima arido e logistica tesa: logoramento giornaliero e recupero lento.',
  },
  giungla: {
    id: 'giungla',
    label: 'Giungla',
    attackMod: -0.20,
    defenseMod: 0.22,
    speedPointsPerDay: 20,
    speedPctDelta: -30,
    orgRecoveryDelta: -2,
    attritionPerDay: 36,
    mapColor: '#25593E',
    summary: 'Vegetazione impenetrabile: forte malus offensivo, marce lente e logoramento.',
  },
  montagna: {
    id: 'montagna',
    label: 'Montagna',
    attackMod: -0.22,
    defenseMod: 0.35,
    speedPointsPerDay: 18,
    speedPctDelta: -35,
    orgRecoveryDelta: -2,
    attritionPerDay: 30,
    mapColor: '#6D6259',
    summary: 'Fortezza naturale: enorme bonus difensivo ma durissima da assaltare.',
  },
};

export const TERRAIN_LABELS: Record<TerrainType, string> = {
  pianura: TERRAIN_MODIFIERS.pianura.label,
  collina: TERRAIN_MODIFIERS.collina.label,
  montagna: TERRAIN_MODIFIERS.montagna.label,
  foresta: TERRAIN_MODIFIERS.foresta.label,
  deserto: TERRAIN_MODIFIERS.deserto.label,
  giungla: TERRAIN_MODIFIERS.giungla.label,
  urbano: TERRAIN_MODIFIERS.urbano.label,
};

export const TERRAIN_MOVE_SPEED: Record<TerrainType, number> = {
  pianura: TERRAIN_MODIFIERS.pianura.speedPointsPerDay,
  urbano: TERRAIN_MODIFIERS.urbano.speedPointsPerDay,
  collina: TERRAIN_MODIFIERS.collina.speedPointsPerDay,
  foresta: TERRAIN_MODIFIERS.foresta.speedPointsPerDay,
  deserto: TERRAIN_MODIFIERS.deserto.speedPointsPerDay,
  giungla: TERRAIN_MODIFIERS.giungla.speedPointsPerDay,
  montagna: TERRAIN_MODIFIERS.montagna.speedPointsPerDay,
};

export const TERRAIN_DEFENSE_MOD: Record<TerrainType, number> = {
  pianura: 1 + TERRAIN_MODIFIERS.pianura.defenseMod,
  urbano: 1 + TERRAIN_MODIFIERS.urbano.defenseMod,
  collina: 1 + TERRAIN_MODIFIERS.collina.defenseMod,
  foresta: 1 + TERRAIN_MODIFIERS.foresta.defenseMod,
  deserto: 1 + TERRAIN_MODIFIERS.deserto.defenseMod,
  giungla: 1 + TERRAIN_MODIFIERS.giungla.defenseMod,
  montagna: 1 + TERRAIN_MODIFIERS.montagna.defenseMod,
};

export const POWER_TIER_LABELS: Record<PowerTier, string> = {
  superpotenza: 'Superpotenza',
  grande_potenza: 'Grande Potenza',
  potenza_regionale: 'Potenza Regionale',
  stato_medio: 'Stato Medio',
  stato_minore: 'Stato Minore',
};

export const POSITIONING_LABELS: Record<TerritorialPositioning, string> = {
  confine_diretto: 'Confine terrestre diretto',
  stessa_subregione: 'Vicinanza sub-regionale',
  stessa_regione: 'Stesso continente / teatro',
  intercontinentale: 'Distanza intercontinentale',
};

export const IDEOLOGY_COLORS: Record<IdeologyFamily, string> = {
  liberalismo: '#3B82F6',
  conservatorismo: '#2563EB',
  socialdemocrazia: '#EC4899',
  comunismo: '#DC2626',
  nazionalismo: '#D97706',
  fascismo_autoritarismo: '#78350F',
  cristianesimo_politico: '#0EA5E9',
  ecologismo: '#16A34A',
  populismo_riformismo: '#8B5CF6',
  islamismo_religioso: '#059669',
  anarchismo_sindacalismo: '#991B1B',
  libertarismo: '#EAB308',
};

export const IDEOLOGY_SHORT_LABELS: Record<IdeologyFamily, string> = {
  liberalismo: 'Liberalismo',
  conservatorismo: 'Conservatorismo',
  socialdemocrazia: 'Socialdemocrazia',
  comunismo: 'Comunismo',
  nazionalismo: 'Nazionalismo',
  fascismo_autoritarismo: 'Fascismo / Autoritarismo',
  cristianesimo_politico: 'Cristianesimo Dem.',
  ecologismo: 'Ecologismo',
  populismo_riformismo: 'Populismo / Sovranismo',
  islamismo_religioso: 'Islamismo',
  anarchismo_sindacalismo: 'Anarchismo',
  libertarismo: 'Libertarismo',
};
