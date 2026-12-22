import { StateRecord } from '../data/types';
import { CampaignState } from './gameTypes';

export type TutorialMissionAction =
  | 'open_focus'
  | 'open_research'
  | 'select_army'
  | 'enable_terrain_lens'
  | 'open_diplomacy_target'
  | 'advance_front';

export interface TutorialUiSignals {
  armyMovedByPlayer: boolean;
  terrainLensVisited: boolean;
  diplomacyTargetOpened: boolean;
  skippedStepIds: string[];
}

export interface TutorialMissionStep {
  id: string;
  stepNumber: number;
  title: string;
  /** Exact screen area and control label telling the player WHERE to click */
  whereLabel: string;
  /** Short exact button label highlighted on screen */
  buttonName: string;
  /** Concise numbered micro-steps (1 -> 2 -> 3) */
  howSteps: string[];
  /** Clear strategic cause-and-effect explaining WHY the player clicks this */
  whyItMatters: string;
  /** CSS selector for the live visual TutorialSpotlight on the main HUD/map */
  targetSelector: string;
  /** Optional CSS selector highlighted once the relevant panel/drawer is open */
  inDrawerSelector?: string;
  /** Compact 1-line guidance shown while a drawer or diplomacy sheet is open */
  drawerCoach?: string;
  /** Backward-compatible summary fields */
  instruction: string;
  hint: string;
  actionLabel: string;
  actionType: TutorialMissionAction;
  completed: boolean;
}

export interface TutorialProgressSummary {
  steps: TutorialMissionStep[];
  activeStep: TutorialMissionStep | null;
  activeStepIndex: number;
  completedCount: number;
  totalCount: number;
  isAllComplete: boolean;
  recommendedTargetSlug: string | null;
}

/**
 * Picks the best nearby target nation for the playable tutorial (prefers bordering small/medium states).
 */
export function findTutorialTargetSlug(campaign: CampaignState): string | null {
  const playerSlug = campaign.playerSlug;
  const preferred = ['albania', 'svizzera', 'austria', 'jugoslavia', 'grecia'];

  // First check direct land border neighbors of player's provinces
  const borderingSlugs = new Set<string>();
  for (const prov of Object.values(campaign.provinces)) {
    if (prov.controllerSlug !== playerSlug && prov.ownerSlug !== playerSlug) continue;
    for (const nid of prov.neighbors) {
      const nb = campaign.provinces[nid];
      if (nb && nb.ownerSlug !== playerSlug && !campaign.nations[nb.ownerSlug]?.annexedBy) {
        borderingSlugs.add(nb.ownerSlug);
      }
    }
  }

  for (const slug of preferred) {
    if (borderingSlugs.has(slug)) return slug;
  }
  for (const slug of preferred) {
    if (campaign.nations[slug] && !campaign.nations[slug].annexedBy && slug !== playerSlug) {
      return slug;
    }
  }
  const firstBorder = Array.from(borderingSlugs)[0];
  if (firstBorder) return firstBorder;

  const fallback = Object.values(campaign.nations).find(
    (n) => n.slug !== playerSlug && !n.annexedBy && n.powerScore < 60
  );
  return fallback?.slug ?? null;
}

/**
 * Evaluates live tutorial campaign state + UI interaction signals into deterministic step completion.
 */
export function evaluateTutorialProgress(
  campaign: CampaignState,
  signals: TutorialUiSignals
): TutorialProgressSummary {
  const player = campaign.nations[campaign.playerSlug];
  const skipped = new Set(signals.skippedStepIds);
  const targetSlug = findTutorialTargetSlug(campaign);
  const targetName = targetSlug ? campaign.nations[targetSlug]?.name ?? targetSlug : 'uno Stato vicino';

  const hasFocus = Boolean(player?.activeFocus) || (player?.completedFocusIds.length ?? 0) > 0;
  const hasResearch =
    (player?.activeResearch.length ?? 0) > 0 || (player?.completedTechIds.length ?? 0) > 0;
  const hasMovedArmy =
    signals.armyMovedByPlayer ||
    campaign.armies.some((a) => a.ownerSlug === campaign.playerSlug && a.path.length > 0);
  const hasCheckedTerrain = signals.terrainLensVisited;
  const hasWarOrDiplomacy =
    campaign.wars.some(
      (w) =>
        (w.attackers ?? [w.attackerSlug]).includes(campaign.playerSlug) ||
        (w.defenders ?? [w.defenderSlug]).includes(campaign.playerSlug)
    ) ||
    campaign.ultimatums.some((u) => u.senderSlug === campaign.playerSlug) ||
    (player?.justificationsSent.length ?? 0) > 0;
  const hasConquestOrNaval =
    Object.values(campaign.provinces).some(
      (p) => p.controllerSlug === campaign.playerSlug && p.ownerSlug !== campaign.playerSlug
    ) ||
    campaign.territoriesAnnexed > 0 ||
    campaign.navalInvasions.some((inv) => inv.ownerSlug === campaign.playerSlug) ||
    campaign.warsWon > 0;

  const rawSteps: Omit<TutorialMissionStep, 'stepNumber'>[] = [
    {
      id: 'tut_focus',
      title: 'Avvia il tuo primo Focus Nazionale',
      whereLabel: 'Barra Comandi in alto → pulsante «Focus Tree»',
      buttonName: 'Focus Tree',
      howSteps: [
        'Premi «Focus Tree» nella barra comandi in alto (evidenziato in oro).',
        'Clicca un nodo illuminato (es. Direttiva Politica o Piano Industriale).',
        'Premi «Avvia Focus» in basso a destra (oppure fai doppio clic sul nodo).',
      ],
      whyItMatters:
        'Un Focus attivo lavora gratis ogni giorno: ti regala fabbriche, slot ricerca, navi e nuove svolte politiche senza spendere subito risorse.',
      targetSelector: '[data-testid="hud-drawer-focus"]',
      inDrawerSelector: '[data-testid="start-focus-btn"], [data-testid^="focus-node-"]',
      drawerCoach:
        'Dentro Albero Focus: clicca un nodo con medaglione illuminato e premi «Avvia Focus» in basso a destra.',
      instruction:
        'Apri «Focus Tree» in alto, clicca un nodo illuminato e premi «Avvia Focus».',
      hint: 'I focus sbloccano fabbriche, navi, slot ricerca e svolte politiche.',
      actionLabel: 'Apri Focus Tree',
      actionType: 'open_focus',
      completed: hasFocus || skipped.has('tut_focus'),
    },
    {
      id: 'tut_research',
      title: 'Avvia una Ricerca Tecnologica',
      whereLabel: 'Barra Comandi in alto → pulsante «Ricerca»',
      buttonName: 'Ricerca',
      howSteps: [
        'Premi «Ricerca» nella barra comandi in alto (subito accanto a Focus Tree).',
        'Clicca uno «Slot Ricerca Libero» nel pannello a sinistra.',
        'Scegli una tecnologia (es. Fanteria o Industria) e premi «Avvia Ricerca».',
      ],
      whyItMatters:
        'Gli slot vuoti sprecano giorni preziosi: la ricerca aumenta in modo permanente Attacco, Difesa, Velocità e produzione industriale.',
      targetSelector: '[data-testid="hud-drawer-research"]',
      inDrawerSelector: '[data-testid="research-slot-free-0"], [data-testid="start-selected-research-btn"]',
      drawerCoach:
        'Dentro Ricerca: clicca uno Slot Libero a sinistra, poi scegli una tecnologia e premi «Avvia Ricerca».',
      instruction:
        'Apri «Ricerca» in alto, clicca uno slot libero e avvia una tecnologia militare o industriale.',
      hint: 'La ricerca potenzia attacco, difesa e velocità delle tue armate.',
      actionLabel: 'Apri Ricerca',
      actionType: 'open_research',
      completed: hasResearch || skipped.has('tut_research'),
    },
    {
      id: 'tut_move_army',
      title: 'Muovi un’Armata sulla Mappa',
      whereLabel: 'Barra Armate in basso a sinistra → pulsante «1ª»',
      buttonName: '1ª Armata',
      howSteps: [
        'Premi «1ª» (o «Tutte») nella barra Armate in basso a sinistra.',
        'Sposta il cursore su una tua provincia vicina al confine per vedere i giorni di marcia.',
        'Fai clic sinistro (o Tasto Destro) su quella provincia per ordinare la marcia.',
      ],
      whyItMatters:
        'Posizionare le divisioni sul confine prima di una guerra ti permette di invadere subito e difendere le città strategiche.',
      targetSelector: '[data-testid="roster-army-0"], [data-testid="select-all-armies-btn"]',
      drawerCoach:
        'Armata selezionata: fai clic sinistro o Tasto Destro su una provincia sulla mappa per farla marciare.',
      instruction:
        'Premi «1ª» nella barra Armate in basso a sinistra, poi clicca una provincia sulla mappa per tracciare la marcia.',
      hint: 'Puoi premere «Tutte» per muovere insieme tutte le tue armate con un solo clic.',
      actionLabel: 'Seleziona 1ª Armata',
      actionType: 'select_army',
      completed: hasMovedArmy || skipped.has('tut_move_army'),
    },
    {
      id: 'tut_terrain',
      title: 'Controlla i Bonus/Malus del Terreno',
      whereLabel: 'Barra Lenti Mappa in basso a destra → pulsante «Terreno»',
      buttonName: 'Terreno',
      howSteps: [
        'Premi «Terreno» nella barra lenti in basso a destra (evidenziata in oro).',
        'Passa il mouse su una montagna e su una pianura per leggere i modificatori.',
      ],
      whyItMatters:
        'Attaccare in Montagna ti penalizza (-30% Attacco, +42% Difesa nemica), mentre in Pianura ottieni +10% Attacco e marce più veloci.',
      targetSelector: '[data-testid="lens-btn-terrain"]',
      drawerCoach:
        'Passa il mouse sulle province colorate per confrontare Montagna, Pianura, Foresta e Città.',
      instruction:
        'Premi «Terreno» nella barra in basso a destra e passa il mouse sulle province per leggere i bonus/malus.',
      hint: 'Evita assalti frontali in Montagna: sfonda in Pianura per accerchiare il nemico.',
      actionLabel: 'Attiva Lente Terreno',
      actionType: 'enable_terrain_lens',
      completed: hasCheckedTerrain || skipped.has('tut_terrain'),
    },
    {
      id: 'tut_war',
      title: `Dichiara Guerra o Invia Ultimatum a ${targetName}`,
      whereLabel: `Sulla mappa → clicca ${targetName} (oppure premi il pulsante qui sotto)`,
      buttonName: `Diplomazia (${targetName})`,
      howSteps: [
        `Clicca ${targetName} sulla mappa (oppure premi «Apri Diplomazia» qui sotto).`,
        'Nella scheda diplomatica a destra hai già un Casus Belli pronto.',
        'Premi il pulsante rosso «Dichiara Guerra» (oppure «Invia Ultimatum»).',
      ],
      whyItMatters:
        'Senza una dichiarazione di guerra o un ultimatum accettato le tue truppe non possono conquistare province straniere.',
      targetSelector: '[data-testid="tutorial-step-action-btn"]',
      inDrawerSelector: '[data-testid="diplomacy-declare-war-btn"]',
      drawerCoach: `Scheda ${targetName} aperta: scorri a destra e premi «Dichiara Guerra» (hai già il Casus Belli pronto!).`,
      instruction: `Apri la scheda di ${targetName} e premi «Dichiara Guerra» (Casus Belli già pronto) oppure invia un Ultimatum.`,
      hint: 'Cliccando qualsiasi Stato estero sulla mappa apri sempre la sua scheda diplomatica.',
      actionLabel: `Apri Diplomazia (${targetName})`,
      actionType: 'open_diplomacy_target',
      completed: hasWarOrDiplomacy || skipped.has('tut_war'),
    },
    {
      id: 'tut_conquer',
      title: 'Avvia il Tempo e Conquista una Provincia',
      whereLabel: 'Barra Armate in basso a sinistra → «Avanza» + Barra Tempo in alto a destra',
      buttonName: 'Avanza Fronte',
      howSteps: [
        'Premi «Avanza» nella barra Armate in basso a sinistra (o clicca una provincia nemica).',
        'Togli la pausa in alto a destra premendo Play / 2x (oppure tasto Spazio).',
        'Attendi che le tue divisioni occupino la prima provincia avversaria.',
      ],
      whyItMatters:
        'Occupare le province nemiche alza il punteggio di guerra fino alla capitolazione e apre la Conferenza di Pace per annettere i territori.',
      targetSelector: '[data-testid="auto-advance-armies-btn"]',
      drawerCoach:
        'Togli la pausa (Spazio o 2x in alto a destra) e osserva le armate occupare il territorio nemico.',
      instruction:
        'Premi «Avanza» in basso a sinistra e avvia il tempo (Spazio o 2x in alto a destra) per conquistare la prima provincia nemica.',
      hint: 'Quando il nemico capitola si apre la Conferenza di Pace per annettere i territori.',
      actionLabel: 'Avanza Armate + Avvia Tempo',
      actionType: 'advance_front',
      completed: hasConquestOrNaval || skipped.has('tut_conquer'),
    },
  ];

  const steps: TutorialMissionStep[] = rawSteps.map((s, idx) => ({
    ...s,
    stepNumber: idx + 1,
  }));

  const completedCount = steps.filter((s) => s.completed).length;
  const activeStepIndex = steps.findIndex((s) => !s.completed);
  const activeStep = activeStepIndex >= 0 ? steps[activeStepIndex] : null;

  return {
    steps,
    activeStep,
    activeStepIndex,
    completedCount,
    totalCount: steps.length,
    isAllComplete: completedCount === steps.length,
    recommendedTargetSlug: targetSlug,
  };
}

/**
 * Enhances a freshly created campaign into a guided Playable Tutorial Campaign:
 * - Europa & Eurasia (Italia 1936, Difficoltà Recluta)
 * - Pre-granted Casus Belli on a nearby state so the player can practice diplomacy & warfare immediately
 * - Clear starting PP (140) and paused simulation at Day 0 so the player can learn at their own pace
 */
export function configureTutorialCampaign(
  baseCampaign: CampaignState,
  _allStates: StateRecord[]
): CampaignState {
  const targetSlug = findTutorialTargetSlug(baseCampaign);
  const player = baseCampaign.nations[baseCampaign.playerSlug];
  if (!player) {
    return { ...baseCampaign, isTutorial: true, isSimPaused: true };
  }

  const nextCasusBelli = { ...player.casusBelliTargets };
  if (targetSlug) {
    nextCasusBelli[targetSlug] = 365;
  }

  const targetName = targetSlug ? baseCampaign.nations[targetSlug]?.name ?? targetSlug : 'lo Stato vicino';

  return {
    ...baseCampaign,
    isTutorial: true,
    isSimPaused: true,
    nations: {
      ...baseCampaign.nations,
      [player.slug]: {
        ...player,
        politicalPower: Math.max(140, player.politicalPower),
        casusBelliTargets: nextCasusBelli,
      },
    },
    events: [
      {
        id: 'evt_tutorial_welcome',
        day: 0,
        dateLabel: '1 Gen 1936',
        tone: 'info',
        title: 'Campagna Tutorial Guidata avviata',
        detail: `Segui il riquadro oro e la scheda passo-passo a sinistra: ti indicherà esattamente dove premere e perché per Focus, Ricerca, Armate, Terreno e guerra contro ${targetName}.`,
      },
      ...baseCampaign.events,
    ],
  };
}
