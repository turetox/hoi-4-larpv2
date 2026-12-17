export type EraId = 'ww1' | 'ww2' | 'modern';

export type RegionId = 'europa' | 'asia' | 'africa' | 'americhe' | 'oceania';

export type IdeologyFamily =
  | 'liberalismo'
  | 'conservatorismo'
  | 'socialdemocrazia'
  | 'comunismo'
  | 'nazionalismo'
  | 'fascismo_autoritarismo'
  | 'cristianesimo_politico'
  | 'ecologismo'
  | 'populismo_riformismo'
  | 'islamismo_religioso'
  | 'anarchismo_sindacalismo'
  | 'libertarismo';

export interface Exponent {
  name: string;
  role: string;
  years?: string;
  notes: string;
}

export interface IdeologyEntry {
  name: string;
  family: IdeologyFamily;
  subCurrent: string;
  partyOrMovement: string;
  status: string;
  description: string;
  exponents: Exponent[];
}

export interface StateEraDossier {
  era: EraId;
  stateTitle: string;
  periodLabel: string;
  regimeType: string;
  allianceOrBloc: string;
  headOfStateOrGov: string;
  executiveSummary: string;
  institutionalDynamics: string;
  ideologies: IdeologyEntry[];
  turningPoints: string[];
  sources: string[];
}

export interface StateRecord {
  slug: string;
  name: string;
  officialName: string;
  isoCode: string;
  region: RegionId;
  subRegion: string;
  capital: string;
  depthTier: 'monografia' | 'scheda_completa';
  overview: string;
  eras: Record<EraId, StateEraDossier>;
}

export interface GlobalEraAxis {
  title: string;
  description: string;
  keyPowers: string[];
  ideologiesInvolved: IdeologyFamily[];
}

export interface GlobalEraEssay {
  id: EraId;
  shortLabel: string;
  title: string;
  years: string;
  subtitle: string;
  imagePath: string;
  imageCaption: string;
  leadParagraph: string;
  geopoliticalArchitecture: string;
  ideologicalLandscape: string;
  diplomaticMilestones: { year: string; event: string; significance: string }[];
  axes: GlobalEraAxis[];
  keyGlobalExponents: Exponent[];
  sources: string[];
}

export interface IdeologyCatalogEntry {
  family: IdeologyFamily;
  label: string;
  shortSummary: string;
  ww1Trajectory: string;
  ww2Trajectory: string;
  modernTrajectory: string;
  coreTextsAndThinkers: string[];
  sources: string[];
}

export const ERA_LABELS: Record<EraId, string> = {
  ww1: 'Prima Guerra Mondiale (1914–1918)',
  ww2: 'Seconda Guerra Mondiale (1939–1945)',
  modern: 'Era Moderna e Contemporanea (1945–2026)',
};

export const ERA_SHORT_LABELS: Record<EraId, string> = {
  ww1: '1WW · 1914–1918',
  ww2: '2WW · 1939–1945',
  modern: 'Moderna · 1945–2026',
};

export const REGION_LABELS: Record<RegionId, string> = {
  europa: 'Europa',
  asia: 'Asia',
  africa: 'Africa',
  americhe: 'Americhe',
  oceania: 'Oceania',
};

export const IDEOLOGY_FAMILY_LABELS: Record<IdeologyFamily, string> = {
  liberalismo: 'Liberalismo',
  conservatorismo: 'Conservatorismo',
  socialdemocrazia: 'Socialdemocrazia e Laburismo',
  comunismo: 'Comunismo e Marxismo',
  nazionalismo: 'Nazionalismo e Anticolonialismo',
  fascismo_autoritarismo: 'Fascismo, Nazismo e Autoritarismo',
  cristianesimo_politico: 'Cristianesimo Democratico e Popolarismo',
  ecologismo: 'Ecologismo e Movimenti Verdi',
  populismo_riformismo: 'Populismo, Sovranismo e Riformismo',
  islamismo_religioso: 'Islamismo e Movimenti Confessionali',
  anarchismo_sindacalismo: 'Anarchismo e Sindacalismo Rivoluzionario',
  libertarismo: 'Libertarismo e Liberismo Radicale',
};
