import {
  ActiveWar,
  ArmyUnit,
  CampaignEvent,
  CampaignState,
  DIFFICULTY_CONFIGS,
  NationRuntimeState,
  NavalInvasionOrder,
  PeaceConferenceDemand,
  PeaceConferenceParticipant,
  PeaceConferenceState,
  ProvinceBattle,
  ProvinceTile,
  TERRAIN_DEFENSE_MOD,
  TERRAIN_MODIFIERS,
  TERRAIN_MOVE_SPEED,
  WarParticipantContribution,
} from './gameTypes';
import { rebalanceNationProvinceValues } from './worldMapGeometry';

function prependEvent(events: CampaignEvent[], ev: CampaignEvent): CampaignEvent[] {
  return [ev, ...events].slice(0, 48);
}

export function getNationCoastalProvinces(
  provinces: Record<string, ProvinceTile>,
  slug: string
): ProvinceTile[] {
  return Object.values(provinces).filter(
    (p) => (p.controllerSlug === slug || p.ownerSlug === slug) && p.isCoastal
  );
}

export function getWarParticipants(war: ActiveWar): { attackers: string[]; defenders: string[] } {
  const attackers = war.attackers?.length ? war.attackers : [war.attackerSlug];
  const defenders = war.defenders?.length ? war.defenders : [war.defenderSlug];
  return { attackers, defenders };
}

export function areNationsAtWar(state: CampaignState, slugA: string, slugB: string): boolean {
  if (slugA === slugB) return false;
  return state.wars.some((w) => {
    const { attackers, defenders } = getWarParticipants(w);
    return (
      (attackers.includes(slugA) && defenders.includes(slugB)) ||
      (attackers.includes(slugB) && defenders.includes(slugA))
    );
  });
}

export function areNationsWarAllies(state: CampaignState, slugA: string, slugB: string): boolean {
  if (slugA === slugB) return true;
  return state.wars.some((w) => {
    const { attackers, defenders } = getWarParticipants(w);
    return (
      (attackers.includes(slugA) && attackers.includes(slugB)) ||
      (defenders.includes(slugA) && defenders.includes(slugB))
    );
  });
}

export function findWarBetween(state: CampaignState, slugA: string, slugB: string): ActiveWar | undefined {
  return state.wars.find((w) => {
    const { attackers, defenders } = getWarParticipants(w);
    return (
      (attackers.includes(slugA) && defenders.includes(slugB)) ||
      (attackers.includes(slugB) && defenders.includes(slugA))
    );
  });
}

/**
 * Spawns initial on-map physical ArmyUnit tokens across each nation's provinces,
 * summing precisely to `nation.divisions`.
 */
export function spawnInitialArmies(
  nations: Record<string, NationRuntimeState>,
  provinces: Record<string, ProvinceTile>
): ArmyUnit[] {
  const provsByOwner: Record<string, ProvinceTile[]> = {};
  for (const p of Object.values(provinces)) {
    if (!provsByOwner[p.ownerSlug]) provsByOwner[p.ownerSlug] = [];
    provsByOwner[p.ownerSlug].push(p);
  }

  const armies: ArmyUnit[] = [];

  for (const nation of Object.values(nations)) {
    if (nation.annexedBy || nation.divisions <= 0) continue;
    const owned = provsByOwner[nation.slug] ?? [];
    if (owned.length === 0) continue;

    // Sort: capital first, then border/high-VP provinces
    const sorted = [...owned].sort((a, b) => {
      if (a.isCapital !== b.isCapital) return a.isCapital ? -1 : 1;
      return b.victoryPoints - a.victoryPoints;
    });

    const maxStacks = Math.min(
      sorted.length,
      nation.divisions >= 36 ? 5 : nation.divisions >= 18 ? 4 : nation.divisions >= 8 ? 3 : nation.divisions >= 3 ? 2 : 1
    );

    const targets = sorted.slice(0, maxStacks);
    let remaining = nation.divisions;

    for (let i = 0; i < targets.length; i++) {
      const slotsLeft = targets.length - i;
      const share = i === 0 ? Math.ceil(remaining / slotsLeft) + (slotsLeft > 1 && remaining > slotsLeft ? 1 : 0) : Math.ceil(remaining / slotsLeft);
      const count = Math.max(1, Math.min(remaining - (slotsLeft - 1), share));
      remaining -= count;
      const prov = targets[i];
      armies.push({
        id: `army_${nation.slug}_${i + 1}`,
        ownerSlug: nation.slug,
        name: `${i + 1}ª Armata (${prov.name.split(' ')[0]})`,
        divisions: count,
        organization: 100,
        provinceId: prov.id,
        path: [],
        moveProgress: 0,
        inCombatWithProvinceId: null,
      });
    }
  }

  return armies;
}

/**
 * Shortest-path BFS between two provinces for an army owned by `ownerSlug`.
 * Allows traversing own, allied, or enemy (at war) provinces; blocks neutral territory.
 */
export function findProvincePath(
  state: CampaignState,
  ownerSlug: string,
  startProvId: string,
  targetProvId: string
): string[] {
  if (startProvId === targetProvId) return [];
  const start = state.provinces[startProvId];
  const target = state.provinces[targetProvId];
  if (!start || !target) return [];

  // Precompute all traversable controller/owner slugs in O(wars + nations) once per BFS
  const allowedSlugs = new Set<string>([ownerSlug]);
  const warEnemySlugs = new Set<string>();
  for (const w of state.wars) {
    const p = getWarParticipants(w);
    if (p.attackers.includes(ownerSlug)) {
      for (const s of p.attackers) allowedSlugs.add(s);
      for (const s of p.defenders) {
        allowedSlugs.add(s);
        warEnemySlugs.add(s);
      }
    } else if (p.defenders.includes(ownerSlug)) {
      for (const s of p.defenders) allowedSlugs.add(s);
      for (const s of p.attackers) {
        allowedSlugs.add(s);
        warEnemySlugs.add(s);
      }
    }
  }
  for (const [slug, nation] of Object.entries(state.nations)) {
    if (nation.puppetOf === ownerSlug) allowedSlugs.add(slug);
  }

  const canEnter = (prov: ProvinceTile): boolean => {
    return (
      allowedSlugs.has(prov.controllerSlug) ||
      prov.ownerSlug === ownerSlug ||
      warEnemySlugs.has(prov.ownerSlug)
    );
  };

  if (!canEnter(target)) return [];

  const visited = new Set<string>([startProvId]);
  const parent: Record<string, string> = {};
  const queue: string[] = [startProvId];
  let qHead = 0;

  while (qHead < queue.length) {
    const currId = queue[qHead++];
    if (currId === targetProvId) {
      const path: string[] = [];
      let cur: string | undefined = targetProvId;
      while (cur && cur !== startProvId) {
        path.push(cur);
        cur = parent[cur];
      }
      path.reverse();
      return path;
    }

    const curr = state.provinces[currId];
    if (!curr) continue;
    const neighbors = curr.neighbors;
    for (let i = 0; i < neighbors.length; i++) {
      const nextId = neighbors[i];
      if (visited.has(nextId)) continue;
      const nextProv = state.provinces[nextId];
      if (!nextProv || !canEnter(nextProv)) continue;
      visited.add(nextId);
      parent[nextId] = currId;
      queue.push(nextId);
    }
  }

  return [];
}

/**
 * Orders a player's ArmyUnit to march to a target province via shortest legal path.
 */
export function orderArmyMove(
  state: CampaignState,
  armyId: string,
  targetProvinceId: string
): CampaignState {
  const army = state.armies.find((a) => a.id === armyId);
  if (!army || army.ownerSlug !== state.playerSlug) return state;
  if (army.provinceId === targetProvinceId) {
    return {
      ...state,
      armies: state.armies.map((a) =>
        a.id === armyId ? { ...a, path: [], moveProgress: 0, inCombatWithProvinceId: null } : a
      ),
    };
  }

  const path = findProvincePath(state, army.ownerSlug, army.provinceId, targetProvinceId);
  if (path.length === 0) return state;

  return {
    ...state,
    armies: state.armies.map((a) =>
      a.id === armyId
        ? { ...a, path, moveProgress: 0, inCombatWithProvinceId: null }
        : a
    ),
  };
}

/**
 * Orders multiple selected player armies to march simultaneously toward targetProvinceId.
 * Returns updated state + count of armies that received a valid route.
 */
export function orderMultipleArmiesMove(
  state: CampaignState,
  armyIds: string[],
  targetProvinceId: string
): CampaignState {
  if (armyIds.length === 0) return state;
  const idSet = new Set(armyIds);
  let changed = false;

  const updatedArmies = state.armies.map((army) => {
    if (!idSet.has(army.id) || army.ownerSlug !== state.playerSlug) return army;
    if (army.provinceId === targetProvinceId) {
      if (army.path.length > 0 || army.inCombatWithProvinceId) {
        changed = true;
        return { ...army, path: [], moveProgress: 0, inCombatWithProvinceId: null };
      }
      return army;
    }
    const path = findProvincePath(state, army.ownerSlug, army.provinceId, targetProvinceId);
    if (path.length === 0) return army;
    changed = true;
    return { ...army, path, moveProgress: 0, inCombatWithProvinceId: null };
  });

  return changed ? { ...state, armies: updatedArmies } : state;
}

/**
 * Stops movement orders for one or more player armies.
 */
export function stopArmiesMovement(state: CampaignState, armyIds: string[]): CampaignState {
  if (armyIds.length === 0) return state;
  const idSet = new Set(armyIds);
  return {
    ...state,
    armies: state.armies.map((a) =>
      idSet.has(a.id) && a.ownerSlug === state.playerSlug
        ? { ...a, path: [], moveProgress: 0, inCombatWithProvinceId: null }
        : a
    ),
  };
}

/**
 * Finds the best player army (shortest legal path, preferring idle units) to dispatch to targetProvinceId.
 */
export function findNearestPlayerArmyForProvince(
  state: CampaignState,
  targetProvinceId: string
): ArmyUnit | null {
  const playerArmies = state.armies.filter((a) => a.ownerSlug === state.playerSlug);
  if (playerArmies.length === 0) return null;

  let bestArmy: ArmyUnit | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const army of playerArmies) {
    if (army.provinceId === targetProvinceId) continue;
    const path = findProvincePath(state, army.ownerSlug, army.provinceId, targetProvinceId);
    if (path.length === 0) continue;
    const busyPenalty = army.path.length > 0 ? 1.5 : 0;
    const score = path.length + busyPenalty;
    if (score < bestScore) {
      bestScore = score;
      bestArmy = army;
    }
  }
  return bestArmy;
}

/**
 * Estimates total march days along a province path accounting for terrain speed modifiers.
 */
export function estimatePathMarchDays(
  provinces: Record<string, ProvinceTile>,
  path: string[]
): number {
  let days = 0;
  for (const pid of path) {
    const prov = provinces[pid];
    const speed = prov ? TERRAIN_MODIFIERS[prov.terrain].speedPointsPerDay : 25;
    days += Math.ceil(100 / Math.max(10, speed));
  }
  return days;
}

/**
 * Adds a newly recruited division to the player's capital army (or spawns a new army on the capital).
 */
export function deployRecruitedDivisionToMap(state: CampaignState, ownerSlug: string): ArmyUnit[] {
  const ownedProvs = Object.values(state.provinces).filter(
    (p) => p.controllerSlug === ownerSlug || p.ownerSlug === ownerSlug
  );
  const capitalProv =
    ownedProvs.find((p) => p.isCapital && p.controllerSlug === ownerSlug) ??
    ownedProvs.find((p) => p.controllerSlug === ownerSlug) ??
    ownedProvs[0];

  if (!capitalProv) return state.armies;

  const existingOnCap = state.armies.find(
    (a) => a.ownerSlug === ownerSlug && a.provinceId === capitalProv.id
  );
  if (existingOnCap) {
    return state.armies.map((a) =>
      a.id === existingOnCap.id ? { ...a, divisions: a.divisions + 1 } : a
    );
  }

  return [
    ...state.armies,
    {
      id: `army_${ownerSlug}_${Date.now()}_${state.armies.length}`,
      ownerSlug,
      name: `Corpo di Riserva (${capitalProv.name.split(' ')[0]})`,
      divisions: 1,
      organization: 100,
      provinceId: capitalProv.id,
      path: [],
      moveProgress: 0,
      inCombatWithProvinceId: null,
    },
  ];
}

/**
 * Orders all idle player armies to advance toward nearest enemy provinces during active war.
 */
export function orderAllPlayerArmiesAdvance(state: CampaignState): CampaignState {
  const playerSlug = state.playerSlug;
  const enemyProvs = Object.values(state.provinces).filter((p) =>
    areNationsAtWar(state, playerSlug, p.controllerSlug)
  );
  if (enemyProvs.length === 0) return state;

  const nextArmies = state.armies.map((army) => {
    if (army.ownerSlug !== playerSlug || army.path.length > 0) return army;
    const curr = state.provinces[army.provinceId];
    if (!curr) return army;

    // Sort enemy provinces by distance + capital priority
    const ranked = [...enemyProvs].sort((a, b) => {
      const da = Math.hypot(a.center[0] - curr.center[0], a.center[1] - curr.center[1]) - (a.isCapital ? 15 : 0);
      const db = Math.hypot(b.center[0] - curr.center[0], b.center[1] - curr.center[1]) - (b.isCapital ? 15 : 0);
      return da - db;
    });

    for (const target of ranked.slice(0, 5)) {
      const path = findProvincePath(state, playerSlug, army.provinceId, target.id);
      if (path.length > 0) {
        return { ...army, path, moveProgress: 0 };
      }
    }
    return army;
  });

  return { ...state, armies: nextArmies };
}

/**
 * Invites a friendly nation (relations >= 25 or puppet) into an active war as a co-belligerent ally,
 * enabling true multi-nation war contribution & shared Peace Conference token distribution!
 */
export function callAllyIntoWar(
  state: CampaignState,
  warId: string,
  allySlug: string,
  dateLabel: string
): CampaignState {
  const warIdx = state.wars.findIndex((w) => w.id === warId);
  if (warIdx === -1) return state;
  const war = state.wars[warIdx];
  const ally = state.nations[allySlug];
  const player = state.nations[state.playerSlug];
  if (!ally || !player || ally.annexedBy || ally.slug === player.slug) return state;

  const { attackers, defenders } = getWarParticipants(war);
  if (attackers.includes(allySlug) || defenders.includes(allySlug)) return state;
  if (ally.puppetOf !== player.slug && ally.relationsWithPlayer < 25) return state;

  const playerIsAtk = attackers.includes(player.slug);
  const nextWar: ActiveWar = {
    ...war,
    attackers: playerIsAtk ? [...attackers, allySlug] : attackers,
    defenders: playerIsAtk ? defenders : [...defenders, allySlug],
    contributions: {
      ...war.contributions,
      [allySlug]: war.contributions[allySlug] ?? {
        slug: allySlug,
        provincesConquered: 0,
        vpConquered: 0,
        casualtiesInflicted: 0,
        casualtiesSuffered: 0,
        warScorePoints: 10,
      },
    },
  };

  const nextWars = [...state.wars];
  nextWars[warIdx] = nextWar;

  return {
    ...state,
    wars: nextWars,
    events: prependEvent(state.events, {
      id: `evt_ally_${state.dayIndex}_${allySlug}`,
      day: state.dayIndex,
      dateLabel,
      tone: 'info',
      title: `${ally.name} entra in guerra al tuo fianco!`,
      detail: `${ally.name} mobilita le sue ${ally.divisions} divisioni e parteciperà alla ripartizione del Trattato di Pace in base al contributo bellico.`,
    }),
  };
}

function ensureContribution(
  war: ActiveWar,
  slug: string
): WarParticipantContribution {
  if (!war.contributions[slug]) {
    war.contributions[slug] = {
      slug,
      provincesConquered: 0,
      vpConquered: 0,
      casualtiesInflicted: 0,
      casualtiesSuffered: 0,
      warScorePoints: 5,
    };
  }
  return war.contributions[slug];
}

export function computeNationCapitulationStatus(
  slug: string,
  provinces: Record<string, ProvinceTile>
): { isCapitulated: boolean; occupiedVpRatio: number; occupiedCount: number; totalCount: number } {
  const owned = Object.values(provinces).filter((p) => p.ownerSlug === slug);
  if (owned.length === 0) {
    return { isCapitulated: true, occupiedVpRatio: 1, occupiedCount: 0, totalCount: 0 };
  }
  let totalWeight = 0;
  let occupiedWeight = 0;
  let occupiedCount = 0;
  let capitalOccupied = false;

  for (const p of owned) {
    const weight = p.territoryValuePct > 0 ? p.territoryValuePct : Math.max(1, p.victoryPoints);
    totalWeight += weight;
    if (p.controllerSlug !== slug) {
      occupiedWeight += weight;
      occupiedCount++;
      if (p.isCapital) capitalOccupied = true;
    }
  }

  const ratio = totalWeight > 0 ? occupiedWeight / totalWeight : occupiedCount / owned.length;

  // Fair proportional capitulation: small nations (<= 3 provinces) must be thoroughly occupied
  // and larger nations must lose >= 80% of their proportional territorial value (or capital + >= 72%).
  let isCapitulated = false;
  if (owned.length <= 2) {
    isCapitulated = occupiedCount === owned.length;
  } else if (owned.length === 3) {
    isCapitulated = occupiedCount === owned.length || ratio >= 0.88;
  } else {
    isCapitulated =
      ratio >= 0.8 || (capitalOccupied && ratio >= 0.72) || occupiedCount === owned.length;
  }

  return { isCapitulated, occupiedVpRatio: ratio, occupiedCount, totalCount: owned.length };
}

/**
 * Builds an interactive HoI4-style Peace Conference with War-Contribution % and Peace Tokens!
 */
export function createPeaceConference(
  state: CampaignState,
  war: ActiveWar,
  winnerSlugs: string[],
  loserSlugs: string[],
  currentYear: number
): PeaceConferenceState {
  const playerNation = state.nations[state.playerSlug];

  // 1. Calculate raw war contribution points for every victorious participant
  const rawPoints: Record<string, number> = {};
  let sumPoints = 0;
  for (const slug of winnerSlugs) {
    const c = war.contributions[slug];
    const pts = Math.max(
      15,
      Math.round(
        (c?.vpConquered ?? 0) * 28 +
          (c?.provincesConquered ?? 0) * 18 +
          (c?.casualtiesInflicted ?? 0) / 450 +
          (c?.casualtiesSuffered ?? 0) / 900 +
          (c?.warScorePoints ?? 10)
      )
    );
    rawPoints[slug] = pts;
    sumPoints += pts;
  }

  // 2. Price every defeated nation's provinces in Peace Tokens
  const provinceCosts: PeaceConferenceState['provinceCosts'] = {};
  let totalDefeatedProvinceCost = 0;

  for (const p of Object.values(state.provinces)) {
    if (!loserSlugs.includes(p.ownerSlug)) continue;
    const pctWeight = p.territoryValuePct > 0 ? p.territoryValuePct : 25;
    const baseCost = Math.max(
      16,
      Math.round(p.victoryPoints * 7 + pctWeight * 1.15 + (p.isCapital ? 18 : 0))
    );
    const occupiedBySlug = p.controllerSlug !== p.ownerSlug ? p.controllerSlug : null;
    provinceCosts[p.id] = {
      baseCost,
      occupiedBySlug,
      ownerSlug: p.ownerSlug,
    };
    totalDefeatedProvinceCost += baseCost;
  }

  // Total token pool lets victors partition roughly 105% of defeated territories based on contribution %
  const totalTokenPool = Math.max(120, Math.round(totalDefeatedProvinceCost * 1.08));

  const winners: PeaceConferenceParticipant[] = winnerSlugs
    .map((slug) => {
      const pct = Math.max(1, Math.round((rawPoints[slug] / Math.max(1, sumPoints)) * 100));
      const tokens = Math.max(35, Math.round((totalTokenPool * rawPoints[slug]) / Math.max(1, sumPoints)));
      return {
        slug,
        name: state.nations[slug]?.name ?? slug,
        contributionPct: pct,
        totalTokens: tokens,
        remainingTokens: tokens,
        isPlayer: slug === state.playerSlug,
      };
    })
    .sort((a, b) => b.contributionPct - a.contributionPct);

  // Normalize percentages to sum cleanly to 100
  const pctSum = winners.reduce((acc, w) => acc + w.contributionPct, 0);
  if (winners.length > 0 && pctSum !== 100) {
    winners[0].contributionPct += 100 - pctSum;
  }

  const hostCity = playerNation?.capital || 'Ginevra';
  return {
    id: `peace_${war.id}_${state.dayIndex}`,
    warId: war.id,
    treatyTitle: `Trattato di ${hostCity} (${currentYear})`,
    round: 1,
    winners,
    losers: loserSlugs,
    demands: [],
    provinceCosts,
  };
}

export function getProvinceTokenCostForClaimant(
  conf: PeaceConferenceState,
  provinceId: string,
  claimantSlug: string
): number {
  const meta = conf.provinceCosts[provinceId];
  if (!meta) return 30;
  // 25% discount if the claimant physically occupied the province during war!
  if (meta.occupiedBySlug === claimantSlug) {
    return Math.max(12, Math.round(meta.baseCost * 0.75));
  }
  return meta.baseCost;
}

export function togglePeaceProvinceDemand(
  state: CampaignState,
  provinceId: string
): CampaignState {
  const conf = state.peaceConference;
  if (!conf) return state;
  const playerPart = conf.winners.find((w) => w.isPlayer);
  if (!playerPart) return state;

  const existing = conf.demands.find(
    (d) => d.type === 'annex_province' && d.provinceId === provinceId
  );

  if (existing) {
    // Only player can unclaim their own demand
    if (existing.claimantSlug !== playerPart.slug) return state;
    return {
      ...state,
      peaceConference: {
        ...conf,
        demands: conf.demands.filter((d) => d.id !== existing.id),
        winners: conf.winners.map((w) =>
          w.slug === playerPart.slug
            ? { ...w, remainingTokens: w.remainingTokens + existing.tokenCost }
            : w
        ),
      },
    };
  }

  const prov = state.provinces[provinceId];
  if (!prov || !conf.losers.includes(prov.ownerSlug)) return state;
  const cost = getProvinceTokenCostForClaimant(conf, provinceId, playerPart.slug);
  if (playerPart.remainingTokens < cost) return state;

  const demand: PeaceConferenceDemand = {
    id: `dem_prov_${provinceId}`,
    claimantSlug: playerPart.slug,
    type: 'annex_province',
    targetNationSlug: prov.ownerSlug,
    provinceId,
    label: `Annessione di ${prov.name}`,
    tokenCost: cost,
  };

  return {
    ...state,
    peaceConference: {
      ...conf,
      demands: [...conf.demands, demand],
      winners: conf.winners.map((w) =>
        w.slug === playerPart.slug
          ? { ...w, remainingTokens: w.remainingTokens - cost }
          : w
      ),
    },
  };
}

export function claimAllAffordableProvinces(
  state: CampaignState,
  targetNationSlug: string
): CampaignState {
  let next = state;
  const conf = next.peaceConference;
  if (!conf) return state;

  const provs = Object.values(next.provinces)
    .filter((p) => p.ownerSlug === targetNationSlug)
    .sort((a, b) => b.victoryPoints - a.victoryPoints);

  for (const p of provs) {
    const curConf = next.peaceConference;
    if (!curConf) break;
    const alreadyClaimed = curConf.demands.some(
      (d) => d.type === 'annex_province' && d.provinceId === p.id
    );
    if (!alreadyClaimed) {
      next = togglePeaceProvinceDemand(next, p.id);
    }
  }
  return next;
}

export function togglePeacePuppetDemand(
  state: CampaignState,
  targetNationSlug: string
): CampaignState {
  const conf = state.peaceConference;
  if (!conf) return state;
  const playerPart = conf.winners.find((w) => w.isPlayer);
  if (!playerPart || !conf.losers.includes(targetNationSlug)) return state;

  const existing = conf.demands.find(
    (d) => d.type === 'puppet_nation' && d.targetNationSlug === targetNationSlug
  );
  if (existing) {
    if (existing.claimantSlug !== playerPart.slug) return state;
    return {
      ...state,
      peaceConference: {
        ...conf,
        demands: conf.demands.filter((d) => d.id !== existing.id),
        winners: conf.winners.map((w) =>
          w.slug === playerPart.slug
            ? { ...w, remainingTokens: w.remainingTokens + existing.tokenCost }
            : w
        ),
      },
    };
  }

  const puppetCost = 45;
  if (playerPart.remainingTokens < puppetCost) return state;
  const targetName = state.nations[targetNationSlug]?.name ?? targetNationSlug;

  return {
    ...state,
    peaceConference: {
      ...conf,
      demands: [
        ...conf.demands,
        {
          id: `dem_puppet_${targetNationSlug}`,
          claimantSlug: playerPart.slug,
          type: 'puppet_nation',
          targetNationSlug,
          label: `Stato Fantoccio: ${targetName}`,
          tokenCost: puppetCost,
        },
      ],
      winners: conf.winners.map((w) =>
        w.slug === playerPart.slug
          ? { ...w, remainingTokens: w.remainingTokens - puppetCost }
          : w
      ),
    },
  };
}

export function togglePeaceReparationsDemand(
  state: CampaignState,
  targetNationSlug: string
): CampaignState {
  const conf = state.peaceConference;
  if (!conf) return state;
  const playerPart = conf.winners.find((w) => w.isPlayer);
  if (!playerPart || !conf.losers.includes(targetNationSlug)) return state;

  const existing = conf.demands.find(
    (d) =>
      d.type === 'war_reparations' &&
      d.targetNationSlug === targetNationSlug &&
      d.claimantSlug === playerPart.slug
  );
  if (existing) {
    return {
      ...state,
      peaceConference: {
        ...conf,
        demands: conf.demands.filter((d) => d.id !== existing.id),
        winners: conf.winners.map((w) =>
          w.slug === playerPart.slug
            ? { ...w, remainingTokens: w.remainingTokens + existing.tokenCost }
            : w
        ),
      },
    };
  }

  const repCost = 30;
  if (playerPart.remainingTokens < repCost) return state;
  const targetName = state.nations[targetNationSlug]?.name ?? targetNationSlug;

  return {
    ...state,
    peaceConference: {
      ...conf,
      demands: [
        ...conf.demands,
        {
          id: `dem_rep_${playerPart.slug}_${targetNationSlug}`,
          claimantSlug: playerPart.slug,
          type: 'war_reparations',
          targetNationSlug,
          label: `Riparazioni Industriali da ${targetName}`,
          tokenCost: repCost,
        },
      ],
      winners: conf.winners.map((w) =>
        w.slug === playerPart.slug
          ? { ...w, remainingTokens: w.remainingTokens - repCost }
          : w
      ),
    },
  };
}

/**
 * Executes CPU co-belligerent victors' Peace Conference round so AI allies spend
 * their own War Contribution Tokens to claim provinces they occupied or border!
 */
export function runCpuPeaceConferenceTurn(state: CampaignState): CampaignState {
  const conf = state.peaceConference;
  if (!conf) return state;

  let demands = [...conf.demands];
  const winners = conf.winners.map((w) => ({ ...w }));
  const claimedProvIds = new Set(
    demands.filter((d) => d.type === 'annex_province' && d.provinceId).map((d) => d.provinceId!)
  );

  for (const cpu of winners) {
    if (cpu.isPlayer || cpu.remainingTokens < 12) continue;

    // Rank unclaimed defeated provinces by occupation by this CPU, adjacency, and VP
    const candidates = Object.values(state.provinces)
      .filter((p) => conf.losers.includes(p.ownerSlug) && !claimedProvIds.has(p.id))
      .map((p) => {
        const cost = getProvinceTokenCostForClaimant(conf, p.id, cpu.slug);
        const occupiedByMe = conf.provinceCosts[p.id]?.occupiedBySlug === cpu.slug;
        const bordersMe = p.neighbors.some(
          (nid) => state.provinces[nid]?.ownerSlug === cpu.slug
        );
        const priority = (occupiedByMe ? 100 : 0) + (bordersMe ? 40 : 0) + p.victoryPoints * 3;
        return { prov: p, cost, priority };
      })
      .sort((a, b) => b.priority - a.priority);

    let picksThisRound = 0;
    for (const c of candidates) {
      if (picksThisRound >= 3) break;
      if (cpu.remainingTokens >= c.cost) {
        cpu.remainingTokens -= c.cost;
        claimedProvIds.add(c.prov.id);
        demands.push({
          id: `dem_prov_${c.prov.id}`,
          claimantSlug: cpu.slug,
          type: 'annex_province',
          targetNationSlug: c.prov.ownerSlug,
          provinceId: c.prov.id,
          label: `Annessione di ${c.prov.name}`,
          tokenCost: c.cost,
        });
        picksThisRound++;
      }
    }
  }

  return {
    ...state,
    peaceConference: {
      ...conf,
      round: conf.round + 1,
      winners,
      demands,
    },
  };
}

/**
 * Signs and applies the Peace Treaty, permanently redrawing borders, transferring
 * factories/population proportionally, creating puppets, and concluding the war!
 */
export function finalizePeaceConference(
  state: CampaignState,
  dateLabel: string,
  recalcPower: (n: NationRuntimeState) => NationRuntimeState
): CampaignState {
  // Let CPU allies finish spending any leftover tokens before signing
  const preFinal = runCpuPeaceConferenceTurn(state);
  const conf = preFinal.peaceConference;
  if (!conf) return state;

  const provinces: Record<string, ProvinceTile> = {};
  for (const [id, p] of Object.entries(preFinal.provinces)) {
    provinces[id] = { ...p };
  }
  const nations: Record<string, NationRuntimeState> = {};
  for (const [slug, n] of Object.entries(preFinal.nations)) {
    nations[slug] = { ...n };
  }

  // Track original total VP per defeated nation for proportional economic transfer
  const loserTotalVp: Record<string, number> = {};
  for (const loserSlug of conf.losers) {
    loserTotalVp[loserSlug] = Object.values(provinces)
      .filter((p) => p.ownerSlug === loserSlug)
      .reduce((acc, p) => acc + p.victoryPoints, 0);
  }

  const transferredVpByClaimant: Record<string, Record<string, number>> = {};
  const annexedProvsCountByPlayer = { count: 0 };

  // 1. Apply all Province Annexation Demands
  for (const demand of conf.demands) {
    if (demand.type === 'annex_province' && demand.provinceId) {
      const prov = provinces[demand.provinceId];
      if (!prov) continue;
      const oldOwner = prov.ownerSlug;
      prov.ownerSlug = demand.claimantSlug;
      prov.controllerSlug = demand.claimantSlug;
      prov.isCapital = false;

      if (!transferredVpByClaimant[demand.claimantSlug]) {
        transferredVpByClaimant[demand.claimantSlug] = {};
      }
      transferredVpByClaimant[demand.claimantSlug][oldOwner] =
        (transferredVpByClaimant[demand.claimantSlug][oldOwner] ?? 0) + prov.victoryPoints;

      if (demand.claimantSlug === preFinal.playerSlug) {
        annexedProvsCountByPlayer.count += 1;
      }
    }
  }

  // 2. Transfer factories & population proportionally to VP conquered
  for (const [claimantSlug, byLoser] of Object.entries(transferredVpByClaimant)) {
    const claimant = nations[claimantSlug];
    if (!claimant) continue;
    let addedCiv = 0;
    let addedMil = 0;
    let addedPop = 0;

    for (const [loserSlug, vpTaken] of Object.entries(byLoser)) {
      const loser = preFinal.nations[loserSlug];
      if (!loser) continue;
      const share = Math.min(1, vpTaken / Math.max(1, loserTotalVp[loserSlug] ?? 1));
      addedCiv += Math.round(loser.civilianFactories * share * 0.72);
      addedMil += Math.round(loser.militaryFactories * share * 0.72);
      addedPop += Math.round(loser.population * share * 0.65);
    }

    nations[claimantSlug] = recalcPower({
      ...claimant,
      civilianFactories: claimant.civilianFactories + Math.max(1, addedCiv),
      militaryFactories: claimant.militaryFactories + addedMil,
      population: claimant.population + addedPop,
      politicalPower: Math.min(2000, claimant.politicalPower + 65),
    });
  }

  // 3. Apply War Reparations & Puppet Demands
  for (const demand of conf.demands) {
    if (demand.type === 'war_reparations') {
      const claimant = nations[demand.claimantSlug];
      if (claimant) {
        nations[demand.claimantSlug] = recalcPower({
          ...claimant,
          civilianFactories: claimant.civilianFactories + 2,
          politicalPower: Math.min(2000, claimant.politicalPower + 80),
        });
      }
    } else if (demand.type === 'puppet_nation') {
      const target = nations[demand.targetNationSlug];
      const claimant = nations[demand.claimantSlug];
      if (target && claimant) {
        nations[demand.targetNationSlug] = {
          ...target,
          puppetOf: claimant.slug,
          rulingIdeology: claimant.rulingIdeology,
          relationsWithPlayer: claimant.slug === preFinal.playerSlug ? 75 : target.relationsWithPlayer,
        };
      }
    }
  }

  // 4. Restore occupation of unclaimed provinces back to their surviving owners & detect full annexations
  let fullAnnexationsByPlayer = 0;
  for (const p of Object.values(provinces)) {
    if (conf.losers.includes(p.ownerSlug) || conf.winners.some((w) => w.slug === p.ownerSlug)) {
      p.controllerSlug = p.ownerSlug;
    }
  }

  for (const loserSlug of conf.losers) {
    const remainingProvs = Object.values(provinces).filter((p) => p.ownerSlug === loserSlug);
    const loser = nations[loserSlug];
    if (!loser) continue;

    if (remainingProvs.length === 0) {
      // Find primary claimant for this loser
      const claimantTotals = Object.entries(transferredVpByClaimant)
        .map(([slug, map]) => ({ slug, vp: map[loserSlug] ?? 0 }))
        .sort((a, b) => b.vp - a.vp);
      const topClaimant = claimantTotals[0]?.slug ?? preFinal.playerSlug;
      nations[loserSlug] = {
        ...loser,
        annexedBy: topClaimant,
        divisions: 0,
      };
      if (topClaimant === preFinal.playerSlug) fullAnnexationsByPlayer += 1;
    } else {
      // Ensure rump state still has a capital
      if (!remainingProvs.some((p) => p.isCapital)) {
        remainingProvs[0].isCapital = true;
      }
      const remainingShare =
        remainingProvs.reduce((s, p) => s + p.victoryPoints, 0) /
        Math.max(1, loserTotalVp[loserSlug] ?? 1);
      nations[loserSlug] = recalcPower({
        ...loser,
        civilianFactories: Math.max(1, Math.round(loser.civilianFactories * remainingShare)),
        militaryFactories: Math.max(1, Math.round(loser.militaryFactories * remainingShare)),
        population: Math.max(150_000, Math.round(loser.population * remainingShare)),
      });
    }
  }

  // Rebalance proportional territorial value % for every nation whose borders changed
  rebalanceNationProvinceValues(provinces);

  // 5. Clean up armies on annexed nations or displaced armies
  const nextArmies: ArmyUnit[] = [];
  for (const army of preFinal.armies) {
    const owner = nations[army.ownerSlug];
    if (!owner || owner.annexedBy) continue;
    const prov = provinces[army.provinceId];
    if (!prov || (prov.ownerSlug !== army.ownerSlug && !areNationsAtWar({ ...preFinal, wars: preFinal.wars.filter((w) => w.id !== conf.warId) }, army.ownerSlug, prov.ownerSlug))) {
      // Relocate safely back to an owned province
      const home = Object.values(provinces).find((p) => p.ownerSlug === army.ownerSlug);
      if (home) {
        nextArmies.push({
          ...army,
          provinceId: home.id,
          path: [],
          moveProgress: 0,
          inCombatWithProvinceId: null,
          organization: 100,
        });
      }
    } else {
      nextArmies.push({
        ...army,
        path: [],
        moveProgress: 0,
        inCombatWithProvinceId: null,
        organization: Math.min(100, army.organization + 35),
      });
    }
  }

  const remainingWars = preFinal.wars.filter((w) => w.id !== conf.warId);
  const nextWarsWon = preFinal.warsWon + 1;
  const nextTerritoriesAnnexed =
    preFinal.territoriesAnnexed + Math.max(fullAnnexationsByPlayer, annexedProvsCountByPlayer.count > 0 ? 1 : 0);

  const loserNames = conf.losers.map((s) => preFinal.nations[s]?.name ?? s).join(', ');
  const summaryParts = conf.winners
    .map((w) => {
      const provCount = conf.demands.filter(
        (d) => d.claimantSlug === w.slug && d.type === 'annex_province'
      ).length;
      return `${w.name} (${w.contributionPct}% contrib. · ${provCount} prov.)`;
    })
    .join(' · ');

  let nextPhase = preFinal.phase;
  let endSnapshot = preFinal.endSnapshot;
  const updatedPlayer = nations[preFinal.playerSlug];

  if (nextTerritoriesAnnexed >= 6 || updatedPlayer.powerScore >= 98) {
    nextPhase = 'victory';
    endSnapshot = {
      era: preFinal.era,
      nationName: updatedPlayer.name,
      daysElapsed: preFinal.dayIndex,
      finalDate: dateLabel,
      finalPowerScore: updatedPlayer.powerScore,
      territoriesAnnexed: nextTerritoriesAnnexed,
      techsCompleted: updatedPlayer.completedTechIds.length,
      focusesCompleted: updatedPlayer.completedFocusIds.length,
      warsWon: nextWarsWon,
      outcomeReason: `Egemonia strategica raggiunta dopo il ${conf.treatyTitle} (${nextWarsWon} guerre vinte · Potenza ${updatedPlayer.powerScore}/100).`,
    };
  }

  return {
    ...preFinal,
    phase: nextPhase,
    endSnapshot,
    nations,
    provinces,
    armies: nextArmies,
    navalInvasions: (preFinal.navalInvasions ?? []).filter(
      (inv) => !conf.losers.includes(inv.targetSlug) && !conf.losers.includes(inv.ownerSlug)
    ),
    activeBattles: [],
    wars: remainingWars,
    peaceConference: null,
    isSimPaused: false,
    warsWon: nextWarsWon,
    territoriesAnnexed: nextTerritoriesAnnexed,
    events: prependEvent(preFinal.events, {
      id: `evt_treaty_${preFinal.dayIndex}_${conf.id}`,
      day: preFinal.dayIndex,
      dateLabel,
      tone: 'success',
      title: `Firmato il ${conf.treatyTitle}`,
      detail: `Pace conclusa con ${loserNames}. Ripartizione territoriale: ${summaryParts}.`,
    }),
  };
}

/**
 * Daily simulation of physical Army Movement, Tactical Province Battles,
 * Instant Tile Conquest on Entry, CPU AI Frontline Orders, and Capitulation -> Peace Conference!
 */
export function simulateDailyWarfareAndTroops(
  state: CampaignState,
  dateLabel: string,
  currentYear: number,
  rng: () => number,
  recalcPower: (n: NationRuntimeState) => NationRuntimeState
): CampaignState {
  if (state.peaceConference) return state;

  // Ultra-fast peacetime short-circuit: zero allocations & preserves exact `state.provinces` identity!
  if (
    state.wars.length === 0 &&
    (state.navalInvasions ?? []).length === 0 &&
    (state.activeBattles ?? []).length === 0 &&
    !state.armies.some((a) => a.path.length > 0 || a.inCombatWithProvinceId !== null || a.organization < 100)
  ) {
    return state;
  }

  // Copy-on-Write provinces: only clones the dictionary and specific tile(s) when a province actually changes hands!
  let provinces: Record<string, ProvinceTile> = state.provinces;
  let provincesCloned = false;
  const clonedProvIds = new Set<string>();
  const getMutableProvince = (id: string): ProvinceTile => {
    if (!provincesCloned) {
      provinces = { ...state.provinces };
      provincesCloned = true;
      simView.provinces = provinces;
    }
    if (!clonedProvIds.has(id)) {
      provinces[id] = { ...provinces[id] };
      clonedProvIds.add(id);
    }
    return provinces[id];
  };

  const nations: Record<string, NationRuntimeState> = {};
  for (const [slug, n] of Object.entries(state.nations)) {
    nations[slug] = { ...n };
  }
  const wars: ActiveWar[] = state.wars.map((w) => ({
    ...w,
    attackers: [...getWarParticipants(w).attackers],
    defenders: [...getWarParticipants(w).defenders],
    contributions: Object.fromEntries(
      Object.entries(w.contributions ?? {}).map(([k, v]) => [k, { ...v }])
    ),
    capitulatedSlugs: [...(w.capitulatedSlugs ?? [])],
  }));

  let armies: ArmyUnit[] = state.armies.map((a) => ({ ...a, path: [...a.path] }));
  let navalInvasions: NavalInvasionOrder[] = (state.navalInvasions ?? []).map((n) => ({ ...n }));
  let events = state.events;
  const activeBattles: ProvinceBattle[] = [];
  const diffCfg = DIFFICULTY_CONFIGS[state.difficulty ?? 'normale'];
  const simView: CampaignState = { ...state, nations, provinces, wars, armies, navalInvasions };

  // 1. Smarter Tactical CPU AI Orders for all non-player armies at war
  if (wars.length > 0) {
    const warringSlugs = new Set<string>();
    for (const w of wars) {
      w.attackers.forEach((s) => warringSlugs.add(s));
      w.defenders.forEach((s) => warringSlugs.add(s));
    }

    // Track chosen target provinces per CPU nation to spread forces across fronts instead of clumping
    const cpuAssignedTargets = new Map<string, Set<string>>();
    const getAssigned = (slug: string) => {
      let set = cpuAssignedTargets.get(slug);
      if (!set) {
        set = new Set<string>();
        cpuAssignedTargets.set(slug, set);
      }
      return set;
    };

    // Pre-register already moving CPU targets
    for (const u of armies) {
      if (u.ownerSlug !== state.playerSlug && u.path.length > 0) {
        getAssigned(u.ownerSlug).add(u.path[u.path.length - 1]);
      }
    }

    // Single pass over provinces for wartime capitals & controller-indexed buckets (avoids 50x full scans!)
    const allProvsForAi = Object.values(provinces);
    const capitalBySlug = new Map<string, ProvinceTile>();
    const provsByController = new Map<string, ProvinceTile[]>();
    for (const p of allProvsForAi) {
      if (p.isCapital && p.ownerSlug === p.controllerSlug) {
        capitalBySlug.set(p.ownerSlug, p);
      }
      if (warringSlugs.has(p.controllerSlug)) {
        const list = provsByController.get(p.controllerSlug);
        if (list) list.push(p);
        else provsByController.set(p.controllerSlug, [p]);
      }
    }

    // Identify threatened capitals / core VPs for each warring CPU nation
    const threatenedCapitals = new Map<string, ProvinceTile>();
    for (const slug of warringSlugs) {
      if (slug === state.playerSlug) continue;
      const cap = capitalBySlug.get(slug);
      if (!cap) continue;
      const enemyNearCap = cap.neighbors.some((nid) => {
        const np = provinces[nid];
        return np && areNationsAtWar(simView, slug, np.controllerSlug);
      });
      const garrisonOnCap = armies
        .filter((u) => u.provinceId === cap.id && (u.ownerSlug === slug || areNationsWarAllies(simView, slug, u.ownerSlug)))
        .reduce((s, u) => s + u.divisions, 0);
      if (enemyNearCap && garrisonOnCap < 4) {
        threatenedCapitals.set(slug, cap);
      }
    }

    for (const army of armies) {
      if (army.ownerSlug === state.playerSlug) continue;
      if (!warringSlugs.has(army.ownerSlug)) continue;
      if (army.path.length > 0) continue;

      const currProv = provinces[army.provinceId];
      if (!currProv) continue;
      const assigned = getAssigned(army.ownerSlug);

      // Reorganize low-org units instead of launching suicidal attacks
      if (army.organization < 42) {
        continue;
      }

      // Priority A: Defend threatened undefended capital!
      const threatenedCap = threatenedCapitals.get(army.ownerSlug);
      if (
        threatenedCap &&
        army.provinceId !== threatenedCap.id &&
        !assigned.has(threatenedCap.id)
      ) {
        const defPath = findProvincePath(simView, army.ownerSlug, army.provinceId, threatenedCap.id);
        if (defPath.length > 0 && defPath.length <= 4) {
          army.path = defPath;
          army.moveProgress = 0;
          assigned.add(threatenedCap.id);
          continue;
        }
      }

      // Priority B: Evaluate adjacent enemy provinces with smart tactical scoring
      const adjEnemy = currProv.neighbors
        .map((nid) => provinces[nid])
        .filter((p) => p && areNationsAtWar(simView, army.ownerSlug, p.controllerSlug));

      if (adjEnemy.length > 0) {
        const scoredAdj = adjEnemy
          .map((tile) => {
            const defDivs = armies
              .filter(
                (u) =>
                  u.provinceId === tile.id &&
                  areNationsAtWar(simView, army.ownerSlug, u.ownerSlug)
              )
              .reduce((sum, u) => sum + u.divisions, 0);

            const terrainMod = TERRAIN_DEFENSE_MOD[tile.terrain] ?? 1.0;
            const effectiveDef = defDivs * terrainMod;

            let score = tile.victoryPoints * 2 + (tile.isCapital ? 34 : 0);
            if (tile.ownerSlug === army.ownerSlug) score += 40; // liberate core first
            if (defDivs === 0) {
              score += 48; // grab undefended flank
            } else if (army.divisions >= effectiveDef * 1.15) {
              score += 18; // favorable breakthrough
            } else if (army.divisions < effectiveDef * 0.78) {
              score -= 65; // avoid suicidal assault into entrenched mountain/city
            } else {
              score -= 12;
            }
            if (assigned.has(tile.id)) score -= 24; // avoid clumping all armies on 1 tile
            return { tile, score, defDivs, effectiveDef };
          })
          .sort((a, b) => b.score - a.score);

        const bestAdj = scoredAdj[0];
        if (bestAdj && (bestAdj.defDivs === 0 || bestAdj.score > -20 || army.divisions >= bestAdj.effectiveDef * 0.85)) {
          army.path = [bestAdj.tile.id];
          army.moveProgress = 0;
          assigned.add(bestAdj.tile.id);
          continue;
        }
        // If all adjacent enemies are heavily fortified and we are outnumbered, hold line & entrench!
        continue;
      }

      // Priority C: Advance toward closest reachable enemy province (preferring unassigned flanks)
      const enemyProvs: ProvinceTile[] = [];
      for (const [ctrlSlug, ctrlList] of provsByController.entries()) {
        if (areNationsAtWar(simView, army.ownerSlug, ctrlSlug)) {
          for (const p of ctrlList) enemyProvs.push(p);
        }
      }
      if (enemyProvs.length > 0) {
        enemyProvs.sort((a, b) => {
          const da =
            Math.hypot(a.center[0] - currProv.center[0], a.center[1] - currProv.center[1]) -
            (a.isCapital ? 18 : 0) +
            (assigned.has(a.id) ? 35 : 0);
          const db =
            Math.hypot(b.center[0] - currProv.center[0], b.center[1] - currProv.center[1]) -
            (b.isCapital ? 18 : 0) +
            (assigned.has(b.id) ? 35 : 0);
          return da - db;
        });

        let dispatched = false;
        for (const candidate of enemyProvs.slice(0, 4)) {
          const path = findProvincePath(simView, army.ownerSlug, army.provinceId, candidate.id);
          if (path.length > 0) {
            army.path = path;
            army.moveProgress = 0;
            assigned.add(candidate.id);
            dispatched = true;
            break;
          }
        }

        // Priority D: Overseas CPU Naval Invasion when no land path exists & CPU has fleet + coastal port!
        const cpuNation = nations[army.ownerSlug];
        const cpuAlreadyInvading = navalInvasions.some((inv) => inv.ownerSlug === army.ownerSlug);
        const navInterval = Math.max(10, Math.round(22 / diffCfg.cpuAggressionMult));
        if (
          !dispatched &&
          !cpuAlreadyInvading &&
          state.dayIndex % navInterval === 0 &&
          cpuNation &&
          (cpuNation.navalPower ?? 0) >= 4 &&
          army.divisions >= 3
        ) {
          const cpuPorts = getNationCoastalProvinces(provinces, army.ownerSlug);
          const enemyPorts = enemyProvs.filter((p) => p.isCoastal);
          if (cpuPorts.length > 0 && enemyPorts.length > 0) {
            const originPort = cpuPorts[0];
            enemyPorts.sort(
              (a, b) =>
                Math.hypot(a.center[0] - originPort.center[0], a.center[1] - originPort.center[1]) -
                Math.hypot(b.center[0] - originPort.center[0], b.center[1] - originPort.center[1])
            );
            const targetPort = enemyPorts[0];
            const embarkDivs = Math.min(4, Math.max(2, Math.floor(army.divisions * 0.55)));
            if (army.divisions > embarkDivs) {
              army.divisions -= embarkDivs;
              const dist = Math.hypot(
                targetPort.center[0] - originPort.center[0],
                targetPort.center[1] - originPort.center[1]
              );
              const daysTotal = Math.max(4, Math.min(11, Math.round(3 + dist / 45)));
              const shipsAssigned = Math.max(3, Math.min(cpuNation.navalPower, embarkDivs * 2 + 2));
              navalInvasions.push({
                id: `nav_cpu_${army.ownerSlug}_${state.dayIndex}_${targetPort.id}`,
                ownerSlug: army.ownerSlug,
                targetSlug: targetPort.controllerSlug,
                originProvinceId: originPort.id,
                targetProvinceId: targetPort.id,
                divisions: embarkDivs,
                shipsAssigned,
                daysTotal,
                daysRemaining: daysTotal,
                status: 'preparing',
              });
              if (targetPort.ownerSlug === state.playerSlug || targetPort.controllerSlug === state.playerSlug) {
                events = prependEvent(events, {
                  id: `evt_cpu_nav_warn_${state.dayIndex}_${army.ownerSlug}`,
                  day: state.dayIndex,
                  dateLabel,
                  tone: 'war',
                  title: `Allerta Navale: ${cpuNation.name} prepara uno sbarco!`,
                  detail: `I ricognitori segnalano un convoglio anfibio nemico (${embarkDivs} div., ${shipsAssigned} navi) diretto verso ${targetPort.name}.`,
                });
              }
            }
          }
        }
      }
    }
  }

  // 1b. Process active Naval Amphibious Invasions (sea transit, fleet interception & beachhead assault!)
  const remainingInvasions: NavalInvasionOrder[] = [];
  for (const inv of navalInvasions) {
    const owner = nations[inv.ownerSlug];
    const targetProv = provinces[inv.targetProvinceId];
    if (
      !owner ||
      owner.annexedBy ||
      !targetProv ||
      !areNationsAtWar(simView, inv.ownerSlug, targetProv.controllerSlug)
    ) {
      // War ended or target already friendly: return embarked divisions safely home
      if (owner && !owner.annexedBy) {
        const home =
          provinces[inv.originProvinceId] ??
          Object.values(provinces).find((p) => p.controllerSlug === inv.ownerSlug);
        if (home) {
          armies.push({
            id: `army_ret_${inv.id}`,
            ownerSlug: inv.ownerSlug,
            name: `Corpo Anfibio (${home.name.split(' ')[0]})`,
            divisions: inv.divisions,
            organization: 85,
            provinceId: home.id,
            path: [],
            moveProgress: 0,
            inCombatWithProvinceId: null,
          });
        }
      }
      continue;
    }

    const nextRem = inv.daysRemaining - 1;
    if (nextRem > 0) {
      const progress = 1 - nextRem / Math.max(1, inv.daysTotal);
      remainingInvasions.push({
        ...inv,
        daysRemaining: nextRem,
        status: progress < 0.3 ? 'preparing' : nextRem === 1 ? 'landing' : 'at_sea',
      });
      continue;
    }

    // AMPHIBIOUS LANDING RESOLUTION!
    const defSlug = targetProv.controllerSlug;
    const defNation = nations[defSlug];
    const war = wars.find((w) => {
      const p = getWarParticipants(w);
      return (
        (p.attackers.includes(inv.ownerSlug) && p.defenders.includes(defSlug)) ||
        (p.defenders.includes(inv.ownerSlug) && p.attackers.includes(defSlug))
      );
    });

    // Step 1: Naval interception check against defender's coastal fleet
    const atkNavalEff =
      inv.shipsAssigned * (1 + (owner.navalAttackBonus ?? 0)) * (inv.ownerSlug === state.playerSlug ? 1 : diffCfg.cpuCombatMult);
    const defNavalEff =
      (defNation?.navalPower ?? 0) * (defSlug === state.playerSlug ? 1 : diffCfg.cpuCombatMult);

    let landedDivisions = inv.divisions;
    let navalSupremacyBonus = 1.0;
    if (defNavalEff > atkNavalEff * 1.55) {
      // Defender intercepts convoy heavily
      const shipLoss = Math.max(1, Math.min(owner.navalPower, Math.round(inv.shipsAssigned * 0.35)));
      owner.navalPower = Math.max(0, owner.navalPower - shipLoss);
      if (landedDivisions > 1) landedDivisions -= 1;
      navalSupremacyBonus = 0.78;
    } else if (atkNavalEff > defNavalEff * 1.15) {
      navalSupremacyBonus = 1.18;
      if (defNation && defNation.navalPower > 0) {
        defNation.navalPower = Math.max(0, defNation.navalPower - 1);
      }
    }

    // Step 2: Beachhead battle against enemy garrison on targetProv
    const defendersInTile = armies.filter(
      (u) =>
        u.provinceId === targetProv.id &&
        areNationsAtWar(simView, inv.ownerSlug, u.ownerSlug)
    );
    const totalDefDivs = defendersInTile.reduce((s, u) => s + u.divisions, 0);
    const atkMult = inv.ownerSlug === state.playerSlug ? 1 : diffCfg.cpuCombatMult;
    const defMult = defSlug === state.playerSlug ? 1 : diffCfg.cpuCombatMult;

    const targetTerrainSpec = TERRAIN_MODIFIERS[targetProv.terrain];
    const amphibiousStrength =
      landedDivisions *
      (1 + owner.militaryAttackBonus + (owner.navalAttackBonus ?? 0)) *
      Math.max(0.55, 1 + targetTerrainSpec.attackMod) *
      navalSupremacyBonus *
      0.92 *
      atkMult;
    const beachDefense =
      totalDefDivs *
      (1 + (defNation?.militaryDefenseBonus ?? 0)) *
      (1 + targetTerrainSpec.defenseMod) *
      1.12 *
      defMult;

    const landingSuccess = totalDefDivs === 0 || amphibiousStrength >= beachDefense * (0.88 + rng() * 0.24);

    if (landingSuccess) {
      // Retreat or destroy coastal defenders
      for (const d of defendersInTile) {
        const retreatProv = targetProv.neighbors
          .map((nid) => provinces[nid])
          .find(
            (p) =>
              p &&
              (p.controllerSlug === d.ownerSlug ||
                areNationsWarAllies(simView, d.ownerSlug, p.controllerSlug))
          );
        if (retreatProv) {
          d.provinceId = retreatProv.id;
          d.path = [];
          d.organization = Math.max(20, d.organization - 45);
        } else {
          d.divisions = 0;
        }
      }
      armies = armies.filter((a) => a.divisions > 0);

      getMutableProvince(targetProv.id).controllerSlug = inv.ownerSlug;
      armies.push({
        id: `army_amph_${inv.id}`,
        ownerSlug: inv.ownerSlug,
        name: `Corpo da Sbarco (${targetProv.name.split(' ')[0]})`,
        divisions: landedDivisions,
        organization: totalDefDivs > 0 ? 68 : 92,
        provinceId: targetProv.id,
        path: [],
        moveProgress: 0,
        inCombatWithProvinceId: null,
      });

      if (war) {
        const c = ensureContribution(war, inv.ownerSlug);
        c.provincesConquered += 1;
        c.vpConquered += targetProv.victoryPoints;
        c.warScorePoints += targetProv.victoryPoints * 28;
      }

      if (
        inv.ownerSlug === state.playerSlug ||
        targetProv.ownerSlug === state.playerSlug ||
        defSlug === state.playerSlug
      ) {
        events = prependEvent(events, {
          id: `evt_amph_win_${state.dayIndex}_${targetProv.id}`,
          day: state.dayIndex,
          dateLabel,
          tone: inv.ownerSlug === state.playerSlug ? 'success' : 'war',
          title: `Sbarco Anfibio riuscito a ${targetProv.name}!`,
          detail: `${owner.name} ha stabilito una testa di ponte a ${targetProv.name} con ${landedDivisions} divisioni sotto copertura della flotta (${inv.shipsAssigned} navi).`,
        });
      }
    } else {
      // Landing repulsed! Inflict org damage on defenders, return surviving divisions to origin
      for (const d of defendersInTile) {
        d.organization = Math.max(25, d.organization - 28);
      }
      const surviving = Math.max(1, landedDivisions - 1);
      owner.divisions = Math.max(1, owner.divisions - (inv.divisions - surviving));
      owner.navalPower = Math.max(0, owner.navalPower - 1);
      const originProv =
        provinces[inv.originProvinceId] ??
        Object.values(provinces).find((p) => p.controllerSlug === inv.ownerSlug);
      if (originProv) {
        armies.push({
          id: `army_rep_${inv.id}`,
          ownerSlug: inv.ownerSlug,
          name: `Superstiti Sbarco (${originProv.name.split(' ')[0]})`,
          divisions: surviving,
          organization: 40,
          provinceId: originProv.id,
          path: [],
          moveProgress: 0,
          inCombatWithProvinceId: null,
        });
      }
      if (
        inv.ownerSlug === state.playerSlug ||
        targetProv.ownerSlug === state.playerSlug ||
        defSlug === state.playerSlug
      ) {
        events = prependEvent(events, {
          id: `evt_amph_fail_${state.dayIndex}_${targetProv.id}`,
          day: state.dayIndex,
          dateLabel,
          tone: inv.ownerSlug === state.playerSlug ? 'warning' : 'success',
          title: `Sbarco Anfibio respinto a ${targetProv.name}`,
          detail: `Le difese costiere di ${defNation?.name ?? defSlug} hanno contenuto l'assalto navale di ${owner.name}. ${surviving} divisioni rientrano al porto.`,
        });
      }
    }
  }
  navalInvasions = remainingInvasions;

  // 2. Advance every marching ArmyUnit & resolve Province Battles / Tile Conquest!
  const destroyedArmyIds = new Set<string>();

  for (const army of armies) {
    if (destroyedArmyIds.has(army.id)) continue;
    const owner = nations[army.ownerSlug];
    if (!owner || owner.annexedBy) {
      destroyedArmyIds.add(army.id);
      continue;
    }

    // Passive organization recovery & harsh-terrain logistics when stationary
    const currentProv = provinces[army.provinceId];
    const currentTerrainSpec = currentProv ? TERRAIN_MODIFIERS[currentProv.terrain] : TERRAIN_MODIFIERS.pianura;

    if (army.path.length === 0) {
      const orgGain = Math.max(
        2,
        5 +
          currentTerrainSpec.orgRecoveryDelta +
          (army.ownerSlug !== state.playerSlug ? diffCfg.cpuOrgRecoveryBonus : 0)
      );
      army.organization = Math.min(100, army.organization + orgGain);
      army.inCombatWithProvinceId = null;
      // Mild supply attrition when stationed in harsh terrain during active war
      const isAtWar = wars.some((w) => {
        const p = getWarParticipants(w);
        return p.attackers.includes(army.ownerSlug) || p.defenders.includes(army.ownerSlug);
      });
      if (isAtWar && currentTerrainSpec.attritionPerDay > 0) {
        owner.casualties += Math.round(currentTerrainSpec.attritionPerDay * Math.max(1, army.divisions * 0.25));
      }
      continue;
    }

    const nextProvId = army.path[0];
    const nextProv = provinces[nextProvId];
    if (!nextProv) {
      army.path = [];
      army.moveProgress = 0;
      continue;
    }

    const isEnemyProvince =
      areNationsAtWar({ ...state, wars }, army.ownerSlug, nextProv.controllerSlug) ||
      areNationsAtWar({ ...state, wars }, army.ownerSlug, nextProv.ownerSlug);

    // Check if enemy armies are defending nextProv
    const defendersInTile = isEnemyProvince
      ? armies.filter(
          (u) =>
            !destroyedArmyIds.has(u.id) &&
            u.provinceId === nextProv.id &&
            areNationsAtWar({ ...state, wars }, army.ownerSlug, u.ownerSlug)
        )
      : [];

    if (defendersInTile.length > 0) {
      // TACTICAL PROVINCE BATTLE!
      army.inCombatWithProvinceId = nextProv.id;
      const primaryDef = defendersInTile[0];
      const defNation = nations[primaryDef.ownerSlug];
      const war = wars.find((w) => {
        const p = getWarParticipants(w);
        return (
          (p.attackers.includes(army.ownerSlug) && p.defenders.includes(primaryDef.ownerSlug)) ||
          (p.defenders.includes(army.ownerSlug) && p.attackers.includes(primaryDef.ownerSlug))
        );
      });

      const stanceAtk =
        war && war.attackerSlug === army.ownerSlug
          ? war.attackerStance === 'blitz'
            ? 1.25
            : war.attackerStance === 'difensiva'
              ? 0.85
              : 1.05
          : 1.0;

      const totalDefDivs = defendersInTile.reduce((s, u) => s + u.divisions, 0);
      const defOwnedCount = Object.values(provinces).filter(
        (p) => p.ownerSlug === primaryDef.ownerSlug
      ).length;
      const isHomelandDefense = nextProv.ownerSlug === primaryDef.ownerSlug;
      const smallNationDefBonus = isHomelandDefense
        ? (defOwnedCount <= 2
            ? 0.55
            : defOwnedCount === 3
              ? 0.42
              : (defNation?.powerScore ?? 50) < 42
                ? 0.32
                : 0.1) + (nextProv.isCapital ? 0.18 : 0)
        : 0;

      const atkDiffMult = army.ownerSlug !== state.playerSlug ? diffCfg.cpuCombatMult : 1.0;
      const defDiffMult = primaryDef.ownerSlug !== state.playerSlug ? diffCfg.cpuCombatMult : 1.0;

      const terrainSpec = TERRAIN_MODIFIERS[nextProv.terrain];
      const terrainAtkMult = Math.max(0.55, 1 + terrainSpec.attackMod);
      const terrainDefMult = 1 + terrainSpec.defenseMod;

      const atkStrength =
        army.divisions *
        (0.55 + (army.organization / 100) * 0.45) *
        (1 + owner.militaryAttackBonus + (owner.warSupport / 100) * 0.2) *
        terrainAtkMult *
        stanceAtk *
        atkDiffMult;
      const defStrength =
        totalDefDivs *
        (0.55 + (primaryDef.organization / 100) * 0.45) *
        (1 +
          (defNation?.militaryDefenseBonus ?? 0) +
          ((defNation?.warSupport ?? 50) / 100) * 0.2 +
          smallNationDefBonus) *
        terrainDefMult *
        defDiffMult;

      const atkRatio = atkStrength / Math.max(0.1, atkStrength + defStrength);
      const rawOrgDamageToDef = Math.round(14 + atkRatio * 34 + rng() * 6);
      // Small nations defending their core capital entrench stubbornly instead of folding instantly
      const orgDamageToDef =
        isHomelandDefense && defOwnedCount <= 3 && nextProv.isCapital
          ? Math.min(26, rawOrgDamageToDef)
          : rawOrgDamageToDef;
      const orgDamageToAtk = Math.round(10 + (1 - atkRatio) * 30 + rng() * 5);

      const atkCasualties = Math.max(35, Math.round(defStrength * 140 * Math.max(0.45, 1 - owner.casualtyReductionBonus)));
      const defCasualties = Math.max(35, Math.round(atkStrength * 155 * Math.max(0.45, 1 - (defNation?.casualtyReductionBonus ?? 0))));

      owner.casualties += atkCasualties;
      if (defNation) defNation.casualties += defCasualties;

      if (war) {
        const atkContrib = ensureContribution(war, army.ownerSlug);
        atkContrib.casualtiesInflicted += defCasualties;
        atkContrib.casualtiesSuffered += atkCasualties;
        atkContrib.warScorePoints += Math.round(defCasualties / 350);

        const defContrib = ensureContribution(war, primaryDef.ownerSlug);
        defContrib.casualtiesInflicted += atkCasualties;
        defContrib.casualtiesSuffered += defCasualties;
        defContrib.warScorePoints += Math.round(atkCasualties / 400);

        if (war.attackers.includes(army.ownerSlug)) {
          war.attackerCasualties += atkCasualties;
          war.defenderCasualties += defCasualties;
        } else {
          war.attackerCasualties += defCasualties;
          war.defenderCasualties += atkCasualties;
        }
      }

      army.organization = Math.max(0, army.organization - orgDamageToAtk);
      for (const d of defendersInTile) {
        d.organization = Math.max(0, d.organization - Math.round(orgDamageToDef / defendersInTile.length));
      }

      // Check battle resolution
      const defendersBroken = defendersInTile.every((d) => d.organization <= 12);
      if (defendersBroken) {
        // Retreat defenders to an adjacent friendly province or destroy if encircled!
        for (const d of defendersInTile) {
          const retreatProv = nextProv.neighbors
            .map((nid) => provinces[nid])
            .find((p) => p && (p.controllerSlug === d.ownerSlug || areNationsWarAllies({ ...state, wars }, d.ownerSlug, p.controllerSlug)));

          if (retreatProv) {
            d.provinceId = retreatProv.id;
            d.path = [];
            d.moveProgress = 0;
            d.organization = 30;
          } else {
            // Encircled!
            destroyedArmyIds.add(d.id);
            if (defNation) {
              defNation.divisions = Math.max(0, defNation.divisions - d.divisions);
            }
          }
        }

        // Attacker enters & CONQUERS the province!
        army.provinceId = nextProv.id;
        army.path.shift();
        army.moveProgress = 0;
        army.inCombatWithProvinceId = null;

        if (nextProv.controllerSlug !== army.ownerSlug) {
          getMutableProvince(nextProv.id).controllerSlug = army.ownerSlug;
          if (war) {
            const c = ensureContribution(war, army.ownerSlug);
            c.provincesConquered += 1;
            c.vpConquered += nextProv.victoryPoints;
            c.warScorePoints += nextProv.victoryPoints * 25;
          }
          if (army.ownerSlug === state.playerSlug || nextProv.ownerSlug === state.playerSlug) {
            events = prependEvent(events, {
              id: `evt_cap_${state.dayIndex}_${nextProv.id}`,
              day: state.dayIndex,
              dateLabel,
              tone: army.ownerSlug === state.playerSlug ? 'success' : 'war',
              title: `${owner.name} conquista ${nextProv.name}!`,
              detail: `Le truppe di ${owner.name} hanno sfondato la difesa e occupato l'appezzamento di ${nextProv.name} (${nextProv.victoryPoints} PV).`,
            });
          }
        }
      } else if (army.organization <= 12) {
        // Attack repulsed; army pauses to reorganize
        army.path = [];
        army.moveProgress = 0;
        army.organization = 28;
        army.inCombatWithProvinceId = null;
      } else {
        // Ongoing battle badge on map (merge if multiple armies from same attacker clash in same province)
        const battleId = `bat_${nextProv.id}_${army.ownerSlug}`;
        const existingBattle = activeBattles.find((b) => b.id === battleId);
        const battleProgress = Math.max(10, Math.min(90, Math.round(atkRatio * 100)));
        if (existingBattle) {
          existingBattle.attackerDivisions += army.divisions;
          existingBattle.progress = Math.round((existingBattle.progress + battleProgress) / 2);
        } else {
          activeBattles.push({
            id: battleId,
            provinceId: nextProv.id,
            attackerSlug: army.ownerSlug,
            defenderSlug: primaryDef.ownerSlug,
            progress: battleProgress,
            attackerDivisions: army.divisions,
            defenderDivisions: totalDefDivs,
          });
        }
      }
      continue;
    }

    // Unopposed March (friendly transit OR undefended enemy tile!)
    army.inCombatWithProvinceId = null;
    const marchTerrainSpec = TERRAIN_MODIFIERS[nextProv.terrain];
    const baseSpeed = marchTerrainSpec.speedPointsPerDay ?? TERRAIN_MOVE_SPEED[nextProv.terrain] ?? 26;
    const war = isEnemyProvince
      ? wars.find((w) => {
          const p = getWarParticipants(w);
          return p.attackers.includes(army.ownerSlug) || p.defenders.includes(army.ownerSlug);
        })
      : undefined;
    const stanceSpeedMult =
      war && war.attackerSlug === army.ownerSlug && war.attackerStance === 'blitz' ? 1.32 : 1.0;

    // Harsh terrain marching inflicts mild attrition & logistical fatigue
    if (marchTerrainSpec.attritionPerDay > 0) {
      owner.casualties += Math.round(marchTerrainSpec.attritionPerDay * Math.max(1, army.divisions * 0.35));
      army.organization = Math.max(35, army.organization - 1);
    }

    army.moveProgress += Math.round(baseSpeed * stanceSpeedMult);

    if (army.moveProgress >= 100) {
      army.provinceId = nextProv.id;
      army.path.shift();
      army.moveProgress = 0;

      // PASSING OVER AN ENEMY PROVINCE CONQUERS IT IMMEDIATELY!
      if (isEnemyProvince && nextProv.controllerSlug !== army.ownerSlug) {
        const previousController = nextProv.controllerSlug;
        getMutableProvince(nextProv.id).controllerSlug = army.ownerSlug;

        const tileWar = wars.find((w) => {
          const p = getWarParticipants(w);
          return (
            (p.attackers.includes(army.ownerSlug) &&
              (p.defenders.includes(previousController) || p.defenders.includes(nextProv.ownerSlug))) ||
            (p.defenders.includes(army.ownerSlug) &&
              (p.attackers.includes(previousController) || p.attackers.includes(nextProv.ownerSlug)))
          );
        });

        if (tileWar) {
          const c = ensureContribution(tileWar, army.ownerSlug);
          c.provincesConquered += 1;
          c.vpConquered += nextProv.victoryPoints;
          c.warScorePoints += nextProv.victoryPoints * 25;
        }

        if (army.ownerSlug === state.playerSlug || nextProv.ownerSlug === state.playerSlug) {
          events = prependEvent(events, {
            id: `evt_occ_${state.dayIndex}_${nextProv.id}`,
            day: state.dayIndex,
            dateLabel,
            tone: army.ownerSlug === state.playerSlug ? 'success' : 'war',
            title:
              nextProv.ownerSlug === army.ownerSlug
                ? `${owner.name} libera ${nextProv.name}`
                : `${owner.name} occupa ${nextProv.name}`,
            detail:
              nextProv.ownerSlug === army.ownerSlug
                ? `Le tue divisioni hanno ripreso il controllo di ${nextProv.name}.`
                : `Le truppe di ${owner.name} hanno avanzato su ${nextProv.name} conquistando l'appezzamento (${nextProv.victoryPoints} PV).`,
          });
        }
      } else if (nextProv.ownerSlug === army.ownerSlug && nextProv.controllerSlug !== army.ownerSlug) {
        // Liberate own tile
        getMutableProvince(nextProv.id).controllerSlug = army.ownerSlug;
      }
    }
  }

  armies = armies.filter((a) => !destroyedArmyIds.has(a.id));

  // 3. Recompute War Score from actual province/VP occupation + check Capitulation -> Peace Conference!
  const remainingWars: ActiveWar[] = [];
  let openedPeaceConference: PeaceConferenceState | null = null;
  let nextPhase = state.phase;
  let endSnapshot = state.endSnapshot;
  let isSimPaused = state.isSimPaused;

  for (const war of wars) {
    war.daysActive += 1;

    // Update capitulated flags for every participant
    const checkSide = (sideSlugs: string[]) => {
      let totalRatio = 0;
      for (const s of sideSlugs) {
        const cap = computeNationCapitulationStatus(s, provinces);
        totalRatio += cap.occupiedVpRatio;
        if (cap.isCapitulated && !war.capitulatedSlugs.includes(s)) {
          war.capitulatedSlugs.push(s);
          const nName = nations[s]?.name ?? s;
          events = prependEvent(events, {
            id: `evt_capit_${state.dayIndex}_${s}`,
            day: state.dayIndex,
            dateLabel,
            tone: 'warning',
            title: `${nName} ha capitolato!`,
            detail:
              cap.totalCount <= 3
                ? `L'intero territorio nazionale di ${nName} è caduto sotto occupazione nemica.`
                : `Oltre l'80% del valore territoriale proporzionale di ${nName} è caduto sotto occupazione nemica.`,
          });
        }
      }
      return totalRatio / Math.max(1, sideSlugs.length);
    };

    const atkLossRatio = checkSide(war.attackers);
    const defLossRatio = checkSide(war.defenders);

    // War score reflects live territorial control (-100..+100)
    war.warScore = Math.max(
      -100,
      Math.min(100, Math.round((defLossRatio - atkLossRatio) * 140))
    );

    const allDefendersCapitulated = war.defenders.every((s) => war.capitulatedSlugs.includes(s));
    const allAttackersCapitulated = war.attackers.every((s) => war.capitulatedSlugs.includes(s));

    if (allDefendersCapitulated || allAttackersCapitulated) {
      const winnerSlugs = allDefendersCapitulated ? war.attackers : war.defenders;
      const loserSlugs = allDefendersCapitulated ? war.defenders : war.attackers;

      if (winnerSlugs.includes(state.playerSlug) && !openedPeaceConference) {
        // Player won! Open Interactive Peace Conference with War Contribution Tokens!
        openedPeaceConference = createPeaceConference(
          { ...state, nations, provinces, wars },
          war,
          winnerSlugs,
          loserSlugs,
          currentYear
        );
        isSimPaused = true;
        remainingWars.push(war); // Kept until Peace Treaty is signed
        events = prependEvent(events, {
          id: `evt_conf_open_${state.dayIndex}_${war.id}`,
          day: state.dayIndex,
          dateLabel,
          tone: 'success',
          title: `Conferenza di Pace aperta: ${openedPeaceConference.treatyTitle}`,
          detail: `Le potenze sconfitte hanno capitolato. Spendi i tuoi Token di Contributo Bellico per spartire i territori conquistati!`,
        });
      } else if (loserSlugs.includes(state.playerSlug)) {
        nextPhase = 'defeat';
        const player = nations[state.playerSlug];
        const primaryWinner = nations[winnerSlugs[0]];
        endSnapshot = {
          era: state.era,
          nationName: player.name,
          daysElapsed: state.dayIndex,
          finalDate: dateLabel,
          finalPowerScore: player.powerScore,
          territoriesAnnexed: state.territoriesAnnexed,
          techsCompleted: player.completedTechIds.length,
          focusesCompleted: player.completedFocusIds.length,
          warsWon: state.warsWon,
          outcomeReason: `Capitolazione territoriale contro ${primaryWinner?.name ?? 'coalizione nemica'}.`,
        };
      } else {
        // AI-vs-AI war resolved automatically via mini-treaty
        const topWinner = winnerSlugs[0];
        for (const p of Object.values(provinces)) {
          if (loserSlugs.includes(p.ownerSlug)) {
            const mp = getMutableProvince(p.id);
            mp.ownerSlug = topWinner;
            mp.controllerSlug = topWinner;
          } else if (p.ownerSlug === topWinner) {
            // Ensure winner tiles are cloned before rebalanceNationProvinceValues updates territoryValuePct
            getMutableProvince(p.id);
          }
        }
        for (const l of loserSlugs) {
          if (nations[l]) nations[l] = { ...nations[l], annexedBy: topWinner, divisions: 0 };
        }
        if (nations[topWinner]) {
          nations[topWinner] = recalcPower({
            ...nations[topWinner],
            civilianFactories: nations[topWinner].civilianFactories + 3,
          });
        }
        rebalanceNationProvinceValues(provinces, topWinner);
      }
    } else {
      remainingWars.push(war);
    }
  }

  return {
    ...state,
    phase: nextPhase,
    endSnapshot,
    isSimPaused,
    nations,
    provinces,
    armies,
    navalInvasions,
    activeBattles,
    wars: remainingWars,
    peaceConference: openedPeaceConference ?? state.peaceConference,
    events,
  };
}
