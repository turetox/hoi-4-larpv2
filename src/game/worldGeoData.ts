import { EraId, RegionId, StateRecord } from '../data/types';
import { PowerTier, TerritorialPositioning } from './gameTypes';

/**
 * Stylized vector continent outlines on a 1000 x 500 equirectangular war-table projection.
 * lon: -180..+180 -> x: 0..1000
 * lat: +85..-60  -> y: 0..500
 */
export function projectLonLat(lon: number, lat: number): [number, number] {
  const x = Math.round(((lon + 180) / 360) * 1000);
  const clampedLat = Math.max(-58, Math.min(82, lat));
  const y = Math.round(((82 - clampedLat) / 140) * 500);
  return [x, y];
}

export const WORLD_LANDMASS_PATHS: { id: string; label: string; d: string }[] = [
  {
    id: 'north-america',
    label: 'Nord America',
    d: 'M 42 74 L 118 58 L 190 54 L 245 70 L 295 102 L 320 132 L 296 156 L 270 182 L 252 212 L 238 228 L 236 250 L 258 264 L 246 276 L 214 252 L 194 218 L 160 188 L 138 156 L 104 128 L 58 102 Z',
  },
  {
    id: 'greenland',
    label: 'Groenlandia',
    d: 'M 334 26 L 408 22 L 434 48 L 402 88 L 364 92 L 336 62 Z',
  },
  {
    id: 'south-america',
    label: 'Sud America',
    d: 'M 256 266 L 298 262 L 348 286 L 392 318 L 382 368 L 346 418 L 312 466 L 294 474 L 284 432 L 272 370 L 254 324 L 246 286 Z',
  },
  {
    id: 'europe',
    label: 'Europa',
    d: 'M 468 152 L 484 128 L 516 112 L 518 76 L 548 54 L 586 58 L 604 82 L 622 96 L 624 148 L 598 164 L 574 166 L 552 178 L 534 166 L 516 178 L 494 176 L 474 172 Z',
  },
  {
    id: 'uk-ireland',
    label: 'Isole Britanniche',
    d: 'M 476 110 L 494 104 L 502 126 L 482 134 Z',
  },
  {
    id: 'africa',
    label: 'Africa',
    d: 'M 462 184 L 520 176 L 574 188 L 602 222 L 642 252 L 634 304 L 608 358 L 576 416 L 548 422 L 528 378 L 518 318 L 496 292 L 456 276 L 444 236 Z',
  },
  {
    id: 'madagascar',
    label: 'Madagascar',
    d: 'M 624 352 L 638 354 L 636 392 L 622 388 Z',
  },
  {
    id: 'asia',
    label: 'Asia',
    d: 'M 604 82 L 664 56 L 758 50 L 856 58 L 938 78 L 922 114 L 876 142 L 858 178 L 842 218 L 814 248 L 788 264 L 764 236 L 734 268 L 708 272 L 686 228 L 656 226 L 624 236 L 602 214 L 582 182 L 606 164 L 624 146 Z',
  },
  {
    id: 'japan',
    label: 'Giappone',
    d: 'M 874 148 L 892 142 L 896 174 L 876 184 Z',
  },
  {
    id: 'maritime-sea',
    label: 'Arcipelago Sud-Est Asiatico',
    d: 'M 786 278 L 832 282 L 866 298 L 882 312 L 836 312 L 792 300 Z',
  },
  {
    id: 'australia',
    label: 'Australia',
    d: 'M 812 346 L 874 334 L 916 364 L 912 412 L 866 426 L 818 408 L 806 376 Z',
  },
  {
    id: 'new-zealand',
    label: 'Nuova Zelanda',
    d: 'M 946 418 L 964 414 L 958 452 L 938 450 Z',
  },
];

// Geographic coordinates [lon, lat] for accurate map placement of all key & regional nations
const NATION_LON_LAT: Record<string, [number, number]> = {
  // Europe
  italia: [12.5, 42.5],
  germania: [10.4, 51.1],
  francia: [2.2, 46.6],
  'regno-unito': [-2.0, 54.0],
  russia: [60.0, 58.0],
  spagna: [-3.7, 40.4],
  polonia: [19.1, 52.1],
  ucraina: [31.2, 48.5],
  austria: [14.5, 47.5],
  ungheria: [19.5, 47.2],
  grecia: [22.9, 39.1],
  svezia: [16.5, 62.0],
  portogallo: [-8.2, 39.5],
  irlanda: [-8.2, 53.3],
  'paesi-bassi': [5.3, 52.2],
  belgio: [4.5, 50.5],
  lussemburgo: [6.1, 49.8],
  svizzera: [8.2, 46.8],
  danimarca: [9.5, 56.1],
  norvegia: [9.0, 61.5],
  finlandia: [25.7, 63.0],
  islanda: [-18.5, 64.9],
  'repubblica-ceca': [15.5, 49.8],
  slovacchia: [19.7, 48.7],
  romania: [25.0, 45.9],
  bulgaria: [25.5, 42.7],
  serbia: [20.9, 44.0],
  jugoslavia: [19.4, 44.2],
  cecoslovacchia: [16.6, 49.4],
  croazia: [15.9, 45.1],
  slovenia: [14.8, 46.1],
  'bosnia-ed-erzegovina': [17.7, 43.9],
  montenegro: [19.3, 42.7],
  'macedonia-del-nord': [21.7, 41.6],
  albania: [20.1, 41.1],
  kosovo: [20.9, 42.6],
  bielorussia: [28.0, 53.7],
  moldavia: [28.6, 47.2],
  estonia: [25.0, 58.6],
  lettonia: [24.6, 56.9],
  lituania: [23.9, 55.2],
  cipro: [33.4, 35.1],
  malta: [14.4, 35.9],
  andorra: [1.5, 42.5],
  monaco: [7.4, 43.7],
  'san-marino': [12.45, 43.93],
  liechtenstein: [9.55, 47.16],
  'citta-del-vaticano': [12.45, 41.9],

  // Americas
  'stati-uniti': [-98.5, 39.8],
  canada: [-106.3, 56.1],
  messico: [-102.5, 23.6],
  brasile: [-51.9, -14.2],
  argentina: [-64.0, -36.0],
  cuba: [-79.0, 21.5],
  cile: [-71.5, -35.6],
  colombia: [-74.3, 4.5],
  peru: [-75.0, -9.2],
  venezuela: [-66.5, 6.4],
  ecuador: [-78.1, -1.8],
  bolivia: [-63.5, -16.3],
  paraguay: [-58.4, -23.4],
  uruguay: [-55.8, -32.5],
  guyana: [-58.9, 4.9],
  suriname: [-56.0, 4.0],
  guatemala: [-90.2, 15.8],
  belize: [-88.5, 17.2],
  honduras: [-86.2, 15.2],
  'el-salvador': [-88.9, 13.8],
  nicaragua: [-85.2, 12.9],
  'costa-rica': [-84.0, 9.7],
  panama: [-80.8, 8.5],
  giamaica: [-77.3, 18.1],
  haiti: [-72.3, 19.0],
  'repubblica-dominicana': [-70.2, 18.7],
  bahamas: [-77.4, 24.5],
  barbados: [-59.5, 13.2],
  'trinidad-e-tobago': [-61.2, 10.6],
  'antigua-e-barbuda': [-61.8, 17.1],
  dominica: [-61.4, 15.4],
  grenada: [-61.7, 12.1],
  'saint-kitts-e-nevis': [-62.7, 17.3],
  'santa-lucia': [-61.0, 13.9],
  'saint-vincent-e-grenadine': [-61.2, 13.2],

  // Asia
  cina: [114.5, 31.2],
  'cina-comunista': [109.5, 36.6],
  manciukuo: [125.3, 44.2],
  shanxi: [112.5, 38.2],
  'xibei-san-ma': [100.5, 36.4],
  sinkiang: [86.0, 41.5],
  yunnan: [101.8, 25.0],
  guangxi: [110.2, 23.6],
  tibet: [88.5, 31.2],
  giappone: [138.2, 36.2],
  india: [78.9, 21.5],
  turchia: [35.2, 39.0],
  iran: [53.7, 32.4],
  'arabia-saudita': [45.0, 24.0],
  israele: [34.8, 31.5],
  palestina: [35.2, 31.9],
  'corea-del-sud': [127.8, 36.5],
  'corea-del-nord': [127.5, 40.3],
  indonesia: [113.9, -1.5],
  vietnam: [108.3, 14.1],
  pakistan: [69.3, 30.4],
  taiwan: [121.0, 23.7],
  iraq: [43.7, 33.2],
  siria: [38.9, 35.0],
  giordania: [36.2, 31.2],
  libano: [35.8, 33.8],
  kuwait: [47.5, 29.3],
  bahrein: [50.5, 26.0],
  qatar: [51.2, 25.3],
  'emirati-arabi-uniti': [54.0, 23.8],
  oman: [56.0, 21.0],
  yemen: [48.5, 15.5],
  georgia: [43.4, 42.3],
  armenia: [45.0, 40.1],
  azerbaigian: [47.6, 40.1],
  kazakistan: [66.9, 48.0],
  uzbekistan: [64.6, 41.4],
  turkmenistan: [59.5, 39.0],
  kirghizistan: [74.8, 41.2],
  tagikistan: [71.3, 38.9],
  afghanistan: [67.7, 33.9],
  bangladesh: [90.3, 23.7],
  'sri-lanka': [80.7, 7.9],
  nepal: [84.1, 28.4],
  bhutan: [90.4, 27.5],
  maldive: [73.2, 3.2],
  myanmar: [96.0, 21.9],
  thailandia: [100.9, 15.8],
  laos: [102.5, 19.8],
  cambogia: [105.0, 12.6],
  malesia: [101.9, 4.2],
  singapore: [103.8, 1.35],
  brunei: [114.7, 4.5],
  filippine: [121.8, 12.9],
  'timor-est': [125.7, -8.9],
  mongolia: [103.8, 46.8],

  // Africa
  egitto: [30.8, 26.8],
  sudafrica: [22.9, -30.5],
  nigeria: [8.7, 9.1],
  etiopia: [40.5, 9.1],
  algeria: [1.6, 28.0],
  marocco: [-7.1, 31.8],
  tunisia: [9.5, 33.9],
  libia: [17.2, 26.3],
  sudan: [30.2, 15.6],
  'sudan-del-sud': [31.3, 6.9],
  mauritania: [-10.9, 21.0],
  mali: [-4.0, 17.6],
  niger: [8.1, 17.6],
  ciad: [18.7, 15.5],
  senegal: [-14.4, 14.5],
  gambia: [-15.3, 13.4],
  'guinea-bissau': [-15.2, 11.8],
  guinea: [-10.8, 10.0],
  'sierra-leone': [-11.8, 8.5],
  liberia: [-9.4, 6.4],
  'costa-d-avorio': [-5.5, 7.5],
  ghana: [-1.0, 7.9],
  togo: [0.8, 8.6],
  benin: [2.3, 9.3],
  'burkina-faso': [-1.6, 12.2],
  'capo-verde': [-23.6, 15.1],
  camerun: [12.3, 7.4],
  'repubblica-centrafricana': [20.9, 6.6],
  'guinea-equatoriale': [10.3, 1.6],
  gabon: [11.6, -0.8],
  'repubblica-del-congo': [15.8, -0.2],
  'repubblica-democratica-del-congo': [21.7, -4.0],
  'sao-tome-e-principe': [6.6, 0.2],
  kenya: [37.9, -0.0],
  tanzania: [34.9, -6.4],
  uganda: [32.3, 1.4],
  ruanda: [29.9, -1.9],
  burundi: [29.9, -3.4],
  somalia: [46.2, 5.2],
  gibuti: [42.6, 11.8],
  eritrea: [39.8, 15.2],
  angola: [17.9, -11.2],
  zambia: [27.8, -13.1],
  zimbabwe: [29.1, -19.0],
  malawi: [34.3, -13.2],
  mozambico: [35.5, -18.7],
  namibia: [18.5, -22.9],
  botswana: [24.7, -22.3],
  lesotho: [28.2, -29.6],
  eswatini: [31.5, -26.5],
  madagascar: [46.9, -18.8],
  mauritius: [57.5, -20.3],
  seychelles: [55.5, -4.7],
  comore: [43.3, -11.6],

  // Oceania
  australia: [133.8, -25.3],
  'nuova-zelanda': [174.8, -40.9],
  'papua-nuova-guinea': [144.0, -6.3],
  figi: [178.0, -17.7],
  'isole-salomone': [160.2, -9.6],
  vanuatu: [166.9, -15.4],
  samoa: [-172.1, -13.8],
  tonga: [-175.2, -21.2],
  kiribati: [-157.4, 1.9],
  micronesia: [158.2, 6.9],
  'isole-marshall': [171.2, 7.1],
  palau: [134.5, 7.5],
  nauru: [166.9, -0.5],
  tuvalu: [179.2, -7.1],
};

// Key bilateral land borders (symmetric)
const BORDER_PAIRS: [string, string][] = [
  ['italia', 'francia'],
  ['italia', 'svizzera'],
  ['italia', 'austria'],
  ['italia', 'slovenia'],
  ['italia', 'san-marino'],
  ['italia', 'citta-del-vaticano'],
  ['germania', 'francia'],
  ['germania', 'polonia'],
  ['germania', 'austria'],
  ['germania', 'svizzera'],
  ['germania', 'paesi-bassi'],
  ['germania', 'belgio'],
  ['germania', 'danimarca'],
  ['germania', 'repubblica-ceca'],
  ['germania', 'lussemburgo'],
  ['francia', 'spagna'],
  ['francia', 'belgio'],
  ['francia', 'svizzera'],
  ['francia', 'lussemburgo'],
  ['francia', 'andorra'],
  ['francia', 'monaco'],
  ['spagna', 'portogallo'],
  ['spagna', 'andorra'],
  ['regno-unito', 'irlanda'],
  ['polonia', 'russia'],
  ['polonia', 'ucraina'],
  ['polonia', 'bielorussia'],
  ['polonia', 'lituania'],
  ['polonia', 'repubblica-ceca'],
  ['polonia', 'slovacchia'],
  ['russia', 'ucraina'],
  ['russia', 'bielorussia'],
  ['russia', 'finlandia'],
  ['russia', 'norvegia'],
  ['russia', 'estonia'],
  ['russia', 'lettonia'],
  ['russia', 'lituania'],
  ['russia', 'georgia'],
  ['russia', 'azerbaigian'],
  ['russia', 'kazakistan'],
  ['russia', 'cina'],
  ['russia', 'mongolia'],
  ['russia', 'corea-del-nord'],
  ['ucraina', 'bielorussia'],
  ['ucraina', 'romania'],
  ['ucraina', 'moldavia'],
  ['ucraina', 'ungheria'],
  ['ucraina', 'slovacchia'],
  ['austria', 'ungheria'],
  ['austria', 'slovacchia'],
  ['austria', 'repubblica-ceca'],
  ['austria', 'slovenia'],
  ['austria', 'svizzera'],
  ['austria', 'liechtenstein'],
  ['ungheria', 'romania'],
  ['ungheria', 'serbia'],
  ['ungheria', 'croazia'],
  ['ungheria', 'slovacchia'],
  ['ungheria', 'slovenia'],
  ['grecia', 'turchia'],
  ['grecia', 'bulgaria'],
  ['grecia', 'macedonia-del-nord'],
  ['grecia', 'albania'],
  ['svezia', 'norvegia'],
  ['svezia', 'finlandia'],
  ['serbia', 'croazia'],
  ['serbia', 'bosnia-ed-erzegovina'],
  ['serbia', 'montenegro'],
  ['serbia', 'kosovo'],
  ['serbia', 'romania'],
  ['serbia', 'bulgaria'],
  ['serbia', 'macedonia-del-nord'],
  ['jugoslavia', 'italia'],
  ['jugoslavia', 'austria'],
  ['jugoslavia', 'ungheria'],
  ['jugoslavia', 'romania'],
  ['jugoslavia', 'bulgaria'],
  ['jugoslavia', 'grecia'],
  ['jugoslavia', 'albania'],
  ['cecoslovacchia', 'germania'],
  ['cecoslovacchia', 'polonia'],
  ['cecoslovacchia', 'austria'],
  ['cecoslovacchia', 'ungheria'],
  ['cecoslovacchia', 'romania'],
  ['italia', 'albania'],
  ['turchia', 'bulgaria'],
  ['turchia', 'siria'],
  ['turchia', 'iraq'],
  ['turchia', 'iran'],
  ['turchia', 'georgia'],
  ['turchia', 'armenia'],
  ['stati-uniti', 'canada'],
  ['stati-uniti', 'messico'],
  ['messico', 'guatemala'],
  ['messico', 'belize'],
  ['brasile', 'argentina'],
  ['brasile', 'uruguay'],
  ['brasile', 'paraguay'],
  ['brasile', 'bolivia'],
  ['brasile', 'peru'],
  ['brasile', 'colombia'],
  ['brasile', 'venezuela'],
  ['brasile', 'guyana'],
  ['brasile', 'suriname'],
  ['argentina', 'cile'],
  ['argentina', 'bolivia'],
  ['argentina', 'paraguay'],
  ['argentina', 'uruguay'],
  ['colombia', 'venezuela'],
  ['colombia', 'ecuador'],
  ['colombia', 'peru'],
  ['colombia', 'panama'],
  ['cina', 'india'],
  ['cina', 'pakistan'],
  ['cina', 'vietnam'],
  ['cina', 'corea-del-nord'],
  ['cina', 'mongolia'],
  ['cina', 'kazakistan'],
  ['cina', 'myanmar'],
  ['cina', 'laos'],
  ['cina', 'nepal'],
  ['cina', 'bhutan'],
  ['cina', 'afghanistan'],
  // Post-Qing 1936 Chinese Faction Borders
  ['cina', 'cina-comunista'],
  ['cina', 'manciukuo'],
  ['cina', 'shanxi'],
  ['cina', 'xibei-san-ma'],
  ['cina', 'yunnan'],
  ['cina', 'guangxi'],
  ['cina', 'tibet'],
  ['cina-comunista', 'shanxi'],
  ['cina-comunista', 'xibei-san-ma'],
  ['shanxi', 'manciukuo'],
  ['shanxi', 'mongolia'],
  ['shanxi', 'xibei-san-ma'],
  ['manciukuo', 'russia'],
  ['manciukuo', 'mongolia'],
  ['manciukuo', 'corea-giapponese'],
  ['xibei-san-ma', 'mongolia'],
  ['xibei-san-ma', 'sinkiang'],
  ['xibei-san-ma', 'tibet'],
  ['sinkiang', 'russia'],
  ['sinkiang', 'mongolia'],
  ['sinkiang', 'tibet'],
  ['sinkiang', 'afghanistan'],
  ['sinkiang', 'raj-britannico'],
  ['tibet', 'raj-britannico'],
  ['tibet', 'nepal'],
  ['tibet', 'bhutan'],
  ['tibet', 'yunnan'],
  ['yunnan', 'guangxi'],
  ['yunnan', 'raj-britannico'],
  ['yunnan', 'indocina-francese'],
  ['guangxi', 'indocina-francese'],
  ['india', 'pakistan'],
  ['india', 'bangladesh'],
  ['india', 'nepal'],
  ['india', 'bhutan'],
  ['india', 'myanmar'],
  ['iran', 'iraq'],
  ['iran', 'afghanistan'],
  ['iran', 'pakistan'],
  ['iran', 'turkmenistan'],
  ['iran', 'azerbaigian'],
  ['iran', 'armenia'],
  ['arabia-saudita', 'iraq'],
  ['arabia-saudita', 'giordania'],
  ['arabia-saudita', 'kuwait'],
  ['arabia-saudita', 'qatar'],
  ['arabia-saudita', 'emirati-arabi-uniti'],
  ['arabia-saudita', 'oman'],
  ['arabia-saudita', 'yemen'],
  ['israele', 'palestina'],
  ['israele', 'egitto'],
  ['israele', 'giordania'],
  ['israele', 'libano'],
  ['israele', 'siria'],
  ['corea-del-sud', 'corea-del-nord'],
  ['vietnam', 'laos'],
  ['vietnam', 'cambogia'],
  ['thailandia', 'myanmar'],
  ['thailandia', 'laos'],
  ['thailandia', 'cambogia'],
  ['thailandia', 'malesia'],
  ['egitto', 'libia'],
  ['egitto', 'sudan'],
  ['algeria', 'marocco'],
  ['algeria', 'tunisia'],
  ['algeria', 'libia'],
  ['algeria', 'mali'],
  ['algeria', 'niger'],
  ['algeria', 'mauritania'],
  ['nigeria', 'camerun'],
  ['nigeria', 'niger'],
  ['nigeria', 'ciad'],
  ['nigeria', 'benin'],
  ['etiopia', 'sudan'],
  ['etiopia', 'sudan-del-sud'],
  ['etiopia', 'kenya'],
  ['etiopia', 'somalia'],
  ['etiopia', 'gibuti'],
  ['etiopia', 'eritrea'],
  ['sudafrica', 'namibia'],
  ['sudafrica', 'botswana'],
  ['sudafrica', 'zimbabwe'],
  ['sudafrica', 'mozambico'],
  ['sudafrica', 'lesotho'],
  ['sudafrica', 'eswatini'],
  ['indonesia', 'malesia'],
  ['indonesia', 'papua-nuova-guinea'],
  ['indonesia', 'timor-est'],
];

const BORDER_MAP: Record<string, Set<string>> = {};
for (const [a, b] of BORDER_PAIRS) {
  if (!BORDER_MAP[a]) BORDER_MAP[a] = new Set();
  if (!BORDER_MAP[b]) BORDER_MAP[b] = new Set();
  BORDER_MAP[a].add(b);
  BORDER_MAP[b].add(a);
}

const REGION_FALLBACK_CENTERS: Record<RegionId, [number, number]> = {
  europa: [15, 49],
  asia: [85, 29],
  africa: [20, 4],
  americhe: [-78, 8],
  oceania: [150, -18],
};

function hashSlug(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getNationLonLat(slug: string, region: RegionId): [number, number] {
  const known = NATION_LON_LAT[slug];
  if (known) return known;
  const [baseLon, baseLat] = REGION_FALLBACK_CENTERS[region];
  const h = hashSlug(slug);
  const dLon = ((h % 36) - 18) * 1.1;
  const dLat = (((h >> 6) % 24) - 12) * 0.9;
  return [baseLon + dLon, baseLat + dLat];
}

export function getNationMapCoords(state: StateRecord): [number, number] {
  const [lon, lat] = getNationLonLat(state.slug, state.region);
  return projectLonLat(lon, lat);
}

export function areDirectNeighbors(slugA: string, slugB: string): boolean {
  if (slugA === slugB) return false;
  return Boolean(BORDER_MAP[slugA]?.has(slugB));
}

export function getTerritorialPositioning(
  a: Pick<StateRecord, 'slug' | 'region' | 'subRegion'>,
  b: Pick<StateRecord, 'slug' | 'region' | 'subRegion'>
): TerritorialPositioning {
  if (areDirectNeighbors(a.slug, b.slug)) {
    return 'confine_diretto';
  }
  if (a.subRegion === b.subRegion && a.region === b.region) {
    return 'stessa_subregione';
  }
  if (a.region === b.region) {
    return 'stessa_regione';
  }
  return 'intercontinentale';
}

export interface NationBaseline {
  power: Record<EraId, number>;
  popMillions: Record<EraId, number>;
}

// Historical & modern calibrated baselines for major and notable powers
const NATION_BASELINES: Record<string, NationBaseline> = {
  'stati-uniti': { power: { ww1: 88, ww2: 96, modern: 98 }, popMillions: { ww1: 99, ww2: 131, modern: 335 } },
  russia: { power: { ww1: 82, ww2: 92, modern: 86 }, popMillions: { ww1: 165, ww2: 170, modern: 144 } },
  germania: { power: { ww1: 90, ww2: 93, modern: 80 }, popMillions: { ww1: 67, ww2: 79, modern: 84 } },
  'regno-unito': { power: { ww1: 91, ww2: 88, modern: 79 }, popMillions: { ww1: 46, ww2: 48, modern: 68 } },
  francia: { power: { ww1: 84, ww2: 80, modern: 81 }, popMillions: { ww1: 40, ww2: 42, modern: 68 } },
  italia: { power: { ww1: 72, ww2: 74, modern: 73 }, popMillions: { ww1: 36, ww2: 44, modern: 59 } },
  cina: { power: { ww1: 48, ww2: 56, modern: 95 }, popMillions: { ww1: 440, ww2: 320, modern: 1410 } },
  'cina-comunista': { power: { ww1: 24, ww2: 38, modern: 38 }, popMillions: { ww1: 8, ww2: 12, modern: 12 } },
  manciukuo: { power: { ww1: 30, ww2: 43, modern: 43 }, popMillions: { ww1: 22, ww2: 36, modern: 36 } },
  shanxi: { power: { ww1: 24, ww2: 30, modern: 30 }, popMillions: { ww1: 12, ww2: 16, modern: 16 } },
  'xibei-san-ma': { power: { ww1: 22, ww2: 28, modern: 28 }, popMillions: { ww1: 10, ww2: 14, modern: 14 } },
  sinkiang: { power: { ww1: 20, ww2: 25, modern: 25 }, popMillions: { ww1: 3.2, ww2: 4.5, modern: 4.5 } },
  yunnan: { power: { ww1: 24, ww2: 31, modern: 31 }, popMillions: { ww1: 20, ww2: 28, modern: 28 } },
  guangxi: { power: { ww1: 30, ww2: 40, modern: 40 }, popMillions: { ww1: 35, ww2: 48, modern: 48 } },
  tibet: { power: { ww1: 18, ww2: 21, modern: 21 }, popMillions: { ww1: 2.8, ww2: 3.5, modern: 3.5 } },
  giappone: { power: { ww1: 74, ww2: 86, modern: 80 }, popMillions: { ww1: 53, ww2: 72, modern: 124 } },
  india: { power: { ww1: 44, ww2: 52, modern: 86 }, popMillions: { ww1: 252, ww2: 318, modern: 1430 } },
  austria: { power: { ww1: 78, ww2: 44, modern: 49 }, popMillions: { ww1: 52, ww2: 6.7, modern: 9.1 } },
  turchia: { power: { ww1: 68, ww2: 56, modern: 72 }, popMillions: { ww1: 21, ww2: 17.8, modern: 85 } },
  brasile: { power: { ww1: 50, ww2: 56, modern: 73 }, popMillions: { ww1: 25, ww2: 41, modern: 216 } },
  spagna: { power: { ww1: 54, ww2: 53, modern: 67 }, popMillions: { ww1: 20.5, ww2: 25.8, modern: 48 } },
  polonia: { power: { ww1: 42, ww2: 60, modern: 68 }, popMillions: { ww1: 25, ww2: 35, modern: 37 } },
  ucraina: { power: { ww1: 38, ww2: 48, modern: 64 }, popMillions: { ww1: 30, ww2: 38, modern: 38 } },
  canada: { power: { ww1: 54, ww2: 66, modern: 72 }, popMillions: { ww1: 7.9, ww2: 11.3, modern: 40 } },
  australia: { power: { ww1: 48, ww2: 58, modern: 69 }, popMillions: { ww1: 4.9, ww2: 7.0, modern: 26.5 } },
  'corea-del-sud': { power: { ww1: 26, ww2: 30, modern: 77 }, popMillions: { ww1: 15, ww2: 22, modern: 51.7 } },
  'corea-del-nord': { power: { ww1: 22, ww2: 28, modern: 56 }, popMillions: { ww1: 6, ww2: 9, modern: 26 } },
  iran: { power: { ww1: 36, ww2: 42, modern: 67 }, popMillions: { ww1: 11, ww2: 14.5, modern: 89 } },
  'arabia-saudita': { power: { ww1: 26, ww2: 34, modern: 68 }, popMillions: { ww1: 2.5, ww2: 3.1, modern: 36 } },
  israele: { power: { ww1: 18, ww2: 26, modern: 74 }, popMillions: { ww1: 0.7, ww2: 1.5, modern: 9.8 } },
  egitto: { power: { ww1: 38, ww2: 46, modern: 64 }, popMillions: { ww1: 12.4, ww2: 16.5, modern: 112 } },
  sudafrica: { power: { ww1: 44, ww2: 52, modern: 60 }, popMillions: { ww1: 6.3, ww2: 10.3, modern: 60 } },
  nigeria: { power: { ww1: 28, ww2: 34, modern: 61 }, popMillions: { ww1: 18, ww2: 24, modern: 223 } },
  messico: { power: { ww1: 46, ww2: 52, modern: 66 }, popMillions: { ww1: 15, ww2: 19.6, modern: 128 } },
  argentina: { power: { ww1: 52, ww2: 54, modern: 58 }, popMillions: { ww1: 7.9, ww2: 14.1, modern: 46 } },
  indonesia: { power: { ww1: 34, ww2: 42, modern: 68 }, popMillions: { ww1: 49, ww2: 70, modern: 277 } },
  pakistan: { power: { ww1: 28, ww2: 36, modern: 65 }, popMillions: { ww1: 20, ww2: 30, modern: 240 } },
  vietnam: { power: { ww1: 28, ww2: 40, modern: 61 }, popMillions: { ww1: 16, ww2: 22, modern: 99 } },
  svezia: { power: { ww1: 48, ww2: 54, modern: 63 }, popMillions: { ww1: 5.7, ww2: 6.3, modern: 10.5 } },
  'paesi-bassi': { power: { ww1: 54, ww2: 56, modern: 66 }, popMillions: { ww1: 6.3, ww2: 8.8, modern: 17.9 } },
  belgio: { power: { ww1: 50, ww2: 52, modern: 58 }, popMillions: { ww1: 7.6, ww2: 8.4, modern: 11.7 } },
  svizzera: { power: { ww1: 46, ww2: 52, modern: 64 }, popMillions: { ww1: 3.9, ww2: 4.2, modern: 8.9 } },
  ungheria: { power: { ww1: 54, ww2: 52, modern: 50 }, popMillions: { ww1: 20, ww2: 9.2, modern: 9.6 } },
  grecia: { power: { ww1: 46, ww2: 48, modern: 55 }, popMillions: { ww1: 4.8, ww2: 7.2, modern: 10.4 } },
  jugoslavia: { power: { ww1: 48, ww2: 56, modern: 52 }, popMillions: { ww1: 11.5, ww2: 15.1, modern: 20.0 } },
  cecoslovacchia: { power: { ww1: 45, ww2: 58, modern: 56 }, popMillions: { ww1: 13.0, ww2: 14.5, modern: 16.0 } },
  romania: { power: { ww1: 46, ww2: 52, modern: 54 }, popMillions: { ww1: 7.8, ww2: 16.0, modern: 19.0 } },
  taiwan: { power: { ww1: 20, ww2: 26, modern: 69 }, popMillions: { ww1: 3.5, ww2: 5.8, modern: 23.5 } },
  etiopia: { power: { ww1: 34, ww2: 36, modern: 53 }, popMillions: { ww1: 11, ww2: 16, modern: 126 } },
  algeria: { power: { ww1: 28, ww2: 34, modern: 56 }, popMillions: { ww1: 5.6, ww2: 7.6, modern: 45 } },
  cuba: { power: { ww1: 28, ww2: 32, modern: 42 }, popMillions: { ww1: 2.5, ww2: 4.5, modern: 11.1 } },
  'citta-del-vaticano': { power: { ww1: 12, ww2: 12, modern: 14 }, popMillions: { ww1: 0.05, ww2: 0.05, modern: 0.05 } },
  'san-marino': { power: { ww1: 12, ww2: 13, modern: 15 }, popMillions: { ww1: 0.08, ww2: 0.08, modern: 0.1 } },
  monaco: { power: { ww1: 13, ww2: 14, modern: 18 }, popMillions: { ww1: 0.08, ww2: 0.08, modern: 0.1 } },
};

export function getPowerTier(powerScore: number): PowerTier {
  if (powerScore >= 82) return 'superpotenza';
  if (powerScore >= 65) return 'grande_potenza';
  if (powerScore >= 45) return 'potenza_regionale';
  if (powerScore >= 28) return 'stato_medio';
  return 'stato_minore';
}

export function getResearchSlotsForPower(powerScore: number): number {
  if (powerScore >= 82) return 5;
  if (powerScore >= 65) return 4;
  if (powerScore >= 45) return 3;
  if (powerScore >= 28) return 2;
  return 1;
}

export function computeNationBaseline(
  state: StateRecord,
  era: EraId
): { powerScore: number; population: number } {
  const known = NATION_BASELINES[state.slug];
  if (known) {
    return {
      powerScore: known.power[era],
      population: Math.round(known.popMillions[era] * 1_000_000),
    };
  }

  const h = hashSlug(`${state.slug}:${era}`);
  const regionBasePower: Record<RegionId, number> = {
    europa: 36,
    asia: 34,
    americhe: 30,
    africa: 25,
    oceania: 18,
  };
  const eraDelta: Record<EraId, number> = {
    ww1: -5,
    ww2: -2,
    modern: 6,
  };
  const tierBonus = state.depthTier === 'monografia' ? 14 : 0;
  const jitter = (h % 19) - 7; // -7..+11
  const powerScore = Math.max(
    12,
    Math.min(72, regionBasePower[state.region] + eraDelta[era] + tierBonus + jitter)
  );

  const regionPopM: Record<RegionId, number> = {
    europa: 6.5,
    asia: 18.0,
    americhe: 8.5,
    africa: 14.0,
    oceania: 0.9,
  };
  const eraPopMult: Record<EraId, number> = {
    ww1: 0.42,
    ww2: 0.58,
    modern: 1.25,
  };
  const popJitter = 0.45 + ((h >> 5) % 140) / 100; // 0.45..1.85
  const popMillions = Math.max(0.18, regionPopM[state.region] * eraPopMult[era] * popJitter);

  return {
    powerScore,
    population: Math.round(popMillions * 1_000_000),
  };
}
