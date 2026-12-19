import { EraId, IdeologyFamily, RegionId, StateRecord } from '../data/types';
import {
  ContinentKey,
  CustomFlagSpec,
  CustomNationOverride,
  CustomScenarioConfig,
  FlagEmblemId,
  FlagPatternId,
} from './gameTypes';
import { getSubIdeologySpec } from './ideologySystem';

export interface ContinentMeta {
  id: ContinentKey;
  label: string;
  shortLabel: string;
  description: string;
  defaultRegion: RegionId;
}

export const CONTINENT_OPTIONS: ContinentMeta[] = [
  {
    id: 'europa_eurasia',
    label: 'Europa & Eurasia',
    shortLabel: 'Europa & Eurasia',
    description: 'Europa, Russia/URSS, Caucaso e Asia Centrale (senza Guyana)',
    defaultRegion: 'europa',
  },
  {
    id: 'nord_america',
    label: 'America del Nord',
    shortLabel: 'Nord America',
    description: 'USA, Canada, Messico, Centro America e Caraibi',
    defaultRegion: 'americhe',
  },
  {
    id: 'sud_america',
    label: 'America del Sud',
    shortLabel: 'Sud America',
    description: 'Repubbliche sudamericane, Guiane e Guyana Francese',
    defaultRegion: 'americhe',
  },
  {
    id: 'africa',
    label: 'Africa',
    shortLabel: 'Africa',
    description: 'Stati africani e colonie puppet (Congo Belga, Angola, AOF)',
    defaultRegion: 'africa',
  },
  {
    id: 'medio_oriente',
    label: 'Medio Oriente',
    shortLabel: 'Medio Oriente',
    description: 'Anatolia, Levante, Egitto, Persia, Mesopotamia e Golfo',
    defaultRegion: 'asia',
  },
  {
    id: 'asia',
    label: 'Asia',
    shortLabel: 'Asia',
    description: 'Cina, Giappone, India/Raj, Sud-Est Asiatico e Corea',
    defaultRegion: 'asia',
  },
  {
    id: 'oceania',
    label: 'Oceania',
    shortLabel: 'Oceania',
    description: 'Australia, Nuova Zelanda e isole del Pacifico',
    defaultRegion: 'oceania',
  },
];

export const CONTINENT_COMBO_PRESETS: {
  id: string;
  label: string;
  continents: ContinentKey[];
}[] = [
  {
    id: 'all',
    label: 'Mondo Intero',
    continents: [
      'europa_eurasia',
      'nord_america',
      'sud_america',
      'africa',
      'medio_oriente',
      'asia',
      'oceania',
    ],
  },
  {
    id: 'eu_af_me',
    label: 'Europa + Africa + Medio Oriente',
    continents: ['europa_eurasia', 'africa', 'medio_oriente'],
  },
  {
    id: 'eu_af',
    label: 'Europa & Africa',
    continents: ['europa_eurasia', 'africa'],
  },
  {
    id: 'americas',
    label: 'Tutte le Americhe',
    continents: ['nord_america', 'sud_america'],
  },
  {
    id: 'eurasia_asia',
    label: 'Eurasia + Asia + Medio Oriente',
    continents: ['europa_eurasia', 'medio_oriente', 'asia'],
  },
  {
    id: 'pacific',
    label: 'Asia + Oceania + Nord America',
    continents: ['asia', 'oceania', 'nord_america'],
  },
];

export const FLAG_PATTERN_OPTIONS: { id: FlagPatternId; label: string }[] = [
  { id: 'tricolor_v', label: 'Tricolore Verticale' },
  { id: 'tricolor_h', label: 'Tricolore Orizzontale' },
  { id: 'bicolor_h', label: 'Bicolore Orizzontale' },
  { id: 'bicolor_v', label: 'Bicolore Verticale' },
  { id: 'nordic_cross', label: 'Croce Nordica' },
  { id: 'centered_cross', label: 'Croce Simmetrica' },
  { id: 'saltire', label: 'Croce di Sant’Andrea' },
  { id: 'diagonal', label: 'Banda Diagonale' },
  { id: 'canton_stripes', label: 'Cantone & Bande' },
  { id: 'solid_disc', label: 'Disco Centrale' },
  { id: 'triangle_hoist', label: 'Triangolo & Fasce' },
];

export const FLAG_EMBLEM_OPTIONS: { id: FlagEmblemId; label: string }[] = [
  { id: 'none', label: 'Nessuno' },
  { id: 'star', label: 'Stella' },
  { id: 'eagle', label: 'Aquila' },
  { id: 'crown', label: 'Corona' },
  { id: 'cross', label: 'Croce' },
  { id: 'hammer_sickle', label: 'Falce & Martello' },
  { id: 'crescent', label: 'Mezzaluna' },
  { id: 'sun', label: 'Sole' },
  { id: 'shield', label: 'Scudo' },
  { id: 'sword', label: 'Spada' },
];

export const FLAG_COLOR_SWATCHES: string[] = [
  '#B91C1C', // Crimson
  '#1D4ED8', // Royal Blue
  '#15803D', // Emerald Green
  '#F8FAFC', // Pure White
  '#EAB308', // Imperial Gold
  '#111827', // Obsidian Black
  '#EA580C', // Orange
  '#7E22CE', // Imperial Purple
  '#0284C7', // Azure
  '#991B1B', // Deep Maroon
  '#065F46', // Forest Green
  '#C89B3C', // Brass Gold
];

export const NATION_MAP_COLOR_SWATCHES: string[] = [
  '#4E8F5B',
  '#3E73AD',
  '#B9575D',
  '#C99B3B',
  '#706EA8',
  '#9E3838',
  '#596370',
  '#CA7B3A',
  '#3B7D6A',
  '#A855F7',
  '#0EA5E9',
  '#D97706',
  '#84CC16',
  '#EC4899',
];

export const FLAG_STYLE_PRESETS: { id: string; label: string; flag: CustomFlagSpec }[] = [
  {
    id: 'imperiale',
    label: 'Imperiale',
    flag: {
      pattern: 'tricolor_h',
      primaryColor: '#111827',
      secondaryColor: '#F8FAFC',
      tertiaryColor: '#B91C1C',
      emblem: 'eagle',
      emblemColor: '#EAB308',
    },
  },
  {
    id: 'repubblicana',
    label: 'Repubblicana',
    flag: {
      pattern: 'tricolor_v',
      primaryColor: '#15803D',
      secondaryColor: '#F8FAFC',
      tertiaryColor: '#B91C1C',
      emblem: 'star',
      emblemColor: '#EAB308',
    },
  },
  {
    id: 'rivoluzionaria',
    label: 'Rivoluzionaria',
    flag: {
      pattern: 'bicolor_h',
      primaryColor: '#B91C1C',
      secondaryColor: '#991B1B',
      tertiaryColor: '#EAB308',
      emblem: 'hammer_sickle',
      emblemColor: '#EAB308',
    },
  },
  {
    id: 'nordica',
    label: 'Nordica',
    flag: {
      pattern: 'nordic_cross',
      primaryColor: '#1D4ED8',
      secondaryColor: '#EAB308',
      tertiaryColor: '#F8FAFC',
      emblem: 'crown',
      emblemColor: '#F8FAFC',
    },
  },
  {
    id: 'teocratica',
    label: 'Teocratica',
    flag: {
      pattern: 'bicolor_v',
      primaryColor: '#EAB308',
      secondaryColor: '#F8FAFC',
      tertiaryColor: '#C89B3C',
      emblem: 'cross',
      emblemColor: '#B91C1C',
    },
  },
  {
    id: 'sol_levante',
    label: 'Solare',
    flag: {
      pattern: 'solid_disc',
      primaryColor: '#F8FAFC',
      secondaryColor: '#B91C1C',
      tertiaryColor: '#EAB308',
      emblem: 'sun',
      emblemColor: '#F8FAFC',
    },
  },
];

const CURATED_DEFAULT_FLAGS: Record<string, CustomFlagSpec> = {
  italia: {
    pattern: 'tricolor_v',
    primaryColor: '#15803D',
    secondaryColor: '#F8FAFC',
    tertiaryColor: '#B91C1C',
    emblem: 'shield',
    emblemColor: '#1D4ED8',
  },
  francia: {
    pattern: 'tricolor_v',
    primaryColor: '#1D4ED8',
    secondaryColor: '#F8FAFC',
    tertiaryColor: '#B91C1C',
    emblem: 'none',
    emblemColor: '#EAB308',
  },
  'guyana-francese': {
    pattern: 'diagonal',
    primaryColor: '#15803D',
    secondaryColor: '#EAB308',
    tertiaryColor: '#1D4ED8',
    emblem: 'star',
    emblemColor: '#B91C1C',
  },
  germania: {
    pattern: 'tricolor_h',
    primaryColor: '#111827',
    secondaryColor: '#B91C1C',
    tertiaryColor: '#EAB308',
    emblem: 'eagle',
    emblemColor: '#111827',
  },
  'regno-unito': {
    pattern: 'centered_cross',
    primaryColor: '#1D4ED8',
    secondaryColor: '#B91C1C',
    tertiaryColor: '#F8FAFC',
    emblem: 'crown',
    emblemColor: '#EAB308',
  },
  russia: {
    pattern: 'tricolor_h',
    primaryColor: '#F8FAFC',
    secondaryColor: '#1D4ED8',
    tertiaryColor: '#B91C1C',
    emblem: 'none',
    emblemColor: '#EAB308',
  },
  spagna: {
    pattern: 'tricolor_h',
    primaryColor: '#B91C1C',
    secondaryColor: '#EAB308',
    tertiaryColor: '#B91C1C',
    emblem: 'crown',
    emblemColor: '#B91C1C',
  },
  'stati-uniti': {
    pattern: 'canton_stripes',
    primaryColor: '#B91C1C',
    secondaryColor: '#F8FAFC',
    tertiaryColor: '#1D4ED8',
    emblem: 'star',
    emblemColor: '#F8FAFC',
  },
  brasile: {
    pattern: 'solid_disc',
    primaryColor: '#15803D',
    secondaryColor: '#EAB308',
    tertiaryColor: '#1D4ED8',
    emblem: 'star',
    emblemColor: '#1D4ED8',
  },
  argentina: {
    pattern: 'tricolor_h',
    primaryColor: '#0284C7',
    secondaryColor: '#F8FAFC',
    tertiaryColor: '#0284C7',
    emblem: 'sun',
    emblemColor: '#EAB308',
  },
  giappone: {
    pattern: 'solid_disc',
    primaryColor: '#F8FAFC',
    secondaryColor: '#B91C1C',
    tertiaryColor: '#B91C1C',
    emblem: 'none',
    emblemColor: '#F8FAFC',
  },
  cina: {
    pattern: 'bicolor_h',
    primaryColor: '#B91C1C',
    secondaryColor: '#B91C1C',
    tertiaryColor: '#EAB308',
    emblem: 'star',
    emblemColor: '#EAB308',
  },
  turchia: {
    pattern: 'solid_disc',
    primaryColor: '#B91C1C',
    secondaryColor: '#B91C1C',
    tertiaryColor: '#F8FAFC',
    emblem: 'crescent',
    emblemColor: '#F8FAFC',
  },
  jugoslavia: {
    pattern: 'tricolor_h',
    primaryColor: '#1D4ED8',
    secondaryColor: '#F8FAFC',
    tertiaryColor: '#B91C1C',
    emblem: 'crown',
    emblemColor: '#EAB308',
  },
  svezia: {
    pattern: 'nordic_cross',
    primaryColor: '#1D4ED8',
    secondaryColor: '#EAB308',
    tertiaryColor: '#1D4ED8',
    emblem: 'none',
    emblemColor: '#EAB308',
  },
  svizzera: {
    pattern: 'centered_cross',
    primaryColor: '#B91C1C',
    secondaryColor: '#F8FAFC',
    tertiaryColor: '#B91C1C',
    emblem: 'none',
    emblemColor: '#F8FAFC',
  },
  polonia: {
    pattern: 'bicolor_h',
    primaryColor: '#F8FAFC',
    secondaryColor: '#B91C1C',
    tertiaryColor: '#EAB308',
    emblem: 'none',
    emblemColor: '#EAB308',
  },
  ucraina: {
    pattern: 'bicolor_h',
    primaryColor: '#0284C7',
    secondaryColor: '#EAB308',
    tertiaryColor: '#F8FAFC',
    emblem: 'none',
    emblemColor: '#EAB308',
  },
  grecia: {
    pattern: 'canton_stripes',
    primaryColor: '#0284C7',
    secondaryColor: '#F8FAFC',
    tertiaryColor: '#0284C7',
    emblem: 'cross',
    emblemColor: '#F8FAFC',
  },
  portogallo: {
    pattern: 'bicolor_v',
    primaryColor: '#15803D',
    secondaryColor: '#B91C1C',
    tertiaryColor: '#EAB308',
    emblem: 'shield',
    emblemColor: '#EAB308',
  },
  'congo-belga': {
    pattern: 'diagonal',
    primaryColor: '#0284C7',
    secondaryColor: '#EAB308',
    tertiaryColor: '#B91C1C',
    emblem: 'star',
    emblemColor: '#EAB308',
  },
};

export function createDefaultFlagForNation(slug: string, mapColor: string): CustomFlagSpec {
  if (CURATED_DEFAULT_FLAGS[slug]) {
    return { ...CURATED_DEFAULT_FLAGS[slug] };
  }
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  const patterns: FlagPatternId[] = [
    'tricolor_h',
    'tricolor_v',
    'bicolor_h',
    'diagonal',
    'triangle_hoist',
    'nordic_cross',
    'solid_disc',
  ];
  const emblems: FlagEmblemId[] = ['none', 'star', 'shield', 'sun', 'crown', 'eagle'];
  const secondary = FLAG_COLOR_SWATCHES[(hash + 3) % FLAG_COLOR_SWATCHES.length];
  const tertiary = FLAG_COLOR_SWATCHES[(hash + 7) % FLAG_COLOR_SWATCHES.length];
  return {
    pattern: patterns[hash % patterns.length],
    primaryColor: mapColor || '#3E73AD',
    secondaryColor: secondary === mapColor ? '#F8FAFC' : secondary,
    tertiaryColor: tertiary,
    emblem: emblems[(hash >> 3) % emblems.length],
    emblemColor: '#F8FAFC',
  };
}

export function generateRandomFlag(rng: () => number = Math.random): CustomFlagSpec {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rng() * arr.length) % arr.length];
  const c1 = pick(FLAG_COLOR_SWATCHES);
  const others1 = FLAG_COLOR_SWATCHES.filter((c) => c !== c1);
  const c2 = pick(others1);
  const others2 = others1.filter((c) => c !== c2);
  const c3 = pick(others2);
  const emblem = pick(FLAG_EMBLEM_OPTIONS).id;
  const emblemColor = c1 === '#F8FAFC' || c2 === '#F8FAFC' ? '#111827' : '#EAB308';
  return {
    pattern: pick(FLAG_PATTERN_OPTIONS).id,
    primaryColor: c1,
    secondaryColor: c2,
    tertiaryColor: c3,
    emblem,
    emblemColor,
  };
}

export function sanitizeCustomNationSlug(name: string, existingSlugs: Set<string>): string {
  const base =
    'custom-' +
    name
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 28);
  const root = base === 'custom-' ? 'custom-nazione' : base;
  if (!existingSlugs.has(root)) return root;
  let i = 2;
  while (existingSlugs.has(`${root}-${i}`)) i++;
  return `${root}-${i}`;
}

export function formatContinentsSummary(continents: ContinentKey[]): string {
  if (!continents || continents.length === 0 || continents.length >= CONTINENT_OPTIONS.length) {
    return 'Mondo Intero (7 Continenti)';
  }
  const labels = continents
    .map((id) => CONTINENT_OPTIONS.find((c) => c.id === id)?.shortLabel ?? id);
  if (labels.length <= 2) return labels.join(' + ');
  return `${labels.slice(0, 2).join(' + ')} (+${labels.length - 2})`;
}

/**
 * Constructs a complete StateRecord for a user-created Custom Nation so that
 * Focus Tree generation, Tech Tree, Diplomacy, and Simulation operate identically to historical states.
 */
export function buildCustomNationStateRecord(
  override: CustomNationOverride,
  era: EraId,
  regionFallback: RegionId = 'europa'
): StateRecord {
  const subSpec = override.subIdeology ? getSubIdeologySpec(override.subIdeology) : null;
  const primaryFamily: IdeologyFamily = subSpec?.parentFamily ?? 'nazionalismo';
  const secondaryFamily: IdeologyFamily =
    primaryFamily === 'liberalismo' ? 'socialdemocrazia' : 'liberalismo';
  const tertiaryFamily: IdeologyFamily =
    primaryFamily === 'comunismo' ? 'nazionalismo' : 'comunismo';

  const makeEraDossier = (dossierEra: EraId, periodLabel: string) => ({
    era: dossierEra,
    periodLabel,
    stateTitle: override.officialName?.trim() || override.name,
    regimeType: subSpec ? subSpec.name : 'Stato Personalizzato',
    headOfStateOrGov: override.leaderName?.trim() || `Comando Supremo di ${override.name}`,
    allianceOrBloc: 'Blocco Indipendente Custom',
    executiveSummary: `Nazione personalizzata creata nell’Editor Scenario (${override.name}), guidata dalla dottrina ${subSpec?.name ?? 'sovrana'}.`,
    institutionalDynamics: `Assetto costituzionale ed economico definito dallo scenario personalizzato di ${override.name}.`,
    ideologies: [
      {
        name: subSpec ? subSpec.name : `Partito Nazionale di ${override.name}`,
        family: primaryFamily,
        subCurrent: subSpec ? subSpec.name : 'Corrente Governativa',
        partyOrMovement: `Fronte ${override.name}`,
        status: 'Al governo',
        description: subSpec?.summary ?? 'Movimento guida dello Stato personalizzato.',
        exponents: [
          {
            name: override.leaderName?.trim() || `Leader di ${override.name}`,
            role: 'Capo di Stato / Governo',
            notes: 'Guida esecutiva dello scenario custom.',
          },
        ],
      },
      {
        name: 'Corrente Riformista & Civica',
        family: secondaryFamily,
        subCurrent: 'Riformismo Costituzionale',
        partyOrMovement: `Alleanza Civica di ${override.name}`,
        status: 'Opposizione istituzionale',
        description: 'Opposizione istituzionale e movimento costituzionale interno.',
        exponents: [
          {
            name: 'Consiglio Costituente',
            role: 'Opposizione Parlamentare',
            notes: 'Blocco civico e parlamentare dello scenario custom.',
          },
        ],
      },
      {
        name: 'Avanguardia Rivoluzionaria',
        family: tertiaryFamily,
        subCurrent: 'Azione Radicale',
        partyOrMovement: `Comitato d’Azione di ${override.name}`,
        status: 'Movimento radicale',
        description: 'Fazione radicale pronta a ridefinire l’ordine politico nazionale.',
        exponents: [
          {
            name: 'Direttorio Radicale',
            role: 'Comando d’Avanguardia',
            notes: 'Fazione antisistema pronta a un cambio di regime.',
          },
        ],
      },
    ],
    turningPoints: [`Fondazione dello Stato personalizzato ${override.name}.`],
    sources: ['Editor Partita Custom · Iron Atlas'],
  });

  return {
    slug: override.slug,
    name: override.name.trim() || 'Nuova Nazione',
    officialName: override.officialName?.trim() || override.name.trim() || 'Nuova Nazione',
    isoCode: (override.isoCode || override.name.slice(0, 3) || 'CST').toUpperCase().slice(0, 3),
    region: regionFallback,
    subRegion: 'Scenario Personalizzato',
    capital: `${override.name.trim() || 'Nuova'} (Capitale)`,
    depthTier: 'scheda_completa',
    overview: `Stato sovrano personalizzato (${override.name.trim() || 'Nuova Nazione'}) creato nell’Editor Scenario.`,
    eras: {
      ww1: makeEraDossier('ww1', era === 'ww1' ? '1911 · Scenario Custom' : '1911-1918'),
      ww2: makeEraDossier('ww2', era === 'ww2' ? '1936 · Scenario Custom' : '1936-1945'),
      modern: makeEraDossier('modern', era === 'modern' ? '2025 · Scenario Custom' : '2025'),
    },
  };
}

export function validateCustomScenario(config: CustomScenarioConfig): {
  valid: boolean;
  error?: string;
} {
  if (!config.continents || config.continents.length === 0) {
    return { valid: false, error: 'Seleziona almeno un continente per giocare.' };
  }
  if (!config.playerSlug) {
    return { valid: false, error: 'Seleziona una nazione giocabile con almeno un territorio.' };
  }
  return { valid: true };
}
