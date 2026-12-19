import {
  ActiveWar,
  ArmyUnit,
  CampaignEvent,
  CampaignState,
  NationRuntimeState,
  PeaceConferenceDemand,
  PeaceConferenceParticipant,
  PeaceConferenceState,
  ProvinceBattle,
  ProvinceTile,
  TERRAIN_DEFENSE_MOD,
  TERRAIN_MOVE_SPEED,
  WarParticipantContribution,
} from './gameTypes';
import { rebalanceNationProvinceValues } from './worldMapGeometry';

function prependEvent(events: CampaignEvent[], ev: CampaignEvent): CampaignEvent[] {
  return [ev, ...events].slice(0, 48);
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

  const canEnter = (prov: ProvinceTile): boolean => {
    const ctrl = prov.controllerSlug;
    const own = prov.ownerSlug;
    if (ctrl === ownerSlug || own === ownerSlug) return true;
    if (areNationsWarAllies(state, ownerSlug, ctrl)) return true;
    if (areNationsAtWar(state, ownerSlug, ctrl) || areNationsAtWar(state, ownerSlug, own)) return true;
    // Allow transit through own puppets
    if (state.nations[ctrl]?.puppetOf === ownerSlug) return true;
    return false;
  };

  if (!canEnter(target)) return [];

  const visited = new Set<string>([startProvId]);
  const parent: Record<string, string> = {};
  const queue: string[] = [startProvId];

  while (queue.length > 0) {
    const currId = queue.shift()!;
    if (currId === targetProvId) {
      const path: string[] = [];
      let cur: string | undefined = targetProvId;
      while (cur && cur !== startProvId) {
        path.unshift(cur);
        cur = parent[cur];
      }
      return path;
    }

    const curr = state.provinces[currId];
    if (!curr) continue;
    for (const nextId of curr.neighbors) {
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

  const provinces: Record<string, ProvinceTile> = {};
  for (const [id, p] of Object.entries(state.provinces)) {
    provinces[id] = { ...p };
  }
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
  let events = state.events;
  const activeBattles: ProvinceBattle[] = [];

  // 1. CPU AI Orders for all non-player armies at war
  if (wars.length > 0) {
    const warringSlugs = new Set<string>();
    for (const w of wars) {
      w.attackers.forEach((s) => warringSlugs.add(s));
      w.defenders.forEach((s) => warringSlugs.add(s));
    }

    for (const army of armies) {
      if (army.ownerSlug === state.playerSlug) continue;
      if (!warringSlugs.has(army.ownerSlug)) continue;
      if (army.path.length > 0) continue;

      const currProv = provinces[army.provinceId];
      if (!currProv) continue;

      // Prefer adjacent enemy province first (especially undefended!)
      const adjEnemy = currProv.neighbors
        .map((nid) => provinces[nid])
        .filter((p) => p && areNationsAtWar(state, army.ownerSlug, p.controllerSlug));

      if (adjEnemy.length > 0) {
        adjEnemy.sort((a, b) => {
          const aDef = armies.some(
            (u) => u.provinceId === a.id && areNationsAtWar(state, army.ownerSlug, u.ownerSlug)
          );
          const bDef = armies.some(
            (u) => u.provinceId === b.id && areNationsAtWar(state, army.ownerSlug, u.ownerSlug)
          );
          if (aDef !== bDef) return aDef ? 1 : -1;
          return (b.isCapital ? 20 : b.victoryPoints) - (a.isCapital ? 20 : a.victoryPoints);
        });
        army.path = [adjEnemy[0].id];
        army.moveProgress = 0;
      } else {
        // March toward closest enemy province
        const enemyProvs = Object.values(provinces).filter((p) =>
          areNationsAtWar(state, army.ownerSlug, p.controllerSlug)
        );
        if (enemyProvs.length > 0) {
          enemyProvs.sort(
            (a, b) =>
              Math.hypot(a.center[0] - currProv.center[0], a.center[1] - currProv.center[1]) -
              Math.hypot(b.center[0] - currProv.center[0], b.center[1] - currProv.center[1])
          );
          const path = findProvincePath(
            { ...state, provinces, wars },
            army.ownerSlug,
            army.provinceId,
            enemyProvs[0].id
          );
          if (path.length > 0) {
            army.path = path;
            army.moveProgress = 0;
          }
        }
      }
    }
  }

  // 2. Advance every marching ArmyUnit & resolve Province Battles / Tile Conquest!
  const destroyedArmyIds = new Set<string>();

  for (const army of armies) {
    if (destroyedArmyIds.has(army.id)) continue;
    const owner = nations[army.ownerSlug];
    if (!owner || owner.annexedBy) {
      destroyedArmyIds.add(army.id);
      continue;
    }

    // Passive organization recovery when stationary & not in combat
    if (army.path.length === 0) {
      army.organization = Math.min(100, army.organization + 5);
      army.inCombatWithProvinceId = null;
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

      const atkStrength =
        army.divisions *
        (0.55 + (army.organization / 100) * 0.45) *
        (1 + owner.militaryAttackBonus + (owner.warSupport / 100) * 0.2) *
        stanceAtk;
      const defStrength =
        totalDefDivs *
        (0.55 + (primaryDef.organization / 100) * 0.45) *
        (1 +
          (defNation?.militaryDefenseBonus ?? 0) +
          ((defNation?.warSupport ?? 50) / 100) * 0.2 +
          smallNationDefBonus) *
        TERRAIN_DEFENSE_MOD[nextProv.terrain];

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
          nextProv.controllerSlug = army.ownerSlug;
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
    const baseSpeed = TERRAIN_MOVE_SPEED[nextProv.terrain] ?? 26;
    const war = isEnemyProvince
      ? wars.find((w) => {
          const p = getWarParticipants(w);
          return p.attackers.includes(army.ownerSlug) || p.defenders.includes(army.ownerSlug);
        })
      : undefined;
    const stanceSpeedMult =
      war && war.attackerSlug === army.ownerSlug && war.attackerStance === 'blitz' ? 1.32 : 1.0;

    army.moveProgress += Math.round(baseSpeed * stanceSpeedMult);

    if (army.moveProgress >= 100) {
      army.provinceId = nextProv.id;
      army.path.shift();
      army.moveProgress = 0;

      // PASSING OVER AN ENEMY PROVINCE CONQUERS IT IMMEDIATELY!
      if (isEnemyProvince && nextProv.controllerSlug !== army.ownerSlug) {
        const previousController = nextProv.controllerSlug;
        nextProv.controllerSlug = army.ownerSlug;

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
        nextProv.controllerSlug = army.ownerSlug;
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
            p.ownerSlug = topWinner;
            p.controllerSlug = topWinner;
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
        rebalanceNationProvinceValues(provinces);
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
    activeBattles,
    wars: remainingWars,
    peaceConference: openedPeaceConference ?? state.peaceConference,
    events,
  };
}
