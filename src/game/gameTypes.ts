import { EraId, IdeologyFamily, RegionId } from '../data/types';
import type { SubIdeologyId } from './ideologySystem';

export type GamePhase = 'title' | 'playing' | 'paused' | 'victory' | 'defeat';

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

export type FocusCategory = 'political' | 'industrial';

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

export type MapLensMode = 'political' | 'ideology' | 'strength';

export type TerrainType =
  | 'pianura'
  | 'collina'
  | 'montagna'
  | 'foresta'
  | 'deserto'
  | 'giungla'
  | 'urbano';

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
  freeDivisions?: number;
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
}

export interface TechNode {
  id: string;
  domain: TechDomain;
  tier: 1 | 2 | 3 | 4;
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

export interface ProvinceTile {
  id: string;
  name: string;
  ownerSlug: string;
  controllerSlug: string;
  originalSlug: string;
  center: [number, number]; // projected 1200 x 600
  svgPath: string;
  terrain: TerrainType;
  victoryPoints: number;
  territoryValuePct: number; // proportional % of its owner nation's total territorial value (sums to 100 per nation)
  isCapital: boolean;
  neighbors: string[];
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
  activeBattles: ProvinceBattle[];
  peaceConference: PeaceConferenceState | null;
  eraMergedSlugs: Record<string, string>; // absorbed modern slug -> era sovereign slug
  playerFocusTree: FocusNode[];
  techTree: TechNode[];
  wars: ActiveWar[];
  ultimatums: Ultimatum[];
  pendingIncomingUltimatum: Ultimatum | null;
  events: CampaignEvent[];
  warsWon: number;
  territoriesAnnexed: number;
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
    description: 'Europa, Russia/URSS, Turchia/Ottomani, Caucaso e Asia Centrale',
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

export const TERRAIN_LABELS: Record<TerrainType, string> = {
  pianura: 'Pianura',
  collina: 'Colline',
  montagna: 'Montagna',
  foresta: 'Foresta',
  deserto: 'Deserto',
  giungla: 'Giungla',
  urbano: 'Metropoli',
};

export const TERRAIN_MOVE_SPEED: Record<TerrainType, number> = {
  pianura: 34, // ~3 days per province
  urbano: 30,
  collina: 25, // ~4 days
  foresta: 24,
  deserto: 20, // ~5 days
  giungla: 18,
  montagna: 17, // ~6 days
};

export const TERRAIN_DEFENSE_MOD: Record<TerrainType, number> = {
  pianura: 1.0,
  urbano: 1.25,
  collina: 1.15,
  foresta: 1.15,
  deserto: 1.05,
  giungla: 1.22,
  montagna: 1.38,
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
