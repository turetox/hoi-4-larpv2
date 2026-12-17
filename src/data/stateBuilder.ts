import { EraId, IdeologyFamily, RegionId, StateRecord } from './types';

export interface CompactIdeologyInput {
  name: string;
  family: IdeologyFamily;
  party: string;
  exponents: string;
  notes: string;
}

export interface CompactEraInput {
  stateTitle: string;
  regime: string;
  alliance: string;
  leaders: string;
  summary: string;
  ideologies: CompactIdeologyInput[];
}

export interface CompactStateSeed {
  slug: string;
  name: string;
  officialName: string;
  isoCode: string;
  region: RegionId;
  subRegion: string;
  capital: string;
  overview: string;
  ww1: CompactEraInput;
  ww2: CompactEraInput;
  modern: CompactEraInput;
  source?: string;
}

function parseExponents(raw: string): { name: string; role: string; notes: string }[] {
  return raw
    .split(';')
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk) => {
      const match = chunk.match(/^([^(]+)\(([^)]+)\)$/);
      if (match) {
        return {
          name: match[1].trim(),
          role: match[2].trim(),
          notes: `Esponente di riferimento nell’ambito politico e ideologico del periodo.`,
        };
      }
      return {
        name: chunk,
        role: 'Esponente politico e ideologico',
        notes: 'Figura documentata nella storia politica nazionale del periodo.',
      };
    });
}

function buildEra(era: EraId, input: CompactEraInput, stateName: string, extraSource?: string) {
  const periodLabel =
    era === 'ww1' ? '1914–1918' : era === 'ww2' ? '1939–1945' : '1945–2026';
  const defaultSources =
    era === 'modern'
      ? [
          `Encyclopædia Britannica — ${stateName} Government and Politics`,
          'Nazioni Unite, Inter-Parliamentary Union (IPU) e V-Dem Institute',
        ]
      : [
          `Encyclopædia Britannica — ${stateName} (${periodLabel})`,
          'Enciclopedia Treccani — Storia politica comparata del Novecento',
        ];

  return {
    era,
    stateTitle: input.stateTitle,
    periodLabel,
    regimeType: input.regime,
    allianceOrBloc: input.alliance,
    headOfStateOrGov: input.leaders,
    executiveSummary: input.summary,
    institutionalDynamics: `Assetto istituzionale caratterizzato da: ${input.regime}. Collocazione internazionale: ${input.alliance}.`,
    ideologies: input.ideologies.map((ide) => ({
      name: ide.name,
      family: ide.family,
      subCurrent: ide.name,
      partyOrMovement: ide.party,
      status:
        era === 'modern'
          ? 'Corrente attiva nel sistema politico contemporaneo'
          : 'Corrente politicamente rilevante nel periodo storico',
      description: ide.notes,
      exponents: parseExponents(ide.exponents),
    })),
    turningPoints: [
      `${periodLabel}: ${input.stateTitle} — ${input.alliance}.`,
      `Leadership e dinamica istituzionale: ${input.leaders}.`,
    ],
    sources: extraSource ? [extraSource, ...defaultSources] : defaultSources,
  };
}

export function buildCompactStates(seeds: CompactStateSeed[]): StateRecord[] {
  return seeds.map((s) => ({
    slug: s.slug,
    name: s.name,
    officialName: s.officialName,
    isoCode: s.isoCode,
    region: s.region,
    subRegion: s.subRegion,
    capital: s.capital,
    depthTier: 'scheda_completa',
    overview: s.overview,
    eras: {
      ww1: buildEra('ww1', s.ww1, s.name, s.source),
      ww2: buildEra('ww2', s.ww2, s.name, s.source),
      modern: buildEra('modern', s.modern, s.name, s.source),
    },
  }));
}
