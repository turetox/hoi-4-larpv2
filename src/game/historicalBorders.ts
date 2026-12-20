import { EraId, IdeologyFamily, RegionId, StateRecord } from '../data/types';
import { ContinentKey, TheaterId } from './gameTypes';

export interface HistoricalPolitySpec {
  slug: string;
  hostSlug: string; // StateRecord slug used as base dossier & ideologies
  name: string;
  officialName: string;
  stateTitle: string;
  leaderName?: string;
  capital: string;
  isoCode: string;
  memberSlugs: string[]; // Modern slugs unified under this polity in this era
  bonusPower?: number;
  mapColor?: string;
  rulingIdeologyOverride?: IdeologyFamily;
  initialPuppetOf?: string;
  regionOverride?: RegionId;
  subRegionOverride?: string;
}

/**
 * French North Africa & French West/Equatorial Africa ("Africa Nera Francese")
 * unified as a cohesive colonial puppet of France in 1WW (1911) and 2WW (1936).
 */
export const FRENCH_AFRICA_SLUGS_WW2: string[] = [
  'algeria',
  'tunisia',
  'marocco',
  'mauritania',
  'mali',
  'senegal',
  'guinea',
  'costa-davorio',
  'burkina-faso',
  'niger',
  'benin',
  'togo',
  'ciad',
  'repubblica-centrafricana',
  'camerun',
  'gabon',
  'congo',
  'gibuti',
  'madagascar',
  'comore',
];

export const FRENCH_AFRICA_SLUGS_WW1: string[] = [
  'algeria',
  'tunisia',
  'marocco',
  'mauritania',
  'mali',
  'senegal',
  'guinea',
  'costa-davorio',
  'burkina-faso',
  'niger',
  'benin',
  'ciad',
  'repubblica-centrafricana',
  'gabon',
  'congo',
  'gibuti',
  'madagascar',
  'comore',
];

/**
 * All South-Slav / Adriatic Balkan states unified into Regno di Jugoslavia in 2WW (1936).
 * Explicitly EXCLUDES Albania ('albania') and Grecia ('grecia'), which stay independent!
 */
export const YUGOSLAVIA_WW2_MEMBERS: string[] = [
  'serbia',
  'croazia',
  'slovenia',
  'bosnia-ed-erzegovina',
  'montenegro',
  'macedonia-del-nord',
  'kosovo',
];

const ERA_POLITIES: Record<EraId, HistoricalPolitySpec[]> = {
  ww1: [
    // --- METROPOLITAN EMPIRES (1911) ---
    {
      slug: 'austria',
      hostSlug: 'austria',
      name: 'Impero Austro-Ungarico',
      officialName: 'Impero d’Austria e Regno d’Ungheria',
      stateTitle: 'Impero Austro-Ungarico (Duplice Monarchia)',
      leaderName: 'Francesco Giuseppe I d’Asburgo',
      capital: 'Vienna',
      isoCode: 'AUH',
      memberSlugs: [
        'austria',
        'ungheria',
        'repubblica-ceca',
        'slovacchia',
        'slovenia',
        'croazia',
        'bosnia-ed-erzegovina',
      ],
      bonusPower: 8,
      mapColor: '#B59B6D',
    },
    {
      slug: 'russia',
      hostSlug: 'russia',
      name: 'Impero Russo',
      officialName: 'Impero di Tutte le Russie',
      stateTitle: 'Impero Russo (Zarismo)',
      leaderName: 'Zar Nicola II Romanov',
      capital: 'San Pietroburgo',
      isoCode: 'RUS',
      memberSlugs: [
        'russia',
        'ucraina',
        'bielorussia',
        'polonia',
        'finlandia',
        'estonia',
        'lettonia',
        'lituania',
        'georgia',
        'armenia',
        'azerbaigian',
        'kazakistan',
        'uzbekistan',
        'turkmenistan',
        'kirghizistan',
        'tagikistan',
        'moldavia',
      ],
      bonusPower: 6,
      mapColor: '#3C7A4D',
    },
    {
      slug: 'turchia',
      hostSlug: 'turchia',
      name: 'Impero Ottomano',
      officialName: 'Sublime Stato Ottomano',
      stateTitle: 'Impero Ottomano (Giovani Turchi)',
      leaderName: 'Sultano Mehmed V / Comitato Unione e Progresso',
      capital: 'Costantinopoli',
      isoCode: 'OTT',
      memberSlugs: [
        'turchia',
        'siria',
        'iraq',
        'libano',
        'giordania',
        'israele',
        'palestina',
        'libia',
        'albania',
        'macedonia-del-nord',
        'kosovo',
      ],
      bonusPower: 6,
      mapColor: '#9B7A54',
    },
    {
      slug: 'francia',
      hostSlug: 'francia',
      name: 'Francia',
      officialName: 'Terza Repubblica Francese',
      stateTitle: 'Terza Repubblica Francese (Metropoli)',
      leaderName: 'Armand Fallières / Raymond Poincaré',
      capital: 'Parigi',
      isoCode: 'FR',
      memberSlugs: ['francia'],
      bonusPower: 5,
      mapColor: '#3B6FA8',
    },
    {
      slug: 'germania',
      hostSlug: 'germania',
      name: 'Impero Tedesco',
      officialName: 'Impero Tedesco (Deutsches Reich)',
      stateTitle: 'Impero Tedesco (Kaiserreich)',
      leaderName: 'Kaiser Guglielmo II / Theobald von Bethmann-Hollweg',
      capital: 'Berlino',
      isoCode: 'DE',
      memberSlugs: ['germania'],
      bonusPower: 5,
      mapColor: '#5B6470',
    },
    {
      slug: 'regno-unito',
      hostSlug: 'regno-unito',
      name: 'Impero Britannico',
      officialName: 'Regno Unito di Gran Bretagna e Irlanda',
      stateTitle: 'Impero Britannico (Metropoli)',
      leaderName: 'Re Giorgio V / H. H. Asquith',
      capital: 'Londra',
      isoCode: 'GB',
      memberSlugs: ['regno-unito', 'irlanda', 'cipro', 'malta'],
      bonusPower: 6,
      mapColor: '#B8545A',
    },
    {
      slug: 'italia',
      hostSlug: 'italia',
      name: 'Regno d’Italia',
      officialName: 'Regno d’Italia',
      stateTitle: 'Regno d’Italia (Età Giolittiana)',
      leaderName: 'Vittorio Emanuele III / Giovanni Giolitti',
      capital: 'Roma',
      isoCode: 'IT',
      memberSlugs: ['italia'],
      mapColor: '#4D8C57',
    },
    {
      slug: 'belgio',
      hostSlug: 'belgio',
      name: 'Belgio',
      officialName: 'Regno del Belgio',
      stateTitle: 'Regno del Belgio',
      capital: 'Bruxelles',
      isoCode: 'BE',
      memberSlugs: ['belgio'],
      mapColor: '#C4A455',
    },
    {
      slug: 'portogallo',
      hostSlug: 'portogallo',
      name: 'Portogallo',
      officialName: 'Prima Repubblica Portoghese',
      stateTitle: 'Repubblica Portoghese',
      capital: 'Lisbona',
      isoCode: 'PT',
      memberSlugs: ['portogallo'],
      mapColor: '#3B7A67',
    },
    {
      slug: 'paesi-bassi',
      hostSlug: 'paesi-bassi',
      name: 'Paesi Bassi',
      officialName: 'Regno dei Paesi Bassi',
      stateTitle: 'Regno dei Paesi Bassi',
      capital: 'Amsterdam',
      isoCode: 'NL',
      memberSlugs: ['paesi-bassi'],
      mapColor: '#C97B3A',
    },
    {
      slug: 'giappone',
      hostSlug: 'giappone',
      name: 'Impero del Giappone',
      officialName: 'Impero del Grande Giappone',
      stateTitle: 'Impero del Giappone (Era Meiji)',
      capital: 'Tokyo',
      isoCode: 'JP',
      memberSlugs: ['giappone'],
      mapColor: '#B55B5B',
    },
    {
      slug: 'spagna',
      hostSlug: 'spagna',
      name: 'Spagna',
      officialName: 'Regno di Spagna',
      stateTitle: 'Regno di Spagna (Restaurazione)',
      capital: 'Madrid',
      isoCode: 'ES',
      memberSlugs: ['spagna'],
      mapColor: '#C49A3E',
    },

    // --- AFRICAN COLONIAL PUPPETS (1911) ---
    {
      slug: 'congo-belga',
      hostSlug: 'repubblica-democratica-del-congo',
      name: 'Congo Belga',
      officialName: 'Colonia del Congo Belga',
      stateTitle: 'Congo Belga (Puppet del Belgio)',
      leaderName: 'Governatore Gen. Félix Fuchs',
      capital: 'Boma / Léopoldville',
      isoCode: 'BCG',
      memberSlugs: ['repubblica-democratica-del-congo'],
      bonusPower: 5,
      mapColor: '#D6BA6D',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'belgio',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Centrale',
    },
    {
      slug: 'angola-portoghese',
      hostSlug: 'angola',
      name: 'Angola Portoghese',
      officialName: 'Africa Occidentale Portoghese (Angola & Guinea)',
      stateTitle: 'Angola Portoghese (Puppet del Portogallo)',
      leaderName: 'Alto Commissario José Norton de Matos',
      capital: 'Luanda',
      isoCode: 'PTA',
      memberSlugs: ['angola', 'guinea-bissau', 'capo-verde'],
      bonusPower: 3,
      mapColor: '#4E947D',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'portogallo',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Australe',
    },
    {
      slug: 'mozambico-portoghese',
      hostSlug: 'mozambico',
      name: 'Mozambico Portoghese',
      officialName: 'Africa Orientale Portoghese (Mozambico)',
      stateTitle: 'Mozambico Portoghese (Puppet del Portogallo)',
      leaderName: 'Governatore Gen. Alfredo Freire de Andrade',
      capital: 'Lourenço Marques',
      isoCode: 'PTM',
      memberSlugs: ['mozambico'],
      bonusPower: 2,
      mapColor: '#438771',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'portogallo',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Orientale',
    },
    {
      slug: 'africa-francese',
      hostSlug: 'algeria',
      name: 'Africa Francese',
      officialName: 'Africa del Nord, Occidentale ed Equatoriale Francese',
      stateTitle: 'Africa Francese Unificata (Puppet di Francia)',
      leaderName: 'Governatore Gen. Charles Lutaud (AOF / AEF / Maghreb)',
      capital: 'Algeri / Dakar',
      isoCode: 'FAF',
      memberSlugs: FRENCH_AFRICA_SLUGS_WW1,
      bonusPower: 10,
      mapColor: '#5689BF',
      rulingIdeologyOverride: 'liberalismo',
      initialPuppetOf: 'francia',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Settentrionale',
    },
    {
      slug: 'egitto-britannico',
      hostSlug: 'egitto',
      name: 'Egitto & Sudan Britannico',
      officialName: 'Protettorato d’Egitto e Sudan Anglo-Egiziano',
      stateTitle: 'Egitto & Sudan (Puppet Britannico)',
      leaderName: 'Lord Herbert Kitchener / Khedivè Abbas II',
      capital: 'Il Cairo',
      isoCode: 'EGY',
      memberSlugs: ['egitto', 'sudan', 'sudan-del-sud'],
      bonusPower: 6,
      mapColor: '#D17076',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Settentrionale',
    },
    {
      slug: 'africa-britannica',
      hostSlug: 'nigeria',
      name: 'Africa Coloniale Britannica',
      officialName: 'Africa Orientale, Occidentale e Rhodesia Britannica',
      stateTitle: 'Africa Coloniale Britannica (Puppet Britannico)',
      leaderName: 'Sir Frederick Lugard',
      capital: 'Lagos / Nairobi',
      isoCode: 'BAF',
      memberSlugs: [
        'kenya',
        'uganda',
        'nigeria',
        'ghana',
        'sierra-leone',
        'gambia',
        'zambia',
        'zimbabwe',
        'botswana',
        'malawi',
        'eswatini',
        'lesotho',
      ],
      bonusPower: 9,
      mapColor: '#C96369',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Orientale',
    },
    {
      slug: 'sudafrica',
      hostSlug: 'sudafrica',
      name: 'Unione Sudafricana',
      officialName: 'Unione Sudafricana (Dominion Britannico)',
      stateTitle: 'Unione Sudafricana (Puppet Britannico)',
      leaderName: 'Louis Botha',
      capital: 'Pretoria',
      isoCode: 'ZA',
      memberSlugs: ['sudafrica'],
      bonusPower: 3,
      mapColor: '#759B6D',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Australe',
    },
    {
      slug: 'africa-tedesca',
      hostSlug: 'tanzania',
      name: 'Africa Coloniale Tedesca',
      officialName: 'Africa Orientale, Sud-Occidentale e Camerun Tedesco',
      stateTitle: 'Colonie Africane Tedesche (Puppet di Germania)',
      leaderName: 'Governatore Heinrich Schnee / Paul von Lettow-Vorbeck',
      capital: 'Dar es Salaam',
      isoCode: 'DAF',
      memberSlugs: ['namibia', 'tanzania', 'camerun', 'togo', 'ruanda', 'burundi'],
      bonusPower: 6,
      mapColor: '#737D8A',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'germania',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Orientale',
    },
    {
      slug: 'africa-italiana',
      hostSlug: 'eritrea',
      name: 'Africa Orientale Italiana',
      officialName: 'Colonie di Eritrea e Somalia Italiana',
      stateTitle: 'Africa Italiana (Puppet d’Italia)',
      leaderName: 'Marchese Giuseppe Salvago Raggi',
      capital: 'Asmara',
      isoCode: 'AOI',
      memberSlugs: ['eritrea', 'somalia'],
      bonusPower: 2,
      mapColor: '#69A874',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'italia',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Orientale',
    },
    {
      slug: 'africa-spagnola',
      hostSlug: 'guinea-equatoriale',
      name: 'Africa Spagnola',
      officialName: 'Sahara Spagnolo e Guinea Spagnola',
      stateTitle: 'Africa Spagnola (Puppet di Spagna)',
      leaderName: 'Governatore Gen. Ángel Barrera',
      capital: 'Santa Isabel / Villa Cisneros',
      isoCode: 'EAF',
      memberSlugs: ['guinea-equatoriale'],
      mapColor: '#D6AE52',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'spagna',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Settentrionale',
    },

    // --- ASIAN, MIDDLE EAST & AMERICAS COLONIAL PUPPETS (1911) ---
    {
      slug: 'raj-britannico',
      hostSlug: 'india',
      name: 'Raj Britannico (India)',
      officialName: 'Impero Indiano Britannico (India, Birmania, Ceylon)',
      stateTitle: 'Raj Britannico (Puppet Britannico)',
      leaderName: 'Viceré Lord Hardinge di Penshurst',
      capital: 'Calcutta / Nuova Delhi',
      isoCode: 'RAJ',
      memberSlugs: ['india', 'pakistan', 'bangladesh', 'birmania', 'sri-lanka'],
      bonusPower: 8,
      mapColor: '#CF6D73',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Meridionale',
    },
    {
      slug: 'malesia-britannica',
      hostSlug: 'malesia',
      name: 'Malesia Britannica',
      officialName: 'Stati Malesi Federati e Stabilimenti dello Stretto',
      stateTitle: 'Malesia Britannica (Puppet Britannico)',
      leaderName: 'Sir Arthur Young',
      capital: 'Singapore / Kuala Lumpur',
      isoCode: 'MAL',
      memberSlugs: ['malesia', 'singapore', 'brunei'],
      bonusPower: 3,
      mapColor: '#D97B80',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'asia',
      subRegionOverride: 'Sud-est Asiatico',
    },
    {
      slug: 'indocina-francese',
      hostSlug: 'vietnam',
      name: 'Indocina Francese',
      officialName: 'Unione Indocinese Francese',
      stateTitle: 'Indocina Francese (Puppet di Francia)',
      leaderName: 'Governatore Gen. Albert Sarraut',
      capital: 'Hanoi',
      isoCode: 'FIC',
      memberSlugs: ['vietnam', 'laos', 'cambogia'],
      bonusPower: 5,
      mapColor: '#5287C0',
      rulingIdeologyOverride: 'liberalismo',
      initialPuppetOf: 'francia',
      regionOverride: 'asia',
      subRegionOverride: 'Sud-est Asiatico',
    },
    {
      slug: 'indie-orientali-olandesi',
      hostSlug: 'indonesia',
      name: 'Indie Orientali Olandesi',
      officialName: 'Colonia delle Indie Orientali Olandesi',
      stateTitle: 'Indie Orientali Olandesi (Puppet Olandese)',
      leaderName: 'Governatore Gen. Alexander Idenburg',
      capital: 'Batavia (Giacarta)',
      isoCode: 'DEI',
      memberSlugs: ['indonesia'],
      bonusPower: 5,
      mapColor: '#DE904D',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'paesi-bassi',
      regionOverride: 'asia',
      subRegionOverride: 'Sud-est Asiatico',
    },
    {
      slug: 'corea-giapponese',
      hostSlug: 'corea-del-sud',
      name: 'Corea & Formosa Giapponese',
      officialName: 'Governatorato Generale di Corea e Formosa',
      stateTitle: 'Corea & Formosa (Puppet Giapponese)',
      leaderName: 'Governatore Gen. Terauchi Masatake',
      capital: 'Keijō (Seul)',
      isoCode: 'JKOR',
      memberSlugs: ['corea-del-nord', 'corea-del-sud', 'taiwan'],
      bonusPower: 5,
      mapColor: '#CC7070',
      rulingIdeologyOverride: 'nazionalismo',
      initialPuppetOf: 'giappone',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Orientale',
    },
    {
      slug: 'timor-portoghese',
      hostSlug: 'timor-est',
      name: 'Timor Portoghese',
      officialName: 'Colonia del Timor Portoghese',
      stateTitle: 'Timor Portoghese (Puppet del Portogallo)',
      leaderName: 'Governatore Filomeno da Câmara',
      capital: 'Dili',
      isoCode: 'PTT',
      memberSlugs: ['timor-est'],
      mapColor: '#4E947D',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'portogallo',
      regionOverride: 'asia',
      subRegionOverride: 'Sud-est Asiatico',
    },
    {
      slug: 'protettorati-del-golfo',
      hostSlug: 'oman',
      name: 'Protettorati Arabi Britannici',
      officialName: 'Protettorato di Aden, Mascate e Stati della Tregua',
      stateTitle: 'Protettorati del Golfo (Puppet Britannico)',
      leaderName: 'Residente Politico del Golfo Persico',
      capital: 'Aden / Mascate',
      isoCode: 'BPG',
      memberSlugs: ['yemen', 'oman', 'kuwait', 'bahrein', 'qatar', 'emirati-arabi-uniti'],
      bonusPower: 3,
      mapColor: '#D47B80',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Occidentale (Penisola Arabica)',
    },
    {
      slug: 'guiana-britannica',
      hostSlug: 'guyana',
      name: 'Guiana Britannica',
      officialName: 'Colonia della Guiana Britannica',
      stateTitle: 'Guiana Britannica (Puppet Britannico)',
      leaderName: 'Governatore Sir Walter Egerton',
      capital: 'Georgetown',
      isoCode: 'BGU',
      memberSlugs: ['guyana'],
      mapColor: '#CF7479',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'americhe',
      subRegionOverride: 'America Meridionale',
    },
    {
      slug: 'suriname-olandese',
      hostSlug: 'suriname',
      name: 'Guiana Olandese (Suriname)',
      officialName: 'Colonia del Suriname Olandese',
      stateTitle: 'Suriname (Puppet dei Paesi Bassi)',
      leaderName: 'Governatore Willem van Asbeck',
      capital: 'Paramaribo',
      isoCode: 'DSU',
      memberSlugs: ['suriname'],
      mapColor: '#DE904D',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'paesi-bassi',
      regionOverride: 'americhe',
      subRegionOverride: 'America Meridionale',
    },
    {
      slug: 'guyana-francese',
      hostSlug: 'francia',
      name: 'Guyana Francese',
      officialName: 'Colonia della Guyana Francese',
      stateTitle: 'Guyana Francese (Territorio di Francia)',
      leaderName: 'Governatore Fernand Levecque',
      capital: 'Caienna',
      isoCode: 'GUF',
      memberSlugs: [],
      mapColor: '#4379B8',
      rulingIdeologyOverride: 'liberalismo',
      initialPuppetOf: 'francia',
      regionOverride: 'americhe',
      subRegionOverride: 'America Meridionale',
    },
    {
      slug: 'caraibi-britannici',
      hostSlug: 'giamaica',
      name: 'Indie Occidentali Britanniche',
      officialName: 'Colonie Britanniche dei Caraibi e Honduras Britannico',
      stateTitle: 'Indie Occidentali (Puppet Britannico)',
      leaderName: 'Governatore Sir Sydney Olivier',
      capital: 'Kingston',
      isoCode: 'BWI',
      memberSlugs: ['belize', 'giamaica', 'bahamas', 'trinidad-e-tobago'],
      mapColor: '#CF7479',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'americhe',
      subRegionOverride: 'Caraibi',
    },
  ],

  ww2: [
    // --- METROPOLITAN POWERS (1936) ---
    {
      slug: 'jugoslavia',
      hostSlug: 'serbia',
      name: 'Jugoslavia',
      officialName: 'Regno di Jugoslavia',
      stateTitle: 'Regno di Jugoslavia (1936)',
      leaderName: 'Principe Reggente Paolo Karađorđević / Milan Stojadinović',
      capital: 'Belgrado',
      isoCode: 'YUG',
      memberSlugs: YUGOSLAVIA_WW2_MEMBERS,
      bonusPower: 14,
      mapColor: '#6D6FA8',
      rulingIdeologyOverride: 'conservatorismo',
    },
    {
      slug: 'albania',
      hostSlug: 'albania',
      name: 'Albania',
      officialName: 'Regno d’Albania',
      stateTitle: 'Regno d’Albania (1936)',
      leaderName: 'Re Zog I',
      capital: 'Tirana',
      isoCode: 'AL',
      memberSlugs: ['albania'],
      mapColor: '#9B4D5A',
      rulingIdeologyOverride: 'conservatorismo',
    },
    {
      slug: 'grecia',
      hostSlug: 'grecia',
      name: 'Grecia',
      officialName: 'Regno di Grecia',
      stateTitle: 'Regno di Grecia (1936)',
      leaderName: 'Re Giorgio II / Ioannis Metaxas',
      capital: 'Atene',
      isoCode: 'GR',
      memberSlugs: ['grecia'],
      mapColor: '#5B9BD5',
      rulingIdeologyOverride: 'conservatorismo',
    },
    {
      slug: 'cecoslovacchia',
      hostSlug: 'repubblica-ceca',
      name: 'Cecoslovacchia',
      officialName: 'Prima Repubblica Cecoslovacca',
      stateTitle: 'Repubblica Cecoslovacca (1936)',
      leaderName: 'Edvard Beneš',
      capital: 'Praga',
      isoCode: 'CSK',
      memberSlugs: ['repubblica-ceca', 'slovacchia'],
      bonusPower: 8,
      mapColor: '#4E8EA8',
      rulingIdeologyOverride: 'liberalismo',
    },
    {
      slug: 'francia',
      hostSlug: 'francia',
      name: 'Francia',
      officialName: 'Terza Repubblica Francese',
      stateTitle: 'Terza Repubblica Francese (1936)',
      leaderName: 'Albert Lebrun / Fronte Popolare (Léon Blum)',
      capital: 'Parigi',
      isoCode: 'FR',
      memberSlugs: ['francia'],
      bonusPower: 5,
      mapColor: '#3B6FA8',
      rulingIdeologyOverride: 'liberalismo',
    },
    {
      slug: 'russia',
      hostSlug: 'russia',
      name: 'Unione Sovietica',
      officialName: 'Unione delle Repubbliche Socialiste Sovietiche (URSS)',
      stateTitle: 'Unione Sovietica (URSS)',
      leaderName: 'Iosif Stalin',
      capital: 'Mosca',
      isoCode: 'SOV',
      memberSlugs: [
        'russia',
        'ucraina',
        'bielorussia',
        'georgia',
        'armenia',
        'azerbaigian',
        'kazakistan',
        'uzbekistan',
        'turkmenistan',
        'kirghizistan',
        'tagikistan',
        'moldavia',
      ],
      bonusPower: 6,
      mapColor: '#9E3636',
    },
    {
      slug: 'regno-unito',
      hostSlug: 'regno-unito',
      name: 'Impero Britannico',
      officialName: 'Regno Unito di Gran Bretagna e Irlanda del Nord',
      stateTitle: 'Impero Britannico (Metropoli · 1936)',
      leaderName: 'Re Edoardo VIII / Stanley Baldwin',
      capital: 'Londra',
      isoCode: 'GB',
      memberSlugs: ['regno-unito', 'cipro', 'malta'],
      bonusPower: 6,
      mapColor: '#B8545A',
    },
    {
      slug: 'italia',
      hostSlug: 'italia',
      name: 'Regno d’Italia',
      officialName: 'Regno d’Italia',
      stateTitle: 'Regno d’Italia (1936)',
      leaderName: 'Vittorio Emanuele III / Benito Mussolini',
      capital: 'Roma',
      isoCode: 'IT',
      memberSlugs: ['italia'],
      bonusPower: 4,
      mapColor: '#4D8C57',
    },
    {
      slug: 'germania',
      hostSlug: 'germania',
      name: 'Germania',
      officialName: 'Reich Tedesco',
      stateTitle: 'Terzo Reich (1936)',
      leaderName: 'Adolf Hitler',
      capital: 'Berlino',
      isoCode: 'DE',
      memberSlugs: ['germania'],
      mapColor: '#565F6B',
    },
    {
      slug: 'belgio',
      hostSlug: 'belgio',
      name: 'Belgio',
      officialName: 'Regno del Belgio',
      stateTitle: 'Regno del Belgio (1936)',
      capital: 'Bruxelles',
      isoCode: 'BE',
      memberSlugs: ['belgio'],
      mapColor: '#C4A455',
    },
    {
      slug: 'portogallo',
      hostSlug: 'portogallo',
      name: 'Portogallo',
      officialName: 'Repubblica Portoghese (Estado Novo)',
      stateTitle: 'Estado Novo Portoghese',
      capital: 'Lisbona',
      isoCode: 'PT',
      memberSlugs: ['portogallo'],
      mapColor: '#3B7A67',
    },
    {
      slug: 'paesi-bassi',
      hostSlug: 'paesi-bassi',
      name: 'Paesi Bassi',
      officialName: 'Regno dei Paesi Bassi',
      stateTitle: 'Regno dei Paesi Bassi (1936)',
      capital: 'Amsterdam',
      isoCode: 'NL',
      memberSlugs: ['paesi-bassi'],
      mapColor: '#C97B3A',
    },
    {
      slug: 'giappone',
      hostSlug: 'giappone',
      name: 'Impero del Giappone',
      officialName: 'Impero del Grande Giappone',
      stateTitle: 'Impero del Giappone (Era Shōwa)',
      capital: 'Tokyo',
      isoCode: 'JP',
      memberSlugs: ['giappone'],
      mapColor: '#B55B5B',
    },
    {
      slug: 'spagna',
      hostSlug: 'spagna',
      name: 'Spagna',
      officialName: 'Seconda Repubblica Spagnola',
      stateTitle: 'Seconda Repubblica Spagnola (1936)',
      capital: 'Madrid',
      isoCode: 'ES',
      memberSlugs: ['spagna'],
      mapColor: '#C49A3E',
      rulingIdeologyOverride: 'socialdemocrazia',
    },

    // --- AFRICAN COLONIAL PUPPETS (1936) ---
    {
      slug: 'congo-belga',
      hostSlug: 'repubblica-democratica-del-congo',
      name: 'Congo Belga',
      officialName: 'Colonia del Congo Belga e Ruanda-Urundi',
      stateTitle: 'Congo Belga (Puppet del Belgio)',
      leaderName: 'Governatore Gen. Pierre Ryckmans',
      capital: 'Léopoldville',
      isoCode: 'BCG',
      memberSlugs: ['repubblica-democratica-del-congo', 'ruanda', 'burundi'],
      bonusPower: 6,
      mapColor: '#D6BA6D',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'belgio',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Centrale',
    },
    {
      slug: 'angola-portoghese',
      hostSlug: 'angola',
      name: 'Angola Portoghese',
      officialName: 'Africa Occidentale Portoghese (Angola & Guinea)',
      stateTitle: 'Angola Portoghese (Puppet del Portogallo)',
      leaderName: 'Governatore Gen. António Lopes Mateus',
      capital: 'Luanda',
      isoCode: 'PTA',
      memberSlugs: ['angola', 'guinea-bissau', 'capo-verde'],
      bonusPower: 3,
      mapColor: '#4E947D',
      rulingIdeologyOverride: 'fascismo_autoritarismo',
      initialPuppetOf: 'portogallo',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Australe',
    },
    {
      slug: 'mozambico-portoghese',
      hostSlug: 'mozambico',
      name: 'Mozambico Portoghese',
      officialName: 'Africa Orientale Portoghese (Mozambico)',
      stateTitle: 'Mozambico Portoghese (Puppet del Portogallo)',
      leaderName: 'Governatore Gen. José Ricardo Pereira Cabral',
      capital: 'Lourenço Marques',
      isoCode: 'PTM',
      memberSlugs: ['mozambico'],
      bonusPower: 2,
      mapColor: '#438771',
      rulingIdeologyOverride: 'fascismo_autoritarismo',
      initialPuppetOf: 'portogallo',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Orientale',
    },
    {
      slug: 'africa-francese',
      hostSlug: 'algeria',
      name: 'Africa Francese',
      officialName: 'Africa del Nord, Occidentale ed Equatoriale Francese',
      stateTitle: 'Africa Francese Unificata (Puppet di Francia)',
      leaderName: 'Governatore Gen. Georges Le Beau (AOF / AEF / Maghreb)',
      capital: 'Algeri / Dakar',
      isoCode: 'FAF',
      memberSlugs: FRENCH_AFRICA_SLUGS_WW2,
      bonusPower: 10,
      mapColor: '#5689BF',
      rulingIdeologyOverride: 'liberalismo',
      initialPuppetOf: 'francia',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Settentrionale',
    },
    {
      slug: 'egitto-britannico',
      hostSlug: 'egitto',
      name: 'Egitto & Sudan Britannico',
      officialName: 'Regno d’Egitto e Sudan Anglo-Egiziano',
      stateTitle: 'Egitto & Sudan (Puppet Britannico)',
      leaderName: 'Re Fuad I / Alto Commissario Miles Lampson',
      capital: 'Il Cairo',
      isoCode: 'EGY',
      memberSlugs: ['egitto', 'sudan', 'sudan-del-sud'],
      bonusPower: 6,
      mapColor: '#D17076',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Settentrionale',
    },
    {
      slug: 'africa-britannica',
      hostSlug: 'nigeria',
      name: 'Africa Coloniale Britannica',
      officialName: 'Africa Orientale, Occidentale e Rhodesia Britannica',
      stateTitle: 'Africa Coloniale Britannica (Puppet Britannico)',
      leaderName: 'Sir Bernard Bourdillon',
      capital: 'Lagos / Nairobi',
      isoCode: 'BAF',
      memberSlugs: [
        'kenya',
        'uganda',
        'tanzania',
        'nigeria',
        'ghana',
        'sierra-leone',
        'gambia',
        'zambia',
        'zimbabwe',
        'botswana',
        'malawi',
        'eswatini',
        'lesotho',
      ],
      bonusPower: 10,
      mapColor: '#C96369',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Orientale',
    },
    {
      slug: 'sudafrica',
      hostSlug: 'sudafrica',
      name: 'Unione Sudafricana',
      officialName: 'Unione Sudafricana e Mandato Africa Sud-Ovest',
      stateTitle: 'Unione Sudafricana (Dominion Britannico)',
      leaderName: 'J. B. M. Hertzog',
      capital: 'Pretoria',
      isoCode: 'ZA',
      memberSlugs: ['sudafrica', 'namibia'],
      bonusPower: 4,
      mapColor: '#759B6D',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Australe',
    },
    {
      slug: 'africa-italiana',
      hostSlug: 'libia',
      name: 'Africa Italiana',
      officialName: 'Libia Italiana, Eritrea e Somalia Italiana',
      stateTitle: 'Africa Italiana (Puppet d’Italia)',
      leaderName: 'Maresciallo Italo Balbo / Emilio De Bono',
      capital: 'Tripoli / Asmara',
      isoCode: 'AIT',
      memberSlugs: ['libia', 'eritrea', 'somalia'],
      bonusPower: 5,
      mapColor: '#69A874',
      rulingIdeologyOverride: 'fascismo_autoritarismo',
      initialPuppetOf: 'italia',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Settentrionale',
    },
    {
      slug: 'africa-spagnola',
      hostSlug: 'guinea-equatoriale',
      name: 'Africa Spagnola',
      officialName: 'Sahara Spagnolo e Guinea Spagnola',
      stateTitle: 'Africa Spagnola (Puppet di Spagna)',
      leaderName: 'Governatore Gen. Luis Sánchez Guerra',
      capital: 'Santa Isabel / Villa Cisneros',
      isoCode: 'EAF',
      memberSlugs: ['guinea-equatoriale'],
      mapColor: '#D6AE52',
      rulingIdeologyOverride: 'socialdemocrazia',
      initialPuppetOf: 'spagna',
      regionOverride: 'africa',
      subRegionOverride: 'Africa Settentrionale',
    },

    // --- MIDDLE EAST MANDATES & PROTECTORATES (1936) ---
    {
      slug: 'mandato-di-palestina',
      hostSlug: 'palestina',
      name: 'Mandato di Palestina',
      officialName: 'Mandato Britannico della Palestina',
      stateTitle: 'Mandato di Palestina (Puppet Britannico)',
      leaderName: 'Alto Commissario Arthur Wauchope',
      capital: 'Gerusalemme',
      isoCode: 'PAL',
      memberSlugs: ['palestina', 'israele'],
      mapColor: '#D17A7E',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Occidentale (Medio Oriente)',
    },
    {
      slug: 'mandato-di-siria',
      hostSlug: 'siria',
      name: 'Mandato di Siria & Libano',
      officialName: 'Mandato Francese di Siria e del Libano',
      stateTitle: 'Mandato di Siria (Puppet di Francia)',
      leaderName: 'Alto Commissario Damien de Martel',
      capital: 'Damasco',
      isoCode: 'SYR',
      memberSlugs: ['siria', 'libano'],
      bonusPower: 2,
      mapColor: '#5B8EC6',
      rulingIdeologyOverride: 'liberalismo',
      initialPuppetOf: 'francia',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Occidentale (Medio Oriente)',
    },
    {
      slug: 'transgiordania',
      hostSlug: 'giordania',
      name: 'Emirato di Transgiordania',
      officialName: 'Emirato di Transgiordania (Mandato Britannico)',
      stateTitle: 'Transgiordania (Puppet Britannico)',
      leaderName: 'Emiro Abdullah I',
      capital: 'Amman',
      isoCode: 'TRJ',
      memberSlugs: ['giordania'],
      mapColor: '#D68489',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Occidentale (Medio Oriente)',
    },
    {
      slug: 'protettorati-del-golfo',
      hostSlug: 'oman',
      name: 'Protettorati Arabi Britannici',
      officialName: 'Protettorato di Aden, Mascate e Stati della Tregua',
      stateTitle: 'Protettorati del Golfo (Puppet Britannico)',
      leaderName: 'Residente Politico del Golfo Persico',
      capital: 'Aden / Mascate',
      isoCode: 'BPG',
      memberSlugs: ['yemen', 'oman', 'kuwait', 'bahrein', 'qatar', 'emirati-arabi-uniti'],
      bonusPower: 3,
      mapColor: '#D47B80',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Occidentale (Penisola Arabica)',
    },

    // --- ASIAN & AMERICAS COLONIAL PUPPETS (1936) ---
    {
      slug: 'raj-britannico',
      hostSlug: 'india',
      name: 'Raj Britannico (India)',
      officialName: 'Impero Indiano Britannico (India, Birmania, Ceylon)',
      stateTitle: 'Raj Britannico (Puppet Britannico)',
      leaderName: 'Viceré Lord Linlithgow',
      capital: 'Nuova Delhi',
      isoCode: 'RAJ',
      memberSlugs: ['india', 'pakistan', 'bangladesh', 'birmania', 'sri-lanka'],
      bonusPower: 9,
      mapColor: '#CF6D73',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Meridionale',
    },
    {
      slug: 'malesia-britannica',
      hostSlug: 'malesia',
      name: 'Malesia Britannica',
      officialName: 'Stati Malesi Federati e Stabilimenti dello Stretto',
      stateTitle: 'Malesia Britannica (Puppet Britannico)',
      leaderName: 'Sir Shenton Thomas',
      capital: 'Singapore',
      isoCode: 'MAL',
      memberSlugs: ['malesia', 'singapore', 'brunei'],
      bonusPower: 3,
      mapColor: '#D97B80',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'asia',
      subRegionOverride: 'Sud-est Asiatico',
    },
    {
      slug: 'indocina-francese',
      hostSlug: 'vietnam',
      name: 'Indocina Francese',
      officialName: 'Unione Indocinese Francese',
      stateTitle: 'Indocina Francese (Puppet di Francia)',
      leaderName: 'Governatore Gen. René Robin',
      capital: 'Hanoi',
      isoCode: 'FIC',
      memberSlugs: ['vietnam', 'laos', 'cambogia'],
      bonusPower: 5,
      mapColor: '#5287C0',
      rulingIdeologyOverride: 'liberalismo',
      initialPuppetOf: 'francia',
      regionOverride: 'asia',
      subRegionOverride: 'Sud-est Asiatico',
    },
    {
      slug: 'indie-orientali-olandesi',
      hostSlug: 'indonesia',
      name: 'Indie Orientali Olandesi',
      officialName: 'Colonia delle Indie Orientali Olandesi',
      stateTitle: 'Indie Orientali Olandesi (Puppet Olandese)',
      leaderName: 'Governatore Gen. Tjarda van Starkenborgh',
      capital: 'Batavia (Giacarta)',
      isoCode: 'DEI',
      memberSlugs: ['indonesia'],
      bonusPower: 6,
      mapColor: '#DE904D',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'paesi-bassi',
      regionOverride: 'asia',
      subRegionOverride: 'Sud-est Asiatico',
    },
    {
      slug: 'corea-giapponese',
      hostSlug: 'corea-del-sud',
      name: 'Corea & Formosa Giapponese',
      officialName: 'Governatorato Generale di Corea e Formosa',
      stateTitle: 'Corea & Formosa (Puppet Giapponese)',
      leaderName: 'Governatore Gen. Minami Jirō',
      capital: 'Keijō (Seul)',
      isoCode: 'JKOR',
      memberSlugs: ['corea-del-nord', 'corea-del-sud', 'taiwan'],
      bonusPower: 5,
      mapColor: '#CC7070',
      rulingIdeologyOverride: 'fascismo_autoritarismo',
      initialPuppetOf: 'giappone',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Orientale',
    },
    {
      slug: 'timor-portoghese',
      hostSlug: 'timor-est',
      name: 'Timor Portoghese',
      officialName: 'Colonia del Timor Portoghese',
      stateTitle: 'Timor Portoghese (Puppet del Portogallo)',
      leaderName: 'Governatore Álvaro da Fontoura',
      capital: 'Dili',
      isoCode: 'PTT',
      memberSlugs: ['timor-est'],
      mapColor: '#4E947D',
      rulingIdeologyOverride: 'fascismo_autoritarismo',
      initialPuppetOf: 'portogallo',
      regionOverride: 'asia',
      subRegionOverride: 'Sud-est Asiatico',
    },
    {
      slug: 'guiana-britannica',
      hostSlug: 'guyana',
      name: 'Guiana Britannica',
      officialName: 'Colonia della Guiana Britannica',
      stateTitle: 'Guiana Britannica (Puppet Britannico)',
      leaderName: 'Governatore Sir Geoffry Northcote',
      capital: 'Georgetown',
      isoCode: 'BGU',
      memberSlugs: ['guyana'],
      mapColor: '#CF7479',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'americhe',
      subRegionOverride: 'America Meridionale',
    },
    {
      slug: 'suriname-olandese',
      hostSlug: 'suriname',
      name: 'Guiana Olandese (Suriname)',
      officialName: 'Colonia del Suriname Olandese',
      stateTitle: 'Suriname (Puppet dei Paesi Bassi)',
      leaderName: 'Governatore Johannes Kielstra',
      capital: 'Paramaribo',
      isoCode: 'DSU',
      memberSlugs: ['suriname'],
      mapColor: '#DE904D',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'paesi-bassi',
      regionOverride: 'americhe',
      subRegionOverride: 'America Meridionale',
    },
    {
      slug: 'guyana-francese',
      hostSlug: 'francia',
      name: 'Guyana Francese',
      officialName: 'Colonia della Guyana Francese',
      stateTitle: 'Guyana Francese (Territorio di Francia)',
      leaderName: 'Governatore René Veber',
      capital: 'Caienna',
      isoCode: 'GUF',
      memberSlugs: [],
      mapColor: '#4379B8',
      rulingIdeologyOverride: 'liberalismo',
      initialPuppetOf: 'francia',
      regionOverride: 'americhe',
      subRegionOverride: 'America Meridionale',
    },
    {
      slug: 'caraibi-britannici',
      hostSlug: 'giamaica',
      name: 'Indie Occidentali Britanniche',
      officialName: 'Colonie Britanniche dei Caraibi e Honduras Britannico',
      stateTitle: 'Indie Occidentali (Puppet Britannico)',
      leaderName: 'Governatore Sir Edward Denham',
      capital: 'Kingston',
      isoCode: 'BWI',
      memberSlugs: ['belize', 'giamaica', 'bahamas', 'trinidad-e-tobago'],
      mapColor: '#CF7479',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'regno-unito',
      regionOverride: 'americhe',
      subRegionOverride: 'Caraibi',
    },

    // --- POST-QING DIVIDED CHINA (1936 WARLORD ERA & CIVIL WAR) ---
    {
      slug: 'cina',
      hostSlug: 'cina',
      name: 'Repubblica di Cina (Kuomintang)',
      officialName: 'Governo Nazionalista della Repubblica di Cina',
      stateTitle: 'Repubblica di Cina · Kuomintang (1936)',
      leaderName: 'Generalissimo Chiang Kai-shek',
      capital: 'Nanchino',
      isoCode: 'CN',
      memberSlugs: ['cina'],
      bonusPower: 2,
      mapColor: '#C99D4A',
      rulingIdeologyOverride: 'nazionalismo',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Orientale',
    },
    {
      slug: 'cina-comunista',
      hostSlug: 'cina',
      name: 'Cina Comunista',
      officialName: 'Repubblica Sovietica Cinese (Basi di Yan’an)',
      stateTitle: 'Cina Comunista · Shaan-Gan-Ning (1936)',
      leaderName: 'Mao Zedong',
      capital: 'Yan’an',
      isoCode: 'PRC',
      memberSlugs: [],
      mapColor: '#B83232',
      rulingIdeologyOverride: 'comunismo',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Orientale',
    },
    {
      slug: 'manciukuo',
      hostSlug: 'cina',
      name: 'Manciukuò',
      officialName: 'Grande Impero Manciù del Manciukuò',
      stateTitle: 'Impero del Manciukuò (Puppet Giapponese)',
      leaderName: 'Imperatore Kangde (Puyi)',
      capital: 'Hsinking (Changchun)',
      isoCode: 'MAN',
      memberSlugs: [],
      mapColor: '#D68E38',
      rulingIdeologyOverride: 'conservatorismo',
      initialPuppetOf: 'giappone',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Orientale',
    },
    {
      slug: 'shanxi',
      hostSlug: 'cina',
      name: 'Cricca dello Shanxi',
      officialName: 'Governo Provinciale Militare dello Shanxi',
      stateTitle: 'Cricca dello Shanxi (Signore della Guerra)',
      leaderName: 'Maresciallo Yan Xishan',
      capital: 'Taiyuan',
      isoCode: 'SHX',
      memberSlugs: [],
      mapColor: '#5A8594',
      rulingIdeologyOverride: 'fascismo_autoritarismo',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Orientale',
    },
    {
      slug: 'xibei-san-ma',
      hostSlug: 'cina',
      name: 'Xibei San Ma',
      officialName: 'Confederazione dei Tre Ma del Nord-Ovest (Qinghai-Gansu-Ningxia)',
      stateTitle: 'Cricca Ma del Nord-Ovest (1936)',
      leaderName: 'Generale Ma Bufang',
      capital: 'Xining',
      isoCode: 'XSM',
      memberSlugs: [],
      mapColor: '#A37E58',
      rulingIdeologyOverride: 'conservatorismo',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Orientale',
    },
    {
      slug: 'sinkiang',
      hostSlug: 'cina',
      name: 'Sinkiang',
      officialName: 'Governo Provinciale del Sinkiang (Xinjiang)',
      stateTitle: 'Sinkiang · Protettorato Filo-Sovietico (1936)',
      leaderName: 'Sheng Shicai',
      capital: 'Ürümqi',
      isoCode: 'SIK',
      memberSlugs: [],
      mapColor: '#6C915F',
      rulingIdeologyOverride: 'comunismo',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Centrale',
    },
    {
      slug: 'yunnan',
      hostSlug: 'cina',
      name: 'Cricca dello Yunnan',
      officialName: 'Governo Provinciale Autonomo dello Yunnan',
      stateTitle: 'Cricca dello Yunnan (1936)',
      leaderName: 'Generale Long Yun',
      capital: 'Kunming',
      isoCode: 'YUN',
      memberSlugs: [],
      mapColor: '#7E6699',
      rulingIdeologyOverride: 'nazionalismo',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Orientale',
    },
    {
      slug: 'guangxi',
      hostSlug: 'cina',
      name: 'Cricca del Guangxi',
      officialName: 'Nuova Cricca del Guangxi (Guangxi & Guangdong)',
      stateTitle: 'Nuova Cricca del Guangxi (1936)',
      leaderName: 'Li Zongren & Bai Chongxi',
      capital: 'Nanning',
      isoCode: 'GXC',
      memberSlugs: [],
      mapColor: '#4A8E7A',
      rulingIdeologyOverride: 'nazionalismo',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Orientale',
    },
    {
      slug: 'tibet',
      hostSlug: 'cina',
      name: 'Tibet',
      officialName: 'Regno Teocratico del Tibet (Governo Ganden Phodrang)',
      stateTitle: 'Tibet · Reggenza di Lhasa (1936)',
      leaderName: 'Reggente Reting Rinpoche',
      capital: 'Lhasa',
      isoCode: 'TIB',
      memberSlugs: [],
      mapColor: '#A84B5B',
      rulingIdeologyOverride: 'conservatorismo',
      regionOverride: 'asia',
      subRegionOverride: 'Asia Orientale',
    },
  ],

  modern: [],
};

export const WW2_CHINA_FACTION_SLUGS: readonly string[] = [
  'cina',
  'cina-comunista',
  'manciukuo',
  'shanxi',
  'xibei-san-ma',
  'sinkiang',
  'yunnan',
  'guangxi',
  'tibet',
] as const;

const MIDDLE_EAST_SLUGS = new Set([
  'turchia',
  'cipro',
  'egitto',
  'egitto-britannico',
  'iran',
  'iraq',
  'siria',
  'mandato-di-siria',
  'libano',
  'giordania',
  'transgiordania',
  'israele',
  'palestina',
  'mandato-di-palestina',
  'arabia-saudita',
  'yemen',
  'oman',
  'kuwait',
  'bahrein',
  'qatar',
  'emirati-arabi-uniti',
  'protettorati-del-golfo',
]);

export function getHistoricalPolities(era: EraId): HistoricalPolitySpec[] {
  return ERA_POLITIES[era];
}

export function getOverlordDisplayName(era: EraId, overlordSlug: string | null | undefined): string | null {
  if (!overlordSlug) return null;
  const spec = ERA_POLITIES[era].find((p) => p.slug === overlordSlug);
  if (spec) return spec.name;
  const fallback: Record<string, string> = {
    'regno-unito': 'Impero Britannico',
    francia: 'Francia',
    belgio: 'Belgio',
    portogallo: 'Portogallo',
    italia: 'Regno d’Italia',
    germania: 'Impero Tedesco',
    spagna: 'Spagna',
    'paesi-bassi': 'Paesi Bassi',
    giappone: 'Impero del Giappone',
  };
  return fallback[overlordSlug] ?? overlordSlug;
}

/**
 * Maps every absorbed modern state slug to its historical sovereign polity slug in the given era.
 * E.g. in 'ww2':
 *   'croazia' -> 'jugoslavia', 'serbia' -> 'jugoslavia', 'slovenia' -> 'jugoslavia'
 *   'algeria' -> 'africa-francese', 'mali' -> 'africa-francese'
 *   'repubblica-democratica-del-congo' -> 'congo-belga'
 *   'angola' -> 'angola-portoghese', 'mozambico' -> 'mozambico-portoghese'
 */
export function buildEraMemberToSovereignMap(era: EraId): Record<string, string> {
  const map: Record<string, string> = {};
  for (const spec of ERA_POLITIES[era]) {
    for (const member of spec.memberSlugs) {
      map[member] = spec.slug;
    }
  }
  return map;
}

/**
 * Determines whether a playable StateRecord belongs to a given ContinentKey.
 */
export function isStateInContinent(state: StateRecord, continent: ContinentKey): boolean {
  if (continent === 'oceania') {
    return state.region === 'oceania';
  }
  return isStateInTheater(state, continent);
}

/**
 * North African nations bordering the Mediterranean Sea — included in Europa & Eurasia
 * so Mediterranean naval, colonial, and ancient-empire campaigns span both shores seamlessly.
 */
export const MEDITERRANEAN_NORTH_AFRICA_SLUGS = new Set([
  'marocco',
  'algeria',
  'tunisia',
  'libia',
  'egitto',
]);

/**
 * Determines whether a playable StateRecord belongs to a given Regional Theater Mode.
 */
export function isStateInTheater(state: StateRecord, theater: TheaterId): boolean {
  if (theater === 'world' || theater === 'custom') return true;

  if (theater === 'europa_eurasia') {
    if (state.region === 'europa') return true;
    if (state.subRegion.includes('Caucaso')) return true;
    if (state.subRegion === 'Asia Centrale') return true;
    // Include Mediterranean North Africa (Modern sovereign states + WW1/WW2 Mediterranean holdings)
    if (MEDITERRANEAN_NORTH_AFRICA_SLUGS.has(state.slug)) return true;
    if (state.slug === 'africa-francese' || state.slug === 'egitto-britannico') return true;
    if (state.slug === 'africa-italiana' && state.subRegion === 'Africa Settentrionale') return true;
    return false;
  }

  if (theater === 'nord_america') {
    return state.region === 'americhe' && state.subRegion !== 'America Meridionale';
  }

  if (theater === 'sud_america') {
    return state.region === 'americhe' && state.subRegion === 'America Meridionale';
  }

  if (theater === 'medio_oriente') {
    return (
      MIDDLE_EAST_SLUGS.has(state.slug) ||
      state.subRegion.includes('Medio Oriente') ||
      state.subRegion.includes('Golfo Persico') ||
      state.subRegion.includes('Penisola Arabica')
    );
  }

  if (theater === 'asia') {
    if (state.region !== 'asia') return false;
    // Keep Medio Oriente and Caucasus distinct in their dedicated theaters
    if (
      MIDDLE_EAST_SLUGS.has(state.slug) ||
      state.subRegion.includes('Medio Oriente') ||
      state.subRegion.includes('Golfo Persico') ||
      state.subRegion.includes('Penisola Arabica') ||
      state.subRegion.includes('Caucaso')
    ) {
      return false;
    }
    return true;
  }

  if (theater === 'africa') {
    return state.region === 'africa';
  }

  return true;
}

/**
 * Builds the synthetic Modern French Guiana StateRecord for South America theater / custom scenarios
 * so France's South American territory is playable when South America is active without metropolitan France.
 */
function buildModernFrenchGuianaRecord(allStates: StateRecord[]): StateRecord | null {
  const france = allStates.find((s) => s.slug === 'francia');
  if (!france) return null;
  const modEra = france.eras.modern;
  return {
    ...france,
    slug: 'guyana-francese',
    name: 'Guyana Francese',
    officialName: 'Collettività Territoriale della Guyana Francese (Francia)',
    isoCode: 'GUF',
    capital: 'Caienna',
    region: 'americhe',
    subRegion: 'America Meridionale',
    eras: {
      ...france.eras,
      modern: {
        ...modEra,
        stateTitle: 'Guyana Francese (Dipartimento d’Oltremare Francese)',
        headOfStateOrGov: 'Prefetto / Presidente dell’Assemblea della Guyana',
      },
    },
  };
}

/**
 * Returns the list of playable StateRecords for an era:
 * - Absorbed territories (e.g., Croatia/Serbia/Slovenia in WW2, colonial puppets in WW1/WW2) are represented by their era polity.
 * - In 'modern', all 197 modern states are returned untouched!
 */
export function buildPlayableStatesForEra(allStates: StateRecord[], era: EraId): StateRecord[] {
  const specs = ERA_POLITIES[era];
  if (specs.length === 0) return allStates;

  const stateBySlug = new Map(allStates.map((s) => [s.slug, s]));
  const absorbed = new Set<string>();
  const syntheticRecords: StateRecord[] = [];
  const overrides = new Map<string, StateRecord>();

  for (const spec of specs) {
    for (const m of spec.memberSlugs) {
      absorbed.add(m);
    }
    const host = stateBySlug.get(spec.hostSlug);
    if (!host) continue;

    const baseEra = host.eras[era];
    const modified: StateRecord = {
      ...host,
      slug: spec.slug,
      name: spec.name,
      officialName: spec.officialName,
      isoCode: spec.isoCode,
      capital: spec.capital,
      region: spec.regionOverride ?? host.region,
      subRegion: spec.subRegionOverride ?? host.subRegion,
      eras: {
        ...host.eras,
        [era]: {
          ...baseEra,
          stateTitle: spec.stateTitle,
          headOfStateOrGov: spec.leaderName ?? baseEra.headOfStateOrGov,
        },
      },
    };

    if (spec.slug === spec.hostSlug) {
      overrides.set(spec.slug, modified);
    } else {
      syntheticRecords.push(modified);
    }
  }

  const result: StateRecord[] = [...syntheticRecords];
  for (const st of allStates) {
    if (overrides.has(st.slug)) {
      result.push(overrides.get(st.slug)!);
    } else if (!absorbed.has(st.slug)) {
      result.push(st);
    }
  }

  return result.sort((a, b) => a.name.localeCompare(b.name, 'it'));
}

/**
 * Returns the list of playable StateRecords filtered for both an Era and a Theater Mode.
 */
export function buildPlayableStatesForEraAndTheater(
  allStates: StateRecord[],
  era: EraId,
  theater: TheaterId = 'world'
): StateRecord[] {
  const eraStates = buildPlayableStatesForEra(allStates, era);
  if (theater === 'world' || theater === 'custom') return eraStates;
  const filtered = eraStates.filter((st) => isStateInTheater(st, theater));

  // In Modern South America theater, explicitly include French Guiana (Guyana Francese)
  if (
    theater === 'sud_america' &&
    era === 'modern' &&
    !filtered.some((s) => s.slug === 'guyana-francese')
  ) {
    const guf = buildModernFrenchGuianaRecord(allStates);
    if (guf) {
      filtered.push(guf);
      filtered.sort((a, b) => a.name.localeCompare(b.name, 'it'));
    }
  }
  return filtered;
}

/**
 * Returns the list of playable StateRecords filtered for a Custom Game's multi-continent selection.
 */
export function buildPlayableStatesForContinents(
  allStates: StateRecord[],
  era: EraId,
  continents: ContinentKey[]
): StateRecord[] {
  const activeSet = new Set(continents);
  if (activeSet.size === 0) return buildPlayableStatesForEra(allStates, era);
  const eraStates = buildPlayableStatesForEra(allStates, era);
  const filtered = eraStates.filter((st) =>
    continents.some((c) => isStateInContinent(st, c))
  );

  // If South America is included in Modern without Europe, include Guyana Francese as a playable territory
  if (
    era === 'modern' &&
    activeSet.has('sud_america') &&
    !activeSet.has('europa_eurasia') &&
    !filtered.some((s) => s.slug === 'guyana-francese')
  ) {
    const guf = buildModernFrenchGuianaRecord(allStates);
    if (guf) {
      filtered.push(guf);
      filtered.sort((a, b) => a.name.localeCompare(b.name, 'it'));
    }
  }
  return filtered;
}

const MODERN_GUYANA_FRANCESE_SPEC: HistoricalPolitySpec = {
  slug: 'guyana-francese',
  hostSlug: 'francia',
  name: 'Guyana Francese',
  officialName: 'Collettività Territoriale della Guyana Francese (Francia)',
  stateTitle: 'Guyana Francese (Dipartimento d’Oltremare Francese)',
  capital: 'Caienna',
  isoCode: 'GUF',
  memberSlugs: [],
  mapColor: '#4379B8',
  rulingIdeologyOverride: 'liberalismo',
  initialPuppetOf: 'francia',
  regionOverride: 'americhe',
  subRegionOverride: 'America Meridionale',
};

export function getPolitySpecForEra(era: EraId, slug: string): HistoricalPolitySpec | undefined {
  const found = ERA_POLITIES[era].find((p) => p.slug === slug);
  if (found) return found;
  if (era === 'modern' && slug === 'guyana-francese') {
    return MODERN_GUYANA_FRANCESE_SPEC;
  }
  return undefined;
}

/**
 * Distinct cartographic map palette inspired by grand strategy war tables (HoI4 / Victoria).
 */
const CURATED_NATION_COLORS: Record<string, string> = {
  italia: '#4E8F5B',
  germania: '#596370',
  francia: '#3E73AD',
  'regno-unito': '#B9575D',
  russia: '#9E3838',
  jugoslavia: '#706EA8',
  cecoslovacchia: '#4F91A8',
  albania: '#9B4D5A',
  grecia: '#5B9BD5',
  spagna: '#C99B3B',
  portogallo: '#3B7D6A',
  polonia: '#C46C7C',
  romania: '#C2A84E',
  bulgaria: '#668757',
  ungheria: '#A86E4E',
  austria: '#B39B6D',
  svizzera: '#B84A4A',
  belgio: '#C4A455',
  'paesi-bassi': '#CA7B3A',
  danimarca: '#A3656B',
  norvegia: '#7A648C',
  svezia: '#4C74A3',
  finlandia: '#8FA7BD',
  irlanda: '#4F9460',
  turchia: '#A88259',
  'stati-uniti': '#4A7EB8',
  canada: '#B35D56',
  messico: '#528A5B',
  brasile: '#4E8C54',
  argentina: '#6B9AC4',
  cina: '#B88D44',
  giappone: '#B85B5B',
  india: '#C48147',
  australia: '#698A5C',
  'nuova-zelanda': '#5B8778',
  sudafrica: '#6E8F64',
  etiopia: '#7D9152',
  iran: '#6C8A6D',
  'arabia-saudita': '#4B8258',
  egitto: '#BDA064',
  'congo-belga': '#D6BA6D',
  'angola-portoghese': '#4E947D',
  'mozambico-portoghese': '#438771',
  'africa-francese': '#5689BF',
  'africa-britannica': '#C96369',
  'egitto-britannico': '#D17076',
  'africa-italiana': '#69A874',
  'africa-tedesca': '#737D8A',
  'africa-spagnola': '#D6AE52',
  'raj-britannico': '#CF6D73',
  'indocina-francese': '#5287C0',
  'indie-orientali-olandesi': '#DE904D',
  'corea-giapponese': '#CC7070',
  'guyana-francese': '#4379B8',
};

const FALLBACK_MAP_PALETTE = [
  '#5A7D6B',
  '#7D6B5A',
  '#5B728F',
  '#8C6569',
  '#6E8258',
  '#8A7E56',
  '#5E7F85',
  '#7F6887',
  '#947457',
  '#567C7A',
];

export function getNationMapColor(slug: string, era: EraId): string {
  const spec = getPolitySpecForEra(era, slug);
  if (spec?.mapColor) return spec.mapColor;
  if (CURATED_NATION_COLORS[slug]) return CURATED_NATION_COLORS[slug];
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_MAP_PALETTE[hash % FALLBACK_MAP_PALETTE.length];
}
