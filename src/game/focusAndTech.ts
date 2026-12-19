import { EraId, IDEOLOGY_FAMILY_LABELS, IdeologyFamily, StateRecord } from '../data/types';
import { ConscriptionLaw, ConscriptionLawId, FocusNode, IDEOLOGY_SHORT_LABELS, TechNode } from './gameTypes';
import { defaultSubIdeologyForFamily, type SubIdeologyId } from './ideologySystem';

export const CONSCRIPTION_LAWS: ConscriptionLaw[] = [
  {
    id: 'disarmed',
    label: 'Nazione Disarmata',
    rate: 0.01,
    ppCost: 100,
    minWarSupport: 0,
    requiresWarOrAuthoritarian: false,
    requiresWar: false,
    factoryOutputModifier: 0.05,
    stabilityModifier: 0.05,
    mobilizationSpeedPerDay: 0.0005,
    description: 'Forze armate ridotte al minimo difensivo; massimo rendimento civile e stabilità.',
  },
  {
    id: 'volunteer_only',
    label: 'Solo Volontari',
    rate: 0.015,
    ppCost: 120,
    minWarSupport: 0,
    requiresWarOrAuthoritarian: false,
    requiresWar: false,
    factoryOutputModifier: 0,
    stabilityModifier: 0.02,
    mobilizationSpeedPerDay: 0.0006,
    description: 'Esercito professionale su base volontaria (1,5% della popolazione arruolabile).',
  },
  {
    id: 'limited_conscription',
    label: 'Coscrizione Limitata',
    rate: 0.025,
    ppCost: 150,
    minWarSupport: 25,
    requiresWarOrAuthoritarian: false,
    requiresWar: false,
    factoryOutputModifier: 0,
    stabilityModifier: 0,
    mobilizationSpeedPerDay: 0.0009,
    description: 'Leva parziale delle classi più giovani (2,5% arruolabili) senza impatti industriali.',
  },
  {
    id: 'extensive_conscription',
    label: 'Coscrizione Estesa',
    rate: 0.05,
    ppCost: 150,
    minWarSupport: 40,
    requiresWarOrAuthoritarian: false,
    requiresWar: false,
    factoryOutputModifier: -0.05,
    stabilityModifier: -0.04,
    mobilizationSpeedPerDay: 0.0014,
    description: 'Mobilitazione ampia delle riserve (5,0% arruolabili); leggero rallentamento produttivo.',
  },
  {
    id: 'service_by_requirement',
    label: 'Servizio Obbligatorio',
    rate: 0.1,
    ppCost: 150,
    minWarSupport: 55,
    requiresWarOrAuthoritarian: true,
    requiresWar: false,
    factoryOutputModifier: -0.1,
    stabilityModifier: -0.08,
    mobilizationSpeedPerDay: 0.0022,
    description: 'Leva di massa estesa (10,0% arruolabili). Richiede guerra o regime autoritario.',
  },
  {
    id: 'all_adults_serve',
    label: 'Tutti gli Adulti al Fronte',
    rate: 0.2,
    ppCost: 150,
    minWarSupport: 70,
    requiresWarOrAuthoritarian: true,
    requiresWar: true,
    factoryOutputModifier: -0.25,
    stabilityModifier: -0.15,
    mobilizationSpeedPerDay: 0.0035,
    description: 'Mobilitazione totale della popolazione adulta (20,0% arruolabili). Forte calo industriale.',
  },
  {
    id: 'scraping_the_barrel',
    label: 'Raschiare il Fondo del Barile',
    rate: 0.25,
    ppCost: 150,
    minWarSupport: 85,
    requiresWarOrAuthoritarian: true,
    requiresWar: true,
    factoryOutputModifier: -0.4,
    stabilityModifier: -0.25,
    mobilizationSpeedPerDay: 0.0045,
    description: 'Arruolamento estremo di emergenza (25,0% arruolabili). Gravi penalità economiche e civili.',
  },
];

export const CONSCRIPTION_LAW_BY_ID: Record<ConscriptionLawId, ConscriptionLaw> =
  Object.fromEntries(CONSCRIPTION_LAWS.map((l) => [l.id, l])) as Record<
    ConscriptionLawId,
    ConscriptionLaw
  >;

export function isAuthoritarianIdeology(family: IdeologyFamily): boolean {
  return (
    family === 'fascismo_autoritarismo' ||
    family === 'comunismo' ||
    family === 'islamismo_religioso'
  );
}

export function isDemocraticIdeology(family: IdeologyFamily): boolean {
  return (
    family === 'liberalismo' ||
    family === 'conservatorismo' ||
    family === 'socialdemocrazia' ||
    family === 'cristianesimo_politico' ||
    family === 'ecologismo'
  );
}

interface BranchTemplate {
  branchKey: string;
  family: IdeologyFamily;
  targetSubIdeology?: SubIdeologyId;
  branchLabel: string;
  partyName: string;
  exponentName: string;
  t1Title: string;
  t1Desc: string;
  t2Title: string;
  t2Desc: string;
  t3Title: string;
  t3Desc: string;
}

function getBranchCopyForFamily(
  family: IdeologyFamily,
  stateName: string,
  partyName: string,
  exponentName: string
): BranchTemplate {
  const familyLabel = IDEOLOGY_FAMILY_LABELS[family];
  const actor = exponentName ? `sotto la guida di ${exponentName}` : `attraverso ${partyName}`;

  switch (family) {
    case 'fascismo_autoritarismo':
      return {
        branchKey: family,
        family,
        branchLabel: 'Ordine Autoritario',
        partyName,
        exponentName,
        t1Title: `Mobilitazione: ${partyName.slice(0, 26)}`,
        t1Desc: `Rafforza i quadri di ${partyName} ${actor}, concentrando il potere esecutivo.`,
        t2Title: 'Stato Corporativo e Milizie',
        t2Desc: `Integra sindacati e industria di ${stateName} nello sforzo militare nazionale.`,
        t3Title: 'Dottrina Espansionista Totale',
        t3Desc: `Consolida il regime autoritario (${familyLabel}), accelerando giustificazioni belliche e coscrizione.`,
      };
    case 'comunismo':
      return {
        branchKey: family,
        family,
        branchLabel: 'Via Rivoluzionaria',
        partyName,
        exponentName,
        t1Title: `Avanguardia: ${partyName.slice(0, 26)}`,
        t1Desc: `Organizza consigli operai e comitati rivoluzionari ${actor}.`,
        t2Title: 'Piani Quinquennali Collettivi',
        t2Desc: `Nazionalizza l'industria pesante di ${stateName} per una rapida espansione bellica.`,
        t3Title: 'Internazionale e Fronte Popolare',
        t3Desc: `Instaura una repubblica socialista (${familyLabel}) con mobilitazione di massa e difesa ideologica.`,
      };
    case 'liberalismo':
      return {
        branchKey: family,
        family,
        branchLabel: 'Costituzionalismo Liberale',
        partyName,
        exponentName,
        t1Title: `Riforma: ${partyName.slice(0, 28)}`,
        t1Desc: `Rafforza il parlamento e le garanzie civili di ${stateName} ${actor}.`,
        t2Title: 'Mercati Aperti e Ricerca Civile',
        t2Desc: `Attrai investimenti e capitale tecnico stimolando fabbriche civili e scienza.`,
        t3Title: 'Coalizione delle Democrazie',
        t3Desc: `Consolida la repubblica costituzionale (${familyLabel}) con alta stabilità e consenso interno.`,
      };
    case 'socialdemocrazia':
      return {
        branchKey: family,
        family,
        branchLabel: 'Patto Socialdemocratico',
        partyName,
        exponentName,
        t1Title: `Programma: ${partyName.slice(0, 26)}`,
        t1Desc: `Promuove il compromesso sociale e il welfare di ${stateName} ${actor}.`,
        t2Title: 'Welfare Industriale e Coesione',
        t2Desc: `Eleva la stabilità nazionale e la produttività delle fabbriche civili.`,
        t3Title: 'Democrazia del Lavoro',
        t3Desc: `Rende egemone la linea socialdemocratica (${familyLabel}) con forte coesione popolare.`,
      };
    case 'conservatorismo':
      return {
        branchKey: family,
        family,
        branchLabel: 'Ordine Conservatore',
        partyName,
        exponentName,
        t1Title: `Continuità: ${partyName.slice(0, 25)}`,
        t1Desc: `Tutela istituzioni storiche, forze armate e ceti produttivi di ${stateName} ${actor}.`,
        t2Title: 'Bilancio Solido e Difesa Nazionale',
        t2Desc: `Potenzia arsenali difensivi e infrastrutture strategiche senza squilibri sociali.`,
        t3Title: 'Sovranità e Stabilità Statale',
        t3Desc: `Consolida la maggioranza conservatrice (${familyLabel}) con forte disciplina militare.`,
      };
    case 'nazionalismo':
      return {
        branchKey: family,
        family,
        branchLabel: 'Sovranità Nazionale',
        partyName,
        exponentName,
        t1Title: `Risveglio: ${partyName.slice(0, 26)}`,
        t1Desc: `Mobilita l'identità nazionale e l'indipendenza strategica di ${stateName} ${actor}.`,
        t2Title: 'Autarchia e Difesa dei Confini',
        t2Desc: `Rafforza il supporto bellico, la coscrizione e le fabbriche d'armamenti.`,
        t3Title: 'Grande Disegno Nazionale',
        t3Desc: `Affermazione nazionalista (${familyLabel}): riduzione dei tempi di giustificazione e nuove divisioni.`,
      };
    case 'cristianesimo_politico':
      return {
        branchKey: family,
        family,
        branchLabel: 'Centro Cristiano-Democratico',
        partyName,
        exponentName,
        t1Title: `Mediazione: ${partyName.slice(0, 24)}`,
        t1Desc: `Costruisce una coalizione interclassista e moderata in ${stateName} ${actor}.`,
        t2Title: 'Ricostruzione Sociale ed Economica',
        t2Desc: `Espande l'economia sociale di mercato con stabilità duratura e consenso ampio.`,
        t3Title: 'Patto Costituzionale Stabile',
        t3Desc: `Afferma il blocco cristiano-democratico (${familyLabel}) come baricentro dello Stato.`,
      };
    case 'populismo_riformismo':
      return {
        branchKey: family,
        family,
        branchLabel: 'Svolta Sovranista / Riformista',
        partyName,
        exponentName,
        t1Title: `Mandato Popolare: ${partyName.slice(0, 20)}`,
        t1Desc: `Ridisegna gli equilibri parlamentari di ${stateName} ${actor}.`,
        t2Title: 'Protezionismo e Industria Interna',
        t2Desc: `Reindirizza spesa pubblica verso fabbriche interne e consenso diretto.`,
        t3Title: 'Nuovo Corso Sovranista',
        t3Desc: `Consolida il blocco populista-riformista (${familyLabel}) con elevato potere politico.`,
      };
    case 'islamismo_religioso':
      return {
        branchKey: family,
        family,
        branchLabel: 'Ordine Confessionale',
        partyName,
        exponentName,
        t1Title: `Dottrina: ${partyName.slice(0, 27)}`,
        t1Desc: `Radica le istituzioni politico-religiose di ${stateName} ${actor}.`,
        t2Title: 'Rete Comunitaria e Guardie Statali',
        t2Desc: `Incrementa coesione ideologica, reclutamento e apparato difensivo.`,
        t3Title: 'Egemonia Confessionale',
        t3Desc: `Consolida l'ordine politico-religioso (${familyLabel}) e la mobilitazione interna.`,
      };
    case 'ecologismo':
      return {
        branchKey: family,
        family,
        branchLabel: 'Transizione Ecologica',
        partyName,
        exponentName,
        t1Title: `Agenda Verde: ${partyName.slice(0, 22)}`,
        t1Desc: `Avvia la transizione energetica e scientifica di ${stateName} ${actor}.`,
        t2Title: 'Innovazione Pulita e Ricerca',
        t2Desc: `Accelera la ricerca scientifica e modernizza infrastrutture e stabilità.`,
        t3Title: 'Modello Sostenibile Avanzato',
        t3Desc: `Consolida il governo ecologista (${familyLabel}) con forte spinta tecnologica.`,
      };
    case 'libertarismo':
      return {
        branchKey: family,
        family,
        branchLabel: 'Riforma Liberista',
        partyName,
        exponentName,
        t1Title: `Deregulation: ${partyName.slice(0, 22)}`,
        t1Desc: `Taglia i vincoli burocratici in ${stateName} ${actor}.`,
        t2Title: 'Capitale Privato e Industria Agile',
        t2Desc: `Incrementa rapidamente la capacità civile e la velocità tecnologica.`,
        t3Title: 'Repubblica di Mercato',
        t3Desc: `Consolida l'indirizzo libertario (${familyLabel}) massimizzando l'output industriale.`,
      };
    case 'anarchismo_sindacalismo':
    default:
      return {
        branchKey: family,
        family,
        branchLabel: 'Sindacalismo Rivoluzionario',
        partyName,
        exponentName,
        t1Title: `Collettivi: ${partyName.slice(0, 25)}`,
        t1Desc: `Organizza milizie popolari e sindacati autogestiti in ${stateName} ${actor}.`,
        t2Title: 'Produzione Autogestita',
        t2Desc: `Converte le officine di ${stateName} in arsenali diffusi e resistenti.`,
        t3Title: 'Federazione Popolare Armata',
        t3Desc: `Afferma la linea sindacalista (${familyLabel}) con alta percentuale di arruolabili.`,
      };
  }
}

/**
 * Generates a complete, bespoke Political (ideology-driven) + Industrial Focus Tree
 * for ANY of the 197 states in the selected era.
 */
export function generateNationFocusTree(state: StateRecord, era: EraId): FocusNode[] {
  const dossier = state.eras[era];
  const nodes: FocusNode[] = [];

  // 1. Collect unique ideological families actually present in the state's era dossier
  const seenFamilies = new Set<IdeologyFamily>();
  const branches: BranchTemplate[] = [];

  for (const entry of dossier.ideologies) {
    if (seenFamilies.has(entry.family)) continue;
    seenFamilies.add(entry.family);
    const leadExponent = entry.exponents[0]?.name ?? dossier.headOfStateOrGov;
    branches.push({
      ...getBranchCopyForFamily(entry.family, state.name, entry.partyOrMovement, leadExponent),
      targetSubIdeology: defaultSubIdeologyForFamily(entry.family, era, state.slug),
    });
    if (branches.length >= 3) break;
  }

  // Ensure every nation always has distinct ideological choices across Democracy, Communism, Fascism/Nazism & Theology
  const fallbackFamiliesByEra: Record<EraId, IdeologyFamily[]> = {
    ww1: ['nazionalismo', 'liberalismo', 'comunismo', 'conservatorismo'],
    ww2: ['fascismo_autoritarismo', 'liberalismo', 'comunismo', 'nazionalismo'],
    modern: ['liberalismo', 'populismo_riformismo', 'socialdemocrazia', 'comunismo'],
  };

  for (const fam of fallbackFamiliesByEra[era]) {
    if (branches.length >= 3) break;
    if (seenFamilies.has(fam)) continue;
    seenFamilies.add(fam);
    branches.push({
      ...getBranchCopyForFamily(
        fam,
        state.name,
        `Movimento ${IDEOLOGY_SHORT_LABELS[fam]} di ${state.name}`,
        ''
      ),
      targetSubIdeology: defaultSubIdeologyForFamily(fam, era, state.slug),
    });
  }

  // Add dedicated Nazismo / Ultratotalitarismo branch if not already leading with Nazionalsocialismo
  if (!branches.some((b) => b.targetSubIdeology === 'nazionalsocialismo')) {
    branches.push({
      branchKey: 'nazismo_dottrina',
      family: 'fascismo_autoritarismo',
      targetSubIdeology: era === 'modern' ? 'neonazismo' : 'nazionalsocialismo',
      branchLabel: 'Via Nazionalsocialista',
      partyName: `Avanguardia Nazionalsocialista di ${state.name}`,
      exponentName: '',
      t1Title: 'Egemonia del Partito Unico',
      t1Desc: `Instaura il principio di comando assoluto in ${state.name}, sciogliendo i partiti rivali.`,
      t2Title: 'Riarmo Totale & Stato-Caserma',
      t2Desc: `Subordina l’intera industria nazionale alla produzione bellica e alla leva di massa.`,
      t3Title: 'Ordine Nazionalsocialista',
      t3Desc: `Proclama un regime nazionalsocialista con giustificazioni belliche lampo e forte attacco militare.`,
    });
  }

  // Add dedicated Teologismo / Teocrazia branch adapted to the nation's region/tradition
  if (!seenFamilies.has('islamismo_religioso')) {
    const isCatholicRegion =
      state.region === 'americhe' ||
      ['italia', 'spagna', 'portogallo', 'polonia', 'francia', 'irlanda', 'austria', 'belgio', 'croazia', 'filippine', 'citta-del-vaticano'].includes(
        state.slug
      );
    const isOrthodox = ['russia', 'grecia', 'serbia', 'romania', 'bulgaria', 'ucraina', 'georgia', 'armenia', 'etiopia', 'jugoslavia'].includes(
      state.slug
    );
    const isHindu = ['india', 'nepal', 'raj-britannico'].includes(state.slug);
    const isBuddhist = ['bhutan', 'thailandia', 'birmania', 'cambogia', 'laos', 'sri-lanka', 'mongolia'].includes(state.slug);
    const isIslamic =
      state.subRegion.toLowerCase().includes('medio oriente') ||
      state.subRegion.toLowerCase().includes('nord africa') ||
      ['turchia', 'iran', 'iraq', 'arabia-saudita', 'egitto', 'egitto-britannico', 'pakistan', 'indonesia', 'indie-orientali-olandesi', 'marocco', 'algeria', 'afghanistan'].includes(
        state.slug
      );

    const theoSub: SubIdeologyId = isIslamic
      ? state.slug === 'iran'
        ? 'teocrazia_islamica_sciita'
        : 'teocrazia_islamica_sunnita'
      : isCatholicRegion
        ? 'teocrazia_cattolica'
        : isOrthodox
          ? 'teocrazia_ortodossa'
          : isHindu
            ? 'teocrazia_induista'
            : isBuddhist
              ? 'teocrazia_buddhista'
              : 'teocrazia_protestante';

    branches.push({
      branchKey: 'teologismo_dottrina',
      family: isIslamic ? 'islamismo_religioso' : isCatholicRegion ? 'cristianesimo_politico' : 'conservatorismo',
      targetSubIdeology: theoSub,
      branchLabel: 'Via Teologica / Teocrazia',
      partyName: `Consiglio Teocratico di ${state.name}`,
      exponentName: '',
      t1Title: 'Primato della Legge Sacra',
      t1Desc: `Fonde l’autorità spirituale e le istituzioni civili di ${state.name} in un unico ordinamento teologico.`,
      t2Title: 'Ordini Militanti & Guardia Sacra',
      t2Desc: `Eleva coesione religiosa, potere politico giornaliero e percentuale di cittadini mobilitabili.`,
      t3Title: 'Stato Teocratico Integrale',
      t3Desc: `Consacra la teocrazia nazionale con forte stabilità dottrinale e mobilitazione ideologica.`,
    });
  }

  // Root Political Focus
  const rootPolId = 'pol_root';
  nodes.push({
    id: rootPolId,
    title: `Stato della Nazione: ${state.name}`,
    subtitle: dossier.stateTitle,
    description: `Valuta gli equilibri istituzionali di ${dossier.stateTitle} (${dossier.regimeType}) sotto ${dossier.headOfStateOrGov} e definisci la rotta politica della nazione.`,
    category: 'political',
    branchId: 'root',
    branchLabel: 'Indirizzo Politico',
    exponentRef: dossier.headOfStateOrGov,
    daysRequired: 35,
    prerequisites: [],
    mutuallyExclusiveWith: [],
    col: Math.floor((branches.length - 1) / 2),
    row: 0,
    effects: {
      politicalPower: 120,
      stability: 4,
    },
  });

  // Create mutually exclusive branch tier-1 IDs
  const tier1Ids = branches.map((b) => `pol_${b.branchKey}_1`);

  branches.forEach((branch, idx) => {
    const id1 = `pol_${branch.branchKey}_1`;
    const id2 = `pol_${branch.branchKey}_2`;
    const id3 = `pol_${branch.branchKey}_3`;
    const exclusive = tier1Ids.filter((x) => x !== id1);
    const isAggro =
      branch.family === 'fascismo_autoritarismo' ||
      branch.family === 'nazionalismo' ||
      branch.family === 'comunismo' ||
      branch.branchKey === 'nazismo_dottrina' ||
      branch.branchKey === 'teologismo_dottrina';

    nodes.push({
      id: id1,
      title: branch.t1Title,
      subtitle: branch.branchLabel,
      description: branch.t1Desc,
      category: 'political',
      branchId: branch.family,
      branchLabel: branch.branchLabel,
      ideologyFamily: branch.family,
      partyRef: branch.partyName,
      exponentRef: branch.exponentName || undefined,
      daysRequired: 50,
      prerequisites: [rootPolId],
      mutuallyExclusiveWith: exclusive,
      col: idx,
      row: 1,
      effects: {
        politicalPower: 60,
        ideologyShift: { family: branch.family, amount: 18 },
        warSupport: isAggro ? 8 : 2,
        stability: isAggro ? -2 : 6,
      },
    });

    nodes.push({
      id: id2,
      title: branch.t2Title,
      subtitle: IDEOLOGY_FAMILY_LABELS[branch.family],
      description: branch.t2Desc,
      category: 'political',
      branchId: branch.family,
      branchLabel: branch.branchLabel,
      ideologyFamily: branch.family,
      partyRef: branch.partyName,
      exponentRef: branch.exponentName || undefined,
      daysRequired: 60,
      prerequisites: [id1],
      mutuallyExclusiveWith: [],
      col: idx,
      row: 2,
      effects: isAggro
        ? {
            ideologyShift: { family: branch.family, amount: 22 },
            militaryFactories: 2,
            warSupport: 10,
            manpowerRateBonus: 0.015,
          }
        : {
            ideologyShift: { family: branch.family, amount: 22 },
            civilianFactories: 2,
            stability: 10,
            researchSpeedBonus: 0.06,
          },
    });

    nodes.push({
      id: id3,
      title: branch.t3Title,
      subtitle: 'Apice Ideologico',
      description: branch.t3Desc,
      category: 'political',
      branchId: branch.family,
      branchLabel: branch.branchLabel,
      ideologyFamily: branch.family,
      partyRef: branch.partyName,
      exponentRef: branch.exponentName || undefined,
      daysRequired: 70,
      prerequisites: [id2],
      mutuallyExclusiveWith: [],
      col: idx,
      row: 3,
      effects: isAggro
        ? {
            setRulingIdeology: branch.family,
            setSubIdeology: branch.targetSubIdeology,
            ideologyShift: { family: branch.family, amount: 25 },
            justificationSpeedBonus: 0.2,
            militaryAttackBonus: 0.08,
            freeDivisions: 3,
            politicalPower: 80,
          }
        : {
            setRulingIdeology: branch.family,
            setSubIdeology: branch.targetSubIdeology,
            ideologyShift: { family: branch.family, amount: 25 },
            stability: 12,
            civilianFactories: 2,
            researchSpeedBonus: 0.08,
            politicalPower: 100,
          },
    });
  });

  // 2. Industrial & Economic Focus Tree (3 columns: Civile, Bellico, Scientifico)
  const eraInfraName =
    era === 'ww1'
      ? 'Rete Ferroviaria Strategica'
      : era === 'ww2'
      ? 'Autostrade e Logistica Pesante'
      : 'Corridoi Energetici e Digitali';

  const eraMilName =
    era === 'ww1'
      ? 'Arsenali d’Artiglieria'
      : era === 'ww2'
      ? 'Complesso Meccanizzato Bellico'
      : 'Industria Difesa Alta Tecnologia';

  const eraSciName =
    era === 'ww1'
      ? 'Politecnico Nazionale'
      : era === 'ww2'
      ? 'Istituto di Ricerca Avanzata'
      : 'Polo Scientifico e Semiconduttori';

  const industrialNodes: FocusNode[] = [
    {
      id: 'ind_root',
      title: `Piano Economico di ${state.name}`,
      subtitle: 'Fondamenta Industriali',
      description: `Censimento delle risorse produttive di ${state.name} e coordinamento tra ministeri civili e difesa.`,
      category: 'industrial',
      branchId: 'ind_root',
      branchLabel: 'Economia',
      daysRequired: 35,
      prerequisites: [],
      mutuallyExclusiveWith: [],
      col: 1,
      row: 0,
      effects: {
        civilianFactories: 1,
        infrastructure: 1,
        politicalPower: 40,
      },
    },
    // Column 0: Civilian & Infrastructure
    {
      id: 'ind_civ_1',
      title: eraInfraName,
      subtitle: 'Infrastrutture',
      description: 'Espande i collegamenti logistici interni riducendo i costi di approvvigionamento.',
      category: 'industrial',
      branchId: 'ind_civ',
      branchLabel: 'Sviluppo Civile',
      daysRequired: 50,
      prerequisites: ['ind_root'],
      mutuallyExclusiveWith: [],
      col: 0,
      row: 1,
      effects: {
        infrastructure: 2,
        civilianFactories: 2,
        stability: 4,
      },
    },
    {
      id: 'ind_civ_2',
      title: 'Distretti Industriali Civili',
      subtitle: 'Espansione Produttiva',
      description: 'Costruzione di nuovi impianti manifatturieri per rafforzare la potenza economica nazionale.',
      category: 'industrial',
      branchId: 'ind_civ',
      branchLabel: 'Sviluppo Civile',
      daysRequired: 60,
      prerequisites: ['ind_civ_1'],
      mutuallyExclusiveWith: [],
      col: 0,
      row: 2,
      effects: {
        civilianFactories: 3,
        stability: 5,
      },
    },
    // Column 1: Science & Extra Research Slot
    {
      id: 'ind_sci_1',
      title: eraSciName,
      subtitle: 'Capitale Tecnico',
      description: 'Finanzia laboratori universitari e ingegneria applicata per accelerare tutte le ricerche.',
      category: 'industrial',
      branchId: 'ind_sci',
      branchLabel: 'Scienza & Ricerca',
      daysRequired: 55,
      prerequisites: ['ind_root'],
      mutuallyExclusiveWith: [],
      col: 1,
      row: 1,
      effects: {
        researchSpeedBonus: 0.1,
        civilianFactories: 1,
      },
    },
    {
      id: 'ind_sci_2',
      title: 'Consiglio Nazionale delle Ricerche',
      subtitle: '+1 Slot di Ricerca',
      description: 'Crea un polo scientifico permanente che sblocca uno slot di ricerca aggiuntivo.',
      category: 'industrial',
      branchId: 'ind_sci',
      branchLabel: 'Scienza & Ricerca',
      daysRequired: 70,
      prerequisites: ['ind_sci_1'],
      mutuallyExclusiveWith: [],
      col: 1,
      row: 2,
      effects: {
        extraResearchSlot: 1,
        researchSpeedBonus: 0.06,
      },
    },
    // Column 2: Military Rearmament
    {
      id: 'ind_mil_1',
      title: eraMilName,
      subtitle: 'Riarmo',
      description: 'Apre nuove linee produttive dedicate a munizioni, veicoli e armamenti campali.',
      category: 'industrial',
      branchId: 'ind_mil',
      branchLabel: 'Industria Bellica',
      daysRequired: 50,
      prerequisites: ['ind_root'],
      mutuallyExclusiveWith: [],
      col: 2,
      row: 1,
      effects: {
        militaryFactories: 2,
        warSupport: 6,
      },
    },
    {
      id: 'ind_mil_2',
      title: 'Arsenali di Mobilitazione',
      subtitle: 'Industria Pesante',
      description: 'Conversione su vasta scala delle acciaierie in impianti militari ad alta capacità.',
      category: 'industrial',
      branchId: 'ind_mil',
      branchLabel: 'Industria Bellica',
      daysRequired: 60,
      prerequisites: ['ind_mil_1'],
      mutuallyExclusiveWith: [],
      col: 2,
      row: 2,
      effects: {
        militaryFactories: 3,
        freeDivisions: 2,
        militaryAttackBonus: 0.05,
      },
    },
    // Apex Industrial Focus
    {
      id: 'ind_apex',
      title: 'Economia di Guerra Integrata',
      subtitle: 'Apice Industriale',
      description: 'Sincronizza apparato civile, accademia scientifica e fabbriche belliche al massimo potenziale.',
      category: 'industrial',
      branchId: 'ind_apex',
      branchLabel: 'Mobilitazione',
      daysRequired: 70,
      prerequisites: ['ind_civ_2', 'ind_mil_2'],
      mutuallyExclusiveWith: [],
      col: 1,
      row: 3,
      effects: {
        civilianFactories: 2,
        militaryFactories: 3,
        manpowerRateBonus: 0.015,
        researchSpeedBonus: 0.05,
      },
    },
  ];

  return [...nodes, ...industrialNodes];
}

/**
 * Era-authentic 3-domain Tech Tree (Militare, Industriale, Scientifico).
 * Every tech carries `minPowerRequired` so access is genuinely proportional to nation strength!
 */
export function getTechTreeForEra(era: EraId): TechNode[] {
  const milNames: Record<EraId, [string, string, string][]> = {
    ww1: [
      ['Fanteria di Trincea', 'Tier I · Base', 'Tattiche difensive con mitragliatrici leggere e reticolati.'],
      ['Artiglieria Pesante a Tiro Indiretto', 'Tier II · Media Potenza', 'Sbarramenti coordinati e batterie d’assedio pesanti.'],
      ['Corazzati Primordiali & Aviazione', 'Tier III · Potenza Regionale', 'Carri d’assalto per sfondamento e ricognizione aerea.'],
      ['Dottrina Stoßtruppen & Guerra Combinata', 'Tier IV · Grande Potenza', 'Tattiche d’infiltrazione rapida con supporto aereo-artiglieria.'],
    ],
    ww2: [
      ['Armamenti Fanteria 1939', 'Tier I · Base', 'Fucili semiautomatici, mortai campali e armi anticarro.'],
      ['Divisioni Corazzate Medie', 'Tier II · Media Potenza', 'Carri medi bilanciati e fanteria motorizzata.'],
      ['Dottrina Blitzkrieg & Supporto Aereo', 'Tier III · Potenza Regionale', 'Sfondamenti meccanizzati coordinati con bombardieri tattici.'],
      ['Corazzati Pesanti & Guerra Anfibia Globale', 'Tier IV · Grande Potenza', 'Proiezione intercontinentale e supremazia aereo-navale.'],
    ],
    modern: [
      ['Fanteria Digitalizzata & Anticarro Guidato', 'Tier I · Base', 'Sistemi portatili di precisione e comunicazioni cifrate.'],
      ['Droni Tattici UAV & Guerra Elettronica', 'Tier II · Media Potenza', 'Ricognizione persistente, munizioni circuitanti e jamming.'],
      ['Difesa Missilistica Integrata & Stealth', 'Tier III · Potenza Regionale', 'Scudo antiaereo multilivello e velivoli a bassa osservabilità.'],
      ['Guerra Net-Centrica & Sistemi Ipersonici', 'Tier IV · Grande Potenza', 'Comando multi-dominio spaziale, cyber e vettori ipersonici.'],
    ],
  };

  const indNames: Record<EraId, [string, string, string][]> = {
    ww1: [
      ['Standardizzazione Officine', 'Tier I · Base', 'Uniformazione dei calibri e dei turni di produzione.'],
      ['Logistica Ferroviaria di Mobilitazione', 'Tier II · Media Potenza', 'Trasporto rapido di divisioni e rifornimenti verso il fronte.'],
      ['Chimica Industriale & Acciaierie Pesanti', 'Tier III · Potenza Regionale', 'Produzione massiva di esplosivi, nitrati e acciaio bellico.'],
      ['Economia Totale Pianificata', 'Tier IV · Grande Potenza', 'Conversione completa del sistema produttivo nazionale.'],
    ],
    ww2: [
      ['Catena di Montaggio Bellica', 'Tier I · Base', 'Produzione in serie di veicoli e materiali da campo.'],
      ['Estrazione Sintetica & Gomma', 'Tier II · Media Potenza', 'Autonomia nei carburanti sintetici e materie strategiche.'],
      ['Industria Dispersa & Antiaerea', 'Tier III · Potenza Regionale', 'Impianti decentrati resistenti ai bombardamenti strategici.'],
      ['Super-Produzione Industriale Totale', 'Tier IV · Grande Potenza', 'Saturazione logistica capace di sostenere fronti multipli.'],
    ],
    modern: [
      ['Automazione Industriale 4.0', 'Tier I · Base', 'Linee manifatturiere robotizzate ad alta efficienza.'],
      ['Logistica Intermodale & Reti Energetiche', 'Tier II · Media Potenza', 'Resilienza energetica e approvvigionamento rapido.'],
      ['Filiere Critiche & Terre Rare', 'Tier III · Potenza Regionale', 'Autonomia strategica nei materiali avanzati e batterie.'],
      ['Manifattura Sovrana su Scala Globale', 'Tier IV · Grande Potenza', 'Capacità industriale autonoma ad altissima densità tecnologica.'],
    ],
  };

  const sciNames: Record<EraId, [string, string, string][]> = {
    ww1: [
      ['Telegrafia Senza Fili & Cifratura', 'Tier I · Base', 'Comunicazioni radio di comando e decrittazione tattica.'],
      ['Medicina da Campo & Profilassi', 'Tier II · Media Potenza', 'Ospedali mobili avanzati che riducono drasticamente le perdite.'],
      ['Aeronautica & Motori ad Alta Quota', 'Tier III · Potenza Regionale', 'Propulsori leggeri e aerodinamica di nuova generazione.'],
      ['Fisica Applicata & Telemetria Avanzata', 'Tier IV · Grande Potenza', 'Calcolo balistico di precisione e sorveglianza acustica.'],
    ],
    ww2: [
      ['Calcolo Elettromeccanico & Crittografia', 'Tier I · Base', 'Decifrazione dei segnali nemici e velocizzazione della ricerca.'],
      ['Radar Decimetrico & Sonar', 'Tier II · Media Potenza', 'Avvistamento precoce aereo e lotta antisommergibile.'],
      ['Propulsione a Reazione & Missilistica', 'Tier III · Potenza Regionale', 'Motori jet e primi razzi balistici a lungo raggio.'],
      ['Programma Nucleare Strategico', 'Tier IV · Grande Potenza', 'Fissione nucleare: deterrenza suprema e supremazia scientifica.'],
    ],
    modern: [
      ['Sicurezza Informatica & Crittografia', 'Tier I · Base', 'Protezione delle infrastrutture critiche e cyber-intelligence.'],
      ['Intelligenza Artificiale Decisionale', 'Tier II · Media Potenza', 'Analisi predittiva logistica e accelerazione della R&S.'],
      ['Semiconduttori Avanzati & Satelliti LEO', 'Tier III · Potenza Regionale', 'Costellazioni orbitali di osservazione e chip sub-3nm.'],
      ['Calcolo Quantistico & Fusione Strategica', 'Tier IV · Grande Potenza', 'Frontiera scientifica di potenza globale e deterrenza avanzata.'],
    ],
  };

  const powerGates: [number, number, number, number] = [10, 32, 52, 72];
  const dayCosts: [number, number, number, number] = [45, 65, 85, 110];

  const techs: TechNode[] = [];

  // Military
  milNames[era].forEach(([title, subtitle, description], idx) => {
    const tier = (idx + 1) as 1 | 2 | 3 | 4;
    techs.push({
      id: `tech_mil_${tier}`,
      domain: 'military',
      tier,
      title,
      subtitle,
      description,
      minPowerRequired: powerGates[idx],
      baseDays: dayCosts[idx],
      prerequisites: idx === 0 ? [] : [`tech_mil_${idx}`],
      effects: {
        militaryAttack: 0.08 + idx * 0.04,
        militaryDefense: 0.06 + idx * 0.03,
      },
    });
  });

  // Industrial
  indNames[era].forEach(([title, subtitle, description], idx) => {
    const tier = (idx + 1) as 1 | 2 | 3 | 4;
    techs.push({
      id: `tech_ind_${tier}`,
      domain: 'industrial',
      tier,
      title,
      subtitle,
      description,
      minPowerRequired: powerGates[idx],
      baseDays: dayCosts[idx],
      prerequisites: idx === 0 ? [] : [`tech_ind_${idx}`],
      effects: {
        industrialOutput: 0.1 + idx * 0.05,
        stabilityBonus: idx >= 2 ? 3 : 2,
      },
    });
  });

  // Scientific
  sciNames[era].forEach(([title, subtitle, description], idx) => {
    const tier = (idx + 1) as 1 | 2 | 3 | 4;
    techs.push({
      id: `tech_sci_${tier}`,
      domain: 'scientific',
      tier,
      title,
      subtitle,
      description,
      minPowerRequired: powerGates[idx],
      baseDays: dayCosts[idx],
      prerequisites: idx === 0 ? [] : [`tech_sci_${idx}`],
      effects: {
        researchSpeed: 0.08 + idx * 0.03,
        manpowerEfficiency: idx === 1 ? 0.12 : 0.04,
        justificationSpeed: idx >= 2 ? 0.08 : 0,
      },
    });
  });

  return techs;
}
