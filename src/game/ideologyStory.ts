import {
  CampaignState,
  IdeologyStoryChoice,
  IdeologyStoryEvent,
  NationRuntimeState,
  StoryLogEntry,
} from './gameTypes';
import { getSubIdeologySpec, IdeologyMacroGroup, MACRO_GROUP_META } from './ideologySystem';

interface StoryChapterTemplate {
  key: string;
  chapterNumber: number;
  chapterRoman: string;
  minDay: number;
  requireFocusCount?: number;
  requireWarOrMinDay?: number;
  requireExpansionOrMinDay?: number;
  build: (nation: NationRuntimeState, state: CampaignState) => Omit<IdeologyStoryEvent, 'id' | 'chapterNumber' | 'chapterRoman' | 'ideologyGroup' | 'ideologyLabel'>;
}

const ERA_FLAVOR: Record<CampaignState['era'], string> = {
  ww1: 'alla vigilia della Grande Guerra',
  ww2: 'mentre le grandi potenze si preparano al conflitto totale',
  modern: 'in un ordine multipolare attraversato da crisi strategiche',
};

const STORY_CHAPTERS_BY_GROUP: Record<IdeologyMacroGroup, StoryChapterTemplate[]> = {
  comunismo: [
    {
      key: 'com_1',
      chapterNumber: 1,
      chapterRoman: 'Capitolo I',
      minDay: 6,
      build: (n, s) => ({
        title: `Il Congresso dei Consigli di ${n.capital || n.name}`,
        subtitle: 'Nascita dello Stato Operaio',
        narrative: `Le fabbriche e i comitati di ${n.name} si riuniscono ${ERA_FLAVOR[s.era]} sotto la bandiera del ${getSubIdeologySpec(n.subIdeology).name}. Il Comitato Centrale deve stabilire la priorità assoluta della rivoluzione: industrializzazione pesante forzata o mobilitazione ideologica delle masse popolari.`,
        choices: [
          {
            id: 'com_1_piano',
            label: 'Varare il Primo Piano Quinquennale Pesante',
            outcomeSummary: '+2 Fabbriche Militari, +1 Fabbrica Civile, -4% Stabilità',
            effects: { militaryFactories: 2, civilianFactories: 1, stability: -4 },
          },
          {
            id: 'com_1_consigli',
            label: 'Rafforzare i Consigli Operai e la Propaganda',
            outcomeSummary: '+35 PP, +7% Stabilità, +8% Consenso Comunista',
            effects: {
              politicalPower: 35,
              stability: 7,
              ideologyShift: { family: 'comunismo', amount: 8 },
            },
          },
          {
            id: 'com_1_guardie',
            label: 'Formare le Guardie Rosse e la Flotta Popolare',
            outcomeSummary: '+2 Divisioni, +4 Navi da Guerra, +6% Supporto Bellico',
            effects: { freeDivisions: 2, navalShips: 4, warSupport: 6 },
          },
        ],
      }),
    },
    {
      key: 'com_2',
      chapterNumber: 2,
      chapterRoman: 'Capitolo II',
      minDay: 36,
      requireFocusCount: 1,
      build: (n) => ({
        title: `La Questione Agraria e Industriale in ${n.name}`,
        subtitle: 'Trasformazione Economica Rivoluzionaria',
        narrative: `I commissari del popolo riferiscono che le campagne e gli arsenali di ${n.name} richiedono una riforma radicale per sostenere l'espansione dello Stato. Una collettivizzazione rapida aumenterà subito la produzione ma genererà attriti sociali.`,
        choices: [
          {
            id: 'com_2_collettivizza',
            label: 'Collettivizzazione Integrale degli Impianti',
            outcomeSummary: '+2 Fabbriche Civili, +2 Militari, +1.5% Leva, -6% Stabilità',
            effects: { civilianFactories: 2, militaryFactories: 2, manpowerRateBonus: 0.015, stability: -6 },
          },
          {
            id: 'com_2_nep',
            label: 'Nuova Politica Economica Controllata',
            outcomeSummary: '+2 Fabbriche Civili, +8% Stabilità, +8% Velocità Ricerca',
            effects: { civilianFactories: 2, stability: 8, researchSpeedBonus: 0.08 },
          },
        ],
      }),
    },
    {
      key: 'com_3',
      chapterNumber: 3,
      chapterRoman: 'Capitolo III',
      minDay: 78,
      requireWarOrMinDay: 92,
      build: (n) => ({
        title: `L'Internazionale e i Mari di ${n.name}`,
        subtitle: 'Proiezione Rivoluzionaria Oltre Confine',
        narrative: `Delegati rivoluzionari giungono a ${n.capital || n.name} chiedendo sostegno per esportare la dottrina socialista oltre le frontiere terrestri e marittime. Lo Stato Maggiore propone di rafforzare l'Armata Rossa o la Flotta d'Assalto Anfibio.`,
        choices: [
          {
            id: 'com_3_esporta',
            label: 'Dottrina della Rivoluzione Permanente',
            outcomeSummary: '+8% Attacco Militare, +2 Divisioni, +8% Supporto Bellico, -8 Relazioni',
            effects: { militaryAttackBonus: 0.08, freeDivisions: 2, warSupport: 8, relationsAllDelta: -8 },
          },
          {
            id: 'com_3_flotta',
            label: 'Varare la Flotta Rossa da Sbarco',
            outcomeSummary: '+7 Navi da Guerra, +1 Fabbrica Militare, +25 PP',
            effects: { navalShips: 7, militaryFactories: 1, politicalPower: 25 },
          },
          {
            id: 'com_3_socialismo_unico',
            label: 'Socialismo in un Solo Paese (Fortezza Interna)',
            outcomeSummary: '+10% Difesa Militare, +10% Stabilità, +35 PP',
            effects: { militaryDefenseBonus: 0.1, stability: 10, politicalPower: 35 },
          },
        ],
      }),
    },
    {
      key: 'com_4',
      chapterNumber: 4,
      chapterRoman: 'Capitolo IV',
      minDay: 135,
      requireExpansionOrMinDay: 155,
      build: (n) => ({
        title: `L'Egemonia Proletaria di ${n.name}`,
        subtitle: 'Il Nuovo Ordine Socialista',
        narrative: `Sotto la guida di ${n.leaderName}, ${n.name} è diventata il faro del movimento comunista. Le accademie scientifiche e i comandi militari attendono la direttiva finale per consacrare l'era della rivoluzione.`,
        choices: [
          {
            id: 'com_4_scienza',
            label: 'Accademia delle Scienze Proletarie',
            outcomeSummary: '+12% Velocità Ricerca, +2 Fabbriche Civili, +45 PP',
            effects: { researchSpeedBonus: 0.12, civilianFactories: 2, politicalPower: 45 },
          },
          {
            id: 'com_4_armata',
            label: 'Grande Armata di Liberazione',
            outcomeSummary: '+4 Divisioni, +6 Navi, +6% Attacco Militare',
            effects: { freeDivisions: 4, navalShips: 6, militaryAttackBonus: 0.06 },
          },
        ],
      }),
    },
  ],

  fascismo: [
    {
      key: 'fas_1',
      chapterNumber: 1,
      chapterRoman: 'Capitolo I',
      minDay: 6,
      build: (n, s) => ({
        title: `La Carta Corporativa di ${n.name}`,
        subtitle: 'Consolidamento del Regime Nazionale',
        narrative: `Nel clima teso ${ERA_FLAVOR[s.era]}, il regime di ${n.name} (${getSubIdeologySpec(n.subIdeology).name}) convoca il Gran Consiglio per riorganizzare Stato, industria e forze armate secondo la disciplina corporativa.`,
        choices: [
          {
            id: 'fas_1_autarchia',
            label: 'Decretare l’Autarchia Industriale e Bellica',
            outcomeSummary: '+2 Fabbriche Militari, +1 Civile, +5% Supporto Bellico',
            effects: { militaryFactories: 2, civilianFactories: 1, warSupport: 5 },
          },
          {
            id: 'fas_1_mare',
            label: 'Rilanciare la Potenza Marittima Nazionale',
            outcomeSummary: '+6 Navi da Guerra, +1 Fabbrica Militare, +25 PP',
            effects: { navalShips: 6, militaryFactories: 1, politicalPower: 25 },
          },
          {
            id: 'fas_1_milizie',
            label: 'Inquadrare le Milizie e la Propaganda di Stato',
            outcomeSummary: '+2 Divisioni, +6% Stabilità, +20 PP',
            effects: { freeDivisions: 2, stability: 6, politicalPower: 20 },
          },
        ],
      }),
    },
    {
      key: 'fas_2',
      chapterNumber: 2,
      chapterRoman: 'Capitolo II',
      minDay: 36,
      requireFocusCount: 1,
      build: (n) => ({
        title: `Le Grandi Manovre di ${n.capital || n.name}`,
        subtitle: 'Esibizione di Forza & Dottrina',
        narrative: `Le parate militari attraversano ${n.capital || n.name} mentre lo Stato Maggiore prepara nuovi piani operativi. Gli industriali chiedono commesse per armamenti pesanti, mentre gli ammiragli invocano incrociatori e mezzi da sbarco.`,
        choices: [
          {
            id: 'fas_2_esercito',
            label: 'Priorità alle Divisioni Celeri d’Assalto',
            outcomeSummary: '+7% Attacco Militare, +2 Divisioni, +6% Supporto Bellico',
            effects: { militaryAttackBonus: 0.07, freeDivisions: 2, warSupport: 6 },
          },
          {
            id: 'fas_2_flotta',
            label: 'Squadra Navale e Truppe da Sbarco Anfibio',
            outcomeSummary: '+8 Navi da Guerra, +1 Divisione, +5% Supporto Bellico',
            effects: { navalShips: 8, freeDivisions: 1, warSupport: 5 },
          },
        ],
      }),
    },
    {
      key: 'fas_3',
      chapterNumber: 3,
      chapterRoman: 'Capitolo III',
      minDay: 78,
      requireWarOrMinDay: 92,
      build: (n) => ({
        title: `Lo Spazio Strategico di ${n.name}`,
        subtitle: 'Sfida all’Ordine Internazionale',
        narrative: `La diplomazia di ${n.name} è ormai al punto di svolta. I circoli nazionalisti reclamano l'affermazione definitiva sui territori e sulle rotte marittime circostanti, incuranti della reazione straniera.`,
        choices: [
          {
            id: 'fas_3_spinta',
            label: 'Dottrina della Guerra Rapida e Decisiva',
            outcomeSummary: '+8% Attacco, +1.5% Leva, +40 PP, -10 Relazioni',
            effects: { militaryAttackBonus: 0.08, manpowerRateBonus: 0.015, politicalPower: 40, relationsAllDelta: -10 },
          },
          {
            id: 'fas_3_patto',
            label: 'Diplomazia d’Acciaio e Consolidamento Interno',
            outcomeSummary: '+9% Stabilità, +2 Fabbriche Civili, +35 PP',
            effects: { stability: 9, civilianFactories: 2, politicalPower: 35 },
          },
        ],
      }),
    },
    {
      key: 'fas_4',
      chapterNumber: 4,
      chapterRoman: 'Capitolo IV',
      minDay: 135,
      requireExpansionOrMinDay: 155,
      build: (n) => ({
        title: `L'Impero Corporativo di ${n.name}`,
        subtitle: 'L’Apogeo del Nuovo Ordine',
        narrative: `Con le istituzioni saldamente in pugno e gli arsenali a pieno regime, ${n.name} celebra la propria ascesa tra le grandi potenze. Resta da definire l'eredità storica di questa stagione.`,
        choices: [
          {
            id: 'fas_4_imperium',
            label: 'Proclamare la Supremazia Militare e Navale',
            outcomeSummary: '+3 Divisioni, +8 Navi da Guerra, +7% Attacco',
            effects: { freeDivisions: 3, navalShips: 8, militaryAttackBonus: 0.07 },
          },
          {
            id: 'fas_4_monumenti',
            label: 'Grandi Opere Pubbliche e Scienza di Regime',
            outcomeSummary: '+3 Fabbriche Civili, +10% Ricerca, +8% Stabilità',
            effects: { civilianFactories: 3, researchSpeedBonus: 0.1, stability: 8 },
          },
        ],
      }),
    },
  ],

  nazismo: [
    {
      key: 'naz_1',
      chapterNumber: 1,
      chapterRoman: 'Capitolo I',
      minDay: 6,
      build: (n, s) => ({
        title: `Il Piano Quadriennale di ${n.name}`,
        subtitle: 'Stato-Caserma e Riarmo Totale',
        narrative: `Sotto la dottrina del ${getSubIdeologySpec(n.subIdeology).name} ${ERA_FLAVOR[s.era]}, i vertici di ${n.name} subordinano l'economia civile alla preparazione bellica totale. Le acciaierie e i cantieri attendono il decreto di mobilitazione.`,
        choices: [
          {
            id: 'naz_1_riarmo',
            label: 'Riarmo Corazzato Senza Limiti',
            outcomeSummary: '+3 Fabbriche Militari, +2 Divisioni, -6% Stabilità, -8 Relazioni',
            effects: { militaryFactories: 3, freeDivisions: 2, stability: -6, relationsAllDelta: -8 },
          },
          {
            id: 'naz_1_kriegsmarine',
            label: 'Piano Z: Flotta d’Alto Mare e Sommergibili',
            outcomeSummary: '+7 Navi da Guerra, +1 Fabbrica Militare, +5% Supporto Bellico',
            effects: { navalShips: 7, militaryFactories: 1, warSupport: 5 },
          },
          {
            id: 'naz_1_apparato',
            label: 'Consolidare il Controllo Totale dello Stato',
            outcomeSummary: '+45 PP, +8% Stabilità, +8% Supporto Bellico',
            effects: { politicalPower: 45, stability: 8, warSupport: 8 },
          },
        ],
      }),
    },
    {
      key: 'naz_2',
      chapterNumber: 2,
      chapterRoman: 'Capitolo II',
      minDay: 36,
      requireFocusCount: 1,
      build: (n) => ({
        title: `Dottrina Blitzkrieg di ${n.name}`,
        subtitle: 'Rivoluzione nella Guerra di Movimento',
        narrative: `I giovani generali di ${n.name} propongono di concentrare divisioni meccanizzate e appoggio tattico per sfondare le linee nemiche prima che gli avversari possano mobilitarsi.`,
        choices: [
          {
            id: 'naz_2_panzer',
            label: 'Punte Corazzate d’Urto (Guerra Lampo)',
            outcomeSummary: '+10% Attacco Militare, +2 Divisioni, +1% Leva',
            effects: { militaryAttackBonus: 0.1, freeDivisions: 2, manpowerRateBonus: 0.01 },
          },
          {
            id: 'naz_2_wunderwaffe',
            label: 'Finanziare Laboratori Bellici Segreti',
            outcomeSummary: '+12% Velocità Ricerca, +2 Fabbriche Militari',
            effects: { researchSpeedBonus: 0.12, militaryFactories: 2 },
          },
        ],
      }),
    },
    {
      key: 'naz_3',
      chapterNumber: 3,
      chapterRoman: 'Capitolo III',
      minDay: 78,
      requireWarOrMinDay: 92,
      build: (n) => ({
        title: `Mobilitazione della Guerra Totale in ${n.name}`,
        subtitle: 'Ogni Risorsa per il Fronte',
        narrative: `Le cancellerie estere osservano con allarme l'espansione di ${n.name}. Il comando supremo propone di convertire ogni settore produttivo allo sforzo bellico, anche a costo di logorare la tenuta interna.`,
        choices: [
          {
            id: 'naz_3_totale',
            label: 'Dichiarare la Guerra Totale',
            outcomeSummary: '+3 Divisioni, +2% Leva, +2 Fabbriche Militari, -7% Stabilità',
            effects: { freeDivisions: 3, manpowerRateBonus: 0.02, militaryFactories: 2, stability: -7 },
          },
          {
            id: 'naz_3_vallo',
            label: 'Costruire il Vallo Costiero e la Flotta d’Assalto',
            outcomeSummary: '+10% Difesa Militare, +7 Navi da Guerra, +25 PP',
            effects: { militaryDefenseBonus: 0.1, navalShips: 7, politicalPower: 25 },
          },
        ],
      }),
    },
    {
      key: 'naz_4',
      chapterNumber: 4,
      chapterRoman: 'Capitolo IV',
      minDay: 135,
      requireExpansionOrMinDay: 155,
      build: (n) => ({
        title: `Il Nuovo Ordine Continentale di ${n.name}`,
        subtitle: 'Egemonia Assoluta',
        narrative: `La macchina bellica e industriale di ${n.name} domina la scena geopolitica. Il vertice dello Stato decide come strutturare l'amministrazione dei territori conquistati e le future campagne.`,
        choices: [
          {
            id: 'naz_4_arsenale',
            label: 'Sfruttamento Industriale Totale',
            outcomeSummary: '+3 Fabbriche Militari, +2 Civili, +40 PP',
            effects: { militaryFactories: 3, civilianFactories: 2, politicalPower: 40 },
          },
          {
            id: 'naz_4_guardia',
            label: 'Espandere le Divisioni d’Élite e la Marina',
            outcomeSummary: '+4 Divisioni, +8 Navi da Guerra, +8% Attacco',
            effects: { freeDivisions: 4, navalShips: 8, militaryAttackBonus: 0.08 },
          },
        ],
      }),
    },
  ],

  democrazia: [
    {
      key: 'dem_1',
      chapterNumber: 1,
      chapterRoman: 'Capitolo I',
      minDay: 6,
      build: (n, s) => ({
        title: `Dibattito Parlamentare a ${n.capital || n.name}`,
        subtitle: 'La Via Costituzionale nella Crisi',
        narrative: `Il Parlamento di ${n.name} (${getSubIdeologySpec(n.subIdeology).name}) si riunisce ${ERA_FLAVOR[s.era]}. I deputati si dividono tra investimenti nell'economia civile, deterrenza navale e tutela della sicurezza collettiva.`,
        choices: [
          {
            id: 'dem_1_newdeal',
            label: 'Varare il Grande Piano di Investimenti Civili',
            outcomeSummary: '+3 Fabbriche Civili, +7% Stabilità, +25 PP',
            effects: { civilianFactories: 3, stability: 7, politicalPower: 25 },
          },
          {
            id: 'dem_1_difesa',
            label: 'Approvazione del Bilancio Difesa e Marina',
            outcomeSummary: '+1 Fabbrica Militare, +6 Navi da Guerra, +7% Supporto Bellico',
            effects: { militaryFactories: 1, navalShips: 6, warSupport: 7 },
          },
          {
            id: 'dem_1_diplomazia',
            label: 'Offensiva Diplomatica Multilaterale',
            outcomeSummary: '+40 PP, +10 Relazioni con tutte le nazioni, +5% Ricerca',
            effects: { politicalPower: 40, relationsAllDelta: 10, researchSpeedBonus: 0.05 },
          },
        ],
      }),
    },
    {
      key: 'dem_2',
      chapterNumber: 2,
      chapterRoman: 'Capitolo II',
      minDay: 36,
      requireFocusCount: 1,
      build: (n) => ({
        title: `L'Arsenale della Democrazia in ${n.name}`,
        subtitle: 'Scienza, Industria e Libertà',
        narrative: `Le università e i distretti industriali di ${n.name} vivono una stagione di forte dinamismo. Il governo può indirizzare i capitali pubblici verso la frontiera scientifica o verso la preparazione difensiva.`,
        choices: [
          {
            id: 'dem_2_universita',
            label: 'Fondazione Nazionale per la Scienza',
            outcomeSummary: '+12% Velocità Ricerca, +2 Fabbriche Civili, +5% Stabilità',
            effects: { researchSpeedBonus: 0.12, civilianFactories: 2, stability: 5 },
          },
          {
            id: 'dem_2_arsenale',
            label: 'Conversione Industriale per la Sicurezza',
            outcomeSummary: '+2 Fabbriche Militari, +1 Divisione, +8% Supporto Bellico',
            effects: { militaryFactories: 2, freeDivisions: 1, warSupport: 8 },
          },
        ],
      }),
    },
    {
      key: 'dem_3',
      chapterNumber: 3,
      chapterRoman: 'Capitolo III',
      minDay: 78,
      requireWarOrMinDay: 92,
      build: (n) => ({
        title: `La Carta della Difesa Collettiva di ${n.name}`,
        subtitle: 'Proiezione Navale e Coalizioni',
        narrative: `Di fronte alle tensioni internazionali, i cittadini di ${n.name} guardano al governo per proteggere le rotte commerciali e gli alleati. La Marina e l'Esercito presentano due strategie complementari.`,
        choices: [
          {
            id: 'dem_3_marina',
            label: 'Supremazia delle Rotte Oceaniche e Sbarco',
            outcomeSummary: '+8 Navi da Guerra, +2 Fabbriche Militari, +20 PP',
            effects: { navalShips: 8, militaryFactories: 2, politicalPower: 20 },
          },
          {
            id: 'dem_3_coalizione',
            label: 'Patto di Mutua Difesa e Stabilità',
            outcomeSummary: '+10% Difesa Militare, +12 Relazioni Globali, +8% Stabilità',
            effects: { militaryDefenseBonus: 0.1, relationsAllDelta: 12, stability: 8 },
          },
        ],
      }),
    },
    {
      key: 'dem_4',
      chapterNumber: 4,
      chapterRoman: 'Capitolo IV',
      minDay: 135,
      requireExpansionOrMinDay: 155,
      build: (n) => ({
        title: `Il Secolo Costituzionale di ${n.name}`,
        subtitle: 'Leadership Globale',
        narrative: `La tenuta democratica e la potenza industriale di ${n.name} ne fanno un pilastro dell'ordine mondiale. Il Parlamento approva il programma decennale per consolidare il primato nazionale.`,
        choices: [
          {
            id: 'dem_4_prosperita',
            label: 'Superpotenza Economica e Scientifica',
            outcomeSummary: '+3 Fabbriche Civili, +12% Ricerca, +50 PP',
            effects: { civilianFactories: 3, researchSpeedBonus: 0.12, politicalPower: 50 },
          },
          {
            id: 'dem_4_scudo',
            label: 'Forza di Proiezione Globale',
            outcomeSummary: '+3 Divisioni, +8 Navi, +7% Attacco & +7% Difesa',
            effects: { freeDivisions: 3, navalShips: 8, militaryAttackBonus: 0.07, militaryDefenseBonus: 0.07 },
          },
        ],
      }),
    },
  ],

  teologismo: [
    {
      key: 'teo_1',
      chapterNumber: 1,
      chapterRoman: 'Capitolo I',
      minDay: 6,
      build: (n, s) => ({
        title: `Il Sinodo Supremo di ${n.capital || n.name}`,
        subtitle: 'Consacrazione dell’Ordinamento Sacro',
        narrative: `Le autorità spirituali e civili di ${n.name} si riuniscono ${ERA_FLAVOR[s.era]} nel segno del ${getSubIdeologySpec(n.subIdeology).name}. Il Consiglio Teocratico traccia la missione storica dello Stato.`,
        choices: [
          {
            id: 'teo_1_ordini',
            label: 'Istituire gli Ordini Militanti della Fede',
            outcomeSummary: '+2 Divisioni, +1.5% Leva, +8% Supporto Bellico',
            effects: { freeDivisions: 2, manpowerRateBonus: 0.015, warSupport: 8 },
          },
          {
            id: 'teo_1_dottrina',
            label: 'Riforma Morale e Unità Spirituale',
            outcomeSummary: '+45 PP, +10% Stabilità, +1 Fabbrica Civile',
            effects: { politicalPower: 45, stability: 10, civilianFactories: 1 },
          },
          {
            id: 'teo_1_flotta',
            label: 'Armata Navale delle Rotte Sacre',
            outcomeSummary: '+6 Navi da Guerra, +1 Fabbrica Militare, +25 PP',
            effects: { navalShips: 6, militaryFactories: 1, politicalPower: 25 },
          },
        ],
      }),
    },
    {
      key: 'teo_2',
      chapterNumber: 2,
      chapterRoman: 'Capitolo II',
      minDay: 36,
      requireFocusCount: 1,
      build: (n) => ({
        title: `I Tesori e le Opere di ${n.name}`,
        subtitle: 'Economia Comunitaria & Custodia',
        narrative: `Le istituzioni religiose e le fondazioni di ${n.name} amministrano vaste risorse. Il Consiglio decide se destinarle alla costruzione di arsenali per la difesa della fede o a scuole, ospedali e manifatture.`,
        choices: [
          {
            id: 'teo_2_arsenali',
            label: 'Arsenali della Guardia Sacra',
            outcomeSummary: '+2 Fabbriche Militari, +8% Difesa Militare, +5% Supporto Bellico',
            effects: { militaryFactories: 2, militaryDefenseBonus: 0.08, warSupport: 5 },
          },
          {
            id: 'teo_2_accademie',
            label: 'Accademie Teologiche e Scientifiche',
            outcomeSummary: '+2 Fabbriche Civili, +10% Ricerca, +7% Stabilità',
            effects: { civilianFactories: 2, researchSpeedBonus: 0.1, stability: 7 },
          },
        ],
      }),
    },
    {
      key: 'teo_3',
      chapterNumber: 3,
      chapterRoman: 'Capitolo III',
      minDay: 78,
      requireWarOrMinDay: 92,
      build: (n) => ({
        title: `La Grande Missione di ${n.name}`,
        subtitle: 'Espansione Dottrinale o Bastione Inespugnabile',
        narrative: `In tutta la regione si diffonde l'eco della dottrina di ${n.name}. I predicatori più zelanti chiedono di portare la bandiera oltre i mari e le frontiere; i saggi propongono di rendere il Paese una fortezza inespugnabile.`,
        choices: [
          {
            id: 'teo_3_crociata',
            label: 'Spedizione Militare e Anfibia',
            outcomeSummary: '+3 Divisioni, +6 Navi, +8% Attacco, -8 Relazioni',
            effects: { freeDivisions: 3, navalShips: 6, militaryAttackBonus: 0.08, relationsAllDelta: -8 },
          },
          {
            id: 'teo_3_bastione',
            label: 'Santuario Inespugnabile',
            outcomeSummary: '+12% Difesa Militare, +10% Stabilità, +40 PP',
            effects: { militaryDefenseBonus: 0.12, stability: 10, politicalPower: 40 },
          },
        ],
      }),
    },
    {
      key: 'teo_4',
      chapterNumber: 4,
      chapterRoman: 'Capitolo IV',
      minDay: 135,
      requireExpansionOrMinDay: 155,
      build: (n) => ({
        title: `Il Regno Spirituale di ${n.name}`,
        subtitle: 'Compimento della Profezia',
        narrative: `Lo Stato Teocratico di ${n.name} ha superato ogni prova. Il Consiglio proclama l'età dell'oro della dottrina e sceglie il pilastro del secolo avvenire.`,
        choices: [
          {
            id: 'teo_4_spada',
            label: 'Spada e Flotta della Fede',
            outcomeSummary: '+4 Divisioni, +8 Navi da Guerra, +8% Attacco',
            effects: { freeDivisions: 4, navalShips: 8, militaryAttackBonus: 0.08 },
          },
          {
            id: 'teo_4_sapienza',
            label: 'Rinascimento Culturale e Industriale',
            outcomeSummary: '+3 Fabbriche Civili, +10% Stabilità, +10% Ricerca',
            effects: { civilianFactories: 3, stability: 10, researchSpeedBonus: 0.1 },
          },
        ],
      }),
    },
  ],

  altre: [
    {
      key: 'alt_1',
      chapterNumber: 1,
      chapterRoman: 'Capitolo I',
      minDay: 6,
      build: (n, s) => ({
        title: `Il Manifesto di ${n.name}: ${getSubIdeologySpec(n.subIdeology).shortName}`,
        subtitle: 'Una Terza Via nella Storia',
        narrative: `Rifiutando gli schemi convenzionali ${ERA_FLAVOR[s.era]}, ${n.name} intraprende un percorso unico sotto l'insegna di ${getSubIdeologySpec(n.subIdeology).name}. I vertici definiscono le basi della nuova architettura statale.`,
        choices: [
          {
            id: 'alt_1_riforma',
            label: 'Modernizzazione Istituzionale e Scientifica',
            outcomeSummary: '+2 Fabbriche Civili, +10% Ricerca, +30 PP',
            effects: { civilianFactories: 2, researchSpeedBonus: 0.1, politicalPower: 30 },
          },
          {
            id: 'alt_1_sovranita',
            label: 'Esercito Sovrano e Flotta Indipendente',
            outcomeSummary: '+2 Divisioni, +6 Navi da Guerra, +6% Supporto Bellico',
            effects: { freeDivisions: 2, navalShips: 6, warSupport: 6 },
          },
        ],
      }),
    },
    {
      key: 'alt_2',
      chapterNumber: 2,
      chapterRoman: 'Capitolo II',
      minDay: 36,
      requireFocusCount: 1,
      build: (n) => ({
        title: `L'Esperimento Nazionale di ${n.name}`,
        subtitle: 'Consolidamento del Modello',
        narrative: `Il modello di ${getSubIdeologySpec(n.subIdeology).name} applicato in ${n.name} suscita attenzione e timore oltre confine. È tempo di trasformare l'ideale in forza produttiva o militare.`,
        choices: [
          {
            id: 'alt_2_industria',
            label: 'Potenziamento Produttivo Integrato',
            outcomeSummary: '+2 Fabbriche Civili, +2 Militari, +5% Stabilità',
            effects: { civilianFactories: 2, militaryFactories: 2, stability: 5 },
          },
          {
            id: 'alt_2_dottrina',
            label: 'Rafforzare la Coesione e le Difese',
            outcomeSummary: '+8% Difesa, +8% Stabilità, +40 PP',
            effects: { militaryDefenseBonus: 0.08, stability: 8, politicalPower: 40 },
          },
        ],
      }),
    },
    {
      key: 'alt_3',
      chapterNumber: 3,
      chapterRoman: 'Capitolo III',
      minDay: 78,
      requireWarOrMinDay: 92,
      build: (n) => ({
        title: `Proiezione Strategica di ${n.name}`,
        subtitle: 'Oltre i Vecchi Equilibri',
        narrative: `Le grandi alleanze vacillano mentre ${n.name} afferma la propria autonomia strategica su terra e sui mari.`,
        choices: [
          {
            id: 'alt_3_offensiva',
            label: 'Forza d’Intervento Terrestre e Navale',
            outcomeSummary: '+3 Divisioni, +7 Navi, +8% Attacco',
            effects: { freeDivisions: 3, navalShips: 7, militaryAttackBonus: 0.08 },
          },
          {
            id: 'alt_3_neutralita',
            label: 'Diplomazia Armata e Ricerca Avanzata',
            outcomeSummary: '+10% Ricerca, +10 Relazioni, +40 PP',
            effects: { researchSpeedBonus: 0.1, relationsAllDelta: 10, politicalPower: 40 },
          },
        ],
      }),
    },
    {
      key: 'alt_4',
      chapterNumber: 4,
      chapterRoman: 'Capitolo IV',
      minDay: 135,
      requireExpansionOrMinDay: 155,
      build: (n) => ({
        title: `L'Eredità Storica di ${n.name}`,
        subtitle: 'Un Nuovo Polo di Potenza',
        narrative: `Con una dottrina ormai consolidata, ${n.name} riscrive il proprio destino nella storia geopolitica mondiale.`,
        choices: [
          {
            id: 'alt_4_egemonia',
            label: 'Potenza Militare e Marittima',
            outcomeSummary: '+4 Divisioni, +8 Navi, +7% Attacco',
            effects: { freeDivisions: 4, navalShips: 8, militaryAttackBonus: 0.07 },
          },
          {
            id: 'alt_4_rinascita',
            label: 'Avanguardia Civile e Tecnologica',
            outcomeSummary: '+3 Fabbriche Civili, +12% Ricerca, +10% Stabilità',
            effects: { civilianFactories: 3, researchSpeedBonus: 0.12, stability: 10 },
          },
        ],
      }),
    },
  ],
};

export function getPlayerIdeologyMacroGroup(nation: NationRuntimeState): IdeologyMacroGroup {
  return getSubIdeologySpec(nation.subIdeology).macroGroup;
}

/**
 * Checks whether the next chapter of the player's current ideology narrative arc should trigger.
 * Because chapters are keyed by ideology group (comunismo, fascismo, nazismo, democrazia, teologismo, altre),
 * switching ideology mid-campaign dynamically unlocks the brand-new narrative arc of the new regime!
 */
export function checkNextIdeologyStoryEvent(state: CampaignState): IdeologyStoryEvent | null {
  if (state.phase !== 'playing') return null;
  if (state.activeStoryEvent || state.pendingIncomingUltimatum || state.peaceConference) return null;

  const player = state.nations[state.playerSlug];
  if (!player) return null;

  const group = getPlayerIdeologyMacroGroup(player);
  const templates = STORY_CHAPTERS_BY_GROUP[group] ?? STORY_CHAPTERS_BY_GROUP.altre;
  const completed = new Set(state.completedStoryIds ?? []);

  for (const tpl of templates) {
    if (completed.has(tpl.key)) continue;

    // Check unlock milestone
    const dayReached = state.dayIndex >= tpl.minDay;
    if (!dayReached) break;

    if (tpl.requireFocusCount && player.completedFocusIds.length < tpl.requireFocusCount && state.dayIndex < tpl.minDay + 18) {
      break;
    }
    if (tpl.requireWarOrMinDay) {
      const hasWar = state.wars.some(
        (w) => w.attackers.includes(player.slug) || w.defenders.includes(player.slug)
      );
      if (!hasWar && state.dayIndex < tpl.requireWarOrMinDay) break;
    }
    if (tpl.requireExpansionOrMinDay) {
      const expanded = state.warsWon > 0 || state.territoriesAnnexed > 0;
      if (!expanded && state.dayIndex < tpl.requireExpansionOrMinDay) break;
    }

    const built = tpl.build(player, state);
    return {
      id: tpl.key,
      chapterNumber: tpl.chapterNumber,
      chapterRoman: tpl.chapterRoman,
      ideologyGroup: group,
      ideologyLabel: MACRO_GROUP_META[group].label,
      ...built,
    };
  }

  return null;
}

export interface IdeologyStoryArcStatus {
  ideologyGroup: IdeologyMacroGroup;
  ideologyLabel: string;
  subIdeologyName: string;
  completedCount: number;
  totalCount: number;
  nextMilestoneHint: string | null;
  chronicle: StoryLogEntry[];
}

export function getIdeologyStoryOverview(state: CampaignState): IdeologyStoryArcStatus {
  const player = state.nations[state.playerSlug];
  const subSpec = getSubIdeologySpec(player.subIdeology);
  const group = subSpec.macroGroup;
  const templates = STORY_CHAPTERS_BY_GROUP[group] ?? STORY_CHAPTERS_BY_GROUP.altre;
  const completed = new Set(state.completedStoryIds ?? []);
  const completedCount = templates.filter((t) => completed.has(t.key)).length;
  const nextTpl = templates.find((t) => !completed.has(t.key));

  let nextMilestoneHint: string | null = null;
  if (nextTpl) {
    const daysLeft = Math.max(0, nextTpl.minDay - state.dayIndex);
    if (daysLeft > 0) {
      nextMilestoneHint = `${nextTpl.chapterRoman} in arrivo tra circa ${daysLeft} giorni`;
    } else if (nextTpl.requireFocusCount && player.completedFocusIds.length < nextTpl.requireFocusCount) {
      nextMilestoneHint = `${nextTpl.chapterRoman}: completa 1 Focus o attendi l'evoluzione politica`;
    } else if (nextTpl.requireWarOrMinDay) {
      nextMilestoneHint = `${nextTpl.chapterRoman}: entra in guerra o raggiungi il giorno ${nextTpl.requireWarOrMinDay}`;
    } else {
      nextMilestoneHint = `${nextTpl.chapterRoman} pronto al prossimo avanzamento giornaliero`;
    }
  }

  return {
    ideologyGroup: group,
    ideologyLabel: MACRO_GROUP_META[group].label,
    subIdeologyName: subSpec.name,
    completedCount,
    totalCount: templates.length,
    nextMilestoneHint,
    chronicle: state.storyChronicle ?? [],
  };
}

export function findStoryChoice(
  event: IdeologyStoryEvent,
  choiceId: string
): IdeologyStoryChoice | undefined {
  return event.choices.find((c) => c.id === choiceId);
}
