import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_STATES, STATES_BY_SLUG } from '../data/allStates';
import { GLOBAL_ERAS } from '../data/globalEras';
import { IDEOLOGIES_CATALOG } from '../data/ideologiesCatalog';
import {
  buildRepoFileIndex,
  compareStates,
  computeIdeologyDistribution,
  filterStates,
  generateGlobalEraMarkdown,
  generateRepositoryReadme,
  generateStateMarkdown,
  validateDatasetIntegrity,
} from './atlasEngine';

test('dataset contains all 197 unique sovereign and recognized states with complete coverage', () => {
  const report = validateDatasetIntegrity(ALL_STATES);

  assert.equal(report.totalStates, 197);
  assert.equal(report.monographCount, 30);
  assert.equal(report.compactCount, 167);
  assert.deepEqual(report.duplicateSlugs, []);
  assert.deepEqual(report.duplicateIsoCodes, []);
  assert.deepEqual(report.statesMissingIdeologies, []);
  assert.deepEqual(report.statesMissingExponents, []);

  assert.deepEqual(report.regionCounts, {
    europa: 47,
    americhe: 35,
    asia: 47,
    africa: 54,
    oceania: 14,
  });
  assert.ok(report.totalIdeologyEntries >= 850, 'Expected at least 850 documented ideology entries');
  assert.ok(report.totalExponents >= 1600, 'Expected at least 1600 documented historical and modern exponents');
});

test('accent-insensitive search matches exponents, parties, and historical titles across eras', () => {
  const gramsci = filterStates(ALL_STATES, { query: 'Gramsci' });
  assert.ok(gramsci.some((s) => s.slug === 'italia'));

  const peron = filterStates(ALL_STATES, { query: 'peron' });
  assert.ok(peron.some((s) => s.slug === 'argentina'));

  const mandela = filterStates(ALL_STATES, { query: 'Mandela' });
  assert.ok(mandela.some((s) => s.slug === 'sudafrica'));

  const hoChiMinh = filterStates(ALL_STATES, { query: 'Ho Chi Minh' });
  assert.ok(hoChiMinh.some((s) => s.slug === 'vietnam'));

  const wilson = filterStates(ALL_STATES, { query: 'Woodrow Wilson' });
  assert.ok(wilson.some((s) => s.slug === 'stati-uniti'));
});

test('filtering by era and ideology family narrows states accurately', () => {
  const ww2Fascist = filterStates(ALL_STATES, {
    era: 'ww2',
    ideologyFamily: 'fascismo_autoritarismo',
    region: 'europa',
  });
  assert.ok(ww2Fascist.some((s) => s.slug === 'italia'));
  assert.ok(ww2Fascist.some((s) => s.slug === 'germania'));

  const modernMonographs = filterStates(ALL_STATES, {
    depthTier: 'monografia',
    region: 'europa',
  });
  assert.equal(modernMonographs.length, 12);
});

test('cross-era ideology distribution tracks historical shifts across 1WW, 2WW and Modern', () => {
  const dist = computeIdeologyDistribution(ALL_STATES);
  assert.equal(dist.length, 12);

  const ecol = dist.find((d) => d.family === 'ecologismo');
  assert.ok(ecol);
  assert.ok(ecol.counts.modern > ecol.counts.ww1, 'Ecologism should grow strongly in Modern era');

  const fasc = dist.find((d) => d.family === 'fascismo_autoritarismo');
  assert.ok(fasc);
  assert.ok(fasc.counts.ww2 > 0);
});

test('compareStates identifies shared and distinct ideology families across eras', () => {
  const comparison = compareStates(STATES_BY_SLUG['italia'], STATES_BY_SLUG['germania']);
  assert.ok(comparison.byEra.ww2.sharedFamilies.includes('fascismo_autoritarismo'));
  assert.ok(comparison.byEra.modern.sharedFamilies.includes('socialdemocrazia'));
});

test('markdown generators produce complete structured dossiers and repository index', () => {
  const italyMd = generateStateMarkdown(STATES_BY_SLUG['italia']);
  assert.ok(italyMd.includes('# Italia'));
  assert.ok(italyMd.includes('Prima Guerra Mondiale (1914–1918)'));
  assert.ok(italyMd.includes('Seconda Guerra Mondiale (1939–1945)'));
  assert.ok(italyMd.includes('Era Moderna e Contemporanea (1945–2026)'));

  const ww1Md = generateGlobalEraMarkdown(GLOBAL_ERAS.ww1);
  assert.ok(ww1Md.includes('Woodrow Wilson'));

  const readme = generateRepositoryReadme(ALL_STATES);
  assert.ok(readme.includes('197'));
  assert.equal(IDEOLOGIES_CATALOG.length, 12);
  assert.equal(buildRepoFileIndex(ALL_STATES).length, 197 + 5);
});
