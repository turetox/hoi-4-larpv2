import { EraId } from '../data/types';
import {
  CampaignState,
  ClaimSource,
  NationRuntimeState,
  ProvinceTile,
  TerritorialClaim,
} from './gameTypes';

export const CLAIM_SOURCE_LABELS: Record<ClaimSource, string> = {
  historical: 'Volontà Storica',
  focus: 'Focus Tree',
  fabricated: 'Rivendicazione Fabbricata',
};

interface HistoricalClaimRule {
  claimantSlug: string;
  targetSlug: string;
  regionKeywords: string[];
  reason: string;
  maxTiles: number;
}

/**
 * Curated historical irredentist & border claims on SPECIFIC PARTS OF REGIONS (sub-tiles)
 * across all three eras — never claiming an entire sovereign nation, always targeting real
 * disputed border provinces / regional subdivisions.
 */
const HISTORICAL_CLAIM_RULES_BY_ERA: Record<EraId, HistoricalClaimRule[]> = {
  ww1: [
    {
      claimantSlug: 'italia',
      targetSlug: 'austria',
      regionKeywords: ['tirol', 'trent', 'istria', 'triest', 'dalmaz', 'venezia', 'carinz', 'litorale', 'croaz'],
      reason: 'Terre Irredente (Trentino, Trieste e Litorale Adriatico)',
      maxTiles: 2,
    },
    {
      claimantSlug: 'italia',
      targetSlug: 'francia',
      regionKeywords: ['corsic', 'nizza', 'provenz', 'savoia', 'alpi'],
      reason: 'Rivendicazione storica su Nizza, Savoia e Corsica',
      maxTiles: 2,
    },
    {
      claimantSlug: 'francia',
      targetSlug: 'germania',
      regionKeywords: ['alsaz', 'loren', 'renan', 'baden', 'saar', 'strasb', 'metz'],
      reason: 'Revanche storica sull’Alsazia-Lorena (1871)',
      maxTiles: 2,
    },
    {
      claimantSlug: 'serbia',
      targetSlug: 'austria',
      regionKeywords: ['bosn', 'erzeg', 'vojvod', 'banat', 'slavon', 'sarajevo'],
      reason: 'Unificazione delle province jugoslave di confine',
      maxTiles: 2,
    },
    {
      claimantSlug: 'romania',
      targetSlug: 'austria',
      regionKeywords: ['transilv', 'banat', 'bucovin', 'cluj', 'crisana'],
      reason: 'Rivendicazione storica sulla Transilvania',
      maxTiles: 2,
    },
    {
      claimantSlug: 'romania',
      targetSlug: 'russia',
      regionKeywords: ['bessarab', 'moldav', 'chisinau', 'odessa'],
      reason: 'Rivendicazione storica sulla Bessarabia',
      maxTiles: 1,
    },
    {
      claimantSlug: 'grecia',
      targetSlug: 'turchia',
      regionKeywords: ['macedon', 'tracia', 'egeo', 'smirne', 'salonicc', 'epiro'],
      reason: 'Megali Idea — Coste dell’Egeo e Tracia',
      maxTiles: 2,
    },
    {
      claimantSlug: 'bulgaria',
      targetSlug: 'turchia',
      regionKeywords: ['tracia', 'macedon', 'edirne', 'adrianop'],
      reason: 'Sbocco sul Mar Egeo e Tracia Orientale',
      maxTiles: 1,
    },
    {
      claimantSlug: 'russia',
      targetSlug: 'austria',
      regionKeywords: ['galiz', 'leopoli', 'cracov', 'carpaz', 'bucovin'],
      reason: 'Rivendicazione panslava sulla Galizia Orientale',
      maxTiles: 2,
    },
    {
      claimantSlug: 'germania',
      targetSlug: 'russia',
      regionKeywords: ['polon', 'varsav', 'balt', 'curland', 'lituan'],
      reason: 'Corridoio di frontiera orientale (Mitteleuropa)',
      maxTiles: 2,
    },
  ],
  ww2: [
    {
      claimantSlug: 'germania',
      targetSlug: 'cecoslovacchia',
      regionKeywords: ['sudet', 'boem', 'morav', 'pilsen', 'karlovy'],
      reason: 'Regione dei Sudeti (Confine Boemo)',
      maxTiles: 2,
    },
    {
      claimantSlug: 'germania',
      targetSlug: 'polonia',
      regionKeywords: ['danzic', 'pomeran', 'slesi', 'posen', 'poznan', 'corridoi'],
      reason: 'Corridoio di Danzica, Pomerania e Alta Slesia',
      maxTiles: 2,
    },
    {
      claimantSlug: 'germania',
      targetSlug: 'francia',
      regionKeywords: ['alsaz', 'loren', 'grand est', 'strasb', 'metz'],
      reason: 'Rivendicazione sull’Alsazia-Lorena',
      maxTiles: 2,
    },
    {
      claimantSlug: 'italia',
      targetSlug: 'francia',
      regionKeywords: ['corsic', 'nizza', 'provenz', 'savoia', 'alpi'],
      reason: 'Rivendicazioni irredentiste su Corsica, Nizza e Savoia',
      maxTiles: 2,
    },
    {
      claimantSlug: 'italia',
      targetSlug: 'jugoslavia',
      regionKeywords: ['dalmaz', 'zara', 'spalato', 'fiume', 'croaz', 'istria', 'sloven'],
      reason: 'Rivendicazione adriatica sulla Dalmazia e l’Istria',
      maxTiles: 2,
    },
    {
      claimantSlug: 'ungheria',
      targetSlug: 'romania',
      regionKeywords: ['transilv', 'cluj', 'crisana', 'maramures', 'oradea'],
      reason: 'Revisione del Trattato del Trianon — Transilvania Settentrionale',
      maxTiles: 2,
    },
    {
      claimantSlug: 'ungheria',
      targetSlug: 'cecoslovacchia',
      regionKeywords: ['slovacch', 'kosice', 'bratislav', 'carpaz'],
      reason: 'Revisione del Trianon — Slovacchia Meridionale',
      maxTiles: 1,
    },
    {
      claimantSlug: 'russia',
      targetSlug: 'polonia',
      regionKeywords: ['leopoli', 'galiz', 'bialystok', 'volin', 'bieloruss', 'lublin', 'orient'],
      reason: 'Linea Curzon — Province orientali di frontiera',
      maxTiles: 2,
    },
    {
      claimantSlug: 'russia',
      targetSlug: 'romania',
      regionKeywords: ['bessarab', 'moldav', 'bucovin', 'iasi'],
      reason: 'Rivendicazione sovietica su Bessarabia e Bucovina Nord',
      maxTiles: 1,
    },
    {
      claimantSlug: 'russia',
      targetSlug: 'finlandia',
      regionKeywords: ['carel', 'viipuri', 'viborg', 'sud', 'kymen'],
      reason: 'Istmo di Carelia — Sicurezza di Leningrado',
      maxTiles: 1,
    },
    {
      claimantSlug: 'bulgaria',
      targetSlug: 'romania',
      regionKeywords: ['dobrug', 'costanz', 'danub'],
      reason: 'Dobrugia Meridionale',
      maxTiles: 1,
    },
    {
      claimantSlug: 'bulgaria',
      targetSlug: 'grecia',
      regionKeywords: ['tracia', 'macedon', 'salonicc', 'kavala'],
      reason: 'Tracia Occidentale e sbocco sull’Egeo',
      maxTiles: 1,
    },
    {
      claimantSlug: 'cina',
      targetSlug: 'manciukuo',
      regionKeywords: ['manciur', 'liaoning', 'mukden', 'shenyang', 'jilin', 'harbin'],
      reason: 'Rivendicazione cinese sulle province nord-orientali',
      maxTiles: 2,
    },
    {
      claimantSlug: 'giappone',
      targetSlug: 'cina',
      regionKeywords: ['hebei', 'pechino', 'tianjin', 'shandong', 'jiangsu', 'shanghai'],
      reason: 'Zone di concessione e corridoi costieri della Cina del Nord',
      maxTiles: 2,
    },
    {
      claimantSlug: 'spagna',
      targetSlug: 'regno-unito',
      regionKeywords: ['gibilterr', 'andalus'],
      reason: 'Rivendicazione storica sullo Stretto di Gibilterra',
      maxTiles: 1,
    },
  ],
  modern: [
    {
      claimantSlug: 'russia',
      targetSlug: 'ucraina',
      regionKeywords: ['crimea', 'donbass', 'donetsk', 'luhansk', 'kherson', 'zaporizh', 'est', 'sud'],
      reason: 'Disputa territoriale su Crimea e fascia orientale',
      maxTiles: 2,
    },
    {
      claimantSlug: 'cina',
      targetSlug: 'taiwan',
      regionKeywords: ['taipei', 'taiwan', 'kaohsiung', 'taichung'],
      reason: 'Rivendicazione di sovranità sullo Stretto di Taiwan',
      maxTiles: 1,
    },
    {
      claimantSlug: 'india',
      targetSlug: 'pakistan',
      regionKeywords: ['kashmir', 'gilgit', 'azad', 'punjab', 'nord'],
      reason: 'Disputa regionale del Jammu e Kashmir',
      maxTiles: 1,
    },
    {
      claimantSlug: 'pakistan',
      targetSlug: 'india',
      regionKeywords: ['kashmir', 'jammu', 'ladakh', 'srinagar'],
      reason: 'Rivendicazione regionale sulla Valle del Kashmir',
      maxTiles: 1,
    },
    {
      claimantSlug: 'venezuela',
      targetSlug: 'guyana',
      regionKeywords: ['essequib', 'ovest', 'barima', 'cuyuni'],
      reason: 'Rivendicazione storica sulla Guayana Esequiba',
      maxTiles: 1,
    },
    {
      claimantSlug: 'argentina',
      targetSlug: 'regno-unito',
      regionKeywords: ['malvin', 'falkland', 'atlantic'],
      reason: 'Rivendicazione storica sulle Isole Malvine',
      maxTiles: 1,
    },
    {
      claimantSlug: 'turchia',
      targetSlug: 'cipro',
      regionKeywords: ['nicosia', 'cipro', 'nord', 'kyrenia'],
      reason: 'Disputa territoriale su Cipro Settentrionale',
      maxTiles: 1,
    },
    {
      claimantSlug: 'marocco',
      targetSlug: 'algeria',
      regionKeywords: ['tindouf', 'bechar', 'ovest', 'sahara'],
      reason: 'Contenzioso frontaliero del Sahara Occidentale e Tindouf',
      maxTiles: 1,
    },
    {
      claimantSlug: 'giappone',
      targetSlug: 'russia',
      regionKeywords: ['curili', 'sakhalin', 'kamchatka', 'estremo'],
      reason: 'Rivendicazione sui Territori Settentrionali (Curili)',
      maxTiles: 1,
    },
    {
      claimantSlug: 'azerbaigian',
      targetSlug: 'armenia',
      regionKeywords: ['syunik', 'zangezur', 'sud', 'sevan'],
      reason: 'Corridoio strategico meridionale del Caucaso',
      maxTiles: 1,
    },
  ],
};

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Picks specific partial-region sub-tiles belonging to `targetSlug` that best match the historical
 * keywords OR border `claimantSlug` directly. Never selects 100% of a multi-tile nation.
 */
function pickSpecificTargetSubTiles(
  provinces: Record<string, ProvinceTile>,
  claimantSlug: string,
  targetSlug: string,
  keywords: string[],
  maxTiles: number
): ProvinceTile[] {
  const targetProvs = Object.values(provinces).filter((p) => p.ownerSlug === targetSlug);
  if (targetProvs.length === 0) return [];

  // Never claim ALL tiles of a multi-province nation (keep claims strictly partial-region!)
  const cap = targetProvs.length <= 1 ? 1 : Math.min(maxTiles, Math.max(1, targetProvs.length - 1));

  const claimantProvs = Object.values(provinces).filter((p) => p.ownerSlug === claimantSlug);
  const claimantIds = new Set(claimantProvs.map((p) => p.id));

  // Compute centroid of claimant to prefer border-side tiles
  const cx =
    claimantProvs.length > 0
      ? claimantProvs.reduce((s, p) => s + p.center[0], 0) / claimantProvs.length
      : 600;
  const cy =
    claimantProvs.length > 0
      ? claimantProvs.reduce((s, p) => s + p.center[1], 0) / claimantProvs.length
      : 300;

  const normKeywords = keywords.map(normalizeText);

  const scored = targetProvs.map((prov) => {
    const haystack = normalizeText(
      `${prov.name} ${prov.regionName ?? ''} ${(prov.cities ?? []).map((c) => c.name).join(' ')}`
    );
    let score = 0;

    // Keyword match on real region or city name gets strong priority
    for (const kw of normKeywords) {
      if (kw && haystack.includes(kw)) {
        score += 120;
      }
    }

    // Direct land border with claimant gets high priority
    const touchesClaimant = prov.neighbors.some((nid) => claimantIds.has(nid));
    if (touchesClaimant) score += 85;

    // Prefer non-capital border tiles for partial-region irredentism (unless 1-tile micro/island)
    if (!prov.isCapital) score += 18;

    // Geographic proximity to claimant centroid
    const dist = Math.hypot(prov.center[0] - cx, prov.center[1] - cy);
    score += Math.max(0, 60 - dist * 0.45);

    return { prov, score, touchesClaimant };
  });

  scored.sort((a, b) => b.score - a.score || a.prov.id.localeCompare(b.prov.id));

  // If no keywords matched and no direct neighbor exists and they are far away, still allow if target is close
  const chosen: ProvinceTile[] = [];
  for (const item of scored) {
    if (chosen.length >= cap) break;
    // Avoid claiming opposite side of the globe when neither keywords nor adjacency match
    if (item.score < 20 && !item.touchesClaimant) continue;
    chosen.push(item.prov);
  }

  return chosen;
}

/**
 * Seeds authentic historical partial-region territorial claims when a campaign starts.
 */
export function seedHistoricalClaims(
  provinces: Record<string, ProvinceTile>,
  nations: Record<string, NationRuntimeState>,
  era: EraId
): TerritorialClaim[] {
  const rules = HISTORICAL_CLAIM_RULES_BY_ERA[era] ?? [];
  const claims: TerritorialClaim[] = [];
  const seenKey = new Set<string>();

  for (const rule of rules) {
    const claimant = nations[rule.claimantSlug];
    const target = nations[rule.targetSlug];
    if (!claimant || !target || claimant.annexedBy || target.annexedBy) continue;
    if (claimant.slug === target.slug) continue;

    const picked = pickSpecificTargetSubTiles(
      provinces,
      claimant.slug,
      target.slug,
      rule.regionKeywords,
      rule.maxTiles
    );

    for (const tile of picked) {
      const key = `${claimant.slug}::${tile.id}`;
      if (seenKey.has(key)) continue;
      seenKey.add(key);
      claims.push({
        id: `clm_hist_${claimant.slug}_${tile.id}`,
        claimantSlug: claimant.slug,
        provinceId: tile.id,
        regionName: tile.regionName || tile.name,
        source: 'historical',
        reason: rule.reason,
        createdDay: 0,
      });
    }
  }

  return claims;
}

/**
 * Generates new territorial claims on specific border sub-tiles of neighboring nations
 * when a nation completes a Focus Tree claim node (`grantHistoricalClaims` or `grantBorderClaimsCount`).
 */
export function generateFocusTerritorialClaims(
  state: CampaignState,
  claimantSlug: string,
  options: {
    historicalFirst?: boolean;
    count: number;
    reason: string;
  }
): TerritorialClaim[] {
  const claimant = state.nations[claimantSlug];
  if (!claimant || claimant.annexedBy) return [];

  const existingKeys = new Set(
    (state.claims ?? []).map((c) => `${c.claimantSlug}::${c.provinceId}`)
  );
  const created: TerritorialClaim[] = [];

  // 1. If historicalFirst, check if any curated historical claim for this nation is missing
  if (options.historicalFirst) {
    const eraRules = HISTORICAL_CLAIM_RULES_BY_ERA[state.era] ?? [];
    for (const rule of eraRules) {
      if (rule.claimantSlug !== claimantSlug) continue;
      const target = state.nations[rule.targetSlug];
      if (!target || target.annexedBy) continue;
      const picked = pickSpecificTargetSubTiles(
        state.provinces,
        claimantSlug,
        target.slug,
        rule.regionKeywords,
        rule.maxTiles + 1
      );
      for (const tile of picked) {
        if (created.length >= options.count) break;
        const key = `${claimantSlug}::${tile.id}`;
        if (existingKeys.has(key) || tile.ownerSlug === claimantSlug) continue;
        existingKeys.add(key);
        created.push({
          id: `clm_foc_${state.dayIndex}_${claimantSlug}_${tile.id}`,
          claimantSlug,
          provinceId: tile.id,
          regionName: tile.regionName || tile.name,
          source: 'focus',
          reason: `${rule.reason} (Focus)`,
          createdDay: state.dayIndex,
        });
      }
    }
  }

  // 2. Fill remaining claim quota with real neighboring border sub-tiles (preferring rivals / non-puppets)
  if (created.length < options.count) {
    const ownProvs = Object.values(state.provinces).filter((p) => p.ownerSlug === claimantSlug);
    const candidateMap = new Map<string, { tile: ProvinceTile; score: number }>();

    for (const own of ownProvs) {
      for (const nid of own.neighbors) {
        const nb = state.provinces[nid];
        if (!nb || nb.ownerSlug === claimantSlug) continue;
        const key = `${claimantSlug}::${nb.id}`;
        if (existingKeys.has(key)) continue;
        const owner = state.nations[nb.ownerSlug];
        if (!owner || owner.annexedBy) continue;
        // Skip own puppets and own overlord (unless overlord is rival)
        if (owner.puppetOf === claimantSlug) continue;

        let score = 50;
        if (owner.relationsWithPlayer < 0) score += Math.abs(owner.relationsWithPlayer) * 0.6;
        if (owner.rulingIdeology !== claimant.rulingIdeology) score += 20;
        if (!nb.isCapital) score += 16;
        score += Math.min(20, nb.victoryPoints);

        const prev = candidateMap.get(nb.id);
        if (!prev || score > prev.score) {
          candidateMap.set(nb.id, { tile: nb, score });
        }
      }
    }

    // Fallback for island nations without direct land neighbors: closest coastal foreign tiles
    if (candidateMap.size === 0 && ownProvs.length > 0) {
      const cx = ownProvs.reduce((s, p) => s + p.center[0], 0) / ownProvs.length;
      const cy = ownProvs.reduce((s, p) => s + p.center[1], 0) / ownProvs.length;
      for (const prov of Object.values(state.provinces)) {
        if (prov.ownerSlug === claimantSlug || !prov.isCoastal) continue;
        const key = `${claimantSlug}::${prov.id}`;
        if (existingKeys.has(key)) continue;
        const owner = state.nations[prov.ownerSlug];
        if (!owner || owner.annexedBy || owner.puppetOf === claimantSlug) continue;
        const dist = Math.hypot(prov.center[0] - cx, prov.center[1] - cy);
        candidateMap.set(prov.id, { tile: prov, score: Math.max(1, 200 - dist) });
      }
    }

    const sortedCandidates = Array.from(candidateMap.values()).sort(
      (a, b) => b.score - a.score || a.tile.id.localeCompare(b.tile.id)
    );

    // Track how many tiles we claim per target so claims stay partial-region
    const claimedPerTarget: Record<string, number> = {};
    for (const item of sortedCandidates) {
      if (created.length >= options.count) break;
      const targetOwnedCount = Object.values(state.provinces).filter(
        (p) => p.ownerSlug === item.tile.ownerSlug
      ).length;
      const alreadyOnTarget =
        (state.claims ?? []).filter(
          (c) =>
            c.claimantSlug === claimantSlug &&
            state.provinces[c.provinceId]?.ownerSlug === item.tile.ownerSlug
        ).length + (claimedPerTarget[item.tile.ownerSlug] ?? 0);

      if (targetOwnedCount > 1 && alreadyOnTarget >= Math.min(3, targetOwnedCount - 1)) {
        continue;
      }

      const key = `${claimantSlug}::${item.tile.id}`;
      existingKeys.add(key);
      claimedPerTarget[item.tile.ownerSlug] = (claimedPerTarget[item.tile.ownerSlug] ?? 0) + 1;
      created.push({
        id: `clm_foc_${state.dayIndex}_${claimantSlug}_${item.tile.id}`,
        claimantSlug,
        provinceId: item.tile.id,
        regionName: item.tile.regionName || item.tile.name,
        source: 'focus',
        reason: options.reason,
        createdDay: state.dayIndex,
      });
    }
  }

  return created;
}

/**
 * Picks the best unclaimed border sub-tile of `targetSlug` for `claimantSlug` to fabricate a claim on.
 */
export function pickBestBorderTileToFabricateClaim(
  state: CampaignState,
  claimantSlug: string,
  targetSlug: string,
  preferredProvinceId?: string
): ProvinceTile | null {
  const existingSet = new Set(
    (state.claims ?? [])
      .filter((c) => c.claimantSlug === claimantSlug)
      .map((c) => c.provinceId)
  );

  if (preferredProvinceId) {
    const p = state.provinces[preferredProvinceId];
    if (p && p.ownerSlug === targetSlug && !existingSet.has(p.id)) {
      return p;
    }
  }

  const targetProvs = Object.values(state.provinces).filter(
    (p) => p.ownerSlug === targetSlug && !existingSet.has(p.id)
  );
  if (targetProvs.length === 0) return null;

  const ownProvs = Object.values(state.provinces).filter((p) => p.ownerSlug === claimantSlug);
  const ownIds = new Set(ownProvs.map((p) => p.id));
  const cx =
    ownProvs.length > 0 ? ownProvs.reduce((s, p) => s + p.center[0], 0) / ownProvs.length : 600;
  const cy =
    ownProvs.length > 0 ? ownProvs.reduce((s, p) => s + p.center[1], 0) / ownProvs.length : 300;

  const ranked = targetProvs
    .map((prov) => {
      const adjacent = prov.neighbors.some((nid) => ownIds.has(nid));
      const dist = Math.hypot(prov.center[0] - cx, prov.center[1] - cy);
      let score = adjacent ? 120 : 0;
      if (!prov.isCapital) score += 20;
      if (prov.isCoastal) score += 10;
      score += Math.max(0, 60 - dist * 0.4);
      return { prov, score };
    })
    .sort((a, b) => b.score - a.score || a.prov.id.localeCompare(b.prov.id));

  return ranked[0]?.prov ?? null;
}

/**
 * Returns active territorial claims held by `claimantSlug` on provinces currently owned by ANOTHER nation.
 */
export function getActiveClaimsHeldBy(
  claims: TerritorialClaim[] | undefined,
  provinces: Record<string, ProvinceTile>,
  claimantSlug: string
): TerritorialClaim[] {
  if (!claims || claims.length === 0) return [];
  return claims.filter((c) => {
    if (c.claimantSlug !== claimantSlug) return false;
    const prov = provinces[c.provinceId];
    return Boolean(prov && prov.ownerSlug !== claimantSlug);
  });
}

/**
 * Returns active territorial claims held by `claimantSlug` specifically against `targetSlug`.
 */
export function getActiveClaimsAgainst(
  claims: TerritorialClaim[] | undefined,
  provinces: Record<string, ProvinceTile>,
  claimantSlug: string,
  targetSlug: string
): TerritorialClaim[] {
  if (!claims || claims.length === 0) return [];
  return claims.filter((c) => {
    if (c.claimantSlug !== claimantSlug) return false;
    const prov = provinces[c.provinceId];
    return Boolean(prov && prov.ownerSlug === targetSlug);
  });
}

/**
 * Returns all active foreign claims targeting a specific province tile.
 */
export function getActiveClaimsOnProvince(
  claims: TerritorialClaim[] | undefined,
  provinces: Record<string, ProvinceTile>,
  provinceId: string
): TerritorialClaim[] {
  if (!claims || claims.length === 0) return [];
  const prov = provinces[provinceId];
  if (!prov) return [];
  return claims.filter((c) => c.provinceId === provinceId && c.claimantSlug !== prov.ownerSlug);
}
