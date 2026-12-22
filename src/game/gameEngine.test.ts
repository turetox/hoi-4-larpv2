import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_STATES } from '../data/allStates';
import {
  computeTerritoryLabelFromPath,
  computeTerritoryLabelFromProvinces,
  splitCartographicLabel,
} from './territoryLabels';
import { getLeaderPortraitPath } from './leaderPortraits';
import {
  adoptSubIdeology,
  advanceCampaignDay,
  buildNavalShips,
  calculateUltimatumAcceptance,
  calculateWarJustification,
  callAllyIntoWar,
  canCpuSendUltimatumTo,
  canLaunchNavalInvasion,
  canResearchTech,
  cancelResearch,
  cedeClaimedTerritories,
  changeConscriptionLaw,
  coastalNavalBombardment,
  computeDailyPoliticalPowerGain,
  computeNationCapitulationStatus,
  computeRecruitableManpower,
  createCustomCampaign,
  createNewCampaign,
  createTutorialCampaign,
  declareWar,
  demandClaimedTerritories,
  estimatePathMarchDays,
  evaluateFormableEmpiresForPlayer,
  evaluateTutorialProgress,
  fabricateBorderClaim,
  finalizePeaceConference,
  findNearestPlayerArmyForProvince,
  findProvincePath,
  formHistoricalEmpire,
  getActiveClaimsAgainst,
  getActiveClaimsHeldBy,
  getHistoricalEmpireById,
  getIdeologyStoryOverview,
  getNationCoastalProvinces,
  getOwnedPuppets,
  HISTORICAL_EMPIRES,
  isAtWarWith,
  launchNavalInvasion,
  orderAllPlayerArmiesAdvance,
  orderArmyMove,
  orderMultipleArmiesMove,
  performOverlordPuppetAction,
  performPoliticalAction,
  performPuppetSubjectAction,
  pickRandomSetup,
  recruitDivision,
  resolveIdeologyStoryChoice,
  respondToIncomingUltimatum,
  runCpuPeaceConferenceTurn,
  sendPlayerUltimatum,
  startFocus,
  startResearch,
  startWarJustification,
  stopArmiesMovement,
  togglePeaceProvinceDemand,
} from './gameEngine';
import { buildCustomEmpirePlacement, resolveEmpireProvincesOnMap } from './historicalEmpires';
import { getResearchSlotsForPower, getTerritorialPositioning } from './worldGeoData';
import { PP_COSTS, TERRAIN_MODIFIERS, THEATER_OPTIONS, type TheaterId } from './gameTypes';
import { ERA_TECH_CATALOG } from './focusAndTech';
import {
  ANNEX_PUPPET_AUTONOMY_THRESHOLD,
  getAutonomyTier,
  getEffectiveAutonomyScore,
  INDEPENDENCE_AUTONOMY_THRESHOLD,
} from './puppetSystem';
import { MACRO_GROUP_ORDER, SUB_IDEOLOGIES } from './ideologySystem';
import {
  buildSaveSlotFromCampaign,
  GRAPHICS_QUALITY_LIST,
  hydrateSavedCampaignState,
  normalizeGameSettings,
  removeSaveSlotFromList,
  upsertSaveSlotInList,
} from './gameSettings';
import {
  computeCustomGeoBounds,
  getTheaterProjectionParams,
  getTheaterProjectionScale,
  projectMapLonLat,
  unprojectMapXYToLonLat,
} from './worldMapGeometry';
import { buildPlayableStatesForEra } from './historicalBorders';
import { resolveNationFlagSource } from './realFlags';
import type { EraId } from '../data/types';

test('random setup supports both nation-only and full era+nation randomization across 197 states', () => {
  const nationOnly = pickRandomSetup(ALL_STATES, 'nation', 'ww1', () => 0.25);
  assert.equal(nationOnly.era, 'ww1');
  assert.ok(ALL_STATES.some((s) => s.slug === nationOnly.playerSlug));

  const both = pickRandomSetup(ALL_STATES, 'both', 'ww1', () => 0.72);
  assert.equal(both.era, 'modern');
  assert.ok(ALL_STATES.some((s) => s.slug === both.playerSlug));
});

test('dynamic political & industrial focus trees are generated from each nation ideologies', () => {
  const campIt = createNewCampaign(ALL_STATES, 'ww2', 'italia');
  const polNodes = campIt.playerFocusTree.filter((f) => f.category === 'political');
  const indNodes = campIt.playerFocusTree.filter((f) => f.category === 'industrial');

  assert.ok(polNodes.length >= 10, 'Italia WW2 must have multi-branch political focus tree');
  assert.ok(indNodes.length >= 8, 'Italia WW2 must have full industrial focus tree');
  assert.ok(
    polNodes.some((n) => n.ideologyFamily === 'fascismo_autoritarismo'),
    'Italia WW2 focus tree includes historical fascist branch'
  );

  // Also test a small state in modern era
  const campSmall = createNewCampaign(ALL_STATES, 'modern', 'san-marino');
  assert.ok(campSmall.playerFocusTree.filter((f) => f.category === 'political').length >= 10);
  assert.ok(campSmall.playerFocusTree.filter((f) => f.category === 'industrial').length >= 8);
});

test('research slots and tech access are strictly proportional to nation strength', () => {
  assert.equal(getResearchSlotsForPower(95), 5);
  assert.equal(getResearchSlotsForPower(72), 4);
  assert.equal(getResearchSlotsForPower(50), 3);
  assert.equal(getResearchSlotsForPower(32), 2);
  assert.equal(getResearchSlotsForPower(15), 1);

  const usaCamp = createNewCampaign(ALL_STATES, 'ww2', 'stati-uniti');
  const minorCamp = createNewCampaign(ALL_STATES, 'ww2', 'san-marino');

  assert.equal(usaCamp.nations['stati-uniti'].researchSlots, 5);
  assert.equal(minorCamp.nations['san-marino'].researchSlots, 1);

  const tier4Sci = usaCamp.techTree.find((t) => t.id === 'tech_sci_4')!;
  const tier1Mil = usaCamp.techTree.find((t) => t.id === 'tech_mil_1')!;

  // Minor nation can research Tier 1, but is gated out of Tier 4 until stronger
  assert.equal(canResearchTech(minorCamp, tier1Mil).allowed, true);
  assert.equal(canResearchTech(minorCamp, tier4Sci).allowed, false);

  // Major power can start Tier 1 military research and completes faster than minor
  const usaSpeed = canResearchTech(usaCamp, tier1Mil).adjustedDays;
  const minorSpeed = canResearchTech(minorCamp, tier1Mil).adjustedDays;
  assert.ok(usaSpeed < minorSpeed, 'Stronger nation must research faster than minor state');
});

test('war justification days depend on own strength, enemy strength, both ideologies, and territorial positioning', () => {
  const camp = createNewCampaign(ALL_STATES, 'ww2', 'germania');
  const germany = camp.nations['germania']; // Fascist major
  const france = camp.nations['francia']; // Democratic neighbor (confine_diretto)
  const brazil = camp.nations['brasile']; // Intercontinental
  const switzerland = camp.nations['svizzera']; // Democratic smaller neighbor
  const usa = camp.nations['stati-uniti']; // Democratic superpower

  assert.equal(getTerritorialPositioning(germany, france), 'confine_diretto');
  assert.equal(getTerritorialPositioning(germany, brazil), 'intercontinentale');

  const gerVsFra = calculateWarJustification(germany, france);
  const gerVsBra = calculateWarJustification(germany, brazil);
  const gerVsSwi = calculateWarJustification(germany, switzerland);
  const usaVsFra = calculateWarJustification(usa, france);

  assert.ok(
    gerVsFra.daysTotal < gerVsBra.daysTotal,
    'Direct border justification must be significantly faster than intercontinental'
  );
  assert.ok(
    gerVsSwi.daysTotal < gerVsFra.daysTotal,
    'Justifying against a weaker adversary takes fewer days than a stronger one'
  );
  assert.ok(
    gerVsFra.daysTotal < usaVsFra.daysTotal,
    'Authoritarian regime justifies much faster than a democracy targeting another democracy'
  );
  assert.ok(gerVsFra.breakdown.length >= 4, 'Breakdown explicitly shows all 4 factors');
});

test('ultimatum works both Player -> CPU (accept/refuse -> Casus Belli) and CPU -> Player', () => {
  let camp = createNewCampaign(ALL_STATES, 'ww2', 'germania');
  camp.nations['germania'].politicalPower = 200;
  const estMicro = calculateUltimatumAcceptance(
    camp.nations['germania'],
    camp.nations['lussemburgo'],
    'territorio',
    'normale'
  );
  const estEqual = calculateUltimatumAcceptance(
    camp.nations['germania'],
    camp.nations['francia'],
    'territorio',
    'normale'
  );
  assert.ok(
    estMicro.chance > estEqual.chance && estMicro.chance >= 20 && estMicro.chance <= 68,
    `Superpower ultimatum to microstate must be higher than vs equal power yet capped realistically (got micro=${estMicro.chance}%, equal=${estEqual.chance}%)`
  );
  assert.ok(
    estEqual.chance <= 18,
    `Ultimatum against major peer power must be strongly resisted (got ${estEqual.chance}%)`
  );

  // Force CPU refusal (rng = 0.99) -> grants immediate Casus Belli
  camp = sendPlayerUltimatum(camp, 'austria', 'territorio');
  assert.equal(camp.ultimatums.length, 1);
  for (let i = 0; i < 4; i += 1) {
    camp = advanceCampaignDay(camp, () => 0.99);
  }
  assert.equal(camp.ultimatums[0].status, 'rejected');
  assert.ok((camp.nations['germania'].casusBelliTargets['austria'] ?? 0) > 0);

  // Declaring war now succeeds immediately thanks to refused ultimatum Casus Belli
  camp = declareWar(camp, 'germania', 'austria');
  assert.equal(camp.wars.length, 1);

  // Incoming CPU ultimatum to player: refusing opens immediate war
  camp.pendingIncomingUltimatum = {
    id: 'ult_test_cpu',
    senderSlug: 'francia',
    targetSlug: 'germania',
    demandType: 'territorio',
    daysRemaining: 1,
    acceptanceChance: 50,
    status: 'pending',
    factors: [],
    createdDay: camp.dayIndex,
  };
  camp = respondToIncomingUltimatum(camp, false);
  assert.equal(camp.pendingIncomingUltimatum, null);
  assert.equal(camp.wars.length, 2, 'Refusing CPU ultimatum must immediately start war');
});

test('political consensus, conscription law %, mobilization, focus completion and division recruitment work end-to-end', () => {
  let camp = createNewCampaign(ALL_STATES, 'ww2', 'italia');
  camp.nations['italia'].politicalPower = 500;
  camp.nations['italia'].warSupport = 65;

  // Start Root Focus & Military Tech Tier 1
  camp = startFocus(camp, 'pol_root');
  camp = startResearch(camp, 'tech_mil_1');
  assert.ok(camp.nations['italia'].activeFocus);
  assert.equal(camp.nations['italia'].activeResearch.length, 1);

  // Boost a rival ideology & trigger propaganda
  const beforeRuling = camp.nations['italia'].ideologySupport[camp.nations['italia'].rulingIdeology] ?? 0;
  camp = performPoliticalAction(camp, 'propaganda_ruling');
  const afterRuling = camp.nations['italia'].ideologySupport[camp.nations['italia'].rulingIdeology] ?? 0;
  assert.ok(afterRuling > beforeRuling, 'Propaganda increases ruling ideology consensus');

  // Upgrade Conscription Law to 10% (Servizio Obbligatorio)
  const beforeTarget = computeRecruitableManpower(camp.nations['italia']).targetRate;
  camp = changeConscriptionLaw(camp, 'service_by_requirement');
  assert.equal(camp.nations['italia'].conscriptionLaw, 'service_by_requirement');
  const afterTarget = computeRecruitableManpower(camp.nations['italia']).targetRate;
  assert.ok(afterTarget > beforeTarget, 'Conscription law raises recruitable manpower %');

  // Start war justification on Grecia
  camp = startWarJustification(camp, 'grecia');
  assert.equal(camp.nations['italia'].justificationsSent.length, 1);

  // Advance 40 days: root focus (35d) completes, mobilization advances, justification ticks down
  const startMob = camp.nations['italia'].mobilizedRate;
  for (let i = 0; i < 40; i += 1) {
    camp = advanceCampaignDay(camp, () => 0.99);
    if (camp.activeStoryEvent) {
      camp = resolveIdeologyStoryChoice(camp, camp.activeStoryEvent.choices[0].id);
    }
  }
  assert.ok(camp.nations['italia'].completedFocusIds.includes('pol_root'));
  assert.ok(camp.nations['italia'].mobilizedRate > startMob);

  // Recruit a division
  const divsBefore = camp.nations['italia'].divisions;
  camp = recruitDivision(camp);
  assert.equal(camp.nations['italia'].divisions, divsBefore + 1);
});

test('WW1 starts in 1911, WW2 starts in 1936 with unified Yugoslavia (excl. Albania & Greece) and unified French Africa', () => {
  const ww1 = createNewCampaign(ALL_STATES, 'ww1', 'italia');
  const ww2 = createNewCampaign(ALL_STATES, 'ww2', 'italia');
  const mod = createNewCampaign(ALL_STATES, 'modern', 'italia');

  // 3 years earlier for WW1 (1914 -> 1911) and WW2 (1939 -> 1936)
  assert.equal(ww1.startYear, 1911);
  assert.equal(ww2.startYear, 1936);
  assert.equal(mod.startYear, 2025);

  // WW2 Yugoslavia unified (all South-Slav Adriatic nations), Albania & Greece independent!
  assert.ok(ww2.nations['jugoslavia'], 'WW2 must have unified Regno di Jugoslavia');
  assert.equal(ww2.nations['croazia'], undefined, 'Croatia must be unified into Yugoslavia in 1936');
  assert.equal(ww2.nations['serbia'], undefined, 'Serbia must be unified into Yugoslavia in 1936');
  assert.equal(ww2.nations['slovenia'], undefined, 'Slovenia must be unified into Yugoslavia in 1936');
  assert.equal(ww2.nations['bosnia-ed-erzegovina'], undefined, 'Bosnia must be unified into Yugoslavia in 1936');
  assert.equal(ww2.nations['montenegro'], undefined, 'Montenegro must be unified into Yugoslavia in 1936');
  assert.ok(ww2.nations['albania'], 'Albania must remain independent in 1936');
  assert.ok(ww2.nations['grecia'], 'Greece must remain independent in 1936');

  // Unified French North & Sub-Saharan Africa as a dedicated colonial puppet of France in WW1 and WW2
  assert.equal(ww2.nations['algeria'], undefined, 'French North Africa must be unified into Africa Francese in 1936');
  assert.equal(ww2.nations['mali'], undefined, 'French West Africa must be unified into Africa Francese in 1936');
  assert.equal(ww2.nations['ciad'], undefined, 'French Equatorial Africa must be unified into Africa Francese in 1936');
  assert.ok(ww2.nations['africa-francese'], 'Africa Francese must exist as a unified colonial state in 1936');
  assert.equal(ww2.nations['africa-francese'].puppetOf, 'francia', 'Africa Francese must be a puppet of Francia');
  const frAfricaProvsWw2 = Object.values(ww2.provinces).filter((p) => p.ownerSlug === 'africa-francese');
  assert.ok(frAfricaProvsWw2.length >= 12, 'Africa Francese must control unified North & Sub-Saharan French Africa tiles');
  assert.ok(
    frAfricaProvsWw2.some((p) => p.name.includes('Algeri')) &&
      frAfricaProvsWw2.some((p) => p.name.includes('Dakar')),
    'Africa Francese provinces include both North Africa (Algeri) and Sub-Saharan French Africa (Dakar)'
  );

  // Modern era preserves all 197 independent modern nations
  assert.equal(Object.keys(mod.nations).length, 197);
});

test('physical troops march across land provinces, conquer tiles on entry, and trigger token-based Peace Conference', () => {
  let camp = createNewCampaign(ALL_STATES, 'ww2', 'italia');
  // Declare war on Albania (direct Adriatic crossing neighbor) and invite Yugoslavia as co-belligerent ally
  camp = declareWar(camp, 'italia', 'albania', true);
  assert.equal(camp.wars.length, 1);

  // Make Yugoslavia friendly so we can test shared multi-victor war contribution tokens!
  camp.nations['jugoslavia'].relationsWithPlayer = 60;
  camp = callAllyIntoWar(camp, camp.wars[0].id, 'jugoslavia');
  assert.ok(camp.wars[0].attackers.includes('jugoslavia'));

  // Find a player army and an Albanian province; verify BFS pathfinding & manual move order
  const italianArmy = camp.armies.find((a) => a.ownerSlug === 'italia')!;
  const albProvs = Object.values(camp.provinces).filter((p) => p.ownerSlug === 'albania');
  assert.ok(albProvs.length >= 2, 'Albania has land provinces');
  const path = findProvincePath(camp, 'italia', italianArmy.provinceId, albProvs[0].id);
  assert.ok(path.length >= 1, 'Italian army has a valid province path to Albania');

  camp = orderArmyMove(camp, italianArmy.id, albProvs[0].id);
  camp = orderAllPlayerArmiesAdvance(camp);

  // Advance days until troops march into Albania, conquer provinces, and trigger Peace Conference
  let tileConquered = false;
  for (let d = 0; d < 120; d += 1) {
    camp = advanceCampaignDay(camp, () => 0.45);
    if (camp.activeStoryEvent) {
      camp = resolveIdeologyStoryChoice(camp, camp.activeStoryEvent.choices[0].id);
    }
    if (albProvs.some((ap) => camp.provinces[ap.id]?.controllerSlug !== 'albania')) {
      tileConquered = true;
    }
    if (camp.peaceConference) break;
  }

  assert.equal(tileConquered, true, 'Passing over enemy land province during war must conquer it');
  assert.ok(camp.peaceConference, 'Capitulation of Albania must open the interactive Peace Conference');

  const conf = camp.peaceConference!;
  assert.equal(conf.winners.length, 2, 'Both Italia and co-belligerent Jugoslavia participate in Peace Conference');
  const pctSum = conf.winners.reduce((s, w) => s + w.contributionPct, 0);
  assert.equal(pctSum, 100, 'War contribution percentages sum to 100%');

  // Player spends Peace Tokens (proportional to War Contribution %) to claim an affordable province
  const playerPart = conf.winners.find((w) => w.isPlayer)!;
  const playerBefore = playerPart.remainingTokens;
  const affordableProv = albProvs
    .slice()
    .sort((a, b) => a.victoryPoints - b.victoryPoints)
    .find((p) => {
      const meta = conf.provinceCosts[p.id];
      const cost =
        meta && meta.occupiedBySlug === 'italia'
          ? Math.max(12, Math.round(meta.baseCost * 0.75))
          : (meta?.baseCost ?? 30);
      return cost <= playerBefore;
    });
  assert.ok(affordableProv, 'Player must be able to afford at least one province with their War Contribution tokens');

  camp = togglePeaceProvinceDemand(camp, affordableProv!.id);
  const playerAfter = camp.peaceConference!.winners.find((w) => w.isPlayer)!.remainingTokens;
  assert.ok(playerAfter < playerBefore, 'Claiming a province deducts Peace Conference tokens');

  // Run CPU ally round & sign Peace Treaty
  camp = runCpuPeaceConferenceTurn(camp);
  camp = finalizePeaceConference(camp);

  assert.equal(camp.peaceConference, null, 'Peace Conference closes after signing treaty');
  assert.equal(camp.wars.length, 0, 'War ends after signing Peace Treaty');
  assert.equal(
    camp.provinces[affordableProv!.id].ownerSlug,
    'italia',
    'Claimed province permanently transfers ownership to Italia on the map!'
  );
});

test('WW2 replaces Israele with Mandato di Palestina as a British puppet whose overlord defends it automatically', () => {
  const ww2 = createNewCampaign(ALL_STATES, 'ww2', 'italia');
  const mod = createNewCampaign(ALL_STATES, 'modern', 'italia');

  assert.equal(ww2.nations['israele'], undefined, 'Israele must not exist in WW2 (1936)');
  assert.ok(ww2.nations['mandato-di-palestina'], 'Mandato di Palestina must exist in WW2 (1936)');
  assert.equal(
    ww2.nations['mandato-di-palestina'].puppetOf,
    'regno-unito',
    'Mandato di Palestina must be a British puppet in WW2'
  );
  const palProvs = Object.values(ww2.provinces).filter(
    (p) => p.ownerSlug === 'mandato-di-palestina'
  );
  assert.ok(palProvs.length >= 2, 'Mandato di Palestina has dedicated Levant map provinces');

  // Attacking Mandato di Palestina automatically calls Impero Britannico (regno-unito) into war!
  const atWarState = declareWar(ww2, 'italia', 'mandato-di-palestina', true);
  assert.equal(atWarState.wars.length, 1);
  assert.ok(
    atWarState.wars[0].defenders.includes('regno-unito'),
    'British Empire automatically joins defensively when its puppet Mandato di Palestina is attacked'
  );

  // Modern era still has independent Israele
  assert.ok(mod.nations['israele'], 'Israele must exist in Modern era');
});

test('every nation has proportional territoryValuePct summing to 100% and small nations resist losing 1 tile', () => {
  const ww2 = createNewCampaign(ALL_STATES, 'ww2', 'italia');
  const mod = createNewCampaign(ALL_STATES, 'modern', 'ucraina');

  // Verify exact 100% sum per nation across the entire WW2 map
  const sumByOwner: Record<string, number> = {};
  for (const p of Object.values(ww2.provinces)) {
    sumByOwner[p.ownerSlug] = (sumByOwner[p.ownerSlug] ?? 0) + p.territoryValuePct;
  }
  for (const [slug, sum] of Object.entries(sumByOwner)) {
    assert.equal(sum, 100, `Nation ${slug} territorial values must sum to exactly 100% (got ${sum})`);
  }

  // Finer tile subdivision check + Andorra presence
  const countOwned = (state: typeof ww2, slug: string) =>
    Object.values(state.provinces).filter((p) => p.ownerSlug === slug).length;

  assert.ok(countOwned(ww2, 'italia') >= 11, 'Italia should have finer subdivided tiles (>= 11)');
  assert.ok(countOwned(ww2, 'jugoslavia') >= 9, 'Jugoslavia should have finer subdivided tiles (>= 9)');
  assert.ok(countOwned(ww2, 'francia') >= 9, 'Francia metropolitana should have finer tiles (>= 9)');
  assert.ok(countOwned(ww2, 'africa-francese') >= 12, 'Africa Francese should have finer tiles (>= 12)');
  assert.ok(countOwned(mod, 'ucraina') >= 6, 'Ucraina should have finer subdivided tiles (>= 6)');
  assert.equal(countOwned(ww2, 'andorra'), 1, 'Andorra must exist as a distinct clickable tile');

  // Small nation capitulation fairness: Albania (3 tiles) must NOT capitulate after losing only 1 tile (even capital!)
  const albProvs = Object.values(ww2.provinces).filter((p) => p.ownerSlug === 'albania');
  assert.ok(albProvs.length >= 3, 'Albania should have 3 subdivided provinces');
  const capProv = albProvs.find((p) => p.isCapital) ?? albProvs[0];

  const afterOneTile = { ...ww2.provinces };
  afterOneTile[capProv.id] = { ...capProv, controllerSlug: 'italia' };
  const status1 = computeNationCapitulationStatus('albania', afterOneTile);
  assert.equal(
    status1.isCapitulated,
    false,
    'Small 3-tile nation must NOT capitulate after losing just 1 tile'
  );

  // Losing all 3 tiles DOES capitulate Albania
  const afterAllTiles = { ...ww2.provinces };
  for (const p of albProvs) {
    afterAllTiles[p.id] = { ...p, controllerSlug: 'italia' };
  }
  const statusAll = computeNationCapitulationStatus('albania', afterAllTiles);
  assert.equal(statusAll.isCapitulated, true, 'Occupying all tiles capitulates the small nation');
});

test('CPU ultimatums are rare and geopolitically sensible (never Russia -> North Korea, yes Russia -> Ukraine)', () => {
  const modUa = createNewCampaign(ALL_STATES, 'modern', 'ucraina');
  const modKp = createNewCampaign(ALL_STATES, 'modern', 'corea-del-nord');
  const modEs = createNewCampaign(ALL_STATES, 'modern', 'spagna');
  const ww2Pl = createNewCampaign(ALL_STATES, 'ww2', 'polonia');

  // Russia NEVER sends ultimatum to North Korea, DOES make sense against Ukraine
  assert.equal(
    canCpuSendUltimatumTo(modKp, modKp.nations['russia'], modKp.nations['corea-del-nord']),
    false,
    'Russia must NEVER send a CPU ultimatum to North Korea'
  );
  assert.equal(
    canCpuSendUltimatumTo(modUa, modUa.nations['russia'], modUa.nations['ucraina']),
    true,
    'Russia -> Ukraine is a valid geopolitical flashpoint for CPU ultimatums'
  );

  // EU/NATO allies & neutral microstates are protected
  assert.equal(
    canCpuSendUltimatumTo(modEs, modEs.nations['francia'], modEs.nations['spagna']),
    false,
    'Democratic EU/NATO allies Francia and Spagna must never ultimatum each other'
  );
  assert.equal(
    canCpuSendUltimatumTo(modEs, modEs.nations['spagna'], modEs.nations['andorra']),
    false,
    'Spagna must not send random ultimatums to microstate Andorra'
  );

  // WW2 partnerships & puppets respected while historical flashpoints work
  assert.equal(
    canCpuSendUltimatumTo(ww2Pl, ww2Pl.nations['germania'], ww2Pl.nations['italia']),
    false,
    'WW2 Germany and Italy do not ultimatum each other'
  );
  assert.equal(
    canCpuSendUltimatumTo(ww2Pl, ww2Pl.nations['regno-unito'], ww2Pl.nations['mandato-di-palestina']),
    false,
    'Overlord UK must not send an ultimatum to its own puppet Mandato di Palestina'
  );
  assert.equal(
    canCpuSendUltimatumTo(ww2Pl, ww2Pl.nations['germania'], ww2Pl.nations['polonia']),
    true,
    'WW2 Germany -> Poland is a valid historical flashpoint'
  );

  // Rarity check: no incoming CPU ultimatum in first 64 days even with favorable rng
  let sim = createNewCampaign(ALL_STATES, 'modern', 'ucraina');
  for (let d = 0; d < 64; d += 1) {
    sim = advanceCampaignDay(sim, () => 0.01);
  }
  assert.equal(sim.pendingIncomingUltimatum, null, 'CPU ultimatums should not spam early game');
});

test('WW1 and WW2 feature colonial puppet states across Africa and global empires with overlord defense', () => {
  const ww1 = createNewCampaign(ALL_STATES, 'ww1', 'italia', 'world');
  const ww2 = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'world');

  // African & global colonial puppets in WW2
  const expectedWw2Puppets: Array<[string, string, number]> = [
    ['congo-belga', 'belgio', 4],
    ['angola-portoghese', 'portogallo', 3],
    ['mozambico-portoghese', 'portogallo', 3],
    ['africa-francese', 'francia', 12],
    ['africa-britannica', 'regno-unito', 8],
    ['egitto-britannico', 'regno-unito', 5],
    ['sudafrica', 'regno-unito', 3],
    ['africa-italiana', 'italia', 4],
    ['africa-spagnola', 'spagna', 1],
    ['raj-britannico', 'regno-unito', 6],
    ['indocina-francese', 'francia', 4],
    ['indie-orientali-olandesi', 'paesi-bassi', 4],
    ['corea-giapponese', 'giappone', 2],
    ['mandato-di-siria', 'francia', 2],
    ['mandato-di-palestina', 'regno-unito', 2],
  ];

  for (const [slug, overlord, minProvs] of expectedWw2Puppets) {
    const nation = ww2.nations[slug];
    assert.ok(nation, `WW2 must include colonial puppet ${slug}`);
    assert.equal(nation.puppetOf, overlord, `WW2 ${slug} must be a puppet of ${overlord}`);
    const count = Object.values(ww2.provinces).filter((p) => p.ownerSlug === slug).length;
    assert.ok(count >= minProvs, `WW2 ${slug} must own at least ${minProvs} tiles (got ${count})`);
  }

  // WW1 also includes German Colonial Africa as a puppet of Impero Tedesco
  assert.ok(ww1.nations['africa-tedesca'], 'WW1 must include Africa Coloniale Tedesca');
  assert.equal(ww1.nations['africa-tedesca'].puppetOf, 'germania');
  assert.ok(ww1.nations['congo-belga']?.puppetOf === 'belgio');
  assert.ok(ww1.nations['angola-portoghese']?.puppetOf === 'portogallo');
  assert.ok(ww1.nations['mozambico-portoghese']?.puppetOf === 'portogallo');

  // Attacking Congo Belga in world mode automatically drags Belgio in defensively
  const congoWar = declareWar(ww2, 'italia', 'congo-belga', true);
  assert.equal(congoWar.wars.length, 1);
  assert.ok(
    congoWar.wars[0].defenders.includes('belgio'),
    'Belgio must automatically defend its colonial puppet Congo Belga'
  );
});

test('all 7 regional theater modes work across all 3 eras with exact filtering and 100% territory shares', () => {
  const eras: EraId[] = ['ww1', 'ww2', 'modern'];
  const theaters: TheaterId[] = THEATER_OPTIONS.map((t) => t.id);

  for (const era of eras) {
    for (const theater of theaters) {
      const camp = createNewCampaign(ALL_STATES, era, '', theater);
      assert.equal(camp.theater, theater);
      assert.ok(
        Object.keys(camp.nations).length >= 5,
        `${era}/${theater} must have playable nations (got ${Object.keys(camp.nations).length})`
      );
      assert.ok(camp.nations[camp.playerSlug], `${era}/${theater} must have valid playerSlug`);
      assert.ok(camp.armies.length > 0, `${era}/${theater} must spawn armies`);

      // Verify every nation in this theater sums to 100% territoryValuePct
      const sums: Record<string, number> = {};
      for (const p of Object.values(camp.provinces)) {
        sums[p.ownerSlug] = (sums[p.ownerSlug] ?? 0) + p.territoryValuePct;
      }
      for (const [slug, total] of Object.entries(sums)) {
        assert.equal(total, 100, `${era}/${theater} nation ${slug} territory sum must be 100% (got ${total})`);
      }
    }
  }

  // Spot-check theater membership boundaries
  const euWw2 = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia');
  assert.ok(euWw2.nations['italia'] && euWw2.nations['russia'] && euWw2.nations['turchia']);
  assert.equal(euWw2.nations['stati-uniti'], undefined);
  assert.equal(euWw2.nations['congo-belga'], undefined);

  const afWw2 = createNewCampaign(ALL_STATES, 'ww2', 'congo-belga', 'africa');
  assert.ok(afWw2.nations['congo-belga'] && afWw2.nations['angola-portoghese'] && afWw2.nations['mozambico-portoghese']);
  assert.ok(afWw2.nations['africa-francese'] && afWw2.nations['africa-britannica'] && afWw2.nations['etiopia']);
  assert.equal(afWw2.nations['francia'], undefined, 'Metropolitan France must not appear in Africa-only theater');
  assert.equal(afWw2.nations['congo-belga'].puppetOverlordName, 'Belgio');

  const afMod = createNewCampaign(ALL_STATES, 'modern', 'egitto', 'africa');
  assert.ok(Object.keys(afMod.nations).length >= 50, 'Modern Africa theater must include all African nations');
  assert.equal(afMod.nations['italia'], undefined);

  const naMod = createNewCampaign(ALL_STATES, 'modern', 'stati-uniti', 'nord_america');
  assert.ok(naMod.nations['stati-uniti'] && naMod.nations['canada'] && naMod.nations['messico']);
  assert.equal(naMod.nations['brasile'], undefined);

  const saWw2 = createNewCampaign(ALL_STATES, 'ww2', 'brasile', 'sud_america');
  assert.ok(saWw2.nations['brasile'] && saWw2.nations['argentina'] && saWw2.nations['guiana-britannica']);
  assert.equal(saWw2.nations['stati-uniti'], undefined);

  const asWw2 = createNewCampaign(ALL_STATES, 'ww2', 'giappone', 'asia');
  assert.ok(asWw2.nations['giappone'] && asWw2.nations['cina'] && asWw2.nations['raj-britannico'] && asWw2.nations['indocina-francese']);
  assert.equal(asWw2.nations['italia'], undefined);

  const meWw2 = createNewCampaign(ALL_STATES, 'ww2', 'iran', 'medio_oriente');
  assert.ok(meWw2.nations['iran'] && meWw2.nations['turchia'] && meWw2.nations['mandato-di-palestina'] && meWw2.nations['mandato-di-siria']);
  assert.equal(meWw2.nations['giappone'], undefined);
});

test('all 42 political sub-ideologies (Communism, Fascism, Nazism, Democracy, Theology, Monarchy/Anarchism) are playable and affect simulation', () => {
  // Catalog coverage across all 6 macro groups
  assert.ok(SUB_IDEOLOGIES.length >= 40, `Must provide at least 40 sub-ideologies (got ${SUB_IDEOLOGIES.length})`);
  for (const group of MACRO_GROUP_ORDER) {
    const count = SUB_IDEOLOGIES.filter((s) => s.macroGroup === group).length;
    assert.ok(count >= 5, `Macro group ${group} must have at least 5 distinct variants (got ${count})`);
  }

  // Historical initial sub-ideologies
  const ww2 = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'world');
  const mod = createNewCampaign(ALL_STATES, 'modern', 'italia', 'world');
  assert.equal(ww2.nations['germania'].subIdeology, 'nazionalsocialismo');
  assert.equal(ww2.nations['russia'].subIdeology, 'stalinismo');
  assert.equal(ww2.nations['italia'].subIdeology, 'fascismo_classico');
  assert.equal(ww2.nations['portogallo'].subIdeology, 'stato_novo');
  assert.equal(ww2.nations['giappone'].subIdeology, 'militarismo_imperiale');
  assert.equal(mod.nations['iran'].subIdeology, 'teocrazia_islamica_sciita');
  assert.equal(mod.nations['citta-del-vaticano'].subIdeology, 'teocrazia_cattolica');
  assert.equal(mod.nations['svizzera'].subIdeology, 'democrazia_diretta');
  assert.equal(mod.nations['corea-del-nord'].subIdeology, 'juche');

  // Player can proclaim ANY variant live (e.g. Trotzkismo -> Teocrazia Cattolica -> Strasserismo -> Democrazia Diretta)
  let sim = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia');
  sim.nations['italia'].politicalPower = 500;

  sim = adoptSubIdeology(sim, 'trotzkismo');
  assert.equal(sim.nations['italia'].subIdeology, 'trotzkismo');
  assert.equal(sim.nations['italia'].rulingIdeology, 'comunismo');

  sim = adoptSubIdeology(sim, 'teocrazia_cattolica');
  assert.equal(sim.nations['italia'].subIdeology, 'teocrazia_cattolica');
  assert.equal(sim.nations['italia'].rulingIdeology, 'cristianesimo_politico');

  sim = adoptSubIdeology(sim, 'strasserismo');
  assert.equal(sim.nations['italia'].subIdeology, 'strasserismo');
  const strasserDays = calculateWarJustification(sim.nations['italia'], sim.nations['francia']).daysTotal;

  sim = adoptSubIdeology(sim, 'democrazia_ecologista');
  assert.equal(sim.nations['italia'].subIdeology, 'democrazia_ecologista');
  const greenDays = calculateWarJustification(sim.nations['italia'], sim.nations['francia']).daysTotal;
  assert.ok(strasserDays < greenDays, 'Strasserismo must justify war much faster than Democrazia Ecologista');
});

test('regional theater maps project at enlarged full-viewport scale (2x to 5x larger than global map)', () => {
  const regionalTheaters: TheaterId[] = [
    'europa_eurasia',
    'nord_america',
    'sud_america',
    'asia',
    'medio_oriente',
    'africa',
  ];
  for (const theater of regionalTheaters) {
    const scale = getTheaterProjectionScale(theater);
    assert.ok(scale.linearScale >= 2.1, `${theater} linear map scale must be >= 2.1x larger (got ${scale.linearScale.toFixed(2)})`);
    assert.ok(scale.areaScale >= 4.5, `${theater} map area scale must be >= 4.5x larger (got ${scale.areaScale.toFixed(2)})`);
  }

  // Verify Africa regional map spans nearly full 600px vertical viewport (north to south)
  const af = createNewCampaign(ALL_STATES, 'ww2', 'congo-belga', 'africa');
  const ys = Object.values(af.provinces).map((p) => p.center[1]);
  const spanY = Math.max(...ys) - Math.min(...ys);
  assert.ok(spanY >= 380, `Africa enlarged theater map must span >= 380px vertically on 600px canvas (got ${spanY.toFixed(1)})`);
});

test('French Guiana is removed from France in Europa & Eurasia and present in Sud America across all 3 eras', () => {
  const eras: EraId[] = ['ww1', 'ww2', 'modern'];

  for (const era of eras) {
    // 1. Europa & Eurasia: France must NOT own any South American French Guiana tiles (all France tiles stay in Europe viewport)
    const eu = createNewCampaign(ALL_STATES, era, 'francia', 'europa_eurasia');
    assert.equal(
      eu.nations['guyana-francese'],
      undefined,
      `${era} europa_eurasia must NOT include guyana-francese`
    );
    const frProvsEu = Object.values(eu.provinces).filter((p) => p.ownerSlug === 'francia');
    assert.ok(frProvsEu.length >= 6, `${era} europa_eurasia France must still have metropolitan provinces`);
    for (const p of frProvsEu) {
      assert.ok(
        p.center[0] >= 0 && p.center[0] <= 420 && p.center[1] >= 120 && p.center[1] <= 580,
        `${era} europa_eurasia France province "${p.name}" must lie inside Metropolitan Europe, not South America (center=${p.center[0].toFixed(1)},${p.center[1].toFixed(1)})`
      );
      assert.ok(
        !p.name.toLowerCase().includes('guyana') && !p.name.toLowerCase().includes('caienna'),
        `${era} europa_eurasia France must not have any French Guiana tile (found ${p.name})`
      );
    }

    // 2. Sud America: Guyana Francese MUST exist with real South American provinces & Caienna capital
    const sa = createNewCampaign(ALL_STATES, era, 'guyana-francese', 'sud_america');
    const gf = sa.nations['guyana-francese'];
    assert.ok(gf, `${era} sud_america must include guyana-francese`);
    assert.equal(gf.capital, 'Caienna');
    assert.equal(sa.nations['francia'], undefined, `${era} sud_america must not include metropolitan France`);
    const gfProvs = Object.values(sa.provinces).filter((p) => p.ownerSlug === 'guyana-francese');
    assert.ok(gfProvs.length >= 2, `${era} sud_america guyana-francese must have >= 2 provinces (got ${gfProvs.length})`);
    for (const p of gfProvs) {
      assert.ok(
        p.center[0] >= 350 && p.center[0] <= 980 && p.center[1] >= 20 && p.center[1] <= 240,
        `${era} sud_america guyana-francese tile must lie in northern South America canvas band (center=${p.center[0].toFixed(1)},${p.center[1].toFixed(1)})`
      );
    }
    const gfPctSum = gfProvs.reduce((acc, p) => acc + p.territoryValuePct, 0);
    assert.equal(gfPctSum, 100, `${era} sud_america guyana-francese territoryValuePct must sum to 100%`);
  }
});

test('createCustomCampaign supports custom continents, custom nation names, custom SVG flags, new nations, and redrawn borders', () => {
  // Build a base preview in Europa + Africa (WW2) to grab real province IDs for border painting
  const basePreview = createCustomCampaign(ALL_STATES, {
    era: 'ww2',
    continents: ['europa_eurasia', 'africa'],
    playerSlug: 'italia',
    nationOverrides: {},
    provinceOwners: {},
  });

  assert.equal(basePreview.theater, 'custom');
  assert.deepEqual(basePreview.customContinents, ['europa_eurasia', 'africa']);
  assert.ok(basePreview.nations['italia'], 'Italia must exist in Europa + Africa custom game');
  assert.ok(basePreview.nations['egitto-britannico'], 'Africa nations must exist in Europa + Africa custom game');
  assert.equal(basePreview.nations['brasile'], undefined, 'Sud America nations must be excluded');
  assert.equal(basePreview.nations['stati-uniti'], undefined, 'Nord America nations must be excluded');

  // Verify France has NO French Guiana in Europa + Africa custom mode (since sud_america is not selected)
  const frBaseProvs = Object.values(basePreview.provinces).filter((p) => p.ownerSlug === 'francia');
  for (const p of frBaseProvs) {
    assert.ok(
      p.center[0] >= 0 && p.center[1] <= 320,
      `France must not include French Guiana when sud_america is unselected (center=${p.center[0].toFixed(1)},${p.center[1].toFixed(1)})`
    );
  }

  // Pick 3 French provinces to paint onto Italia, and 2 Spanish provinces for a brand-new custom nation
  const frProvIds = frBaseProvs.slice(0, 3).map((p) => p.id);
  const esProvIds = Object.values(basePreview.provinces)
    .filter((p) => p.ownerSlug === 'spagna')
    .slice(0, 2)
    .map((p) => p.id);

  assert.equal(frProvIds.length, 3);
  assert.equal(esProvIds.length, 2);

  const provinceOwners: Record<string, string> = {};
  for (const id of frProvIds) provinceOwners[id] = 'italia';
  for (const id of esProvIds) provinceOwners[id] = 'federazione-iberica';

  const customItaliaFlag = {
    pattern: 'nordic_cross' as const,
    primaryColor: '#0B5394',
    secondaryColor: '#F2C94C',
    tertiaryColor: '#B91C1C',
    emblem: 'eagle' as const,
    emblemColor: '#F5F1E6',
  };
  const newNationFlag = {
    pattern: 'diagonal' as const,
    primaryColor: '#7C2D12',
    secondaryColor: '#F59E0B',
    tertiaryColor: '#1E3A8A',
    emblem: 'crown' as const,
    emblemColor: '#FEF3C7',
  };

  const customOverrides = {
    italia: {
      slug: 'italia',
      name: 'Impero Mediterraneo',
      isoCode: 'IMD',
      leaderName: 'Marco Aurelio II',
      mapColor: '#D97706',
      subIdeology: 'fascismo_classico' as const,
      flag: customItaliaFlag,
    },
    'federazione-iberica': {
      slug: 'federazione-iberica',
      isNew: true,
      name: 'Federazione Iberica',
      isoCode: 'FIB',
      leaderName: 'Elena Vega',
      mapColor: '#9333EA',
      subIdeology: 'democrazia_liberale' as const,
      flag: newNationFlag,
    },
  };

  const customCamp = createCustomCampaign(ALL_STATES, {
    era: 'ww2',
    continents: ['europa_eurasia', 'africa'],
    playerSlug: 'italia',
    nationOverrides: customOverrides,
    provinceOwners,
  });

  // Check renamed & restyled player nation
  const imd = customCamp.nations['italia'];
  assert.equal(imd.name, 'Impero Mediterraneo');
  assert.equal(imd.isoCode, 'IMD');
  assert.equal(imd.leaderName, 'Marco Aurelio II');
  assert.equal(imd.mapColor, '#D97706');
  assert.deepEqual(imd.customFlag, customItaliaFlag);

  // Check brand-new custom nation with painted borders
  const fib = customCamp.nations['federazione-iberica'];
  assert.ok(fib, 'Brand-new custom nation federazione-iberica must be created');
  assert.equal(fib.name, 'Federazione Iberica');
  assert.equal(fib.isoCode, 'FIB');
  assert.equal(fib.rulingIdeology, 'liberalismo');
  assert.deepEqual(fib.customFlag, newNationFlag);

  // Also verify playing directly as the brand-new custom nation generates a full Focus Tree
  const fibPlayerCamp = createCustomCampaign(ALL_STATES, {
    era: 'ww2',
    continents: ['europa_eurasia', 'africa'],
    playerSlug: 'federazione-iberica',
    nationOverrides: customOverrides,
    provinceOwners,
  });
  assert.equal(fibPlayerCamp.playerSlug, 'federazione-iberica');
  assert.ok(
    fibPlayerCamp.playerFocusTree.length >= 6,
    'Brand-new custom nation must receive a playable Focus Tree'
  );

  // Verify painted province transfers & 100% territory value rebalancing across ALL nations
  for (const id of frProvIds) {
    assert.equal(customCamp.provinces[id].ownerSlug, 'italia', 'Painted French province must belong to Impero Mediterraneo');
  }
  for (const id of esProvIds) {
    assert.equal(
      customCamp.provinces[id].ownerSlug,
      'federazione-iberica',
      'Painted Spanish province must belong to Federazione Iberica'
    );
  }

  const pctSums: Record<string, number> = {};
  const capCounts: Record<string, number> = {};
  for (const p of Object.values(customCamp.provinces)) {
    pctSums[p.ownerSlug] = (pctSums[p.ownerSlug] ?? 0) + p.territoryValuePct;
    if (p.isCapital) capCounts[p.ownerSlug] = (capCounts[p.ownerSlug] ?? 0) + 1;
  }
  for (const [slug, sum] of Object.entries(pctSums)) {
    assert.equal(sum, 100, `Custom campaign nation ${slug} territoryValuePct must sum to 100% (got ${sum})`);
    assert.equal(capCounts[slug], 1, `Custom campaign nation ${slug} must have exactly 1 capital`);
  }

  // Ensure armies spawn for both player and newly created custom nation
  assert.ok(customCamp.armies.some((a) => a.ownerSlug === 'italia'), 'Player nation must have armies');
  assert.ok(
    customCamp.armies.some((a) => a.ownerSlug === 'federazione-iberica'),
    'Newly painted custom nation must spawn armies'
  );
});

test('real flags resolve with 100% coverage across all 197 modern nations and all WW1/WW2 empires & colonies', () => {
  // 1. All 197 modern states resolve to real ISO-2 official flags (zero fallbacks)
  for (const st of ALL_STATES) {
    const res = resolveNationFlagSource(st.slug, st.isoCode, 'modern');
    assert.equal(
      res.kind,
      'iso',
      `Modern state ${st.slug} (${st.isoCode}) must resolve to a real official ISO-2 flag`
    );
  }

  // 2. All WW1 and WW2 playable polities (including every colonial puppet & mandate) resolve to real historical or ISO flags
  for (const era of ['ww1', 'ww2'] as const) {
    const states = buildPlayableStatesForEra(ALL_STATES, era);
    for (const st of states) {
      const res = resolveNationFlagSource(st.slug, st.isoCode, era);
      assert.notEqual(
        res.kind,
        'fallback',
        `${era} polity ${st.slug} (${st.isoCode}) must never fall back to a plain ISO code box`
      );
    }
  }

  // 3. Key historical era transitions produce distinct authentic era flags
  assert.deepEqual(resolveNationFlagSource('italia', 'IT', 'ww1').kind, 'historical');
  assert.deepEqual(resolveNationFlagSource('italia', 'IT', 'modern'), { kind: 'iso', iso2: 'IT', label: 'IT' });

  const deWw1 = resolveNationFlagSource('germania', 'DE', 'ww1');
  const deWw2 = resolveNationFlagSource('germania', 'DE', 'ww2');
  const deMod = resolveNationFlagSource('germania', 'DE', 'modern');
  assert.equal(deWw1.kind === 'historical' && deWw1.historicalId, 'german_empire');
  assert.equal(deWw2.kind === 'historical' && deWw2.historicalId, 'germany_1936');
  assert.equal(deMod.kind === 'iso' && deMod.iso2, 'DE');

  const ruWw1 = resolveNationFlagSource('russia', 'RUS', 'ww1');
  const ruWw2 = resolveNationFlagSource('russia', 'SOV', 'ww2');
  const ruMod = resolveNationFlagSource('russia', 'RU', 'modern');
  assert.equal(ruWw1.kind === 'historical' && ruWw1.historicalId, 'russian_empire');
  assert.equal(ruWw2.kind === 'historical' && ruWw2.historicalId, 'soviet_union');
  assert.equal(ruMod.kind === 'iso' && ruMod.iso2, 'RU');

  const cnWw1 = resolveNationFlagSource('cina', 'CN', 'ww1');
  const cnWw2 = resolveNationFlagSource('cina', 'CN', 'ww2');
  assert.equal(cnWw1.kind === 'historical' && cnWw1.historicalId, 'qing_empire');
  assert.equal(cnWw2.kind === 'historical' && cnWw2.historicalId, 'republic_of_china');

  const congoWw2 = resolveNationFlagSource('congo-belga', 'BCG', 'ww2');
  const palWw2 = resolveNationFlagSource('mandato-di-palestina', 'PAL', 'ww2');
  const gfSa = resolveNationFlagSource('guyana-francese', 'GUF', 'modern');
  assert.equal(congoWw2.kind === 'historical' && congoWw2.historicalId, 'belgian_congo');
  assert.equal(palWw2.kind === 'historical' && palWw2.historicalId, 'british_palestine');
  assert.equal(gfSa.kind === 'iso' && gfSa.iso2, 'FR');
});

test('WW2 (1936) Post-Qing China is partitioned into 9 historical factions with real flags, borders, and puppets', () => {
  const expectedFactions = [
    'cina',
    'cina-comunista',
    'manciukuo',
    'shanxi',
    'xibei-san-ma',
    'sinkiang',
    'yunnan',
    'guangxi',
    'tibet',
  ];

  const asiaWw2 = createNewCampaign(ALL_STATES, 'ww2', 'cina', 'asia');
  for (const slug of expectedFactions) {
    const nation = asiaWw2.nations[slug];
    assert.ok(nation, `WW2 Asia must include post-Qing Chinese faction "${slug}"`);
    const provs = Object.values(asiaWw2.provinces).filter((p) => p.ownerSlug === slug);
    assert.ok(provs.length >= 2, `Faction "${slug}" must have at least 2 real geographical provinces (got ${provs.length})`);
    const pctSum = provs.reduce((acc, p) => acc + p.territoryValuePct, 0);
    assert.equal(pctSum, 100, `Faction "${slug}" territory value sum must equal 100%`);
    const flag = resolveNationFlagSource(slug, nation.isoCode, 'ww2');
    assert.equal(flag.kind, 'historical', `Faction "${slug}" must resolve to an authentic historical flag`);
  }

  // Manchukuo is a Japanese puppet, Communist China is Maoist, Tibet is Buddhist Theocracy
  assert.equal(asiaWw2.nations['manciukuo'].puppetOf, 'giappone');
  assert.equal(asiaWw2.nations['cina-comunista'].subIdeology, 'maoismo');
  assert.equal(asiaWw2.nations['tibet'].subIdeology, 'teocrazia_buddhista');

  // Verify internal adjacency across Chinese factions (e.g. Kuomintang China borders Communist China & Guangxi)
  const kmtProvIds = new Set(
    Object.values(asiaWw2.provinces)
      .filter((p) => p.ownerSlug === 'cina')
      .map((p) => p.id)
  );
  const touchesCommunist = Object.values(asiaWw2.provinces).some(
    (p) => p.ownerSlug === 'cina-comunista' && p.neighbors.some((n) => kmtProvIds.has(n))
  );
  assert.ok(touchesCommunist, 'Kuomintang China and Communist China must share direct land province borders');

  // WW1 (1911 Qing Empire) and Modern (2025 PRC) keep China unified without warlord factions
  const asiaWw1 = createNewCampaign(ALL_STATES, 'ww1', 'cina', 'asia');
  assert.ok(asiaWw1.nations['cina']);
  assert.equal(asiaWw1.nations['manciukuo'], undefined);
  assert.equal(asiaWw1.nations['cina-comunista'], undefined);

  const asiaMod = createNewCampaign(ALL_STATES, 'modern', 'cina', 'asia');
  assert.ok(asiaMod.nations['cina']);
  assert.equal(asiaMod.nations['manciukuo'], undefined);
  assert.equal(asiaMod.nations['cina-comunista'], undefined);
});

test('Russia and large states use rich named geographical regions with zero rectangular grid labels', () => {
  const modWorld = createNewCampaign(ALL_STATES, 'modern', 'russia', 'world');

  // Russia must have >= 18 distinct named geographical regions (Mosca, Urali, Siberia, Jacuzia, Kamčatka, etc.)
  const ruProvs = Object.values(modWorld.provinces).filter((p) => p.ownerSlug === 'russia');
  assert.ok(ruProvs.length >= 18, `Russia must have at least 18 geographical regions (got ${ruProvs.length})`);
  const ruNames = ruProvs.map((p) => p.name).join(' | ');
  for (const expectedRegion of ['Mosca', 'Urali', 'Siberia', 'Jacuzia', 'Kamčatka', 'Volga', 'Bajkal']) {
    assert.ok(ruNames.includes(expectedRegion), `Russia regions must include "${expectedRegion}"`);
  }

  // Major & large states must all use curated named geographical regions (no generic Nord-Ovest/Centro grid labels)
  const largeSlugs = [
    'stati-uniti',
    'canada',
    'brasile',
    'argentina',
    'messico',
    'australia',
    'india',
    'cina',
    'kazakistan',
    'arabia-saudita',
    'iran',
    'sudafrica',
  ];
  for (const slug of largeSlugs) {
    const provs = Object.values(modWorld.provinces).filter((p) => p.ownerSlug === slug);
    assert.ok(provs.length >= 6, `${slug} must have >= 6 geographical regions (got ${provs.length})`);
    for (const p of provs) {
      assert.ok(
        !p.name.includes('Nord-Ovest') || slug === 'stati-uniti' || slug === 'canada' || slug === 'argentina' || slug === 'nigeria' || slug === 'somalia',
        `Unexpected generic grid label on ${slug}: ${p.name}`
      );
      assert.ok(!p.name.includes('Centro-Ovest') && !p.name.includes('Centro-Est'), `No grid labels allowed: ${p.name}`);
    }
  }

  // Verify no nation anywhere in the world uses the old rectangular 2x2 / 3x2 / 3x3 grid sector names
  for (const p of Object.values(modWorld.provinces)) {
    assert.ok(
      !p.name.endsWith('Centro-Ovest') && !p.name.endsWith('Centro-Est') && !p.name.endsWith('(Centro)'),
      `Old rectangular grid label leaked on province ${p.id}: ${p.name}`
    );
  }
});

function parseSvgRings(svgPath: string): [number, number][][] {
  const rings: [number, number][][] = [];
  const subpaths = svgPath.match(/M[^Z]+Z/g) ?? [];
  for (const sp of subpaths) {
    const nums = sp.match(/-?\d+(?:\.\d+)?/g);
    if (!nums || nums.length < 6) continue;
    const pts: [number, number][] = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      pts.push([Number(nums[i]), Number(nums[i + 1])]);
    }
    if (pts.length >= 3) rings.push(pts);
  }
  return rings;
}

function pointInRing(pt: [number, number], ring: [number, number][]): boolean {
  let inside = false;
  const [px, py] = pt;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInSvgPath(pt: [number, number], svgPath: string): boolean {
  return parseSvgRings(svgPath).some((r) => pointInRing(pt, r));
}

test('WW1 & WW2 place Spanish Sahara on Atlantic coast south of Morocco while Great Sahara stays French', () => {
  for (const era of ['ww1', 'ww2'] as const) {
    const af = createNewCampaign(ALL_STATES, era, 'africa-francese', 'africa');
    const spProvs = Object.values(af.provinces).filter((p) => p.ownerSlug === 'africa-spagnola');
    const frProvs = Object.values(af.provinces).filter((p) => p.ownerSlug === 'africa-francese');

    assert.ok(spProvs.length >= 2, `${era} Africa Spagnola must have Atlantic Sahara + Equatorial Guinea`);

    // Atlantic coast south of Morocco (Villa Cisneros / Dakhla at -15.4°W, 23.8°N & El Aaiún at -13.0°W, 26.8°N) -> Spanish!
    const rioDeOroCoast = projectMapLonLat(-15.4, 23.8, 'africa');
    const saguiaCoast = projectMapLonLat(-13.0, 26.8, 'africa');
    assert.ok(
      spProvs.some((p) => pointInSvgPath(rioDeOroCoast, p.svgPath)),
      `${era} Atlantic coast of Río de Oro (-15.4, 23.8) must belong to Africa Spagnola`
    );
    assert.ok(
      spProvs.some((p) => pointInSvgPath(saguiaCoast, p.svgPath)),
      `${era} Atlantic coast of Saguia el-Hamra (-13.0, 26.8) must belong to Africa Spagnola`
    );
    assert.ok(
      !frProvs.some((p) => pointInSvgPath(rioDeOroCoast, p.svgPath)),
      `${era} Africa Francese must NOT cut off Spanish Sahara from the Atlantic coast`
    );

    // French Morocco north of 27.66°N (Casablanca -7.5, 33.0) + Great Sahara (Tamanrasset 3.0, 24.0 & Mauritania -12.0, 19.0) -> French!
    const frenchMoroccoPt = projectMapLonLat(-7.5, 32.5, 'africa');
    const greatSaharaPt = projectMapLonLat(3.0, 24.5, 'africa');
    const mauritaniaPt = projectMapLonLat(-12.0, 19.5, 'africa');
    assert.ok(
      frProvs.some((p) => pointInSvgPath(frenchMoroccoPt, p.svgPath)),
      `${era} Morocco north of 27.66°N must belong to Africa Francese`
    );
    assert.ok(
      frProvs.some((p) => pointInSvgPath(greatSaharaPt, p.svgPath)),
      `${era} Great Sahara inland must belong to Africa Francese`
    );
    assert.ok(
      frProvs.some((p) => pointInSvgPath(mauritaniaPt, p.svgPath)),
      `${era} Mauritania Sahara must belong to Africa Francese`
    );
  }
});

test('non-convex half-plane clipping prevents French Africa borders from cutting across Nigeria or Ghana', () => {
  const af = createNewCampaign(ALL_STATES, 'ww2', 'africa-francese', 'africa');
  const frProvs = Object.values(af.provinces).filter((p) => p.ownerSlug === 'africa-francese');
  const ukProvs = Object.values(af.provinces).filter((p) => p.ownerSlug === 'africa-britannica');

  // Verify interior points of Nigeria & Gold Coast lie strictly inside Africa Britannica and NEVER inside any French Africa tile
  const foreignCheckpoints: [string, number, number][] = [
    ['Nigeria Center (Abuja)', 7.5, 9.0],
    ['Nigeria North (Kano)', 8.5, 11.5],
    ['Nigeria South (Lagos)', 5.5, 7.2],
    ['Nigeria East (Maiduguri)', 11.5, 10.5],
    ['Gold Coast (Accra)', -1.2, 7.5],
  ];
  for (const [label, lon, lat] of foreignCheckpoints) {
    const pt = projectMapLonLat(lon, lat, 'africa');
    assert.ok(
      ukProvs.some((p) => pointInSvgPath(pt, p.svgPath)),
      `${label} must be strictly inside Africa Britannica`
    );
    const trespassing = frProvs.find((p) => pointInSvgPath(pt, p.svgPath));
    assert.equal(
      trespassing,
      undefined,
      `${label} must NOT be overlapped by concave French Africa tile (found ${trespassing?.name})`
    );
  }
});

test('no single ProvinceTile merges two landmasses separated by water or foreign territory', () => {
  const scenarios: { era: EraId; theater: TheaterId; player: string }[] = [
    { era: 'modern', theater: 'world', player: 'italia' },
    { era: 'ww2', theater: 'africa', player: 'africa-francese' },
    { era: 'ww2', theater: 'asia', player: 'cina' },
  ];

  for (const { era, theater, player } of scenarios) {
    const camp = createNewCampaign(ALL_STATES, era, player, theater);
    const { linearScale } = getTheaterProjectionScale(theater);
    const maxLandGap = 0.55 * linearScale;

    for (const p of Object.values(camp.provinces)) {
      const rings = parseSvgRings(p.svgPath);
      assert.ok(rings.length >= 1, `${era}/${theater} province ${p.id} must have valid polygon geometry`);
      if (rings.length > 1) {
        // Multi-ring tiles are ONLY allowed when rings physically touch on land (e.g. merged Morocco-Algeria seam)
        for (let rIdx = 1; rIdx < rings.length; rIdx++) {
          let minDistSq = Infinity;
          for (const a of rings[0]) {
            for (const b of rings[rIdx]) {
              const dSq = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
              if (dSq < minDistSq) minDistSq = dSq;
            }
          }
          assert.ok(
            minDistSq <= maxLandGap * maxLandGap,
            `${era}/${theater} tile "${p.name}" (${p.id}) merges water/foreign-separated pieces (gap=${Math.sqrt(minDistSq).toFixed(2)}px > ${maxLandGap.toFixed(2)}px)`
          );
        }
      }
    }
  }

  // Spot-check iconic islands are distinct standalone ProvinceTiles (never merged with mainland!)
  const modWorld = createNewCampaign(ALL_STATES, 'modern', 'italia', 'world');
  const ausProvs = Object.values(modWorld.provinces).filter((p) => p.ownerSlug === 'australia');
  assert.ok(ausProvs.some((p) => p.name.includes('Tasmania')), 'Australia must have Tasmania as its own tile');
  assert.ok(ausProvs.some((p) => p.name.includes('Victoria') && !p.name.includes('Tasmania')), 'Victoria must be separate from Tasmania');

  const myProvs = Object.values(modWorld.provinces).filter((p) => p.ownerSlug === 'malesia');
  assert.ok(myProvs.length >= 2, 'Malaysia must split Malay Peninsula and Borneo into separate tiles');

  const nzProvs = Object.values(modWorld.provinces).filter((p) => p.ownerSlug === 'nuova-zelanda');
  assert.ok(nzProvs.length >= 2, 'New Zealand must split North Island and South Island into separate tiles');

  const dkProvs = Object.values(modWorld.provinces).filter((p) => p.ownerSlug === 'danimarca');
  assert.ok(dkProvs.length >= 2, 'Denmark must split Jutland and Zealand into separate tiles');

  const ukProvs = Object.values(modWorld.provinces).filter((p) => p.ownerSlug === 'regno-unito');
  assert.ok(ukProvs.some((p) => p.name.includes('Irlanda del Nord')), 'UK must separate Northern Ireland from Great Britain');

  const cnWw2 = createNewCampaign(ALL_STATES, 'ww2', 'guangxi', 'asia');
  const gxProvs = Object.values(cnWw2.provinces).filter((p) => p.ownerSlug === 'guangxi');
  assert.ok(gxProvs.some((p) => p.name.includes('Hainan')), 'WW2 Guangxi must separate Hainan Island from the mainland');
});

test('Custom Game can place real Historical Empires (Impero Romano & Cartagine) replacing historical territories accurately', () => {
  const rome = getHistoricalEmpireById('impero-romano')!;
  const carthage = getHistoricalEmpireById('impero-cartagine')!;
  assert.ok(rome && carthage, 'Impero Romano and Impero di Cartagine presets must exist');
  assert.ok(HISTORICAL_EMPIRES.length >= 15, 'Catalog must include at least 15 historical empires');

  const continents = ['europa_eurasia', 'africa', 'medio_oriente'] as const;
  const bounds = computeCustomGeoBounds([...continents]);

  // Verify across both WW2 (with colonial French/Italian Africa) and Modern (sovereign states)
  for (const era of ['ww2', 'modern'] as const) {
    const basePreview = createCustomCampaign(ALL_STATES, {
      era,
      continents: [...continents],
      playerSlug: 'italia',
      nationOverrides: {},
      provinceOwners: {},
    });

    const romePlacement = buildCustomEmpirePlacement(rome, basePreview.provinces, bounds);
    assert.ok(
      romePlacement.matchedCount >= 60,
      `${era} Impero Romano should cover >= 60 provinces across Mediterranean & Western Europe (got ${romePlacement.matchedCount})`
    );

    // Check Italy, France, Spain, Greece, Turkey, and Egypt provinces are claimed by Rome
    const claimedOriginalSlugs = new Set(
      Object.keys(romePlacement.provinceOwnersPatch).map(
        (pid) => basePreview.provinces[pid]?.originalSlug
      )
    );
    for (const mustHave of ['italia', 'francia', 'spagna', 'grecia', 'turchia']) {
      assert.ok(
        claimedOriginalSlugs.has(mustHave),
        `${era} Impero Romano must cover ${mustHave}`
      );
    }

    // Verify Rome does NOT swallow Sub-Saharan Africa (lat < 20°N must never be Roman)
    for (const pid of Object.keys(romePlacement.provinceOwnersPatch)) {
      const p = basePreview.provinces[pid];
      const [, lat] = unprojectMapXYToLonLat(p.center[0], p.center[1], 'custom', bounds);
      assert.ok(
        lat >= 20,
        `${era} Impero Romano must stay north of Sub-Saharan Africa (tile "${p.name}" at lat=${lat.toFixed(1)})`
      );
    }

    // Check Carthage covers Tunisia/North Africa + Mediterranean islands + Southern Spain
    const carthagePlacement = buildCustomEmpirePlacement(carthage, basePreview.provinces, bounds);
    assert.ok(
      carthagePlacement.matchedCount >= 10,
      `${era} Impero di Cartagine must cover >= 10 provinces (got ${carthagePlacement.matchedCount})`
    );

    // Combine BOTH Impero Romano + Impero di Cartagine (Carthage overlaid on Western Med) in one Custom Campaign!
    const combinedCamp = createCustomCampaign(ALL_STATES, {
      era,
      continents: [...continents],
      playerSlug: rome.slug,
      nationOverrides: {
        [rome.slug]: romePlacement.override,
        [carthage.slug]: carthagePlacement.override,
      },
      provinceOwners: {
        ...romePlacement.provinceOwnersPatch,
        ...carthagePlacement.provinceOwnersPatch,
      },
    });

    const romNation = combinedCamp.nations[rome.slug];
    const carNation = combinedCamp.nations[carthage.slug];
    assert.ok(romNation && carNation, `${era} both Impero Romano and Cartagine must coexist in custom campaign`);
    assert.equal(romNation.name, 'Impero Romano');
    assert.equal(romNation.isoCode, 'ROM');
    assert.deepEqual(romNation.customFlag, rome.flag);
    assert.equal(carNation.name, 'Impero di Cartagine');
    assert.equal(carNation.isoCode, 'CAR');
    assert.deepEqual(carNation.customFlag, carthage.flag);
    assert.ok(combinedCamp.playerFocusTree.length >= 6, 'Impero Romano player must receive a playable Focus Tree');
    assert.ok(combinedCamp.armies.some((a) => a.ownerSlug === rome.slug), 'Impero Romano must spawn armies');
    assert.ok(combinedCamp.armies.some((a) => a.ownerSlug === carthage.slug), 'Cartagine must spawn armies');

    // Every surviving nation must still sum to 100% territory value and have 1 capital
    const pctSums: Record<string, number> = {};
    const capCounts: Record<string, number> = {};
    for (const p of Object.values(combinedCamp.provinces)) {
      pctSums[p.ownerSlug] = (pctSums[p.ownerSlug] ?? 0) + p.territoryValuePct;
      if (p.isCapital) capCounts[p.ownerSlug] = (capCounts[p.ownerSlug] ?? 0) + 1;
    }
    assert.equal(Math.round(pctSums[rome.slug] * 10) / 10, 100);
    assert.equal(Math.round(pctSums[carthage.slug] * 10) / 10, 100);
    assert.equal(capCounts[rome.slug], 1);
    assert.equal(capCounts[carthage.slug], 1);
  }
});

test('Normal campaign players can conquer target tiles and proclaim a Historical Empire (Italy -> Impero Romano)', () => {
  let camp = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'world');
  const rome = getHistoricalEmpireById('impero-romano')!;

  const initialEvals = evaluateFormableEmpiresForPlayer(
    camp.provinces,
    camp.playerSlug,
    camp.nations['italia'].formedEmpireIds,
    camp.theater,
    camp.customGeoBounds
  );
  const romeInit = initialEvals.find((e) => e.empire.id === 'impero-romano');
  assert.ok(romeInit, 'Impero Romano must be listed as a formable empire in World WW2');
  assert.equal(romeInit.isRecommendedForPlayer, true, 'Impero Romano must be marked recommended for Italia');
  assert.equal(romeInit.canForm, false, 'Italia must NOT be able to form Impero Romano on day 0');
  assert.equal(romeInit.controlsCapital, true, 'Italia already controls Rome on day 0');

  // Premature formation attempt must be a safe no-op
  const unchanged = formHistoricalEmpire(camp, 'impero-romano');
  assert.equal(unchanged.nations['italia'].name, camp.nations['italia'].name);

  // Simulate wartime conquest of the required Roman provinces (setting controllerSlug = 'italia')
  const { provinceIds } = resolveEmpireProvincesOnMap(rome, camp.provinces, camp.theater);
  const conqueredProvs = { ...camp.provinces };
  for (const pid of provinceIds) {
    conqueredProvs[pid] = {
      ...conqueredProvs[pid],
      controllerSlug: 'italia',
    };
  }
  camp = { ...camp, provinces: conqueredProvs };

  const readyEvals = evaluateFormableEmpiresForPlayer(
    camp.provinces,
    camp.playerSlug,
    camp.nations['italia'].formedEmpireIds,
    camp.theater,
    camp.customGeoBounds
  );
  const romeReady = readyEvals.find((e) => e.empire.id === 'impero-romano')!;
  assert.equal(romeReady.canForm, true, 'Once required Roman provinces are controlled, canForm must be true');

  const prevPP = camp.nations['italia'].politicalPower;
  const prevCiv = camp.nations['italia'].civilianFactories;
  const prevMil = camp.nations['italia'].militaryFactories;
  const prevManpowerBonus = camp.nations['italia'].manpowerRateBonus;

  // Proclaim the Roman Empire!
  const formed = formHistoricalEmpire(camp, 'impero-romano');
  const empPlayer = formed.nations['italia'];
  assert.equal(empPlayer.name, 'Impero Romano');
  assert.equal(empPlayer.isoCode, 'ROM');
  assert.equal(empPlayer.mapColor, rome.mapColor);
  assert.deepEqual(empPlayer.customFlag, rome.flag);
  assert.equal(empPlayer.formedEmpireId, 'impero-romano');
  assert.ok(empPlayer.formedEmpireIds?.includes('impero-romano'));
  assert.ok(empPlayer.politicalPower > prevPP, 'Proclaiming Impero Romano must award Political Power');
  assert.equal(empPlayer.civilianFactories, prevCiv + rome.bonuses.civilianFactories);
  assert.equal(empPlayer.militaryFactories, prevMil + rome.bonuses.militaryFactories);
  assert.ok(empPlayer.manpowerRateBonus > prevManpowerBonus);
  assert.ok(
    formed.events[0]?.title.includes('IMPERO ROMANO'),
    'Proclamation must log a headline dispatch event'
  );

  // Occupied Roman tiles must now be consolidated into full ownership
  for (const pid of provinceIds) {
    assert.equal(formed.provinces[pid].ownerSlug, 'italia');
  }

  // Cannot form the exact same empire a second time
  const afterEvals = evaluateFormableEmpiresForPlayer(
    formed.provinces,
    formed.playerSlug,
    empPlayer.formedEmpireIds,
    formed.theater,
    formed.customGeoBounds
  );
  const romeAfter = afterEvals.find((e) => e.empire.id === 'impero-romano')!;
  assert.equal(romeAfter.alreadyFormed, true);
  assert.equal(romeAfter.canForm, false);
});

test('coastal detection, naval shipbuilding, coastal bombardment, and amphibious naval invasions work end-to-end', () => {
  const ww1 = createNewCampaign(ALL_STATES, 'ww1', 'austria', 'europa_eurasia');
  const ww2 = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia');

  // Coastal vs landlocked accuracy
  assert.ok(
    getNationCoastalProvinces(ww2.provinces, 'italia').length >= 4,
    'Italy must have multiple coastal ports'
  );
  assert.ok(
    getNationCoastalProvinces(ww2.provinces, 'regno-unito').length >= 3,
    'UK must have coastal provinces'
  );
  assert.equal(
    getNationCoastalProvinces(ww2.provinces, 'svizzera').length,
    0,
    'Switzerland must be strictly landlocked'
  );
  assert.equal(
    getNationCoastalProvinces(ww2.provinces, 'ungheria').length,
    0,
    'Hungary in WW2 must be strictly landlocked'
  );
  assert.equal(
    getNationCoastalProvinces(ww2.provinces, 'austria').length,
    0,
    'WW2 Austria must be landlocked'
  );
  assert.ok(
    getNationCoastalProvinces(ww1.provinces, 'austria').length >= 1,
    'WW1 Austro-Hungarian Empire must have Adriatic coastal access'
  );

  // Shipbuilding
  let sim = ww2;
  sim.nations['italia'].politicalPower = 300;
  const shipsBefore = sim.nations['italia'].navalPower;
  const yardsBefore = sim.nations['italia'].navalDockyards;
  sim = buildNavalShips(sim);
  assert.ok(sim.nations['italia'].navalPower > shipsBefore, 'buildNavalShips adds warships');
  assert.equal(sim.nations['italia'].navalDockyards, yardsBefore + 1, 'buildNavalShips adds a dockyard');

  // Declare war on Greece and test coastal bombardment + amphibious invasion
  sim = declareWar(sim, 'italia', 'grecia', true);
  const itPort = getNationCoastalProvinces(sim.provinces, 'italia')[0]!;
  const grCoast = getNationCoastalProvinces(sim.provinces, 'grecia')[0]!;
  assert.ok(itPort && grCoast, 'Both Italy and Greece must have coastal ports');

  // Coastal bombardment weakens enemy org or damages garrison
  sim.nations['italia'].navalPower = 60;
  sim = coastalNavalBombardment(sim, grCoast.id);
  assert.ok(
    sim.events[0]?.title.includes('Bombardamento Navale'),
    'Coastal bombardment must log an event'
  );

  // Launch amphibious naval invasion
  const check = canLaunchNavalInvasion(sim, itPort.id, grCoast.id, 3);
  assert.equal(check.allowed, true, `Naval invasion should be allowed: ${check.reason ?? ''}`);

  sim = launchNavalInvasion(sim, itPort.id, grCoast.id, 3);
  assert.equal(sim.navalInvasions.length, 1, 'Naval invasion order must be queued');

  // Remove Greek garrison on target coast to guarantee clean landing test
  sim.armies = sim.armies.filter((a) => a.provinceId !== grCoast.id);
  sim.nations['grecia'].navalPower = 2;

  for (let d = 0; d < 25; d += 1) {
    sim = advanceCampaignDay(sim, () => 0.45);
    if (sim.activeStoryEvent) {
      sim = resolveIdeologyStoryChoice(sim, sim.activeStoryEvent.choices[0].id);
    }
    if (sim.provinces[grCoast.id]?.controllerSlug === 'italia') break;
  }

  assert.equal(
    sim.provinces[grCoast.id]?.controllerSlug,
    'italia',
    'Successful amphibious naval invasion must establish a coastal beachhead'
  );
  assert.ok(
    sim.armies.some((a) => a.ownerSlug === 'italia' && a.provinceId === grCoast.id),
    'Landing troops must physically spawn on the conquered enemy coastal province'
  );
});

test('unified focus tree combines political, industrial, and naval branches on one grid with zero overlapping coordinates', () => {
  const camp = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'world');
  const seen = new Set<string>();
  let hasPol = false;
  let hasInd = false;
  let hasNaval = false;

  for (const node of camp.playerFocusTree) {
    const key = `${node.col}:${node.row}`;
    assert.equal(seen.has(key), false, `Focus node ${node.id} overlaps coordinate ${key}`);
    seen.add(key);
    if (node.category === 'political') hasPol = true;
    if (node.category === 'industrial') hasInd = true;
    if (node.effects.navalShips || node.effects.navalDockyards || node.effects.navalAttackBonus) {
      hasNaval = true;
    }
  }
  assert.equal(hasPol, true);
  assert.equal(hasInd, true);
  assert.equal(hasNaval, true, 'Unified focus tree must include the Naval & Amphibious branch');
});

test('ideology-driven branching narrative triggers tailored stories per ideology and records chronicle decisions', () => {
  const scenarios: Array<{ slug: string; expectedGroup: string }> = [
    { slug: 'russia', expectedGroup: 'comunismo' },
    { slug: 'italia', expectedGroup: 'fascismo' },
    { slug: 'germania', expectedGroup: 'nazismo' },
    { slug: 'francia', expectedGroup: 'democrazia' },
  ];

  const titles = new Set<string>();
  for (const sc of scenarios) {
    let sim = createNewCampaign(ALL_STATES, 'ww2', sc.slug, 'europa_eurasia');
    const overview = getIdeologyStoryOverview(sim);
    assert.equal(overview.ideologyGroup, sc.expectedGroup);
    assert.equal(overview.totalCount, 4);

    // Advance days until Chapter 1 triggers
    for (let d = 0; d < 12; d += 1) {
      sim = advanceCampaignDay(sim, () => 0.99);
      if (sim.activeStoryEvent) break;
    }

    assert.ok(sim.activeStoryEvent, `${sc.slug} (${sc.expectedGroup}) must trigger Chapter 1 story`);
    assert.equal(sim.activeStoryEvent!.ideologyGroup, sc.expectedGroup);
    assert.ok(sim.activeStoryEvent!.choices.length >= 2);
    titles.add(sim.activeStoryEvent!.title);

    const choice = sim.activeStoryEvent!.choices[0];
    sim = resolveIdeologyStoryChoice(sim, choice.id);
    assert.equal(sim.activeStoryEvent, null, 'Resolving choice clears active story modal');
    assert.equal(sim.storyChronicle.length, 1, 'Choice is logged to storyChronicle');
    assert.equal(sim.completedStoryIds.length, 1);
  }
  assert.equal(titles.size, 4, 'Each ideology macro-group must have its own distinct Chapter 1 narrative');

  // Also test Theology arc (Vatican in Modern era)
  let vat = createNewCampaign(ALL_STATES, 'modern', 'citta-del-vaticano', 'europa_eurasia');
  assert.equal(getIdeologyStoryOverview(vat).ideologyGroup, 'teologismo');
  for (let d = 0; d < 12; d += 1) {
    vat = advanceCampaignDay(vat, () => 0.99);
    if (vat.activeStoryEvent) break;
  }
  assert.equal(vat.activeStoryEvent?.ideologyGroup, 'teologismo');
});

test('PP economy is slower and more deliberate, difficulty scales mechanics, and ultimatums are much harder', () => {
  const easy = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia', 'recluta');
  const normal = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia', 'normale');
  const elite = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia', 'elite');

  // Rebalanced PP daily gain
  const gainEasy = computeDailyPoliticalPowerGain(easy, easy.nations['italia']);
  const gainNormal = computeDailyPoliticalPowerGain(normal, normal.nations['italia']);
  const gainElite = computeDailyPoliticalPowerGain(elite, elite.nations['italia']);

  assert.ok(gainEasy > gainNormal && gainNormal > gainElite, 'Difficulty must scale daily PP gain');
  assert.ok(
    gainNormal <= 1.25 && gainNormal >= 0.4,
    `Normal daily PP gain must be paced slowly (got ${gainNormal.toFixed(2)}/day)`
  );
  assert.ok(PP_COSTS.ultimatumTerritorio >= 70 && PP_COSTS.ultimatumAnnessione >= 130);

  // Much harder ultimatum acceptance across demands and difficulties
  const normalTerr = calculateUltimatumAcceptance(
    normal.nations['germania'],
    normal.nations['austria'],
    'territorio',
    'normale'
  );
  const normalAnnex = calculateUltimatumAcceptance(
    normal.nations['germania'],
    normal.nations['austria'],
    'annessione',
    'normale'
  );
  const eliteTerr = calculateUltimatumAcceptance(
    elite.nations['germania'],
    elite.nations['austria'],
    'territorio',
    'elite'
  );
  assert.ok(normalAnnex.chance <= 35, `Annexation ultimatum must be capped <= 35% (got ${normalAnnex.chance}%)`);
  assert.ok(normalAnnex.chance < normalTerr.chance, 'Annexation must be harder than territory demand');
  assert.ok(eliteTerr.chance <= normalTerr.chance, 'Elite difficulty must make ultimatums harder');
});

test('smarter CPU AI grows its military, navy, and technologies strategically over time', () => {
  let sim = createNewCampaign(ALL_STATES, 'ww2', 'svizzera', 'europa_eurasia', 'veterano');
  const deBefore = sim.nations['germania'];
  const initialDivs = deBefore.divisions;
  const initialShips = deBefore.navalPower;
  const initialTechs = deBefore.completedTechIds.length;

  for (let d = 0; d < 95; d += 1) {
    sim = advanceCampaignDay(sim, () => 0.18);
    if (sim.activeStoryEvent) {
      sim = resolveIdeologyStoryChoice(sim, sim.activeStoryEvent.choices[0].id);
    }
  }

  const deAfter = sim.nations['germania'];
  assert.ok(
    deAfter.divisions > initialDivs ||
      deAfter.navalPower > initialShips ||
      deAfter.completedTechIds.length > initialTechs,
    'CPU major power must actively recruit divisions, expand fleet, or research techs over 95 days'
  );
});

test('terrain modifiers affect movement speed, attack/defense balance, org recovery, and harsh-terrain attrition', () => {
  assert.ok(TERRAIN_MODIFIERS.pianura.attackMod > 0, 'Plains must grant an attack bonus');
  assert.ok(TERRAIN_MODIFIERS.montagna.attackMod < 0, 'Mountains must impose an attack malus');
  assert.ok(
    TERRAIN_MODIFIERS.montagna.defenseMod > TERRAIN_MODIFIERS.pianura.defenseMod,
    'Mountains must grant significantly stronger defense than plains'
  );
  assert.ok(
    TERRAIN_MODIFIERS.montagna.attritionPerDay > 0 && TERRAIN_MODIFIERS.deserto.attritionPerDay > 0,
    'Harsh terrains must inflict supply attrition'
  );

  // Compare marching speed & attrition across Plains vs Mountain tiles
  const campPlains = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia', 'normale');
  const playerArmies = campPlains.armies.filter((a) => a.ownerSlug === 'italia');
  const army = playerArmies[0];
  const startProv = campPlains.provinces[army.provinceId];
  const neighborId = startProv.neighbors.find((nid) => campPlains.provinces[nid]?.ownerSlug === 'italia');
  assert.ok(neighborId, 'Italy must have an adjacent domestic province for terrain test');

  const plainsSim = {
    ...campPlains,
    provinces: {
      ...campPlains.provinces,
      [neighborId]: { ...campPlains.provinces[neighborId], terrain: 'pianura' as const },
    },
  };
  const mtnSim = {
    ...campPlains,
    provinces: {
      ...campPlains.provinces,
      [neighborId]: { ...campPlains.provinces[neighborId], terrain: 'montagna' as const },
    },
  };

  const plainsDays = estimatePathMarchDays(plainsSim.provinces, [neighborId]);
  const mtnDays = estimatePathMarchDays(mtnSim.provinces, [neighborId]);
  assert.ok(mtnDays > plainsDays, `Mountains (${mtnDays}d) must take longer to march than Plains (${plainsDays}d)`);

  const orderedPlains = orderArmyMove(plainsSim, army.id, neighborId);
  const orderedMtn = orderArmyMove(mtnSim, army.id, neighborId);
  const nextPlains = advanceCampaignDay(orderedPlains, () => 0.5);
  const nextMtn = advanceCampaignDay(orderedMtn, () => 0.5);

  const pUnit = nextPlains.armies.find((a) => a.id === army.id)!;
  const mUnit = nextMtn.armies.find((a) => a.id === army.id)!;
  assert.ok(
    pUnit.moveProgress > mUnit.moveProgress,
    `Plains march progress (${pUnit.moveProgress}) must exceed Mountain (${mUnit.moveProgress})`
  );
  assert.ok(
    nextMtn.nations['italia'].casualties > nextPlains.nations['italia'].casualties,
    'Marching into Mountain terrain must incur harsh-terrain attrition casualties'
  );
});

test('simplified multi-army controls move multiple armies together, stop them, and locate nearest idle army', () => {
  const camp = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia', 'normale');
  const myArmies = camp.armies.filter((a) => a.ownerSlug === 'italia');
  assert.ok(myArmies.length >= 2, 'Italy must start with at least 2 army stacks');

  const targetProv = Object.values(camp.provinces).find(
    (p) => p.ownerSlug === 'italia' && p.id !== myArmies[0].provinceId
  );
  assert.ok(targetProv, 'Must find a target Italian province');

  // Nearest army lookup
  const nearest = findNearestPlayerArmyForProvince(camp, targetProv.id);
  assert.ok(nearest && nearest.ownerSlug === 'italia', 'Nearest player army lookup must return a valid Italian army');

  // Order ALL player armies simultaneously to targetProv
  const allIds = myArmies.map((a) => a.id);
  const moving = orderMultipleArmiesMove(camp, allIds, targetProv.id);
  const movedCount = moving.armies.filter(
    (a) => a.ownerSlug === 'italia' && (a.provinceId === targetProv.id || a.path.length > 0)
  ).length;
  assert.equal(movedCount, myArmies.length, 'Every selected army must either be at destination or marching toward it');

  // Stop all armies immediately
  const stopped = stopArmiesMovement(moving, allIds);
  const stillMoving = stopped.armies.filter((a) => a.ownerSlug === 'italia' && a.path.length > 0).length;
  assert.equal(stillMoving, 0, 'stopArmiesMovement must halt all selected player armies');
});

test('playable interactive tutorial campaign configures Casus Belli and advances step-by-step on real player actions', () => {
  let tut = createTutorialCampaign(ALL_STATES);
  assert.equal(tut.isTutorial, true);
  assert.equal(tut.isSimPaused, true);
  assert.equal(tut.difficulty, 'recluta');
  assert.ok(tut.nations[tut.playerSlug].politicalPower >= 140, 'Tutorial starts with ample PP');

  const emptySignals = {
    armyMovedByPlayer: false,
    terrainLensVisited: false,
    diplomacyTargetOpened: false,
    skippedStepIds: [],
  };

  let progress = evaluateTutorialProgress(tut, emptySignals);
  assert.equal(progress.completedCount, 0);
  assert.equal(progress.activeStep?.id, 'tut_focus');
  assert.ok(progress.recommendedTargetSlug, 'Tutorial must provide a recommended nearby target');
  assert.ok(
    (tut.nations[tut.playerSlug].casusBelliTargets[progress.recommendedTargetSlug!] ?? 0) > 0,
    'Tutorial must pre-grant a ready Casus Belli on the recommended target'
  );

  // Step 1: Start a focus -> advances automatically to tut_research
  tut = startFocus(tut, 'pol_root');
  progress = evaluateTutorialProgress(tut, emptySignals);
  assert.equal(progress.completedCount, 1);
  assert.equal(progress.activeStep?.id, 'tut_research');

  // Step 2: Start research -> advances automatically to tut_move_army
  const firstTech = tut.techTree.find((t) => canResearchTech(tut, t).allowed);
  assert.ok(firstTech, 'Tutorial must have an available technology');
  tut = startResearch(tut, firstTech.id);
  progress = evaluateTutorialProgress(tut, emptySignals);
  assert.equal(progress.completedCount, 2);
  assert.equal(progress.activeStep?.id, 'tut_move_army');

  // Step 3 & 4: Move army + visit Terrain Lens -> advances to tut_war
  const nextSignals = { ...emptySignals, armyMovedByPlayer: true, terrainLensVisited: true };
  progress = evaluateTutorialProgress(tut, nextSignals);
  assert.equal(progress.completedCount, 4);
  assert.equal(progress.activeStep?.id, 'tut_war');

  // Step 5: Declare war using pre-granted Casus Belli -> advances to tut_conquer
  tut = declareWar(tut, tut.playerSlug, progress.recommendedTargetSlug!);
  progress = evaluateTutorialProgress(tut, nextSignals);
  assert.equal(progress.completedCount, 5);
  assert.equal(progress.activeStep?.id, 'tut_conquer');

  // Every tutorial step must provide schematized where/how/why guidance and a valid spotlight selector
  for (const step of progress.steps) {
    assert.ok(step.whereLabel.trim().length > 8, `Step ${step.id} must specify where to click`);
    assert.ok(step.buttonName.trim().length > 2, `Step ${step.id} must specify target button name`);
    assert.ok(step.howSteps.length >= 2, `Step ${step.id} must have at least 2 numbered micro-steps`);
    assert.ok(step.whyItMatters.trim().length > 20, `Step ${step.id} must explain why to press it`);
    assert.ok(step.targetSelector.trim().length > 4, `Step ${step.id} must specify a spotlight CSS selector`);
  }
  const terrainStep = progress.steps.find((s) => s.id === 'tut_terrain');
  assert.ok(terrainStep, 'Terrain step must exist');
  assert.ok(
    terrainStep!.whereLabel.toLowerCase().includes('basso a destra'),
    'Terrain step must accurately point to the bottom-right map lens dock'
  );
  assert.equal(terrainStep!.targetSelector, '[data-testid="lens-btn-terrain"]');
});

test('non-world geographic theaters use conformal Web Mercator (0% local stretching) with exact lon/lat round-trip', () => {
  const regionalTheaters: TheaterId[] = [
    'europa_eurasia',
    'nord_america',
    'sud_america',
    'asia',
    'medio_oriente',
    'africa',
  ];

  const eps = 0.25;
  for (const theater of regionalTheaters) {
    const params = getTheaterProjectionParams(theater);
    assert.equal(params.isConformal, true, `Theater ${theater} must use conformal projection`);

    // Check true local conformality (1 km EW === 1 km NS) at 3 distinct latitudes inside [-60°, +60°]
    const latMin = Math.max(-54, params.bounds.minLat + 4);
    const latMax = Math.min(60, params.bounds.maxLat - 4);
    const sampleLats = [latMin, (latMin + latMax) / 2, latMax];
    const midLon = (params.bounds.minLon + params.bounds.maxLon) / 2;

    for (const lat of sampleLats) {
      const [x0, y0] = projectMapLonLat(midLon, lat, theater);
      const [xMinus] = projectMapLonLat(midLon - eps / 2, lat, theater);
      const [xPlus] = projectMapLonLat(midLon + eps / 2, lat, theater);
      const [, yMinus] = projectMapLonLat(midLon, lat - eps / 2, theater);
      const [, yPlus] = projectMapLonLat(midLon, lat + eps / 2, theater);
      const dxPerKmScale = (xPlus - xMinus) / Math.cos((lat * Math.PI) / 180);
      const dyPerKmScale = yMinus - yPlus;
      const localAspect = dxPerKmScale / dyPerKmScale;
      assert.ok(
        Math.abs(localAspect - 1) < 0.01,
        `Theater ${theater} at lat=${lat.toFixed(1)}° must have 0% local stretch (got localAspect=${localAspect.toFixed(4)})`
      );

      // Exact round-trip unprojection
      const [lon2, lat2] = unprojectMapXYToLonLat(x0, y0, theater);
      assert.ok(
        Math.abs(lon2 - midLon) < 0.02 && Math.abs(lat2 - lat) < 0.02,
        `Theater ${theater} unproject(project) must match (${midLon},${lat}) vs (${lon2},${lat2})`
      );
    }

    // Also test round-trip above the 64° C1 polar knee (e.g. Northern Eurasia at 69°N)
    if (params.bounds.maxLat >= 68) {
      const [hx, hy] = projectMapLonLat(midLon, 69, theater);
      const [hlon, hlat] = unprojectMapXYToLonLat(hx, hy, theater);
      assert.ok(
        Math.abs(hlon - midLon) < 0.02 && Math.abs(hlat - 69) < 0.02,
        `Theater ${theater} high-latitude round-trip must be exact (got ${hlon},${hlat})`
      );
    }
  }
});

test('Europa & Eurasia includes Mediterranean North Africa across WW1, WW2, and Modern without Sub-Saharan leakage', () => {
  // 1. Modern: all 5 sovereign Mediterranean North Africa nations included
  const euMod = createNewCampaign(ALL_STATES, 'modern', 'italia', 'europa_eurasia');
  for (const slug of ['marocco', 'algeria', 'tunisia', 'libia', 'egitto']) {
    assert.ok(euMod.nations[slug], `Modern europa_eurasia must include ${slug}`);
    const tiles = Object.values(euMod.provinces).filter((p) => p.ownerSlug === slug);
    assert.ok(tiles.length >= 1, `Modern europa_eurasia ${slug} must have real map tiles`);
  }
  assert.equal(euMod.nations['nigeria'], undefined, 'Modern europa_eurasia must NOT include Sub-Saharan Nigeria');
  assert.equal(euMod.nations['sudafrica'], undefined, 'Modern europa_eurasia must NOT include South Africa');

  // 2. WW1 (1911): French Maghreb + British Egypt + Ottoman Libya — NO Sub-Saharan Africa or Madagascar!
  const euWw1 = createNewCampaign(ALL_STATES, 'ww1', 'italia', 'europa_eurasia');
  assert.ok(euWw1.nations['africa-francese'], 'WW1 europa_eurasia must include Africa Francese (Maghreb)');
  assert.ok(euWw1.nations['egitto-britannico'], 'WW1 europa_eurasia must include Egitto Britannico');
  assert.equal(euWw1.nations['africa-italiana'], undefined, 'WW1 europa_eurasia must NOT include Eritrea/Somalia (Africa Orientale Italiana)');
  assert.equal(euWw1.nations['congo-belga'], undefined, 'WW1 europa_eurasia must NOT include Congo Belga');

  // Verify every tile of Africa Francese & Egitto Britannico in WW1 Eurasia stays in North Africa (lat >= 18°N)
  for (const slug of ['africa-francese', 'egitto-britannico']) {
    const tiles = Object.values(euWw1.provinces).filter((p) => p.ownerSlug === slug);
    assert.ok(tiles.length >= 2, `WW1 europa_eurasia ${slug} must have Mediterranean North Africa tiles`);
    for (const t of tiles) {
      const [, lat] = unprojectMapXYToLonLat(t.center[0], t.center[1], 'europa_eurasia');
      assert.ok(
        lat >= 18,
        `WW1 europa_eurasia ${slug} tile "${t.name}" must stay in Mediterranean North Africa (lat=${lat.toFixed(1)}°)`
      );
    }
  }

  // 3. WW2 (1936): French Maghreb + Italian Libya + British Egypt — NO Sub-Saharan Africa, Sudan, Eritrea, Somalia!
  const euWw2 = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia');
  assert.ok(euWw2.nations['africa-francese'], 'WW2 europa_eurasia must include Africa Francese (Maghreb)');
  assert.ok(euWw2.nations['africa-italiana'], 'WW2 europa_eurasia must include Africa Italiana (Libia)');
  assert.ok(euWw2.nations['egitto-britannico'], 'WW2 europa_eurasia must include Egitto Britannico');
  for (const slug of ['africa-francese', 'africa-italiana', 'egitto-britannico']) {
    const tiles = Object.values(euWw2.provinces).filter((p) => p.ownerSlug === slug);
    assert.ok(tiles.length >= 2, `WW2 europa_eurasia ${slug} must have Mediterranean North Africa tiles`);
    for (const t of tiles) {
      const [, lat] = unprojectMapXYToLonLat(t.center[0], t.center[1], 'europa_eurasia');
      assert.ok(
        lat >= 18,
        `WW2 europa_eurasia ${slug} tile "${t.name}" must stay in Mediterranean North Africa (lat=${lat.toFixed(1)}°)`
      );
    }
  }
});

test('every state has real geographic regions, sub-tiles with cities, and higher Victory Points on its capital tile', () => {
  const camp = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia', 'normale');
  const allTiles = Object.values(camp.provinces);
  assert.ok(allTiles.length > 100, 'Expected rich subdivided tiles across Eurasia');

  const fakeCityRe =
    /^(Borgo |San Giorgio di |Piana di |Val |Passo di |Altopiano di |Colle di |Riva di |Forte |Rocca di |Campo di |Bosco di |Ponte di |Costa di |Alta |Bassa |Marca di |Distretto |Monti |Deserto |Pianura |Bacino |Valle |Delta |Penisola |Arcipelago |Amazzonia|Regione |Provincia |Territorio |Oblast)/i;

  for (const tile of allTiles) {
    assert.ok(tile.regionId && tile.regionId.length > 0, `Tile ${tile.id} missing regionId`);
    assert.ok(tile.regionName && tile.regionName.length > 0, `Tile ${tile.id} missing regionName`);
    assert.ok(Array.isArray(tile.cities), `Tile ${tile.id} (${tile.name}) cities must be an array`);
    if (tile.isCapital) {
      assert.ok(tile.cities.length >= 1, `Capital tile ${tile.id} must contain its real capital city`);
    }
    for (const c of tile.cities) {
      assert.ok(
        !fakeCityRe.test(c.name) && !/\s+\d+$/.test(c.name),
        `Tile ${tile.id} (${tile.ownerSlug}) must NOT contain fabricated/non-existent city "${c.name}"`
      );
    }
    assert.ok(tile.victoryPoints >= 1, `Tile ${tile.id} must have >= 1 victory point`);
  }

  const italyTiles = allTiles.filter((t) => t.ownerSlug === 'italia');
  const italyRegions = new Set(italyTiles.map((t) => t.regionName));
  assert.ok(italyRegions.size >= 5, `Italy must have >= 5 distinct real regions (got ${italyRegions.size})`);
  assert.ok(
    italyTiles.length > italyRegions.size,
    `Italy must have sub-tiles inside real regions (tiles=${italyTiles.length}, regions=${italyRegions.size})`
  );

  const romaCap = italyTiles.find((t) => t.isCapital);
  assert.ok(romaCap, 'Italy must have a capital tile');
  const maxNonCapItalyVp = Math.max(
    ...italyTiles.filter((t) => !t.isCapital).map((t) => t.victoryPoints)
  );
  assert.ok(
    romaCap.victoryPoints > maxNonCapItalyVp,
    `Capital tile (${romaCap.name}: ${romaCap.victoryPoints} PV) must be worth strictly more VP than every non-capital tile (max ${maxNonCapItalyVp} PV)`
  );

  const sa = createNewCampaign(ALL_STATES, 'ww2', 'brasile', 'sud_america', 'normale');
  const brTiles = Object.values(sa.provinces).filter((t) => t.ownerSlug === 'brasile');
  const brCap = brTiles.find((t) => t.isCapital);
  assert.ok(brCap, 'Brazil must have a capital tile');
  const brMaxNonCap = Math.max(...brTiles.filter((t) => !t.isCapital).map((t) => t.victoryPoints));
  assert.ok(
    brCap.victoryPoints > brMaxNonCap,
    `Brazil capital (${brCap.victoryPoints} PV) must beat max non-capital (${brMaxNonCap} PV)`
  );
});

test('HOI4 research tree includes years, equipment icons, special projects wing, and supports cancelResearch', () => {
  let camp = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia', 'normale');
  assert.ok(camp.techTree.length >= 18, `Expected expanded HOI4 tech tree (got ${camp.techTree.length})`);

  for (const tech of camp.techTree) {
    assert.ok(tech.year >= 1936 && tech.year <= 1946, `WW2 tech ${tech.id} year out of range: ${tech.year}`);
    assert.ok(tech.iconType && tech.iconType.length > 0, `Tech ${tech.id} missing iconType`);
  }

  const specialProjects = camp.techTree.filter((t) => t.specialProject);
  assert.ok(specialProjects.length >= 2, 'Scientific tree must include Atomic & Rocket Special Projects');

  camp = startResearch(camp, 'tech_mil_1');
  assert.equal(camp.nations['italia'].activeResearch.length, 1);

  camp = cancelResearch(camp, 'tech_mil_1');
  assert.equal(camp.nations['italia'].activeResearch.length, 0, 'cancelResearch must free the active slot');
});

test('every nation uses authentic real region names and every real region contains multiple internal sub-tiles', () => {
  const euMod = createNewCampaign(ALL_STATES, 'modern', 'italia', 'europa_eurasia', 'normale');
  const allTiles = Object.values(euMod.provinces);

  // 1. Zero fake "Regione di ..." or "<Country> Settentrionale/Meridionale/Orientale" compass region names
  for (const t of allTiles) {
    assert.ok(
      !t.regionName.startsWith('Regione di '),
      `Tile ${t.id} (${t.ownerSlug}) must use a real region name, not "${t.regionName}"`
    );
    const ownerName = euMod.nations[t.ownerSlug]?.name ?? '';
    for (const badSuffix of ['Settentrionale', 'Meridionale', 'Orientale']) {
      if (ownerName && t.regionName === `${ownerName} ${badSuffix}`) {
        assert.fail(`Tile ${t.id} (${t.ownerSlug}) used fake compass region name "${t.regionName}"`);
      }
    }
  }

  // 2. Check authentic real administrative region names & >= 2 internal tiles inside EVERY primary real region
  const expectedRealRegionsBySlug: Record<string, string[]> = {
    italia: ['Lazio', 'Lombardia', 'Piemonte', 'Toscana', 'Veneto', 'Campania', 'Sicilia', 'Sardegna', 'Puglia', 'Emilia-Romagna', 'Marche', 'Umbria'],
    francia: ['Île-de-France', 'Normandia', 'Bretagna', 'Occitania', 'Nuova Aquitania', 'Provenza-Alpi-Costa Azzurra', 'Grande Est'],
    germania: ['Brandeburgo', 'Baviera', 'Bassa Sassonia', 'Renania Settentrionale-Vestfalia', 'Baden-Württemberg', 'Sassonia', 'Assia'],
    spagna: ['Comunità di Madrid', 'Catalogna', 'Andalusia', 'Galizia', 'Aragona', 'Castiglia e León'],
    russia: ['Oblast’ di Mosca', 'Oblast’ di Leningrado', 'Oblast’ di Sverdlovsk', 'Oblast’ di Novosibirsk', 'Tatarstan'],
    egitto: ['Basso Egitto', 'Alto Egitto', 'Sinai'],
    polonia: ['Masovia', 'Piccola Polonia'],
    grecia: ['Attica', 'Macedonia'],
  };

  for (const [slug, expectedRegions] of Object.entries(expectedRealRegionsBySlug)) {
    const tiles = allTiles.filter((t) => t.ownerSlug === slug);
    const byRegion = new Map<string, typeof tiles>();
    for (const t of tiles) {
      const list = byRegion.get(t.regionName) ?? [];
      list.push(t);
      byRegion.set(t.regionName, list);
    }

    for (const regName of expectedRegions) {
      const regTiles = byRegion.get(regName);
      assert.ok(
        regTiles && regTiles.length >= 2,
        `${slug} real region "${regName}" must exist and contain >= 2 internal tiles (got ${regTiles?.length ?? 0}; available: ${[...byRegion.keys()].join(', ')})`
      );
      // All tiles in that region share the same regionId
      const uniqueRegIds = new Set(regTiles.map((rt) => rt.regionId));
      assert.equal(
        uniqueRegIds.size,
        1,
        `${slug} tiles in region "${regName}" must share a single regionId`
      );
    }
  }

  // 3. Verify total tiles >> total regions in major states (proving multi-tile subdivision inside real regions)
  for (const slug of ['italia', 'francia', 'germania', 'spagna', 'russia', 'egitto']) {
    const tiles = allTiles.filter((t) => t.ownerSlug === slug);
    const regions = new Set(tiles.map((t) => t.regionId));
    assert.ok(
      tiles.length >= regions.size * 1.8,
      `${slug} must have ~2+ tiles per real region (tiles=${tiles.length}, regions=${regions.size})`
    );
  }
});

test('deeper subdivisions split regions cleanly and assign ONLY real existing cities (zero fabricated cities)', () => {
  const euMod = createNewCampaign(ALL_STATES, 'modern', 'italia', 'europa_eurasia', 'normale');
  const allTiles = Object.values(euMod.provinces);

  const fakeCityPrefixRe =
    /^(Borgo |San Giorgio di |Piana di |Val |Passo di |Altopiano di |Colle di |Riva di |Forte (?!de Fran|Lauderdale|Worth|Wayne|Lamy)|Rocca di |Campo di |Bosco di |Ponte di |Costa di |Alta |Bassa |Marca di |Distretto |Monti |Deserto |Pianura |Bacino |Valle |Delta |Penisola |Arcipelago |Amazzonia)/i;

  // 1. Every tile has valid cities array, zero fabricated/non-existent city names, and >= 1 VP
  for (const tile of allTiles) {
    assert.ok(Array.isArray(tile.cities), `Division tile ${tile.id} cities must be an array`);
    assert.ok(tile.victoryPoints >= 1, `Division tile ${tile.id} must have >= 1 VP`);
    for (const c of tile.cities) {
      assert.ok(c.name.trim().length >= 2, `City name must be non-empty on tile ${tile.id}`);
      assert.ok(c.vp >= 1, `City ${c.name} on tile ${tile.id} must have >= 1 VP`);
      assert.ok(
        !fakeCityPrefixRe.test(c.name) && !/\s+\d+$/.test(c.name),
        `Division tile ${tile.id} (${tile.ownerSlug} / ${tile.regionName}) must NEVER invent fake city "${c.name}"`
      );
    }
  }

  // 2. Verify deeper subdivision density (significantly finer than the old 2-tile baseline)
  const itTiles = allTiles.filter((t) => t.ownerSlug === 'italia');
  const frTiles = allTiles.filter((t) => t.ownerSlug === 'francia');
  const deTiles = allTiles.filter((t) => t.ownerSlug === 'germania');
  const roTiles = allTiles.filter((t) => t.ownerSlug === 'romania');
  assert.ok(itTiles.length >= 42, `Italy must have >= 42 fine sub-tile divisions (got ${itTiles.length})`);
  assert.ok(frTiles.length >= 36, `France must have >= 36 fine sub-tile divisions (got ${frTiles.length})`);
  assert.ok(deTiles.length >= 30, `Germany must have >= 30 fine sub-tile divisions (got ${deTiles.length})`);
  assert.ok(roTiles.length >= 14, `Romania must have >= 14 fine sub-tile divisions (got ${roTiles.length})`);

  // 3. Verify Lombardia & Baviera split into 4+ organic divisions with real regional cities
  const lombardiaTiles = itTiles.filter((t) => t.regionName === 'Lombardia');
  assert.ok(lombardiaTiles.length >= 4, `Lombardia should split into >= 4 divisions (got ${lombardiaTiles.length})`);
  const bavieraTiles = deTiles.filter((t) => t.regionName === 'Baviera');
  assert.ok(bavieraTiles.length >= 4, `Baviera should split into >= 4 divisions (got ${bavieraTiles.length})`);

  // 4. Verify Romania's Valacchia keeps authentic Wallachian cities (no Cluj/Timișoara bleed)
  const valacchiaCities = roTiles
    .filter((t) => t.regionName === 'Valacchia')
    .flatMap((t) => t.cities.map((c) => c.name));
  assert.ok(valacchiaCities.includes('Bucarest'), 'Valacchia must contain Bucarest');
  assert.ok(!valacchiaCities.includes('Cluj-Napoca'), 'Valacchia must not contain Cluj-Napoca');

  // 5. Verify zero duplicate primary cities inside Yugoslavia, Bulgaria, and Italy, and zero fake cities on World maps
  const ww2World = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'world', 'normale');
  for (const tile of Object.values(ww2World.provinces)) {
    for (const c of tile.cities) {
      assert.ok(
        !fakeCityPrefixRe.test(c.name) && !/\s+\d+$/.test(c.name),
        `WW2 World tile ${tile.id} (${tile.ownerSlug}) must NOT have fake city "${c.name}"`
      );
    }
  }
  const ww2Eur = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia', 'normale');
  for (const checkSlug of ['italia', 'jugoslavia', 'bulgaria']) {
    const nationTiles = Object.values(ww2Eur.provinces).filter((p) => p.ownerSlug === checkSlug);
    const seenPrimary = new Set<string>();
    for (const tile of nationTiles) {
      const primaryCity = tile.cities[0]?.name.toLowerCase();
      if (!primaryCity) continue;
      assert.ok(
        !seenPrimary.has(primaryCity),
        `${checkSlug} must not repeat primary city "${tile.cities[0].name}" across divisions`
      );
      seenPrimary.add(primaryCity);
    }
    assert.ok(
      seenPrimary.size >= 8,
      `${checkSlug} must retain rich authentic real cities (got ${seenPrimary.size})`
    );
  }
});

test('game settings normalization and multi-slot save/load helpers work deterministically', () => {
  assert.equal(GRAPHICS_QUALITY_LIST.length, 4);
  assert.deepEqual(normalizeGameSettings(null), { graphicsQuality: 'high', muted: false });
  assert.deepEqual(normalizeGameSettings({ graphicsQuality: 'ultra', muted: true }), {
    graphicsQuality: 'ultra',
    muted: true,
  });
  assert.deepEqual(normalizeGameSettings({ graphicsQuality: 'invalid', muted: 'nope' }), {
    graphicsQuality: 'high',
    muted: false,
  });

  const camp = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia', 'veterano');
  const slot1 = buildSaveSlotFromCampaign(camp, { id: 'slot_1', savedAt: 1000 });
  const slot2 = buildSaveSlotFromCampaign(camp, { id: 'slot_2', savedAt: 2000, isAutoSave: true });
  let list = upsertSaveSlotInList([], slot1);
  list = upsertSaveSlotInList(list, slot2);
  assert.equal(list.length, 2);
  assert.equal(list[0].id, 'slot_2', 'Most recent save slot must appear first');

  const hydrated = hydrateSavedCampaignState(JSON.parse(JSON.stringify(slot1.state)));
  assert.ok(hydrated && hydrated.playerSlug === 'italia' && hydrated.difficulty === 'veterano');

  list = removeSaveSlotFromList(list, 'slot_1');
  assert.equal(list.length, 1);
  assert.equal(list[0].id, 'slot_2');
});

test('expanded research tree ships 40 era-specific technologies per era with zero grid overlaps and valid prerequisites', () => {
  for (const era of ['ww1', 'ww2', 'modern'] as const) {
    const techs = ERA_TECH_CATALOG[era];
    assert.ok(
      techs.length >= 40,
      `${era} must have >= 40 technologies (got ${techs.length})`
    );
    const idSet = new Set(techs.map((t) => t.id));
    assert.equal(idSet.size, techs.length, `${era} tech IDs must be unique`);

    const occupiedCoords = new Set<string>();
    for (const tech of techs) {
      const key = `${tech.domain}:${tech.specialProject ? 'sp' : 'main'}:${tech.col},${tech.row}`;
      assert.ok(
        !occupiedCoords.has(key),
        `${era} tech "${tech.id}" collides on grid slot ${key}`
      );
      occupiedCoords.add(key);

      for (const pre of tech.prerequisites) {
        assert.ok(
          idSet.has(pre),
          `${era} tech "${tech.id}" references unknown prerequisite "${pre}"`
        );
      }
    }

    // Legacy core IDs remain intact across every era
    for (const coreId of ['tech_mil_1', 'tech_mil_2', 'tech_mil_3', 'tech_ind_1', 'tech_ind_2', 'tech_ind_3', 'tech_sci_1', 'tech_sci_2', 'tech_sci_3']) {
      assert.ok(idSet.has(coreId), `${era} must retain core tech ID "${coreId}"`);
    }
  }
});

test('expanded focus tree ships 38+ focuses including Claims sub-branch and Freedom/Autonomy wing with zero grid overlaps', () => {
  const camp = createNewCampaign(ALL_STATES, 'ww2', 'manciukuo', 'world', 'normale');
  const tree = camp.playerFocusTree;
  assert.ok(tree.length >= 38, `Focus tree must have >= 38 focuses (got ${tree.length})`);

  const idSet = new Set(tree.map((f) => f.id));
  assert.equal(idSet.size, tree.length, 'Focus IDs must be unique');

  const coords = new Set<string>();
  for (const f of tree) {
    const key = `${f.col},${f.row}`;
    assert.ok(!coords.has(key), `Focus "${f.id}" collides on grid coordinates ${key}`);
    coords.add(key);
    for (const pre of f.prerequisites) {
      assert.ok(idSet.has(pre), `Focus "${f.id}" references missing prerequisite "${pre}"`);
    }
  }

  const freedomNodes = tree.filter((f) => f.category === 'freedom');
  assert.ok(freedomNodes.length >= 7, `Freedom wing must contain >= 7 nodes (got ${freedomNodes.length})`);
  assert.ok(idSet.has('lib_root') && idSet.has('lib_const_3') && idSet.has('lib_armed_3'));
  assert.ok(idSet.has('pol_claims_1') && idSet.has('pol_claims_2'));
});

test('puppet states support full autonomy progression, subject actions, overlord actions, and Freedom Focus liberation', () => {
  // 1. Subject (Puppet Player) flow: Manchukuo under Japan
  let puppetCamp = createNewCampaign(ALL_STATES, 'ww2', 'manciukuo', 'asia', 'normale');
  assert.equal(puppetCamp.nations['manciukuo'].puppetOf, 'giappone');
  const startAutonomy = getEffectiveAutonomyScore(puppetCamp.nations['manciukuo']);
  assert.equal(getAutonomyTier(startAutonomy), 'protettorato');

  puppetCamp.nations['manciukuo'].politicalPower = 500;
  const divsBefore = puppetCamp.nations['manciukuo'].divisions;

  // Claim autonomy (+16)
  puppetCamp = performPuppetSubjectAction(puppetCamp, 'claim_autonomy');
  assert.equal(getEffectiveAutonomyScore(puppetCamp.nations['manciukuo']), startAutonomy + 16);

  // Refuse tribute (+12 & sets refusingTribute flag)
  puppetCamp = performPuppetSubjectAction(puppetCamp, 'refuse_tribute');
  assert.equal(puppetCamp.nations['manciukuo'].refusingTribute, true);
  assert.equal(getEffectiveAutonomyScore(puppetCamp.nations['manciukuo']), startAutonomy + 28);

  // Raise liberation militia (+2 divisions, +10 autonomy -> 83, just below 85 threshold)
  puppetCamp = performPuppetSubjectAction(puppetCamp, 'raise_liberation_militia');
  assert.equal(puppetCamp.nations['manciukuo'].divisions, divsBefore + 2);
  assert.ok(
    getEffectiveAutonomyScore(puppetCamp.nations['manciukuo']) < INDEPENDENCE_AUTONOMY_THRESHOLD
  );

  // Request peaceful independence fails below threshold, succeeds once >= 85
  const blocked = performPuppetSubjectAction(puppetCamp, 'request_independence');
  assert.equal(blocked.nations['manciukuo'].puppetOf, 'giappone');

  puppetCamp = performPuppetSubjectAction(puppetCamp, 'claim_autonomy');
  assert.ok(
    getEffectiveAutonomyScore(puppetCamp.nations['manciukuo']) >= INDEPENDENCE_AUTONOMY_THRESHOLD
  );
  const freedPeacefully = performPuppetSubjectAction(puppetCamp, 'request_independence');
  assert.equal(freedPeacefully.nations['manciukuo'].puppetOf, null);
  assert.equal(isAtWarWith(freedPeacefully, 'manciukuo', 'giappone'), false);

  // War of Liberation frees immediately, spawns +3 divisions, and declares war on overlord
  const warLib = performPuppetSubjectAction(puppetCamp, 'war_of_liberation');
  assert.equal(warLib.nations['manciukuo'].puppetOf, null);
  assert.equal(warLib.nations['manciukuo'].divisions, puppetCamp.nations['manciukuo'].divisions + 3);
  assert.equal(isAtWarWith(warLib, 'manciukuo', 'giappone'), true);

  // Freedom Focus Tree completion: lib_const_3 grants peaceful independence
  let focusCamp = createNewCampaign(ALL_STATES, 'ww2', 'manciukuo', 'asia', 'normale');
  focusCamp.nations['manciukuo'].completedFocusIds = ['lib_root', 'lib_const_1', 'lib_const_2'];
  focusCamp = startFocus(focusCamp, 'lib_const_3');
  assert.equal(focusCamp.nations['manciukuo'].activeFocus?.focusId, 'lib_const_3');
  for (let i = 0; i < 90; i++) {
    if (focusCamp.activeStoryEvent) {
      focusCamp = resolveIdeologyStoryChoice(focusCamp, focusCamp.activeStoryEvent.choices[0].id);
    }
    focusCamp = advanceCampaignDay(focusCamp, () => 0.99);
    if (!focusCamp.nations['manciukuo'].puppetOf) break;
  }
  assert.equal(focusCamp.nations['manciukuo'].puppetOf, null);
  assert.equal(isAtWarWith(focusCamp, 'manciukuo', 'giappone'), false);

  // Freedom Focus Tree completion: lib_armed_3 triggers War of Liberation
  let armedCamp = createNewCampaign(ALL_STATES, 'ww2', 'manciukuo', 'asia', 'normale');
  armedCamp.nations['manciukuo'].completedFocusIds = ['lib_root', 'lib_armed_1', 'lib_armed_2'];
  armedCamp = startFocus(armedCamp, 'lib_armed_3');
  for (let i = 0; i < 90; i++) {
    if (armedCamp.activeStoryEvent) {
      armedCamp = resolveIdeologyStoryChoice(armedCamp, armedCamp.activeStoryEvent.choices[0].id);
    }
    armedCamp = advanceCampaignDay(armedCamp, () => 0.99);
    if (!armedCamp.nations['manciukuo'].puppetOf) break;
  }
  assert.equal(armedCamp.nations['manciukuo'].puppetOf, null);
  assert.equal(isAtWarWith(armedCamp, 'manciukuo', 'giappone'), true);

  // 2. Overlord actions: Japan managing Manchukuo
  let ovCamp = createNewCampaign(ALL_STATES, 'ww2', 'giappone', 'asia', 'normale');
  ovCamp.nations['giappone'].politicalPower = 800;
  const puppets = getOwnedPuppets(ovCamp.nations, 'giappone');
  assert.ok(puppets.some((p) => p.slug === 'manciukuo'));

  const facBefore = ovCamp.nations['giappone'].civilianFactories;
  ovCamp = performOverlordPuppetAction(ovCamp, 'manciukuo', 'demand_tribute');
  assert.equal(ovCamp.nations['giappone'].civilianFactories, facBefore + 2);

  const jpDivsBefore = ovCamp.nations['giappone'].divisions;
  ovCamp = performOverlordPuppetAction(ovCamp, 'manciukuo', 'levy_divisions');
  assert.equal(ovCamp.nations['giappone'].divisions, jpDivsBefore + 2);

  // Centralize twice to drop below annexation threshold <= 22, then annex!
  ovCamp = performOverlordPuppetAction(ovCamp, 'manciukuo', 'reduce_autonomy');
  ovCamp = performOverlordPuppetAction(ovCamp, 'manciukuo', 'reduce_autonomy');
  assert.ok(
    getEffectiveAutonomyScore(ovCamp.nations['manciukuo']) <= ANNEX_PUPPET_AUTONOMY_THRESHOLD
  );
  const annexed = performOverlordPuppetAction(ovCamp, 'manciukuo', 'annex_puppet');
  assert.equal(annexed.nations['manciukuo'].annexedBy, 'giappone');

  // Release puppet frees it sovereign
  const released = performOverlordPuppetAction(ovCamp, 'manciukuo', 'release_puppet');
  assert.equal(released.nations['manciukuo'].puppetOf, null);
  assert.equal(released.nations['manciukuo'].annexedBy, null);
});

test('partial-region territorial claims seed historically, expand via Focus Tree/fabrication, discount war justification, and transfer only claimed tiles', () => {
  // 1. Historical partial-region claims across all 3 eras
  for (const era of ['ww1', 'ww2', 'modern'] as const) {
    const camp = createNewCampaign(ALL_STATES, era, 'italia', 'europa_eurasia', 'normale');
    assert.ok(
      camp.claims.length >= 4,
      `${era} must seed >= 4 historical partial-region claims (got ${camp.claims.length})`
    );

    // Ensure no historical claim set ever claims 100% of a multi-tile nation
    const claimsByPair = new Map<string, number>();
    for (const c of camp.claims) {
      const prov = camp.provinces[c.provinceId];
      assert.ok(prov, `Claim ${c.id} must reference a real province`);
      const key = `${c.claimantSlug}->${prov.ownerSlug}`;
      claimsByPair.set(key, (claimsByPair.get(key) ?? 0) + 1);
    }
    for (const [pair, count] of claimsByPair.entries()) {
      const targetSlug = pair.split('->')[1];
      const totalTargetTiles = Object.values(camp.provinces).filter(
        (p) => p.ownerSlug === targetSlug
      ).length;
      if (totalTargetTiles > 1) {
        assert.ok(
          count < totalTargetTiles,
          `${era} claims ${pair} must target ONLY part of the target nation (${count}/${totalTargetTiles})`
        );
      }
    }
  }

  // 2. WW2 Italy starts with historical claims on France / Yugoslavia & gets war justification discount
  let ww2 = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'europa_eurasia', 'normale');
  const itClaims = getActiveClaimsHeldBy(ww2.claims, ww2.provinces, 'italia');
  assert.ok(itClaims.length >= 2, `WW2 Italy must hold historical partial-region claims (got ${itClaims.length})`);
  const claimedTargetSlug = ww2.provinces[itClaims[0].provinceId].ownerSlug;
  const claimsOnTarget = getActiveClaimsAgainst(
    ww2.claims,
    ww2.provinces,
    'italia',
    claimedTargetSlug
  );
  assert.ok(claimsOnTarget.length >= 1);

  const withoutClaimJust = calculateWarJustification(
    ww2.nations['italia'],
    ww2.nations[claimedTargetSlug],
    0
  );
  const withClaimJust = calculateWarJustification(
    ww2.nations['italia'],
    ww2.nations[claimedTargetSlug],
    claimsOnTarget.length
  );
  assert.ok(
    withClaimJust.daysTotal < withoutClaimJust.daysTotal,
    'Holding claims must significantly shorten war justification duration'
  );
  assert.ok(
    withClaimJust.ppCost < withoutClaimJust.ppCost,
    'Holding claims must reduce war justification PP cost'
  );

  // 3. Focus Tree (pol_claims_1 -> pol_claims_2) dynamically generates Focus-sourced border claims
  ww2.nations['italia'].completedFocusIds = ['pol_root'];
  const beforeFocusClaims = getActiveClaimsHeldBy(ww2.claims, ww2.provinces, 'italia').length;
  ww2 = startFocus(ww2, 'pol_claims_1');
  for (let i = 0; i < 65; i++) {
    if (ww2.activeStoryEvent) {
      ww2 = resolveIdeologyStoryChoice(ww2, ww2.activeStoryEvent.choices[0].id);
    }
    ww2 = advanceCampaignDay(ww2, () => 0.99);
    if (ww2.nations['italia'].completedFocusIds.includes('pol_claims_1')) break;
  }
  const afterFocus1Claims = getActiveClaimsHeldBy(ww2.claims, ww2.provinces, 'italia');
  assert.ok(
    afterFocus1Claims.length > beforeFocusClaims,
    'Completing pol_claims_1 must add new partial-region claims'
  );
  assert.ok(
    afterFocus1Claims.some((c) => c.source === 'focus'),
    'Focus-generated claims must be tagged with source "focus"'
  );

  // 4. Fabricate border claim & Demand claimed territories (transfers ONLY claimed tiles when overwhelming)
  ww2.nations['italia'].politicalPower = 500;
  const countBeforeFab = getActiveClaimsAgainst(
    ww2.claims,
    ww2.provinces,
    'italia',
    claimedTargetSlug
  ).length;
  ww2 = fabricateBorderClaim(ww2, claimedTargetSlug);
  const countAfterFab = getActiveClaimsAgainst(
    ww2.claims,
    ww2.provinces,
    'italia',
    claimedTargetSlug
  ).length;
  assert.equal(countAfterFab, countBeforeFab + 1);

  // Make Italy overwhelmingly stronger than target so target cedes ONLY the claimed sub-tiles
  ww2.nations['italia'].powerScore = 98;
  ww2.nations['italia'].divisions = 120;
  ww2.nations[claimedTargetSlug].powerScore = 15;
  ww2.nations[claimedTargetSlug].divisions = 4;
  const claimedIds = getActiveClaimsAgainst(
    ww2.claims,
    ww2.provinces,
    'italia',
    claimedTargetSlug
  ).map((c) => c.provinceId);
  const targetTileCountBefore = Object.values(ww2.provinces).filter(
    (p) => p.ownerSlug === claimedTargetSlug
  ).length;

  // Refusal branch grants immediate 45-day Casus Belli without transferring tiles
  const refused = demandClaimedTerritories(ww2, claimedTargetSlug, () => 0.99);
  assert.equal(
    refused.nations['italia'].casusBelliTargets[claimedTargetSlug],
    45,
    'Refusing claimed territories demand must grant 45-day Casus Belli'
  );
  assert.equal(refused.provinces[claimedIds[0]].ownerSlug, claimedTargetSlug);

  // Acceptance branch transfers ONLY the claimed sub-tiles
  ww2 = demandClaimedTerritories(ww2, claimedTargetSlug, () => 0.01);
  for (const pid of claimedIds) {
    assert.equal(
      ww2.provinces[pid].ownerSlug,
      'italia',
      `Claimed tile ${pid} must transfer to Italy upon acceptance`
    );
  }
  const targetTileCountAfter = Object.values(ww2.provinces).filter(
    (p) => p.ownerSlug === claimedTargetSlug
  ).length;
  assert.equal(
    targetTileCountAfter,
    targetTileCountBefore - claimedIds.length,
    'Target must keep all its unclaimed tiles (partial-region cession, not full annexation)'
  );

  // 5. Peaceful cession (cedeClaimedTerritories) when another state claims player tiles
  let cedeCamp = createNewCampaign(ALL_STATES, 'ww2', 'francia', 'europa_eurasia', 'normale');
  const itClaimsOnFr = getActiveClaimsAgainst(
    cedeCamp.claims,
    cedeCamp.provinces,
    'italia',
    'francia'
  );
  assert.ok(itClaimsOnFr.length >= 1, 'WW2 Italy must hold historical claims on France');
  cedeCamp = cedeClaimedTerritories(cedeCamp, 'italia');
  for (const c of itClaimsOnFr) {
    assert.equal(cedeCamp.provinces[c.provinceId].ownerSlug, 'italia');
  }
});

test('large countries are deeply subdivided into finer organic tiles with no giant slabs', () => {
  const mod = createNewCampaign(ALL_STATES, 'modern', 'italia', 'world', 'normale');
  const ww2 = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'world', 'normale');

  const countBySlug = (camp: typeof mod, slug: string) =>
    Object.values(camp.provinces).filter((p) => p.ownerSlug === slug).length;

  assert.ok(countBySlug(mod, 'russia') >= 650, `Modern Russia should be finely subdivided (got ${countBySlug(mod, 'russia')})`);
  assert.ok(countBySlug(ww2, 'russia') >= 800, `WW2 USSR should be finely subdivided (got ${countBySlug(ww2, 'russia')})`);
  assert.ok(countBySlug(mod, 'canada') >= 400, `Canada should be finely subdivided (got ${countBySlug(mod, 'canada')})`);
  assert.ok(countBySlug(mod, 'stati-uniti') >= 320, `USA should be finely subdivided (got ${countBySlug(mod, 'stati-uniti')})`);
  assert.ok(countBySlug(mod, 'cina') >= 280, `China should be finely subdivided (got ${countBySlug(mod, 'cina')})`);
  assert.ok(countBySlug(mod, 'brasile') >= 200, `Brazil should be finely subdivided (got ${countBySlug(mod, 'brasile')})`);
  assert.ok(countBySlug(mod, 'australia') >= 200, `Australia should be finely subdivided (got ${countBySlug(mod, 'australia')})`);
  assert.ok(countBySlug(ww2, 'africa-francese') >= 280, `WW2 French Africa should be finely subdivided (got ${countBySlug(ww2, 'africa-francese')})`);
  assert.ok(countBySlug(mod, 'kazakistan') >= 95, `Kazakhstan should be finely subdivided (got ${countBySlug(mod, 'kazakistan')})`);
  assert.ok(countBySlug(mod, 'india') >= 85, `India should be finely subdivided (got ${countBySlug(mod, 'india')})`);

  // Greenland tiles under Denmark should carry authentic Greenlandic naming
  const dkProvs = Object.values(mod.provinces).filter((p) => p.ownerSlug === 'danimarca');
  assert.ok(dkProvs.length >= 90, `Denmark + Greenland should be finely subdivided (got ${dkProvs.length})`);
  assert.ok(
    dkProvs.some((p) => p.regionName.includes('Groenlandia') || p.name.includes('Nuuk')),
    'Greenland sub-tiles must carry Greenlandic region/city naming'
  );

  // Verify every nation's territoryValuePct still sums to exact 100% even with 1000+ tiles
  for (const camp of [mod, ww2]) {
    const sums: Record<string, number> = {};
    for (const p of Object.values(camp.provinces)) {
      sums[p.ownerSlug] = (sums[p.ownerSlug] ?? 0) + p.territoryValuePct;
    }
    for (const [slug, total] of Object.entries(sums)) {
      assert.equal(total, 100, `Nation ${slug} territoryValuePct must sum to exact 100 (got ${total})`);
    }
  }
});

test('territory-spanning nation labels scale across full landmasses and leader portraits resolve for major powers', () => {
  const ww2 = createNewCampaign(ALL_STATES, 'ww2', 'italia', 'world', 'normale');
  const ussrProvs = Object.values(ww2.provinces).filter((p) => p.ownerSlug === 'russia');
  const itProvs = Object.values(ww2.provinces).filter((p) => p.ownerSlug === 'italia');
  const belProvs = Object.values(ww2.provinces).filter((p) => p.ownerSlug === 'belgio');

  const ussrLabel = computeTerritoryLabelFromProvinces('Unione Sovietica', ussrProvs);
  const itLabel = computeTerritoryLabelFromProvinces("Regno d'Italia", itProvs);
  const belLabel = computeTerritoryLabelFromProvinces('Belgio', belProvs);

  assert.ok(
    ussrLabel.spanWidth > itLabel.spanWidth * 3,
    `USSR label spanWidth (${ussrLabel.spanWidth}) must sweep much wider than Italy (${itLabel.spanWidth})`
  );
  assert.ok(
    ussrLabel.fontSize > belLabel.fontSize * 2,
    `USSR label fontSize (${ussrLabel.fontSize}) must be significantly larger than Belgium (${belLabel.fontSize})`
  );

  const rectPlacement = computeTerritoryLabelFromPath(
    'Unione Sovietica',
    'M 100 100 L 420 100 L 420 210 L 100 210 Z',
    [260, 155]
  );
  assert.ok(Math.abs(rectPlacement.cx - 260) < 2);
  assert.ok(Math.abs(rectPlacement.cy - 155) < 2);
  assert.ok(rectPlacement.spanWidth > 220);

  const wrapped = splitCartographicLabel('Africa Coloniale Britannica', 60, 50);
  assert.equal(wrapped.length, 2);

  for (const slug of ['francia', 'stati-uniti', 'regno-unito', 'germania', 'italia', 'giappone', 'russia']) {
    assert.ok(getLeaderPortraitPath(slug, 'ww2'), `Missing WW2 portrait for ${slug}`);
  }
  for (const slug of ['francia', 'stati-uniti', 'regno-unito', 'germania', 'italia', 'austria', 'russia']) {
    assert.ok(getLeaderPortraitPath(slug, 'ww1'), `Missing WW1 portrait for ${slug}`);
  }
  for (const slug of ['stati-uniti', 'cina', 'russia', 'regno-unito', 'francia', 'germania', 'italia']) {
    assert.ok(getLeaderPortraitPath(slug, 'modern'), `Missing Modern portrait for ${slug}`);
  }
  assert.equal(
    getLeaderPortraitPath('africa-francese', 'ww2', 'francia'),
    './assets/leaders/ww2_francia.jpg',
    'Colonial puppet must fall back to sovereign portrait'
  );
});





