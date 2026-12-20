import {
  AutonomyTier,
  NationRuntimeState,
  PuppetTributeLevel,
} from './gameTypes';

export interface AutonomyTierSpec {
  id: AutonomyTier;
  label: string;
  shortLabel: string;
  minScore: number;
  maxScore: number;
  color: string;
  description: string;
  canBeAnnexed: boolean;
  canRequestIndependence: boolean;
}

export const AUTONOMY_TIER_SPECS: Record<AutonomyTier, AutonomyTierSpec> = {
  stato_integrato: {
    id: 'stato_integrato',
    label: 'Stato Integrato',
    shortLabel: 'Integrato',
    minScore: 0,
    maxScore: 24,
    color: '#F87171',
    description:
      'Controllo diretto quasi totale del padrone: lo stato può essere annesso pacificamente dal sovrano.',
    canBeAnnexed: true,
    canRequestIndependence: false,
  },
  protettorato: {
    id: 'protettorato',
    label: 'Protettorato Dipendente',
    shortLabel: 'Protettorato',
    minScore: 25,
    maxScore: 49,
    color: '#F59E0B',
    description:
      'Dipendenza politica ed economica marcata; paga tributi industriali e risponde alle leve del padrone.',
    canBeAnnexed: false,
    canRequestIndependence: false,
  },
  stato_fantoccio: {
    id: 'stato_fantoccio',
    label: 'Stato Fantoccio',
    shortLabel: 'Fantoccio',
    minScore: 50,
    maxScore: 74,
    color: '#38BDF8',
    description:
      'Governo formalmente autonomo ma vincolato alla politica estera del padrone; può rivendicare libertà.',
    canBeAnnexed: false,
    canRequestIndependence: false,
  },
  dominio_autonomo: {
    id: 'dominio_autonomo',
    label: 'Dominio Autonomo',
    shortLabel: 'Dominio',
    minScore: 75,
    maxScore: 100,
    color: '#34D399',
    description:
      'Ampia sovranità interna: a 85+ punti di autonomia può negoziare l’indipendenza pacifica.',
    canBeAnnexed: false,
    canRequestIndependence: true,
  },
};

export const TRIBUTE_LEVEL_LABELS: Record<PuppetTributeLevel, string> = {
  basso: 'Basso (Autonomia favorita)',
  normale: 'Normale',
  pesante: 'Pesante (+Industria padrone, -Relazioni)',
};

export const INDEPENDENCE_AUTONOMY_THRESHOLD = 85;
export const ANNEX_PUPPET_AUTONOMY_THRESHOLD = 22;

export function clampAutonomyScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getEffectiveAutonomyScore(nation: NationRuntimeState): number {
  if (!nation.puppetOf) return 100;
  return clampAutonomyScore(typeof nation.autonomyScore === 'number' ? nation.autonomyScore : 45);
}

export function getAutonomyTier(score: number): AutonomyTier {
  const clamped = clampAutonomyScore(score);
  if (clamped <= 24) return 'stato_integrato';
  if (clamped <= 49) return 'protettorato';
  if (clamped <= 74) return 'stato_fantoccio';
  return 'dominio_autonomo';
}

export function getAutonomyTierSpec(score: number): AutonomyTierSpec {
  return AUTONOMY_TIER_SPECS[getAutonomyTier(score)];
}

/**
 * Computes daily passive autonomy drift for a puppet nation.
 * Refusing tribute, high war support, or low overlord relations gradually push a puppet toward freedom.
 */
export function computeDailyAutonomyDrift(puppet: NationRuntimeState): number {
  if (!puppet.puppetOf) return 0;
  let drift = 0;
  if (puppet.refusingTribute) drift += 0.25;
  if (puppet.tributeLevel === 'basso') drift += 0.12;
  if (puppet.tributeLevel === 'pesante') drift -= 0.08;
  if (puppet.warSupport >= 65) drift += 0.06;
  return Number(drift.toFixed(3));
}

export function canPuppetRequestPeacefulIndependence(puppet: NationRuntimeState): boolean {
  if (!puppet.puppetOf) return false;
  return getEffectiveAutonomyScore(puppet) >= INDEPENDENCE_AUTONOMY_THRESHOLD;
}

export function canOverlordAnnexPuppet(
  overlord: NationRuntimeState,
  puppet: NationRuntimeState
): boolean {
  if (!puppet.puppetOf || puppet.puppetOf !== overlord.slug || puppet.annexedBy) return false;
  return getEffectiveAutonomyScore(puppet) <= ANNEX_PUPPET_AUTONOMY_THRESHOLD;
}

export function getOwnedPuppets(
  nations: Record<string, NationRuntimeState>,
  overlordSlug: string
): NationRuntimeState[] {
  return Object.values(nations)
    .filter((n) => !n.annexedBy && n.puppetOf === overlordSlug)
    .sort((a, b) => b.powerScore - a.powerScore || a.name.localeCompare(b.name, 'it'));
}
