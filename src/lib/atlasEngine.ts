import {
  ERA_LABELS,
  EraId,
  GlobalEraEssay,
  IDEOLOGY_FAMILY_LABELS,
  IdeologyCatalogEntry,
  IdeologyFamily,
  REGION_LABELS,
  RegionId,
  StateRecord,
} from '../data/types';

export interface AtlasFilterOptions {
  query?: string;
  era?: EraId;
  region?: RegionId | 'all';
  ideologyFamily?: IdeologyFamily | 'all';
  depthTier?: 'all' | 'monografia' | 'scheda_completa';
  onlyBookmarked?: boolean;
  bookmarkedSlugs?: string[];
}

export interface IdeologyEraStats {
  family: IdeologyFamily;
  label: string;
  counts: Record<EraId, number>;
  entryCounts: Record<EraId, number>;
  deltaWw1ToModern: number;
}

export interface DatasetIntegrityReport {
  totalStates: number;
  monographCount: number;
  compactCount: number;
  regionCounts: Record<RegionId, number>;
  duplicateSlugs: string[];
  duplicateIsoCodes: string[];
  statesMissingIdeologies: string[];
  statesMissingExponents: string[];
  totalIdeologyEntries: number;
  totalExponents: number;
}

export interface StateComparisonSummary {
  left: StateRecord;
  right: StateRecord;
  byEra: Record<
    EraId,
    {
      sharedFamilies: IdeologyFamily[];
      leftOnlyFamilies: IdeologyFamily[];
      rightOnlyFamilies: IdeologyFamily[];
    }
  >;
}

export interface RepoFileDescriptor {
  path: string;
  category: 'Indice' | 'Politica Mondiale' | 'Ideologie' | 'Stati';
  title: string;
  subtitle: string;
  region?: RegionId;
  slug?: string;
  eraId?: EraId;
}

export function normalizeText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function buildStateSearchBlob(state: StateRecord, era?: EraId): string {
  const erasToIndex: EraId[] = era ? [era] : ['ww1', 'ww2', 'modern'];
  const parts: string[] = [
    state.name,
    state.officialName,
    state.capital,
    state.subRegion,
    REGION_LABELS[state.region],
    state.isoCode,
    state.overview,
  ];

  for (const eraKey of erasToIndex) {
    const dossier = state.eras[eraKey];
    parts.push(
      dossier.stateTitle,
      dossier.regimeType,
      dossier.allianceOrBloc,
      dossier.headOfStateOrGov,
      dossier.executiveSummary
    );
    for (const ide of dossier.ideologies) {
      parts.push(
        ide.name,
        ide.subCurrent,
        ide.partyOrMovement,
        ide.description,
        IDEOLOGY_FAMILY_LABELS[ide.family]
      );
      for (const exp of ide.exponents) {
        parts.push(exp.name, exp.role, exp.notes);
      }
    }
  }

  return normalizeText(parts.join(' '));
}

export function filterStates(
  states: StateRecord[],
  options: AtlasFilterOptions
): StateRecord[] {
  const era: EraId = options.era ?? 'modern';
  const normalizedQuery = options.query ? normalizeText(options.query) : '';
  const queryTerms = normalizedQuery ? normalizedQuery.split(/\s+/).filter(Boolean) : [];
  const bookmarkSet = options.bookmarkedSlugs ? new Set(options.bookmarkedSlugs) : null;

  return states.filter((state) => {
    if (options.region && options.region !== 'all' && state.region !== options.region) {
      return false;
    }

    if (options.depthTier && options.depthTier !== 'all' && state.depthTier !== options.depthTier) {
      return false;
    }

    if (options.onlyBookmarked && bookmarkSet && !bookmarkSet.has(state.slug)) {
      return false;
    }

    if (options.ideologyFamily && options.ideologyFamily !== 'all') {
      const hasFamilyInEra = state.eras[era].ideologies.some(
        (ide) => ide.family === options.ideologyFamily
      );
      if (!hasFamilyInEra) {
        return false;
      }
    }

    if (queryTerms.length > 0) {
      // Search across all three eras so exponent/party queries always locate the state
      const blob = buildStateSearchBlob(state);
      for (const term of queryTerms) {
        if (!blob.includes(term)) {
          return false;
        }
      }
    }

    return true;
  });
}

export function computeIdeologyDistribution(
  states: StateRecord[],
  region: RegionId | 'all' = 'all'
): IdeologyEraStats[] {
  const scoped = region === 'all' ? states : states.filter((s) => s.region === region);
  const families = Object.keys(IDEOLOGY_FAMILY_LABELS) as IdeologyFamily[];

  return families
    .map((family) => {
      const counts: Record<EraId, number> = { ww1: 0, ww2: 0, modern: 0 };
      const entryCounts: Record<EraId, number> = { ww1: 0, ww2: 0, modern: 0 };

      for (const era of ['ww1', 'ww2', 'modern'] as EraId[]) {
        for (const state of scoped) {
          const matching = state.eras[era].ideologies.filter((i) => i.family === family);
          if (matching.length > 0) {
            counts[era] += 1;
            entryCounts[era] += matching.length;
          }
        }
      }

      return {
        family,
        label: IDEOLOGY_FAMILY_LABELS[family],
        counts,
        entryCounts,
        deltaWw1ToModern: counts.modern - counts.ww1,
      };
    })
    .sort((a, b) => b.counts.modern - a.counts.modern);
}

export function compareStates(left: StateRecord, right: StateRecord): StateComparisonSummary {
  const byEra = {} as StateComparisonSummary['byEra'];

  for (const era of ['ww1', 'ww2', 'modern'] as EraId[]) {
    const leftSet = new Set(left.eras[era].ideologies.map((i) => i.family));
    const rightSet = new Set(right.eras[era].ideologies.map((i) => i.family));

    const sharedFamilies: IdeologyFamily[] = [];
    const leftOnlyFamilies: IdeologyFamily[] = [];
    const rightOnlyFamilies: IdeologyFamily[] = [];

    for (const f of leftSet) {
      if (rightSet.has(f)) {
        sharedFamilies.push(f);
      } else {
        leftOnlyFamilies.push(f);
      }
    }

    for (const f of rightSet) {
      if (!leftSet.has(f)) {
        rightOnlyFamilies.push(f);
      }
    }

    byEra[era] = { sharedFamilies, leftOnlyFamilies, rightOnlyFamilies };
  }

  return { left, right, byEra };
}

export function validateDatasetIntegrity(states: StateRecord[]): DatasetIntegrityReport {
  const slugCounts = new Map<string, number>();
  const isoCounts = new Map<string, number>();
  const regionCounts: Record<RegionId, number> = {
    europa: 0,
    asia: 0,
    africa: 0,
    americhe: 0,
    oceania: 0,
  };
  const statesMissingIdeologies: string[] = [];
  const statesMissingExponents: string[] = [];

  let monographCount = 0;
  let compactCount = 0;
  let totalIdeologyEntries = 0;
  let totalExponents = 0;

  for (const state of states) {
    slugCounts.set(state.slug, (slugCounts.get(state.slug) ?? 0) + 1);
    isoCounts.set(state.isoCode, (isoCounts.get(state.isoCode) ?? 0) + 1);
    regionCounts[state.region] += 1;

    if (state.depthTier === 'monografia') {
      monographCount += 1;
    } else {
      compactCount += 1;
    }

    for (const era of ['ww1', 'ww2', 'modern'] as EraId[]) {
      const dossier = state.eras[era];
      if (!dossier || dossier.ideologies.length === 0) {
        statesMissingIdeologies.push(`${state.slug}:${era}`);
        continue;
      }
      totalIdeologyEntries += dossier.ideologies.length;
      for (const ide of dossier.ideologies) {
        if (!ide.exponents || ide.exponents.length === 0) {
          statesMissingExponents.push(`${state.slug}:${era}:${ide.name}`);
        } else {
          totalExponents += ide.exponents.length;
        }
      }
    }
  }

  return {
    totalStates: states.length,
    monographCount,
    compactCount,
    regionCounts,
    duplicateSlugs: [...slugCounts.entries()].filter(([, c]) => c > 1).map(([k]) => k),
    duplicateIsoCodes: [...isoCounts.entries()].filter(([, c]) => c > 1).map(([k]) => k),
    statesMissingIdeologies,
    statesMissingExponents,
    totalIdeologyEntries,
    totalExponents,
  };
}

export function generateStateMarkdown(state: StateRecord): string {
  const lines: string[] = [
    `# ${state.name} (${state.officialName})`,
    '',
    `- **Codice ISO**: \`${state.isoCode}\``,
    `- **Area geografica**: ${REGION_LABELS[state.region]} — ${state.subRegion}`,
    `- **Capitale**: ${state.capital}`,
    `- **Livello di approfondimento**: ${state.depthTier === 'monografia' ? 'Monografia integrale' : 'Scheda completa'}`,
    '',
    `## Profilo storico-politico`,
    state.overview,
    '',
  ];

  for (const era of ['ww1', 'ww2', 'modern'] as EraId[]) {
    const d = state.eras[era];
    lines.push(`---`, '', `## ${ERA_LABELS[era]}`, '');
    lines.push(`- **Denominazione storica**: ${d.stateTitle}`);
    lines.push(`- **Forma di governo / Regime**: ${d.regimeType}`);
    lines.push(`- **Collocazione internazionale**: ${d.allianceOrBloc}`);
    lines.push(`- **Vertici istituzionali**: ${d.headOfStateOrGov}`);
    lines.push('', `### Quadro politico`, d.executiveSummary, '');
    lines.push(`### Dinamiche istituzionali`, d.institutionalDynamics, '');
    lines.push(`### Correnti ideologiche, partiti ed esponenti`, '');

    for (const ide of d.ideologies) {
      lines.push(`#### ${ide.name} (${IDEOLOGY_FAMILY_LABELS[ide.family]})`);
      lines.push(`- **Sottocorrente**: ${ide.subCurrent}`);
      lines.push(`- **Partito / Movimento**: ${ide.partyOrMovement}`);
      lines.push(`- **Stato**: ${ide.status}`);
      lines.push(`- **Analisi**: ${ide.description}`);
      lines.push(`- **Esponenti principali**:`);
      for (const exp of ide.exponents) {
        const yrs = exp.years ? ` (${exp.years})` : '';
        lines.push(`  - **${exp.name}**${yrs} — *${exp.role}*: ${exp.notes}`);
      }
      lines.push('');
    }

    if (d.turningPoints.length > 0) {
      lines.push(`### Svolte principali`);
      for (const tp of d.turningPoints) {
        lines.push(`- ${tp}`);
      }
      lines.push('');
    }

    if (d.sources.length > 0) {
      lines.push(`### Fonti di riferimento`);
      for (const src of d.sources) {
        lines.push(`- ${src}`);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}

export function generateGlobalEraMarkdown(essay: GlobalEraEssay): string {
  const lines: string[] = [
    `# ${essay.title} (${essay.years})`,
    '',
    `> ${essay.subtitle}`,
    '',
    essay.leadParagraph,
    '',
    `## Architettura geopolitica`,
    essay.geopoliticalArchitecture,
    '',
    `## Panorama ideologico`,
    essay.ideologicalLandscape,
    '',
    `## Snodi diplomatici principali`,
    ...essay.diplomaticMilestones.map(
      (m) => `- **${m.year} — ${m.event}**: ${m.significance}`
    ),
    '',
    `## Assi strategici e blocchi`,
  ];

  for (const axis of essay.axes) {
    lines.push('', `### ${axis.title}`);
    lines.push(axis.description);
    lines.push(`- **Potenze e soggetti chiave**: ${axis.keyPowers.join(', ')}`);
    lines.push(
      `- **Famiglie ideologiche**: ${axis.ideologiesInvolved
        .map((f) => IDEOLOGY_FAMILY_LABELS[f])
        .join(', ')}`
    );
  }

  lines.push('', `## Esponenti globali di riferimento`);
  for (const exp of essay.keyGlobalExponents) {
    const yrs = exp.years ? ` (${exp.years})` : '';
    lines.push(`- **${exp.name}**${yrs} — *${exp.role}*: ${exp.notes}`);
  }

  lines.push('', `## Fonti`, ...essay.sources.map((s) => `- ${s}`), '');
  return lines.join('\n');
}

export function generateIdeologiesCatalogMarkdown(catalog: IdeologyCatalogEntry[]): string {
  const lines: string[] = [
    `# Tassonomia Comparata delle 12 Famiglie Ideologiche (1914–2026)`,
    '',
    `Analisi diacronica delle principali tradizioni politiche mondiali dalla Prima Guerra Mondiale all'Era Contemporanea.`,
    '',
  ];

  for (const item of catalog) {
    lines.push(`---`, '', `## ${item.label}`, '');
    lines.push(item.shortSummary, '');
    lines.push(`- **Prima Guerra Mondiale (1914–1918)**: ${item.ww1Trajectory}`);
    lines.push(`- **Seconda Guerra Mondiale (1939–1945)**: ${item.ww2Trajectory}`);
    lines.push(`- **Era Moderna e Contemporanea (1945–2026)**: ${item.modernTrajectory}`);
    lines.push(`- **Autori e testi chiave**: ${item.coreTextsAndThinkers.join(', ')}`);
    lines.push(`- **Fonti**: ${item.sources.join('; ')}`);
    lines.push('');
  }

  return lines.join('\n');
}

export function generateRepositoryReadme(states: StateRecord[]): string {
  const report = validateDatasetIntegrity(states);
  const lines: string[] = [
    `# Atlante Politico Mondiale — 1WW, 2WW ed Era Moderna`,
    '',
    `Archivio storico-politico comparato dedicato alla politica mondiale e a tutti i **${report.totalStates} Stati sovrani e riconosciuti** nelle tre grandi epoche contemporanee: **Prima Guerra Mondiale (1914–1918)**, **Seconda Guerra Mondiale (1939–1945)** ed **Era Moderna e Contemporanea (1945–2026)**.`,
    '',
    `## Consistenza dell'Archivio`,
    `- **Stati censiti**: ${report.totalStates} (193 membri ONU + Città del Vaticano, Palestina, Taiwan e Kosovo)`,
    `- **Monografie integrali**: ${report.monographCount} grandi potenze e casi-studio chiave`,
    `- **Schede complete**: ${report.compactCount} restanti Stati sovrani`,
    `- **Correnti ideologiche documentate**: ${report.totalIdeologyEntries}`,
    `- **Esponenti storici e contemporanei censiti**: ${report.totalExponents}`,
    '',
    `### Ripartizione geografica`,
    ...(['europa', 'asia', 'africa', 'americhe', 'oceania'] as RegionId[]).map(
      (r) => `- **${REGION_LABELS[r]}**: ${report.regionCounts[r]} Stati`
    ),
    '',
    `## Struttura della Repository Documentale (\`docs/\`)`,
    `- \`docs/README.md\` — Indice generale e metodologia`,
    `- \`docs/epoche/01-prima-guerra-mondiale.md\` — Saggio globale 1914–1918`,
    `- \`docs/epoche/02-seconda-guerra-mondiale.md\` — Saggio globale 1939–1945`,
    `- \`docs/epoche/03-era-moderna.md\` — Saggio globale 1945–2026`,
    `- \`docs/ideologie/tassonomia-ideologie.md\` — Enciclopedia comparata delle 12 famiglie ideologiche`,
    `- \`docs/stati/<regione>/<stato>.md\` — Dossier individuale per ciascuno dei ${report.totalStates} Stati`,
    '',
    `## Indice Completo degli Stati`,
    ...states.map(
      (s) =>
        `- [${s.name}](stati/${s.region}/${s.slug}.md) (${REGION_LABELS[s.region]} · \`${s.isoCode}\`${
          s.depthTier === 'monografia' ? ' · Monografia' : ''
        })`
    ),
    '',
  ];

  return lines.join('\n');
}

export function buildRepoFileIndex(states: StateRecord[]): RepoFileDescriptor[] {
  const files: RepoFileDescriptor[] = [
    {
      path: 'docs/README.md',
      category: 'Indice',
      title: 'Indice Generale e Metodologia',
      subtitle: `${states.length} Stati censiti · 3 epoche storiche`,
    },
    {
      path: 'docs/epoche/01-prima-guerra-mondiale.md',
      category: 'Politica Mondiale',
      title: 'Prima Guerra Mondiale (1914–1918)',
      subtitle: 'Saggio geopolitico e ideologico globale',
      eraId: 'ww1',
    },
    {
      path: 'docs/epoche/02-seconda-guerra-mondiale.md',
      category: 'Politica Mondiale',
      title: 'Seconda Guerra Mondiale (1939–1945)',
      subtitle: 'Saggio geopolitico e ideologico globale',
      eraId: 'ww2',
    },
    {
      path: 'docs/epoche/03-era-moderna.md',
      category: 'Politica Mondiale',
      title: 'Era Moderna e Contemporanea (1945–2026)',
      subtitle: 'Saggio geopolitico e ideologico globale',
      eraId: 'modern',
    },
    {
      path: 'docs/ideologie/tassonomia-ideologie.md',
      category: 'Ideologie',
      title: 'Tassonomia delle 12 Famiglie Ideologiche',
      subtitle: 'Traiettorie 1WW · 2WW · Era Moderna',
    },
  ];

  for (const state of states) {
    files.push({
      path: `docs/stati/${state.region}/${state.slug}.md`,
      category: 'Stati',
      title: state.name,
      subtitle: `${REGION_LABELS[state.region]} · ${state.capital}`,
      region: state.region,
      slug: state.slug,
    });
  }

  return files;
}
