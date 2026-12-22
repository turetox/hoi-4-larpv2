import * as topojson from 'topojson-client';
import type {
  GeometryCollection,
  MultiPolygon,
  Polygon,
  Topology,
} from 'topojson-specification';
import countries110m from 'world-atlas/countries-110m.json';
import { EraId, StateRecord } from '../data/types';
import { ContinentKey, CustomGeoBounds, ProvinceTile, TerrainType, TheaterId, TileCity } from './gameTypes';
import {
  buildEraMemberToSovereignMap,
  MEDITERRANEAN_NORTH_AFRICA_SLUGS,
  WW2_CHINA_FACTION_SLUGS,
} from './historicalBorders';
import {
  buildRegionAndCitiesForSeed,
  CURATED_REGION_SUBTILES_BY_SLUG,
  distributeRegionCitiesAcrossSubTiles,
  isLikelyRealCityName,
  REAL_FALLBACK_REGIONS_BY_SLUG,
  slugifyRegionKey,
} from './realRegionsAndCities';
import { getNationLonLat } from './worldGeoData';

export const MAP_WIDTH = 1200;
export const MAP_HEIGHT = 600;

export type TheaterGeoBounds = CustomGeoBounds;

/**
 * Tight, authentic geographic bounds for every Theater Mode.
 * Regional & Custom theaters use true conformal Web Mercator (C1-damped above ±64°)
 * so EVERY country from North Africa & the Mediterranean to Northern Europe & Eurasia
 * preserves its exact 1:1 undistorted cartographic shape with ZERO stretching or squishing.
 */
export const THEATER_GEO_BOUNDS: Record<TheaterId, TheaterGeoBounds> = {
  world: { minLon: -180, maxLon: 180, minLat: -56, maxLat: 82 },
  europa_eurasia: { minLon: -14, maxLon: 148, minLat: 19, maxLat: 70 },
  nord_america: { minLon: -168, maxLon: -52, minLat: 8, maxLat: 68 },
  sud_america: { minLon: -83, maxLon: -33, minLat: -55, maxLat: 12.5 },
  asia: { minLon: 50, maxLon: 152, minLat: -11, maxLat: 55 },
  medio_oriente: { minLon: 22, maxLon: 66, minLat: 11, maxLat: 43 },
  africa: { minLon: -19, maxLon: 53, minLat: -34.5, maxLat: 37.0 },
  custom: { minLon: -180, maxLon: 180, minLat: -56, maxLat: 82 },
};

export const CONTINENT_GEO_BOUNDS: Record<ContinentKey, TheaterGeoBounds> = {
  europa_eurasia: { minLon: -14, maxLon: 146, minLat: 19, maxLat: 70 },
  nord_america: { minLon: -168, maxLon: -52, minLat: 8, maxLat: 68 },
  sud_america: { minLon: -83, maxLon: -33, minLat: -55, maxLat: 12.5 },
  asia: { minLon: 52, maxLon: 152, minLat: -11, maxLat: 55 },
  medio_oriente: { minLon: 22, maxLon: 66, minLat: 11, maxLat: 43 },
  africa: { minLon: -19, maxLon: 53, minLat: -34.5, maxLat: 37.0 },
  oceania: { minLon: 110, maxLon: 180, minLat: -48, maxLat: 6 },
};

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;
// Pure conformal Web Mercator across [-64°, +64°], smoothly C1-damped above ±64° to avoid polar blow-up
const MERC_KNEE_DEG = 64;
const MERC_KNEE_RAD = MERC_KNEE_DEG * DEG_TO_RAD;
const MERC_KNEE_Y = Math.log(Math.tan(Math.PI / 4 + MERC_KNEE_RAD / 2));
const MERC_KNEE_SLOPE = 1 / Math.cos(MERC_KNEE_RAD);

export function latToMercY(latDeg: number): number {
  const clamped = Math.max(-80, Math.min(82, latDeg));
  if (clamped > MERC_KNEE_DEG) {
    return MERC_KNEE_Y + (clamped - MERC_KNEE_DEG) * DEG_TO_RAD * MERC_KNEE_SLOPE;
  }
  if (clamped < -MERC_KNEE_DEG) {
    return -MERC_KNEE_Y + (clamped + MERC_KNEE_DEG) * DEG_TO_RAD * MERC_KNEE_SLOPE;
  }
  return Math.log(Math.tan(Math.PI / 4 + (clamped * DEG_TO_RAD) / 2));
}

export function mercYToLat(my: number): number {
  if (my > MERC_KNEE_Y) {
    return MERC_KNEE_DEG + ((my - MERC_KNEE_Y) / MERC_KNEE_SLOPE) * RAD_TO_DEG;
  }
  if (my < -MERC_KNEE_Y) {
    return -MERC_KNEE_DEG + ((my + MERC_KNEE_Y) / MERC_KNEE_SLOPE) * RAD_TO_DEG;
  }
  return (2 * Math.atan(Math.exp(my)) - Math.PI / 2) * RAD_TO_DEG;
}

/**
 * Computes a tight geographic bounding box for any combination of user-selected continents.
 * Because non-world projections are strictly conformal Web Mercator,
 * we keep the bounds tight around the real landmasses with zero wasted ocean padding!
 */
export function computeCustomGeoBounds(continents: ContinentKey[]): TheaterGeoBounds {
  if (!continents || continents.length === 0) {
    return THEATER_GEO_BOUNDS.world;
  }
  if (continents.length === 1 && continents[0] !== 'oceania') {
    return THEATER_GEO_BOUNDS[continents[0]];
  }
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (const c of continents) {
    const b = CONTINENT_GEO_BOUNDS[c];
    if (!b) continue;
    if (b.minLon < minLon) minLon = b.minLon;
    if (b.maxLon > maxLon) maxLon = b.maxLon;
    if (b.minLat < minLat) minLat = b.minLat;
    if (b.maxLat > maxLat) maxLat = b.maxLat;
  }
  minLon = Math.max(-180, minLon - 4);
  maxLon = Math.min(180, maxLon + 4);
  minLat = Math.max(-58, minLat - 3);
  maxLat = Math.min(82, maxLat + 3);

  return {
    minLon: Number(minLon.toFixed(1)),
    maxLon: Number(maxLon.toFixed(1)),
    minLat: Number(minLat.toFixed(1)),
    maxLat: Number(maxLat.toFixed(1)),
  };
}

interface TheaterProjectionParams {
  bounds: TheaterGeoBounds;
  pxPerDegLon: number;
  pxPerDegLat: number;
  offsetX: number;
  offsetY: number;
  cosLat: number;
  isIsotropic: boolean;
  isConformal: boolean;
  k: number;
  myMin: number;
  myMax: number;
}

export function getTheaterProjectionParams(
  theater: TheaterId = 'world',
  customBounds?: TheaterGeoBounds
): TheaterProjectionParams {
  const b = customBounds ?? THEATER_GEO_BOUNDS[theater] ?? THEATER_GEO_BOUNDS.world;
  const lonSpan = Math.max(5, b.maxLon - b.minLon);
  const latSpan = Math.max(5, b.maxLat - b.minLat);

  // Full world uses classic 2:1 global equirectangular war-table projection
  const isFullWorld = theater === 'world' || (lonSpan >= 340 && latSpan >= 130);
  if (isFullWorld) {
    return {
      bounds: b,
      pxPerDegLon: MAP_WIDTH / lonSpan,
      pxPerDegLat: MAP_HEIGHT / latSpan,
      offsetX: 0,
      offsetY: 0,
      cosLat: (MAP_WIDTH / lonSpan) / (MAP_HEIGHT / latSpan),
      isIsotropic: false,
      isConformal: false,
      k: 0,
      myMin: 0,
      myMax: 0,
    };
  }

  // Regional & Custom theaters: TRUE CONFORMAL WEB MERCATOR (C1-damped above ±64°)!
  // Eliminates ALL latitude-dependent stretching and squishing across North Africa,
  // Mediterranean, Europe, Scandinavia, Eurasia, Americas, Asia, and Africa!
  const lonSpanRad = lonSpan * DEG_TO_RAD;
  const myMin = latToMercY(b.minLat);
  const myMax = latToMercY(b.maxLat);
  const mySpan = Math.max(0.05, myMax - myMin);
  const k = Math.min(MAP_WIDTH / lonSpanRad, MAP_HEIGHT / mySpan);
  const pxPerDegLon = k * DEG_TO_RAD;
  const avgPxPerDegLat = (mySpan * k) / latSpan;
  const projectedW = lonSpanRad * k;
  const projectedH = mySpan * k;
  const offsetX = (MAP_WIDTH - projectedW) / 2;
  const offsetY = (MAP_HEIGHT - projectedH) / 2;
  const midLat = (b.minLat + b.maxLat) / 2;

  return {
    bounds: b,
    pxPerDegLon,
    pxPerDegLat: avgPxPerDegLat,
    offsetX,
    offsetY,
    cosLat: Math.cos(midLat * DEG_TO_RAD),
    isIsotropic: true,
    isConformal: true,
    k,
    myMin,
    myMax,
  };
}

export function getTheaterProjectionScale(
  theater: TheaterId = 'world',
  customBounds?: TheaterGeoBounds
): {
  scaleX: number;
  scaleY: number;
  linearScale: number;
  areaScale: number;
} {
  const p = getTheaterProjectionParams(theater, customBounds);
  const worldPxPerDegLon = MAP_WIDTH / 360;
  const worldPxPerDegLat = MAP_HEIGHT / 138;
  const scaleX = p.pxPerDegLon / worldPxPerDegLon;
  const scaleY = p.pxPerDegLat / worldPxPerDegLat;
  const linearScale = Math.sqrt(scaleX * scaleY);
  const areaScale = scaleX * scaleY;
  return { scaleX, scaleY, linearScale, areaScale };
}

/**
 * Clean war-table projection on 1200 x 600:
 * - Full World: classic 2:1 equirectangular canvas
 * - Regional & Custom Theaters: true conformal Web Mercator (0% local shape distortion!)
 */
export function projectMapLonLat(
  lon: number,
  lat: number,
  theater: TheaterId = 'world',
  customBounds?: TheaterGeoBounds
): [number, number] {
  const p = getTheaterProjectionParams(theater, customBounds);
  if (!p.isConformal) {
    const clampedLat = Math.max(-62, Math.min(84, lat));
    const x = p.offsetX + (lon - p.bounds.minLon) * p.pxPerDegLon;
    const y = p.offsetY + (p.bounds.maxLat - clampedLat) * p.pxPerDegLat;
    return [Number(x.toFixed(2)), Number(y.toFixed(2))];
  }
  const clampedLat = Math.max(-78, Math.min(82, lat));
  const x = p.offsetX + (lon - p.bounds.minLon) * p.pxPerDegLon;
  const y = p.offsetY + (p.myMax - latToMercY(clampedLat)) * p.k;
  return [Number(x.toFixed(2)), Number(y.toFixed(2))];
}

export function unprojectMapXYToLonLat(
  x: number,
  y: number,
  theater: TheaterId = 'world',
  customBounds?: TheaterGeoBounds
): [number, number] {
  const p = getTheaterProjectionParams(theater, customBounds);
  if (!p.isConformal) {
    const lon = p.bounds.minLon + (x - p.offsetX) / p.pxPerDegLon;
    const lat = p.bounds.maxLat - (y - p.offsetY) / p.pxPerDegLat;
    return [lon, lat];
  }
  const lon = p.bounds.minLon + (x - p.offsetX) / p.pxPerDegLon;
  const my = p.myMax - (y - p.offsetY) / p.k;
  const lat = mercYToLat(my);
  return [lon, lat];
}

/**
 * ISO 3166-1 numeric code (from world-atlas/countries-110m.json) -> our modern StateRecord slug.
 */
const NUMERIC_ID_TO_SLUG: Record<string, string> = {
  '004': 'afghanistan',
  '008': 'albania',
  '012': 'algeria',
  '024': 'angola',
  '031': 'azerbaigian',
  '032': 'argentina',
  '036': 'australia',
  '040': 'austria',
  '044': 'bahamas',
  '050': 'bangladesh',
  '051': 'armenia',
  '056': 'belgio',
  '064': 'bhutan',
  '068': 'bolivia',
  '070': 'bosnia-ed-erzegovina',
  '072': 'botswana',
  '076': 'brasile',
  '084': 'belize',
  '090': 'isole-salomone',
  '096': 'brunei',
  '100': 'bulgaria',
  '104': 'birmania',
  '108': 'burundi',
  '112': 'bielorussia',
  '116': 'cambogia',
  '120': 'camerun',
  '124': 'canada',
  '140': 'repubblica-centrafricana',
  '144': 'sri-lanka',
  '148': 'ciad',
  '152': 'cile',
  '156': 'cina',
  '158': 'taiwan',
  '170': 'colombia',
  '178': 'congo',
  '180': 'repubblica-democratica-del-congo',
  '188': 'costa-rica',
  '191': 'croazia',
  '192': 'cuba',
  '196': 'cipro',
  '203': 'repubblica-ceca',
  '204': 'benin',
  '208': 'danimarca',
  '214': 'repubblica-dominicana',
  '218': 'ecuador',
  '222': 'el-salvador',
  '226': 'guinea-equatoriale',
  '231': 'etiopia',
  '232': 'eritrea',
  '233': 'estonia',
  '238': 'regno-unito', // Falkland Is.
  '242': 'figi',
  '246': 'finlandia',
  '250': 'francia',
  '262': 'gibuti',
  '266': 'gabon',
  '268': 'georgia',
  '270': 'gambia',
  '275': 'palestina',
  '276': 'germania',
  '288': 'ghana',
  '300': 'grecia',
  '304': 'danimarca', // Greenland
  '320': 'guatemala',
  '324': 'guinea',
  '328': 'guyana',
  '332': 'haiti',
  '340': 'honduras',
  '348': 'ungheria',
  '352': 'islanda',
  '356': 'india',
  '360': 'indonesia',
  '364': 'iran',
  '368': 'iraq',
  '372': 'irlanda',
  '376': 'israele',
  '380': 'italia',
  '384': 'costa-davorio',
  '388': 'giamaica',
  '392': 'giappone',
  '398': 'kazakistan',
  '400': 'giordania',
  '404': 'kenya',
  '408': 'corea-del-nord',
  '410': 'corea-del-sud',
  '414': 'kuwait',
  '417': 'kirghizistan',
  '418': 'laos',
  '422': 'libano',
  '426': 'lesotho',
  '428': 'lettonia',
  '430': 'liberia',
  '434': 'libia',
  '440': 'lituania',
  '442': 'lussemburgo',
  '450': 'madagascar',
  '454': 'malawi',
  '458': 'malesia',
  '466': 'mali',
  '478': 'mauritania',
  '484': 'messico',
  '496': 'mongolia',
  '498': 'moldavia',
  '499': 'montenegro',
  '504': 'marocco',
  '508': 'mozambico',
  '512': 'oman',
  '516': 'namibia',
  '524': 'nepal',
  '528': 'paesi-bassi',
  '540': 'francia', // New Caledonia
  '548': 'vanuatu',
  '554': 'nuova-zelanda',
  '558': 'nicaragua',
  '562': 'niger',
  '566': 'nigeria',
  '578': 'norvegia',
  '586': 'pakistan',
  '591': 'panama',
  '598': 'papua-nuova-guinea',
  '600': 'paraguay',
  '604': 'peru',
  '608': 'filippine',
  '616': 'polonia',
  '620': 'portogallo',
  '624': 'guinea-bissau',
  '626': 'timor-est',
  '630': 'stati-uniti', // Puerto Rico
  '634': 'qatar',
  '642': 'romania',
  '643': 'russia',
  '646': 'ruanda',
  '682': 'arabia-saudita',
  '686': 'senegal',
  '688': 'serbia',
  '694': 'sierra-leone',
  '703': 'slovacchia',
  '704': 'vietnam',
  '705': 'slovenia',
  '706': 'somalia',
  '710': 'sudafrica',
  '716': 'zimbabwe',
  '724': 'spagna',
  '728': 'sudan-del-sud',
  '729': 'sudan',
  '732': 'marocco', // W. Sahara (assigned to Spain in 1911/1936 below)
  '740': 'suriname',
  '748': 'eswatini',
  '752': 'svezia',
  '756': 'svizzera',
  '760': 'siria',
  '762': 'tagikistan',
  '764': 'thailandia',
  '768': 'togo',
  '780': 'trinidad-e-tobago',
  '784': 'emirati-arabi-uniti',
  '788': 'tunisia',
  '792': 'turchia',
  '795': 'turkmenistan',
  '800': 'uganda',
  '804': 'ucraina',
  '807': 'macedonia-del-nord',
  '818': 'egitto',
  '826': 'regno-unito',
  '834': 'tanzania',
  '840': 'stati-uniti',
  '854': 'burkina-faso',
  '858': 'uruguay',
  '860': 'uzbekistan',
  '862': 'venezuela',
  '887': 'yemen',
  '894': 'zambia',
};

const NAME_FALLBACK_TO_SLUG: Record<string, string> = {
  Kosovo: 'kosovo',
  'N. Cyprus': 'cipro',
  Somaliland: 'somalia',
};

type Point2D = [number, number];
type Ring2D = Point2D[];

interface CuratedProvinceSeed {
  name: string;
  lon: number;
  lat: number;
  terrain: TerrainType;
  vp: number;
  isCapital?: boolean;
}

/**
 * Authentic named geographic provinces ("appezzamenti di terreno") for major & regional powers.
 * Every seed is Voronoi-clipped strictly against the real Natural Earth coastline & borders!
 */
const CURATED_SEEDS_BY_SLUG: Record<string, CuratedProvinceSeed[]> = {
  italia: [
    { name: 'Piemonte (Torino)', lon: 7.8, lat: 45.1, terrain: 'montagna', vp: 6 },
    { name: 'Lombardia (Milano)', lon: 9.6, lat: 45.6, terrain: 'urbano', vp: 9 },
    { name: 'Veneto & Friuli', lon: 12.4, lat: 45.8, terrain: 'montagna', vp: 6 },
    { name: 'Emilia-Romagna', lon: 11.1, lat: 44.5, terrain: 'pianura', vp: 5 },
    { name: 'Toscana (Firenze)', lon: 11.2, lat: 43.4, terrain: 'collina', vp: 6 },
    { name: 'Marche & Umbria', lon: 13.0, lat: 43.2, terrain: 'collina', vp: 4 },
    { name: 'Lazio (Roma)', lon: 12.6, lat: 41.9, terrain: 'urbano', vp: 12, isCapital: true },
    { name: 'Campania (Napoli)', lon: 14.5, lat: 40.9, terrain: 'urbano', vp: 6 },
    { name: 'Puglia (Bari)', lon: 16.9, lat: 40.8, terrain: 'pianura', vp: 5 },
    { name: 'Calabria (Reggio)', lon: 16.2, lat: 39.0, terrain: 'montagna', vp: 4 },
    { name: 'Sicilia (Palermo)', lon: 14.0, lat: 37.5, terrain: 'collina', vp: 5 },
    { name: 'Sardegna (Cagliari)', lon: 9.0, lat: 40.0, terrain: 'montagna', vp: 4 },
  ],
  francia: [
    { name: 'Île-de-France (Parigi)', lon: 2.3, lat: 48.8, terrain: 'urbano', vp: 14, isCapital: true },
    { name: 'Normandia & Piccardia', lon: 0.4, lat: 49.4, terrain: 'pianura', vp: 6 },
    { name: 'Bretagna (Rennes)', lon: -2.8, lat: 48.1, terrain: 'collina', vp: 5 },
    { name: 'Loira & Centro', lon: 0.8, lat: 47.2, terrain: 'pianura', vp: 5 },
    { name: 'Alsazia & Lorena', lon: 6.4, lat: 48.7, terrain: 'foresta', vp: 7 },
    { name: 'Borgogna & Rodano (Lione)', lon: 4.8, lat: 46.2, terrain: 'collina', vp: 6 },
    { name: 'Aquitania (Bordeaux)', lon: -0.5, lat: 44.8, terrain: 'pianura', vp: 6 },
    { name: 'Occitania (Tolosa)', lon: 2.0, lat: 43.7, terrain: 'collina', vp: 5 },
    { name: 'Provenza & Alpi (Marsiglia)', lon: 5.8, lat: 44.0, terrain: 'montagna', vp: 6 },
    { name: 'Corsica', lon: 9.1, lat: 42.1, terrain: 'montagna', vp: 2 },
  ],
  germania: [
    { name: 'Brandeburgo (Berlino)', lon: 13.4, lat: 52.5, terrain: 'urbano', vp: 14, isCapital: true },
    { name: 'Pomerania & Meclemburgo', lon: 13.2, lat: 53.8, terrain: 'pianura', vp: 5 },
    { name: 'Amburgo & Schleswig', lon: 9.8, lat: 53.9, terrain: 'pianura', vp: 6 },
    { name: 'Hannover & Bassa Sassonia', lon: 9.5, lat: 52.2, terrain: 'pianura', vp: 6 },
    { name: 'Renania & Ruhr', lon: 7.0, lat: 51.2, terrain: 'urbano', vp: 9 },
    { name: 'Assia & Franconia', lon: 9.2, lat: 50.1, terrain: 'collina', vp: 6 },
    { name: 'Sassonia & Turingia', lon: 12.6, lat: 50.9, terrain: 'collina', vp: 6 },
    { name: 'Baden-Württemberg', lon: 8.8, lat: 48.6, terrain: 'foresta', vp: 6 },
    { name: 'Baviera (Monaco)', lon: 11.7, lat: 48.5, terrain: 'montagna', vp: 7 },
  ],
  jugoslavia: [
    { name: 'Slovenia (Lubiana)', lon: 14.6, lat: 46.1, terrain: 'montagna', vp: 5 },
    { name: 'Croazia (Zagabria)', lon: 16.0, lat: 45.7, terrain: 'collina', vp: 6 },
    { name: 'Slavonia (Osijek)', lon: 18.2, lat: 45.4, terrain: 'pianura', vp: 4 },
    { name: 'Dalmazia (Spalato)', lon: 16.4, lat: 43.7, terrain: 'montagna', vp: 5 },
    { name: 'Bosnia (Sarajevo)', lon: 17.8, lat: 44.2, terrain: 'montagna', vp: 6 },
    { name: 'Erzegovina (Mostar)', lon: 18.0, lat: 43.2, terrain: 'montagna', vp: 4 },
    { name: 'Vojvodina (Novi Sad)', lon: 20.1, lat: 45.4, terrain: 'pianura', vp: 5 },
    { name: 'Serbia (Belgrado)', lon: 20.8, lat: 44.1, terrain: 'urbano', vp: 11, isCapital: true },
    { name: 'Montenegro (Podgorica)', lon: 19.3, lat: 42.7, terrain: 'montagna', vp: 4 },
    { name: 'Macedonia & Kosovo', lon: 21.4, lat: 41.9, terrain: 'montagna', vp: 5 },
  ],
  albania: [
    { name: 'Scutari (Albania Nord)', lon: 19.6, lat: 42.1, terrain: 'montagna', vp: 4 },
    { name: 'Tirana (Albania Centro)', lon: 19.9, lat: 41.3, terrain: 'urbano', vp: 6, isCapital: true },
    { name: 'Valona & Argirocastro', lon: 20.0, lat: 40.2, terrain: 'montagna', vp: 4 },
  ],
  grecia: [
    { name: 'Tracia & Salonicco', lon: 23.5, lat: 40.9, terrain: 'montagna', vp: 6 },
    { name: 'Epiro & Tessaglia', lon: 21.6, lat: 39.6, terrain: 'montagna', vp: 5 },
    { name: 'Attica (Atene)', lon: 23.6, lat: 38.1, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Peloponneso (Patrasso)', lon: 22.1, lat: 37.5, terrain: 'collina', vp: 5 },
    { name: 'Creta & Egeo', lon: 24.9, lat: 35.2, terrain: 'montagna', vp: 4 },
  ],
  'mandato-di-palestina': [
    { name: 'Galilea & Haifa', lon: 35.3, lat: 32.8, terrain: 'collina', vp: 4 },
    { name: 'Gerusalemme & Giudea', lon: 35.1, lat: 31.8, terrain: 'urbano', vp: 6, isCapital: true },
    { name: 'Gaza & Negev', lon: 34.8, lat: 30.6, terrain: 'deserto', vp: 4 },
  ],
  'regno-unito': [
    { name: 'Londra & Sud-Est', lon: 0.0, lat: 51.4, terrain: 'urbano', vp: 14, isCapital: true },
    { name: 'Cornovaglia & Sud-Ovest', lon: -3.2, lat: 51.0, terrain: 'collina', vp: 5 },
    { name: 'Midlands (Birmingham)', lon: -1.6, lat: 52.6, terrain: 'urbano', vp: 7 },
    { name: 'Galles (Cardiff)', lon: -3.6, lat: 52.3, terrain: 'montagna', vp: 4 },
    { name: 'Inghilterra Nord (York)', lon: -1.8, lat: 54.1, terrain: 'collina', vp: 6 },
    { name: 'Scozia (Edimburgo)', lon: -3.8, lat: 56.6, terrain: 'montagna', vp: 6 },
    { name: 'Ulster (Belfast)', lon: -6.5, lat: 54.6, terrain: 'collina', vp: 4 },
  ],
  spagna: [
    { name: 'Galizia & Asturie', lon: -7.5, lat: 43.0, terrain: 'montagna', vp: 5 },
    { name: 'Paesi Baschi & Navarra', lon: -2.4, lat: 42.9, terrain: 'montagna', vp: 5 },
    { name: 'Castiglia & León', lon: -4.8, lat: 41.6, terrain: 'collina', vp: 5 },
    { name: 'Madrid & Castiglia', lon: -3.6, lat: 40.1, terrain: 'urbano', vp: 12, isCapital: true },
    { name: 'Catalogna (Barcellona)', lon: 1.7, lat: 41.6, terrain: 'urbano', vp: 7 },
    { name: 'Aragona & Valencia', lon: -0.6, lat: 40.3, terrain: 'collina', vp: 6 },
    { name: 'Andalusia Occ. (Siviglia)', lon: -5.8, lat: 37.4, terrain: 'pianura', vp: 6 },
    { name: 'Andalusia Or. (Granada)', lon: -3.2, lat: 37.3, terrain: 'montagna', vp: 5 },
  ],
  polonia: [
    { name: 'Varsavia & Masovia', lon: 21.0, lat: 52.3, terrain: 'urbano', vp: 11, isCapital: true },
    { name: 'Pomerania & Danzica', lon: 17.6, lat: 54.0, terrain: 'pianura', vp: 6 },
    { name: 'Grande Polonia (Poznań)', lon: 16.9, lat: 52.3, terrain: 'pianura', vp: 5 },
    { name: 'Slesia (Breslavia)', lon: 17.5, lat: 50.8, terrain: 'collina', vp: 6 },
    { name: 'Piccola Polonia (Cracovia)', lon: 20.2, lat: 50.0, terrain: 'montagna', vp: 6 },
    { name: 'Polonia Orientale (Lublino)', lon: 23.0, lat: 51.8, terrain: 'foresta', vp: 5 },
  ],
  romania: [
    { name: 'Valacchia (Bucarest)', lon: 26.1, lat: 44.5, terrain: 'pianura', vp: 10, isCapital: true },
    { name: 'Oltenia & Banato', lon: 22.3, lat: 45.2, terrain: 'collina', vp: 5 },
    { name: 'Transilvania (Cluj)', lon: 24.0, lat: 46.6, terrain: 'montagna', vp: 6 },
    { name: 'Moldavia Romena (Iași)', lon: 27.3, lat: 47.0, terrain: 'collina', vp: 5 },
    { name: 'Dobrugia (Costanza)', lon: 28.4, lat: 44.5, terrain: 'pianura', vp: 4 },
  ],
  cecoslovacchia: [
    { name: 'Boemia Occidentale', lon: 13.3, lat: 49.8, terrain: 'collina', vp: 5 },
    { name: 'Boemia Centrale (Praga)', lon: 15.0, lat: 50.1, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Moravia (Brno)', lon: 17.0, lat: 49.3, terrain: 'collina', vp: 6 },
    { name: 'Slovacchia (Bratislava)', lon: 19.6, lat: 48.7, terrain: 'montagna', vp: 6 },
  ],
  austria: [
    { name: 'Bassa Austria (Vienna)', lon: 16.2, lat: 48.2, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Alta Austria (Linz)', lon: 14.0, lat: 48.1, terrain: 'collina', vp: 5 },
    { name: 'Stiria & Carinzia (Graz)', lon: 14.8, lat: 47.0, terrain: 'montagna', vp: 5 },
    { name: 'Tirolo & Salisburgo', lon: 11.4, lat: 47.2, terrain: 'montagna', vp: 5 },
  ],
  ungheria: [
    { name: 'Transdanubio (Győr)', lon: 17.6, lat: 47.2, terrain: 'pianura', vp: 5 },
    { name: 'Ungheria Centrale (Budapest)', lon: 19.1, lat: 47.4, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Grande Pianura (Debrecen)', lon: 21.4, lat: 47.5, terrain: 'pianura', vp: 5 },
    { name: 'Ungheria Sud (Szeged)', lon: 20.0, lat: 46.3, terrain: 'pianura', vp: 4 },
  ],
  ucraina: [
    { name: 'Galizia (Leopoli)', lon: 24.4, lat: 49.6, terrain: 'collina', vp: 6 },
    { name: 'Kiev & Nord Ucraina', lon: 30.6, lat: 50.5, terrain: 'urbano', vp: 11, isCapital: true },
    { name: 'Odessa & Costa Sud', lon: 30.8, lat: 46.8, terrain: 'pianura', vp: 6 },
    { name: 'Dnipro & Ucraina Centrale', lon: 34.4, lat: 48.5, terrain: 'pianura', vp: 6 },
    { name: 'Kharkiv & Nord-Est', lon: 36.4, lat: 50.0, terrain: 'pianura', vp: 6 },
    { name: 'Donbass & Crimea', lon: 37.2, lat: 47.4, terrain: 'urbano', vp: 7 },
  ],
  russia: [
    { name: 'Mosca & Regione Centrale', lon: 37.6, lat: 55.8, terrain: 'urbano', vp: 14, isCapital: true },
    { name: 'San Pietroburgo & Novgorod', lon: 31.2, lat: 59.6, terrain: 'urbano', vp: 10 },
    { name: 'Carelia & Penisola di Kola', lon: 35.2, lat: 67.0, terrain: 'foresta', vp: 5 },
    { name: 'Arcangelo & Russia del Nord', lon: 43.8, lat: 63.6, terrain: 'foresta', vp: 5 },
    { name: 'Smolensk & Pianura Occidentale', lon: 32.8, lat: 54.4, terrain: 'foresta', vp: 6 },
    { name: 'Bacino del Don (Rostov)', lon: 40.4, lat: 48.2, terrain: 'pianura', vp: 7 },
    { name: 'Volga & Stalingrado', lon: 45.2, lat: 49.8, terrain: 'pianura', vp: 9 },
    { name: 'Kazan & Medio Volga', lon: 49.8, lat: 55.8, terrain: 'pianura', vp: 7 },
    { name: 'Caucaso Settentrionale', lon: 43.2, lat: 43.8, terrain: 'montagna', vp: 6 },
    { name: 'Urali Settentrionali (Perm)', lon: 57.2, lat: 60.8, terrain: 'montagna', vp: 6 },
    { name: 'Urali Meridionali (Sverdlovsk)', lon: 61.0, lat: 55.6, terrain: 'montagna', vp: 8 },
    { name: 'Bassopiano dell’Ob (Tjumen)', lon: 70.0, lat: 62.6, terrain: 'foresta', vp: 5 },
    { name: 'Siberia Occidentale (Omsk-Novosibirsk)', lon: 78.2, lat: 55.4, terrain: 'pianura', vp: 7 },
    { name: 'Monti Altaj & Kuzbass', lon: 87.2, lat: 53.0, terrain: 'montagna', vp: 6 },
    { name: 'Tajmyr & Siberia Artica', lon: 95.0, lat: 69.5, terrain: 'foresta', vp: 3 },
    { name: 'Siberia Centrale (Krasnojarsk)', lon: 96.5, lat: 59.6, terrain: 'foresta', vp: 6 },
    { name: 'Lago Bajkal (Irkutsk)', lon: 106.5, lat: 54.4, terrain: 'montagna', vp: 6 },
    { name: 'Transbajkalia (Čita)', lon: 115.8, lat: 53.2, terrain: 'montagna', vp: 5 },
    { name: 'Jacuzia & Bacino della Lena', lon: 127.0, lat: 64.5, terrain: 'foresta', vp: 4 },
    { name: 'Bacino dell’Amur (Chabarovsk)', lon: 133.2, lat: 51.8, terrain: 'foresta', vp: 6 },
    { name: 'Primorje (Vladivostok)', lon: 134.8, lat: 44.6, terrain: 'montagna', vp: 7 },
    { name: 'Kolyma & Kamčatka', lon: 155.5, lat: 61.5, terrain: 'montagna', vp: 4 },
  ],
  turchia: [
    { name: 'Tracia & Istanbul', lon: 28.8, lat: 41.1, terrain: 'urbano', vp: 11, isCapital: true },
    { name: 'Egeo (Smirne)', lon: 27.8, lat: 38.4, terrain: 'collina', vp: 6 },
    { name: 'Anatolia Centrale (Ankara)', lon: 32.8, lat: 39.7, terrain: 'collina', vp: 8 },
    { name: 'Costa Mediterranea (Antalya)', lon: 32.5, lat: 37.1, terrain: 'montagna', vp: 5 },
    { name: 'Mar Nero (Trebisonda)', lon: 38.5, lat: 40.9, terrain: 'montagna', vp: 5 },
    { name: 'Anatolia Orientale (Erzurum)', lon: 41.5, lat: 39.0, terrain: 'montagna', vp: 5 },
  ],
  'stati-uniti': [
    { name: 'Nuova Inghilterra (Boston/NY)', lon: -72.8, lat: 42.2, terrain: 'urbano', vp: 11 },
    { name: 'Costa Atlantica (Washington)', lon: -77.4, lat: 38.6, terrain: 'urbano', vp: 14, isCapital: true },
    { name: 'Appalachi & Valle dell’Ohio', lon: -82.5, lat: 37.8, terrain: 'collina', vp: 7 },
    { name: 'Sud-Est & Florida (Atlanta)', lon: -82.8, lat: 31.2, terrain: 'pianura', vp: 7 },
    { name: 'Grandi Laghi (Chicago/Detroit)', lon: -86.8, lat: 43.2, terrain: 'urbano', vp: 10 },
    { name: 'Valle del Mississippi', lon: -91.2, lat: 35.4, terrain: 'pianura', vp: 6 },
    { name: 'Grandi Pianure Nord (Dakota)', lon: -99.5, lat: 45.2, terrain: 'pianura', vp: 5 },
    { name: 'Grandi Pianure Sud (Kansas)', lon: -98.5, lat: 38.2, terrain: 'pianura', vp: 6 },
    { name: 'Texas & Golfo (Houston)', lon: -98.0, lat: 30.6, terrain: 'pianura', vp: 9 },
    { name: 'Montagne Rocciose Nord', lon: -110.8, lat: 45.8, terrain: 'montagna', vp: 5 },
    { name: 'Montagne Rocciose Sud (Colorado)', lon: -106.5, lat: 39.0, terrain: 'montagna', vp: 6 },
    { name: 'Sud-Ovest & Deserto (Arizona)', lon: -110.8, lat: 34.2, terrain: 'deserto', vp: 5 },
    { name: 'Nord-Ovest Pacifico (Seattle)', lon: -121.8, lat: 46.2, terrain: 'foresta', vp: 6 },
    { name: 'California (San Francisco/LA)', lon: -119.6, lat: 36.4, terrain: 'urbano', vp: 10 },
    { name: 'Alaska', lon: -151.0, lat: 64.0, terrain: 'montagna', vp: 3 },
  ],
  cina: [
    { name: 'Pechino & Pianura dell’Hebei', lon: 116.4, lat: 39.6, terrain: 'urbano', vp: 13, isCapital: true },
    { name: 'Manciuria Sud (Liaoning)', lon: 123.6, lat: 42.0, terrain: 'pianura', vp: 7 },
    { name: 'Manciuria Nord (Heilongjiang)', lon: 126.8, lat: 47.2, terrain: 'foresta', vp: 5 },
    { name: 'Shandong & Fiume Giallo', lon: 117.8, lat: 36.2, terrain: 'pianura', vp: 8 },
    { name: 'Shanghai & Delta dello Yangtze', lon: 120.0, lat: 31.4, terrain: 'urbano', vp: 11 },
    { name: 'Wuhan & Medio Yangtze', lon: 113.6, lat: 30.6, terrain: 'collina', vp: 8 },
    { name: 'Fujian & Zhejiang', lon: 118.2, lat: 26.8, terrain: 'collina', vp: 7 },
    { name: 'Canton & Guangdong', lon: 113.4, lat: 23.4, terrain: 'urbano', vp: 9 },
    { name: 'Guangxi & Monti Nanling', lon: 108.6, lat: 23.8, terrain: 'giungla', vp: 6 },
    { name: 'Bacino del Sichuan (Chengdu)', lon: 104.8, lat: 30.4, terrain: 'montagna', vp: 8 },
    { name: 'Altopiano dello Yunnan', lon: 101.6, lat: 25.0, terrain: 'montagna', vp: 6 },
    { name: 'Shanxi & Shaanxi (Xi’an)', lon: 110.8, lat: 35.8, terrain: 'collina', vp: 7 },
    { name: 'Mongolia Interna', lon: 112.0, lat: 42.2, terrain: 'deserto', vp: 5 },
    { name: 'Corridoio del Gansu & Qinghai', lon: 99.5, lat: 36.8, terrain: 'montagna', vp: 5 },
    { name: 'Xinjiang & Bacino del Tarim', lon: 85.2, lat: 41.2, terrain: 'deserto', vp: 5 },
    { name: 'Altopiano del Tibet (Lhasa)', lon: 88.8, lat: 31.0, terrain: 'montagna', vp: 4 },
  ],
  giappone: [
    { name: 'Hokkaido (Sapporo)', lon: 142.8, lat: 43.2, terrain: 'montagna', vp: 5 },
    { name: 'Tohoku (Sendai)', lon: 140.8, lat: 38.6, terrain: 'montagna', vp: 5 },
    { name: 'Kanto (Tokyo)', lon: 139.6, lat: 35.8, terrain: 'urbano', vp: 13, isCapital: true },
    { name: 'Kansai (Osaka/Kyoto)', lon: 135.5, lat: 34.8, terrain: 'urbano', vp: 8 },
    { name: 'Kyushu & Shikoku', lon: 131.0, lat: 32.8, terrain: 'collina', vp: 6 },
  ],
  brasile: [
    { name: 'Rio de Janeiro & San Paolo', lon: -45.5, lat: -22.8, terrain: 'urbano', vp: 12, isCapital: true },
    { name: 'Minas Gerais & Altopiano Centrale', lon: -46.2, lat: -17.4, terrain: 'collina', vp: 7 },
    { name: 'Bahia & Sertão', lon: -41.2, lat: -12.0, terrain: 'collina', vp: 6 },
    { name: 'Pernambuco & Nordeste', lon: -37.8, lat: -6.5, terrain: 'pianura', vp: 6 },
    { name: 'Maranhão & Tocantins', lon: -46.8, lat: -7.5, terrain: 'giungla', vp: 5 },
    { name: 'Amazzonia Occidentale (Manaus)', lon: -65.2, lat: -4.2, terrain: 'giungla', vp: 4 },
    { name: 'Pará & Basso Rio delle Amazzoni', lon: -53.2, lat: -3.5, terrain: 'giungla', vp: 5 },
    { name: 'Mato Grosso & Pantanal', lon: -56.2, lat: -15.2, terrain: 'pianura', vp: 5 },
    { name: 'Paraná & Santa Catarina', lon: -51.2, lat: -25.4, terrain: 'foresta', vp: 6 },
    { name: 'Rio Grande do Sul (Porto Alegre)', lon: -53.2, lat: -29.8, terrain: 'pianura', vp: 6 },
  ],
  india: [
    { name: 'Delhi & Pianura del Punjab', lon: 76.8, lat: 29.2, terrain: 'urbano', vp: 12, isCapital: true },
    { name: 'Deserto del Rajasthan', lon: 73.2, lat: 26.8, terrain: 'deserto', vp: 6 },
    { name: 'Gujarat & Golfo di Khambhat', lon: 71.8, lat: 22.4, terrain: 'pianura', vp: 6 },
    { name: 'Pianura del Gange (Uttar Pradesh)', lon: 81.4, lat: 26.6, terrain: 'pianura', vp: 8 },
    { name: 'Bengala (Calcutta)', lon: 87.8, lat: 23.2, terrain: 'giungla', vp: 8 },
    { name: 'Assam & Valle del Brahmaputra', lon: 93.0, lat: 26.2, terrain: 'giungla', vp: 5 },
    { name: 'Maharashtra (Mumbai)', lon: 74.6, lat: 19.2, terrain: 'urbano', vp: 9 },
    { name: 'Altopiano Centrale (Madhya Pradesh)', lon: 78.6, lat: 22.8, terrain: 'collina', vp: 6 },
    { name: 'Deccan & Telangana (Hyderabad)', lon: 79.4, lat: 17.2, terrain: 'collina', vp: 6 },
    { name: 'Tamil Nadu & Kerala (Madras)', lon: 77.8, lat: 11.2, terrain: 'giungla', vp: 6 },
  ],
  australia: [
    { name: 'Nuovo Galles del Sud (Sydney)', lon: 148.6, lat: -33.2, terrain: 'urbano', vp: 11, isCapital: true },
    { name: 'Victoria (Melbourne)', lon: 144.2, lat: -37.0, terrain: 'pianura', vp: 8 },
    { name: 'Tasmania (Hobart)', lon: 146.6, lat: -42.1, terrain: 'collina', vp: 4 },
    { name: 'Queensland Sud (Brisbane)', lon: 148.0, lat: -25.2, terrain: 'pianura', vp: 6 },
    { name: 'Queensland Nord & Barriera', lon: 144.2, lat: -18.2, terrain: 'giungla', vp: 5 },
    { name: 'Australia Meridionale (Adelaide)', lon: 136.5, lat: -31.8, terrain: 'deserto', vp: 5 },
    { name: 'Territorio del Nord (Darwin)', lon: 133.5, lat: -19.2, terrain: 'deserto', vp: 4 },
    { name: 'Australia Occidentale (Perth)', lon: 118.8, lat: -30.5, terrain: 'deserto', vp: 6 },
    { name: 'Pilbara & Kimberley', lon: 122.5, lat: -21.0, terrain: 'deserto', vp: 4 },
  ],
  canada: [
    { name: 'Ontario & Grandi Laghi (Ottawa)', lon: -81.5, lat: 46.8, terrain: 'urbano', vp: 11, isCapital: true },
    { name: 'Québec & San Lorenzo (Montréal)', lon: -72.0, lat: 50.2, terrain: 'foresta', vp: 8 },
    { name: 'Province Marittime & Terranova', lon: -62.5, lat: 47.8, terrain: 'foresta', vp: 5 },
    { name: 'Baia di Hudson & Manitoba', lon: -96.5, lat: 54.2, terrain: 'foresta', vp: 6 },
    { name: 'Praterie (Saskatchewan)', lon: -106.2, lat: 53.0, terrain: 'pianura', vp: 5 },
    { name: 'Alberta & Montagne Rocciose', lon: -115.2, lat: 54.5, terrain: 'montagna', vp: 6 },
    { name: 'Columbia Britannica (Vancouver)', lon: -124.8, lat: 52.8, terrain: 'montagna', vp: 7 },
    { name: 'Yukon & Territori del Nord-Ovest', lon: -124.0, lat: 64.2, terrain: 'foresta', vp: 3 },
    { name: 'Nunavut & Arcipelago Artico', lon: -94.0, lat: 67.5, terrain: 'montagna', vp: 3 },
  ],
  argentina: [
    { name: 'Buenos Aires & Pampa Umida', lon: -60.2, lat: -35.8, terrain: 'urbano', vp: 12, isCapital: true },
    { name: 'Córdoba & Pampa Centrale', lon: -64.2, lat: -32.0, terrain: 'pianura', vp: 7 },
    { name: 'Mesopotamia & Misiones', lon: -58.0, lat: -28.8, terrain: 'pianura', vp: 5 },
    { name: 'Gran Chaco & Salta (Nord-Ovest)', lon: -64.5, lat: -25.2, terrain: 'montagna', vp: 5 },
    { name: 'Cuyo & Ande (Mendoza)', lon: -68.4, lat: -33.2, terrain: 'montagna', vp: 6 },
    { name: 'Patagonia Settentrionale (Río Negro)', lon: -67.5, lat: -41.2, terrain: 'collina', vp: 5 },
    { name: 'Patagonia Australe & Terra del Fuoco', lon: -69.5, lat: -48.5, terrain: 'montagna', vp: 4 },
  ],
  messico: [
    { name: 'Valle del Messico (Città del Messico)', lon: -99.1, lat: 19.4, terrain: 'urbano', vp: 12, isCapital: true },
    { name: 'Penisola dello Yucatán & Chiapas', lon: -89.8, lat: 19.2, terrain: 'giungla', vp: 6 },
    { name: 'Veracruz & Costa del Golfo', lon: -96.5, lat: 19.8, terrain: 'giungla', vp: 6 },
    { name: 'Jalisco & Costa Pacifica', lon: -103.4, lat: 20.6, terrain: 'collina', vp: 6 },
    { name: 'Sierra Madre & Altopiano Nord', lon: -105.2, lat: 25.8, terrain: 'montagna', vp: 5 },
    { name: 'Nuevo León & Rio Grande', lon: -100.2, lat: 26.2, terrain: 'deserto', vp: 6 },
    { name: 'Sonora & Bassa California', lon: -111.5, lat: 29.2, terrain: 'deserto', vp: 5 },
  ],
  peru: [
    { name: 'Lima & Costa Centrale', lon: -76.8, lat: -12.0, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Piura & Costa Settentrionale', lon: -79.4, lat: -6.2, terrain: 'deserto', vp: 5 },
    { name: 'Loreto & Amazzonia Peruviana', lon: -74.5, lat: -5.2, terrain: 'giungla', vp: 4 },
    { name: 'Cusco & Cordigliera delle Ande', lon: -72.2, lat: -13.0, terrain: 'montagna', vp: 6 },
    { name: 'Arequipa & Altipiano Sud', lon: -71.2, lat: -16.2, terrain: 'montagna', vp: 5 },
  ],
  colombia: [
    { name: 'Bogotá & Cordigliera Orientale', lon: -74.0, lat: 4.8, terrain: 'montagna', vp: 10, isCapital: true },
    { name: 'Antioquia & Valle del Cauca', lon: -76.2, lat: 5.5, terrain: 'montagna', vp: 6 },
    { name: 'Costa Caraibica (Cartagena)', lon: -74.8, lat: 9.8, terrain: 'pianura', vp: 6 },
    { name: 'Llanos dell’Orinoco', lon: -70.6, lat: 4.8, terrain: 'pianura', vp: 4 },
    { name: 'Amazzonia Colombiana', lon: -72.5, lat: -0.6, terrain: 'giungla', vp: 4 },
  ],
  venezuela: [
    { name: 'Caracas & Costa Caraibica', lon: -66.8, lat: 10.2, terrain: 'urbano', vp: 9, isCapital: true },
    { name: 'Bacino di Maracaibo & Ande', lon: -71.2, lat: 9.2, terrain: 'collina', vp: 6 },
    { name: 'Llanos dell’Orinoco', lon: -66.5, lat: 8.2, terrain: 'pianura', vp: 5 },
    { name: 'Guayana & Gran Sabana', lon: -63.5, lat: 5.6, terrain: 'giungla', vp: 5 },
  ],
  cile: [
    { name: 'Santiago & Valle Centrale', lon: -70.8, lat: -33.5, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Deserto di Atacama (Antofagasta)', lon: -69.5, lat: -23.2, terrain: 'deserto', vp: 6 },
    { name: 'Biobío & Araucanía', lon: -72.4, lat: -37.8, terrain: 'foresta', vp: 5 },
    { name: 'Los Lagos & Chiloé', lon: -72.8, lat: -42.5, terrain: 'montagna', vp: 4 },
    { name: 'Patagonia Cilena & Magellano', lon: -72.0, lat: -50.2, terrain: 'montagna', vp: 4 },
  ],
  bolivia: [
    { name: 'La Paz & Altipiano Andino', lon: -68.2, lat: -16.8, terrain: 'montagna', vp: 9, isCapital: true },
    { name: 'Cochabamba & Potosí', lon: -66.2, lat: -19.2, terrain: 'montagna', vp: 6 },
    { name: 'Santa Cruz & Pianure Orientali', lon: -61.8, lat: -17.6, terrain: 'pianura', vp: 6 },
    { name: 'Beni & Amazzonia Boliviana', lon: -65.5, lat: -12.8, terrain: 'giungla', vp: 4 },
  ],
  kazakistan: [
    { name: 'Astana & Steppa Settentrionale', lon: 71.4, lat: 51.8, terrain: 'pianura', vp: 9, isCapital: true },
    { name: 'Kazakistan Occidentale (Ural’sk)', lon: 53.5, lat: 49.8, terrain: 'pianura', vp: 5 },
    { name: 'Mangystau & Mar Caspio', lon: 55.2, lat: 44.8, terrain: 'deserto', vp: 5 },
    { name: 'Karaganda & Altopiano Kazako', lon: 71.5, lat: 47.6, terrain: 'collina', vp: 6 },
    { name: 'Almaty & Monti Tian Shan', lon: 79.2, lat: 45.2, terrain: 'montagna', vp: 7 },
    { name: 'Bacino del Syr Darya & Aral', lon: 64.5, lat: 44.5, terrain: 'deserto', vp: 5 },
  ],
  'arabia-saudita': [
    { name: 'Riad & Altopiano del Najd', lon: 46.2, lat: 24.8, terrain: 'deserto', vp: 10, isCapital: true },
    { name: 'Hijaz & La Mecca (Gedda)', lon: 39.8, lat: 22.0, terrain: 'montagna', vp: 8 },
    { name: 'Medina & Deserto del Nefud', lon: 40.2, lat: 27.6, terrain: 'deserto', vp: 5 },
    { name: 'Provincia Orientale (Golfo Persico)', lon: 49.5, lat: 26.2, terrain: 'deserto', vp: 8 },
    { name: 'Deserto del Rub’ al-Khali', lon: 50.0, lat: 20.2, terrain: 'deserto', vp: 3 },
    { name: 'Monti dell’Asir (Sud-Ovest)', lon: 43.0, lat: 18.8, terrain: 'montagna', vp: 5 },
  ],
  iran: [
    { name: 'Teheran & Monti Elburz', lon: 51.6, lat: 35.8, terrain: 'urbano', vp: 11, isCapital: true },
    { name: 'Azerbaigian Iraniano (Tabriz)', lon: 46.6, lat: 37.5, terrain: 'montagna', vp: 6 },
    { name: 'Khorasan (Mashhad)', lon: 58.6, lat: 35.6, terrain: 'collina', vp: 6 },
    { name: 'Isfahan & Altopiano Centrale', lon: 53.5, lat: 32.6, terrain: 'deserto', vp: 7 },
    { name: 'Khuzestan & Monti Zagros', lon: 48.6, lat: 31.8, terrain: 'montagna', vp: 7 },
    { name: 'Fars & Belucistan (Shiraz)', lon: 56.8, lat: 28.4, terrain: 'deserto', vp: 5 },
  ],
  indonesia: [
    { name: 'Giava (Giacarta)', lon: 109.6, lat: -7.2, terrain: 'urbano', vp: 11, isCapital: true },
    { name: 'Sumatra Settentrionale (Medan)', lon: 99.0, lat: 2.5, terrain: 'giungla', vp: 6 },
    { name: 'Sumatra Meridionale (Palembang)', lon: 103.6, lat: -2.8, terrain: 'giungla', vp: 6 },
    { name: 'Kalimantan (Borneo)', lon: 114.6, lat: -0.4, terrain: 'giungla', vp: 6 },
    { name: 'Sulawesi & Molucche', lon: 121.2, lat: -1.8, terrain: 'giungla', vp: 5 },
    { name: 'Papua & Isole della Sonda', lon: 136.5, lat: -4.2, terrain: 'giungla', vp: 4 },
  ],
  sudafrica: [
    { name: 'Pretoria & Highveld (Johannesburg)', lon: 28.2, lat: -25.8, terrain: 'urbano', vp: 11, isCapital: true },
    { name: 'Città del Capo & Capo Occ.', lon: 19.6, lat: -33.4, terrain: 'collina', vp: 8 },
    { name: 'Karoo & Capo Settentrionale', lon: 21.6, lat: -29.6, terrain: 'deserto', vp: 5 },
    { name: 'KwaZulu-Natal (Durban)', lon: 30.8, lat: -29.2, terrain: 'collina', vp: 6 },
    { name: 'Capo Orientale (Port Elizabeth)', lon: 26.2, lat: -32.4, terrain: 'collina', vp: 5 },
    { name: 'Limpopo & Mpumalanga', lon: 30.2, lat: -24.0, terrain: 'pianura', vp: 5 },
  ],
  nigeria: [
    { name: 'Lagos & Sud-Ovest', lon: 4.6, lat: 7.4, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Abuja & Cintura Centrale', lon: 7.8, lat: 9.2, terrain: 'collina', vp: 7 },
    { name: 'Kano & Hausaland (Nord-Ovest)', lon: 6.8, lat: 12.2, terrain: 'pianura', vp: 6 },
    { name: 'Borno & Bacino del Ciad', lon: 12.4, lat: 11.4, terrain: 'deserto', vp: 5 },
    { name: 'Delta del Niger & Sud-Est', lon: 7.8, lat: 5.8, terrain: 'giungla', vp: 6 },
  ],
  'repubblica-democratica-del-congo': [
    { name: 'Kinshasa & Basso Congo', lon: 15.8, lat: -4.6, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Équateur & Bacino Nord-Ovest', lon: 20.4, lat: 1.4, terrain: 'giungla', vp: 5 },
    { name: 'Kisangani & Provincia Orientale', lon: 26.2, lat: 1.2, terrain: 'giungla', vp: 5 },
    { name: 'Kasai & Congo Centrale', lon: 22.4, lat: -5.4, terrain: 'giungla', vp: 5 },
    { name: 'Kivu & Grandi Laghi', lon: 28.6, lat: -1.8, terrain: 'montagna', vp: 5 },
    { name: 'Katanga (Lubumbashi)', lon: 26.8, lat: -9.8, terrain: 'collina', vp: 7 },
  ],
  sudan: [
    { name: 'Khartoum & Confluenza del Nilo', lon: 32.6, lat: 15.6, terrain: 'deserto', vp: 9, isCapital: true },
    { name: 'Darfur', lon: 25.0, lat: 14.2, terrain: 'deserto', vp: 5 },
    { name: 'Kordofan', lon: 29.5, lat: 13.4, terrain: 'deserto', vp: 5 },
    { name: 'Nubia & Costa del Mar Rosso', lon: 35.0, lat: 19.2, terrain: 'deserto', vp: 5 },
    { name: 'Nilo Azzurro & Gezira', lon: 34.0, lat: 12.6, terrain: 'pianura', vp: 5 },
  ],
  angola: [
    { name: 'Luanda & Costa Settentrionale', lon: 14.2, lat: -8.8, terrain: 'urbano', vp: 8, isCapital: true },
    { name: 'Altopiano di Benguela & Huambo', lon: 15.2, lat: -12.8, terrain: 'collina', vp: 5 },
    { name: 'Lunda & Bacino dello Zambesi', lon: 20.6, lat: -11.4, terrain: 'pianura', vp: 4 },
    { name: 'Namibe & Cunene (Sud)', lon: 16.0, lat: -16.2, terrain: 'deserto', vp: 4 },
  ],
  mozambico: [
    { name: 'Maputo & Mozambico Sud', lon: 33.2, lat: -24.5, terrain: 'urbano', vp: 8, isCapital: true },
    { name: 'Sofala & Beira', lon: 34.4, lat: -19.6, terrain: 'pianura', vp: 5 },
    { name: 'Zambezia & Valle di Tete', lon: 34.2, lat: -16.2, terrain: 'collina', vp: 5 },
    { name: 'Nampula & Altopiano di Niassa', lon: 38.2, lat: -13.4, terrain: 'giungla', vp: 5 },
  ],
  svezia: [
    { name: 'Stoccolma & Svealand', lon: 17.6, lat: 59.5, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Scania & Småland (Malmö)', lon: 14.8, lat: 56.6, terrain: 'pianura', vp: 6 },
    { name: 'Göteborg & Götaland Occ.', lon: 12.8, lat: 58.2, terrain: 'collina', vp: 6 },
    { name: 'Norrland Meridionale', lon: 16.2, lat: 62.8, terrain: 'foresta', vp: 5 },
    { name: 'Lapponia Svedese (Kiruna)', lon: 19.8, lat: 66.8, terrain: 'montagna', vp: 4 },
  ],
  norvegia: [
    { name: 'Oslo & Østlandet', lon: 10.8, lat: 60.2, terrain: 'urbano', vp: 9, isCapital: true },
    { name: 'Bergen & Fiordi Occidentali', lon: 6.4, lat: 60.6, terrain: 'montagna', vp: 6 },
    { name: 'Trøndelag (Trondheim)', lon: 10.6, lat: 63.6, terrain: 'montagna', vp: 5 },
    { name: 'Nordland (Narvik)', lon: 15.4, lat: 67.2, terrain: 'montagna', vp: 5 },
    { name: 'Troms & Finnmark Artico', lon: 23.5, lat: 69.8, terrain: 'montagna', vp: 4 },
  ],
  finlandia: [
    { name: 'Helsinki & Finlandia Meridionale', lon: 24.8, lat: 60.8, terrain: 'urbano', vp: 9, isCapital: true },
    { name: 'Carelia & Regione dei Laghi', lon: 28.8, lat: 62.4, terrain: 'foresta', vp: 6 },
    { name: 'Ostrobotnia (Oulu)', lon: 24.4, lat: 64.4, terrain: 'foresta', vp: 5 },
    { name: 'Lapponia Finlandese', lon: 26.5, lat: 67.8, terrain: 'foresta', vp: 4 },
  ],
  mongolia: [
    { name: 'Ulan Bator & Monti Hangaj', lon: 105.5, lat: 47.8, terrain: 'collina', vp: 8, isCapital: true },
    { name: 'Steppa Orientale (Dornod)', lon: 114.5, lat: 47.4, terrain: 'pianura', vp: 4 },
    { name: 'Deserto del Gobi', lon: 104.0, lat: 43.5, terrain: 'deserto', vp: 4 },
    { name: 'Monti Altaj Occidentali', lon: 93.2, lat: 47.6, terrain: 'montagna', vp: 4 },
  ],
  pakistan: [
    { name: 'Islamabad & Punjab', lon: 73.2, lat: 32.0, terrain: 'pianura', vp: 10, isCapital: true },
    { name: 'Sindh & Delta dell’Indo (Karachi)', lon: 68.8, lat: 25.8, terrain: 'deserto', vp: 7 },
    { name: 'Altopiano del Belucistan', lon: 65.2, lat: 28.2, terrain: 'montagna', vp: 5 },
    { name: 'Khyber & Passo di Peshawar', lon: 71.2, lat: 34.0, terrain: 'montagna', vp: 6 },
    { name: 'Gilgit-Baltistan & Karakorum', lon: 75.2, lat: 35.8, terrain: 'montagna', vp: 4 },
  ],
  afghanistan: [
    { name: 'Kabul & Monti dell’Hindukush', lon: 69.2, lat: 34.6, terrain: 'montagna', vp: 9, isCapital: true },
    { name: 'Herat & Afghanistan Occidentale', lon: 62.6, lat: 34.2, terrain: 'deserto', vp: 5 },
    { name: 'Kandahar & Helmand (Sud)', lon: 65.4, lat: 31.6, terrain: 'deserto', vp: 6 },
    { name: 'Mazar-i-Sharif & Battriana (Nord)', lon: 67.4, lat: 36.6, terrain: 'collina', vp: 5 },
  ],
  iraq: [
    { name: 'Baghdad & Mesopotamia Centrale', lon: 44.4, lat: 33.4, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Mosul & Kurdistan Iracheno', lon: 43.8, lat: 36.2, terrain: 'montagna', vp: 6 },
    { name: 'Bassora & Basso Eufrate', lon: 46.8, lat: 30.8, terrain: 'deserto', vp: 6 },
    { name: 'Al-Anbar & Deserto Occidentale', lon: 41.2, lat: 33.2, terrain: 'deserto', vp: 4 },
  ],
  myanmar: [
    { name: 'Yangon & Delta dell’Irrawaddy', lon: 96.2, lat: 17.2, terrain: 'giungla', vp: 8, isCapital: true },
    { name: 'Mandalay & Bacino Centrale', lon: 95.6, lat: 21.8, terrain: 'pianura', vp: 6 },
    { name: 'Altopiano Shan', lon: 98.2, lat: 21.5, terrain: 'montagna', vp: 5 },
    { name: 'Kachin & Montagne del Nord', lon: 97.2, lat: 25.8, terrain: 'montagna', vp: 4 },
  ],
  thailandia: [
    { name: 'Bangkok & Pianura del Chao Phraya', lon: 100.6, lat: 14.2, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Chiang Mai & Monti del Nord', lon: 99.4, lat: 18.8, terrain: 'montagna', vp: 5 },
    { name: 'Altopiano di Isan (Nord-Est)', lon: 103.4, lat: 16.2, terrain: 'pianura', vp: 6 },
    { name: 'Istmo di Kra & Penisola Sud', lon: 99.8, lat: 8.6, terrain: 'giungla', vp: 5 },
  ],
  vietnam: [
    { name: 'Hanoi & Delta del Fiume Rosso', lon: 105.8, lat: 21.0, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Altopiani del Tonchino', lon: 104.2, lat: 21.8, terrain: 'montagna', vp: 5 },
    { name: 'Annam Centrale (Huế/Da Nang)', lon: 107.6, lat: 16.0, terrain: 'collina', vp: 6 },
    { name: 'Saigon & Delta del Mekong', lon: 106.6, lat: 10.8, terrain: 'giungla', vp: 8 },
  ],
  marocco: [
    { name: 'Rabat & Casablanca', lon: -7.2, lat: 33.8, terrain: 'urbano', vp: 9, isCapital: true },
    { name: 'Rif & Altopiano di Fez', lon: -4.4, lat: 34.2, terrain: 'montagna', vp: 6 },
    { name: 'Alto Atlante & Marrakech', lon: -7.6, lat: 31.4, terrain: 'montagna', vp: 6 },
    { name: 'Souss & Pre-Sahara', lon: -8.6, lat: 29.2, terrain: 'deserto', vp: 4 },
  ],
  tanzania: [
    { name: 'Dodoma & Altopiano Centrale', lon: 35.6, lat: -6.2, terrain: 'collina', vp: 7, isCapital: true },
    { name: 'Dar es Salaam & Costa Swahili', lon: 38.8, lat: -7.2, terrain: 'urbano', vp: 7 },
    { name: 'Lago Vittoria & Serengeti', lon: 33.6, lat: -3.2, terrain: 'pianura', vp: 5 },
    { name: 'Altipiani Meridionali (Ruvuma)', lon: 35.8, lat: -9.8, terrain: 'collina', vp: 4 },
  ],
  kenya: [
    { name: 'Nairobi & Altipiani Centrali', lon: 36.8, lat: -1.2, terrain: 'collina', vp: 9, isCapital: true },
    { name: 'Mombasa & Costa Indiana', lon: 39.6, lat: -3.6, terrain: 'pianura', vp: 6 },
    { name: 'Rift Valley & Lago Vittoria', lon: 35.2, lat: 0.2, terrain: 'montagna', vp: 5 },
    { name: 'Lago Turkana & Nord Arido', lon: 37.8, lat: 2.6, terrain: 'deserto', vp: 4 },
  ],
  madagascar: [
    { name: 'Antananarivo & Altipiani', lon: 47.4, lat: -18.8, terrain: 'montagna', vp: 8, isCapital: true },
    { name: 'Antsiranana & Nord Tropicale', lon: 49.0, lat: -14.2, terrain: 'giungla', vp: 5 },
    { name: 'Pianure Occidentali (Mahajanga)', lon: 45.2, lat: -17.4, terrain: 'pianura', vp: 4 },
    { name: 'Sud Arido (Toliara)', lon: 45.2, lat: -23.4, terrain: 'deserto', vp: 4 },
  ],
  mali: [
    { name: 'Bamako & Alto Niger', lon: -7.8, lat: 12.8, terrain: 'pianura', vp: 7, isCapital: true },
    { name: 'Mopti & Delta Interno', lon: -4.2, lat: 14.8, terrain: 'pianura', vp: 5 },
    { name: 'Timbuctù & Sahara Nord', lon: -3.4, lat: 18.8, terrain: 'deserto', vp: 4 },
    { name: 'Gao & Massiccio dell’Adrar', lon: 1.2, lat: 17.6, terrain: 'deserto', vp: 4 },
  ],
  niger: [
    { name: 'Niamey & Valle del Niger', lon: 2.2, lat: 13.8, terrain: 'deserto', vp: 7, isCapital: true },
    { name: 'Zinder & Sahel Meridionale', lon: 8.8, lat: 14.0, terrain: 'deserto', vp: 5 },
    { name: 'Agadez & Massiccio dell’Aïr', lon: 8.2, lat: 18.2, terrain: 'montagna', vp: 4 },
    { name: 'Deserto del Ténéré (Est)', lon: 12.6, lat: 18.6, terrain: 'deserto', vp: 3 },
  ],
  ciad: [
    { name: 'N’Djamena & Lago Ciad', lon: 15.2, lat: 12.2, terrain: 'deserto', vp: 7, isCapital: true },
    { name: 'Monti del Tibesti (Nord)', lon: 17.8, lat: 19.6, terrain: 'montagna', vp: 4 },
    { name: 'Ouaddaï & Altipiani Est', lon: 20.8, lat: 14.0, terrain: 'deserto', vp: 4 },
    { name: 'Bacino dello Chari (Sud)', lon: 17.4, lat: 9.2, terrain: 'pianura', vp: 5 },
  ],
  mauritania: [
    { name: 'Nouakchott & Costa Atlantica', lon: -15.4, lat: 18.2, terrain: 'deserto', vp: 6, isCapital: true },
    { name: 'Altopiano dell’Adrar (Nord)', lon: -11.4, lat: 21.8, terrain: 'deserto', vp: 4 },
    { name: 'Hodh & Sahel Orientale', lon: -7.8, lat: 17.2, terrain: 'deserto', vp: 4 },
  ],
  namibia: [
    { name: 'Windhoek & Altopiano Centrale', lon: 17.2, lat: -22.5, terrain: 'deserto', vp: 7, isCapital: true },
    { name: 'Ovamboland & Etosha (Nord)', lon: 17.2, lat: -18.6, terrain: 'pianura', vp: 4 },
    { name: 'Deserto del Namib (Sud)', lon: 17.4, lat: -26.5, terrain: 'deserto', vp: 4 },
  ],
  botswana: [
    { name: 'Gaborone & Corridoio Est', lon: 26.2, lat: -23.8, terrain: 'pianura', vp: 7, isCapital: true },
    { name: 'Delta dell’Okavango (Nord)', lon: 23.4, lat: -19.6, terrain: 'giungla', vp: 4 },
    { name: 'Deserto del Kalahari', lon: 22.0, lat: -23.6, terrain: 'deserto', vp: 4 },
  ],
  somalia: [
    { name: 'Mogadiscio & Benadir', lon: 44.8, lat: 2.6, terrain: 'deserto', vp: 7, isCapital: true },
    { name: 'Puntland & Corno d’Africa', lon: 49.0, lat: 9.2, terrain: 'deserto', vp: 5 },
    { name: 'Somaliland (Hargeisa)', lon: 45.2, lat: 9.6, terrain: 'montagna', vp: 5 },
  ],
  algeria: [
    { name: 'Algeri & Cabilia', lon: 3.1, lat: 36.2, terrain: 'urbano', vp: 7, isCapital: true },
    { name: 'Orano & Ovest', lon: -0.6, lat: 35.2, terrain: 'collina', vp: 5 },
    { name: 'Costantina & Est', lon: 6.6, lat: 35.6, terrain: 'montagna', vp: 5 },
    { name: 'Sahara Algerino', lon: 2.8, lat: 27.0, terrain: 'deserto', vp: 4 },
  ],
  libia: [
    { name: 'Tripolitania (Tripoli)', lon: 13.5, lat: 31.8, terrain: 'deserto', vp: 6, isCapital: true },
    { name: 'Fezzan', lon: 14.5, lat: 26.5, terrain: 'deserto', vp: 3 },
    { name: 'Cirenaica (Bengasi)', lon: 21.0, lat: 30.8, terrain: 'deserto', vp: 5 },
  ],
  egitto: [
    { name: 'Il Cairo & Delta del Nilo', lon: 31.2, lat: 30.4, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Alessandria & Deserto Ovest', lon: 27.5, lat: 29.8, terrain: 'deserto', vp: 5 },
    { name: 'Sinai & Canale di Suez', lon: 33.4, lat: 29.5, terrain: 'deserto', vp: 5 },
    { name: 'Alto Egitto (Assuan)', lon: 31.0, lat: 25.2, terrain: 'deserto', vp: 5 },
  ],
  etiopia: [
    { name: 'Tigrai & Gondar (Nord)', lon: 38.5, lat: 13.0, terrain: 'montagna', vp: 5 },
    { name: 'Addis Abeba & Scioa', lon: 38.8, lat: 9.0, terrain: 'montagna', vp: 8, isCapital: true },
    { name: 'Ogaden & Harar', lon: 43.5, lat: 6.8, terrain: 'deserto', vp: 4 },
  ],
  'africa-francese': [
    { name: 'Algeri (Africa Nord Fr.)', lon: 3.1, lat: 35.8, terrain: 'urbano', vp: 9, isCapital: true },
    { name: 'Orano & Atlante', lon: -0.8, lat: 34.8, terrain: 'montagna', vp: 5 },
    { name: 'Tunisi (Protettorato)', lon: 9.5, lat: 34.5, terrain: 'collina', vp: 5 },
    { name: 'Casablanca & Rabat (Marocco Fr.)', lon: -6.5, lat: 32.5, terrain: 'montagna', vp: 6 },
    { name: 'Sahara Francese', lon: 2.5, lat: 25.0, terrain: 'deserto', vp: 3 },
    { name: 'Dakar & Mauritania (AOF)', lon: -14.5, lat: 16.5, terrain: 'pianura', vp: 6 },
    { name: 'Bamako & Sudan Fr. (AOF)', lon: -5.5, lat: 14.5, terrain: 'deserto', vp: 4 },
    { name: 'Niger Francese (AOF)', lon: 7.5, lat: 16.0, terrain: 'deserto', vp: 4 },
    { name: 'Abidjan & Guinea (AOF)', lon: -6.5, lat: 8.5, terrain: 'giungla', vp: 5 },
    { name: 'Dahomey & Alto Volta (AOF)', lon: 0.8, lat: 10.2, terrain: 'pianura', vp: 4 },
    { name: 'Camerun (Yaoundé · AEF)', lon: 12.6, lat: 5.8, terrain: 'giungla', vp: 5 },
    { name: "Ciad (N'Djamena · AEF)", lon: 18.5, lat: 14.5, terrain: 'deserto', vp: 4 },
    { name: 'Ubangi-Sciari (AEF)', lon: 20.5, lat: 6.5, terrain: 'giungla', vp: 4 },
    { name: 'Brazzaville & Gabon (AEF)', lon: 13.2, lat: -0.8, terrain: 'giungla', vp: 5 },
    { name: 'Madagascar Francese', lon: 46.8, lat: -19.0, terrain: 'giungla', vp: 5 },
  ],
  'congo-belga': [
    { name: 'Léopoldville (Basso Congo)', lon: 15.8, lat: -4.4, terrain: 'urbano', vp: 9, isCapital: true },
    { name: 'Équateur & Congo Nord', lon: 20.5, lat: 1.5, terrain: 'giungla', vp: 5 },
    { name: 'Stanleyville (Orientale)', lon: 26.2, lat: 1.2, terrain: 'giungla', vp: 5 },
    { name: 'Kasai & Congo Centrale', lon: 22.5, lat: -5.5, terrain: 'giungla', vp: 5 },
    { name: 'Kivu & Ruanda-Urundi', lon: 28.8, lat: -2.0, terrain: 'montagna', vp: 5 },
    { name: 'Katanga (Élisabethville)', lon: 26.8, lat: -9.8, terrain: 'collina', vp: 7 },
  ],
  'angola-portoghese': [
    { name: 'Luanda (Angola Nord)', lon: 14.2, lat: -8.8, terrain: 'urbano', vp: 8, isCapital: true },
    { name: 'Benguela & Lobito', lon: 14.2, lat: -13.0, terrain: 'collina', vp: 5 },
    { name: 'Lunda & Angola Orientale', lon: 20.2, lat: -11.5, terrain: 'pianura', vp: 4 },
    { name: 'Huíla & Angola Sud', lon: 16.0, lat: -16.2, terrain: 'deserto', vp: 4 },
    { name: 'Guinea Portoghese (Bissau)', lon: -15.2, lat: 11.9, terrain: 'giungla', vp: 3 },
  ],
  'mozambico-portoghese': [
    { name: 'Lourenço Marques (Sud)', lon: 33.0, lat: -24.5, terrain: 'urbano', vp: 8, isCapital: true },
    { name: 'Beira & Sofala', lon: 34.5, lat: -19.5, terrain: 'pianura', vp: 5 },
    { name: 'Zambezia & Tete', lon: 34.0, lat: -16.2, terrain: 'collina', vp: 5 },
    { name: 'Nampula & Niassa (Nord)', lon: 38.2, lat: -13.5, terrain: 'giungla', vp: 5 },
  ],
  'egitto-britannico': [
    { name: 'Il Cairo & Delta del Nilo', lon: 31.2, lat: 30.2, terrain: 'urbano', vp: 11, isCapital: true },
    { name: 'Alessandria & Deserto Ovest', lon: 27.2, lat: 29.5, terrain: 'deserto', vp: 5 },
    { name: 'Sinai & Canale di Suez', lon: 33.4, lat: 29.4, terrain: 'deserto', vp: 6 },
    { name: 'Alto Egitto (Assuan)', lon: 31.0, lat: 25.0, terrain: 'deserto', vp: 5 },
    { name: 'Khartoum (Sudan Nord)', lon: 32.0, lat: 15.8, terrain: 'deserto', vp: 6 },
    { name: 'Darfur & Kordofan', lon: 25.8, lat: 13.5, terrain: 'deserto', vp: 4 },
    { name: 'Sudan Meridionale (Juba)', lon: 30.5, lat: 7.2, terrain: 'giungla', vp: 4 },
  ],
  'africa-britannica': [
    { name: 'Lagos & Nigeria Sud', lon: 5.5, lat: 7.2, terrain: 'urbano', vp: 9, isCapital: true },
    { name: 'Kano & Nigeria Nord', lon: 8.8, lat: 11.5, terrain: 'pianura', vp: 6 },
    { name: 'Costa d’Oro (Accra)', lon: -1.2, lat: 7.5, terrain: 'giungla', vp: 5 },
    { name: 'Sierra Leone (Freetown)', lon: -11.8, lat: 8.5, terrain: 'giungla', vp: 4 },
    { name: 'Gambia (Bathurst)', lon: -15.4, lat: 13.4, terrain: 'pianura', vp: 3 },
    { name: 'Nairobi & Kenya', lon: 37.5, lat: 0.4, terrain: 'collina', vp: 6 },
    { name: 'Uganda (Kampala)', lon: 32.5, lat: 1.4, terrain: 'giungla', vp: 5 },
    { name: 'Tanganica (Dar es Salaam)', lon: 35.0, lat: -6.5, terrain: 'collina', vp: 5 },
    { name: 'Rhodesia Nord (Lusaka)', lon: 28.0, lat: -14.2, terrain: 'pianura', vp: 5 },
    { name: 'Rhodesia Sud (Salisbury)', lon: 30.0, lat: -19.0, terrain: 'collina', vp: 6 },
    { name: 'Bechuanaland & Nyasaland', lon: 24.5, lat: -22.2, terrain: 'deserto', vp: 4 },
  ],
  'africa-italiana': [
    { name: 'Tripolitania (Tripoli)', lon: 13.5, lat: 31.6, terrain: 'urbano', vp: 8, isCapital: true },
    { name: 'Fezzan', lon: 14.5, lat: 26.2, terrain: 'deserto', vp: 4 },
    { name: 'Cirenaica (Bengasi)', lon: 21.0, lat: 30.5, terrain: 'deserto', vp: 6 },
    { name: 'Eritrea (Asmara)', lon: 39.0, lat: 15.2, terrain: 'montagna', vp: 5 },
    { name: 'Somalia Italiana (Mogadiscio)', lon: 45.5, lat: 4.8, terrain: 'deserto', vp: 5 },
  ],
  'africa-tedesca': [
    { name: 'Dar es Salaam (AOT)', lon: 36.5, lat: -6.8, terrain: 'urbano', vp: 8, isCapital: true },
    { name: 'Tanganica Occ. & Ruanda', lon: 31.2, lat: -4.2, terrain: 'montagna', vp: 5 },
    { name: 'Camerun & Togo Tedeschi', lon: 12.2, lat: 5.8, terrain: 'giungla', vp: 6 },
    { name: 'Windhoek (Africa Sud-Occ.)', lon: 17.2, lat: -22.5, terrain: 'deserto', vp: 5 },
  ],
  'africa-spagnola': [
    { name: 'Río de Oro (Villa Cisneros)', lon: -14.8, lat: 23.6, terrain: 'deserto', vp: 5, isCapital: true },
    { name: 'Saguia el-Hamra (El Aaiún)', lon: -12.6, lat: 26.6, terrain: 'deserto', vp: 4 },
    { name: 'Guinea Spagnola (Santa Isabel)', lon: 10.3, lat: 1.7, terrain: 'giungla', vp: 4 },
  ],
  malesia: [
    { name: 'Penisola Malese (Kuala Lumpur)', lon: 102.0, lat: 4.2, terrain: 'giungla', vp: 9, isCapital: true },
    { name: 'Sarawak & Sabah (Borneo)', lon: 115.0, lat: 3.6, terrain: 'giungla', vp: 6 },
  ],
  'nuova-zelanda': [
    { name: 'Isola del Nord (Wellington)', lon: 175.6, lat: -39.0, terrain: 'collina', vp: 8, isCapital: true },
    { name: 'Isola del Sud (Christchurch)', lon: 170.5, lat: -43.8, terrain: 'montagna', vp: 6 },
  ],
  filippine: [
    { name: 'Luzon (Manila)', lon: 121.0, lat: 15.6, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Visayas (Cebu)', lon: 123.8, lat: 10.8, terrain: 'giungla', vp: 5 },
    { name: 'Mindanao (Davao)', lon: 125.0, lat: 7.6, terrain: 'giungla', vp: 6 },
  ],
  danimarca: [
    { name: 'Selandia (Copenaghen)', lon: 11.9, lat: 55.6, terrain: 'urbano', vp: 8, isCapital: true },
    { name: 'Jutland (Aarhus)', lon: 9.4, lat: 56.2, terrain: 'pianura', vp: 6 },
    { name: 'Groenlandia (Nuuk)', lon: -42.5, lat: 71.5, terrain: 'montagna', vp: 3 },
  ],
  'papua-nuova-guinea': [
    { name: 'Port Moresby & Altipiani', lon: 145.0, lat: -6.8, terrain: 'giungla', vp: 7, isCapital: true },
    { name: 'Nuova Britannia & Bismarck', lon: 150.5, lat: -5.4, terrain: 'giungla', vp: 4 },
  ],
  'raj-britannico': [
    { name: 'Nuova Delhi & Punjab', lon: 76.8, lat: 29.0, terrain: 'urbano', vp: 12, isCapital: true },
    { name: 'Sindh & Baluchistan (Karachi)', lon: 68.5, lat: 27.5, terrain: 'deserto', vp: 6 },
    { name: 'Pianura del Gange (Lucknow)', lon: 81.8, lat: 26.2, terrain: 'pianura', vp: 7 },
    { name: 'Bengala & Calcutta', lon: 88.5, lat: 23.5, terrain: 'giungla', vp: 9 },
    { name: 'Bombay & Gujarat', lon: 73.5, lat: 20.5, terrain: 'urbano', vp: 8 },
    { name: 'Deccan & Madras', lon: 78.5, lat: 14.5, terrain: 'collina', vp: 7 },
    { name: 'Birmania (Rangoon)', lon: 96.5, lat: 19.5, terrain: 'giungla', vp: 6 },
  ],
  'indocina-francese': [
    { name: 'Tonchino (Hanoi)', lon: 105.8, lat: 21.0, terrain: 'montagna', vp: 8, isCapital: true },
    { name: 'Laos (Vientiane)', lon: 102.8, lat: 18.2, terrain: 'giungla', vp: 4 },
    { name: 'Annam & Cocincina (Saigon)', lon: 107.2, lat: 12.2, terrain: 'giungla', vp: 7 },
    { name: 'Cambogia (Phnom Penh)', lon: 104.8, lat: 12.2, terrain: 'giungla', vp: 5 },
  ],
  'indie-orientali-olandesi': [
    { name: 'Giava (Batavia)', lon: 109.5, lat: -7.2, terrain: 'urbano', vp: 10, isCapital: true },
    { name: 'Sumatra (Medan/Palembang)', lon: 101.5, lat: 0.0, terrain: 'giungla', vp: 7 },
    { name: 'Borneo Olandese', lon: 114.5, lat: -0.5, terrain: 'giungla', vp: 6 },
    { name: 'Celebes & Molucche', lon: 121.0, lat: -2.0, terrain: 'giungla', vp: 5 },
    { name: 'Nuova Guinea Olandese', lon: 137.5, lat: -4.2, terrain: 'giungla', vp: 4 },
  ],
  'corea-giapponese': [
    { name: 'Keijō (Seul · Corea Sud)', lon: 127.5, lat: 36.6, terrain: 'urbano', vp: 8, isCapital: true },
    { name: 'Pyongyang (Corea Nord)', lon: 126.5, lat: 39.8, terrain: 'montagna', vp: 6 },
    { name: 'Formosa (Taipei)', lon: 121.0, lat: 23.7, terrain: 'collina', vp: 5 },
  ],
  'mandato-di-siria': [
    { name: 'Damasco & Libano', lon: 36.2, lat: 33.6, terrain: 'urbano', vp: 8, isCapital: true },
    { name: 'Aleppo & Siria Nord', lon: 37.5, lat: 36.0, terrain: 'collina', vp: 6 },
    { name: 'Deserto Siriano (Eufrate)', lon: 40.0, lat: 35.0, terrain: 'deserto', vp: 4 },
  ],
  'protettorati-del-golfo': [
    { name: 'Aden & Yemen Meridionale', lon: 46.5, lat: 15.2, terrain: 'deserto', vp: 7, isCapital: true },
    { name: 'Mascate & Oman', lon: 56.5, lat: 21.5, terrain: 'deserto', vp: 6 },
    { name: 'Stati della Tregua & Kuwait', lon: 51.5, lat: 25.0, terrain: 'deserto', vp: 5 },
  ],
  'guyana-francese': [
    { name: 'Caienna (Guyana Francese)', lon: -52.5, lat: 4.6, terrain: 'giungla', vp: 5, isCapital: true },
    { name: 'Saint-Laurent & Interno', lon: -53.9, lat: 3.5, terrain: 'giungla', vp: 3 },
  ],
};

/**
 * Extra imperial province seeds for contiguous historical land empires (1WW / 2WW)
 * such as Austria-Hungary, Imperial Russia / USSR, Ottoman Empire, and 1911 UK-Ireland.
 */
const HISTORICAL_EMPIRE_EXTRA_SEEDS: Record<EraId, Record<string, CuratedProvinceSeed[]>> = {
  ww1: {
    austria: [
      { name: 'Boemia (Praga)', lon: 14.8, lat: 49.9, terrain: 'urbano', vp: 7 },
      { name: 'Moravia & Galizia', lon: 17.5, lat: 49.4, terrain: 'collina', vp: 5 },
      { name: 'Ungheria Occ. (Budapest)', lon: 18.8, lat: 47.4, terrain: 'pianura', vp: 9 },
      { name: 'Ungheria Orientale (Debrecen)', lon: 21.2, lat: 47.0, terrain: 'pianura', vp: 5 },
      { name: 'Slovacchia & Carpazi', lon: 19.6, lat: 48.8, terrain: 'montagna', vp: 5 },
      { name: 'Croazia & Slovenia', lon: 15.6, lat: 45.6, terrain: 'collina', vp: 5 },
      { name: 'Bosnia (Sarajevo)', lon: 18.0, lat: 43.9, terrain: 'montagna', vp: 4 },
    ],
    russia: [
      { name: 'Polonia Russa (Varsavia)', lon: 21.0, lat: 52.2, terrain: 'pianura', vp: 8 },
      { name: 'Finlandia (Helsinki)', lon: 25.5, lat: 62.5, terrain: 'foresta', vp: 6 },
      { name: 'Paesi Baltici (Riga)', lon: 25.0, lat: 56.8, terrain: 'foresta', vp: 5 },
      { name: 'Bielorussia (Minsk)', lon: 27.8, lat: 53.7, terrain: 'foresta', vp: 5 },
      { name: 'Ucraina Occ. (Kiev)', lon: 30.5, lat: 49.5, terrain: 'pianura', vp: 8 },
      { name: 'Ucraina Or. (Odessa/Kharkiv)', lon: 35.5, lat: 48.0, terrain: 'pianura', vp: 7 },
      { name: 'Transcaucasia (Tbilisi/Baku)', lon: 45.5, lat: 41.2, terrain: 'montagna', vp: 6 },
      { name: 'Kazakistan Occidentale (Ural’sk)', lon: 54.0, lat: 49.5, terrain: 'pianura', vp: 4 },
      { name: 'Steppa Kazaka (Karaganda)', lon: 69.5, lat: 48.8, terrain: 'deserto', vp: 5 },
      { name: 'Semireč’e & Almaty', lon: 78.2, lat: 44.8, terrain: 'montagna', vp: 5 },
      { name: 'Turkmenistan (Aşgabat)', lon: 59.0, lat: 39.2, terrain: 'deserto', vp: 4 },
      { name: 'Turkestan (Samarcanda/Tashkent)', lon: 66.8, lat: 40.6, terrain: 'deserto', vp: 6 },
    ],
    turchia: [
      { name: 'Balcani Ottomani (Albania/Macedonia)', lon: 20.6, lat: 41.4, terrain: 'montagna', vp: 5 },
      { name: 'Siria (Damasco)', lon: 38.0, lat: 35.0, terrain: 'deserto', vp: 5 },
      { name: 'Levante & Gerusalemme', lon: 35.5, lat: 31.8, terrain: 'collina', vp: 4 },
      { name: 'Mesopotamia (Baghdad)', lon: 44.0, lat: 33.2, terrain: 'deserto', vp: 6 },
      { name: 'Tripolitania & Cirenaica', lon: 16.5, lat: 29.0, terrain: 'deserto', vp: 4 },
    ],
    'regno-unito': [
      { name: 'Irlanda (Dublino)', lon: -8.0, lat: 53.3, terrain: 'collina', vp: 6 },
    ],
  },
  ww2: {
    russia: [
      { name: 'Bielorussia (Minsk)', lon: 28.0, lat: 53.8, terrain: 'foresta', vp: 7 },
      { name: 'Ucraina Occidentale (Kiev)', lon: 30.5, lat: 49.5, terrain: 'pianura', vp: 9 },
      { name: 'Ucraina Orientale (Kharkiv)', lon: 36.2, lat: 48.5, terrain: 'pianura', vp: 7 },
      { name: 'Transcaucasia (Baku/Tbilisi)', lon: 45.5, lat: 41.2, terrain: 'montagna', vp: 6 },
      { name: 'Kazakistan Occidentale (Ural’sk)', lon: 54.0, lat: 49.5, terrain: 'pianura', vp: 4 },
      { name: 'Steppa Kazaka (Karaganda)', lon: 69.5, lat: 48.8, terrain: 'deserto', vp: 5 },
      { name: 'Semireč’e & Almaty', lon: 78.2, lat: 44.8, terrain: 'montagna', vp: 5 },
      { name: 'Turkmenistan (Aşgabat)', lon: 59.0, lat: 39.2, terrain: 'deserto', vp: 4 },
      { name: 'Asia Centrale (Tashkent/Samarcanda)', lon: 66.8, lat: 40.6, terrain: 'deserto', vp: 6 },
    ],
  },
  modern: {},
};

interface ChinaWarlordSeed extends CuratedProvinceSeed {
  factionSlug: string;
}

/**
 * Historically accurate 1936 Post-Qing divided China partition (Warlord Era & Chinese Civil War).
 * All 27 geographical regions partition China's exact Natural Earth exterior polygon seamlessly
 * into the 9 playable 1936 Chinese factions with organic shared boundaries and zero gaps.
 */
const WW2_CHINA_WARLORD_SEEDS: ChinaWarlordSeed[] = [
  // Manciukuò (Impero Manciù — Puppet Giapponese)
  { factionSlug: 'manciukuo', name: 'Hsinking & Jilin', lon: 125.6, lat: 43.8, terrain: 'pianura', vp: 9, isCapital: true },
  { factionSlug: 'manciukuo', name: 'Mukden & Liaoning', lon: 122.8, lat: 41.8, terrain: 'urbano', vp: 8 },
  { factionSlug: 'manciukuo', name: 'Harbin & Heilongjiang', lon: 126.8, lat: 47.4, terrain: 'foresta', vp: 6 },
  // Sinkiang (Sheng Shicai)
  { factionSlug: 'sinkiang', name: 'Ürümqi & Zungaria', lon: 86.8, lat: 44.2, terrain: 'montagna', vp: 7, isCapital: true },
  { factionSlug: 'sinkiang', name: 'Kashgar & Bacino del Tarim', lon: 78.8, lat: 39.2, terrain: 'deserto', vp: 5 },
  { factionSlug: 'sinkiang', name: 'Hami & Deserto del Taklamakan', lon: 89.4, lat: 39.8, terrain: 'deserto', vp: 4 },
  // Tibet (Reggenza di Lhasa)
  { factionSlug: 'tibet', name: 'Lhasa & Valle dello Yarlung', lon: 91.2, lat: 29.8, terrain: 'montagna', vp: 7, isCapital: true },
  { factionSlug: 'tibet', name: 'Changtang & Altopiano Tibetano', lon: 84.2, lat: 32.6, terrain: 'montagna', vp: 4 },
  // Xibei San Ma (Confederazione dei Tre Ma)
  { factionSlug: 'xibei-san-ma', name: 'Xining & Altopiano del Qinghai', lon: 98.2, lat: 36.0, terrain: 'montagna', vp: 7, isCapital: true },
  { factionSlug: 'xibei-san-ma', name: 'Lanzhou & Corridoio del Gansu', lon: 101.8, lat: 38.8, terrain: 'deserto', vp: 6 },
  { factionSlug: 'xibei-san-ma', name: 'Ningxia & Ordos Occidentale', lon: 105.6, lat: 38.4, terrain: 'deserto', vp: 5 },
  // Cina Comunista (Basi di Yan'an — Mao Zedong)
  { factionSlug: 'cina-comunista', name: 'Yan’an & Shaanxi Nord', lon: 109.4, lat: 36.6, terrain: 'collina', vp: 9, isCapital: true },
  { factionSlug: 'cina-comunista', name: 'Altopiano del Loess (Shaan-Gan)', lon: 107.6, lat: 35.4, terrain: 'montagna', vp: 6 },
  // Cricca dello Shanxi (Yan Xishan)
  { factionSlug: 'shanxi', name: 'Taiyuan & Monti dello Shanxi', lon: 112.5, lat: 37.8, terrain: 'montagna', vp: 8, isCapital: true },
  { factionSlug: 'shanxi', name: 'Suiyuan & Mongolia Interna', lon: 111.5, lat: 41.2, terrain: 'deserto', vp: 6 },
  // Cricca dello Yunnan (Long Yun)
  { factionSlug: 'yunnan', name: 'Kunming & Altopiano dello Yunnan', lon: 102.2, lat: 24.8, terrain: 'montagna', vp: 8, isCapital: true },
  { factionSlug: 'yunnan', name: 'Dali & Gole del Mekong', lon: 99.4, lat: 26.2, terrain: 'montagna', vp: 5 },
  // Nuova Cricca del Guangxi (Li Zongren & Bai Chongxi)
  { factionSlug: 'guangxi', name: 'Nanning & Monti del Guangxi', lon: 108.6, lat: 23.4, terrain: 'giungla', vp: 9, isCapital: true },
  { factionSlug: 'guangxi', name: 'Canton & Delta delle Perle', lon: 113.5, lat: 23.4, terrain: 'urbano', vp: 9 },
  // Repubblica di Cina · Kuomintang (Chiang Kai-shek)
  { factionSlug: 'cina', name: 'Nanchino & Shanghai (Jiangsu)', lon: 119.8, lat: 31.4, terrain: 'urbano', vp: 14, isCapital: true },
  { factionSlug: 'cina', name: 'Pechino & Pianura dell’Hebei', lon: 116.8, lat: 39.6, terrain: 'urbano', vp: 11 },
  { factionSlug: 'cina', name: 'Jinan & Penisola dello Shandong', lon: 118.4, lat: 36.4, terrain: 'pianura', vp: 8 },
  { factionSlug: 'cina', name: 'Zhengzhou & Fiume Giallo (Henan)', lon: 113.8, lat: 34.4, terrain: 'pianura', vp: 7 },
  { factionSlug: 'cina', name: 'Wuhan & Medio Yangtze (Hubei)', lon: 113.6, lat: 30.6, terrain: 'collina', vp: 9 },
  { factionSlug: 'cina', name: 'Changsha & Fujian (Sud-Est)', lon: 116.2, lat: 26.8, terrain: 'collina', vp: 8 },
  { factionSlug: 'cina', name: 'Chongqing & Bacino del Sichuan', lon: 105.6, lat: 30.2, terrain: 'montagna', vp: 9 },
  { factionSlug: 'cina', name: 'Guiyang & Altopiano del Guizhou', lon: 107.4, lat: 27.2, terrain: 'montagna', vp: 6 },
];

/**
 * Sanitize a raw GeoJSON lon/lat ring and project to [x, y] on 1200 x 600
 * using the active Theater's enlarged geographic projection,
 * guarding against ±180° antimeridian wrap-around edges.
 */
function projectGeoRing(
  rawRing: number[][],
  theater: TheaterId = 'world',
  customBounds?: TheaterGeoBounds
): Ring2D {
  if (rawRing.length < 3) return [];
  let minLon = Infinity;
  let maxLon = -Infinity;
  let posCount = 0;
  let negCount = 0;
  for (const pt of rawRing) {
    const lon = pt[0];
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lon >= 0) posCount++;
    else negCount++;
  }
  const crossesDateline = maxLon - minLon > 210;
  const preferEast = posCount >= negCount;

  const out: Ring2D = [];
  for (const pt of rawRing) {
    let lon = pt[0];
    const lat = pt[1];
    if (crossesDateline) {
      if (preferEast && lon < -100) lon = 180;
      else if (!preferEast && lon > 100) lon = -180;
    }
    const projected = projectMapLonLat(lon, lat, theater, customBounds);
    const prev = out[out.length - 1];
    if (!prev || Math.abs(prev[0] - projected[0]) > 0.05 || Math.abs(prev[1] - projected[1]) > 0.05) {
      out.push(projected);
    }
  }
  if (out.length >= 2) {
    const first = out[0];
    const last = out[out.length - 1];
    if (Math.abs(first[0] - last[0]) < 0.05 && Math.abs(first[1] - last[1]) < 0.05) {
      out.pop();
    }
  }
  return out.length >= 3 ? out : [];
}

function extractOuterRingsFromGeometry(
  geom: GeoJSON.Geometry | null,
  theater: TheaterId = 'world',
  cullOffscreen = false,
  customBounds?: TheaterGeoBounds
): Ring2D[] {
  if (!geom) return [];
  const rings: Ring2D[] = [];
  const pushIfValid = (raw: number[][]) => {
    const outer = projectGeoRing(raw, theater, customBounds);
    if (outer.length < 3) return;
    if (cullOffscreen) {
      const m = computeRingMetrics(outer);
      if (m.maxX < -180 || m.minX > MAP_WIDTH + 180 || m.maxY < -140 || m.minY > MAP_HEIGHT + 140) {
        return;
      }
    }
    rings.push(outer);
  };
  if (geom.type === 'Polygon') {
    pushIfValid(geom.coordinates[0] ?? []);
  } else if (geom.type === 'MultiPolygon') {
    for (const poly of geom.coordinates) {
      pushIfValid(poly[0] ?? []);
    }
  }
  return rings;
}

function rawRingAvgLonLat(raw: number[][]): [number, number] {
  if (raw.length === 0) return [0, 0];
  let sumLon = 0;
  let sumLat = 0;
  for (const pt of raw) {
    sumLon += pt[0];
    sumLat += pt[1];
  }
  return [sumLon / raw.length, sumLat / raw.length];
}

function ringToPath(ring: Ring2D): string {
  if (ring.length < 3) return '';
  let d = `M${ring[0][0]},${ring[0][1]}`;
  for (let i = 1; i < ring.length; i++) {
    d += `L${ring[i][0]},${ring[i][1]}`;
  }
  return d + 'Z';
}

function ringsToPath(rings: Ring2D[]): string {
  return rings.map(ringToPath).filter(Boolean).join(' ');
}

function computeRingMetrics(ring: Ring2D): {
  area: number;
  cx: number;
  cy: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
} {
  let area2 = 0;
  let cx = 0;
  let cy = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let i = 0; i < ring.length; i++) {
    const [x0, y0] = ring[i];
    const [x1, y1] = ring[(i + 1) % ring.length];
    if (x0 < minX) minX = x0;
    if (x0 > maxX) maxX = x0;
    if (y0 < minY) minY = y0;
    if (y0 > maxY) maxY = y0;
    const cross = x0 * y1 - x1 * y0;
    area2 += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }

  const area = Math.abs(area2) / 2;
  if (area < 0.001) {
    return {
      area: 0,
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      minX,
      maxX,
      minY,
      maxY,
    };
  }
  return {
    area,
    cx: Number((cx / (3 * area2)).toFixed(2)),
    cy: Number((cy / (3 * area2)).toFixed(2)),
    minX,
    maxX,
    minY,
    maxY,
  };
}

function computeSignedArea2(ring: Ring2D): number {
  let area2 = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x0, y0] = ring[i];
    const [x1, y1] = ring[(i + 1) % ring.length];
    area2 += x0 * y1 - x1 * y0;
  }
  return area2;
}

/**
 * Sutherland-Hodgman fallback for degenerate/self-touching rings.
 */
function clipRingByBisector(ring: Ring2D, seedA: Point2D, seedB: Point2D, decimals = 2): Ring2D {
  if (ring.length < 3) return [];
  const nx = seedA[0] - seedB[0];
  const ny = seedA[1] - seedB[1];
  if (Math.abs(nx) < 1e-6 && Math.abs(ny) < 1e-6) return ring;

  const mx = (seedA[0] + seedB[0]) / 2;
  const my = (seedA[1] + seedB[1]) / 2;

  const evalDist = (p: Point2D) => (p[0] - mx) * nx + (p[1] - my) * ny;
  const round = (v: number) => Number(v.toFixed(decimals));

  const output: Ring2D = [];
  let prev = ring[ring.length - 1];
  let prevD = evalDist(prev);

  for (let i = 0; i < ring.length; i++) {
    const curr = ring[i];
    const currD = evalDist(curr);

    if (currD >= 0) {
      if (prevD < 0) {
        const t = prevD / (prevD - currD);
        output.push([
          round(prev[0] + t * (curr[0] - prev[0])),
          round(prev[1] + t * (curr[1] - prev[1])),
        ]);
      }
      output.push(curr);
    } else if (prevD >= 0) {
      const t = prevD / (prevD - currD);
      output.push([
        round(prev[0] + t * (curr[0] - prev[0])),
        round(prev[1] + t * (curr[1] - prev[1])),
      ]);
    }

    prev = curr;
    prevD = currD;
  }

  return output.length >= 3 ? output : [];
}

/**
 * Exact non-convex half-plane polygon clipper!
 * Splits a concave/U-shaped polygon cleanly against (P - M) · (seedA - seedB) >= 0
 * into 0, 1, or multiple strictly interior simple rings — NEVER drawing diagonal bridge
 * chords across foreign nations (e.g. Nigeria/Ghana inside French Africa) or across sea bays!
 */
function clipRingByHalfPlaneMulti(
  ring: Ring2D,
  seedA: Point2D,
  seedB: Point2D,
  decimals = 2
): Ring2D[] {
  if (ring.length < 3) return [];
  const nx = seedA[0] - seedB[0];
  const ny = seedA[1] - seedB[1];
  const nLen = Math.hypot(nx, ny);
  if (nLen < 1e-6) return [ring];

  const unx = nx / nLen;
  const uny = ny / nLen;
  // Tangent vector tVec so cross(tVec, uN) = +1 > 0 (kept half-plane lies strictly on LEFT of +tVec)
  const tx = uny;
  const ty = -unx;

  const mx = (seedA[0] + seedB[0]) / 2;
  const my = (seedA[1] + seedB[1]) / 2;

  // Normalize winding to signedArea2 > 0 so polygon interior lies on LEFT of directed edges
  const origArea2 = computeSignedArea2(ring);
  if (Math.abs(origArea2) < 1e-7) return [];
  const pts: Ring2D = origArea2 > 0 ? ring : [...ring].reverse();
  const n = pts.length;

  // Symbolic perturbation eliminates on-line degeneracies: every crossing is strictly <0 <-> >0
  const eps = decimals > 2 ? 1e-7 : 1e-5;
  const dists = new Array<number>(n);
  let insideCount = 0;
  let firstOutsideIdx = -1;
  for (let i = 0; i < n; i++) {
    const raw = (pts[i][0] - mx) * unx + (pts[i][1] - my) * uny;
    const d = Math.abs(raw) < eps ? eps : raw;
    dists[i] = d;
    if (d > 0) {
      insideCount++;
    } else if (firstOutsideIdx === -1) {
      firstOutsideIdx = i;
    }
  }

  if (insideCount === n) return [ring];
  if (insideCount === 0) return [];

  const round = (v: number) => Number(v.toFixed(decimals));
  const roundTol = decimals > 2 ? 1e-5 : 0.005;

  interface InsideChain {
    pts: Point2D[];
    enterS: number;
    exitS: number;
  }
  const chains: InsideChain[] = [];
  let activeChain: Point2D[] | null = null;
  let activeEnterS = 0;

  for (let step = 0; step < n; step++) {
    const i = (firstOutsideIdx + step) % n;
    const j = (i + 1) % n;
    const p0 = pts[i];
    const p1 = pts[j];
    const d0 = dists[i];
    const d1 = dists[j];

    if (d0 < 0 && d1 > 0) {
      // Entering kept half-plane
      const t = d0 / (d0 - d1);
      const ix = round(p0[0] + t * (p1[0] - p0[0]));
      const iy = round(p0[1] + t * (p1[1] - p0[1]));
      activeEnterS = ix * tx + iy * ty;
      activeChain = [[ix, iy], p1];
    } else if (d0 > 0 && d1 > 0) {
      if (activeChain) activeChain.push(p1);
    } else if (d0 > 0 && d1 < 0) {
      // Exiting kept half-plane
      const t = d0 / (d0 - d1);
      const ix = round(p0[0] + t * (p1[0] - p0[0]));
      const iy = round(p0[1] + t * (p1[1] - p0[1]));
      const exitS = ix * tx + iy * ty;
      if (activeChain) {
        activeChain.push([ix, iy]);
        chains.push({ pts: activeChain, enterS: activeEnterS, exitS });
        activeChain = null;
      }
    }
  }

  if (chains.length === 0) return [];

  if (chains.length === 1) {
    const single = cleanConsecutiveRingPts(chains[0].pts, roundTol);
    return single.length >= 3 ? [single] : [];
  }

  // Sort all crossing events along +tVec (kept half-plane on LEFT -> consecutive (exit, enter) pairs stitch interior chords)
  const events: { s: number; type: 'enter' | 'exit'; chainIdx: number }[] = [];
  for (let c = 0; c < chains.length; c++) {
    events.push({ s: chains[c].enterS, type: 'enter', chainIdx: c });
    events.push({ s: chains[c].exitS, type: 'exit', chainIdx: c });
  }
  events.sort((a, b) => a.s - b.s || (a.type === 'exit' ? -1 : 1));

  // Verify strict alternating (exit, enter) pairing along the clip line
  const nextChain = new Array<number>(chains.length).fill(-1);
  let validAlternation = events.length === chains.length * 2;
  if (validAlternation) {
    for (let k = 0; k < events.length; k += 2) {
      const evExit = events[k];
      const evEnter = events[k + 1];
      if (evExit.type !== 'exit' || evEnter.type !== 'enter') {
        validAlternation = false;
        break;
      }
      nextChain[evExit.chainIdx] = evEnter.chainIdx;
    }
  }

  if (!validAlternation) {
    const fallback = clipRingByBisector(ring, seedA, seedB, decimals);
    return fallback.length >= 3 ? [fallback] : [];
  }

  const visited = new Array<boolean>(chains.length).fill(false);
  const results: Ring2D[] = [];
  for (let start = 0; start < chains.length; start++) {
    if (visited[start]) continue;
    const out: Point2D[] = [];
    let cur = start;
    let guard = 0;
    while (!visited[cur] && guard <= chains.length) {
      visited[cur] = true;
      guard++;
      for (const pt of chains[cur].pts) {
        out.push(pt);
      }
      cur = nextChain[cur];
      if (cur < 0) break;
    }
    const cleaned = cleanConsecutiveRingPts(out, roundTol);
    if (cleaned.length >= 3 && Math.abs(computeSignedArea2(cleaned)) > 1e-5) {
      results.push(cleaned);
    }
  }

  return results;
}

function cleanConsecutiveRingPts(pts: Point2D[], tol: number): Ring2D {
  const out: Ring2D = [];
  for (const pt of pts) {
    const prev = out[out.length - 1];
    if (!prev || Math.abs(prev[0] - pt[0]) > tol || Math.abs(prev[1] - pt[1]) > tol) {
      out.push(pt);
    }
  }
  while (out.length >= 2) {
    const first = out[0];
    const last = out[out.length - 1];
    if (Math.abs(first[0] - last[0]) <= tol && Math.abs(first[1] - last[1]) <= tol) {
      out.pop();
    } else {
      break;
    }
  }
  return out;
}

function pointToSegmentDistSq(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-9) {
    return (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2;
  }
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq));
  const projX = a[0] + t * dx;
  const projY = a[1] + t * dy;
  return (p[0] - projX) ** 2 + (p[1] - projY) ** 2;
}

/**
 * Partitions rings assigned to a seed into strictly contiguous land clusters.
 * Two rings belong to the same cluster ONLY if they physically touch on land (within touchTol);
 * any landmass separated by water (islands, straits, bays) or by foreign territory becomes its
 * own separate cluster so NO single ProvinceTile ever contains two water-divided pieces!
 */
function clusterTouchingRings(rings: Ring2D[], touchTol: number): Ring2D[][] {
  if (rings.length <= 1) return rings.length === 1 ? [rings] : [];

  const boxes = rings.map((r) => computeRingMetrics(r));
  const tolSq = touchTol * touchTol;

  const ringsTouch = (i: number, j: number): boolean => {
    const bi = boxes[i];
    const bj = boxes[j];
    if (
      bi.maxX + touchTol < bj.minX ||
      bj.maxX + touchTol < bi.minX ||
      bi.maxY + touchTol < bj.minY ||
      bj.maxY + touchTol < bi.minY
    ) {
      return false;
    }
    const ri = rings[i];
    const rj = rings[j];
    // Vertex-to-segment check in both directions catches exact shared seams & T-junctions
    for (let a = 0; a < ri.length; a++) {
      const pa = ri[a];
      for (let b = 0; b < rj.length; b++) {
        const pb0 = rj[b];
        const pb1 = rj[(b + 1) % rj.length];
        if (pointToSegmentDistSq(pa, pb0, pb1) <= tolSq) return true;
      }
    }
    for (let b = 0; b < rj.length; b++) {
      const pb = rj[b];
      for (let a = 0; a < ri.length; a++) {
        const pa0 = ri[a];
        const pa1 = ri[(a + 1) % ri.length];
        if (pointToSegmentDistSq(pb, pa0, pa1) <= tolSq) return true;
      }
    }
    return false;
  };

  const visited = new Array<boolean>(rings.length).fill(false);
  const clusters: Ring2D[][] = [];
  for (let start = 0; start < rings.length; start++) {
    if (visited[start]) continue;
    const queue = [start];
    visited[start] = true;
    const group: Ring2D[] = [];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      group.push(rings[cur]);
      for (let nxt = 0; nxt < rings.length; nxt++) {
        if (!visited[nxt] && ringsTouch(cur, nxt)) {
          visited[nxt] = true;
          queue.push(nxt);
        }
      }
    }
    group.sort((a, b) => computeRingMetrics(b).area - computeRingMetrics(a).area);
    clusters.push(group);
  }

  // Sort clusters by total area descending so primary landmass is index 0
  clusters.sort((a, b) => {
    const areaA = a.reduce((s, r) => s + computeRingMetrics(r).area, 0);
    const areaB = b.reduce((s, r) => s + computeRingMetrics(r).area, 0);
    return areaB - areaA;
  });

  return clusters;
}

interface GeographicIslandRule {
  name: string;
  lon: number;
  lat: number;
  maxDistDeg: number;
  terrain?: TerrainType;
}

const KNOWN_ISLAND_AND_EXCLAVE_NAMES: GeographicIslandRule[] = [
  { name: 'Tasmania (Hobart)', lon: 146.6, lat: -42.1, maxDistDeg: 4.5, terrain: 'collina' },
  { name: 'Isola di Hainan', lon: 109.7, lat: 19.2, maxDistDeg: 3.5, terrain: 'giungla' },
  { name: 'Sicilia (Palermo)', lon: 14.1, lat: 37.6, maxDistDeg: 3.2, terrain: 'collina' },
  { name: 'Sardegna (Cagliari)', lon: 9.0, lat: 40.1, maxDistDeg: 3.0, terrain: 'montagna' },
  { name: 'Corsica (Ajaccio)', lon: 9.1, lat: 42.1, maxDistDeg: 2.2, terrain: 'montagna' },
  { name: 'Creta (Candia)', lon: 24.9, lat: 35.2, maxDistDeg: 3.2, terrain: 'montagna' },
  { name: 'Irlanda del Nord (Belfast)', lon: -6.7, lat: 54.6, maxDistDeg: 3.0, terrain: 'collina' },
  { name: 'Selandia (Copenaghen)', lon: 11.8, lat: 55.6, maxDistDeg: 2.2, terrain: 'urbano' },
  { name: 'Tracia Orientale (Istanbul)', lon: 27.6, lat: 41.3, maxDistDeg: 2.6, terrain: 'urbano' },
  { name: 'Sakhalin', lon: 142.8, lat: 50.6, maxDistDeg: 6.5, terrain: 'foresta' },
  { name: 'Kaliningrad (Prussia Or.)', lon: 21.0, lat: 54.7, maxDistDeg: 3.2, terrain: 'pianura' },
  { name: 'Novaja Zemlja', lon: 57.5, lat: 74.0, maxDistDeg: 9.0, terrain: 'montagna' },
  { name: 'Terra di Francesco Giuseppe', lon: 54.0, lat: 80.5, maxDistDeg: 8.5, terrain: 'montagna' },
  { name: 'Terra del Nord (Severnaja Zemlja)', lon: 99.0, lat: 79.2, maxDistDeg: 9.0, terrain: 'montagna' },
  { name: 'Isole della Nuova Siberia', lon: 142.0, lat: 75.2, maxDistDeg: 9.5, terrain: 'foresta' },
  { name: 'Isola di Wrangel', lon: -179.0, lat: 71.2, maxDistDeg: 7.0, terrain: 'montagna' },
  { name: 'Arcipelago delle Svalbard', lon: 18.0, lat: 78.2, maxDistDeg: 8.5, terrain: 'montagna' },
  { name: 'Terranova (St. John’s)', lon: -56.0, lat: 48.6, maxDistDeg: 4.5, terrain: 'foresta' },
  { name: 'Isola di Vancouver', lon: -125.6, lat: 49.6, maxDistDeg: 3.8, terrain: 'foresta' },
  { name: 'Isola di Baffin', lon: -74.0, lat: 68.5, maxDistDeg: 11.0, terrain: 'montagna' },
  { name: 'Isola di Ellesmere', lon: -80.0, lat: 79.5, maxDistDeg: 10.0, terrain: 'montagna' },
  { name: 'Isola Victoria', lon: -110.5, lat: 71.0, maxDistDeg: 9.0, terrain: 'montagna' },
  { name: 'Isola di Banks', lon: -121.5, lat: 73.0, maxDistDeg: 6.5, terrain: 'montagna' },
  { name: 'Isola di Devon', lon: -87.0, lat: 75.2, maxDistDeg: 6.5, terrain: 'montagna' },
  { name: 'Isola di Southampton', lon: -84.0, lat: 64.5, maxDistDeg: 5.5, terrain: 'montagna' },
  { name: 'Isole Regina Elisabetta', lon: -102.0, lat: 76.8, maxDistDeg: 11.0, terrain: 'montagna' },
  { name: 'Terra del Fuoco (Ushuaia)', lon: -68.2, lat: -54.2, maxDistDeg: 4.5, terrain: 'montagna' },
  { name: 'Isola di Chiloé & Arcipelago', lon: -73.8, lat: -42.7, maxDistDeg: 3.5, terrain: 'foresta' },
  { name: 'Cabinda', lon: 12.2, lat: -5.1, maxDistDeg: 2.5, terrain: 'giungla' },
  { name: 'Nakhchivan', lon: 45.5, lat: 39.3, maxDistDeg: 2.5, terrain: 'montagna' },
  { name: 'Penisola di Musandam', lon: 56.3, lat: 26.0, maxDistDeg: 2.2, terrain: 'montagna' },
  { name: 'Guinea Spagnola (Río Muni)', lon: 10.3, lat: 1.7, maxDistDeg: 3.5, terrain: 'giungla' },
  { name: 'Gambia (Bathurst)', lon: -15.4, lat: 13.4, maxDistDeg: 2.8, terrain: 'pianura' },
  { name: 'Sierra Leone (Freetown)', lon: -11.8, lat: 8.5, maxDistDeg: 3.0, terrain: 'giungla' },
  { name: 'Madagascar', lon: 46.8, lat: -19.0, maxDistDeg: 7.5, terrain: 'giungla' },
  { name: 'Isola del Nord (NZ)', lon: 175.6, lat: -38.8, maxDistDeg: 5.5, terrain: 'collina' },
  { name: 'Isola del Sud (NZ)', lon: 170.5, lat: -43.8, maxDistDeg: 5.5, terrain: 'montagna' },
  { name: 'Borneo Settentrionale (Sabah/Sarawak)', lon: 115.0, lat: 3.5, maxDistDeg: 5.5, terrain: 'giungla' },
  { name: 'Penisola Malese', lon: 102.0, lat: 4.2, maxDistDeg: 5.0, terrain: 'giungla' },
  { name: 'Hokkaido', lon: 142.8, lat: 43.2, maxDistDeg: 4.0, terrain: 'montagna' },
  { name: 'Kyushu', lon: 130.8, lat: 32.6, maxDistDeg: 3.2, terrain: 'collina' },
  { name: 'Shikoku', lon: 133.5, lat: 33.7, maxDistDeg: 2.5, terrain: 'montagna' },
  { name: 'Luzon', lon: 121.0, lat: 15.8, maxDistDeg: 4.5, terrain: 'urbano' },
  { name: 'Mindanao', lon: 125.0, lat: 7.6, maxDistDeg: 4.5, terrain: 'giungla' },
  { name: 'Palawan', lon: 118.6, lat: 9.8, maxDistDeg: 3.5, terrain: 'giungla' },
  { name: 'Visayas', lon: 123.5, lat: 10.8, maxDistDeg: 3.8, terrain: 'giungla' },
  { name: 'Sumatra', lon: 101.4, lat: -0.5, maxDistDeg: 7.0, terrain: 'giungla' },
  { name: 'Giava', lon: 109.8, lat: -7.2, maxDistDeg: 5.5, terrain: 'urbano' },
  { name: 'Sulawesi', lon: 120.5, lat: -1.8, maxDistDeg: 4.8, terrain: 'giungla' },
  { name: 'Molucche (Halmahera/Seram)', lon: 128.5, lat: -1.2, maxDistDeg: 5.0, terrain: 'giungla' },
  { name: 'Piccole Isole della Sonda (Bali/Flores)', lon: 119.5, lat: -8.6, maxDistDeg: 5.0, terrain: 'giungla' },
  { name: 'Timor Occidentale', lon: 124.2, lat: -9.5, maxDistDeg: 3.2, terrain: 'collina' },
  { name: 'Nuova Guinea', lon: 138.0, lat: -4.2, maxDistDeg: 7.0, terrain: 'giungla' },
  { name: 'Nuova Britannia', lon: 150.5, lat: -5.5, maxDistDeg: 3.5, terrain: 'giungla' },
  { name: 'Nuova Irlanda & Bougainville', lon: 154.0, lat: -5.2, maxDistDeg: 4.0, terrain: 'giungla' },
  { name: 'Arcipelago delle Hawaii', lon: -156.5, lat: 20.5, maxDistDeg: 5.5, terrain: 'collina' },
  { name: 'Isola di Kodiak & Aleutine', lon: -153.5, lat: 57.5, maxDistDeg: 5.5, terrain: 'montagna' },
  { name: 'Puerto Rico', lon: -66.5, lat: 18.2, maxDistDeg: 2.5, terrain: 'giungla' },
];

function resolveSeparatedLandmassName(
  baseSeedName: string,
  lon: number,
  lat: number,
  usedNames: Set<string>,
  clusterIdx: number
): { name: string; terrain?: TerrainType } {
  let bestRule: GeographicIslandRule | null = null;
  let bestDist = Infinity;
  for (const rule of KNOWN_ISLAND_AND_EXCLAVE_NAMES) {
    const d = Math.hypot(lon - rule.lon, lat - rule.lat);
    if (d <= rule.maxDistDeg && d < bestDist) {
      bestDist = d;
      bestRule = rule;
    }
  }

  let candidate = bestRule ? bestRule.name : `${baseSeedName} (Isola ${clusterIdx})`;
  if (usedNames.has(candidate)) {
    const dir = lat >= 0 ? (lon >= 0 ? 'Nord-Est' : 'Nord-Ovest') : lon >= 0 ? 'Sud-Est' : 'Sud-Ovest';
    const alt = `${candidate} · ${dir}`;
    candidate = usedNames.has(alt) ? `${candidate} #${clusterIdx + 1}` : alt;
  }
  usedNames.add(candidate);
  return { name: candidate, terrain: bestRule?.terrain };
}

function hashStringDeterministic(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function ptKey(p: Point2D): string {
  return `${Math.round(p[0] * 20)},${Math.round(p[1] * 20)}`;
}

function directedEdgeKey(a: Point2D, b: Point2D): string {
  return `${ptKey(a)}->${ptKey(b)}`;
}

/**
 * Applies subtle, deterministic winding curves ONLY to shared interior Voronoi edges
 * (where both A->B and B->A exist across sibling cells), leaving all exterior coastlines
 * and national boundaries 100% untouched. Because both adjacent tiles hash the exact same
 * canonical unordered endpoints (minPt, maxPt), the displaced polylines fit together with
 * 0.00px gap and zero straight grid lines!
 */
function organicizeSharedInteriorEdges(
  cells: Ring2D[][],
  linearScale: number
): Ring2D[][] {
  const directedPresence = new Set<string>();
  for (const rings of cells) {
    for (const ring of rings) {
      const n = ring.length;
      if (n < 3) continue;
      for (let i = 0; i < n; i++) {
        const a = ring[i];
        const b = ring[(i + 1) % n];
        directedPresence.add(directedEdgeKey(a, b));
      }
    }
  }

  const minLen = 4.2 * Math.max(1, linearScale * 0.75);
  const maxAmpCap = 4.2 * Math.max(1, linearScale * 0.85);
  const cache = new Map<string, Point2D[]>();

  const getInteriorMidpoints = (a: Point2D, b: Point2D): Point2D[] => {
    const ka = ptKey(a);
    const kb = ptKey(b);
    const reversed = ka > kb;
    const p0 = reversed ? b : a;
    const p1 = reversed ? a : b;
    const canonKey = reversed ? `${kb}|${ka}` : `${ka}|${kb}`;

    let forwardPts = cache.get(canonKey);
    if (!forwardPts) {
      const dx = p1[0] - p0[0];
      const dy = p1[1] - p0[1];
      const len = Math.hypot(dx, dy);
      if (len < minLen) {
        forwardPts = [];
      } else {
        const nx = -dy / len;
        const ny = dx / len;
        const h = hashStringDeterministic(canonKey);
        const phase1 = ((h & 0xffff) / 0xffff) * Math.PI * 2;
        const phase2 = (((h >>> 16) & 0xffff) / 0xffff) * Math.PI * 2;
        const sign = (h & 1) === 0 ? 1 : -1;
        const amp = Math.min(len * 0.095, maxAmpCap);
        const steps = len > 28 * linearScale ? 5 : len > 14 * linearScale ? 4 : 3;
        forwardPts = [];
        for (let s = 1; s < steps; s++) {
          const t = s / steps;
          const env = Math.sin(Math.PI * t);
          const wave =
            0.68 * Math.sin(Math.PI * 2 * t + phase1) * sign +
            0.32 * Math.sin(Math.PI * 3.5 * t + phase2);
          const offset = env * wave * amp;
          forwardPts.push([
            Number((p0[0] + dx * t + nx * offset).toFixed(2)),
            Number((p0[1] + dy * t + ny * offset).toFixed(2)),
          ]);
        }
      }
      cache.set(canonKey, forwardPts);
    }

    if (forwardPts.length === 0) return [];
    return reversed ? [...forwardPts].reverse() : forwardPts;
  };

  return cells.map((rings) =>
    rings.map((ring) => {
      const n = ring.length;
      if (n < 3) return ring;
      const out: Ring2D = [];
      for (let i = 0; i < n; i++) {
        const a = ring[i];
        const b = ring[(i + 1) % n];
        out.push(a);
        if (directedPresence.has(directedEdgeKey(b, a))) {
          const mids = getInteriorMidpoints(a, b);
          for (const m of mids) out.push(m);
        }
      }
      return out;
    })
  );
}

/**
 * Extracts ONLY the outer boundary stroke path of a group of adjacent sibling rings
 * (cancelling internal shared directed edges A->B / B->A so thick national borders appear
 * cleanly between distinct countries/factions without cutting through internal provinces).
 */
function extractUnionOutlinePath(rings: Ring2D[]): string {
  const edgeMap = new Map<string, { a: Point2D; b: Point2D; count: number }>();
  for (const rawRing of rings) {
    const n = rawRing.length;
    if (n < 3) continue;
    // Normalize every ring to positive signed area so adjacent rings ALWAYS traverse shared edges in opposite directions
    const ring = computeSignedArea2(rawRing) >= 0 ? rawRing : [...rawRing].reverse();
    for (let i = 0; i < n; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % n];
      const k = directedEdgeKey(a, b);
      const rev = directedEdgeKey(b, a);
      const revEntry = edgeMap.get(rev);
      if (revEntry && revEntry.count > 0) {
        revEntry.count--;
        if (revEntry.count === 0) edgeMap.delete(rev);
      } else {
        const existing = edgeMap.get(k);
        if (existing) existing.count++;
        else edgeMap.set(k, { a, b, count: 1 });
      }
    }
  }

  // Chain boundary segments into continuous polylines for clean crisp SVG rendering
  const byStart = new Map<string, { a: Point2D; b: Point2D }[]>();
  for (const entry of edgeMap.values()) {
    const sk = ptKey(entry.a);
    const list = byStart.get(sk) ?? [];
    list.push({ a: entry.a, b: entry.b });
    byStart.set(sk, list);
  }

  const paths: string[] = [];
  for (const [startKey, list] of byStart.entries()) {
    while (list.length > 0) {
      const first = list.pop()!;
      let d = `M${first.a[0]},${first.a[1]}L${first.b[0]},${first.b[1]}`;
      let currKey = ptKey(first.b);
      let guard = 0;
      while (currKey !== startKey && guard < 4000) {
        guard++;
        const nextList = byStart.get(currKey);
        if (!nextList || nextList.length === 0) break;
        const seg = nextList.pop()!;
        d += `L${seg.b[0]},${seg.b[1]}`;
        currKey = ptKey(seg.b);
      }
      if (currKey === startKey) d += 'Z';
      paths.push(d);
    }
  }
  return paths.join(' ');
}

/**
 * Generates organic, non-grid geographical interior seeds for any nation without
 * curated regional names, using golden-angle phyllotaxis with deterministic slug rotation
 * and radial jitter so NO country ever displays artificial rectangular grids.
 */
function generateOrganicInteriorSeeds(
  slug: string,
  state: StateRecord,
  mainMetric: {
    cx: number;
    cy: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  },
  count: number,
  baseTerrain: TerrainType
): {
  name: string;
  pt: Point2D;
  terrain: TerrainType;
  vp: number;
  isCapital: boolean;
}[] {
  const w = Math.max(2, mainMetric.maxX - mainMetric.minX);
  const h = Math.max(2, mainMetric.maxY - mainMetric.minY);
  const hSeed = hashStringDeterministic(slug);
  const baseAngle = ((hSeed & 0xffff) / 0xffff) * Math.PI * 2;
  const goldenAngle = 2.399963229728653;

  const regionDescriptors = [
    `${state.capital || state.name} (Regione Capitale)`,
    `Altipiani di ${state.name}`,
    `Pianure di ${state.name}`,
    `Bacino Interno (${state.name})`,
    `Marca Costiera (${state.name})`,
    `Frontiera di ${state.name}`,
    `Valli di ${state.name}`,
    `Terre Alte (${state.name})`,
    `Distretto di ${state.name}`,
  ];

  const seeds: {
    name: string;
    pt: Point2D;
    terrain: TerrainType;
    vp: number;
    isCapital: boolean;
  }[] = [];

  for (let i = 0; i < count; i++) {
    const isCap = i === 0;
    const itemHash = hashStringDeterministic(`${slug}:${i}`);
    const jitterA = ((((itemHash & 0xff) / 255) - 0.5) * 0.42);
    const jitterR = 0.84 + (((itemHash >>> 8) & 0xff) / 255) * 0.30;

    let px: number;
    let py: number;
    if (count === 2) {
      // Slightly tilted natural diagonal split instead of rigid vertical/horizontal line
      const dir = i === 0 ? -1 : 1;
      const tilt = (((hSeed & 0xff) / 255) - 0.5) * 0.45;
      const angle = (w >= h ? 0 : Math.PI / 2) + tilt;
      px = mainMetric.cx + Math.cos(angle) * dir * w * 0.23;
      py = mainMetric.cy + Math.sin(angle) * dir * h * 0.23;
    } else if (isCap) {
      const offX = ((((itemHash & 0xff) / 255) - 0.5) * 0.14) * w;
      const offY = (((((itemHash >>> 8) & 0xff) / 255) - 0.5) * 0.14) * h;
      px = mainMetric.cx + offX;
      py = mainMetric.cy + offY;
    } else {
      const t = i / Math.max(1, count - 1);
      const rNorm = Math.min(0.41, (0.20 + 0.21 * Math.sqrt(t)) * jitterR);
      const ang = baseAngle + i * goldenAngle + jitterA;
      px = mainMetric.cx + Math.cos(ang) * w * rNorm;
      py = mainMetric.cy + Math.sin(ang) * h * rNorm;
    }

    // Clamp cleanly inside bounding box margin
    px = Math.max(mainMetric.minX + w * 0.1, Math.min(mainMetric.maxX - w * 0.1, px));
    py = Math.max(mainMetric.minY + h * 0.1, Math.min(mainMetric.maxY - h * 0.1, py));

    seeds.push({
      name: regionDescriptors[i % regionDescriptors.length],
      pt: [Number(px.toFixed(2)), Number(py.toFixed(2))],
      terrain: isCap ? 'urbano' : baseTerrain,
      vp: isCap ? 9 : 5,
      isCapital: isCap,
    });
  }
  return seeds;
}

function defaultTerrainForCoords(lon: number, lat: number): TerrainType {
  const absLat = Math.abs(lat);
  if (absLat < 12 && (lon > -80 && lon < -45 || lon > 8 && lon < 32 || lon > 95 && lon < 150)) {
    return 'giungla';
  }
  if (lat > 14 && lat < 33 && lon > -17 && lon < 62) return 'deserto';
  if (lat < -18 && lat > -32 && lon > 114 && lon < 142) return 'deserto';
  if (absLat > 56) return 'foresta';
  if ((lon > 68 && lon < 102 && lat > 26 && lat < 42) || (lon > -78 && lon < -65 && lat < 8)) {
    return 'montagna';
  }
  return 'pianura';
}

function makeHexRing(cx: number, cy: number, r: number): Ring2D {
  const pts: Ring2D = [];
  for (let i = 0; i < 6; i++) {
    const ang = (Math.PI / 3) * i;
    pts.push([
      Number((cx + Math.cos(ang) * r).toFixed(2)),
      Number((cy + Math.sin(ang) * r).toFixed(2)),
    ]);
  }
  return pts;
}

/**
 * Stage-2 HOI4 Sub-Tiling: organically partitions a single contiguous Real Region cluster
 * into `subCount` (2 or 3) playable internal sub-tiles along its natural principal geographic axis.
 * - Uses exact non-convex half-plane clipping + organic interior edge winding (0.00px gap, ZERO grids!).
 * - Re-clusters via `clusterTouchingRings` so NO sub-tile ever combines water-separated landmasses.
 */
function subdivideRegionClusterIntoSubTiles(
  clusterRings: Ring2D[],
  subCount: number,
  seedKey: string,
  linearScale: number,
  areaScale: number,
  touchTol: number
): Ring2D[][] {
  if (subCount <= 1 || clusterRings.length === 0) return [clusterRings];

  // Compute area-weighted centroid and vertex covariance to find true principal axis
  let sumArea = 0;
  let wCx = 0;
  let wCy = 0;
  for (const r of clusterRings) {
    const m = computeRingMetrics(r);
    sumArea += m.area;
    wCx += m.cx * m.area;
    wCy += m.cy * m.area;
  }
  if (sumArea < 0.8 * areaScale) return [clusterRings];
  const cx = wCx / sumArea;
  const cy = wCy / sumArea;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  let ptCount = 0;
  for (const r of clusterRings) {
    for (const [x, y] of r) {
      const dx = x - cx;
      const dy = y - cy;
      sxx += dx * dx;
      sxy += dx * dy;
      syy += dy * dy;
      ptCount++;
    }
  }
  if (ptCount < 3) return [clusterRings];

  const principalAngle = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  const h = hashStringDeterministic(seedKey);
  const organicTilt = (((h & 0xff) / 255) - 0.5) * 0.34; // ±10° natural organic tilt (never grid-aligned)
  const theta = principalAngle + organicTilt;
  const ux = Math.cos(theta);
  const uy = Math.sin(theta);
  const vx = -uy;
  const vy = ux;

  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;
  for (const r of clusterRings) {
    for (const [x, y] of r) {
      const dx = x - cx;
      const dy = y - cy;
      const pu = dx * ux + dy * uy;
      const pv = dx * vx + dy * vy;
      if (pu < minU) minU = pu;
      if (pu > maxU) maxU = pu;
      if (pv < minV) minV = pv;
      if (pv > maxV) maxV = pv;
    }
  }

  const spanU = Math.max(0.5, maxU - minU);
  const spanV = Math.max(0.5, maxV - minV);
  const subSeeds: Point2D[] = [];

  if (subCount === 2) {
    const offU = spanU * 0.24;
    const offV = (((h >>> 8) & 0xff) / 255 - 0.5) * spanV * 0.14;
    subSeeds.push(
      [cx - ux * offU + vx * offV, cy - uy * offU + vy * offV],
      [cx + ux * offU - vx * offV, cy + uy * offU - vy * offV]
    );
  } else if (subCount === 3) {
    const aspect = spanU / Math.max(0.1, spanV);
    if (aspect >= 1.55) {
      // Elongated region: 3 staggered interlocking sub-tiles along its real geographic spine
      const shifts: [number, number][] = [
        [-0.29 * spanU, 0.08 * spanV],
        [0.0, -0.10 * spanV],
        [0.29 * spanU, 0.08 * spanV],
      ];
      for (const [du, dv] of shifts) {
        subSeeds.push([cx + ux * du + vx * dv, cy + uy * du + vy * dv]);
      }
    } else {
      // Broad region: deterministically rotated natural 3-way Voronoi triangle
      const baseAng = (((h >>> 8) & 0xff) / 255) * Math.PI * 2;
      const rU = spanU * 0.23;
      const rV = spanV * 0.23;
      for (let k = 0; k < 3; k++) {
        const a = baseAng + (k * Math.PI * 2) / 3;
        const du = Math.cos(a) * rU;
        const dv = Math.sin(a) * rV;
        subSeeds.push([cx + ux * du + vx * dv, cy + uy * du + vy * dv]);
      }
    }
  } else if (subCount === 4) {
    const aspect = spanU / Math.max(0.1, spanV);
    if (aspect >= 1.6) {
      // Elongated region: 4 organically staggered interlocking spine tiles (never a straight grid!)
      const shifts: [number, number][] = [
        [-0.35 * spanU, 0.10 * spanV],
        [-0.12 * spanU, -0.12 * spanV],
        [0.12 * spanU, 0.11 * spanV],
        [0.35 * spanU, -0.09 * spanV],
      ];
      for (const [du, dv] of shifts) {
        subSeeds.push([cx + ux * du + vx * dv, cy + uy * du + vy * dv]);
      }
    } else {
      // Broad region: central district + 3 rotated surrounding organic Voronoi sectors
      const baseAng = (((h >>> 8) & 0xff) / 255) * Math.PI * 2;
      const cOffU = (((h >>> 16) & 0xff) / 255 - 0.5) * spanU * 0.08;
      const cOffV = (((h >>> 24) & 0xff) / 255 - 0.5) * spanV * 0.08;
      subSeeds.push([cx + ux * cOffU + vx * cOffV, cy + uy * cOffU + vy * cOffV]);
      const rU = spanU * 0.29;
      const rV = spanV * 0.29;
      for (let k = 0; k < 3; k++) {
        const a = baseAng + (k * Math.PI * 2) / 3;
        subSeeds.push([
          cx + ux * (Math.cos(a) * rU) + vx * (Math.sin(a) * rV),
          cy + uy * (Math.cos(a) * rU) + vy * (Math.sin(a) * rV),
        ]);
      }
    }
  } else {
    // 5+ sub-tiles: organic core + rotated 4-node irregular ring (never a grid!)
    const outerCount = Math.max(4, Math.min(5, subCount - 1));
    const baseAng = (((h >>> 8) & 0xff) / 255) * Math.PI * 2;
    subSeeds.push([cx + ux * spanU * 0.03, cy + uy * spanU * 0.03]);
    for (let k = 0; k < outerCount; k++) {
      const jitter = ((((h >>> (k * 4)) & 0xf) / 15) - 0.5) * 0.32;
      const a = baseAng + (k * Math.PI * 2) / outerCount + jitter;
      const radFactor = 0.28 + ((((h >>> (k * 3 + 1)) & 0x7) / 7) - 0.5) * 0.08;
      const du = Math.cos(a) * spanU * radFactor;
      const dv = Math.sin(a) * spanV * radFactor;
      subSeeds.push([cx + ux * du + vx * dv, cy + uy * du + vy * dv]);
    }
  }

  const rawCells: Ring2D[][] = subSeeds.map(() => []);
  const minPolyArea = 0.14 * areaScale;

  for (const ring of clusterRings) {
    for (let i = 0; i < subSeeds.length; i++) {
      let polys: Ring2D[] = [ring];
      for (let j = 0; j < subSeeds.length; j++) {
        if (i === j || polys.length === 0) continue;
        const nextPolys: Ring2D[] = [];
        for (const poly of polys) {
          const clipped = clipRingByHalfPlaneMulti(poly, subSeeds[i], subSeeds[j]);
          for (const c of clipped) {
            if (c.length >= 3) nextPolys.push(c);
          }
        }
        polys = nextPolys;
      }
      for (const poly of polys) {
        if (computeRingMetrics(poly).area > minPolyArea) {
          rawCells[i].push(poly);
        }
      }
    }
  }

  const nonEmptyCells = rawCells.filter((c) => c.length > 0);
  if (nonEmptyCells.length < 2) return [clusterRings];

  // Apply subtle organic winding strictly on the newly created interior shared sub-tile borders
  const organicCells = organicizeSharedInteriorEdges(nonEmptyCells, linearScale);

  // Enforce strict contiguity: never allow a concave cut to merge two water-separated pieces in 1 sub-tile
  const finalSubTiles: Ring2D[][] = [];
  for (const cell of organicCells) {
    const subClusters = clusterTouchingRings(cell, touchTol);
    for (const sc of subClusters) {
      const scArea = sc.reduce((acc, r) => acc + computeRingMetrics(r).area, 0);
      if (scArea > minPolyArea) {
        finalSubTiles.push(sc);
      }
    }
  }

  return finalSubTiles.length >= 2 ? finalSubTiles : [clusterRings];
}

/**
 * Adaptive recursive Stage-2 HOI4 Sub-Tiling:
 * Ensures large countries (Russia, Canada, USA, China, Brazil, Australia, Greenland,
 * Sahara/French Africa, Kazakhstan, Argentina, India, etc.) never retain huge slab tiles.
 * - First applies the baseline organic split (`desiredSubTiles`).
 * - Then recursively subdivides any sub-tile whose normalized visual area still exceeds
 *   an adaptive latitude-aware ceiling (~56 sq-px in temperate/equatorial latitudes, gently
 *   relaxed above 56° latitude to avoid wasting hundreds of tiles on empty Arctic ice).
 * - Because `organicizeSharedInteriorEdges` only bends newly created internal edges, every
 *   recursive split preserves 0.00px seams against all outer sibling tiles and coastlines!
 */
function subdivideRegionClusterAdaptive(
  clusterRings: Ring2D[],
  initialSubCount: number,
  seedKey: string,
  linearScale: number,
  areaScale: number,
  touchTol: number,
  theater: TheaterId,
  customBounds?: TheaterGeoBounds
): Ring2D[][] {
  const safeAreaScale = Math.max(0.5, areaScale);
  const BASE_MAX_TILE_NORM_AREA = 56;
  const MAX_RECURSION_DEPTH = 5;

  const computeClusterMetrics = (rings: Ring2D[]): { normArea: number; absLat: number } => {
    let totalArea = 0;
    let wCx = 0;
    let wCy = 0;
    for (const r of rings) {
      const m = computeRingMetrics(r);
      totalArea += m.area;
      wCx += m.cx * m.area;
      wCy += m.cy * m.area;
    }
    if (totalArea <= 0) return { normArea: 0, absLat: 0 };
    const cx = wCx / totalArea;
    const cy = wCy / totalArea;
    const [, lat] = unprojectMapXYToLonLat(cx, cy, theater, customBounds);
    return { normArea: totalArea / safeAreaScale, absLat: Math.abs(lat) };
  };

  const maxAreaForLat = (absLat: number): number => {
    if (absLat <= 56) return BASE_MAX_TILE_NORM_AREA;
    const relief = 1 + Math.min(1.65, ((absLat - 56) / 14) * 0.95);
    return BASE_MAX_TILE_NORM_AREA * relief;
  };

  const rootMetrics = computeClusterMetrics(clusterRings);
  const rootLimit = maxAreaForLat(rootMetrics.absLat);
  const effectiveInitial =
    initialSubCount > 1
      ? initialSubCount
      : rootMetrics.normArea > rootLimit
        ? rootMetrics.normArea > rootLimit * 3.4
          ? 4
          : rootMetrics.normArea > rootLimit * 1.9
            ? 3
            : 2
        : 1;

  if (effectiveInitial <= 1) return [clusterRings];

  const firstPass = subdivideRegionClusterIntoSubTiles(
    clusterRings,
    effectiveInitial,
    seedKey,
    linearScale,
    areaScale,
    touchTol
  );

  const output: Ring2D[][] = [];
  const stack: { rings: Ring2D[]; depth: number; key: string }[] = firstPass.map((rings, idx) => ({
    rings,
    depth: 1,
    key: `${seedKey}:r${idx}`,
  }));

  while (stack.length > 0) {
    const item = stack.shift()!;
    const { normArea, absLat } = computeClusterMetrics(item.rings);
    const localLimit = maxAreaForLat(absLat);

    if (item.depth >= MAX_RECURSION_DEPTH || normArea <= localLimit) {
      output.push(item.rings);
      continue;
    }

    const ratio = normArea / localLimit;
    const nextSplitCount = ratio >= 4.2 ? 4 : ratio >= 2.2 ? 3 : 2;
    const children = subdivideRegionClusterIntoSubTiles(
      item.rings,
      nextSplitCount,
      `${item.key}:d${item.depth}`,
      linearScale,
      areaScale,
      touchTol
    );

    if (children.length < 2) {
      output.push(item.rings);
      continue;
    }

    for (let c = 0; c < children.length; c++) {
      stack.push({
        rings: children[c],
        depth: item.depth + 1,
        key: `${item.key}_${c}`,
      });
    }
  }

  return output.length > 0 ? output : [clusterRings];
}

export interface EraWorldMapData {
  provinces: Record<string, ProvinceTile>;
  nationOutlinePaths: Record<string, string>; // era sovereign slug -> merged crisp exterior SVG path
  regionOutlinePaths: Record<string, string>; // real regionId -> merged crisp exterior SVG path around all its sub-tiles
  nationCenters: Record<string, [number, number]>;
  backgroundLandPath: string; // non-theater landmass silhouettes for regional theater modes
}

const ERA_MAP_CACHE: Record<string, EraWorldMapData> = {};

function mapCacheKey(era: EraId, theater: TheaterId, cacheKeySuffix?: string): string {
  return cacheKeySuffix ? `${era}::${theater}::${cacheKeySuffix}` : `${era}::${theater}`;
}

export function getCachedEraOutlinePaths(
  era: EraId,
  theater: TheaterId = 'world',
  cacheKeySuffix?: string
): Record<string, string> | null {
  return ERA_MAP_CACHE[mapCacheKey(era, theater, cacheKeySuffix)]?.nationOutlinePaths ?? null;
}

export function getCachedEraRegionOutlinePaths(
  era: EraId,
  theater: TheaterId = 'world',
  cacheKeySuffix?: string
): Record<string, string> | null {
  return ERA_MAP_CACHE[mapCacheKey(era, theater, cacheKeySuffix)]?.regionOutlinePaths ?? null;
}

export function getCachedTheaterBackgroundPath(
  era: EraId,
  theater: TheaterId = 'world',
  cacheKeySuffix?: string
): string {
  return ERA_MAP_CACHE[mapCacheKey(era, theater, cacheKeySuffix)]?.backgroundLandPath ?? '';
}

/**
 * Strategic sea straits & amphibious crossings between key coordinates [lon, lat] pairs.
 */
const NAVAL_CROSSING_ANCHORS: [[number, number], [number, number]][] = [
  // Europe / Mediterranean
  [[-0.3, 51.2], [2.0, 50.5]], // Dover - Calais
  [[-5.5, 54.5], [-6.5, 53.5]], // Britain - Ireland
  [[-2.5, 57.5], [5.5, 60.5]], // Scotland - Norway
  [[15.2, 38.2], [15.8, 38.6]], // Sicilia - Calabria
  [[14.0, 37.5], [10.0, 36.5]], // Sicilia - Tunisia
  [[14.0, 37.5], [13.5, 32.5]], // Sicilia - Libia
  [[9.2, 41.2], [9.2, 41.6]], // Sardegna - Corsica
  [[9.2, 42.3], [6.0, 43.3]], // Corsica - Provenza
  [[9.4, 42.3], [11.2, 43.0]], // Corsica - Toscana
  [[17.5, 40.6], [19.5, 40.5]], // Puglia - Albania
  [[17.0, 41.2], [17.0, 43.3]], // Italia - Dalmazia/Jugoslavia
  [[19.8, 40.0], [21.0, 39.0]], // Albania - Grecia
  [[23.8, 37.9], [24.8, 35.3]], // Atene - Creta
  [[25.0, 38.5], [27.2, 38.5]], // Grecia - Turchia
  [[-5.5, 36.0], [-5.5, 35.5]], // Gibilterra: Spagna - Marocco
  [[10.5, 55.8], [13.0, 55.8]], // Danimarca - Svezia
  [[20.0, 60.0], [23.0, 60.5]], // Svezia - Finlandia
  // Red Sea & Africa
  [[43.0, 12.8], [44.0, 13.0]], // Gibuti/Eritrea - Yemen
  [[41.0, -16.0], [45.0, -18.0]], // Mozambico - Madagascar
  [[5.0, 43.3], [3.1, 36.8]], // Marsiglia - Algeri
  [[-8.5, 37.0], [-14.5, 15.0]], // Atlantico - Dakar
  // Asia & Pacific
  [[130.5, 34.0], [128.5, 35.5]], // Giappone - Corea
  [[121.0, 24.5], [118.5, 25.0]], // Taiwan - Cina
  [[121.0, 22.5], [121.0, 17.5]], // Taiwan - Filippine
  [[103.8, 1.3], [104.5, -1.5]], // Malesia - Indonesia
  [[125.0, -8.5], [130.5, -13.0]], // Indonesia - Australia
  [[150.5, -34.0], [173.0, -37.0]], // Australia - Nuova Zelanda
  // Atlantic & Pacific Transoceanic
  [[-71.0, 42.0], [-5.0, 50.5]], // USA - Regno Unito
  [[-80.0, 25.0], [-79.0, 22.0]], // USA - Cuba
  [[-122.0, 37.5], [140.0, 36.0]], // USA - Giappone
  [[-35.0, -8.0], [-16.0, 14.5]], // Brasile - Senegal
];

/**
 * Recomputes proportional `territoryValuePct` for every nation's owned provinces
 * so that each nation's territories always sum to exactly 100%, with balanced weights
 * that prevent small nations from capitulating after losing a single tile.
 */
export function rebalanceNationProvinceValues(
  provinces: Record<string, ProvinceTile>,
  onlySlug?: string
): void {
  const byOwner: Record<string, ProvinceTile[]> = {};
  for (const p of Object.values(provinces)) {
    if (onlySlug && p.ownerSlug !== onlySlug) continue;
    if (!byOwner[p.ownerSlug]) byOwner[p.ownerSlug] = [];
    byOwner[p.ownerSlug].push(p);
  }

  for (const list of Object.values(byOwner)) {
    const n = list.length;
    if (n === 0) continue;

    // Put capital first, then highest victoryPoints for deterministic distribution
    const ordered = [...list].sort((a, b) => {
      if (a.isCapital !== b.isCapital) return a.isCapital ? -1 : 1;
      if (b.victoryPoints !== a.victoryPoints) return b.victoryPoints - a.victoryPoints;
      return a.id.localeCompare(b.id);
    });

    if (n === 1) {
      ordered[0].territoryValuePct = 100;
      continue;
    }
    if (n === 2) {
      ordered[0].territoryValuePct = 54;
      ordered[1].territoryValuePct = 46;
      continue;
    }
    if (n === 3) {
      ordered[0].territoryValuePct = 40;
      ordered[1].territoryValuePct = 30;
      ordered[2].territoryValuePct = 30;
      continue;
    }

    // Mega-empires (n > 85, e.g. Impero Romano / Mongolo / Russia / Canada): distribute in binary-exact fractions
    // (powers of 2 in IEEE-754 so floating-point sum ALWAYS === 100 with zero 1e-13 drift!)
    if (n > 85) {
      const unitScale = n > 2400 ? 64 : n > 1200 ? 32 : n > 650 ? 16 : n > 300 ? 8 : 4;
      const totalUnits = 100 * unitScale;
      const capUnits = Math.min(14 * unitScale, Math.max(5 * unitScale, Math.round(totalUnits / n + 6 * unitScale)));
      const rest = ordered.slice(1);
      const remainingUnits = totalUnits - capUnits;
      const restVpSum = rest.reduce((acc, p) => acc + Math.max(1, p.victoryPoints), 0);
      const restUnits: number[] = [];
      let allocated = 0;
      for (let i = 0; i < rest.length; i++) {
        const weight = Math.max(1, rest[i].victoryPoints);
        const raw = Math.max(1, Math.round((weight / Math.max(1, restVpSum)) * remainingUnits));
        restUnits.push(raw);
        allocated += raw;
      }
      let diff = remainingUnits - allocated;
      let cursor = 0;
      while (diff !== 0 && restUnits.length > 0) {
        const idx = cursor % restUnits.length;
        if (diff > 0) {
          restUnits[idx] += 1;
          diff -= 1;
        } else if (restUnits[idx] > 1) {
          restUnits[idx] -= 1;
          diff += 1;
        }
        cursor++;
        if (cursor > restUnits.length * 10) break;
      }
      ordered[0].territoryValuePct = capUnits / unitScale;
      for (let i = 0; i < rest.length; i++) {
        rest[i].territoryValuePct = restUnits[i] / unitScale;
      }
      continue;
    }

    // n >= 4..85: cap capital weight so a large nation never collapses from capital alone,
    // and distribute remainder proportionally to victoryPoints across all other tiles.
    const capPct = Math.min(34, Math.max(12, Math.round(100 / n + 16)));
    ordered[0].territoryValuePct = capPct;
    const rest = ordered.slice(1);
    const remainingBudget = 100 - capPct;
    const restVpSum = rest.reduce((acc, p) => acc + Math.max(1, p.victoryPoints), 0);

    let allocated = 0;
    for (let i = 0; i < rest.length; i++) {
      const weight = Math.max(1, rest[i].victoryPoints);
      const raw = Math.max(1, Math.round((weight / Math.max(1, restVpSum)) * remainingBudget));
      rest[i].territoryValuePct = raw;
      allocated += raw;
    }

    // Absorb integer rounding drift cleanly without dropping any tile below 1%
    let diff = remainingBudget - allocated;
    let cursor = 0;
    while (diff !== 0 && rest.length > 0) {
      const idx = cursor % rest.length;
      if (diff > 0) {
        rest[idx].territoryValuePct += 1;
        diff -= 1;
      } else if (rest[idx].territoryValuePct > 1) {
        rest[idx].territoryValuePct -= 1;
        diff += 1;
      }
      cursor++;
      if (cursor > rest.length * 10) break;
    }
  }
}

/**
 * Generates (and caches) the complete realistic world map geometry & clipped land provinces
 * for the given era (`ww1`, `ww2`, `modern`).
 */
export interface WorldMapOptions {
  customBounds?: TheaterGeoBounds;
  customContinents?: ContinentKey[];
  cacheKeySuffix?: string;
}

export function getEraWorldMapData(
  era: EraId,
  playableStates: StateRecord[],
  theater: TheaterId = 'world',
  options?: WorldMapOptions
): EraWorldMapData {
  const customBounds = options?.customBounds;
  const customContinents = options?.customContinents;
  const cacheKeySuffix =
    options?.cacheKeySuffix ??
    (customContinents && customContinents.length > 0
      ? [...customContinents].sort().join('+')
      : undefined);

  const cacheKey = mapCacheKey(era, theater, cacheKeySuffix);
  if (ERA_MAP_CACHE[cacheKey]) return ERA_MAP_CACHE[cacheKey]!;

  const topology = countries110m as unknown as Topology<{
    countries: GeometryCollection<{ name: string }>;
  }>;
  const memberToSovereign = buildEraMemberToSovereignMap(era);
  const playableSet = new Set(playableStates.map((s) => s.slug));
  const stateBySlug = new Map(playableStates.map((s) => [s.slug, s]));

  // Active geographic regions for overseas exclave filtering (e.g., French Guiana, New Caledonia, Falklands, Greenland)
  const isFullWorld = theater === 'world';
  const hasSouthAmerica =
    isFullWorld ||
    theater === 'sud_america' ||
    Boolean(customContinents?.includes('sud_america'));
  const hasNorthAmerica =
    isFullWorld ||
    theater === 'nord_america' ||
    Boolean(customContinents?.includes('nord_america'));
  const hasOceania =
    isFullWorld || Boolean(customContinents?.includes('oceania'));
  const hasFullAfrica =
    isFullWorld ||
    theater === 'africa' ||
    Boolean(customContinents?.includes('africa'));
  const isEurasiaMedNorthAfricaOnly =
    !hasFullAfrica &&
    (theater === 'europa_eurasia' || Boolean(customContinents?.includes('europa_eurasia')));

  // 1. Group TopoJSON geometries by era sovereign slug (and collect out-of-theater landmasses for context)
  const geomsBySovereign = new Map<string, (Polygon | MultiPolygon)[]>();
  const extraRawRingsBySovereign = new Map<string, number[][][]>();
  const outOfTheaterGeoms: (Polygon | MultiPolygon)[] = [];
  const outOfTheaterRawRings: number[][][] = [];
  let ww2ChinaGeom: (Polygon | MultiPolygon) | null = null;
  const hasAnyWw2ChinaFaction =
    era === 'ww2' && WW2_CHINA_FACTION_SLUGS.some((s) => playableSet.has(s));

  for (const geom of topology.objects.countries.geometries) {
    if (geom.type !== 'Polygon' && geom.type !== 'MultiPolygon') continue;
    const idStr = geom.id !== undefined && geom.id !== null ? String(geom.id).padStart(3, '0') : '';
    const props = geom.properties as { name?: string } | undefined;
    const propName = props?.name ?? '';
    if (idStr === '010' || idStr === '260') continue; // Skip Antarctica

    // Special Split: France ('250') contains Metropolitan France + Corsica (Europe) AND French Guiana (South America)!
    // Strip French Guiana in Europa/Eurasia (and any theater without South America), and route it cleanly to
    // 'guyana-francese' (or 'francia' in modern full-world mode) when South America is active!
    if (idStr === '250') {
      const feat = topojson.feature(topology, geom);
      if (feat.type !== 'Feature' || !feat.geometry) continue;
      const rawPolys =
        feat.geometry.type === 'MultiPolygon'
          ? feat.geometry.coordinates
          : feat.geometry.type === 'Polygon'
            ? [feat.geometry.coordinates]
            : [];
      for (const poly of rawPolys) {
        const outer = poly[0] ?? [];
        if (outer.length < 3) continue;
        const [avgLon, avgLat] = rawRingAvgLonLat(outer);
        const isFrenchGuiana = avgLon < -30 && avgLat < 15;
        if (isFrenchGuiana) {
          if (playableSet.has('guyana-francese')) {
            const list = extraRawRingsBySovereign.get('guyana-francese') ?? [];
            list.push(outer);
            extraRawRingsBySovereign.set('guyana-francese', list);
          } else if (playableSet.has('francia') && hasSouthAmerica) {
            const list = extraRawRingsBySovereign.get('francia') ?? [];
            list.push(outer);
            extraRawRingsBySovereign.set('francia', list);
          } else if (!isFullWorld) {
            outOfTheaterRawRings.push(outer);
          }
        } else {
          if (playableSet.has('francia')) {
            const list = extraRawRingsBySovereign.get('francia') ?? [];
            list.push(outer);
            extraRawRingsBySovereign.set('francia', list);
          } else if (!isFullWorld) {
            outOfTheaterRawRings.push(outer);
          }
        }
      }
      continue;
    }

    // Special Split: Post-Qing China ('156') in WW2 (1936 Warlord Era & Chinese Civil War)
    // Partition China's real outer geometry seamlessly across all 9 historical 1936 Chinese factions!
    if (idStr === '156' && era === 'ww2') {
      if (hasAnyWw2ChinaFaction) {
        ww2ChinaGeom = geom;
      } else if (!isFullWorld) {
        outOfTheaterGeoms.push(geom);
      }
      continue;
    }

    // Special Historical Split: Morocco ('504') + Western Sahara ('732') in WW1 (1911) & WW2 (1936)
    // In world-atlas 110m, '504' includes the post-1975 Atlantic coast down to 21.4°N while '732' is
    // only the eastern strip behind the 1980s Berm. Merging them and splitting along historical 27.66°N
    // restores the authentic Atlantic Spanish Sahara (Río de Oro / Saguia el-Hamra) directly south of
    // French Morocco, while all Great Sahara inland territories stay under French Africa!
    if ((idStr === '504' || idStr === '732') && (era === 'ww1' || era === 'ww2')) {
      if (playableSet.has('africa-francese') || playableSet.has('africa-spagnola')) {
        const colonialPair = geomsBySovereign.get('__colonial_maghreb__') ?? [];
        colonialPair.push(geom);
        geomsBySovereign.set('__colonial_maghreb__', colonialPair);
      } else if (!isFullWorld) {
        outOfTheaterGeoms.push(geom);
      }
      continue;
    }

    // Keep distant overseas islands out of Europe-only / regional theaters when their continent isn't selected
    if (idStr === '540' && !hasOceania) {
      if (!isFullWorld) outOfTheaterGeoms.push(geom);
      continue;
    }
    if (idStr === '238' && !hasSouthAmerica) {
      if (!isFullWorld) outOfTheaterGeoms.push(geom);
      continue;
    }
    if (idStr === '304' && !hasNorthAmerica) {
      if (!isFullWorld) outOfTheaterGeoms.push(geom);
      continue;
    }

    const modernSlug = NUMERIC_ID_TO_SLUG[idStr] ?? NAME_FALLBACK_TO_SLUG[propName];
    if (!modernSlug) {
      if (!isFullWorld) outOfTheaterGeoms.push(geom);
      continue;
    }

    const sovereignSlug = memberToSovereign[modernSlug] ?? modernSlug;
    if (!playableSet.has(sovereignSlug)) {
      if (!isFullWorld) outOfTheaterGeoms.push(geom);
      continue;
    }

    // In Europa & Eurasia (without full Africa continent), keep ONLY the Mediterranean North African
    // shores (Marocco, Algeria, Tunisia, Libia, Egitto) for colonial African polities so Sub-Saharan
    // Africa, Sudan, Eritrea, Somalia, and Madagascar stay cleanly out-of-theater!
    if (
      isEurasiaMedNorthAfricaOnly &&
      (sovereignSlug === 'africa-francese' ||
        sovereignSlug === 'egitto-britannico' ||
        sovereignSlug === 'africa-italiana') &&
      !MEDITERRANEAN_NORTH_AFRICA_SLUGS.has(modernSlug)
    ) {
      outOfTheaterGeoms.push(geom);
      continue;
    }

    const bucket = geomsBySovereign.get(sovereignSlug) ?? [];
    bucket.push(geom);
    geomsBySovereign.set(sovereignSlug, bucket);
  }

  // Finalize the historical 1911/1936 French Morocco vs Atlantic Spanish Sahara split along 27.66°N
  const colonialMaghrebGeoms = geomsBySovereign.get('__colonial_maghreb__');
  if (colonialMaghrebGeoms && colonialMaghrebGeoms.length > 0) {
    geomsBySovereign.delete('__colonial_maghreb__');
    const mergedMaghreb = topojson.merge(topology, colonialMaghrebGeoms);
    const rawOuterRings: number[][][] = mergedMaghreb.coordinates.map((poly) => poly[0] ?? []);

    const BORDER_LAT = 27.66;
    const northSeedA: Point2D = [-10, BORDER_LAT + 1];
    const northSeedB: Point2D = [-10, BORDER_LAT - 1];
    const southSeedA: Point2D = [-10, BORDER_LAT - 1];
    const southSeedB: Point2D = [-10, BORDER_LAT + 1];

    for (const rawRing of rawOuterRings) {
      const geoPts: Ring2D = rawRing
        .filter((p) => p.length >= 2)
        .map((p) => [p[0], p[1]] as Point2D);
      if (geoPts.length < 3) continue;

      const frenchMoroccoPieces = clipRingByHalfPlaneMulti(geoPts, northSeedA, northSeedB, 4);
      for (const piece of frenchMoroccoPieces) {
        if (playableSet.has('africa-francese')) {
          const list = extraRawRingsBySovereign.get('africa-francese') ?? [];
          list.push(piece);
          extraRawRingsBySovereign.set('africa-francese', list);
        } else if (!isFullWorld) {
          outOfTheaterRawRings.push(piece);
        }
      }

      const spanishSaharaPieces = clipRingByHalfPlaneMulti(geoPts, southSeedA, southSeedB, 4);
      for (const piece of spanishSaharaPieces) {
        if (playableSet.has('africa-spagnola')) {
          const list = extraRawRingsBySovereign.get('africa-spagnola') ?? [];
          list.push(piece);
          extraRawRingsBySovereign.set('africa-spagnola', list);
        } else if (!isFullWorld) {
          outOfTheaterRawRings.push(piece);
        }
      }
    }
  }

  const { linearScale, areaScale } = getTheaterProjectionScale(theater, customBounds);
  const isEnlarged = linearScale > 1.2;
  const regionalDetailBoost = isEnlarged ? 1.5 : 1;
  const LAND_TOUCH_TOL = 0.28 * linearScale;

  let backgroundLandPath = '';
  if (!isFullWorld) {
    const bgRings: Ring2D[] = [];
    if (outOfTheaterGeoms.length > 0) {
      const mergedBg = topojson.merge(topology, outOfTheaterGeoms);
      bgRings.push(...extractOuterRingsFromGeometry(mergedBg, theater, true, customBounds));
    }
    for (const raw of outOfTheaterRawRings) {
      const projected = projectGeoRing(raw, theater, customBounds);
      if (projected.length >= 3) {
        const m = computeRingMetrics(projected);
        if (!(m.maxX < -180 || m.minX > MAP_WIDTH + 180 || m.maxY < -140 || m.minY > MAP_HEIGHT + 140)) {
          bgRings.push(projected);
        }
      }
    }
    backgroundLandPath = ringsToPath(bgRings);
  }

  const nationOutlinePaths: Record<string, string> = {};
  const regionOutlinePaths: Record<string, string> = {};
  const regionRingsCollector = new Map<string, Ring2D[]>();
  const recordRegionRings = (regionId: string, ringsToAdd: Ring2D[]) => {
    const existing = regionRingsCollector.get(regionId);
    if (existing) {
      for (const r of ringsToAdd) existing.push(r);
    } else {
      regionRingsCollector.set(regionId, [...ringsToAdd]);
    }
  };
  const nationCenters: Record<string, [number, number]> = {};
  const provinces: Record<string, ProvinceTile> = {};
  // Keep lightweight boundary boxes + sample points for fast cross-border neighbor detection
  const provSpatial: {
    id: string;
    ownerSlug: string;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    pts: Point2D[];
  }[] = [];

  // Precompute seamless 1936 Post-Qing divided China cells across all 9 factions (zero gaps, organic borders)
  const precomputedChinaByFaction = new Map<
    string,
    { seed: ChinaWarlordSeed; pt: Point2D; rings: Ring2D[] }[]
  >();
  if (ww2ChinaGeom) {
    const mergedChina = topojson.merge(topology, [ww2ChinaGeom]);
    const chinaRings = extractOuterRingsFromGeometry(mergedChina, theater, false, customBounds);
    const projectedSeeds = WW2_CHINA_WARLORD_SEEDS.map((s) => ({
      seed: s,
      pt: projectMapLonLat(s.lon, s.lat, theater, customBounds),
    }));
    const rawChinaCells: Ring2D[][] = projectedSeeds.map(() => []);
    for (const ring of chinaRings) {
      const rm = computeRingMetrics(ring);
      if (rm.area < 10 * areaScale) {
        let bestIdx = 0;
        let bestD = Infinity;
        for (let i = 0; i < projectedSeeds.length; i++) {
          const dx = rm.cx - projectedSeeds[i].pt[0];
          const dy = rm.cy - projectedSeeds[i].pt[1];
          const d = dx * dx + dy * dy;
          if (d < bestD) {
            bestD = d;
            bestIdx = i;
          }
        }
        rawChinaCells[bestIdx].push(ring);
        continue;
      }
      for (let i = 0; i < projectedSeeds.length; i++) {
        let polys: Ring2D[] = [ring];
        for (let j = 0; j < projectedSeeds.length; j++) {
          if (i === j || polys.length === 0) continue;
          const nextPolys: Ring2D[] = [];
          for (const poly of polys) {
            const clipped = clipRingByHalfPlaneMulti(poly, projectedSeeds[i].pt, projectedSeeds[j].pt);
            for (const c of clipped) {
              if (c.length >= 3) nextPolys.push(c);
            }
          }
          polys = nextPolys;
        }
        for (const poly of polys) {
          const pm = computeRingMetrics(poly);
          if (pm.area > 0.25 * areaScale) {
            rawChinaCells[i].push(poly);
          }
        }
      }
    }

    const organicChinaCells = organicizeSharedInteriorEdges(rawChinaCells, linearScale);
    for (let i = 0; i < projectedSeeds.length; i++) {
      const cellRings = organicChinaCells[i];
      if (cellRings.length === 0) continue;
      const fSlug = projectedSeeds[i].seed.factionSlug;
      if (!playableSet.has(fSlug)) continue;
      const list = precomputedChinaByFaction.get(fSlug) ?? [];
      list.push({
        seed: projectedSeeds[i].seed,
        pt: projectedSeeds[i].pt,
        rings: cellRings,
      });
      precomputedChinaByFaction.set(fSlug, list);
    }
  }

  for (const state of playableStates) {
    const slug = state.slug;
    const usedProvNames = new Set<string>();

    // Fast path for the 9 Post-Qing 1936 Chinese factions partitioned from China's real polygon
    const chinaFactionCells = precomputedChinaByFaction.get(slug);
    if (chinaFactionCells && chinaFactionCells.length > 0) {
      const allFactionRings = chinaFactionCells.flatMap((c) => c.rings);
      nationOutlinePaths[slug] = extractUnionOutlinePath(allFactionRings);

      const capCell = chinaFactionCells.find((c) => c.seed.isCapital) ?? chinaFactionCells[0];
      const capSorted = capCell.rings
        .map((r) => ({ r, m: computeRingMetrics(r) }))
        .sort((a, b) => b.m.area - a.m.area);
      nationCenters[slug] = [capSorted[0].m.cx, capSorted[0].m.cy];

      const usedNationCities = new Set<string>();
      for (let i = 0; i < chinaFactionCells.length; i++) {
        const entry = chinaFactionCells[i];
        // Never combine water-separated islands (e.g. Hainan Island) into a mainland tile
        const clusters = clusterTouchingRings(entry.rings, LAND_TOUCH_TOL);
        for (let cIdx = 0; cIdx < clusters.length; cIdx++) {
          const clusterRings = clusters[cIdx];
          const sortedCluster = clusterRings
            .map((r) => ({ r, m: computeRingMetrics(r) }))
            .sort((a, b) => b.m.area - a.m.area);
          const largestCluster = sortedCluster[0].m;
          const clusterNormArea =
            sortedCluster.reduce((acc, x) => acc + x.m.area, 0) / Math.max(0.5, areaScale);
          const isPrimary = cIdx === 0;
          let provName = entry.seed.name;
          let provTerrain = entry.seed.terrain;
          if (!isPrimary) {
            const [lon, lat] = unprojectMapXYToLonLat(largestCluster.cx, largestCluster.cy, theater, customBounds);
            const resolved = resolveSeparatedLandmassName(entry.seed.name, lon, lat, usedProvNames, cIdx);
            provName = resolved.name;
            if (resolved.terrain) provTerrain = resolved.terrain;
          }

          const chinaMeta = buildRegionAndCitiesForSeed({
            slug,
            seedIndex: i,
            seedName: provName,
            countryCapital: state.capital || state.name,
            countryName: state.name,
            rawVp: isPrimary ? entry.seed.vp : Math.max(2, Math.round(entry.seed.vp * 0.45)),
            isCapital: isPrimary && Boolean(entry.seed.isCapital),
          });

          const regionName = isPrimary ? chinaMeta.regionName : provName.split(' (')[0];
          const regionId = isPrimary
            ? chinaMeta.regionId
            : `reg_${slug}_${slugifyRegionKey(regionName) || `${i}_isl${cIdx}`}`;
          recordRegionRings(regionId, clusterRings);

          // Stage-2: Adaptively subdivide each Chinese real province into finer organic internal divisions!
          const desiredSubTiles =
            !isPrimary && clusterNormArea < 8
              ? 1
              : clusterNormArea >= 240
                ? 5
                : clusterNormArea >= 65
                  ? 4
                  : clusterNormArea >= 6
                    ? 3
                    : clusterNormArea >= 0.7
                      ? 2
                      : 1;
          const subTileRingSets = subdivideRegionClusterAdaptive(
            clusterRings,
            desiredSubTiles,
            `${slug}:${regionId}:${cIdx}`,
            linearScale,
            areaScale,
            LAND_TOUCH_TOL,
            theater,
            customBounds
          );

          // Pick sub-tile closest to seed point for the capital
          let capitalSubIdx = -1;
          if (isPrimary && Boolean(entry.seed.isCapital)) {
            let bestD = Infinity;
            capitalSubIdx = 0;
            for (let sIdx = 0; sIdx < subTileRingSets.length; sIdx++) {
              const m0 = computeRingMetrics(subTileRingSets[sIdx][0]);
              const d = (m0.cx - entry.pt[0]) ** 2 + (m0.cy - entry.pt[1]) ** 2;
              if (d < bestD) {
                bestD = d;
                capitalSubIdx = sIdx;
              }
            }
          }

          const distributed = distributeRegionCitiesAcrossSubTiles({
            slug,
            regionName,
            parentSeedName: provName,
            parentCities: chinaMeta.cities,
            subCount: subTileRingSets.length,
            capitalSubIdx,
            seedIndex: i,
            usedCityNames: usedNationCities,
          });

          for (let sIdx = 0; sIdx < subTileRingSets.length; sIdx++) {
            const subRings = subTileRingSets[sIdx];
            const sorted = subRings
              .map((r) => ({ r, m: computeRingMetrics(r) }))
              .sort((a, b) => b.m.area - a.m.area);
            const largest = sorted[0].m;
            const subMeta = distributed[sIdx];
            let subName = subMeta.tileName;
            if (usedProvNames.has(subName)) {
              subName = `${subName} (${sIdx + 1})`;
            }
            usedProvNames.add(subName);

            const baseId = isPrimary ? `prov_${slug}_${i}` : `prov_${slug}_${i}_p${cIdx}`;
            const provId = subTileRingSets.length > 1 ? `${baseId}_t${sIdx}` : baseId;
            provinces[provId] = {
              id: provId,
              name: subName,
              regionId,
              regionName,
              cities: subMeta.cities,
              ownerSlug: slug,
              controllerSlug: slug,
              originalSlug: slug,
              center: [largest.cx, largest.cy],
              svgPath: ringsToPath(subRings),
              terrain: provTerrain,
              victoryPoints: subMeta.victoryPoints,
              territoryValuePct: 100,
              isCapital: subMeta.isCapital,
              neighbors: [],
            };

            let minX = Infinity;
            let maxX = -Infinity;
            let minY = Infinity;
            let maxY = -Infinity;
            const pts: Point2D[] = [];
            for (const { r, m } of sorted) {
              if (m.minX < minX) minX = m.minX;
              if (m.maxX > maxX) maxX = m.maxX;
              if (m.minY < minY) minY = m.minY;
              if (m.maxY > maxY) maxY = m.maxY;
              const step = Math.max(1, Math.floor(r.length / 26));
              for (let k = 0; k < r.length; k += step) {
                pts.push(r[k]);
              }
            }
            provSpatial.push({ id: provId, ownerSlug: slug, minX, maxX, minY, maxY, pts });
          }
        }
      }

      const nationProvs = Object.values(provinces).filter((p) => p.ownerSlug === slug);
      if (!nationProvs.some((p) => p.isCapital) && nationProvs.length > 0) {
        nationProvs[0].isCapital = true;
        nationProvs[0].victoryPoints = Math.max(18, nationProvs[0].victoryPoints);
        if (nationProvs[0].cities.length > 0) {
          nationProvs[0].cities[0] = {
            ...nationProvs[0].cities[0],
            isCapital: true,
            vp: Math.max(18, nationProvs[0].cities[0].vp),
          };
        } else {
          nationProvs[0].cities = [{ name: state.capital || state.name, isCapital: true, vp: 18 }];
        }
      }
      continue;
    }

    const geoms = geomsBySovereign.get(slug);
    const extraRaw = extraRawRingsBySovereign.get(slug);
    let rings: Ring2D[] = [];

    if (geoms && geoms.length > 0) {
      // topojson.merge seamlessly removes all internal borders inside merged empires
      // (e.g. WW2 Yugoslavia, Unified French Africa, 1911 Austria-Hungary, 1936 USSR)!
      const merged = topojson.merge(topology, geoms);
      rings.push(...extractOuterRingsFromGeometry(merged, theater, false, customBounds));
    }
    if (extraRaw && extraRaw.length > 0) {
      for (const raw of extraRaw) {
        const proj = projectGeoRing(raw, theater, customBounds);
        if (proj.length >= 3) rings.push(proj);
      }
    }

    // Fallback for microstates absent from 110m (e.g. Andorra, Malta, Singapore, Monaco, San Marino, Vaticano)
    let isMicrostateFallback = false;
    if (rings.length === 0) {
      isMicrostateFallback = true;
      const [lon, lat] = getNationLonLat(slug, state.region);
      const [cx, cy] = projectMapLonLat(lon, lat, theater, customBounds);
      const microRadius = 1.45 * Math.min(2.6, Math.max(1, linearScale * 0.72));
      const microRing = makeHexRing(cx, cy, microRadius);
      rings = [microRing];
    }

    // Cancel shared internal land seams (e.g. French Morocco touching Algeria inside Africa Francese)
    nationOutlinePaths[slug] =
      extraRaw && extraRaw.length > 0 && geoms && geoms.length > 0
        ? extractUnionOutlinePath(rings)
        : ringsToPath(rings);

    // Choose nation label anchor on its largest ring (or metropolitan capital for colonial empires)
    const curatedRegionSubtiles = CURATED_REGION_SUBTILES_BY_SLUG[slug] ?? null;
    const curatedBase = CURATED_SEEDS_BY_SLUG[slug] ?? [];
    const empireExtras = HISTORICAL_EMPIRE_EXTRA_SEEDS[era]?.[slug] ?? [];
    const allCurated = [...curatedBase, ...empireExtras];

    const ringMetrics = rings.map((r) => ({ ring: r, m: computeRingMetrics(r) }));
    ringMetrics.sort((a, b) => b.m.area - a.m.area);
    const mainMetric = ringMetrics[0].m;

    if (curatedRegionSubtiles && curatedRegionSubtiles.length > 0) {
      const capSeed = curatedRegionSubtiles.find((s) => s.isCapital) ?? curatedRegionSubtiles[0];
      nationCenters[slug] = projectMapLonLat(capSeed.lon, capSeed.lat, theater, customBounds);
    } else if (allCurated.length > 0) {
      const capSeed = allCurated.find((s) => s.isCapital) ?? allCurated[0];
      nationCenters[slug] = projectMapLonLat(capSeed.lon, capSeed.lat, theater, customBounds);
    } else {
      nationCenters[slug] = [mainMetric.cx, mainMetric.cy];
    }

    // Build Voronoi seeds for this nation's Real Administrative/Geographic Regions
    let seeds: {
      name: string;
      regionId: string;
      regionName: string;
      cities: TileCity[];
      pt: Point2D;
      terrain: TerrainType;
      vp: number;
      isCapital: boolean;
    }[] = [];

    if (curatedRegionSubtiles && curatedRegionSubtiles.length > 0) {
      seeds = curatedRegionSubtiles.map((s, idx) => {
        const vpSum = s.cities.reduce((acc, c) => acc + c.vp, 0);
        return {
          name: s.name,
          regionId: `reg_${slug}_${slugifyRegionKey(s.regionName) || idx}`,
          regionName: s.regionName,
          cities: s.cities.map((c) => ({ ...c })),
          pt: projectMapLonLat(s.lon, s.lat, theater, customBounds),
          terrain: s.terrain,
          vp: vpSum,
          isCapital: Boolean(s.isCapital),
        };
      });
      // Append historical empire colonial/overseas extras if active for this era
      empireExtras.forEach((s, extraIdx) => {
        const meta = buildRegionAndCitiesForSeed({
          slug,
          seedIndex: seeds.length + extraIdx,
          seedName: s.name,
          countryCapital: state.capital || state.name,
          countryName: state.name,
          rawVp: s.vp,
          isCapital: Boolean(s.isCapital),
        });
        seeds.push({
          name: s.name,
          regionId: meta.regionId,
          regionName: meta.regionName,
          cities: meta.cities,
          pt: projectMapLonLat(s.lon, s.lat, theater, customBounds),
          terrain: s.terrain,
          vp: meta.victoryPoints,
          isCapital: Boolean(s.isCapital),
        });
      });
    } else if (allCurated.length > 0) {
      seeds = allCurated.map((s, idx) => {
        const meta = buildRegionAndCitiesForSeed({
          slug,
          seedIndex: idx,
          seedName: s.name,
          countryCapital: state.capital || state.name,
          countryName: state.name,
          rawVp: s.vp,
          isCapital: Boolean(s.isCapital),
        });
        return {
          name: s.name,
          regionId: meta.regionId,
          regionName: meta.regionName,
          cities: meta.cities,
          pt: projectMapLonLat(s.lon, s.lat, theater, customBounds),
          terrain: s.terrain,
          vp: meta.victoryPoints,
          isCapital: Boolean(s.isCapital),
        };
      });
    } else {
      // Organic non-grid geographical subdivision using authentic real region names (ZERO grids, ZERO compass names!)
      const rawTotalArea = ringMetrics.reduce((acc, rm) => acc + rm.m.area, 0);
      const totalArea = (rawTotalArea / Math.max(0.5, areaScale)) * regionalDetailBoost;
      const [lon, lat] = getNationLonLat(slug, state.region);
      const baseTerrain = defaultTerrainForCoords(lon, lat);
      const realRegionPool = REAL_FALLBACK_REGIONS_BY_SLUG[slug];

      if (isMicrostateFallback || totalArea < 5.5) {
        // True microstate -> 1 crisp capital tile with real name
        const capName = state.capital || state.name;
        const regName = realRegionPool?.[0] || state.name;
        seeds = [
          {
            name: capName,
            regionId: `reg_${slug}_${slugifyRegionKey(regName) || 'capitale'}`,
            regionName: regName,
            cities: [{ name: capName, isCapital: true, vp: 18 }],
            pt: [mainMetric.cx, mainMetric.cy],
            terrain: baseTerrain,
            vp: 18,
            isCapital: true,
          },
        ];
      } else {
        // Stage 1 creates the nation's real Regions (2 to 5); Stage 2 then subdivides EVERY Region into 2+ internal tiles!
        const targetRegionCount =
          totalArea < 24 ? 2 : totalArea < 70 ? 3 : totalArea < 165 ? 4 : Math.min(6, realRegionPool?.length ?? 5);
        const organicSeeds = generateOrganicInteriorSeeds(slug, state, mainMetric, targetRegionCount, baseTerrain);

        seeds = organicSeeds.map((s, idx) => {
          const authenticRegName =
            realRegionPool && realRegionPool.length > 0
              ? realRegionPool[idx % realRegionPool.length]
              : idx === 0
                ? state.capital || state.name
                : s.name;
          const meta = buildRegionAndCitiesForSeed({
            slug,
            seedIndex: idx,
            seedName: authenticRegName,
            countryCapital: state.capital || state.name,
            countryName: state.name,
            rawVp: s.vp,
            isCapital: s.isCapital,
            forcedRegionName: authenticRegName,
          });
          return {
            name: meta.cities[0]?.name || authenticRegName,
            regionId: meta.regionId,
            regionName: meta.regionName,
            cities: meta.cities,
            pt: s.pt,
            terrain: s.terrain,
            vp: meta.victoryPoints,
            isCapital: s.isCapital,
          };
        });
      }
    }

    // Clip every polygon ring of this nation against the exact non-convex Voronoi half-planes of its region seeds
    const clippedBySeed: Ring2D[][] = seeds.map(() => []);

    for (const { ring, m } of ringMetrics) {
      if (seeds.length === 1) {
        clippedBySeed[0].push(ring);
        continue;
      }

      // Small island rings: assign whole crisp island to nearest seed so tiny islands aren't shredded
      if (m.area < 10 * areaScale) {
        let bestIdx = 0;
        let bestD = Infinity;
        for (let i = 0; i < seeds.length; i++) {
          const dx = m.cx - seeds[i].pt[0];
          const dy = m.cy - seeds[i].pt[1];
          const d = dx * dx + dy * dy;
          if (d < bestD) {
            bestD = d;
            bestIdx = i;
          }
        }
        clippedBySeed[bestIdx].push(ring);
        continue;
      }

      for (let i = 0; i < seeds.length; i++) {
        let polys: Ring2D[] = [ring];
        for (let j = 0; j < seeds.length; j++) {
          if (i === j || polys.length === 0) continue;
          const nextPolys: Ring2D[] = [];
          for (const poly of polys) {
            const clipped = clipRingByHalfPlaneMulti(poly, seeds[i].pt, seeds[j].pt);
            for (const c of clipped) {
              if (c.length >= 3) nextPolys.push(c);
            }
          }
          polys = nextPolys;
        }
        for (const poly of polys) {
          const pm = computeRingMetrics(poly);
          if (pm.area > 0.25 * areaScale) {
            clippedBySeed[i].push(poly);
          }
        }
      }
    }

    // Apply subtle organic natural winding to shared interior region edges (0.00px gap, untouched coastlines)
    const organicBySeed =
      seeds.length > 1 ? organicizeSharedInteriorEdges(clippedBySeed, linearScale) : clippedBySeed;

    // Count how many Stage-1 seeds with geometry share each regionId (e.g. Lombardia/Baviera/Andalusia/Sicilia already have 2!)
    const activeSeedCountByRegionId = new Map<string, number>();
    for (let i = 0; i < seeds.length; i++) {
      if (organicBySeed[i].length > 0) {
        const rid = seeds[i].regionId;
        activeSeedCountByRegionId.set(rid, (activeSeedCountByRegionId.get(rid) ?? 0) + 1);
      }
    }

    // Stage 2: Materialize strictly contiguous single-landmass sub-tiles INSIDE EVERY real region!
    const usedNationCities = new Set<string>();
    let createdCount = 0;
    for (let i = 0; i < seeds.length; i++) {
      const seedRings = organicBySeed[i];
      if (seedRings.length === 0) continue;

      const clusters = clusterTouchingRings(seedRings, LAND_TOUCH_TOL);
      for (let cIdx = 0; cIdx < clusters.length; cIdx++) {
        const clusterRings = clusters[cIdx];
        const sortedCluster = clusterRings
          .map((r) => ({ r, m: computeRingMetrics(r) }))
          .sort((a, b) => b.m.area - a.m.area);
        const largestCluster = sortedCluster[0].m;
        const clusterNormArea =
          sortedCluster.reduce((acc, x) => acc + x.m.area, 0) / Math.max(0.5, areaScale);
        const isPrimary = cIdx === 0;

        let provName = seeds[i].name;
        let provTerrain = seeds[i].terrain;
        if (!isPrimary) {
          const [lon, lat] = unprojectMapXYToLonLat(largestCluster.cx, largestCluster.cy, theater, customBounds);
          const resolved = resolveSeparatedLandmassName(seeds[i].name, lon, lat, usedProvNames, cIdx);
          provName = resolved.name;
          if (resolved.terrain) provTerrain = resolved.terrain;
        }

        const regionName = isPrimary ? seeds[i].regionName : provName.split(' (')[0];
        const regionId = isPrimary
          ? seeds[i].regionId
          : `reg_${slug}_${slugifyRegionKey(regionName) || `${i}_isl${cIdx}`}`;
        recordRegionRings(regionId, clusterRings);

        const existingSiblings = isPrimary ? activeSeedCountByRegionId.get(regionId) ?? 1 : 1;

        // Deeper HOI4 sub-tiling: every real region splits into 2–5 finer organic internal divisions!
        // Even regions with 2 curated Stage-1 seeds (e.g. Lombardia, Baviera, Andalusia) split further into 4+ tiles!
        let desiredSubTiles = 1;
        if (!isMicrostateFallback) {
          if (existingSiblings <= 1) {
            if (!isPrimary) {
              if (clusterNormArea >= 45) desiredSubTiles = 3;
              else if (clusterNormArea >= 10) desiredSubTiles = 2;
              else desiredSubTiles = 1;
            } else if (clusterNormArea >= 260) {
              desiredSubTiles = 5;
            } else if (clusterNormArea >= 70) {
              desiredSubTiles = 4;
            } else if (clusterNormArea >= 6) {
              desiredSubTiles = 3;
            } else if (clusterNormArea >= 0.65) {
              desiredSubTiles = 2;
            }
          } else {
            if (clusterNormArea >= 140) desiredSubTiles = 3;
            else if (clusterNormArea >= 1.1) desiredSubTiles = 2;
          }
        }

        const subTileRingSets = !isMicrostateFallback
          ? subdivideRegionClusterAdaptive(
              clusterRings,
              desiredSubTiles,
              `${slug}:${regionId}:${i}:${cIdx}`,
              linearScale,
              areaScale,
              LAND_TOUCH_TOL,
              theater,
              customBounds
            )
          : [clusterRings];

        // If this cluster holds the capital, assign `isCapital: true` strictly to the single sub-tile closest to the capital seed!
        let capitalSubIdx = -1;
        if (isPrimary && seeds[i].isCapital) {
          let bestD = Infinity;
          capitalSubIdx = 0;
          for (let sIdx = 0; sIdx < subTileRingSets.length; sIdx++) {
            const m0 = computeRingMetrics(subTileRingSets[sIdx][0]);
            const d = (m0.cx - seeds[i].pt[0]) ** 2 + (m0.cy - seeds[i].pt[1]) ** 2;
            if (d < bestD) {
              bestD = d;
              capitalSubIdx = sIdx;
            }
          }
        }

        const separatedCityCandidate = provName.split(' (')[0].trim();
        const baseCities: TileCity[] = isPrimary
          ? seeds[i].cities.map((c) => ({ ...c }))
          : isLikelyRealCityName(separatedCityCandidate) &&
              separatedCityCandidate.toLowerCase() !== state.name.toLowerCase()
            ? [{ name: separatedCityCandidate, vp: Math.max(2, Math.round(seeds[i].vp * 0.35)) }]
            : [];

        const distributed = distributeRegionCitiesAcrossSubTiles({
          slug,
          regionName,
          parentSeedName: provName,
          parentCities: baseCities,
          subCount: subTileRingSets.length,
          capitalSubIdx,
          seedIndex: i,
          usedCityNames: usedNationCities,
        });

        for (let sIdx = 0; sIdx < subTileRingSets.length; sIdx++) {
          const subRings = subTileRingSets[sIdx];
          const sorted = subRings
            .map((r) => ({ r, m: computeRingMetrics(r) }))
            .sort((a, b) => b.m.area - a.m.area);
          const largest = sorted[0].m;
          const subMeta = distributed[sIdx];

          let subName = subMeta.tileName;
          if (subMeta.cities.length > 0 && usedProvNames.has(subName)) {
            subName = `${subName} (${regionName})`;
          }
          usedProvNames.add(subName);

          const baseId = isPrimary ? `prov_${slug}_${i}` : `prov_${slug}_${i}_p${cIdx}`;
          const provId = subTileRingSets.length > 1 ? `${baseId}_t${sIdx}` : baseId;
          const tile: ProvinceTile = {
            id: provId,
            name: subName,
            regionId,
            regionName,
            cities: subMeta.cities,
            ownerSlug: slug,
            controllerSlug: slug,
            originalSlug: slug,
            center: [largest.cx, largest.cy],
            svgPath: ringsToPath(subRings),
            terrain: provTerrain,
            victoryPoints: subMeta.victoryPoints,
            territoryValuePct: 100,
            isCapital: subMeta.isCapital,
            neighbors: [],
          };
          provinces[provId] = tile;
          createdCount++;

          // Collect boundary sample points across rings for accurate neighbor detection
          let minX = Infinity;
          let maxX = -Infinity;
          let minY = Infinity;
          let maxY = -Infinity;
          const pts: Point2D[] = [];
          for (const { r, m } of sorted) {
            if (m.minX < minX) minX = m.minX;
            if (m.maxX > maxX) maxX = m.maxX;
            if (m.minY < minY) minY = m.minY;
            if (m.maxY > maxY) maxY = m.maxY;
            const step = Math.max(1, Math.floor(r.length / 26));
            for (let k = 0; k < r.length; k += step) {
              pts.push(r[k]);
            }
          }
          provSpatial.push({ id: provId, ownerSlug: slug, minX, maxX, minY, maxY, pts });
        }
      }
    }

    // Guarantee every nation has at least 1 province & 1 capital province (still strictly contiguous per cluster)
    if (createdCount === 0) {
      const fallbackClusters = clusterTouchingRings(rings, LAND_TOUCH_TOL);
      for (let cIdx = 0; cIdx < fallbackClusters.length; cIdx++) {
        const clusterRings = fallbackClusters[cIdx];
        const sorted = clusterRings
          .map((r) => ({ r, m: computeRingMetrics(r) }))
          .sort((a, b) => b.m.area - a.m.area);
        const largest = sorted[0].m;
        const isPrimary = cIdx === 0;
        const provId = isPrimary ? `prov_${slug}_0` : `prov_${slug}_0_p${cIdx}`;
        let provName = state.capital || state.name;
        if (isPrimary) {
          usedProvNames.add(provName);
        } else {
          const [lon, lat] = unprojectMapXYToLonLat(largest.cx, largest.cy, theater, customBounds);
          provName = resolveSeparatedLandmassName(provName, lon, lat, usedProvNames, cIdx).name;
        }
        const fallbackCityName = provName.split(' (')[0].trim();
        const fallbackCities: TileCity[] = isPrimary
          ? [{ name: state.capital || fallbackCityName, isCapital: true, vp: 18 }]
          : isLikelyRealCityName(fallbackCityName) &&
              fallbackCityName.toLowerCase() !== state.name.toLowerCase()
            ? [{ name: fallbackCityName, isCapital: false, vp: 3 }]
            : [];
        const fallbackVp = isPrimary ? 18 : fallbackCities.length > 0 ? 3 : 1;
        const fallbackRegId = `reg_${slug}_base_${cIdx}`;
        const fallbackRegName =
          isPrimary ? REAL_FALLBACK_REGIONS_BY_SLUG[slug]?.[0] || state.name : fallbackCityName;
        recordRegionRings(fallbackRegId, clusterRings);
        const tile: ProvinceTile = {
          id: provId,
          name: provName,
          regionId: fallbackRegId,
          regionName: fallbackRegName,
          cities: fallbackCities,
          ownerSlug: slug,
          controllerSlug: slug,
          originalSlug: slug,
          center: [largest.cx, largest.cy],
          svgPath: ringsToPath(clusterRings),
          terrain: 'pianura',
          victoryPoints: fallbackVp,
          territoryValuePct: 100,
          isCapital: isPrimary,
          neighbors: [],
        };
        provinces[provId] = tile;
        provSpatial.push({
          id: provId,
          ownerSlug: slug,
          minX: largest.minX,
          maxX: largest.maxX,
          minY: largest.minY,
          maxY: largest.maxY,
          pts: sorted[0].r.slice(0, 24),
        });
      }
    } else {
      const nationProvs = Object.values(provinces).filter((p) => p.ownerSlug === slug);
      if (!nationProvs.some((p) => p.isCapital) && nationProvs.length > 0) {
        nationProvs[0].isCapital = true;
        nationProvs[0].victoryPoints = Math.max(18, nationProvs[0].victoryPoints);
        if (nationProvs[0].cities.length > 0) {
          nationProvs[0].cities[0] = {
            ...nationProvs[0].cities[0],
            isCapital: true,
            vp: Math.max(18, nationProvs[0].cities[0].vp),
          };
        } else {
          nationProvs[0].cities = [{ name: state.capital || state.name, isCapital: true, vp: 18 }];
        }
      }
    }
  }

  // Finalize crisp outer border SVG paths for EVERY real region (canceling internal sub-tile seams!)
  for (const [regId, rRings] of regionRingsCollector.entries()) {
    regionOutlinePaths[regId] = extractUnionOutlinePath(rRings);
  }

  // Normalize proportional territorial value % for every nation (sums to 100% per nation)
  rebalanceNationProvinceValues(provinces);

  // 2. Build accurate land adjacency graph (both intra-nation and cross-border!)
  const addLink = (idA: string, idB: string) => {
    if (idA === idB) return;
    const a = provinces[idA];
    const b = provinces[idB];
    if (!a || !b) return;
    if (!a.neighbors.includes(idB)) a.neighbors.push(idB);
    if (!b.neighbors.includes(idA)) b.neighbors.push(idA);
  };

  const LAND_BORDER_THRESHOLD = 4.2 * linearScale; // scaled to keep exact ~1.2° geographic border tolerance
  const LAND_BORDER_SQ = LAND_BORDER_THRESHOLD * LAND_BORDER_THRESHOLD;
  const COAST_TOL = 5.4 * linearScale;
  const COAST_TOL_SQ = COAST_TOL * COAST_TOL;

  // Spatial hash grid for O(N) neighbor & coastal candidate lookup instead of O(N^2) scans
  const GRID_CELL = Math.max(12, 16 * linearScale);
  const spatialGrid = new Map<string, number[]>();
  for (let i = 0; i < provSpatial.length; i++) {
    const sp = provSpatial[i];
    const gx0 = Math.floor((sp.minX - COAST_TOL) / GRID_CELL);
    const gx1 = Math.floor((sp.maxX + COAST_TOL) / GRID_CELL);
    const gy0 = Math.floor((sp.minY - COAST_TOL) / GRID_CELL);
    const gy1 = Math.floor((sp.maxY + COAST_TOL) / GRID_CELL);
    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gy = gy0; gy <= gy1; gy++) {
        const key = `${gx},${gy}`;
        const bucket = spatialGrid.get(key);
        if (bucket) bucket.push(i);
        else spatialGrid.set(key, [i]);
      }
    }
  }

  const seenPairStamp = new Int32Array(provSpatial.length);
  for (let i = 0; i < provSpatial.length; i++) {
    const a = provSpatial[i];
    const stamp = i + 1;
    const gx0 = Math.floor((a.minX - LAND_BORDER_THRESHOLD) / GRID_CELL);
    const gx1 = Math.floor((a.maxX + LAND_BORDER_THRESHOLD) / GRID_CELL);
    const gy0 = Math.floor((a.minY - LAND_BORDER_THRESHOLD) / GRID_CELL);
    const gy1 = Math.floor((a.maxY + LAND_BORDER_THRESHOLD) / GRID_CELL);
    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gy = gy0; gy <= gy1; gy++) {
        const bucket = spatialGrid.get(`${gx},${gy}`);
        if (!bucket) continue;
        for (let bIdx = 0; bIdx < bucket.length; bIdx++) {
          const j = bucket[bIdx];
          if (j <= i || seenPairStamp[j] === stamp) continue;
          seenPairStamp[j] = stamp;
          const b = provSpatial[j];
          // Fast AABB rejection
          if (
            a.maxX + LAND_BORDER_THRESHOLD < b.minX ||
            b.maxX + LAND_BORDER_THRESHOLD < a.minX ||
            a.maxY + LAND_BORDER_THRESHOLD < b.minY ||
            b.maxY + LAND_BORDER_THRESHOLD < a.minY
          ) {
            continue;
          }

          let touching = false;
          for (let p = 0; p < a.pts.length && !touching; p++) {
            const ax = a.pts[p][0];
            const ay = a.pts[p][1];
            for (let q = 0; q < b.pts.length; q++) {
              const dx = ax - b.pts[q][0];
              const dy = ay - b.pts[q][1];
              if (dx * dx + dy * dy <= LAND_BORDER_SQ) {
                touching = true;
                break;
              }
            }
          }
          if (touching) {
            addLink(a.id, b.id);
          }
        }
      }
    }
  }

  // 3. Connect strategic naval straits & amphibious crossings so islands & empires are reachable
  const allProvs = Object.values(provinces);
  const MAX_NAVAL_ANCHOR_DIST_SQ = (26 * linearScale) * (26 * linearScale);
  const findNearestProvinceWithin = (pt: Point2D): ProvinceTile | null => {
    let best: ProvinceTile | null = null;
    let bestD = Infinity;
    for (const p of allProvs) {
      const dx = p.center[0] - pt[0];
      const dy = p.center[1] - pt[1];
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best && bestD <= MAX_NAVAL_ANCHOR_DIST_SQ ? best : null;
  };

  for (const [anchorA, anchorB] of NAVAL_CROSSING_ANCHORS) {
    const pA = findNearestProvinceWithin(projectMapLonLat(anchorA[0], anchorA[1], theater, customBounds));
    const pB = findNearestProvinceWithin(projectMapLonLat(anchorB[0], anchorB[1], theater, customBounds));
    if (pA && pB && pA.id !== pB.id) {
      addLink(pA.id, pB.id);
    }
  }

  // 4. Ensure every isolated island province connects to its 2 nearest neighbors
  for (const p of allProvs) {
    if (p.neighbors.length === 0) {
      const nearest = allProvs
        .filter((other) => other.id !== p.id)
        .map((other) => ({
          id: other.id,
          d:
            (other.center[0] - p.center[0]) ** 2 +
            (other.center[1] - p.center[1]) ** 2,
        }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
      for (const n of nearest) addLink(p.id, n.id);
    }
  }

  // 4b. Connect separated island/exclave components within the same nation (e.g. Tasmania-Victoria,
  // Borneo-Malay Peninsula, Ulster-Great Britain, Sicilia/Sardegna-Italia, Hainan-Cina, Hokkaido-Honshu)
  const provsByOwner = new Map<string, ProvinceTile[]>();
  for (const p of allProvs) {
    const list = provsByOwner.get(p.ownerSlug) ?? [];
    list.push(p);
    provsByOwner.set(p.ownerSlug, list);
  }
  const MAX_INTRA_SEA_LINK_SQ = (135 * linearScale) * (135 * linearScale);
  for (const owned of provsByOwner.values()) {
    if (owned.length <= 1) continue;
    const ownedIds = new Set(owned.map((p) => p.id));
    const visited = new Set<string>();
    const components: ProvinceTile[][] = [];
    for (const p of owned) {
      if (visited.has(p.id)) continue;
      const comp: ProvinceTile[] = [];
      const queue = [p];
      visited.add(p.id);
      while (queue.length > 0) {
        const cur = queue.shift()!;
        comp.push(cur);
        for (const nId of cur.neighbors) {
          if (ownedIds.has(nId) && !visited.has(nId)) {
            visited.add(nId);
            queue.push(provinces[nId]);
          }
        }
      }
      components.push(comp);
    }
    if (components.length <= 1) continue;
    // Connect each secondary island/exclave component to its closest sibling in another component
    components.sort((a, b) => b.length - a.length);
    const connected = [...components[0]];
    for (let c = 1; c < components.length; c++) {
      let bestA: ProvinceTile | null = null;
      let bestB: ProvinceTile | null = null;
      let bestD = Infinity;
      for (const a of components[c]) {
        for (const b of connected) {
          const d = (a.center[0] - b.center[0]) ** 2 + (a.center[1] - b.center[1]) ** 2;
          if (d < bestD) {
            bestD = d;
            bestA = a;
            bestB = b;
          }
        }
      }
      if (bestA && bestB && bestD <= MAX_INTRA_SEA_LINK_SQ) {
        addLink(bestA.id, bestB.id);
      }
      connected.push(...components[c]);
    }
  }

  // 5. Compute accurate coastal status (`isCoastal`) for naval fleet & amphibious invasion mechanics
  const STRICTLY_LANDLOCKED_SLUGS = new Set<string>([
    'svizzera',
    'ungheria',
    'cechia',
    'repubblica-ceca',
    'cecoslovacchia',
    'slovacchia',
    'lussemburgo',
    'liechtenstein',
    'andorra',
    'san-marino',
    'citta-del-vaticano',
    'bielorussia',
    'moldavia',
    'serbia',
    'macedonia-del-nord',
    'kosovo',
    'armenia',
    'azerbaigian',
    'kazakistan',
    'uzbekistan',
    'turkmenistan',
    'kirghizistan',
    'tagikistan',
    'mongolia',
    'afghanistan',
    'nepal',
    'bhutan',
    'laos',
    'bolivia',
    'paraguay',
    'mali',
    'niger',
    'ciad',
    'burkina-faso',
    'repubblica-centrafricana',
    'sud-sudan',
    'uganda',
    'ruanda',
    'burundi',
    'zambia',
    'zimbabwe',
    'malawi',
    'botswana',
    'lesotho',
    'eswatini',
    'etiopia',
    'tibet',
    'xinjiang',
    'ma-clique',
    'shanxi',
    'yunnan',
    'cina-comunista',
  ]);
  // In WW2 & Modern, Austria is landlocked (in WW1, Austria-Hungary owns Trieste & Dalmatia!)
  if (era !== 'ww1') {
    STRICTLY_LANDLOCKED_SLUGS.add('austria');
  }

  // Provinces connected via explicit sea straits are guaranteed coastal
  const straitLinkedIds = new Set<string>();
  for (const [anchorA, anchorB] of NAVAL_CROSSING_ANCHORS) {
    const pA = findNearestProvinceWithin(projectMapLonLat(anchorA[0], anchorA[1], theater, customBounds));
    const pB = findNearestProvinceWithin(projectMapLonLat(anchorB[0], anchorB[1], theater, customBounds));
    if (pA && pB && pA.id !== pB.id) {
      straitLinkedIds.add(pA.id);
      straitLinkedIds.add(pB.id);
    }
  }

  // Check geometric boundary exposure: boundary points not touching any other province face sea/coast
  const spatialById = new Map(provSpatial.map((s) => [s.id, s]));
  const coastStamp = new Int32Array(provSpatial.length);

  for (let i = 0; i < provSpatial.length; i++) {
    const sp = provSpatial[i];
    const tile = provinces[sp.id];
    if (!tile) continue;
    if (STRICTLY_LANDLOCKED_SLUGS.has(tile.ownerSlug)) {
      tile.isCoastal = false;
      continue;
    }
    if (straitLinkedIds.has(tile.id) || tile.id.includes('_p')) {
      tile.isCoastal = true;
      continue;
    }

    // Gather spatial data of all nearby provinces via spatial hash grid
    const stamp = i + 1;
    const nearbySp: typeof provSpatial = [];
    const gx0 = Math.floor((sp.minX - COAST_TOL) / GRID_CELL);
    const gx1 = Math.floor((sp.maxX + COAST_TOL) / GRID_CELL);
    const gy0 = Math.floor((sp.minY - COAST_TOL) / GRID_CELL);
    const gy1 = Math.floor((sp.maxY + COAST_TOL) / GRID_CELL);
    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gy = gy0; gy <= gy1; gy++) {
        const bucket = spatialGrid.get(`${gx},${gy}`);
        if (!bucket) continue;
        for (let bIdx = 0; bIdx < bucket.length; bIdx++) {
          const j = bucket[bIdx];
          if (j === i || coastStamp[j] === stamp) continue;
          coastStamp[j] = stamp;
          const other = provSpatial[j];
          if (
            !(
              sp.maxX + COAST_TOL < other.minX ||
              other.maxX + COAST_TOL < sp.minX ||
              sp.maxY + COAST_TOL < other.minY ||
              other.maxY + COAST_TOL < sp.minY
            )
          ) {
            nearbySp.push(other);
          }
        }
      }
    }

    if (nearbySp.length === 0) {
      tile.isCoastal = true;
      continue;
    }

    let exposedCount = 0;
    const totalPts = Math.max(1, sp.pts.length);
    for (let k = 0; k < sp.pts.length; k++) {
      const px = sp.pts[k][0];
      const py = sp.pts[k][1];
      let touchesOther = false;
      for (let m = 0; m < nearbySp.length && !touchesOther; m++) {
        const o = nearbySp[m];
        if (
          px < o.minX - COAST_TOL ||
          px > o.maxX + COAST_TOL ||
          py < o.minY - COAST_TOL ||
          py > o.maxY + COAST_TOL
        ) {
          continue;
        }
        for (let q = 0; q < o.pts.length; q++) {
          const dx = px - o.pts[q][0];
          const dy = py - o.pts[q][1];
          if (dx * dx + dy * dy <= COAST_TOL_SQ) {
            touchesOther = true;
            break;
          }
        }
      }
      if (!touchesOther) exposedCount++;
    }

    tile.isCoastal = exposedCount >= 3 && exposedCount / totalPts >= 0.16;
  }

  // Guarantee non-landlocked coastal nations with >=1 province have at least 1 coastal province
  for (const [ownerSlug, owned] of provsByOwner.entries()) {
    if (STRICTLY_LANDLOCKED_SLUGS.has(ownerSlug) || owned.length === 0) continue;
    if (!owned.some((p) => p.isCoastal)) {
      // Pick the province with the fewest neighbors (typically outer/coastal edge)
      const best = [...owned].sort((a, b) => a.neighbors.length - b.neighbors.length)[0];
      if (best) best.isCoastal = true;
    }
  }
  void spatialById;

  // Keep stateBySlug referenced for future extensions
  void stateBySlug;

  const data: EraWorldMapData = {
    provinces,
    nationOutlinePaths,
    regionOutlinePaths,
    nationCenters,
    backgroundLandPath,
  };
  ERA_MAP_CACHE[cacheKey] = data;
  return data;
}
