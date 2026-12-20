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
      instruction:
        'Apri l’Albero Focus, clicca un nodo con medaglione illuminato (es. Direttiva Politica o Piano Industriale) e premi Avvia Focus (o fai doppio clic).',
      hint: 'I focus sbloccano fabbriche, navi, slot ricerca e ideologie.',
      actionLabel: 'Apri Albero Focus',
      actionType: 'open_focus',
      completed: hasFocus || skipped.has('tut_focus'),
    },
    {
      id: 'tut_research',
      title: 'Avvia una Ricerca Tecnologica',
      instruction:
        'Apri Ricerca e assegna almeno una tecnologia militare o industriale a uno slot libero.',
      hint: 'La ricerca potenzia attacco, difesa e velocità delle tue armate.',
      actionLabel: 'Apri Ricerca',
      actionType: 'open_research',
      completed: hasResearch || skipped.has('tut_research'),
    },
    {
      id: 'tut_move_army',
      title: 'Muovi un’Armata sulla Mappa',
      instruction:
        'Seleziona una tua armata dalla barra in basso (o cliccala sulla mappa), poi clicca o fai tasto destro su una provincia per farla marciare.',
      hint: 'Puoi anche premere "Tutte" per muovere tutte le armate insieme con un solo clic!',
      actionLabel: 'Seleziona 1ª Armata',
      actionType: 'select_army',
      completed: hasMovedArmy || skipped.has('tut_move_army'),
    },
    {
      id: 'tut_terrain',
      title: 'Studia il Terreno e i Bonus/Malus',
      instruction:
        'Attiva la lente mappa "Terreno" in alto a sinistra e passa il mouse sulle province per vedere i bonus e malus di Montagne, Pianure, Foreste e Città.',
      hint: 'Attaccare in Montagna dà -30% Attacco e +42% Difesa al nemico; in Pianura hai +10% Attacco e marce rapide!',
      actionLabel: 'Attiva Lente Terreno',
      actionType: 'enable_terrain_lens',
      completed: hasCheckedTerrain || skipped.has('tut_terrain'),
    },
    {
      id: 'tut_war',
      title: `Dichiara Guerra o Invia Ultimatum a ${targetName}`,
      instruction: `Hai già un Casus Belli pronto su ${targetName}! Apri la sua scheda diplomatica e premi Dichiara Guerra (oppure invia un Ultimatum).`,
      hint: 'Puoi cliccare qualsiasi Stato sulla mappa per gestirne la diplomazia.',
      actionLabel: `Apri Diplomazia (${targetName})`,
      actionType: 'open_diplomacy_target',
      completed: hasWarOrDiplomacy || skipped.has('tut_war'),
    },
    {
      id: 'tut_conquer',
      title: 'Conquista una Provincia Nemica',
      instruction:
        'Avvia il tempo (Spazio o 2x/3x) e manda le tue armate oltre il confine nemico (o usa "Avanza Fronte" / Sbarco Navale) per occupare la prima provincia!',
      hint: 'Quando il nemico capitola si aprirà la Conferenza di Pace per annettere i territori.',
      actionLabel: 'Avanza tutte le Armate',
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
        title: 'Campagna Tutorial Interattiva avviata',
        detail: `Segui gli obiettivi guidati in alto a sinistra per imparare Focus, Ricerca, movimento truppe, bonus del Terreno e guerra contro ${targetName}.`,
      },
      ...baseCampaign.events,
    ],
  };
}
