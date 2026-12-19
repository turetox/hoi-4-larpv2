import { EraId, IdeologyFamily, StateRecord } from '../data/types';

export type IdeologyMacroGroup =
  | 'comunismo'
  | 'fascismo'
  | 'nazismo'
  | 'democrazia'
  | 'teologismo'
  | 'altre';

export type SubIdeologyId =
  // COMUNISMO (8 varianti)
  | 'marxismo_leninismo'
  | 'stalinismo'
  | 'trotzkismo'
  | 'maoismo'
  | 'titoismo'
  | 'eurocomunismo'
  | 'comunismo_consiliare'
  | 'juche'
  // FASCISMO (6 varianti)
  | 'fascismo_classico'
  | 'falangismo'
  | 'fascismo_clericale'
  | 'legionarismo'
  | 'stato_novo'
  | 'militarismo_imperiale'
  // NAZISMO (5 varianti)
  | 'nazionalsocialismo'
  | 'strasserismo'
  | 'nazismo_esoterico'
  | 'nazionalbolscevismo'
  | 'neonazismo'
  // DEMOCRAZIA (8 varianti)
  | 'democrazia_liberale'
  | 'socialdemocrazia_dem'
  | 'democrazia_conservatrice'
  | 'democrazia_cristiana'
  | 'democrazia_diretta'
  | 'democrazia_presidenziale'
  | 'socialismo_democratico'
  | 'democrazia_ecologista'
  // TEOLOGISMO / TEOCRAZIA (7 varianti)
  | 'teocrazia_islamica_sciita'
  | 'teocrazia_islamica_sunnita'
  | 'teocrazia_cattolica'
  | 'teocrazia_ortodossa'
  | 'teocrazia_protestante'
  | 'teocrazia_induista'
  | 'teocrazia_buddhista'
  // MONARCHIA, ANARCHISMO, LIBERTARISMO, NAZIONALISMO & TECNOCRAZIA (8 varianti)
  | 'monarchia_assoluta'
  | 'monarchia_costituzionale'
  | 'anarco_sindacalismo'
  | 'anarco_comunismo'
  | 'anarco_capitalismo'
  | 'ultranazionalismo_irredentista'
  | 'populismo_sovranista'
  | 'tecnocrazia_meritocratica';

export interface SubIdeologySpec {
  id: SubIdeologyId;
  name: string;
  shortName: string;
  macroGroup: IdeologyMacroGroup;
  parentFamily: IdeologyFamily;
  color: string;
  summary: string;
  keyExponents: string;
  isAuthoritarian: boolean;
  isDemocratic: boolean;
  isTheocratic: boolean;
  /** Applied directly to war justification days (negative = faster) */
  warJustifyDaysDelta: number;
  /** Extra Political Power per day */
  ppDailyBonus: number;
  /** Extra recruitable manpower share (e.g. 0.015 = +1.5%) */
  recruitableBonus: number;
  /** Extra research speed multiplier (e.g. 0.08 = +8%) */
  researchSpeedBonus: number;
  /** Extra military attack bonus */
  militaryAttackBonus: number;
  /** One-time shift on adoption */
  stabilityShiftOnAdopt: number;
  warSupportShiftOnAdopt: number;
}

export const MACRO_GROUP_META: Record<
  IdeologyMacroGroup,
  { label: string; shortLabel: string; color: string; description: string }
> = {
  comunismo: {
    label: 'Comunismo',
    shortLabel: 'Comunismo',
    color: '#DC2626',
    description: 'Marxismo-Leninismo, Stalinismo, Trotzkismo, Maoismo, Titoismo, Eurocomunismo, Consiliare e Juche.',
  },
  fascismo: {
    label: 'Fascismo',
    shortLabel: 'Fascismo',
    color: '#B45309',
    description: 'Fascismo Classico, Falangismo, Fascismo Clericale, Legionarismo, Estado Novo e Militarismo.',
  },
  nazismo: {
    label: 'Nazismo',
    shortLabel: 'Nazismo',
    color: '#5C2418',
    description: 'Nazionalsocialismo, Strasserismo, Nazismo Esoterico, Nazionalbolscevismo e Neonazismo.',
  },
  democrazia: {
    label: 'Democrazia',
    shortLabel: 'Democrazia',
    color: '#2563EB',
    description: 'Liberale, Socialdemocrazia, Conservatrice, Cristiana, Diretta, Presidenziale, Socialista ed Ecologista.',
  },
  teologismo: {
    label: 'Teologismo & Teocrazia',
    shortLabel: 'Teologismo',
    color: '#0D9488',
    description: 'Teocrazia Islamica (Sciita e Sunnita), Cattolica, Ortodossa, Protestante, Induista e Buddhista.',
  },
  altre: {
    label: 'Monarchia, Anarchia & Altre',
    shortLabel: 'Altre Dottrine',
    color: '#7C3AED',
    description: 'Monarchia Assoluta e Costituzionale, Anarco-Sindacalismo, Anarco-Comunismo, Anarco-Capitalismo, Irredentismo, Populismo e Tecnocrazia.',
  },
};

export const MACRO_GROUP_ORDER: IdeologyMacroGroup[] = [
  'comunismo',
  'fascismo',
  'nazismo',
  'democrazia',
  'teologismo',
  'altre',
];

export const SUB_IDEOLOGIES: SubIdeologySpec[] = [
  // ===================== COMUNISMO (8) =====================
  {
    id: 'marxismo_leninismo',
    name: 'Marxismo-Leninismo',
    shortName: 'Marxismo-Leninismo',
    macroGroup: 'comunismo',
    parentFamily: 'comunismo',
    color: '#DC2626',
    summary: 'Partito d’avanguardia, centralismo democratico, soviet operai e pianificazione economica statale.',
    keyExponents: 'V. Lenin, Ho Chi Minh, Fidel Castro',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -18,
    ppDailyBonus: 0.12,
    recruitableBonus: 0.012,
    researchSpeedBonus: 0.02,
    militaryAttackBonus: 0.04,
    stabilityShiftOnAdopt: -4,
    warSupportShiftOnAdopt: 10,
  },
  {
    id: 'stalinismo',
    name: 'Stalinismo',
    shortName: 'Stalinismo',
    macroGroup: 'comunismo',
    parentFamily: 'comunismo',
    color: '#B91C1C',
    summary: 'Socialismo in un solo paese, piani quinquennali forzati, collettivizzazione agraria e apparato statale totale.',
    keyExponents: 'Iosif Stalin, Enver Hoxha, Klement Gottwald',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -26,
    ppDailyBonus: 0.18,
    recruitableBonus: 0.02,
    researchSpeedBonus: 0.0,
    militaryAttackBonus: 0.07,
    stabilityShiftOnAdopt: -6,
    warSupportShiftOnAdopt: 14,
  },
  {
    id: 'trotzkismo',
    name: 'Trotzkismo',
    shortName: 'Trotzkismo',
    macroGroup: 'comunismo',
    parentFamily: 'comunismo',
    color: '#EF4444',
    summary: 'Rivoluzione permanente, internazionalismo proletario attivo, Quarta Internazionale e lotta anti-burocratica.',
    keyExponents: 'Lev Trockij, Ernest Mandel, Nahuel Moreno',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -30,
    ppDailyBonus: 0.08,
    recruitableBonus: 0.014,
    researchSpeedBonus: 0.04,
    militaryAttackBonus: 0.06,
    stabilityShiftOnAdopt: -7,
    warSupportShiftOnAdopt: 15,
  },
  {
    id: 'maoismo',
    name: 'Maoismo',
    shortName: 'Maoismo',
    macroGroup: 'comunismo',
    parentFamily: 'comunismo',
    color: '#C81E1E',
    summary: 'Guerra popolare di lunga durata, mobilitazione contadina di massa, linea di massa e rivoluzione continua.',
    keyExponents: 'Mao Zedong, Zhu De, Lin Biao',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -20,
    ppDailyBonus: 0.1,
    recruitableBonus: 0.028,
    researchSpeedBonus: -0.02,
    militaryAttackBonus: 0.05,
    stabilityShiftOnAdopt: -5,
    warSupportShiftOnAdopt: 12,
  },
  {
    id: 'titoismo',
    name: 'Titoismo (Socialismo Autogestito)',
    shortName: 'Titoismo',
    macroGroup: 'comunismo',
    parentFamily: 'comunismo',
    color: '#E11D48',
    summary: 'Autogestione operaia delle imprese, federalismo multinazionale e politica estera non allineata.',
    keyExponents: 'Josip Broz Tito, Edvard Kardelj',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -10,
    ppDailyBonus: 0.12,
    recruitableBonus: 0.015,
    researchSpeedBonus: 0.04,
    militaryAttackBonus: 0.04,
    stabilityShiftOnAdopt: 2,
    warSupportShiftOnAdopt: 8,
  },
  {
    id: 'eurocomunismo',
    name: 'Eurocomunismo',
    shortName: 'Eurocomunismo',
    macroGroup: 'comunismo',
    parentFamily: 'comunismo',
    color: '#F43F5E',
    summary: 'Via democratica e costituzionale al socialismo, pluralismo partitico e autonomia strategica da Mosca.',
    keyExponents: 'Enrico Berlinguer, Santiago Carrillo, Georges Marchais',
    isAuthoritarian: false,
    isDemocratic: true,
    isTheocratic: false,
    warJustifyDaysDelta: 10,
    ppDailyBonus: 0.14,
    recruitableBonus: 0.005,
    researchSpeedBonus: 0.07,
    militaryAttackBonus: 0.01,
    stabilityShiftOnAdopt: 6,
    warSupportShiftOnAdopt: 2,
  },
  {
    id: 'comunismo_consiliare',
    name: 'Comunismo Consiliare / Luxemburgismo',
    shortName: 'Comunismo Consiliare',
    macroGroup: 'comunismo',
    parentFamily: 'comunismo',
    color: '#FB7185',
    summary: 'Democrazia diretta dei consigli operai e popolari, rifiuto del partito unico e spontaneità rivoluzionaria.',
    keyExponents: 'Rosa Luxemburg, Anton Pannekoek, Karl Liebknecht',
    isAuthoritarian: false,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -8,
    ppDailyBonus: 0.06,
    recruitableBonus: 0.016,
    researchSpeedBonus: 0.06,
    militaryAttackBonus: 0.03,
    stabilityShiftOnAdopt: -2,
    warSupportShiftOnAdopt: 8,
  },
  {
    id: 'juche',
    name: 'Juche (Socialismo Autarchico)',
    shortName: 'Juche',
    macroGroup: 'comunismo',
    parentFamily: 'comunismo',
    color: '#991B1B',
    summary: 'Autosufficienza assoluta politica, economica e difensiva; dottrina Songun con priorità totale all’esercito.',
    keyExponents: 'Kim Il-sung, Kim Jong-il, Kim Jong-un',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -24,
    ppDailyBonus: 0.16,
    recruitableBonus: 0.032,
    researchSpeedBonus: -0.04,
    militaryAttackBonus: 0.08,
    stabilityShiftOnAdopt: -4,
    warSupportShiftOnAdopt: 16,
  },

  // ===================== FASCISMO (6) =====================
  {
    id: 'fascismo_classico',
    name: 'Fascismo Classico (Corporativismo)',
    shortName: 'Fascismo Classico',
    macroGroup: 'fascismo',
    parentFamily: 'fascismo_autoritarismo',
    color: '#B45309',
    summary: 'Stato etico e corporativo, sindacalismo verticale di Stato, autarchia e ambizione imperiale.',
    keyExponents: 'Benito Mussolini, Giovanni Gentile, Dino Grandi',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -32,
    ppDailyBonus: 0.14,
    recruitableBonus: 0.018,
    researchSpeedBonus: 0.0,
    militaryAttackBonus: 0.07,
    stabilityShiftOnAdopt: -4,
    warSupportShiftOnAdopt: 14,
  },
  {
    id: 'falangismo',
    name: 'Falangismo (Nazional-Sindacalismo)',
    shortName: 'Falangismo',
    macroGroup: 'fascismo',
    parentFamily: 'fascismo_autoritarismo',
    color: '#C2410C',
    summary: 'Nazional-sindacalismo ispanico, tradizionalismo cattolico-militare, sindacato verticale e centralismo statale.',
    keyExponents: 'José Antonio Primo de Rivera, Francisco Franco',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -24,
    ppDailyBonus: 0.15,
    recruitableBonus: 0.016,
    researchSpeedBonus: -0.01,
    militaryAttackBonus: 0.06,
    stabilityShiftOnAdopt: 0,
    warSupportShiftOnAdopt: 12,
  },
  {
    id: 'fascismo_clericale',
    name: 'Fascismo Clericale / Rexismo',
    shortName: 'Fascismo Clericale',
    macroGroup: 'fascismo',
    parentFamily: 'fascismo_autoritarismo',
    color: '#9A3412',
    summary: 'Autoritarismo corporativo fuso con l’identità confessionale nazionale e il tradizionalismo anticomunista.',
    keyExponents: 'Engelbert Dollfuss, Léon Degrelle, Jozef Tiso',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: true,
    warJustifyDaysDelta: -20,
    ppDailyBonus: 0.14,
    recruitableBonus: 0.014,
    researchSpeedBonus: -0.02,
    militaryAttackBonus: 0.05,
    stabilityShiftOnAdopt: 2,
    warSupportShiftOnAdopt: 10,
  },
  {
    id: 'legionarismo',
    name: 'Legionarismo / Guardismo',
    shortName: 'Legionarismo',
    macroGroup: 'fascismo',
    parentFamily: 'fascismo_autoritarismo',
    color: '#7C2D12',
    summary: 'Ultranazionalismo mistico e paramilitare fondato su milizie rivoluzionarie di destra e mobilitazione permanente.',
    keyExponents: 'Corneliu Zelea Codreanu, Ion Antonescu, Ferenc Szálasi',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -34,
    ppDailyBonus: 0.1,
    recruitableBonus: 0.024,
    researchSpeedBonus: -0.03,
    militaryAttackBonus: 0.08,
    stabilityShiftOnAdopt: -7,
    warSupportShiftOnAdopt: 16,
  },
  {
    id: 'stato_novo',
    name: 'Corporativismo Autoritario (Estado Novo)',
    shortName: 'Estado Novo',
    macroGroup: 'fascismo',
    parentFamily: 'fascismo_autoritarismo',
    color: '#92400E',
    summary: 'Dittatura conservatrice-corporativa tecnocratica, disciplina di bilancio, censura e difesa dell’impero coloniale.',
    keyExponents: 'António de Oliveira Salazar, Getúlio Vargas',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -14,
    ppDailyBonus: 0.18,
    recruitableBonus: 0.01,
    researchSpeedBonus: 0.03,
    militaryAttackBonus: 0.04,
    stabilityShiftOnAdopt: 5,
    warSupportShiftOnAdopt: 6,
  },
  {
    id: 'militarismo_imperiale',
    name: 'Militarismo Imperiale / Giunta',
    shortName: 'Militarismo Imperiale',
    macroGroup: 'fascismo',
    parentFamily: 'fascismo_autoritarismo',
    color: '#A16207',
    summary: 'Egemonia degli Stati Maggiori sul governo civile, economia subordinata alle forze armate ed espansionismo regionale.',
    keyExponents: 'Hideki Tōjō, Erich Ludendorff, Giunte Militari',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -34,
    ppDailyBonus: 0.1,
    recruitableBonus: 0.025,
    researchSpeedBonus: 0.02,
    militaryAttackBonus: 0.1,
    stabilityShiftOnAdopt: -3,
    warSupportShiftOnAdopt: 16,
  },

  // ===================== NAZISMO (5) =====================
  {
    id: 'nazionalsocialismo',
    name: 'Nazionalsocialismo (Hitlerismo)',
    shortName: 'Nazionalsocialismo',
    macroGroup: 'nazismo',
    parentFamily: 'fascismo_autoritarismo',
    color: '#5C2418',
    summary: 'Führerprinzip assoluto, dottrina dello spazio vitale (Lebensraum), riarmo totale e Stato totalitario bellico.',
    keyExponents: 'Adolf Hitler, Hermann Göring, Joseph Goebbels',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -42,
    ppDailyBonus: 0.16,
    recruitableBonus: 0.026,
    researchSpeedBonus: 0.04,
    militaryAttackBonus: 0.11,
    stabilityShiftOnAdopt: -8,
    warSupportShiftOnAdopt: 20,
  },
  {
    id: 'strasserismo',
    name: 'Strasserismo',
    shortName: 'Strasserismo',
    macroGroup: 'nazismo',
    parentFamily: 'fascismo_autoritarismo',
    color: '#6B2118',
    summary: 'Corrente anticapitalista del nazionalsocialismo: nazionalizzazione industriale, corporativismo radicale e rivoluzione sociale.',
    keyExponents: 'Gregor Strasser, Otto Strasser',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -34,
    ppDailyBonus: 0.12,
    recruitableBonus: 0.024,
    researchSpeedBonus: 0.02,
    militaryAttackBonus: 0.09,
    stabilityShiftOnAdopt: -7,
    warSupportShiftOnAdopt: 16,
  },
  {
    id: 'nazismo_esoterico',
    name: 'Nazismo Esoterico (Stato-Caserma)',
    shortName: 'Nazismo Esoterico',
    macroGroup: 'nazismo',
    parentFamily: 'fascismo_autoritarismo',
    color: '#3B1410',
    summary: 'Ultratotalitarismo paramilitare estremo, militarizzazione integrale della società e apparato di sicurezza assoluto.',
    keyExponents: 'Heinrich Himmler, Alfred Rosenberg',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -44,
    ppDailyBonus: 0.08,
    recruitableBonus: 0.032,
    researchSpeedBonus: -0.04,
    militaryAttackBonus: 0.12,
    stabilityShiftOnAdopt: -14,
    warSupportShiftOnAdopt: 22,
  },
  {
    id: 'nazionalbolscevismo',
    name: 'Nazionalbolscevismo (Nazbol)',
    shortName: 'Nazionalbolscevismo',
    macroGroup: 'nazismo',
    parentFamily: 'fascismo_autoritarismo',
    color: '#7F1D1D',
    summary: 'Sintesi sincretica di ultranazionalismo radicale ed economia pianificata collettivista anti-liberale.',
    keyExponents: 'Ernst Niekisch, Karl Otto Paetel, Eduard Limonov',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -36,
    ppDailyBonus: 0.12,
    recruitableBonus: 0.025,
    researchSpeedBonus: 0.01,
    militaryAttackBonus: 0.09,
    stabilityShiftOnAdopt: -9,
    warSupportShiftOnAdopt: 16,
  },
  {
    id: 'neonazismo',
    name: 'Neonazismo / Suprematismo Radicale',
    shortName: 'Neonazismo',
    macroGroup: 'nazismo',
    parentFamily: 'fascismo_autoritarismo',
    color: '#4A1814',
    summary: 'Eversione ultranazionalista contemporanea, revisionismo radicale e mobilitazione miliziana anti-costituzionale.',
    keyExponents: 'Movimenti neonazisti e suprematisti contemporanei',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -38,
    ppDailyBonus: 0.06,
    recruitableBonus: 0.022,
    researchSpeedBonus: -0.05,
    militaryAttackBonus: 0.08,
    stabilityShiftOnAdopt: -12,
    warSupportShiftOnAdopt: 16,
  },

  // ===================== DEMOCRAZIA (8) =====================
  {
    id: 'democrazia_liberale',
    name: 'Democrazia Liberale',
    shortName: 'Democrazia Liberale',
    macroGroup: 'democrazia',
    parentFamily: 'liberalismo',
    color: '#3B82F6',
    summary: 'Stato di diritto, separazione dei poteri, libertà civili, libero mercato e alleanze internazionali.',
    keyExponents: 'Winston Churchill, Giovanni Giolitti, Emmanuel Macron',
    isAuthoritarian: false,
    isDemocratic: true,
    isTheocratic: false,
    warJustifyDaysDelta: 24,
    ppDailyBonus: 0.12,
    recruitableBonus: 0.0,
    researchSpeedBonus: 0.1,
    militaryAttackBonus: 0.02,
    stabilityShiftOnAdopt: 8,
    warSupportShiftOnAdopt: -2,
  },
  {
    id: 'socialdemocrazia_dem',
    name: 'Socialdemocrazia',
    shortName: 'Socialdemocrazia',
    macroGroup: 'democrazia',
    parentFamily: 'socialdemocrazia',
    color: '#EC4899',
    summary: 'Welfare state universale, economia mista concertata, sindacati forti ed elevata coesione sociale.',
    keyExponents: 'Clement Attlee, Olof Palme, Willy Brandt',
    isAuthoritarian: false,
    isDemocratic: true,
    isTheocratic: false,
    warJustifyDaysDelta: 26,
    ppDailyBonus: 0.14,
    recruitableBonus: 0.0,
    researchSpeedBonus: 0.09,
    militaryAttackBonus: 0.0,
    stabilityShiftOnAdopt: 10,
    warSupportShiftOnAdopt: -3,
  },
  {
    id: 'democrazia_conservatrice',
    name: 'Democrazia Conservatrice',
    shortName: 'Democrazia Conservatrice',
    macroGroup: 'democrazia',
    parentFamily: 'conservatorismo',
    color: '#1D4ED8',
    summary: 'Continuità istituzionale, stabilità fiscale, tradizione costituzionale e forte spesa per la difesa.',
    keyExponents: 'Charles de Gaulle, Konrad Adenauer, Margaret Thatcher',
    isAuthoritarian: false,
    isDemocratic: true,
    isTheocratic: false,
    warJustifyDaysDelta: 14,
    ppDailyBonus: 0.14,
    recruitableBonus: 0.006,
    researchSpeedBonus: 0.06,
    militaryAttackBonus: 0.04,
    stabilityShiftOnAdopt: 7,
    warSupportShiftOnAdopt: 3,
  },
  {
    id: 'democrazia_cristiana',
    name: 'Democrazia Cristiana / Popolarismo',
    shortName: 'Democrazia Cristiana',
    macroGroup: 'democrazia',
    parentFamily: 'cristianesimo_politico',
    color: '#0EA5E9',
    summary: 'Economia sociale di mercato, dottrina sociale, sussidiarietà e mediazione parlamentare interclassista.',
    keyExponents: 'Alcide De Gasperi, Robert Schuman, Luigi Sturzo',
    isAuthoritarian: false,
    isDemocratic: true,
    isTheocratic: false,
    warJustifyDaysDelta: 22,
    ppDailyBonus: 0.16,
    recruitableBonus: 0.002,
    researchSpeedBonus: 0.07,
    militaryAttackBonus: 0.01,
    stabilityShiftOnAdopt: 10,
    warSupportShiftOnAdopt: 0,
  },
  {
    id: 'democrazia_diretta',
    name: 'Democrazia Diretta / Elvetica',
    shortName: 'Democrazia Diretta',
    macroGroup: 'democrazia',
    parentFamily: 'liberalismo',
    color: '#2563EB',
    summary: 'Referendum vincolanti, iniziativa popolare, federalismo cantonale e difesa territoriale di milizia.',
    keyExponents: 'Modello Confederale Svizzero, Assemblee Popolari',
    isAuthoritarian: false,
    isDemocratic: true,
    isTheocratic: false,
    warJustifyDaysDelta: 32,
    ppDailyBonus: 0.16,
    recruitableBonus: 0.012,
    researchSpeedBonus: 0.11,
    militaryAttackBonus: 0.03,
    stabilityShiftOnAdopt: 12,
    warSupportShiftOnAdopt: -2,
  },
  {
    id: 'democrazia_presidenziale',
    name: 'Repubblica Presidenziale Costituzionale',
    shortName: 'Repubblica Presidenziale',
    macroGroup: 'democrazia',
    parentFamily: 'liberalismo',
    color: '#0284C7',
    summary: 'Esecutivo forte legittimato dal voto popolare diretto, comando supremo rapido e bilanciamento congressuale.',
    keyExponents: 'Franklin D. Roosevelt, Woodrow Wilson, Charles de Gaulle',
    isAuthoritarian: false,
    isDemocratic: true,
    isTheocratic: false,
    warJustifyDaysDelta: 12,
    ppDailyBonus: 0.15,
    recruitableBonus: 0.006,
    researchSpeedBonus: 0.09,
    militaryAttackBonus: 0.04,
    stabilityShiftOnAdopt: 6,
    warSupportShiftOnAdopt: 4,
  },
  {
    id: 'socialismo_democratico',
    name: 'Socialismo Democratico',
    shortName: 'Socialismo Democratico',
    macroGroup: 'democrazia',
    parentFamily: 'socialdemocrazia',
    color: '#DB2777',
    summary: 'Pianificazione pubblica democratica, controllo cooperativo dei settori strategici e diritti civili integrali.',
    keyExponents: 'Salvador Allende, Léon Blum, Jean Jaurès',
    isAuthoritarian: false,
    isDemocratic: true,
    isTheocratic: false,
    warJustifyDaysDelta: 18,
    ppDailyBonus: 0.12,
    recruitableBonus: 0.006,
    researchSpeedBonus: 0.08,
    militaryAttackBonus: 0.02,
    stabilityShiftOnAdopt: 5,
    warSupportShiftOnAdopt: 1,
  },
  {
    id: 'democrazia_ecologista',
    name: 'Democrazia Ecologista / Verde',
    shortName: 'Democrazia Verde',
    macroGroup: 'democrazia',
    parentFamily: 'ecologismo',
    color: '#16A34A',
    summary: 'Transizione energetica verde, democrazia partecipativa, innovazione scientifica pulita e diplomazia multilaterale.',
    keyExponents: 'Petra Kelly, Joschka Fischer, Partiti Verdi Europei',
    isAuthoritarian: false,
    isDemocratic: true,
    isTheocratic: false,
    warJustifyDaysDelta: 36,
    ppDailyBonus: 0.12,
    recruitableBonus: -0.003,
    researchSpeedBonus: 0.14,
    militaryAttackBonus: -0.02,
    stabilityShiftOnAdopt: 9,
    warSupportShiftOnAdopt: -6,
  },

  // ===================== TEOLOGISMO / TEOCRAZIA (7) =====================
  {
    id: 'teocrazia_islamica_sciita',
    name: 'Teocrazia Islamica Sciita (Velayat-e Faqih)',
    shortName: 'Teocrazia Sciita',
    macroGroup: 'teologismo',
    parentFamily: 'islamismo_religioso',
    color: '#047857',
    summary: 'Governo del Giurista Islamico (Guida Suprema), Consiglio dei Guardiani, ideologia rivoluzionaria sciita e Pasdaran.',
    keyExponents: 'Ruhollah Khomeini, Ali Khamenei',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: true,
    warJustifyDaysDelta: -22,
    ppDailyBonus: 0.16,
    recruitableBonus: 0.024,
    researchSpeedBonus: 0.01,
    militaryAttackBonus: 0.07,
    stabilityShiftOnAdopt: 2,
    warSupportShiftOnAdopt: 14,
  },
  {
    id: 'teocrazia_islamica_sunnita',
    name: 'Teocrazia Islamica Sunnita / Califfato',
    shortName: 'Teocrazia Sunnita',
    macroGroup: 'teologismo',
    parentFamily: 'islamismo_religioso',
    color: '#059669',
    summary: 'Stato confessionale fondato sulla Sharia integrale, autorità califfale o emirale e mobilitazione religiosa.',
    keyExponents: 'Ibn Saud, Hassan al-Banna, Movimenti Salafiti',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: true,
    warJustifyDaysDelta: -24,
    ppDailyBonus: 0.14,
    recruitableBonus: 0.026,
    researchSpeedBonus: -0.03,
    militaryAttackBonus: 0.07,
    stabilityShiftOnAdopt: 0,
    warSupportShiftOnAdopt: 15,
  },
  {
    id: 'teocrazia_cattolica',
    name: 'Teocrazia Cattolica / Integralismo',
    shortName: 'Teocrazia Cattolica',
    macroGroup: 'teologismo',
    parentFamily: 'cristianesimo_politico',
    color: '#D97706',
    summary: 'Sovranità confessionale cattolica, Stato Pontificio o Regno Sacro, primato del diritto canonico sulla legge civile.',
    keyExponents: 'Pio XI, Pio XII, Tradizionalismo Integralista',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: true,
    warJustifyDaysDelta: -10,
    ppDailyBonus: 0.2,
    recruitableBonus: 0.014,
    researchSpeedBonus: 0.03,
    militaryAttackBonus: 0.04,
    stabilityShiftOnAdopt: 8,
    warSupportShiftOnAdopt: 8,
  },
  {
    id: 'teocrazia_ortodossa',
    name: 'Teologismo Ortodosso (Sinfonia Sacra)',
    shortName: 'Teologismo Ortodosso',
    macroGroup: 'teologismo',
    parentFamily: 'conservatorismo',
    color: '#0F766E',
    summary: 'Dottrina bizantina della Sinfonia tra Trono e Altare: autocrazia consacrata, patriarcato di Stato e difesa della fede.',
    keyExponents: 'Konstantin Pobedonoscev, Patriarcati Ortodossi',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: true,
    warJustifyDaysDelta: -16,
    ppDailyBonus: 0.15,
    recruitableBonus: 0.02,
    researchSpeedBonus: -0.01,
    militaryAttackBonus: 0.06,
    stabilityShiftOnAdopt: 5,
    warSupportShiftOnAdopt: 11,
  },
  {
    id: 'teocrazia_protestante',
    name: 'Teocrazia Protestante / Dominionismo',
    shortName: 'Teocrazia Protestante',
    macroGroup: 'teologismo',
    parentFamily: 'conservatorismo',
    color: '#0D9488',
    summary: 'Teonomia scritturale, governo cristiano riformato e applicazione dell’etica biblica alla legislazione dello Stato.',
    keyExponents: 'Abraham Kuyper (correnti radicali), R.J. Rushdoony',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: true,
    warJustifyDaysDelta: -14,
    ppDailyBonus: 0.14,
    recruitableBonus: 0.016,
    researchSpeedBonus: 0.02,
    militaryAttackBonus: 0.05,
    stabilityShiftOnAdopt: 4,
    warSupportShiftOnAdopt: 10,
  },
  {
    id: 'teocrazia_induista',
    name: 'Teologismo Induista (Hindutva Integrale)',
    shortName: 'Teologismo Induista',
    macroGroup: 'teologismo',
    parentFamily: 'nazionalismo',
    color: '#EA580C',
    summary: 'Stato dharmico (Hindu Rashtra), sintesi tra civiltà vedica, nazionalismo religioso e mobilitazione identitaria.',
    keyExponents: 'Vinayak Damodar Savarkar, M.S. Golwalkar',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: true,
    warJustifyDaysDelta: -18,
    ppDailyBonus: 0.14,
    recruitableBonus: 0.024,
    researchSpeedBonus: 0.03,
    militaryAttackBonus: 0.06,
    stabilityShiftOnAdopt: 2,
    warSupportShiftOnAdopt: 12,
  },
  {
    id: 'teocrazia_buddhista',
    name: 'Teocrazia Buddhista / Lamaismo',
    shortName: 'Teocrazia Buddhista',
    macroGroup: 'teologismo',
    parentFamily: 'conservatorismo',
    color: '#CA8A04',
    summary: 'Governo monastico-spirituale guidato dal Sangha o da un sovrano illuminato (Dharma Raja), alta armonia interna.',
    keyExponents: 'Dalai Lama, Re Drago del Bhutan (Druk Gyalpo)',
    isAuthoritarian: false,
    isDemocratic: false,
    isTheocratic: true,
    warJustifyDaysDelta: 18,
    ppDailyBonus: 0.16,
    recruitableBonus: 0.008,
    researchSpeedBonus: 0.04,
    militaryAttackBonus: 0.02,
    stabilityShiftOnAdopt: 14,
    warSupportShiftOnAdopt: 2,
  },

  // ===================== MONARCHIA, ANARCHIA & ALTRE (8) =====================
  {
    id: 'monarchia_assoluta',
    name: 'Monarchia Assoluta / Assolutismo Dinastico',
    shortName: 'Monarchia Assoluta',
    macroGroup: 'altre',
    parentFamily: 'conservatorismo',
    color: '#6D28D9',
    summary: 'Sovranità dinastica indivisa per diritto divino o imperiale, corte aristocratica e fedeltà personale dell’esercito.',
    keyExponents: 'Nicola II Romanov, Francesco Giuseppe, Haile Selassie',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -16,
    ppDailyBonus: 0.18,
    recruitableBonus: 0.016,
    researchSpeedBonus: -0.01,
    militaryAttackBonus: 0.05,
    stabilityShiftOnAdopt: 4,
    warSupportShiftOnAdopt: 8,
  },
  {
    id: 'monarchia_costituzionale',
    name: 'Monarchia Costituzionale',
    shortName: 'Monarchia Costituzionale',
    macroGroup: 'altre',
    parentFamily: 'conservatorismo',
    color: '#7C3AED',
    summary: 'Corona garante dell’unità nazionale affiancata da parlamento, statuto costituzionale e bilanciamento aristocratico-civile.',
    keyExponents: 'Giorgio V, Vittorio Emanuele III (1911), Guglielmo II',
    isAuthoritarian: false,
    isDemocratic: true,
    isTheocratic: false,
    warJustifyDaysDelta: 6,
    ppDailyBonus: 0.15,
    recruitableBonus: 0.008,
    researchSpeedBonus: 0.06,
    militaryAttackBonus: 0.03,
    stabilityShiftOnAdopt: 8,
    warSupportShiftOnAdopt: 4,
  },
  {
    id: 'anarco_sindacalismo',
    name: 'Anarco-Sindacalismo',
    shortName: 'Anarco-Sindacalismo',
    macroGroup: 'altre',
    parentFamily: 'anarchismo_sindacalismo',
    color: '#991B1B',
    summary: 'Federazione orizzontale di sindacati operai armati, collettivizzazione dal basso e abolizione dello Stato borghese.',
    keyExponents: 'Buenaventura Durruti, Rudolf Rocker, CNT-FAI',
    isAuthoritarian: false,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -14,
    ppDailyBonus: 0.04,
    recruitableBonus: 0.028,
    researchSpeedBonus: 0.03,
    militaryAttackBonus: 0.07,
    stabilityShiftOnAdopt: -6,
    warSupportShiftOnAdopt: 14,
  },
  {
    id: 'anarco_comunismo',
    name: 'Anarco-Comunismo',
    shortName: 'Anarco-Comunismo',
    macroGroup: 'altre',
    parentFamily: 'anarchismo_sindacalismo',
    color: '#881337',
    summary: 'Comuni libere confederate senza Stato né denaro, mutuo appoggio integrale e milizie volontarie popolari.',
    keyExponents: 'Pëtr Kropotkin, Nestor Machno, Errico Malatesta',
    isAuthoritarian: false,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -10,
    ppDailyBonus: 0.02,
    recruitableBonus: 0.024,
    researchSpeedBonus: 0.05,
    militaryAttackBonus: 0.05,
    stabilityShiftOnAdopt: -7,
    warSupportShiftOnAdopt: 10,
  },
  {
    id: 'anarco_capitalismo',
    name: 'Anarco-Capitalismo / Minarchismo',
    shortName: 'Anarco-Capitalismo',
    macroGroup: 'altre',
    parentFamily: 'libertarismo',
    color: '#EAB308',
    summary: 'Riduzione estrema o abolizione dello Stato fiscale, proprietà privata assoluta e compagnie di difesa contrattuali.',
    keyExponents: 'Murray Rothbard, Ludwig von Mises, Javier Milei',
    isAuthoritarian: false,
    isDemocratic: true,
    isTheocratic: false,
    warJustifyDaysDelta: 12,
    ppDailyBonus: 0.08,
    recruitableBonus: -0.002,
    researchSpeedBonus: 0.14,
    militaryAttackBonus: 0.02,
    stabilityShiftOnAdopt: -3,
    warSupportShiftOnAdopt: 0,
  },
  {
    id: 'ultranazionalismo_irredentista',
    name: 'Ultranazionalismo / Irredentismo',
    shortName: 'Ultranazionalismo',
    macroGroup: 'altre',
    parentFamily: 'nazionalismo',
    color: '#D97706',
    summary: 'Mobilitazione patriottica totale per il recupero delle terre storiche, primato della nazione e riarmo rapido.',
    keyExponents: 'Gabriele D’Annunzio, Mustafa Kemal (radicale), Chiang Kai-shek',
    isAuthoritarian: true,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -28,
    ppDailyBonus: 0.14,
    recruitableBonus: 0.022,
    researchSpeedBonus: 0.01,
    militaryAttackBonus: 0.08,
    stabilityShiftOnAdopt: -2,
    warSupportShiftOnAdopt: 16,
  },
  {
    id: 'populismo_sovranista',
    name: 'Populismo Sovranista',
    shortName: 'Populismo Sovranista',
    macroGroup: 'altre',
    parentFamily: 'populismo_riformismo',
    color: '#8B5CF6',
    summary: 'Appello diretto al popolo contro le élite sovranazionali, protezionismo economico e leadership plebiscitaria.',
    keyExponents: 'Juan Domingo Perón, Viktor Orbán, movimenti sovranisti',
    isAuthoritarian: false,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: -10,
    ppDailyBonus: 0.18,
    recruitableBonus: 0.012,
    researchSpeedBonus: 0.02,
    militaryAttackBonus: 0.04,
    stabilityShiftOnAdopt: 2,
    warSupportShiftOnAdopt: 8,
  },
  {
    id: 'tecnocrazia_meritocratica',
    name: 'Tecnocrazia / Dirigismo Scientifico',
    shortName: 'Tecnocrazia',
    macroGroup: 'altre',
    parentFamily: 'liberalismo',
    color: '#06B6D4',
    summary: 'Governo affidato a ingegneri, scienziati e pianificatori statistici: massima efficienza industriale e ricerca.',
    keyExponents: 'Howard Scott, Lee Kuan Yew (dirigismo), Consigli Tecnici',
    isAuthoritarian: false,
    isDemocratic: false,
    isTheocratic: false,
    warJustifyDaysDelta: 6,
    ppDailyBonus: 0.14,
    recruitableBonus: 0.004,
    researchSpeedBonus: 0.18,
    militaryAttackBonus: 0.04,
    stabilityShiftOnAdopt: 6,
    warSupportShiftOnAdopt: 2,
  },
];

export const SUB_IDEOLOGY_BY_ID: Record<SubIdeologyId, SubIdeologySpec> = Object.fromEntries(
  SUB_IDEOLOGIES.map((s) => [s.id, s])
) as Record<SubIdeologyId, SubIdeologySpec>;

export function getSubIdeologySpec(id: SubIdeologyId | undefined): SubIdeologySpec {
  return (id && SUB_IDEOLOGY_BY_ID[id]) || SUB_IDEOLOGY_BY_ID.democrazia_liberale;
}

export function getSubIdeologiesByMacroGroup(group: IdeologyMacroGroup): SubIdeologySpec[] {
  return SUB_IDEOLOGIES.filter((s) => s.macroGroup === group);
}

/**
 * Default sub-ideology for any parent IdeologyFamily when shifting via focus/consensus.
 */
export function defaultSubIdeologyForFamily(
  family: IdeologyFamily,
  era: EraId = 'ww2',
  slug = ''
): SubIdeologyId {
  if (family === 'fascismo_autoritarismo') {
    if (slug === 'germania' && era === 'ww2') return 'nazionalsocialismo';
    if (slug === 'giappone' && era === 'ww2') return 'militarismo_imperiale';
    if (slug === 'portogallo' || slug === 'brasile') return 'stato_novo';
    if (slug === 'spagna') return 'falangismo';
    if (slug === 'romania' || slug === 'ungheria') return 'legionarismo';
    if (slug === 'austria') return 'fascismo_clericale';
    return 'fascismo_classico';
  }
  if (family === 'comunismo') {
    if (slug === 'russia' && era === 'ww2') return 'stalinismo';
    if (slug === 'cina') return 'maoismo';
    if (slug === 'corea-del-nord') return 'juche';
    if (slug === 'jugoslavia') return 'titoismo';
    if (era === 'modern' && ['italia', 'francia', 'spagna'].includes(slug)) return 'eurocomunismo';
    return 'marxismo_leninismo';
  }
  if (family === 'islamismo_religioso') {
    if (slug === 'iran' || slug === 'iraq') return 'teocrazia_islamica_sciita';
    return 'teocrazia_islamica_sunnita';
  }
  if (family === 'cristianesimo_politico') {
    if (slug === 'citta-del-vaticano') return 'teocrazia_cattolica';
    return 'democrazia_cristiana';
  }
  if (family === 'liberalismo') {
    if (slug === 'svizzera') return 'democrazia_diretta';
    if (slug === 'stati-uniti') return 'democrazia_presidenziale';
    if (slug === 'singapore') return 'tecnocrazia_meritocratica';
    return 'democrazia_liberale';
  }
  if (family === 'socialdemocrazia') return 'socialdemocrazia_dem';
  if (family === 'conservatorismo') {
    if (slug === 'bhutan') return 'teocrazia_buddhista';
    if (era === 'ww1' && ['russia', 'turchia', 'austria', 'etiopia', 'iran', 'afghanistan'].includes(slug)) {
      return 'monarchia_assoluta';
    }
    if (era === 'ww1' && ['germania', 'italia', 'regno-unito', 'giappone', 'spagna', 'belgio', 'paesi-bassi', 'svezia', 'norvegia', 'danimarca'].includes(slug)) {
      return 'monarchia_costituzionale';
    }
    return 'democrazia_conservatrice';
  }
  if (family === 'nazionalismo') return 'ultranazionalismo_irredentista';
  if (family === 'populismo_riformismo') return 'populismo_sovranista';
  if (family === 'ecologismo') return 'democrazia_ecologista';
  if (family === 'libertarismo') return 'anarco_capitalismo';
  if (family === 'anarchismo_sindacalismo') return 'anarco_sindacalismo';
  return 'democrazia_liberale';
}

/**
 * Historically accurate initial SubIdeology assignment for ANY nation across all 3 eras (1911, 1936, 2025).
 */
export function inferInitialSubIdeology(
  state: StateRecord,
  era: EraId,
  rulingIdeology: IdeologyFamily
): SubIdeologyId {
  const slug = state.slug;
  const dossier = state.eras[era];
  const regime = `${dossier.stateTitle} ${dossier.regimeType}`.toLowerCase();

  // Exact historical overrides for iconic regimes
  if (slug === 'citta-del-vaticano') return 'teocrazia_cattolica';
  if (slug === 'bhutan' && era !== 'modern') return 'teocrazia_buddhista';
  if (slug === 'svizzera') return 'democrazia_diretta';
  if (slug === 'stati-uniti') return 'democrazia_presidenziale';
  if (slug === 'corea-del-nord' && era === 'modern') return 'juche';

  if (era === 'ww2') {
    if (slug === 'germania') return 'nazionalsocialismo';
    if (slug === 'russia') return 'stalinismo';
    if (slug === 'italia' || slug === 'africa-italiana') return 'fascismo_classico';
    if (slug === 'giappone' || slug === 'corea-giapponese') return 'militarismo_imperiale';
    if (slug === 'portogallo' || slug === 'angola-portoghese' || slug === 'mozambico-portoghese' || slug === 'timor-portoghese') {
      return 'stato_novo';
    }
    if (slug === 'brasile') return 'stato_novo';
    if (slug === 'austria') return 'fascismo_clericale';
    if (slug === 'romania' || slug === 'ungheria') return 'legionarismo';
    if (slug === 'jugoslavia' || slug === 'regno-unito' || slug === 'belgio' || slug === 'paesi-bassi') {
      return 'monarchia_costituzionale';
    }
    if (slug === 'arabia-saudita' || slug === 'yemen') return 'teocrazia_islamica_sunnita';
    if (slug === 'etiopia') return 'monarchia_assoluta';
    if (slug === 'cina-comunista') return 'maoismo';
    if (slug === 'sinkiang') return 'marxismo_leninismo';
    if (slug === 'manciukuo' || slug === 'xibei-san-ma') return 'monarchia_assoluta';
    if (slug === 'tibet') return 'teocrazia_buddhista';
    if (slug === 'shanxi') return 'militarismo_imperiale';
    if (slug === 'cina' || slug === 'guangxi' || slug === 'yunnan') return 'ultranazionalismo_irredentista';
  }

  if (era === 'ww1') {
    if (slug === 'russia') return 'teocrazia_ortodossa';
    if (slug === 'turchia') return 'teocrazia_islamica_sunnita';
    if (slug === 'germania' || slug === 'africa-tedesca') return 'militarismo_imperiale';
    if (slug === 'austria' || slug === 'etiopia' || slug === 'iran' || slug === 'afghanistan' || slug === 'arabia-saudita') {
      return 'monarchia_assoluta';
    }
    if (slug === 'regno-unito' || slug === 'italia' || slug === 'giappone' || slug === 'spagna' || slug === 'belgio') {
      return 'monarchia_costituzionale';
    }
  }

  if (era === 'modern') {
    if (slug === 'iran') return 'teocrazia_islamica_sciita';
    if (slug === 'arabia-saudita' || slug === 'afghanistan') return 'teocrazia_islamica_sunnita';
    if (slug === 'cina') return 'maoismo';
    if (slug === 'vietnam' || slug === 'cuba' || slug === 'laos') return 'marxismo_leninismo';
    if (slug === 'singapore') return 'tecnocrazia_meritocratica';
    if (slug === 'india') return 'democrazia_conservatrice';
    if (slug === 'argentina') return 'anarco_capitalismo';
    if (slug === 'russia' || slug === 'ungheria' || slug === 'turchia') return 'populismo_sovranista';
    if (slug === 'svezia' || slug === 'norvegia' || slug === 'danimarca' || slug === 'spagna') {
      return 'socialdemocrazia_dem';
    }
  }

  if (regime.includes('teocraz') || regime.includes('califfat') || regime.includes('pontific')) {
    if (regime.includes('sciit')) return 'teocrazia_islamica_sciita';
    if (regime.includes('cattolic') || regime.includes('pontific')) return 'teocrazia_cattolica';
    return 'teocrazia_islamica_sunnita';
  }
  if (regime.includes('monarchia assoluta') || regime.includes('impero autocratico')) {
    return 'monarchia_assoluta';
  }
  if (regime.includes('monarchia costituzionale') || regime.includes('regno parlamentare')) {
    return 'monarchia_costituzionale';
  }

  return defaultSubIdeologyForFamily(rulingIdeology, era, slug);
}
