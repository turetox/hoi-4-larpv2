import type { ContinentKey, CustomFlagSpec, CustomGeoBounds, CustomNationOverride, ProvinceTile, TheaterId } from './gameTypes';
import type { SubIdeologyId } from './ideologySystem';
import { unprojectMapXYToLonLat } from './worldMapGeometry';

export type EmpireCategory = 'antichita' | 'medioevo_moderna' | 'imperiale';

export interface GeoRectFilter {
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
  /** Optional restriction to specific base owner slugs (e.g. only French Africa / UK / Spain tiles inside box) */
  onlyBaseSlugs?: string[];
}

export interface HistoricalEmpirePreset {
  id: string;
  slug: string;
  name: string;
  officialName: string;
  isoCode: string;
  periodLabel: string;
  category: EmpireCategory;
  leaderName: string;
  capitalLabel: string;
  capitalCoords: [number, number]; // [lon, lat] used to identify core capital province
  mapColor: string;
  subIdeology: SubIdeologyId;
  flag: CustomFlagSpec;
  description: string;
  recommendedContinents: ContinentKey[];
  /** Nations that historically inherit or can naturally proclaim this empire (also shown first in Decisions) */
  recommendedForSlugs: string[];
  /** Whole base nation slugs whose provinces belong to this empire */
  includeSlugs: string[];
  /** Fine-grained geographic zones (grabs historical sub-regions across all 3 eras, e.g. Roman North Africa coast or Southern Spain for Carthage) */
  includeGeoRegions?: GeoRectFilter[];
  /** Optional slugs to explicitly exclude even if inside a geo box */
  excludeSlugs?: string[];
  /** Fraction (0..1) of empire provinces on the current map required to proclaim in normal campaigns */
  formRequiredRatio: number;
  /** Minimum absolute provinces required to proclaim (prevents trivial 1-tile formation in tiny theaters) */
  minProvincesToForm: number;
  bonuses: {
    politicalPower: number;
    stability: number;
    warSupport: number;
    manpowerRateBonus: number;
    civilianFactories: number;
    militaryFactories: number;
    powerBonus: number;
  };
}

export const EMPIRE_CATEGORY_LABELS: Record<EmpireCategory, string> = {
  antichita: 'Antichità Classica',
  medioevo_moderna: 'Medioevo & Età Moderna',
  imperiale: 'Grandi Imperi & Unioni',
};

export const HISTORICAL_EMPIRES: HistoricalEmpirePreset[] = [
  {
    id: 'impero-romano',
    slug: 'impero-romano',
    name: 'Impero Romano',
    officialName: 'Senatus Populusque Romanus · Impero Romano',
    isoCode: 'ROM',
    periodLabel: '27 a.C. – 476 d.C.',
    category: 'antichita',
    leaderName: 'Cesare Augusto',
    capitalLabel: 'Roma (Lazio)',
    capitalCoords: [12.5, 41.9],
    mapColor: '#9B1C31',
    subIdeology: 'monarchia_assoluta',
    flag: {
      pattern: 'solid_disc',
      primaryColor: '#8B1122',
      secondaryColor: '#9B1C31',
      tertiaryColor: '#D4AF37',
      emblem: 'eagle',
      emblemColor: '#EAB308',
    },
    description:
      'Ricostruisci l’Impero di Traiano sul Mare Nostrum: Italia, Gallia (Francia), Hispania, Britannia meridionale, Balcani, Grecia, Anatolia, Levante, Egitto e tutta la fascia costiera del Nord Africa.',
    recommendedContinents: ['europa_eurasia', 'africa', 'medio_oriente'],
    recommendedForSlugs: ['italia', 'san-marino', 'citta-del-vaticano', 'grecia', 'romania', 'francia', 'spagna'],
    includeSlugs: [
      'italia',
      'san-marino',
      'citta-del-vaticano',
      'monaco',
      'malta',
      'francia',
      'andorra',
      'spagna',
      'portogallo',
      'belgio',
      'lussemburgo',
      'svizzera',
      'liechtenstein',
      'austria',
      'slovenia',
      'croazia',
      'bosnia-ed-erzegovina',
      'serbia',
      'montenegro',
      'kosovo',
      'macedonia-del-nord',
      'albania',
      'grecia',
      'bulgaria',
      'romania',
      'ungheria',
      'jugoslavia',
      'turchia',
      'cipro',
      'siria',
      'mandato-di-siria',
      'libano',
      'israele',
      'palestina',
      'mandato-di-palestina',
      'giordania',
      'transgiordania',
      'tunisia',
    ],
    includeGeoRegions: [
      // Britannia Romana (Inghilterra & Galles, esclusa Scozia e Irlanda)
      { minLon: -6.2, maxLon: 2.2, minLat: 49.8, maxLat: 55.4, onlyBaseSlugs: ['regno-unito'] },
      // Germania Romana (Renania & Baviera / Rezia)
      { minLon: 5.5, maxLon: 13.5, minLat: 47.0, maxLat: 51.4, onlyBaseSlugs: ['germania', 'paesi-bassi'] },
      // Nord Africa Mediterraneo (Mauretania, Numidia, Africa Proconsularis, Tripolitania, Cirenaica)
      {
        minLon: -10.5,
        maxLon: 25.2,
        minLat: 27.8,
        maxLat: 37.6,
        onlyBaseSlugs: ['marocco', 'algeria', 'tunisia', 'libia', 'africa-francese', 'africa-italiana'],
      },
      // Egitto Romano (Delta del Nilo & Alto Egitto, escluso Sudan)
      { minLon: 24.8, maxLon: 35.8, minLat: 22.0, maxLat: 32.0, onlyBaseSlugs: ['egitto', 'egitto-britannico'] },
    ],
    excludeSlugs: ['guyana-francese', 'madagascar'],
    formRequiredRatio: 0.65,
    minProvincesToForm: 18,
    bonuses: {
      politicalPower: 250,
      stability: 14,
      warSupport: 16,
      manpowerRateBonus: 0.025,
      civilianFactories: 8,
      militaryFactories: 8,
      powerBonus: 14,
    },
  },
  {
    id: 'impero-cartagine',
    slug: 'impero-cartagine',
    name: 'Impero di Cartagine',
    officialName: 'Repubblica Imperiale di Cartagine (Qart-Ḥadašt)',
    isoCode: 'CAR',
    periodLabel: '814 a.C. – 146 a.C.',
    category: 'antichita',
    leaderName: 'Annibale Barca',
    capitalLabel: 'Cartagine (Tunisi)',
    capitalCoords: [9.6, 34.8],
    mapColor: '#7E22CE',
    subIdeology: 'militarismo_imperiale',
    flag: {
      pattern: 'bicolor_h',
      primaryColor: '#581C87',
      secondaryColor: '#7E22CE',
      tertiaryColor: '#EAB308',
      emblem: 'crescent',
      emblemColor: '#EAB308',
    },
    description:
      'La potenza talassocratica fenicio-punica del Mediterraneo Occidentale: Cartagine (Tunisia), coste del Maghreb e Tripolitania, Sicilia, Sardegna, Corsica e la Spagna meridionale dei Barcidi.',
    recommendedContinents: ['europa_eurasia', 'africa'],
    recommendedForSlugs: ['tunisia', 'africa-francese', 'algeria', 'marocco', 'libia', 'spagna', 'malta'],
    includeSlugs: ['tunisia', 'malta'],
    includeGeoRegions: [
      // Coste del Maghreb & Tripolitania (Tunisia, Algeria Nord, Marocco, Tripolitania)
      {
        minLon: -10.5,
        maxLon: 17.5,
        minLat: 27.8,
        maxLat: 37.6,
        onlyBaseSlugs: ['tunisia', 'algeria', 'marocco', 'libia', 'africa-francese', 'africa-italiana'],
      },
      // Sicilia, Sardegna & Corsica
      { minLon: 7.5, maxLon: 16.0, minLat: 36.2, maxLat: 43.2, onlyBaseSlugs: ['italia', 'francia'] },
      // Iberia Punica (Andalusia, Murcia, Levante, Portogallo Sud)
      { minLon: -9.8, maxLon: 4.5, minLat: 35.8, maxLat: 40.8, onlyBaseSlugs: ['spagna', 'portogallo'] },
    ],
    formRequiredRatio: 0.65,
    minProvincesToForm: 6,
    bonuses: {
      politicalPower: 180,
      stability: 10,
      warSupport: 15,
      manpowerRateBonus: 0.02,
      civilianFactories: 6,
      militaryFactories: 5,
      powerBonus: 11,
    },
  },
  {
    id: 'impero-bizantino',
    slug: 'impero-bizantino',
    name: 'Impero Bizantino',
    officialName: 'Basileía Rhōmaíōn · Impero Romano d’Oriente',
    isoCode: 'BYZ',
    periodLabel: '330 – 1453',
    category: 'medioevo_moderna',
    leaderName: 'Basileus Giustiniano',
    capitalLabel: 'Costantinopoli (Istanbul)',
    capitalCoords: [28.9, 41.0],
    mapColor: '#6D28D9',
    subIdeology: 'teocrazia_ortodossa',
    flag: {
      pattern: 'centered_cross',
      primaryColor: '#7F1D1D',
      secondaryColor: '#EAB308',
      tertiaryColor: '#7F1D1D',
      emblem: 'eagle',
      emblemColor: '#EAB308',
    },
    description:
      'L’Impero Romano d’Oriente al suo apogeo: Costantinopoli, Grecia, tutta l’Anatolia, Balcani, Cipro, Levante, Egitto e l’Italia meridionale e insulare.',
    recommendedContinents: ['europa_eurasia', 'medio_oriente', 'africa'],
    recommendedForSlugs: ['grecia', 'cipro', 'bulgaria', 'serbia', 'jugoslavia', 'turchia', 'italia'],
    includeSlugs: [
      'grecia',
      'turchia',
      'cipro',
      'bulgaria',
      'macedonia-del-nord',
      'albania',
      'serbia',
      'montenegro',
      'kosovo',
      'siria',
      'mandato-di-siria',
      'libano',
      'israele',
      'palestina',
      'mandato-di-palestina',
      'giordania',
      'transgiordania',
      'armenia',
    ],
    includeGeoRegions: [
      // Italia Meridionale & Sicilia (Esarcato & Mezzogiorno)
      { minLon: 12.0, maxLon: 18.8, minLat: 36.4, maxLat: 41.6, onlyBaseSlugs: ['italia'] },
      // Egitto Bizantino
      { minLon: 24.8, maxLon: 35.8, minLat: 22.0, maxLat: 32.0, onlyBaseSlugs: ['egitto', 'egitto-britannico'] },
      // Cirenaica
      { minLon: 19.0, maxLon: 25.2, minLat: 28.0, maxLat: 33.5, onlyBaseSlugs: ['libia', 'africa-italiana'] },
    ],
    formRequiredRatio: 0.65,
    minProvincesToForm: 10,
    bonuses: {
      politicalPower: 200,
      stability: 12,
      warSupport: 14,
      manpowerRateBonus: 0.02,
      civilianFactories: 6,
      militaryFactories: 6,
      powerBonus: 12,
    },
  },
  {
    id: 'impero-ottomano',
    slug: 'impero-ottomano',
    name: 'Impero Ottomano',
    officialName: 'Sublime Porta · Impero Ottomano',
    isoCode: 'OTT',
    periodLabel: '1299 – 1922',
    category: 'medioevo_moderna',
    leaderName: 'Sultano Solimano',
    capitalLabel: 'Costantinopoli (Istanbul)',
    capitalCoords: [28.9, 41.0],
    mapColor: '#15803D',
    subIdeology: 'teocrazia_islamica_sunnita',
    flag: {
      pattern: 'solid_disc',
      primaryColor: '#B91C1C',
      secondaryColor: '#B91C1C',
      tertiaryColor: '#F8FAFC',
      emblem: 'crescent',
      emblemColor: '#F8FAFC',
    },
    description:
      'La Sublime Porta al culmine della sua estensione: Anatolia, Balcani fino all’Ungheria, Mesopotamia, Levante, Hijaz, Egitto e le reggenze barbaresche del Nord Africa.',
    recommendedContinents: ['europa_eurasia', 'medio_oriente', 'africa'],
    recommendedForSlugs: ['turchia', 'azerbaigian', 'siria', 'iraq', 'egitto'],
    includeSlugs: [
      'turchia',
      'grecia',
      'bulgaria',
      'macedonia-del-nord',
      'albania',
      'serbia',
      'bosnia-ed-erzegovina',
      'montenegro',
      'kosovo',
      'romania',
      'ungheria',
      'jugoslavia',
      'cipro',
      'siria',
      'mandato-di-siria',
      'libano',
      'israele',
      'palestina',
      'mandato-di-palestina',
      'giordania',
      'transgiordania',
      'iraq',
      'kuwait',
      'tunisia',
    ],
    includeGeoRegions: [
      { minLon: 24.8, maxLon: 35.8, minLat: 22.0, maxLat: 32.0, onlyBaseSlugs: ['egitto', 'egitto-britannico'] },
      { minLon: 10.5, maxLon: 25.2, minLat: 24.0, maxLat: 33.5, onlyBaseSlugs: ['libia', 'africa-italiana'] },
      { minLon: 35.0, maxLon: 44.5, minLat: 13.0, maxLat: 29.5, onlyBaseSlugs: ['arabia-saudita', 'yemen', 'protettorati-del-golfo'] },
      { minLon: -1.5, maxLon: 11.5, minLat: 32.0, maxLat: 37.5, onlyBaseSlugs: ['algeria', 'africa-francese'] },
    ],
    formRequiredRatio: 0.65,
    minProvincesToForm: 12,
    bonuses: {
      politicalPower: 210,
      stability: 12,
      warSupport: 15,
      manpowerRateBonus: 0.022,
      civilianFactories: 6,
      militaryFactories: 7,
      powerBonus: 12,
    },
  },
  {
    id: 'impero-macedone',
    slug: 'impero-macedone',
    name: 'Impero Macedone',
    officialName: 'Regno Ellenistico di Alessandro Magno',
    isoCode: 'MAC',
    periodLabel: '336 – 323 a.C.',
    category: 'antichita',
    leaderName: 'Alessandro III il Grande',
    capitalLabel: 'Pella / Babilonia',
    capitalCoords: [22.9, 40.6],
    mapColor: '#0284C7',
    subIdeology: 'monarchia_assoluta',
    flag: {
      pattern: 'solid_disc',
      primaryColor: '#0C4A6E',
      secondaryColor: '#0284C7',
      tertiaryColor: '#EAB308',
      emblem: 'sun',
      emblemColor: '#EAB308',
    },
    description:
      'Le conquiste di Alessandro Magno dall’Egeo fino al fiume Indo: Grecia, Macedonia, Tracia, Anatolia, Levante, Egitto, Mesopotamia, Persia, Battriana e Punjab.',
    recommendedContinents: ['europa_eurasia', 'medio_oriente', 'asia', 'africa'],
    recommendedForSlugs: ['grecia', 'macedonia-del-nord', 'bulgaria', 'cipro'],
    includeSlugs: [
      'grecia',
      'macedonia-del-nord',
      'bulgaria',
      'albania',
      'turchia',
      'cipro',
      'siria',
      'mandato-di-siria',
      'libano',
      'israele',
      'palestina',
      'mandato-di-palestina',
      'giordania',
      'transgiordania',
      'iraq',
      'kuwait',
      'iran',
      'afghanistan',
      'pakistan',
      'tagikistan',
      'uzbekistan',
      'turkmenistan',
    ],
    includeGeoRegions: [
      { minLon: 24.8, maxLon: 35.8, minLat: 22.0, maxLat: 32.0, onlyBaseSlugs: ['egitto', 'egitto-britannico'] },
      { minLon: 62.0, maxLon: 76.5, minLat: 24.0, maxLat: 36.5, onlyBaseSlugs: ['raj-britannico'] },
    ],
    formRequiredRatio: 0.62,
    minProvincesToForm: 12,
    bonuses: {
      politicalPower: 220,
      stability: 10,
      warSupport: 18,
      manpowerRateBonus: 0.025,
      civilianFactories: 6,
      militaryFactories: 8,
      powerBonus: 13,
    },
  },
  {
    id: 'impero-persiano',
    slug: 'impero-persiano',
    name: 'Impero Persiano',
    officialName: 'Impero Achemenide dei Re dei Re',
    isoCode: 'PER',
    periodLabel: '550 – 330 a.C.',
    category: 'antichita',
    leaderName: 'Ciro il Grande',
    capitalLabel: 'Persepoli / Teheran',
    capitalCoords: [52.9, 30.0],
    mapColor: '#D97706',
    subIdeology: 'monarchia_assoluta',
    flag: {
      pattern: 'tricolor_h',
      primaryColor: '#15803D',
      secondaryColor: '#F8FAFC',
      tertiaryColor: '#B91C1C',
      emblem: 'sun',
      emblemColor: '#EAB308',
    },
    description:
      'Il grande Impero Achemenide di Ciro e Dario: Altopiano Iranico, Mesopotamia, Anatolia, Caucaso, Levante, Egitto, Battriana e Valle dell’Indo.',
    recommendedContinents: ['medio_oriente', 'asia', 'europa_eurasia'],
    recommendedForSlugs: ['iran', 'afghanistan', 'tagikistan', 'azerbaigian'],
    includeSlugs: [
      'iran',
      'iraq',
      'kuwait',
      'turchia',
      'siria',
      'mandato-di-siria',
      'libano',
      'israele',
      'palestina',
      'mandato-di-palestina',
      'giordania',
      'transgiordania',
      'armenia',
      'azerbaigian',
      'georgia',
      'afghanistan',
      'pakistan',
      'turkmenistan',
      'uzbekistan',
      'tagikistan',
      'cipro',
    ],
    includeGeoRegions: [
      { minLon: 24.8, maxLon: 35.8, minLat: 22.0, maxLat: 32.0, onlyBaseSlugs: ['egitto', 'egitto-britannico'] },
      { minLon: 62.0, maxLon: 75.5, minLat: 24.0, maxLat: 36.0, onlyBaseSlugs: ['raj-britannico'] },
    ],
    formRequiredRatio: 0.65,
    minProvincesToForm: 10,
    bonuses: {
      politicalPower: 200,
      stability: 12,
      warSupport: 14,
      manpowerRateBonus: 0.022,
      civilianFactories: 7,
      militaryFactories: 6,
      powerBonus: 12,
    },
  },
  {
    id: 'impero-mongolo',
    slug: 'impero-mongolo',
    name: 'Impero Mongolo',
    officialName: 'Grande Khanato dell’Impero Mongolo (Yekhe Mongol Ulus)',
    isoCode: 'MGL',
    periodLabel: '1206 – 1368',
    category: 'medioevo_moderna',
    leaderName: 'Gengis Khan',
    capitalLabel: 'Karakorum (Ulan Bator)',
    capitalCoords: [105.5, 47.8],
    mapColor: '#0369A1',
    subIdeology: 'militarismo_imperiale',
    flag: {
      pattern: 'bicolor_v',
      primaryColor: '#0369A1',
      secondaryColor: '#B91C1C',
      tertiaryColor: '#EAB308',
      emblem: 'sun',
      emblemColor: '#EAB308',
    },
    description:
      'Il più vasto impero contiguo della storia: dalle steppe della Mongolia fino a tutta la Cina, Corea, Asia Centrale, Persia, Caucaso, Rus’ di Kiev e Russia europea.',
    recommendedContinents: ['asia', 'europa_eurasia', 'medio_oriente'],
    recommendedForSlugs: ['mongolia', 'kazakistan', 'uzbekistan', 'kirghizistan', 'cina', 'russia'],
    includeSlugs: [
      'mongolia',
      'cina',
      'cina-comunista',
      'manciukuo',
      'tibet',
      'sinkiang',
      'xibei-san-ma',
      'shanxi',
      'yunnan',
      'guangxi',
      'corea-del-nord',
      'corea-del-sud',
      'corea-giapponese',
      'kazakistan',
      'uzbekistan',
      'turkmenistan',
      'kirghizistan',
      'tagikistan',
      'iran',
      'iraq',
      'afghanistan',
      'azerbaigian',
      'armenia',
      'georgia',
      'ucraina',
      'bielorussia',
    ],
    includeGeoRegions: [
      // Russia dell'Orda d'Oro e Siberia meridionale (fino a 62°N)
      { minLon: 28.0, maxLon: 140.0, minLat: 42.0, maxLat: 62.5, onlyBaseSlugs: ['russia'] },
    ],
    formRequiredRatio: 0.6,
    minProvincesToForm: 15,
    bonuses: {
      politicalPower: 240,
      stability: 10,
      warSupport: 20,
      manpowerRateBonus: 0.03,
      civilianFactories: 6,
      militaryFactories: 9,
      powerBonus: 15,
    },
  },
  {
    id: 'sacro-romano-impero',
    slug: 'sacro-romano-impero',
    name: 'Sacro Romano Impero',
    officialName: 'Sacrum Romanum Imperium Nationis Germanicae',
    isoCode: 'HRE',
    periodLabel: '962 – 1806',
    category: 'medioevo_moderna',
    leaderName: 'Imperatore Federico Barbarossa',
    capitalLabel: 'Aquisgrana / Vienna',
    capitalCoords: [11.5, 49.5],
    mapColor: '#CA8A04',
    subIdeology: 'monarchia_assoluta',
    flag: {
      pattern: 'solid_disc',
      primaryColor: '#EAB308',
      secondaryColor: '#EAB308',
      tertiaryColor: '#111827',
      emblem: 'eagle',
      emblemColor: '#111827',
    },
    description:
      'Il cuore imperiale dell’Europa Centrale: Germania, Austria, Boemia/Cechia, Paesi Bassi, Belgio, Lussemburgo, Svizzera, Slovenia e l’Italia Settentrionale.',
    recommendedContinents: ['europa_eurasia'],
    recommendedForSlugs: ['germania', 'austria', 'repubblica-ceca', 'cecoslovacchia', 'svizzera', 'paesi-bassi', 'lussemburgo'],
    includeSlugs: [
      'germania',
      'austria',
      'repubblica-ceca',
      'cecoslovacchia',
      'svizzera',
      'liechtenstein',
      'paesi-bassi',
      'belgio',
      'lussemburgo',
      'slovenia',
    ],
    includeGeoRegions: [
      // Regno d'Italia Settentrionale (Piemonte, Lombardia, Veneto, Toscana)
      { minLon: 6.5, maxLon: 14.0, minLat: 42.8, maxLat: 47.2, onlyBaseSlugs: ['italia'] },
      // Alsazia-Lorena & Borgogna
      { minLon: 4.5, maxLon: 8.5, minLat: 45.5, maxLat: 49.5, onlyBaseSlugs: ['francia'] },
    ],
    formRequiredRatio: 0.68,
    minProvincesToForm: 10,
    bonuses: {
      politicalPower: 200,
      stability: 12,
      warSupport: 12,
      manpowerRateBonus: 0.02,
      civilianFactories: 8,
      militaryFactories: 6,
      powerBonus: 12,
    },
  },
  {
    id: 'impero-napoleonico',
    slug: 'impero-napoleonico',
    name: 'Primo Impero Francese',
    officialName: 'Empire Français · Grande Armée di Napoleone',
    isoCode: 'EMP',
    periodLabel: '1804 – 1815',
    category: 'imperiale',
    leaderName: 'Napoleone Bonaparte',
    capitalLabel: 'Parigi',
    capitalCoords: [2.35, 48.85],
    mapColor: '#1D4ED8',
    subIdeology: 'militarismo_imperiale',
    flag: {
      pattern: 'tricolor_v',
      primaryColor: '#1D4ED8',
      secondaryColor: '#F8FAFC',
      tertiaryColor: '#B91C1C',
      emblem: 'eagle',
      emblemColor: '#EAB308',
    },
    description:
      'L’egemonia continentale di Napoleone: Francia, Belgio, Olanda, Svizzera, Confederazione del Reno (Germania Occ.), Italia, Spagna, Province Illiriche e Ducato di Varsavia.',
    recommendedContinents: ['europa_eurasia'],
    recommendedForSlugs: ['francia', 'belgio', 'lussemburgo', 'monaco'],
    includeSlugs: [
      'francia',
      'belgio',
      'paesi-bassi',
      'lussemburgo',
      'svizzera',
      'monaco',
      'andorra',
      'spagna',
      'italia',
      'slovenia',
      'croazia',
      'polonia',
    ],
    includeGeoRegions: [
      // Confederazione del Reno (Germania Occidentale e Centrale)
      { minLon: 5.8, maxLon: 12.6, minLat: 47.2, maxLat: 54.0, onlyBaseSlugs: ['germania'] },
    ],
    excludeSlugs: ['guyana-francese'],
    formRequiredRatio: 0.65,
    minProvincesToForm: 12,
    bonuses: {
      politicalPower: 220,
      stability: 10,
      warSupport: 18,
      manpowerRateBonus: 0.025,
      civilianFactories: 7,
      militaryFactories: 8,
      powerBonus: 13,
    },
  },
  {
    id: 'impero-austro-ungarico',
    slug: 'impero-austro-ungarico',
    name: 'Impero Austro-Ungarico',
    officialName: 'Duplice Monarchia d’Austria-Ungheria',
    isoCode: 'AUH',
    periodLabel: '1867 – 1918',
    category: 'imperiale',
    leaderName: 'Francesco Giuseppe d’Asburgo',
    capitalLabel: 'Vienna & Budapest',
    capitalCoords: [16.37, 48.2],
    mapColor: '#B45309',
    subIdeology: 'monarchia_costituzionale',
    flag: {
      pattern: 'bicolor_h',
      primaryColor: '#111827',
      secondaryColor: '#EAB308',
      tertiaryColor: '#B91C1C',
      emblem: 'crown',
      emblemColor: '#F8FAFC',
    },
    description:
      'La Duplice Monarchia asburgica nel bacino danubiano: Austria, Ungheria, Boemia, Slovacchia, Croazia, Slovenia, Bosnia ed Erzegovina e Transilvania.',
    recommendedContinents: ['europa_eurasia'],
    recommendedForSlugs: ['austria', 'ungheria', 'repubblica-ceca', 'slovacchia', 'cecoslovacchia', 'croazia', 'slovenia'],
    includeSlugs: [
      'austria',
      'ungheria',
      'repubblica-ceca',
      'slovacchia',
      'cecoslovacchia',
      'slovenia',
      'croazia',
      'bosnia-ed-erzegovina',
    ],
    includeGeoRegions: [
      // Transilvania (Romania Nord-Ovest)
      { minLon: 20.5, maxLon: 26.2, minLat: 45.2, maxLat: 48.3, onlyBaseSlugs: ['romania'] },
    ],
    formRequiredRatio: 0.7,
    minProvincesToForm: 7,
    bonuses: {
      politicalPower: 180,
      stability: 12,
      warSupport: 12,
      manpowerRateBonus: 0.02,
      civilianFactories: 6,
      militaryFactories: 5,
      powerBonus: 10,
    },
  },
  {
    id: 'impero-spagnolo',
    slug: 'impero-spagnolo',
    name: 'Impero Spagnolo',
    officialName: 'Monarchia Hispanica · L’Impero su cui non tramonta mai il Sole',
    isoCode: 'HIS',
    periodLabel: '1492 – 1898',
    category: 'imperiale',
    leaderName: 'Carlo V / Filippo II',
    capitalLabel: 'Madrid',
    capitalCoords: [-3.7, 40.4],
    mapColor: '#D97706',
    subIdeology: 'monarchia_assoluta',
    flag: {
      pattern: 'saltire',
      primaryColor: '#F8FAFC',
      secondaryColor: '#B91C1C',
      tertiaryColor: '#EAB308',
      emblem: 'crown',
      emblemColor: '#EAB308',
    },
    description:
      'I vicereami della Corona Spagnola (con Unione Iberica): Spagna, Portogallo, Italia Meridionale, Nuova Spagna (Messico e Centro America), Cuba, Nuova Granada, Perù, Río de la Plata e Filippine.',
    recommendedContinents: ['europa_eurasia', 'nord_america', 'sud_america', 'asia'],
    recommendedForSlugs: ['spagna', 'portogallo', 'messico', 'peru', 'colombia', 'argentina', 'cuba'],
    includeSlugs: [
      'spagna',
      'portogallo',
      'andorra',
      'messico',
      'guatemala',
      'el-salvador',
      'honduras',
      'nicaragua',
      'costa-rica',
      'panama',
      'cuba',
      'repubblica-dominicana',
      'colombia',
      'venezuela',
      'ecuador',
      'peru',
      'bolivia',
      'cile',
      'argentina',
      'paraguay',
      'uruguay',
      'filippine',
      'africa-spagnola',
    ],
    includeGeoRegions: [
      // Regno di Napoli, Sicilia & Sardegna
      { minLon: 7.8, maxLon: 18.8, minLat: 36.4, maxLat: 41.8, onlyBaseSlugs: ['italia'] },
    ],
    formRequiredRatio: 0.6,
    minProvincesToForm: 10,
    bonuses: {
      politicalPower: 220,
      stability: 11,
      warSupport: 14,
      manpowerRateBonus: 0.022,
      civilianFactories: 7,
      militaryFactories: 6,
      powerBonus: 13,
    },
  },
  {
    id: 'califfato-omayyade',
    slug: 'califfato-omayyade',
    name: 'Califfato Omayyade',
    officialName: 'Grande Califfato Omayyade di Damasco & Al-Andalus',
    isoCode: 'UMA',
    periodLabel: '661 – 750',
    category: 'medioevo_moderna',
    leaderName: 'Califfo Al-Walid',
    capitalLabel: 'Damasco',
    capitalCoords: [36.3, 33.5],
    mapColor: '#059669',
    subIdeology: 'teocrazia_islamica_sunnita',
    flag: {
      pattern: 'bicolor_h',
      primaryColor: '#F8FAFC',
      secondaryColor: '#065F46',
      tertiaryColor: '#EAB308',
      emblem: 'crescent',
      emblemColor: '#EAB308',
    },
    description:
      'Da Al-Andalus (Spagna e Portogallo) attraverso tutto il Nord Africa, l’Egitto, la Penisola Arabica e il Levante fino alla Persia e alla Valle dell’Indo.',
    recommendedContinents: ['medio_oriente', 'africa', 'europa_eurasia'],
    recommendedForSlugs: ['siria', 'mandato-di-siria', 'arabia-saudita', 'egitto', 'marocco', 'iraq', 'giordania', 'tunisia'],
    includeSlugs: [
      'siria',
      'mandato-di-siria',
      'libano',
      'israele',
      'palestina',
      'mandato-di-palestina',
      'giordania',
      'transgiordania',
      'iraq',
      'kuwait',
      'arabia-saudita',
      'yemen',
      'oman',
      'emirati-arabi-uniti',
      'qatar',
      'bahrain',
      'protettorati-del-golfo',
      'tunisia',
      'spagna',
      'portogallo',
      'iran',
      'afghanistan',
      'pakistan',
    ],
    includeGeoRegions: [
      {
        minLon: -14.0,
        maxLon: 35.8,
        minLat: 22.0,
        maxLat: 37.5,
        onlyBaseSlugs: ['marocco', 'algeria', 'libia', 'egitto', 'africa-francese', 'africa-italiana', 'egitto-britannico'],
      },
    ],
    formRequiredRatio: 0.62,
    minProvincesToForm: 14,
    bonuses: {
      politicalPower: 220,
      stability: 12,
      warSupport: 16,
      manpowerRateBonus: 0.025,
      civilianFactories: 6,
      militaryFactories: 7,
      powerBonus: 13,
    },
  },
  {
    id: 'polonia-lituania',
    slug: 'polonia-lituania',
    name: 'Confederazione Polacco-Lituana',
    officialName: 'Rzeczpospolita · Confederazione delle Due Nazioni',
    isoCode: 'PLC',
    periodLabel: '1569 – 1795',
    category: 'medioevo_moderna',
    leaderName: 'Giovanni III Sobieski',
    capitalLabel: 'Varsavia & Vilnius',
    capitalCoords: [21.0, 52.2],
    mapColor: '#BE123C',
    subIdeology: 'monarchia_costituzionale',
    flag: {
      pattern: 'tricolor_h',
      primaryColor: '#B91C1C',
      secondaryColor: '#F8FAFC',
      tertiaryColor: '#B91C1C',
      emblem: 'eagle',
      emblemColor: '#EAB308',
    },
    description:
      'La grande Repubblica delle Due Nazioni tra Mar Baltico e Mar Nero: Polonia, Lituania, Bielorussia, Ucraina e Livonia (Lettonia/Estonia).',
    recommendedContinents: ['europa_eurasia'],
    recommendedForSlugs: ['polonia', 'lituania', 'bielorussia', 'ucraina'],
    includeSlugs: ['polonia', 'lituania', 'bielorussia', 'ucraina', 'lettonia', 'estonia'],
    formRequiredRatio: 0.7,
    minProvincesToForm: 7,
    bonuses: {
      politicalPower: 180,
      stability: 12,
      warSupport: 15,
      manpowerRateBonus: 0.022,
      civilianFactories: 5,
      militaryFactories: 6,
      powerBonus: 11,
    },
  },
  {
    id: 'unione-di-kalmar',
    slug: 'unione-di-kalmar',
    name: 'Unione di Kalmar',
    officialName: 'Unione Nordica dei Tre Regni di Kalmar',
    isoCode: 'KAL',
    periodLabel: '1397 – 1523',
    category: 'medioevo_moderna',
    leaderName: 'Regina Margherita I',
    capitalLabel: 'Copenaghen / Stoccolma',
    capitalCoords: [12.5, 55.7],
    mapColor: '#E11D48',
    subIdeology: 'monarchia_costituzionale',
    flag: {
      pattern: 'nordic_cross',
      primaryColor: '#EAB308',
      secondaryColor: '#B91C1C',
      tertiaryColor: '#EAB308',
      emblem: 'crown',
      emblemColor: '#F8FAFC',
    },
    description:
      'L’unificazione dell’intera Scandinavia e del Baltico settentrionale sotto un’unica corona: Danimarca, Svezia, Norvegia, Finlandia e Islanda.',
    recommendedContinents: ['europa_eurasia'],
    recommendedForSlugs: ['danimarca', 'svezia', 'norvegia', 'finlandia', 'islanda'],
    includeSlugs: ['danimarca', 'svezia', 'norvegia', 'finlandia', 'islanda'],
    formRequiredRatio: 0.7,
    minProvincesToForm: 6,
    bonuses: {
      politicalPower: 170,
      stability: 14,
      warSupport: 10,
      manpowerRateBonus: 0.02,
      civilianFactories: 6,
      militaryFactories: 5,
      powerBonus: 10,
    },
  },
  {
    id: 'impero-qing',
    slug: 'impero-qing',
    name: 'Grande Impero Qing',
    officialName: 'Impero del Grande Qing · Celeste Impero',
    isoCode: 'QNG',
    periodLabel: '1644 – 1912',
    category: 'imperiale',
    leaderName: 'Imperatore Kangxi / Puyi',
    capitalLabel: 'Pechino',
    capitalCoords: [116.4, 39.9],
    mapColor: '#D4A017',
    subIdeology: 'monarchia_assoluta',
    flag: {
      pattern: 'solid_disc',
      primaryColor: '#EAB308',
      secondaryColor: '#B91C1C',
      tertiaryColor: '#1D4ED8',
      emblem: 'sun',
      emblemColor: '#F8FAFC',
    },
    description:
      'Riunifica l’intero Celeste Impero: tutte le regioni cinesi (Manciuria, Cina propria, Tibet, Sinkiang), la Mongolia esterna e Taiwan.',
    recommendedContinents: ['asia'],
    recommendedForSlugs: ['cina', 'manciukuo', 'cina-comunista', 'shanxi', 'guangxi', 'yunnan', 'xibei-san-ma', 'sinkiang', 'tibet', 'taiwan', 'mongolia'],
    includeSlugs: [
      'cina',
      'cina-comunista',
      'manciukuo',
      'tibet',
      'sinkiang',
      'xibei-san-ma',
      'shanxi',
      'yunnan',
      'guangxi',
      'mongolia',
      'taiwan',
    ],
    formRequiredRatio: 0.7,
    minProvincesToForm: 12,
    bonuses: {
      politicalPower: 220,
      stability: 14,
      warSupport: 14,
      manpowerRateBonus: 0.025,
      civilianFactories: 8,
      militaryFactories: 7,
      powerBonus: 14,
    },
  },
  {
    id: 'gran-colombia',
    slug: 'gran-colombia',
    name: 'Gran Colombia',
    officialName: 'República de la Gran Colombia di Bolívar',
    isoCode: 'GCO',
    periodLabel: '1819 – 1831',
    category: 'imperiale',
    leaderName: 'Simón Bolívar',
    capitalLabel: 'Bogotá',
    capitalCoords: [-74.1, 4.7],
    mapColor: '#EAB308',
    subIdeology: 'democrazia_presidenziale',
    flag: {
      pattern: 'tricolor_h',
      primaryColor: '#EAB308',
      secondaryColor: '#1D4ED8',
      tertiaryColor: '#B91C1C',
      emblem: 'star',
      emblemColor: '#F8FAFC',
    },
    description:
      'La federazione bolivariana delle Ande settentrionali e dei Caraibi: Colombia, Venezuela, Ecuador e Panama.',
    recommendedContinents: ['sud_america'],
    recommendedForSlugs: ['colombia', 'venezuela', 'ecuador', 'panama'],
    includeSlugs: ['colombia', 'venezuela', 'ecuador', 'panama'],
    formRequiredRatio: 0.72,
    minProvincesToForm: 5,
    bonuses: {
      politicalPower: 170,
      stability: 12,
      warSupport: 12,
      manpowerRateBonus: 0.02,
      civilianFactories: 5,
      militaryFactories: 5,
      powerBonus: 10,
    },
  },
  {
    id: 'impero-inca',
    slug: 'impero-inca',
    name: 'Impero Inca',
    officialName: 'Tawantinsuyu · Impero dei Quattro Regni del Sole',
    isoCode: 'INC',
    periodLabel: '1438 – 1533',
    category: 'medioevo_moderna',
    leaderName: 'Sapa Inca Pachacútec',
    capitalLabel: 'Cusco',
    capitalCoords: [-72.0, -13.5],
    mapColor: '#EA580C',
    subIdeology: 'monarchia_assoluta',
    flag: {
      pattern: 'tricolor_h',
      primaryColor: '#B91C1C',
      secondaryColor: '#EAB308',
      tertiaryColor: '#0284C7',
      emblem: 'sun',
      emblemColor: '#EAB308',
    },
    description:
      'L’impero andino del Tawantinsuyu lungo l’intera Cordigliera: Perù, Bolivia, Ecuador, Cile settentrionale e centrale e Argentina andina.',
    recommendedContinents: ['sud_america'],
    recommendedForSlugs: ['peru', 'bolivia', 'ecuador', 'cile'],
    includeSlugs: ['peru', 'bolivia', 'ecuador'],
    includeGeoRegions: [
      { minLon: -75.0, maxLon: -64.0, minLat: -39.0, maxLat: -17.0, onlyBaseSlugs: ['cile', 'argentina'] },
    ],
    formRequiredRatio: 0.68,
    minProvincesToForm: 6,
    bonuses: {
      politicalPower: 180,
      stability: 12,
      warSupport: 14,
      manpowerRateBonus: 0.022,
      civilianFactories: 5,
      militaryFactories: 5,
      powerBonus: 11,
    },
  },
  {
    id: 'impero-azteco',
    slug: 'impero-azteco',
    name: 'Impero Azteco',
    officialName: 'Ēxcān Tlahtōlōyān · Triplice Alleanza di Tenochtitlán',
    isoCode: 'AZT',
    periodLabel: '1428 – 1521',
    category: 'medioevo_moderna',
    leaderName: 'Tlatoani Moctezuma',
    capitalLabel: 'Tenochtitlán (Città del Messico)',
    capitalCoords: [-99.1, 19.4],
    mapColor: '#16A34A',
    subIdeology: 'militarismo_imperiale',
    flag: {
      pattern: 'bicolor_v',
      primaryColor: '#15803D',
      secondaryColor: '#B91C1C',
      tertiaryColor: '#EAB308',
      emblem: 'eagle',
      emblemColor: '#EAB308',
    },
    description:
      'L’impero mesoamericano di Tenochtitlán: Messico, Guatemala, Belize, El Salvador e Honduras.',
    recommendedContinents: ['nord_america'],
    recommendedForSlugs: ['messico', 'guatemala', 'honduras', 'el-salvador', 'belize'],
    includeSlugs: ['messico', 'guatemala', 'belize', 'el-salvador', 'honduras'],
    formRequiredRatio: 0.7,
    minProvincesToForm: 5,
    bonuses: {
      politicalPower: 175,
      stability: 10,
      warSupport: 16,
      manpowerRateBonus: 0.022,
      civilianFactories: 5,
      militaryFactories: 6,
      powerBonus: 10,
    },
  },
  {
    id: 'impero-etiope',
    slug: 'impero-etiope',
    name: 'Grande Impero d’Abissinia',
    officialName: 'Impero di Aksum & del Corno d’Africa',
    isoCode: 'AKS',
    periodLabel: '100 d.C. – 1974',
    category: 'imperiale',
    leaderName: 'Negus Neghesti Hailé Selassié',
    capitalLabel: 'Addis Abeba & Aksum',
    capitalCoords: [38.8, 9.0],
    mapColor: '#0D9488',
    subIdeology: 'monarchia_assoluta',
    flag: {
      pattern: 'tricolor_h',
      primaryColor: '#15803D',
      secondaryColor: '#EAB308',
      tertiaryColor: '#B91C1C',
      emblem: 'crown',
      emblemColor: '#78350F',
    },
    description:
      'Riunifica l’antico Regno di Aksum e l’intero Corno d’Africa: Etiopia, Eritrea, Somalia, Gibuti e Sudan orientale.',
    recommendedContinents: ['africa'],
    recommendedForSlugs: ['etiopia', 'eritrea', 'somalia', 'gibuti', 'africa-italiana'],
    includeSlugs: ['etiopia', 'eritrea', 'somalia', 'gibuti'],
    includeGeoRegions: [
      { minLon: 32.0, maxLon: 52.0, minLat: 1.0, maxLat: 18.5, onlyBaseSlugs: ['africa-italiana', 'sudan', 'sudan-del-sud'] },
    ],
    formRequiredRatio: 0.7,
    minProvincesToForm: 4,
    bonuses: {
      politicalPower: 165,
      stability: 12,
      warSupport: 15,
      manpowerRateBonus: 0.022,
      civilianFactories: 4,
      militaryFactories: 5,
      powerBonus: 10,
    },
  },
];

export function getHistoricalEmpireById(id: string): HistoricalEmpirePreset | undefined {
  return HISTORICAL_EMPIRES.find((e) => e.id === id);
}

/**
 * Resolves all ProvinceTiles on a given map (across ANY era, theater, or custom continent combination)
 * that belong to a HistoricalEmpirePreset, plus identifies the empire's core capital province ID.
 */
export function resolveEmpireProvincesOnMap(
  empire: HistoricalEmpirePreset,
  provinces: Record<string, ProvinceTile>,
  theater: TheaterId,
  customBounds?: CustomGeoBounds
): {
  provinceIds: string[];
  capitalProvinceId: string | null;
} {
  const includeSet = new Set(empire.includeSlugs);
  const excludeSet = new Set(empire.excludeSlugs ?? []);
  const matchedIds: string[] = [];

  const MICROSTATE_CAP_SKIP = new Set([
    'citta-del-vaticano',
    'san-marino',
    'monaco',
    'andorra',
    'liechtenstein',
  ]);

  let bestCapId: string | null = null;
  let bestCapDist = Infinity;

  for (const prov of Object.values(provinces)) {
    const baseSlug = prov.originalSlug || prov.ownerSlug;
    if (excludeSet.has(baseSlug)) continue;

    let match = includeSet.has(baseSlug);
    const [lon, lat] = unprojectMapXYToLonLat(prov.center[0], prov.center[1], theater, customBounds);

    if (!match && empire.includeGeoRegions && empire.includeGeoRegions.length > 0) {
      for (const box of empire.includeGeoRegions) {
        if (box.onlyBaseSlugs && !box.onlyBaseSlugs.includes(baseSlug)) continue;
        if (lon >= box.minLon && lon <= box.maxLon && lat >= box.minLat && lat <= box.maxLat) {
          match = true;
          break;
        }
      }
    }

    if (match) {
      matchedIds.push(prov.id);
      if (!MICROSTATE_CAP_SKIP.has(baseSlug)) {
        const d = Math.hypot(lon - empire.capitalCoords[0], lat - empire.capitalCoords[1]);
        if (d < bestCapDist) {
          bestCapDist = d;
          bestCapId = prov.id;
        }
      }
    }
  }

  return {
    provinceIds: matchedIds,
    capitalProvinceId: bestCapId ?? matchedIds[0] ?? null,
  };
}

/**
 * Builds the CustomNationOverride & province owner assignments to place a Historical Empire
 * directly onto the map in Custom Game Editor (replacing existing states seamlessly).
 */
export function buildCustomEmpirePlacement(
  empire: HistoricalEmpirePreset,
  provinces: Record<string, ProvinceTile>,
  customBounds: CustomGeoBounds
): {
  override: CustomNationOverride;
  provinceOwnersPatch: Record<string, string>;
  matchedCount: number;
} {
  const { provinceIds } = resolveEmpireProvincesOnMap(empire, provinces, 'custom', customBounds);
  const override: CustomNationOverride = {
    slug: empire.slug,
    isNew: true,
    name: empire.name,
    officialName: empire.officialName,
    leaderName: empire.leaderName,
    isoCode: empire.isoCode,
    mapColor: empire.mapColor,
    subIdeology: empire.subIdeology,
    flag: { ...empire.flag },
  };
  const provinceOwnersPatch: Record<string, string> = {};
  for (const pid of provinceIds) {
    provinceOwnersPatch[pid] = empire.slug;
  }
  return {
    override,
    provinceOwnersPatch,
    matchedCount: provinceIds.length,
  };
}

export interface FormableEmpireProgress {
  empire: HistoricalEmpirePreset;
  totalOnMap: number;
  requiredCount: number;
  controlledCount: number;
  progressPct: number;
  controlsCapital: boolean;
  capitalProvinceName: string | null;
  targetProvinceIds: string[];
  missingProvinceNames: string[];
  isRecommendedForPlayer: boolean;
  alreadyFormed: boolean;
  canForm: boolean;
}

/**
 * Evaluates every Historical Empire formable on the current Campaign map for the active player nation.
 * Counts provinces currently controlled OR owned by the player (so conquering tiles in war OR via peace treaty counts!).
 */
export function evaluateFormableEmpiresForPlayer(
  provinces: Record<string, ProvinceTile>,
  playerSlug: string,
  playerFormedIds: string[] = [],
  theater: TheaterId = 'world',
  customBounds?: CustomGeoBounds
): FormableEmpireProgress[] {
  const formedSet = new Set(playerFormedIds);
  const results: FormableEmpireProgress[] = [];

  for (const empire of HISTORICAL_EMPIRES) {
    const { provinceIds, capitalProvinceId } = resolveEmpireProvincesOnMap(
      empire,
      provinces,
      theater,
      customBounds
    );
    const totalOnMap = provinceIds.length;
    // Skip empires whose territory is absent from the active regional theater
    if (totalOnMap < Math.min(3, empire.minProvincesToForm)) continue;

    let controlledCount = 0;
    const missingNames: string[] = [];
    for (const pid of provinceIds) {
      const prov = provinces[pid];
      if (!prov) continue;
      const held = prov.controllerSlug === playerSlug || prov.ownerSlug === playerSlug;
      if (held) {
        controlledCount++;
      } else {
        missingNames.push(prov.name);
      }
    }

    const capProv = capitalProvinceId ? provinces[capitalProvinceId] : null;
    const controlsCapital = capProv
      ? capProv.controllerSlug === playerSlug || capProv.ownerSlug === playerSlug
      : true;

    const requiredCount = Math.max(
      Math.min(empire.minProvincesToForm, totalOnMap),
      Math.ceil(totalOnMap * empire.formRequiredRatio)
    );
    const progressPct = Math.min(100, Math.round((controlledCount / Math.max(1, requiredCount)) * 100));
    const isRecommendedForPlayer = empire.recommendedForSlugs.includes(playerSlug);
    const alreadyFormed = formedSet.has(empire.id) || playerSlug === empire.slug;
    const canForm = !alreadyFormed && controlledCount >= requiredCount && controlsCapital;

    results.push({
      empire,
      totalOnMap,
      requiredCount,
      controlledCount,
      progressPct,
      controlsCapital,
      capitalProvinceName: capProv ? capProv.name : empire.capitalLabel,
      targetProvinceIds: provinceIds,
      missingProvinceNames: missingNames,
      isRecommendedForPlayer,
      alreadyFormed,
      canForm,
    });
  }

  // Sort: Ready to form -> Recommended for player -> Highest progress % -> Alphabetical
  results.sort((a, b) => {
    if (a.canForm !== b.canForm) return a.canForm ? -1 : 1;
    if (a.alreadyFormed !== b.alreadyFormed) return a.alreadyFormed ? 1 : -1;
    if (a.isRecommendedForPlayer !== b.isRecommendedForPlayer) {
      return a.isRecommendedForPlayer ? -1 : 1;
    }
    if (b.progressPct !== a.progressPct) return b.progressPct - a.progressPct;
    return a.empire.name.localeCompare(b.empire.name, 'it');
  });

  return results;
}
