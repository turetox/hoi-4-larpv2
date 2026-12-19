import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_STATES } from '../data/allStates';
import {
  adoptSubIdeology,
  advanceCampaignDay,
  calculateUltimatumAcceptance,
  calculateWarJustification,
  callAllyIntoWar,
  canCpuSendUltimatumTo,
  canResearchTech,
  changeConscriptionLaw,
  computeNationCapitulationStatus,
  computeRecruitableManpower,
  createCustomCampaign,
  createNewCampaign,
  declareWar,
  evaluateFormableEmpiresForPlayer,
  finalizePeaceConference,
  findProvincePath,
  formHistoricalEmpire,
  getHistoricalEmpireById,
  HISTORICAL_EMPIRES,
  orderAllPlayerArmiesAdvance,
  orderArmyMove,
  performPoliticalAction,
  pickRandomSetup,
  recruitDivision,
  respondToIncomingUltimatum,
  runCpuPeaceConferenceTurn,
  sendPlayerUltimatum,
  startFocus,
  startResearch,
  startWarJustification,
  togglePeaceProvinceDemand,
} from './gameEngine';
import { buildCustomEmpirePlacement, resolveEmpireProvincesOnMap } from './historicalEmpires';
import { getResearchSlotsForPower, getTerritorialPositioning } from './worldGeoData';
import { THEATER_OPTIONS, type TheaterId } from './gameTypes';
import { MACRO_GROUP_ORDER, SUB_IDEOLOGIES } from './ideologySystem';
import {
  computeCustomGeoBounds,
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
  const estimate = calculateUltimatumAcceptance(
    camp.nations['germania'],
    camp.nations['lussemburgo'],
    'territorio'
  );
  assert.ok(estimate.chance > 45, 'Superpower ultimatum to tiny neighbor has high acceptance');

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

