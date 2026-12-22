import { EraId } from '../data/types';

/**
 * Set of bundled real historical & modern leader portraits stored in /public/assets/leaders/.
 * Key format: `${era}_${slug}` -> `./assets/leaders/${era}_${slug}.jpg`.
 */
export const BUNDLED_LEADER_PORTRAIT_KEYS = new Set<string>([
  // WW1 (1911–1918)
  'ww1_arabia-saudita',
  'ww1_argentina',
  'ww1_australia',
  'ww1_austria',
  'ww1_belgio',
  'ww1_brasile',
  'ww1_bulgaria',
  'ww1_canada',
  'ww1_cile',
  'ww1_cina',
  'ww1_colombia',
  'ww1_cuba',
  'ww1_danimarca',
  'ww1_etiopia',
  'ww1_francia',
  'ww1_germania',
  'ww1_giappone',
  'ww1_grecia',
  'ww1_iran',
  'ww1_italia',
  'ww1_messico',
  'ww1_norvegia',
  'ww1_paesi-bassi',
  'ww1_peru',
  'ww1_portogallo',
  'ww1_raj-britannico',
  'ww1_regno-unito',
  'ww1_romania',
  'ww1_russia',
  'ww1_serbia',
  'ww1_spagna',
  'ww1_stati-uniti',
  'ww1_sudafrica',
  'ww1_svezia',
  'ww1_thailandia',
  'ww1_turchia',
  'ww1_venezuela',

  // WW2 (1936–1945)
  'ww2_arabia-saudita',
  'ww2_argentina',
  'ww2_australia',
  'ww2_belgio',
  'ww2_brasile',
  'ww2_bulgaria',
  'ww2_canada',
  'ww2_cecoslovacchia',
  'ww2_cile',
  'ww2_cina',
  'ww2_cina-comunista',
  'ww2_colombia',
  'ww2_cuba',
  'ww2_danimarca',
  'ww2_etiopia',
  'ww2_finlandia',
  'ww2_francia',
  'ww2_germania',
  'ww2_giappone',
  'ww2_grecia',
  'ww2_iran',
  'ww2_iraq',
  'ww2_irlanda',
  'ww2_italia',
  'ww2_jugoslavia',
  'ww2_manciukuo',
  'ww2_messico',
  'ww2_norvegia',
  'ww2_paesi-bassi',
  'ww2_peru',
  'ww2_polonia',
  'ww2_portogallo',
  'ww2_raj-britannico',
  'ww2_regno-unito',
  'ww2_romania',
  'ww2_russia',
  'ww2_spagna',
  'ww2_stati-uniti',
  'ww2_sudafrica',
  'ww2_svezia',
  'ww2_svizzera',
  'ww2_thailandia',
  'ww2_turchia',
  'ww2_ungheria',
  'ww2_venezuela',

  // MODERN (2025)
  'modern_algeria',
  'modern_angola',
  'modern_arabia-saudita',
  'modern_argentina',
  'modern_australia',
  'modern_austria',
  'modern_brasile',
  'modern_canada',
  'modern_cile',
  'modern_cina',
  'modern_colombia',
  'modern_corea-del-sud',
  'modern_cuba',
  'modern_egitto',
  'modern_emirati-arabi-uniti',
  'modern_etiopia',
  'modern_francia',
  'modern_germania',
  'modern_giappone',
  'modern_grecia',
  'modern_india',
  'modern_indonesia',
  'modern_iran',
  'modern_iraq',
  'modern_israele',
  'modern_italia',
  'modern_kazakistan',
  'modern_kenya',
  'modern_marocco',
  'modern_messico',
  'modern_nigeria',
  'modern_paesi-bassi',
  'modern_pakistan',
  'modern_peru',
  'modern_polonia',
  'modern_portogallo',
  'modern_regno-unito',
  'modern_russia',
  'modern_spagna',
  'modern_stati-uniti',
  'modern_sudafrica',
  'modern_svezia',
  'modern_svizzera',
  'modern_thailandia',
  'modern_turchia',
  'modern_ucraina',
  'modern_venezuela',
  'modern_vietnam',
]);

// Colonial / dominion / mandate fallback to sovereign's portrait when no distinct governor portrait is bundled
const COLONIAL_PORTRAIT_FALLBACK: Record<string, string> = {
  'africa-francese': 'francia',
  'indocina-francese': 'francia',
  'guyana-francese': 'francia',
  'mandato-di-siria': 'francia',
  'africa-britannica': 'regno-unito',
  'egitto-britannico': 'regno-unito',
  'malesia-britannica': 'regno-unito',
  'caraibi-britannici': 'regno-unito',
  'guiana-britannica': 'regno-unito',
  'mandato-di-palestina': 'regno-unito',
  'transgiordania': 'regno-unito',
  'protettorati-del-golfo': 'regno-unito',
  'africa-italiana': 'italia',
  'africa-tedesca': 'germania',
  'congo-belga': 'belgio',
  'angola-portoghese': 'portogallo',
  'mozambico-portoghese': 'portogallo',
  'indie-orientali-olandesi': 'paesi-bassi',
  'suriname-olandese': 'paesi-bassi',
  'corea-giapponese': 'giappone',
  'guangxi': 'cina',
  'austria': 'germania', // WW2 Anschluss fallback if needed
};

/**
 * Resolves the local bundled portrait image URL for a given nation & era,
 * falling back to its colonial sovereign if applicable, or null if none exists.
 */
export function getLeaderPortraitPath(
  slug: string,
  era: EraId,
  overlordSlug?: string | null
): string | null {
  const directKey = `${era}_${slug}`;
  if (BUNDLED_LEADER_PORTRAIT_KEYS.has(directKey)) {
    return `./assets/leaders/${directKey}.jpg`;
  }

  if (overlordSlug) {
    const ovKey = `${era}_${overlordSlug}`;
    if (BUNDLED_LEADER_PORTRAIT_KEYS.has(ovKey)) {
      return `./assets/leaders/${ovKey}.jpg`;
    }
  }

  const colonialTarget = COLONIAL_PORTRAIT_FALLBACK[slug];
  if (colonialTarget) {
    const colKey = `${era}_${colonialTarget}`;
    if (BUNDLED_LEADER_PORTRAIT_KEYS.has(colKey)) {
      return `./assets/leaders/${colKey}.jpg`;
    }
  }

  return null;
}
