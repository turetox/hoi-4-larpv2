import type { EraId } from '../data/types';

export type HistoricalFlagId =
  | 'kingdom_of_italy'
  | 'german_empire'
  | 'germany_1936'
  | 'austria_hungary'
  | 'russian_empire'
  | 'soviet_union'
  | 'ottoman_empire'
  | 'qing_empire'
  | 'republic_of_china'
  | 'imperial_japan'
  | 'kingdom_of_yugoslavia'
  | 'spanish_republic'
  | 'spanish_monarchy'
  | 'kingdom_of_greece'
  | 'kingdom_of_montenegro'
  | 'kingdom_of_serbia'
  | 'ethiopian_empire'
  | 'imperial_iran'
  | 'kingdom_of_egypt'
  | 'belgian_congo'
  | 'german_africa'
  | 'british_raj'
  | 'british_palestine'
  | 'british_red_ensign'
  | 'british_blue_ensign'
  | 'canada_red_ensign'
  | 'south_africa_union'
  | 'french_africa'
  | 'french_indochina'
  | 'french_syria'
  | 'chinese_soviet_republic'
  | 'manchukuo'
  | 'tibet_snow_lion'
  | 'sinkiang_six_star'
  | 'shanxi_clique'
  | 'ma_clique'
  | 'yunnan_clique'
  | 'guangxi_clique';

export type ResolvedFlagSource =
  | { kind: 'historical'; historicalId: HistoricalFlagId; label: string }
  | { kind: 'iso'; iso2: string; label: string }
  | { kind: 'fallback'; isoCode: string };

/**
 * Maps non-ISO historical or colonial polity slugs directly to real ISO-2 flags
 * when their authentic flag was identical to a real modern sovereign/territory flag.
 */
const SLUG_TO_REAL_ISO2: Record<string, string> = {
  'cecoslovacchia': 'CZ',
  'transgiordania': 'JO',
  'angola-portoghese': 'PT',
  'mozambico-portoghese': 'PT',
  'timor-portoghese': 'PT',
  'indie-orientali-olandesi': 'NL',
  'suriname-olandese': 'NL',
  'guyana-francese': 'FR',
  'guiana-francese': 'FR',
};

/**
 * Secondary map from custom 3-letter/4-letter polity codes to real ISO-2 codes
 * when slug is not provided.
 */
const CODE_TO_REAL_ISO2: Record<string, string> = {
  CSK: 'CZ',
  TRJ: 'JO',
  PTA: 'PT',
  PTM: 'PT',
  PTT: 'PT',
  DEI: 'NL',
  DSU: 'NL',
  GUF: 'FR',
};

/**
 * Resolves the authentic real-world flag for any nation across WW1 (1911), WW2 (1936), and Modern (2025).
 * - Modern era: maps every UN state (all 197) + territories to their official ISO-2 vector flag.
 * - WW1 & WW2: returns historically authentic era flags (Savoy Italy, German Empire, Austria-Hungary,
 *   Russian Empire / USSR, Ottoman Empire, Qing / Republic of China, Imperial Japan, Kingdom of Yugoslavia,
 *   Second Spanish Republic, Belgian Congo, British Raj / Palestine / Colonial Ensigns, French Colonies, etc.)
 *   and falls back to the real ISO-2 official flag for all other sovereign states.
 */
export function resolveNationFlagSource(
  slug?: string,
  isoCode?: string,
  era: EraId = 'modern'
): ResolvedFlagSource {
  const cleanSlug = (slug ?? '').trim().toLowerCase();
  const cleanIso = (isoCode ?? '').trim().toUpperCase();

  // --- HISTORICAL WW1 (1911) FLAGS ---
  if (era === 'ww1') {
    switch (cleanSlug) {
      case 'italia':
      case 'africa-italiana':
        return { kind: 'historical', historicalId: 'kingdom_of_italy', label: 'Regno d’Italia (Savoia)' };
      case 'germania':
        return { kind: 'historical', historicalId: 'german_empire', label: 'Impero Tedesco (1871–1918)' };
      case 'africa-tedesca':
        return { kind: 'historical', historicalId: 'german_africa', label: 'Africa Coloniale Tedesca' };
      case 'austria':
        return { kind: 'historical', historicalId: 'austria_hungary', label: 'Impero Austro-Ungarico' };
      case 'russia':
        return { kind: 'historical', historicalId: 'russian_empire', label: 'Impero Russo (Romanov)' };
      case 'turchia':
        return { kind: 'historical', historicalId: 'ottoman_empire', label: 'Impero Ottomano' };
      case 'cina':
        return { kind: 'historical', historicalId: 'qing_empire', label: 'Impero Qing' };
      case 'giappone':
      case 'corea-giapponese':
        return { kind: 'historical', historicalId: 'imperial_japan', label: 'Impero del Giappone' };
      case 'spagna':
      case 'africa-spagnola':
        return { kind: 'historical', historicalId: 'spanish_monarchy', label: 'Regno di Spagna' };
      case 'grecia':
        return { kind: 'historical', historicalId: 'kingdom_of_greece', label: 'Regno di Grecia' };
      case 'montenegro':
        return { kind: 'historical', historicalId: 'kingdom_of_montenegro', label: 'Regno del Montenegro' };
      case 'serbia':
        return { kind: 'historical', historicalId: 'kingdom_of_serbia', label: 'Regno di Serbia' };
      case 'etiopia':
        return { kind: 'historical', historicalId: 'ethiopian_empire', label: 'Impero d’Etiopia' };
      case 'iran':
        return { kind: 'historical', historicalId: 'imperial_iran', label: 'Persia Imperiale' };
      case 'congo-belga':
        return { kind: 'historical', historicalId: 'belgian_congo', label: 'Congo Belga' };
      case 'raj-britannico':
        return { kind: 'historical', historicalId: 'british_raj', label: 'Raj Britannico (India)' };
      case 'canada':
        return { kind: 'historical', historicalId: 'canada_red_ensign', label: 'Dominion del Canada' };
      case 'sudafrica':
        return { kind: 'historical', historicalId: 'british_red_ensign', label: 'Unione Sudafricana' };
      case 'africa-britannica':
      case 'egitto-britannico':
      case 'protettorati-del-golfo':
        return { kind: 'historical', historicalId: 'british_red_ensign', label: 'Protettorato Britannico' };
      case 'malesia-britannica':
      case 'guiana-britannica':
      case 'caraibi-britannici':
        return { kind: 'historical', historicalId: 'british_blue_ensign', label: 'Colonia Britannica' };
      case 'africa-francese':
        return { kind: 'historical', historicalId: 'french_africa', label: 'Africa Francese' };
      case 'indocina-francese':
        return { kind: 'historical', historicalId: 'french_indochina', label: 'Indocina Francese' };
      default:
        break;
    }
  }

  // --- HISTORICAL WW2 (1936) FLAGS ---
  if (era === 'ww2') {
    switch (cleanSlug) {
      case 'italia':
      case 'africa-italiana':
        return { kind: 'historical', historicalId: 'kingdom_of_italy', label: 'Regno d’Italia (1936)' };
      case 'germania':
        return { kind: 'historical', historicalId: 'germany_1936', label: 'Germania (1936)' };
      case 'russia':
        return { kind: 'historical', historicalId: 'soviet_union', label: 'Unione Sovietica (URSS)' };
      case 'jugoslavia':
        return { kind: 'historical', historicalId: 'kingdom_of_yugoslavia', label: 'Regno di Jugoslavia' };
      case 'cina':
        return { kind: 'historical', historicalId: 'republic_of_china', label: 'Repubblica di Cina (Kuomintang)' };
      case 'cina-comunista':
        return { kind: 'historical', historicalId: 'chinese_soviet_republic', label: 'Cina Comunista (Yan’an)' };
      case 'manciukuo':
        return { kind: 'historical', historicalId: 'manchukuo', label: 'Impero del Manciukuò' };
      case 'tibet':
        return { kind: 'historical', historicalId: 'tibet_snow_lion', label: 'Tibet (Leone delle Nevi)' };
      case 'sinkiang':
        return { kind: 'historical', historicalId: 'sinkiang_six_star', label: 'Sinkiang (Stella a 6 Punte)' };
      case 'shanxi':
        return { kind: 'historical', historicalId: 'shanxi_clique', label: 'Cricca dello Shanxi' };
      case 'xibei-san-ma':
        return { kind: 'historical', historicalId: 'ma_clique', label: 'Xibei San Ma' };
      case 'yunnan':
        return { kind: 'historical', historicalId: 'yunnan_clique', label: 'Cricca dello Yunnan' };
      case 'guangxi':
        return { kind: 'historical', historicalId: 'guangxi_clique', label: 'Nuova Cricca del Guangxi' };
      case 'giappone':
      case 'corea-giapponese':
        return { kind: 'historical', historicalId: 'imperial_japan', label: 'Impero del Giappone' };
      case 'spagna':
      case 'africa-spagnola':
        return { kind: 'historical', historicalId: 'spanish_republic', label: 'Seconda Repubblica Spagnola' };
      case 'grecia':
        return { kind: 'historical', historicalId: 'kingdom_of_greece', label: 'Regno di Grecia' };
      case 'etiopia':
        return { kind: 'historical', historicalId: 'ethiopian_empire', label: 'Impero d’Etiopia' };
      case 'iran':
        return { kind: 'historical', historicalId: 'imperial_iran', label: 'Stato Imperiale dell’Iran' };
      case 'egitto-britannico':
        return { kind: 'historical', historicalId: 'kingdom_of_egypt', label: 'Regno d’Egitto & Sudan' };
      case 'congo-belga':
        return { kind: 'historical', historicalId: 'belgian_congo', label: 'Congo Belga' };
      case 'raj-britannico':
        return { kind: 'historical', historicalId: 'british_raj', label: 'Raj Britannico (India)' };
      case 'mandato-di-palestina':
        return { kind: 'historical', historicalId: 'british_palestine', label: 'Mandato Britannico di Palestina' };
      case 'mandato-di-siria':
        return { kind: 'historical', historicalId: 'french_syria', label: 'Mandato Francese di Siria & Libano' };
      case 'canada':
        return { kind: 'historical', historicalId: 'canada_red_ensign', label: 'Dominion del Canada' };
      case 'sudafrica':
        return { kind: 'historical', historicalId: 'south_africa_union', label: 'Unione Sudafricana' };
      case 'africa-britannica':
      case 'protettorati-del-golfo':
        return { kind: 'historical', historicalId: 'british_red_ensign', label: 'Protettorato Britannico' };
      case 'malesia-britannica':
      case 'guiana-britannica':
      case 'caraibi-britannici':
        return { kind: 'historical', historicalId: 'british_blue_ensign', label: 'Colonia Britannica' };
      case 'africa-francese':
        return { kind: 'historical', historicalId: 'french_africa', label: 'Africa Francese' };
      case 'indocina-francese':
        return { kind: 'historical', historicalId: 'french_indochina', label: 'Indocina Francese' };
      default:
        break;
    }
  }

  // --- MODERN & SOVEREIGN OFFICIAL REAL FLAGS (ISO 3166-1 alpha-2) ---
  if (cleanSlug && SLUG_TO_REAL_ISO2[cleanSlug]) {
    const mapped = SLUG_TO_REAL_ISO2[cleanSlug];
    return { kind: 'iso', iso2: mapped, label: mapped };
  }

  if (cleanIso && CODE_TO_REAL_ISO2[cleanIso]) {
    const mapped = CODE_TO_REAL_ISO2[cleanIso];
    return { kind: 'iso', iso2: mapped, label: mapped };
  }

  if (/^[A-Z]{2}$/.test(cleanIso)) {
    return { kind: 'iso', iso2: cleanIso, label: cleanIso };
  }

  return { kind: 'fallback', isoCode: cleanIso || '---' };
}
