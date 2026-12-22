import { TerrainType, TileCity } from './gameTypes';

/**
 * Curated sub-tile inside a real administrative/geographic region of a nation.
 * Each sub-tile belongs to a real `regionName`, has authentic geographic coordinates,
 * terrain, and 1 to 4 real cities with Victory Points (capital tile worth much more).
 */
export interface CuratedSubTileSeed {
  name: string;
  regionName: string;
  lon: number;
  lat: number;
  terrain: TerrainType;
  cities: TileCity[];
  isCapital?: boolean;
}

/**
 * Authentic Regions -> Sub-Tiles -> Real Cities & Victory Points
 * for major, regional, and key playable states.
 * Notice:
 * - Every `regionName` is the real administrative/historical region name (never fake compass names).
 * - Each region includes 2–4 real cities so Stage-2 organic sub-tiling inside EVERY real region
 *   populates every internal sub-tile with authentic cities and balanced Victory Points.
 * - Capital tiles carry 20–30 VP (vs 2–12 VP for secondary/major city tiles).
 */
export const CURATED_REGION_SUBTILES_BY_SLUG: Record<string, CuratedSubTileSeed[]> = {
  italia: [
    {
      name: 'Torino & Alpi Occidentali',
      regionName: 'Piemonte',
      lon: 7.68,
      lat: 45.07,
      terrain: 'montagna',
      cities: [
        { name: 'Torino', vp: 8 },
        { name: 'Novara', vp: 3 },
        { name: 'Cuneo', vp: 2 },
        { name: 'Alessandria', vp: 2 },
      ],
    },
    {
      name: 'Genova & Riviera Ligure',
      regionName: 'Liguria',
      lon: 8.93,
      lat: 44.41,
      terrain: 'collina',
      cities: [
        { name: 'Genova', vp: 7 },
        { name: 'La Spezia', vp: 3 },
        { name: 'Savona', vp: 2 },
      ],
    },
    {
      name: 'Milano & Pianura Lombarda',
      regionName: 'Lombardia',
      lon: 9.19,
      lat: 45.46,
      terrain: 'urbano',
      cities: [
        { name: 'Milano', vp: 12 },
        { name: 'Pavia', vp: 2 },
        { name: 'Como', vp: 2 },
      ],
    },
    {
      name: 'Brescia & Alpi Orobie',
      regionName: 'Lombardia',
      lon: 10.22,
      lat: 45.65,
      terrain: 'montagna',
      cities: [
        { name: 'Brescia', vp: 4 },
        { name: 'Bergamo', vp: 3 },
        { name: 'Mantova', vp: 2 },
      ],
    },
    {
      name: 'Venezia & Verona',
      regionName: 'Veneto',
      lon: 11.88,
      lat: 45.44,
      terrain: 'pianura',
      cities: [
        { name: 'Venezia', vp: 8 },
        { name: 'Verona', vp: 4 },
        { name: 'Padova', vp: 3 },
        { name: 'Vicenza', vp: 2 },
      ],
    },
    {
      name: 'Trieste & Friuli',
      regionName: 'Friuli-Venezia Giulia',
      lon: 13.45,
      lat: 45.95,
      terrain: 'montagna',
      cities: [
        { name: 'Trieste', vp: 6 },
        { name: 'Udine', vp: 3 },
        { name: 'Gorizia', vp: 2 },
      ],
    },
    {
      name: 'Bologna & Romagna',
      regionName: 'Emilia-Romagna',
      lon: 11.34,
      lat: 44.49,
      terrain: 'pianura',
      cities: [
        { name: 'Bologna', vp: 7 },
        { name: 'Parma', vp: 3 },
        { name: 'Modena', vp: 2 },
        { name: 'Rimini', vp: 2 },
      ],
    },
    {
      name: 'Firenze & Livorno',
      regionName: 'Toscana',
      lon: 11.15,
      lat: 43.65,
      terrain: 'collina',
      cities: [
        { name: 'Firenze', vp: 8 },
        { name: 'Livorno', vp: 3 },
        { name: 'Siena', vp: 2 },
        { name: 'Pisa', vp: 2 },
      ],
    },
    {
      name: 'Ancona & Riviera del Conero',
      regionName: 'Marche',
      lon: 13.35,
      lat: 43.45,
      terrain: 'collina',
      cities: [
        { name: 'Ancona', vp: 4 },
        { name: 'Pesaro', vp: 2 },
        { name: 'Macerata', vp: 2 },
      ],
    },
    {
      name: 'Perugia & Valle del Tevere',
      regionName: 'Umbria',
      lon: 12.42,
      lat: 42.95,
      terrain: 'collina',
      cities: [
        { name: 'Perugia', vp: 4 },
        { name: 'Terni', vp: 2 },
        { name: 'Foligno', vp: 2 },
      ],
    },
    {
      name: 'Roma & Agro Romano',
      regionName: 'Lazio',
      lon: 12.49,
      lat: 41.9,
      terrain: 'urbano',
      isCapital: true,
      cities: [
        { name: 'Roma', isCapital: true, vp: 26 },
        { name: 'Civitavecchia', vp: 3 },
        { name: 'Viterbo', vp: 2 },
        { name: 'Latina', vp: 2 },
      ],
    },
    {
      name: 'Pescara & Gran Sasso',
      regionName: 'Abruzzo',
      lon: 13.95,
      lat: 42.35,
      terrain: 'montagna',
      cities: [
        { name: 'Pescara', vp: 3 },
        { name: 'L’Aquila', vp: 3 },
        { name: 'Chieti', vp: 2 },
      ],
    },
    {
      name: 'Napoli & Salerno',
      regionName: 'Campania',
      lon: 14.35,
      lat: 40.85,
      terrain: 'urbano',
      cities: [
        { name: 'Napoli', vp: 10 },
        { name: 'Salerno', vp: 3 },
        { name: 'Caserta', vp: 2 },
        { name: 'Benevento', vp: 2 },
      ],
    },
    {
      name: 'Bari & Taranto',
      regionName: 'Puglia',
      lon: 16.95,
      lat: 40.85,
      terrain: 'pianura',
      cities: [
        { name: 'Bari', vp: 5 },
        { name: 'Taranto', vp: 4 },
        { name: 'Brindisi', vp: 2 },
        { name: 'Foggia', vp: 2 },
      ],
    },
    {
      name: 'Reggio Calabria & Catanzaro',
      regionName: 'Calabria',
      lon: 16.2,
      lat: 38.9,
      terrain: 'montagna',
      cities: [
        { name: 'Reggio Calabria', vp: 4 },
        { name: 'Catanzaro', vp: 2 },
        { name: 'Cosenza', vp: 2 },
      ],
    },
    {
      name: 'Palermo & Trapani',
      regionName: 'Sicilia',
      lon: 13.36,
      lat: 37.85,
      terrain: 'collina',
      cities: [
        { name: 'Palermo', vp: 6 },
        { name: 'Trapani', vp: 2 },
        { name: 'Agrigento', vp: 2 },
      ],
    },
    {
      name: 'Catania & Messina',
      regionName: 'Sicilia',
      lon: 15.08,
      lat: 37.55,
      terrain: 'montagna',
      cities: [
        { name: 'Catania', vp: 4 },
        { name: 'Messina', vp: 3 },
        { name: 'Siracusa', vp: 2 },
      ],
    },
    {
      name: 'Cagliari & Sassari',
      regionName: 'Sardegna',
      lon: 9.05,
      lat: 40.05,
      terrain: 'montagna',
      cities: [
        { name: 'Cagliari', vp: 5 },
        { name: 'Sassari', vp: 3 },
        { name: 'Olbia', vp: 2 },
      ],
    },
  ],

  francia: [
    {
      name: 'Parigi & Bacino della Senna',
      regionName: 'Île-de-France',
      lon: 2.35,
      lat: 48.85,
      terrain: 'urbano',
      isCapital: true,
      cities: [
        { name: 'Parigi', isCapital: true, vp: 28 },
        { name: 'Versailles', vp: 3 },
        { name: 'Fontainebleau', vp: 2 },
      ],
    },
    {
      name: 'Rouen & Caen',
      regionName: 'Normandia',
      lon: 0.1,
      lat: 49.25,
      terrain: 'pianura',
      cities: [
        { name: 'Rouen', vp: 5 },
        { name: 'Cherbourg', vp: 3 },
        { name: 'Caen', vp: 3 },
        { name: 'Le Havre', vp: 2 },
      ],
    },
    {
      name: 'Lilla & Calais',
      regionName: 'Alta Francia',
      lon: 2.8,
      lat: 50.45,
      terrain: 'pianura',
      cities: [
        { name: 'Lilla', vp: 7 },
        { name: 'Calais', vp: 3 },
        { name: 'Amiens', vp: 3 },
        { name: 'Dunkerque', vp: 2 },
      ],
    },
    {
      name: 'Rennes & Brest',
      regionName: 'Bretagna',
      lon: -2.8,
      lat: 48.15,
      terrain: 'collina',
      cities: [
        { name: 'Brest', vp: 5 },
        { name: 'Rennes', vp: 4 },
        { name: 'Lorient', vp: 2 },
      ],
    },
    {
      name: 'Nantes & Angers',
      regionName: 'Paesi della Loira',
      lon: -0.75,
      lat: 47.45,
      terrain: 'pianura',
      cities: [
        { name: 'Nantes', vp: 5 },
        { name: 'Angers', vp: 3 },
        { name: 'Le Mans', vp: 2 },
      ],
    },
    {
      name: 'Orléans & Tours',
      regionName: 'Centro-Valle della Loira',
      lon: 1.55,
      lat: 47.45,
      terrain: 'pianura',
      cities: [
        { name: 'Orléans', vp: 4 },
        { name: 'Tours', vp: 3 },
        { name: 'Bourges', vp: 2 },
      ],
    },
    {
      name: 'Strasburgo & Metz',
      regionName: 'Grande Est',
      lon: 6.55,
      lat: 48.75,
      terrain: 'foresta',
      cities: [
        { name: 'Strasburgo', vp: 7 },
        { name: 'Metz', vp: 4 },
        { name: 'Reims', vp: 4 },
        { name: 'Nancy', vp: 2 },
      ],
    },
    {
      name: 'Digione & Besançon',
      regionName: 'Borgogna-Franca Contea',
      lon: 4.85,
      lat: 47.25,
      terrain: 'collina',
      cities: [
        { name: 'Digione', vp: 4 },
        { name: 'Besançon', vp: 3 },
        { name: 'Auxerre', vp: 2 },
      ],
    },
    {
      name: 'Lione & Grenoble',
      regionName: 'Alvernia-Rodano-Alpi',
      lon: 4.85,
      lat: 45.75,
      terrain: 'montagna',
      cities: [
        { name: 'Lione', vp: 9 },
        { name: 'Grenoble', vp: 3 },
        { name: 'Clermont-Ferrand', vp: 3 },
        { name: 'Saint-Étienne', vp: 2 },
      ],
    },
    {
      name: 'Bordeaux & Limoges',
      regionName: 'Nuova Aquitania',
      lon: -0.45,
      lat: 44.95,
      terrain: 'pianura',
      cities: [
        { name: 'Bordeaux', vp: 8 },
        { name: 'Limoges', vp: 3 },
        { name: 'Poitiers', vp: 2 },
        { name: 'Bayonne', vp: 2 },
      ],
    },
    {
      name: 'Tolosa & Montpellier',
      regionName: 'Occitania',
      lon: 1.95,
      lat: 43.65,
      terrain: 'collina',
      cities: [
        { name: 'Tolosa', vp: 6 },
        { name: 'Montpellier', vp: 4 },
        { name: 'Perpignano', vp: 2 },
        { name: 'Nîmes', vp: 2 },
      ],
    },
    {
      name: 'Marsiglia & Tolone',
      regionName: 'Provenza-Alpi-Costa Azzurra',
      lon: 5.65,
      lat: 43.55,
      terrain: 'montagna',
      cities: [
        { name: 'Marsiglia', vp: 9 },
        { name: 'Tolone', vp: 4 },
        { name: 'Nizza', vp: 4 },
        { name: 'Avignone', vp: 2 },
      ],
    },
    {
      name: 'Ajaccio & Bastia',
      regionName: 'Corsica',
      lon: 9.05,
      lat: 42.15,
      terrain: 'montagna',
      cities: [
        { name: 'Ajaccio', vp: 3 },
        { name: 'Bastia', vp: 2 },
      ],
    },
  ],

  germania: [
    {
      name: 'Berlino & Potsdam',
      regionName: 'Brandeburgo',
      lon: 13.4,
      lat: 52.52,
      terrain: 'urbano',
      isCapital: true,
      cities: [
        { name: 'Berlino', isCapital: true, vp: 30 },
        { name: 'Potsdam', vp: 3 },
        { name: 'Cottbus', vp: 2 },
      ],
    },
    {
      name: 'Rostock & Schwerin',
      regionName: 'Meclemburgo-Pomerania Anteriore',
      lon: 12.6,
      lat: 53.75,
      terrain: 'pianura',
      cities: [
        { name: 'Rostock', vp: 5 },
        { name: 'Schwerin', vp: 3 },
        { name: 'Stralsund', vp: 2 },
      ],
    },
    {
      name: 'Amburgo & Kiel',
      regionName: 'Schleswig-Holstein',
      lon: 9.95,
      lat: 53.75,
      terrain: 'urbano',
      cities: [
        { name: 'Amburgo', vp: 10 },
        { name: 'Kiel', vp: 4 },
        { name: 'Lubecca', vp: 3 },
      ],
    },
    {
      name: 'Hannover & Brema',
      regionName: 'Bassa Sassonia',
      lon: 9.45,
      lat: 52.45,
      terrain: 'pianura',
      cities: [
        { name: 'Hannover', vp: 7 },
        { name: 'Brema', vp: 4 },
        { name: 'Braunschweig', vp: 3 },
        { name: 'Osnabrück', vp: 2 },
      ],
    },
    {
      name: 'Colonia & Bacino della Ruhr',
      regionName: 'Renania Settentrionale-Vestfalia',
      lon: 7.05,
      lat: 51.35,
      terrain: 'urbano',
      cities: [
        { name: 'Colonia', vp: 9 },
        { name: 'Essen', vp: 6 },
        { name: 'Dortmund', vp: 4 },
        { name: 'Düsseldorf', vp: 4 },
      ],
    },
    {
      name: 'Francoforte & Kassel',
      regionName: 'Assia',
      lon: 8.85,
      lat: 50.35,
      terrain: 'collina',
      cities: [
        { name: 'Francoforte', vp: 8 },
        { name: 'Wiesbaden', vp: 3 },
        { name: 'Kassel', vp: 3 },
      ],
    },
    {
      name: 'Magonza & Coblenza',
      regionName: 'Renania-Palatinato',
      lon: 7.35,
      lat: 49.95,
      terrain: 'collina',
      cities: [
        { name: 'Magonza', vp: 5 },
        { name: 'Coblenza', vp: 3 },
        { name: 'Treviri', vp: 2 },
      ],
    },
    {
      name: 'Dresda & Lipsia',
      regionName: 'Sassonia',
      lon: 13.15,
      lat: 51.05,
      terrain: 'collina',
      cities: [
        { name: 'Dresda', vp: 7 },
        { name: 'Lipsia', vp: 5 },
        { name: 'Chemnitz', vp: 3 },
      ],
    },
    {
      name: 'Stoccarda & Foresta Nera',
      regionName: 'Baden-Württemberg',
      lon: 8.85,
      lat: 48.65,
      terrain: 'foresta',
      cities: [
        { name: 'Stoccarda', vp: 7 },
        { name: 'Mannheim', vp: 3 },
        { name: 'Karlsruhe', vp: 3 },
        { name: 'Friburgo', vp: 2 },
      ],
    },
    {
      name: 'Norimberga & Franconia',
      regionName: 'Baviera',
      lon: 11.08,
      lat: 49.45,
      terrain: 'collina',
      cities: [
        { name: 'Norimberga', vp: 6 },
        { name: 'Würzburg', vp: 3 },
        { name: 'Ratisbona', vp: 2 },
      ],
    },
    {
      name: 'Monaco & Alpi Bavaresi',
      regionName: 'Baviera',
      lon: 11.65,
      lat: 48.13,
      terrain: 'montagna',
      cities: [
        { name: 'Monaco di Baviera', vp: 10 },
        { name: 'Augusta', vp: 3 },
        { name: 'Ingolstadt', vp: 2 },
      ],
    },
  ],

  'regno-unito': [
    {
      name: 'Londra & Tamigi',
      regionName: 'Inghilterra Sud-Orientale',
      lon: -0.12,
      lat: 51.5,
      terrain: 'urbano',
      isCapital: true,
      cities: [
        { name: 'Londra', isCapital: true, vp: 30 },
        { name: 'Dover', vp: 3 },
        { name: 'Portsmouth', vp: 3 },
        { name: 'Oxford', vp: 2 },
      ],
    },
    {
      name: 'Bristol & Plymouth',
      regionName: 'Inghilterra Sud-Occidentale',
      lon: -3.15,
      lat: 51.05,
      terrain: 'collina',
      cities: [
        { name: 'Bristol', vp: 6 },
        { name: 'Plymouth', vp: 4 },
        { name: 'Exeter', vp: 2 },
      ],
    },
    {
      name: 'Birmingham & Coventry',
      regionName: 'Midlands',
      lon: -1.75,
      lat: 52.55,
      terrain: 'urbano',
      cities: [
        { name: 'Birmingham', vp: 9 },
        { name: 'Coventry', vp: 3 },
        { name: 'Nottingham', vp: 3 },
      ],
    },
    {
      name: 'Cardiff & Swansea',
      regionName: 'Galles',
      lon: -3.65,
      lat: 52.25,
      terrain: 'montagna',
      cities: [
        { name: 'Cardiff', vp: 5 },
        { name: 'Swansea', vp: 3 },
        { name: 'Bangor', vp: 2 },
      ],
    },
    {
      name: 'Manchester & Liverpool',
      regionName: 'Inghilterra Settentrionale',
      lon: -2.45,
      lat: 53.55,
      terrain: 'urbano',
      cities: [
        { name: 'Manchester', vp: 8 },
        { name: 'Liverpool', vp: 6 },
        { name: 'Sheffield', vp: 3 },
      ],
    },
    {
      name: 'York & Newcastle',
      regionName: 'Inghilterra Settentrionale',
      lon: -1.35,
      lat: 54.45,
      terrain: 'collina',
      cities: [
        { name: 'Newcastle', vp: 6 },
        { name: 'York', vp: 3 },
        { name: 'Leeds', vp: 3 },
      ],
    },
    {
      name: 'Edimburgo & Glasgow',
      regionName: 'Scozia',
      lon: -3.65,
      lat: 55.95,
      terrain: 'collina',
      cities: [
        { name: 'Edimburgo', vp: 7 },
        { name: 'Glasgow', vp: 6 },
        { name: 'Dundee', vp: 2 },
      ],
    },
    {
      name: 'Highlands & Aberdeen',
      regionName: 'Scozia',
      lon: -4.15,
      lat: 57.35,
      terrain: 'montagna',
      cities: [
        { name: 'Aberdeen', vp: 4 },
        { name: 'Inverness', vp: 2 },
      ],
    },
    {
      name: 'Belfast & Derry',
      regionName: 'Irlanda del Nord',
      lon: -6.45,
      lat: 54.6,
      terrain: 'collina',
      cities: [
        { name: 'Belfast', vp: 6 },
        { name: 'Derry', vp: 2 },
      ],
    },
  ],

  spagna: [
    {
      name: 'Madrid & Toledo',
      regionName: 'Comunità di Madrid',
      lon: -3.7,
      lat: 40.42,
      terrain: 'urbano',
      isCapital: true,
      cities: [
        { name: 'Madrid', isCapital: true, vp: 24 },
        { name: 'Toledo', vp: 3 },
        { name: 'Alcalá', vp: 2 },
      ],
    },
    {
      name: 'La Coruña & Vigo',
      regionName: 'Galizia',
      lon: -8.1,
      lat: 42.85,
      terrain: 'montagna',
      cities: [
        { name: 'La Coruña', vp: 4 },
        { name: 'Vigo', vp: 3 },
        { name: 'Santiago', vp: 2 },
      ],
    },
    {
      name: 'Oviedo & Gijón',
      regionName: 'Asturie',
      lon: -5.85,
      lat: 43.35,
      terrain: 'montagna',
      cities: [
        { name: 'Oviedo', vp: 4 },
        { name: 'Gijón', vp: 3 },
      ],
    },
    {
      name: 'Bilbao & San Sebastián',
      regionName: 'Paesi Baschi',
      lon: -2.4,
      lat: 42.95,
      terrain: 'montagna',
      cities: [
        { name: 'Bilbao', vp: 6 },
        { name: 'San Sebastián', vp: 3 },
        { name: 'Pamplona', vp: 2 },
      ],
    },
    {
      name: 'Valladolid & Burgos',
      regionName: 'Castiglia e León',
      lon: -4.8,
      lat: 41.65,
      terrain: 'collina',
      cities: [
        { name: 'Valladolid', vp: 5 },
        { name: 'Burgos', vp: 3 },
        { name: 'Salamanca', vp: 2 },
        { name: 'León', vp: 2 },
      ],
    },
    {
      name: 'Barcellona & Tarragona',
      regionName: 'Catalogna',
      lon: 1.85,
      lat: 41.55,
      terrain: 'urbano',
      cities: [
        { name: 'Barcellona', vp: 11 },
        { name: 'Tarragona', vp: 3 },
        { name: 'Girona', vp: 2 },
      ],
    },
    {
      name: 'Saragozza & Ebro',
      regionName: 'Aragona',
      lon: -0.88,
      lat: 41.45,
      terrain: 'collina',
      cities: [
        { name: 'Saragozza', vp: 6 },
        { name: 'Huesca', vp: 2 },
        { name: 'Teruel', vp: 2 },
      ],
    },
    {
      name: 'Valencia & Alicante',
      regionName: 'Comunità Valenciana',
      lon: -0.45,
      lat: 39.35,
      terrain: 'pianura',
      cities: [
        { name: 'Valencia', vp: 8 },
        { name: 'Alicante', vp: 3 },
        { name: 'Murcia', vp: 3 },
      ],
    },
    {
      name: 'Siviglia & Cadice',
      regionName: 'Andalusia',
      lon: -5.9,
      lat: 37.38,
      terrain: 'pianura',
      cities: [
        { name: 'Siviglia', vp: 8 },
        { name: 'Cadice', vp: 3 },
        { name: 'Cordova', vp: 3 },
      ],
    },
    {
      name: 'Granada & Malaga',
      regionName: 'Andalusia',
      lon: -3.6,
      lat: 37.18,
      terrain: 'montagna',
      cities: [
        { name: 'Malaga', vp: 5 },
        { name: 'Granada', vp: 4 },
        { name: 'Almería', vp: 2 },
      ],
    },
  ],

  brasile: [
    {
      name: 'Rio de Janeiro & Guanabara',
      regionName: 'Rio de Janeiro',
      lon: -43.2,
      lat: -22.9,
      terrain: 'urbano',
      isCapital: true,
      cities: [
        { name: 'Rio de Janeiro', isCapital: true, vp: 24 },
        { name: 'Niterói', vp: 3 },
        { name: 'Vitória', vp: 2 },
      ],
    },
    {
      name: 'San Paolo & Santos',
      regionName: 'San Paolo',
      lon: -47.2,
      lat: -23.1,
      terrain: 'urbano',
      cities: [
        { name: 'San Paolo', vp: 14 },
        { name: 'Santos', vp: 3 },
        { name: 'Campinas', vp: 3 },
      ],
    },
    {
      name: 'Belo Horizonte & Altopiano',
      regionName: 'Minas Gerais',
      lon: -44.8,
      lat: -18.5,
      terrain: 'collina',
      cities: [
        { name: 'Belo Horizonte', vp: 7 },
        { name: 'Uberlândia', vp: 3 },
        { name: 'Juiz de Fora', vp: 2 },
      ],
    },
    {
      name: 'Salvador & Sertão',
      regionName: 'Bahia',
      lon: -40.8,
      lat: -12.4,
      terrain: 'collina',
      cities: [
        { name: 'Salvador', vp: 7 },
        { name: 'Feira de Santana', vp: 3 },
        { name: 'Ilhéus', vp: 2 },
      ],
    },
    {
      name: 'Recife & Fortaleza',
      regionName: 'Pernambuco',
      lon: -37.6,
      lat: -6.8,
      terrain: 'pianura',
      cities: [
        { name: 'Recife', vp: 6 },
        { name: 'Fortaleza', vp: 5 },
        { name: 'Natal', vp: 2 },
      ],
    },
    {
      name: 'São Luís & Tocantins',
      regionName: 'Maranhão',
      lon: -46.8,
      lat: -7.5,
      terrain: 'giungla',
      cities: [
        { name: 'São Luís', vp: 4 },
        { name: 'Palmas', vp: 2 },
        { name: 'Imperatriz', vp: 2 },
      ],
    },
    {
      name: 'Manaus & Alto Rio delle Amazzoni',
      regionName: 'Amazonas',
      lon: -64.5,
      lat: -4.2,
      terrain: 'giungla',
      cities: [
        { name: 'Manaus', vp: 6 },
        { name: 'Porto Velho', vp: 2 },
        { name: 'Rio Branco', vp: 2 },
      ],
    },
    {
      name: 'Belém & Delta Amazzonico',
      regionName: 'Pará',
      lon: -52.8,
      lat: -3.5,
      terrain: 'giungla',
      cities: [
        { name: 'Belém', vp: 6 },
        { name: 'Santarém', vp: 2 },
        { name: 'Macapá', vp: 2 },
      ],
    },
    {
      name: 'Cuiabá & Pantanal',
      regionName: 'Mato Grosso',
      lon: -55.8,
      lat: -15.4,
      terrain: 'pianura',
      cities: [
        { name: 'Cuiabá', vp: 4 },
        { name: 'Goiânia', vp: 4 },
        { name: 'Campo Grande', vp: 3 },
      ],
    },
    {
      name: 'Curitiba & Florianópolis',
      regionName: 'Paraná',
      lon: -50.8,
      lat: -25.4,
      terrain: 'foresta',
      cities: [
        { name: 'Curitiba', vp: 6 },
        { name: 'Florianópolis', vp: 3 },
        { name: 'Londrina', vp: 2 },
      ],
    },
    {
      name: 'Porto Alegre & Pampa Gaucha',
      regionName: 'Rio Grande do Sul',
      lon: -52.8,
      lat: -29.9,
      terrain: 'pianura',
      cities: [
        { name: 'Porto Alegre', vp: 7 },
        { name: 'Pelotas', vp: 2 },
        { name: 'Caxias do Sul', vp: 2 },
      ],
    },
  ],

  argentina: [
    {
      name: 'Buenos Aires & Río de la Plata',
      regionName: 'Buenos Aires',
      lon: -58.8,
      lat: -35.2,
      terrain: 'urbano',
      isCapital: true,
      cities: [
        { name: 'Buenos Aires', isCapital: true, vp: 24 },
        { name: 'La Plata', vp: 3 },
        { name: 'Mar del Plata', vp: 3 },
      ],
    },
    {
      name: 'Rosario & Santa Fe',
      regionName: 'Santa Fe',
      lon: -61.2,
      lat: -32.4,
      terrain: 'pianura',
      cities: [
        { name: 'Rosario', vp: 7 },
        { name: 'Santa Fe', vp: 3 },
        { name: 'Paraná', vp: 2 },
      ],
    },
    {
      name: 'Córdoba & Sierras',
      regionName: 'Córdoba',
      lon: -64.2,
      lat: -31.8,
      terrain: 'collina',
      cities: [
        { name: 'Córdoba', vp: 7 },
        { name: 'Río Cuarto', vp: 2 },
        { name: 'Villa María', vp: 2 },
      ],
    },
    {
      name: 'Corrientes & Posadas',
      regionName: 'Corrientes',
      lon: -57.6,
      lat: -28.4,
      terrain: 'pianura',
      cities: [
        { name: 'Corrientes', vp: 4 },
        { name: 'Posadas', vp: 2 },
        { name: 'Resistencia', vp: 2 },
      ],
    },
    {
      name: 'Salta & Tucumán',
      regionName: 'Salta',
      lon: -65.2,
      lat: -25.8,
      terrain: 'montagna',
      cities: [
        { name: 'Tucumán', vp: 5 },
        { name: 'Salta', vp: 3 },
        { name: 'San Salvador de Jujuy', vp: 2 },
      ],
    },
    {
      name: 'Mendoza & San Juan',
      regionName: 'Mendoza',
      lon: -68.6,
      lat: -33.2,
      terrain: 'montagna',
      cities: [
        { name: 'Mendoza', vp: 6 },
        { name: 'San Juan', vp: 2 },
        { name: 'San Rafael', vp: 2 },
      ],
    },
    {
      name: 'Neuquén & Bahía Blanca',
      regionName: 'Río Negro',
      lon: -67.2,
      lat: -40.8,
      terrain: 'collina',
      cities: [
        { name: 'Bahía Blanca', vp: 4 },
        { name: 'Neuquén', vp: 3 },
        { name: 'Bariloche', vp: 2 },
      ],
    },
    {
      name: 'Comodoro Rivadavia & Ushuaia',
      regionName: 'Santa Cruz',
      lon: -69.5,
      lat: -48.5,
      terrain: 'montagna',
      cities: [
        { name: 'Comodoro Rivadavia', vp: 3 },
        { name: 'Río Gallegos', vp: 2 },
        { name: 'Ushuaia', vp: 2 },
      ],
    },
  ],
};

/**
 * Authentic administrative/historical region names for nations generated via organic subdivision
 * (completely eliminates fake "<Stato> Settentrionale" or "Regione di <Capitale>" names!).
 */
export const REAL_FALLBACK_REGIONS_BY_SLUG: Record<string, string[]> = {
  albania: ['Tirana', 'Scutari', 'Valona', 'Coriza'],
  austria: ['Bassa Austria', 'Stiria', 'Tirolo', 'Alta Austria', 'Carinzia', 'Salisburghese'],
  belgio: ['Brabante', 'Fiandre', 'Vallonia', 'Liegi'],
  'paesi-bassi': ['Olanda Settentrionale', 'Olanda Meridionale', 'Brabante Settentrionale', 'Gheldria', 'Frisia'],
  svizzera: ['Berna', 'Zurigo', 'Romandia', 'Canton Ticino', 'Grigioni'],
  portogallo: ['Estremadura', 'Norte', 'Alentejo', 'Beira', 'Algarve'],
  irlanda: ['Leinster', 'Munster', 'Connacht', 'Ulster Meridionale'],
  islanda: ['Reykjavík', 'Norðurland', 'Austurland', 'Vestfirðir'],
  danimarca: ['Selandia', 'Jutland', 'Fionia'],
  polonia: ['Masovia', 'Piccola Polonia', 'Grande Polonia', 'Slesia', 'Pomerania', 'Lublino', 'Podlachia'],
  cecoslovacchia: ['Boemia', 'Moravia', 'Slovacchia Occidentale', 'Slovacchia Orientale', 'Rutenia Carpatica'],
  'repubblica-ceca': ['Boemia Centrale', 'Moravia', 'Boemia Settentrionale', 'Boemia Meridionale'],
  slovacchia: ['Bratislava', 'Košice', 'Žilina', 'Banská Bystrica'],
  ungheria: ['Ungheria Centrale', 'Transdanubio', 'Alföld', 'Borsod & Bükk'],
  romania: ['Valacchia', 'Transilvania', 'Moldavia', 'Banato', 'Dobrugia', 'Oltenia'],
  bulgaria: ['Sofia', 'Tracia Settentrionale', 'Mesia', 'Dobrugia Meridionale'],
  grecia: ['Attica', 'Macedonia', 'Peloponneso', 'Tessaglia', 'Epiro', 'Creta', 'Tracia'],
  jugoslavia: ['Serbia', 'Croazia', 'Slovenia', 'Bosnia', 'Dalmazia', 'Macedonia', 'Montenegro', 'Vojvodina'],
  serbia: ['Belgrado', 'Šumadija', 'Vojvodina', 'Raška & Nišava'],
  croazia: ['Zagabria', 'Slavonia', 'Dalmazia', 'Istria'],
  'bosnia-ed-erzegovina': ['Bosnia Centrale', 'Erzegovina', 'Krajina Bosniaca', 'Posavina'],
  slovenia: ['Carniola', 'Stiria Slovena', 'Litorale Sloveno'],
  montenegro: ['Podgorica', 'Bocche di Cattaro', 'Durmitor'],
  'macedonia-del-nord': ['Skopje', 'Pelagonia', 'Vardar'],
  ucraina: ['Oblast’ di Kiev', 'Galizia', 'Slobozhanshchyna', 'Podolia', 'Tavria', 'Donbass', 'Volinia', 'Crimea'],
  bielorussia: ['Oblast’ di Minsk', 'Oblast’ di Brest', 'Oblast’ di Gomel', 'Oblast’ di Vitebsk', 'Oblast’ di Grodno'],
  moldavia: ['Chișinău', 'Bessarabia Settentrionale', 'Bessarabia Meridionale'],
  estonia: ['Harjumaa', 'Tartumaa', 'Virumaa'],
  lettonia: ['Vidzeme', 'Curlandia', 'Letgallia', 'Semgallia'],
  lituania: ['Aukštaitija', 'Samogizia', 'Dzūkija', 'Suvalkija'],
  georgia: ['Cartalia', 'Imerezia', 'Cachezia', 'Agiaria'],
  armenia: ['Ararat', 'Shirak', 'Syunik', 'Lori'],
  azerbaigian: ['Absheron', 'Aran', 'Ganja-Qazax', 'Lankaran'],
  tunisia: ['Tunisi', 'Sahel Tunisino', 'Sfax', 'Capo Bon', 'Djerid'],
  siria: ['Damasco', 'Aleppo', 'Homs', 'Latakia', 'Al-Jazira'],
  libano: ['Beirut', 'Monte Libano', 'Bekaa'],
  giordania: ['Amman', 'Irbid', 'Ma’an', 'Zarqa'],
  israele: ['Gerusalemme', 'Galilea', 'Negev'],
  palestina: ['Cisgiordania', 'Gaza'],
  'mandato-di-palestina': ['Gerusalemme', 'Galilea', 'Negev'],
  yemen: ['Sana’a', 'Aden', 'Hadramaut', 'Ta’izz'],
  oman: ['Mascate', 'Dhofar', 'Al Batinah', 'Ad Dakhiliyah'],
  'emirati-arabi-uniti': ['Abu Dhabi', 'Dubai', 'Sharjah'],
  uzbekistan: ['Tashkent', 'Samarcanda', 'Bukhara', 'Khorezm', 'Fergana'],
  turkmenistan: ['Ahal', 'Balkan', 'Mary', 'Lebap', 'Dashoguz'],
  kirghizistan: ['Chüy', 'Osh', 'Issyk-Kul', 'Naryn'],
  tagikistan: ['Sughd', 'Khatlon', 'Badakhshan'],
  'corea-del-sud': ['Gyeonggi', 'Gyeongsang', 'Jeolla', 'Chungcheong', 'Gangwon'],
  'corea-del-nord': ['Pyongan', 'Hamgyong', 'Hwanghae', 'Kangwon'],
  cambogia: ['Phnom Penh', 'Battambang', 'Siem Reap', 'Kampot'],
  laos: ['Vientiane', 'Luang Prabang', 'Savannakhet', 'Champasak'],
  nepal: ['Bagmati', 'Gandaki', 'Karnali', 'Koshi'],
  bangladesh: ['Dacca', 'Chittagong', 'Rajshahi', 'Khulna', 'Sylhet'],
  'sri-lanka': ['Provincia Occidentale', 'Provincia Centrale', 'Jaffna'],
  cuba: ['L’Avana', 'Matanzas', 'Camagüey', 'Oriente'],
  'repubblica-dominicana': ['Cibao', 'Ozama', 'Enriquillo'],
  haiti: ['Ovest', 'Artibonite', 'Nord'],
  guatemala: ['Altopiano Centrale', 'Petén', 'Quetzaltenango'],
  honduras: ['Francisco Morazán', 'Cortés', 'Olancho'],
  nicaragua: ['Managua', 'León', 'Zelaya'],
  'costa-rica': ['Valle Centrale', 'Guanacaste', 'Limón'],
  panama: ['Panamá', 'Chiriquí', 'Darién'],
  ecuador: ['Pichincha', 'Guayas', 'Azuay', 'Oriente'],
  paraguay: ['Asunción', 'Chaco Paraguaiano', 'Alto Paraná', 'Itapúa'],
  uruguay: ['Montevideo', 'Litorale', 'Pampa Orientale', 'Rivera'],
  guyana: ['Demerara', 'Essequibo', 'Berbice'],
  suriname: ['Paramaribo', 'Sipaliwini', 'Marowijne'],
  ghana: ['Ashanti', 'Accra', 'Tamale', 'Volta'],
  camerun: ['Yaoundé & Mfoundi', 'Litorale', 'Adamaoua', 'Estremo Nord'],
  senegal: ['Dakar', 'Saint-Louis', 'Casamance', 'Tambacounda'],
  'costa-davorio': ['Abidjan', 'Yamoussoukro', 'Korhogo', 'San-Pédro'],
  guinea: ['Conakry', 'Fouta Djallon', 'Alta Guinea', 'Guinea Forestale'],
  'burkina-faso': ['Kadiogo', 'Hauts-Bassins', 'Sahel'],
  benin: ['Atlantique', 'Borgou', 'Atakora'],
  togo: ['Marittima', 'Altopiani', 'Savane'],
  gabon: ['Estuaire', 'Ogooué', 'Woleu-Ntem'],
  congo: ['Brazzaville', 'Kouilou', 'Sangha'],
  'repubblica-centrafricana': ['Bangui', 'Ouham', 'Haute-Kotto', 'Mbomou'],
  'sud-sudan': ['Equatoria', 'Bahr el Ghazal', 'Alto Nilo'],
  eritrea: ['Maekel', 'Mar Rosso Settentrionale', 'Gash-Barka'],
  uganda: ['Buganda', 'Ankole', 'Acholi', 'Busoga'],
  zambia: ['Lusaka', 'Copperbelt', 'Barotseland', 'Luapula'],
  zimbabwe: ['Mashonaland', 'Matabeleland', 'Manicaland'],
  malawi: ['Lilongwe', 'Blantyre', 'Mzuzu'],
  zanzibar: ['Unguja', 'Pemba'],
  cipro: ['Nicosia', 'Limassol', 'Famagosta'],
};

/**
 * Exact authentic administrative/geographic region name & real city lists for curated seed titles
 * (Russia, USA, China, WW2 China Warlords, North Africa, Turkey, India, Australia, Canada, etc.)
 * so NO region ever gets a city name parsed as its regionName (e.g. "Mosca" -> "Oblast' di Mosca",
 * "Pechino & Pianura dell'Hebei" -> "Hebei", "Il Cairo & Delta del Nilo" -> "Basso Egitto").
 */
const CURATED_SEED_REGION_OVERRIDES: Record<
  string,
  { regionName: string; cities: string[] }
> = {
  // Poland, Greece, Ukraine, Hungary, Romania, Austria, Czechoslovakia, Albania
  'Varsavia & Masovia': { regionName: 'Masovia', cities: ['Varsavia', 'Radom', 'Płock'] },
  'Pomerania & Danzica': { regionName: 'Pomerania', cities: ['Danzica', 'Stettino', 'Gdynia'] },
  'Grande Polonia (Poznań)': { regionName: 'Grande Polonia', cities: ['Poznań', 'Bydgoszcz', 'Kalisz'] },
  'Slesia (Breslavia)': { regionName: 'Slesia', cities: ['Breslavia', 'Katowice', 'Opole'] },
  'Piccola Polonia (Cracovia)': { regionName: 'Piccola Polonia', cities: ['Cracovia', 'Tarnów', 'Rzeszów'] },
  'Polonia Orientale (Lublino)': { regionName: 'Voivodato di Lublino', cities: ['Lublino', 'Białystok', 'Zamość'] },
  'Tracia & Salonicco': { regionName: 'Macedonia', cities: ['Salonicco', 'Kavala', 'Alessandropoli'] },
  'Epiro & Tessaglia': { regionName: 'Tessaglia & Epiro', cities: ['Larissa', 'Giannina', 'Volo'] },
  'Attica (Atene)': { regionName: 'Attica', cities: ['Atene', 'Il Pireo', 'Calcide'] },
  'Peloponneso (Patrasso)': { regionName: 'Peloponneso', cities: ['Patrasso', 'Calamata', 'Corinto'] },
  'Creta & Egeo': { regionName: 'Creta', cities: ['Candia', 'La Canea', 'Rodi'] },
  'Galizia (Leopoli)': { regionName: 'Galizia', cities: ['Leopoli', 'Ivano-Frankivs’k', 'Ternopil’'] },
  'Kiev & Nord Ucraina': { regionName: 'Oblast’ di Kiev', cities: ['Kiev', 'Černihiv', 'Žytomyr'] },
  'Odessa & Costa Sud': { regionName: 'Oblast’ di Odessa', cities: ['Odessa', 'Mykolaïv', 'Cherson'] },
  'Dnipro & Ucraina Centrale': { regionName: 'Oblast’ di Dnipropetrovs’k', cities: ['Dnipro', 'Zaporižžja', 'Poltava'] },
  'Kharkiv & Nord-Est': { regionName: 'Oblast’ di Charkiv', cities: ['Kharkiv', 'Sumy', 'Kremenchuk'] },
  'Donbass & Crimea': { regionName: 'Donbass', cities: ['Donetsk', 'Luhansk', 'Mariupol’', 'Sebastopoli'] },
  'Transdanubio (Győr)': { regionName: 'Transdanubio', cities: ['Győr', 'Székesfehérvár', 'Sopron'] },
  'Ungheria Centrale (Budapest)': { regionName: 'Pest & Budapest', cities: ['Budapest', 'Vác', 'Cegléd'] },
  'Grande Pianura (Debrecen)': { regionName: 'Alföld Settentrionale', cities: ['Debrecen', 'Miskolc', 'Nyíregyháza'] },
  'Ungheria Sud (Szeged)': { regionName: 'Alföld Meridionale', cities: ['Szeged', 'Pécs', 'Kecskemét'] },
  'Scutari (Albania Nord)': { regionName: 'Scutari', cities: ['Scutari', 'Kukës', 'Lezhë'] },
  'Tirana (Albania Centro)': { regionName: 'Tirana', cities: ['Tirana', 'Durazzo', 'Elbasan'] },
  'Valona & Argirocastro': { regionName: 'Valona', cities: ['Valona', 'Argirocastro', 'Coriza'] },
  'Valacchia (Bucarest)': { regionName: 'Valacchia', cities: ['Bucarest', 'Ploiești', 'Pitești'] },
  'Oltenia & Banato': { regionName: 'Banato & Oltenia', cities: ['Timișoara', 'Craiova', 'Arad'] },
  'Transilvania (Cluj)': { regionName: 'Transilvania', cities: ['Cluj-Napoca', 'Brașov', 'Sibiu'] },
  'Moldavia Romena (Iași)': { regionName: 'Moldavia Romena', cities: ['Iași', 'Bacău', 'Galați'] },
  'Dobrugia (Costanza)': { regionName: 'Dobrugia', cities: ['Costanza', 'Tulcea', 'Mangalia'] },
  'Boemia Occidentale': { regionName: 'Boemia Occidentale', cities: ['Plzeň', 'Karlovy Vary', 'České Budějovice'] },
  'Boemia Centrale (Praga)': { regionName: 'Boemia Centrale', cities: ['Praga', 'Liberec', 'Hradec Králové'] },
  'Moravia (Brno)': { regionName: 'Moravia', cities: ['Brno', 'Ostrava', 'Olomouc'] },
  'Slovacchia (Bratislava)': { regionName: 'Slovacchia', cities: ['Bratislava', 'Košice', 'Žilina'] },
  'Bassa Austria (Vienna)': { regionName: 'Bassa Austria', cities: ['Vienna', 'Sankt Pölten', 'Wiener Neustadt'] },
  'Alta Austria (Linz)': { regionName: 'Alta Austria', cities: ['Linz', 'Wels', 'Steyr'] },
  'Tirolo & Salisburgo': { regionName: 'Tirolo', cities: ['Innsbruck', 'Salisburgo', 'Bregenz'] },
  'Stiria & Carinzia (Graz)': { regionName: 'Stiria', cities: ['Graz', 'Klagenfurt', 'Villaco'] },

  // Russia
  'Mosca & Regione Centrale': { regionName: 'Oblast’ di Mosca', cities: ['Mosca', 'Tula', 'Jaroslavl’', 'Kaluga'] },
  'San Pietroburgo & Novgorod': { regionName: 'Oblast’ di Leningrado', cities: ['San Pietroburgo', 'Velikij Novgorod', 'Pskov'] },
  'Carelia & Penisola di Kola': { regionName: 'Carelia', cities: ['Murmansk', 'Petrozavodsk', 'Kem’'] },
  'Arcangelo & Russia del Nord': { regionName: 'Oblast’ di Arcangelo', cities: ['Arcangelo', 'Vologda', 'Syktyvkar'] },
  'Smolensk & Pianura Occidentale': { regionName: 'Oblast’ di Smolensk', cities: ['Smolensk', 'Brjansk', 'Kursk', 'Voronež'] },
  'Bacino del Don (Rostov)': { regionName: 'Oblast’ di Rostov', cities: ['Rostov sul Don', 'Krasnodar', 'Taganrog'] },
  'Volga & Stalingrado': { regionName: 'Oblast’ di Volgograd', cities: ['Stalingrado', 'Saratov', 'Astrachan’'] },
  'Kazan & Medio Volga': { regionName: 'Tatarstan', cities: ['Kazan', 'Samara', 'Nižnij Novgorod'] },
  'Caucaso Settentrionale': { regionName: 'Caucaso Settentrionale', cities: ['Stavropol’', 'Groznyj', 'Machačkala'] },
  'Urali Settentrionali (Perm)': { regionName: 'Territorio di Perm’', cities: ['Perm’', 'Kirov', 'Iževsk'] },
  'Urali Meridionali (Sverdlovsk)': { regionName: 'Oblast’ di Sverdlovsk', cities: ['Sverdlovsk', 'Čeljabinsk', 'Ufa'] },
  'Bassopiano dell’Ob (Tjumen)': { regionName: 'Oblast’ di Tjumen’', cities: ['Tjumen’', 'Surgut', 'Salechard'] },
  'Siberia Occidentale (Omsk-Novosibirsk)': { regionName: 'Oblast’ di Novosibirsk', cities: ['Novosibirsk', 'Omsk', 'Tomsk'] },
  'Monti Altaj & Kuzbass': { regionName: 'Territorio dell’Altaj', cities: ['Barnaul', 'Kemerovo', 'Novokuzneck'] },
  'Tajmyr & Siberia Artica': { regionName: 'Tajmyr', cities: ['Noril’sk', 'Dudinka', 'Chatanga'] },
  'Siberia Centrale (Krasnojarsk)': { regionName: 'Territorio di Krasnojarsk', cities: ['Krasnojarsk', 'Abakan', 'Kansk'] },
  'Lago Bajkal (Irkutsk)': { regionName: 'Oblast’ di Irkutsk', cities: ['Irkutsk', 'Ulan-Udė', 'Bratsk'] },
  'Transbajkalia (Čita)': { regionName: 'Transbajkalia', cities: ['Čita', 'Blagoveščensk', 'Nerčinsk'] },
  'Jacuzia & Bacino della Lena': { regionName: 'Jacuzia', cities: ['Jakutsk', 'Mirnyj', 'Tiksi'] },
  'Bacino dell’Amur (Chabarovsk)': { regionName: 'Territorio di Chabarovsk', cities: ['Chabarovsk', 'Komsomol’sk', 'Birobidžan'] },
  'Primorje (Vladivostok)': { regionName: 'Primorje', cities: ['Vladivostok', 'Nachodka', 'Ussurijsk'] },
  'Kolyma & Kamčatka': { regionName: 'Kamčatka', cities: ['Petropavlovsk', 'Magadan', 'Anadyr’'] },

  // Turkey
  'Tracia & Istanbul': { regionName: 'Marmara', cities: ['Istanbul', 'Bursa', 'Edirne'] },
  'Egeo (Smirne)': { regionName: 'Regione dell’Egeo', cities: ['Smirne', 'Denizli', 'Manisa'] },
  'Anatolia Centrale (Ankara)': { regionName: 'Anatolia Centrale', cities: ['Ankara', 'Konya', 'Kayseri'] },
  'Costa Mediterranea (Antalya)': { regionName: 'Regione del Mediterraneo', cities: ['Antalya', 'Adana', 'Mersin'] },
  'Mar Nero (Trebisonda)': { regionName: 'Regione del Mar Nero', cities: ['Trebisonda', 'Samsun', 'Zonguldak'] },
  'Anatolia Orientale (Erzurum)': { regionName: 'Anatolia Orientale', cities: ['Erzurum', 'Diyarbakır', 'Van'] },

  // USA
  'Nuova Inghilterra (Boston/NY)': { regionName: 'Nuova Inghilterra', cities: ['New York', 'Boston', 'Filadelfia', 'Providence'] },
  'Costa Atlantica (Washington)': { regionName: 'Virginia & Maryland', cities: ['Washington D.C.', 'Baltimora', 'Richmond', 'Norfolk'] },
  'Appalachi & Valle dell’Ohio': { regionName: 'Ohio & Kentucky', cities: ['Pittsburgh', 'Cincinnati', 'Columbus', 'Louisville'] },
  'Sud-Est & Florida (Atlanta)': { regionName: 'Georgia & Florida', cities: ['Atlanta', 'Miami', 'Jacksonville', 'Charleston'] },
  'Grandi Laghi (Chicago/Detroit)': { regionName: 'Illinois & Michigan', cities: ['Chicago', 'Detroit', 'Milwaukee', 'Minneapolis'] },
  'Valle del Mississippi': { regionName: 'Louisiana & Tennessee', cities: ['New Orleans', 'Memphis', 'Saint Louis', 'Nashville'] },
  'Grandi Pianure Nord (Dakota)': { regionName: 'Dakota', cities: ['Fargo', 'Sioux Falls', 'Bismarck'] },
  'Grandi Pianure Sud (Kansas)': { regionName: 'Kansas & Oklahoma', cities: ['Kansas City', 'Oklahoma City', 'Omaha'] },
  'Texas & Golfo (Houston)': { regionName: 'Texas', cities: ['Houston', 'Dallas', 'San Antonio', 'Austin'] },
  'Montagne Rocciose Nord': { regionName: 'Montana & Idaho', cities: ['Billings', 'Boise', 'Cheyenne'] },
  'Montagne Rocciose Sud (Colorado)': { regionName: 'Colorado & Utah', cities: ['Denver', 'Salt Lake City', 'Colorado Springs'] },
  'Sud-Ovest & Deserto (Arizona)': { regionName: 'Arizona & Nuovo Messico', cities: ['Phoenix', 'Albuquerque', 'Tucson'] },
  'Nord-Ovest Pacifico (Seattle)': { regionName: 'Washington & Oregon', cities: ['Seattle', 'Portland', 'Spokane'] },
  'California (San Francisco/LA)': { regionName: 'California', cities: ['Los Angeles', 'San Francisco', 'San Diego', 'Sacramento'] },
  Alaska: { regionName: 'Alaska', cities: ['Anchorage', 'Fairbanks', 'Juneau'] },

  // China (Unified + WW2 Warlord Provinces)
  'Pechino & Pianura dell’Hebei': { regionName: 'Hebei', cities: ['Pechino', 'Tianjin', 'Shijiazhuang', 'Baoding'] },
  'Manciuria Sud (Liaoning)': { regionName: 'Liaoning', cities: ['Shenyang', 'Dalian', 'Anshan'] },
  'Manciuria Nord (Heilongjiang)': { regionName: 'Heilongjiang', cities: ['Harbin', 'Qiqihar', 'Mudanjiang'] },
  'Shandong & Fiume Giallo': { regionName: 'Shandong', cities: ['Jinan', 'Qingdao', 'Yantai'] },
  'Shanghai & Delta dello Yangtze': { regionName: 'Jiangsu', cities: ['Shanghai', 'Nanchino', 'Suzhou', 'Hangzhou'] },
  'Wuhan & Medio Yangtze': { regionName: 'Hubei', cities: ['Wuhan', 'Changsha', 'Nanchang'] },
  'Fujian & Zhejiang': { regionName: 'Fujian', cities: ['Fuzhou', 'Xiamen', 'Ningbo'] },
  'Canton & Guangdong': { regionName: 'Guangdong', cities: ['Canton', 'Shenzhen', 'Shantou'] },
  'Guangxi & Monti Nanling': { regionName: 'Guangxi', cities: ['Nanning', 'Guilin', 'Liuzhou'] },
  'Bacino del Sichuan (Chengdu)': { regionName: 'Sichuan', cities: ['Chengdu', 'Chongqing', 'Luzhou'] },
  'Altopiano dello Yunnan': { regionName: 'Yunnan', cities: ['Kunming', 'Dali', 'Qujing'] },
  'Shanxi & Shaanxi (Xi’an)': { regionName: 'Shaanxi', cities: ['Xi’an', 'Taiyuan', 'Yan’an'] },
  'Mongolia Interna': { regionName: 'Mongolia Interna', cities: ['Hohhot', 'Baotou', 'Chifeng'] },
  'Corridoio del Gansu & Qinghai': { regionName: 'Gansu', cities: ['Lanzhou', 'Xining', 'Tianshui'] },
  'Xinjiang & Bacino del Tarim': { regionName: 'Xinjiang', cities: ['Ürümqi', 'Kashgar', 'Turpan'] },
  'Altopiano del Tibet (Lhasa)': { regionName: 'Tibet', cities: ['Lhasa', 'Shigatse', 'Qamdo'] },
  'Hsinking & Jilin': { regionName: 'Jilin', cities: ['Hsinking', 'Jilin', 'Yanji'] },
  'Mukden & Liaoning': { regionName: 'Liaoning', cities: ['Mukden', 'Dalian', 'Jinzhou'] },
  'Harbin & Heilongjiang': { regionName: 'Heilongjiang', cities: ['Harbin', 'Qiqihar', 'Jiamusi'] },
  'Ürümqi & Zungaria': { regionName: 'Zungaria', cities: ['Ürümqi', 'Karamay', 'Yining'] },
  'Kashgar & Bacino del Tarim': { regionName: 'Tarim', cities: ['Kashgar', 'Hotan', 'Aksu'] },
  'Hami & Deserto del Taklamakan': { regionName: 'Hami', cities: ['Hami', 'Korla', 'Turpan'] },
  'Lhasa & Valle dello Yarlung': { regionName: 'Ü-Tsang', cities: ['Lhasa', 'Shigatse', 'Gyantse'] },
  'Changtang & Altopiano Tibetano': { regionName: 'Changtang', cities: ['Nagqu', 'Ngari', 'Qamdo'] },
  'Xining & Altopiano del Qinghai': { regionName: 'Qinghai', cities: ['Xining', 'Golmud', 'Yushu'] },
  'Lanzhou & Corridoio del Gansu': { regionName: 'Gansu', cities: ['Lanzhou', 'Jiuquan', 'Wuwei'] },
  'Ningxia & Ordos Occidentale': { regionName: 'Ningxia', cities: ['Yinchuan', 'Guyuan', 'Wuzhong'] },
  'Yan’an & Shaanxi Nord': { regionName: 'Shaanxi', cities: ['Yan’an', 'Yulin', 'Tongchuan'] },
  'Altopiano del Loess (Shaan-Gan)': { regionName: 'Gansu Orientale', cities: ['Qingyang', 'Pingliang', 'Baoji'] },
  'Taiyuan & Monti dello Shanxi': { regionName: 'Shanxi', cities: ['Taiyuan', 'Datong', 'Changzhi'] },
  'Suiyuan & Mongolia Interna': { regionName: 'Suiyuan', cities: ['Hohhot', 'Baotou', 'Jining'] },
  'Kunming & Altopiano dello Yunnan': { regionName: 'Yunnan', cities: ['Kunming', 'Qujing', 'Yuxi'] },
  'Dali & Gole del Mekong': { regionName: 'Yunnan Occidentale', cities: ['Dali', 'Baoshan', 'Lijiang'] },
  'Nanning & Monti del Guangxi': { regionName: 'Guangxi', cities: ['Nanning', 'Guilin', 'Wuzhou'] },
  'Canton & Delta delle Perle': { regionName: 'Guangdong', cities: ['Canton', 'Zhanjiang', 'Shantou'] },
  'Nanchino & Shanghai (Jiangsu)': { regionName: 'Jiangsu', cities: ['Nanchino', 'Shanghai', 'Hangzhou', 'Hefei'] },
  'Jinan & Penisola dello Shandong': { regionName: 'Shandong', cities: ['Jinan', 'Qingdao', 'Jining'] },
  'Zhengzhou & Fiume Giallo (Henan)': { regionName: 'Henan', cities: ['Zhengzhou', 'Luoyang', 'Kaifeng'] },
  'Wuhan & Medio Yangtze (Hubei)': { regionName: 'Hubei', cities: ['Wuhan', 'Yichang', 'Xiangyang'] },
  'Changsha & Fujian (Sud-Est)': { regionName: 'Hunan & Fujian', cities: ['Changsha', 'Fuzhou', 'Nanchang'] },
  'Chongqing & Bacino del Sichuan': { regionName: 'Sichuan', cities: ['Chongqing', 'Chengdu', 'Mianyang'] },
  'Guiyang & Altopiano del Guizhou': { regionName: 'Guizhou', cities: ['Guiyang', 'Zunyi', 'Anshun'] },

  // North Africa & Mediterranean
  'Il Cairo & Delta del Nilo': { regionName: 'Basso Egitto', cities: ['Il Cairo', 'Mansura', 'Tanta'] },
  'Alessandria & Deserto Ovest': { regionName: 'Alessandria & Matruh', cities: ['Alessandria', 'Marsa Matruh', 'El Alamein'] },
  'Sinai & Canale di Suez': { regionName: 'Sinai', cities: ['Suez', 'Port Said', 'El Arish'] },
  'Alto Egitto (Assuan)': { regionName: 'Alto Egitto', cities: ['Luxor', 'Assuan', 'Asyut'] },
  'Rabat & Casablanca': { regionName: 'Rabat-Casablanca', cities: ['Rabat', 'Casablanca', 'Kénitra'] },
  'Rif & Altopiano di Fez': { regionName: 'Fès-Meknès', cities: ['Fès', 'Tangeri', 'Meknès'] },
  'Alto Atlante & Marrakech': { regionName: 'Marrakech-Safi', cities: ['Marrakech', 'Essaouira', 'Beni Mellal'] },
  'Souss & Pre-Sahara': { regionName: 'Souss-Massa', cities: ['Agadir', 'Ouarzazate', 'Tiznit'] },
  'Algeri & Cabilia': { regionName: 'Cabilia & Algeri', cities: ['Algeri', 'Tizi Ouzou', 'Béjaïa'] },
  'Orano & Ovest': { regionName: 'Orania', cities: ['Orano', 'Tlemcen', 'Mostaganem'] },
  'Costantina & Est': { regionName: 'Costantinese', cities: ['Costantina', 'Annaba', 'Sétif'] },
  'Sahara Algerino': { regionName: 'Tamanrasset', cities: ['Tamanrasset', 'Ouargla', 'Ghardaïa'] },
  'Tripolitania (Tripoli)': { regionName: 'Tripolitania', cities: ['Tripoli', 'Misurata', 'Zawia'] },
  Fezzan: { regionName: 'Fezzan', cities: ['Sebha', 'Murzuch', 'Ghat'] },
  'Cirenaica (Bengasi)': { regionName: 'Cirenaica', cities: ['Bengasi', 'Tobruch', 'Derna'] },
  'Algeri (Africa Nord Fr.)': { regionName: 'Algeria Centrale', cities: ['Algeri', 'Béjaïa', 'Blida'] },
  'Orano & Atlante': { regionName: 'Orania', cities: ['Orano', 'Tlemcen', 'Sidi Bel Abbès'] },
  'Tunisi (Protettorato)': { regionName: 'Tunisia', cities: ['Tunisi', 'Biserta', 'Sfax'] },
  'Casablanca & Rabat (Marocco Fr.)': { regionName: 'Marocco', cities: ['Casablanca', 'Rabat', 'Marrakech', 'Fès'] },
  'Sahara Francese': { regionName: 'Sahara Algerino', cities: ['Tamanrasset', 'Ouargla', 'In Salah'] },

  // Scandinavia
  'Stoccolma & Svealand': { regionName: 'Svealand', cities: ['Stoccolma', 'Uppsala', 'Västerås'] },
  'Scania & Småland (Malmö)': { regionName: 'Scania', cities: ['Malmö', 'Helsingborg', 'Kalmar'] },
  'Göteborg & Götaland Occ.': { regionName: 'Götaland', cities: ['Göteborg', 'Linköping', 'Jönköping'] },
  'Norrland Meridionale': { regionName: 'Norrland', cities: ['Sundsvall', 'Umeå', 'Östersund'] },
  'Lapponia Svedese (Kiruna)': { regionName: 'Lapponia Svedese', cities: ['Kiruna', 'Luleå', 'Gällivare'] },
  'Oslo & Østlandet': { regionName: 'Østlandet', cities: ['Oslo', 'Drammen', 'Lillehammer'] },
  'Bergen & Fiordi Occidentali': { regionName: 'Vestlandet', cities: ['Bergen', 'Stavanger', 'Ålesund'] },
  'Trøndelag (Trondheim)': { regionName: 'Trøndelag', cities: ['Trondheim', 'Steinkjer'] },
  'Nordland (Narvik)': { regionName: 'Nordland', cities: ['Narvik', 'Bodø', 'Mo i Rana'] },
  'Troms & Finnmark Artico': { regionName: 'Troms e Finnmark', cities: ['Tromsø', 'Alta', 'Kirkenes'] },
  'Helsinki & Finlandia Meridionale': { regionName: 'Uusimaa', cities: ['Helsinki', 'Turku', 'Tampere'] },
  'Carelia & Regione dei Laghi': { regionName: 'Carelia Finlandese', cities: ['Viipuri', 'Kuopio', 'Joensuu'] },
  'Ostrobotnia (Oulu)': { regionName: 'Ostrobotnia', cities: ['Oulu', 'Vaasa', 'Kokkola'] },
  'Lapponia Finlandese': { regionName: 'Lapponia', cities: ['Rovaniemi', 'Kemi', 'Ivalo'] },

  // Japan, India, Australia, Canada, Mexico, Iran, Saudi Arabia, South Africa
  'Hokkaido (Sapporo)': { regionName: 'Hokkaido', cities: ['Sapporo', 'Hakodate', 'Asahikawa'] },
  'Tohoku (Sendai)': { regionName: 'Tohoku', cities: ['Sendai', 'Aomori', 'Niigata'] },
  'Kanto (Tokyo)': { regionName: 'Kanto', cities: ['Tokyo', 'Yokohama', 'Chiba'] },
  'Kansai (Osaka/Kyoto)': { regionName: 'Kansai', cities: ['Osaka', 'Kyoto', 'Nagoya', 'Kobe'] },
  'Kyushu & Shikoku': { regionName: 'Kyushu', cities: ['Fukuoka', 'Nagasaki', 'Hiroshima'] },
  'Delhi & Pianura del Punjab': { regionName: 'Punjab & Delhi', cities: ['Nuova Delhi', 'Amritsar', 'Chandigarh'] },
  'Deserto del Rajasthan': { regionName: 'Rajasthan', cities: ['Jaipur', 'Jodhpur', 'Udaipur'] },
  'Gujarat & Golfo di Khambhat': { regionName: 'Gujarat', cities: ['Ahmedabad', 'Surat', 'Vadodara'] },
  'Pianura del Gange (Uttar Pradesh)': { regionName: 'Uttar Pradesh', cities: ['Lucknow', 'Varanasi', 'Kanpur'] },
  'Bengala (Calcutta)': { regionName: 'Bengala', cities: ['Calcutta', 'Patna', 'Siliguri'] },
  'Assam & Valle del Brahmaputra': { regionName: 'Assam', cities: ['Guwahati', 'Dibrugarh', 'Imphal'] },
  'Maharashtra (Mumbai)': { regionName: 'Maharashtra', cities: ['Mumbai', 'Pune', 'Nagpur'] },
  'Altopiano Centrale (Madhya Pradesh)': { regionName: 'Madhya Pradesh', cities: ['Bhopal', 'Indore', 'Jabalpur'] },
  'Deccan & Telangana (Hyderabad)': { regionName: 'Telangana', cities: ['Hyderabad', 'Bangalore', 'Visakhapatnam'] },
  'Tamil Nadu & Kerala (Madras)': { regionName: 'Tamil Nadu', cities: ['Madras', 'Kochi', 'Madurai'] },
  'Nuovo Galles del Sud (Sydney)': { regionName: 'Nuovo Galles del Sud', cities: ['Canberra', 'Sydney', 'Newcastle'] },
  'Victoria (Melbourne)': { regionName: 'Victoria', cities: ['Melbourne', 'Geelong', 'Ballarat'] },
  'Tasmania (Hobart)': { regionName: 'Tasmania', cities: ['Hobart', 'Launceston'] },
  'Queensland Sud (Brisbane)': { regionName: 'Queensland', cities: ['Brisbane', 'Gold Coast', 'Rockhampton'] },
  'Queensland Nord & Barriera': { regionName: 'Queensland Settentrionale', cities: ['Townsville', 'Cairns', 'Mount Isa'] },
  'Australia Meridionale (Adelaide)': { regionName: 'Australia Meridionale', cities: ['Adelaide', 'Port Augusta'] },
  'Territorio del Nord (Darwin)': { regionName: 'Territorio del Nord', cities: ['Darwin', 'Alice Springs'] },
  'Australia Occidentale (Perth)': { regionName: 'Australia Occidentale', cities: ['Perth', 'Albany', 'Kalgoorlie'] },
  'Pilbara & Kimberley': { regionName: 'Kimberley', cities: ['Broome', 'Port Hedland'] },
  'Ontario & Grandi Laghi (Ottawa)': { regionName: 'Ontario', cities: ['Ottawa', 'Toronto', 'Hamilton', 'London'] },
  'Québec & San Lorenzo (Montréal)': { regionName: 'Québec', cities: ['Montréal', 'Québec', 'Sherbrooke'] },
  'Province Marittime & Terranova': { regionName: 'Nuova Scozia & Terranova', cities: ['Halifax', 'St. John’s', 'Moncton'] },
  'Baia di Hudson & Manitoba': { regionName: 'Manitoba', cities: ['Winnipeg', 'Brandon', 'Churchill'] },
  'Praterie (Saskatchewan)': { regionName: 'Saskatchewan', cities: ['Regina', 'Saskatoon'] },
  'Alberta & Montagne Rocciose': { regionName: 'Alberta', cities: ['Calgary', 'Edmonton', 'Lethbridge'] },
  'Columbia Britannica (Vancouver)': { regionName: 'Columbia Britannica', cities: ['Vancouver', 'Victoria', 'Prince George'] },
  'Yukon & Territori del Nord-Ovest': { regionName: 'Yukon', cities: ['Whitehorse', 'Yellowknife'] },
  'Nunavut & Arcipelago Artico': { regionName: 'Nunavut', cities: ['Iqaluit', 'Rankin Inlet'] },
  'Valle del Messico (Città del Messico)': { regionName: 'Valle del Messico', cities: ['Città del Messico', 'Puebla', 'Toluca'] },
  'Penisola dello Yucatán & Chiapas': { regionName: 'Yucatán', cities: ['Mérida', 'Cancún', 'Tuxtla Gutiérrez'] },
  'Veracruz & Costa del Golfo': { regionName: 'Veracruz', cities: ['Veracruz', 'Tampico', 'Villahermosa'] },
  'Jalisco & Costa Pacifica': { regionName: 'Jalisco', cities: ['Guadalajara', 'Acapulco', 'León'] },
  'Sierra Madre & Altopiano Nord': { regionName: 'Chihuahua', cities: ['Chihuahua', 'Ciudad Juárez', 'Durango'] },
  'Nuevo León & Rio Grande': { regionName: 'Nuevo León', cities: ['Monterrey', 'Saltillo', 'Reynosa'] },
  'Sonora & Bassa California': { regionName: 'Sonora', cities: ['Hermosillo', 'Tijuana', 'Mexicali'] },
  'Teheran & Monti Elburz': { regionName: 'Teheran', cities: ['Teheran', 'Qom', 'Rasht'] },
  'Azerbaigian Iraniano (Tabriz)': { regionName: 'Azerbaigian Iraniano', cities: ['Tabriz', 'Urmia', 'Ardabil'] },
  'Khorasan (Mashhad)': { regionName: 'Khorasan', cities: ['Mashhad', 'Nishapur', 'Birjand'] },
  'Isfahan & Altopiano Centrale': { regionName: 'Isfahan', cities: ['Isfahan', 'Yazd', 'Kerman'] },
  'Khuzestan & Monti Zagros': { regionName: 'Khuzestan', cities: ['Ahvaz', 'Abadan', 'Kermanshah'] },
  'Fars & Belucistan (Shiraz)': { regionName: 'Fars', cities: ['Shiraz', 'Bandar Abbas', 'Zahedan'] },
  'Riad & Altopiano del Najd': { regionName: 'Najd', cities: ['Riad', 'Burayda', 'Ha’il'] },
  'Hijaz & La Mecca (Gedda)': { regionName: 'Hijaz', cities: ['Gedda', 'La Mecca', 'Ta’if'] },
  'Medina & Deserto del Nefud': { regionName: 'Medina', cities: ['Medina', 'Tabuk', 'Yanbu'] },
  'Provincia Orientale (Golfo Persico)': { regionName: 'Provincia Orientale', cities: ['Dammam', 'Dhahran', 'Al-Hasa'] },
  'Deserto del Rub’ al-Khali': { regionName: 'Rub’ al-Khali', cities: ['Sharurah', 'Najran'] },
  'Monti dell’Asir (Sud-Ovest)': { regionName: 'Asir', cities: ['Abha', 'Jazan'] },
  'Pretoria & Highveld (Johannesburg)': { regionName: 'Gauteng', cities: ['Pretoria', 'Johannesburg', 'Bloemfontein'] },
  'Città del Capo & Capo Occ.': { regionName: 'Capo Occidentale', cities: ['Città del Capo', 'George', 'Stellenbosch'] },
  'Karoo & Capo Settentrionale': { regionName: 'Capo Settentrionale', cities: ['Kimberley', 'Upington'] },
  'KwaZulu-Natal (Durban)': { regionName: 'KwaZulu-Natal', cities: ['Durban', 'Pietermaritzburg'] },
  'Capo Orientale (Port Elizabeth)': { regionName: 'Capo Orientale', cities: ['Port Elizabeth', 'East London'] },
  'Limpopo & Mpumalanga': { regionName: 'Limpopo', cities: ['Polokwane', 'Nelspruit'] },
  'Baghdad & Mesopotamia Centrale': { regionName: 'Baghdad', cities: ['Baghdad', 'Karbala', 'Najaf'] },
  'Mosul & Kurdistan Iracheno': { regionName: 'Ninive & Kurdistan', cities: ['Mosul', 'Erbil', 'Kirkuk'] },
  'Bassora & Basso Eufrate': { regionName: 'Bassora', cities: ['Bassora', 'Nasiriya', 'Amara'] },
  'Al-Anbar & Deserto Occidentale': { regionName: 'Al-Anbar', cities: ['Ramadi', 'Falluja', 'Rutba'] },
};

/**
 * Fallback real city pools for nations that use standard curated seeds or organic seeds,
 * ensuring EVERY tile in EVERY country has authentic real-world cities & regions.
 */
export const REAL_CITIES_BY_COUNTRY_SLUG: Record<string, string[]> = {
  albania: ['Tirana', 'Durazzo', 'Scutari', 'Valona', 'Argirocastro', 'Coriza', 'Elbasan', 'Fier'],
  austria: ['Vienna', 'Graz', 'Linz', 'Salisburgo', 'Innsbruck', 'Klagenfurt', 'Villaco', 'Wels'],
  belgio: ['Bruxelles', 'Anversa', 'Gand', 'Liegi', 'Charleroi', 'Bruges', 'Namur', 'Lovanio'],
  'paesi-bassi': ['Amsterdam', 'Rotterdam', 'L’Aia', 'Utrecht', 'Eindhoven', 'Groninga', 'Maastricht', 'Nimega'],
  svizzera: ['Berna', 'Zurigo', 'Ginevra', 'Basilea', 'Losanna', 'Lugano', 'Lucerna', 'San Gallo'],
  portogallo: ['Lisbona', 'Porto', 'Coimbra', 'Braga', 'Faro', 'Setúbal', 'Évora', 'Aveiro'],
  irlanda: ['Dublino', 'Cork', 'Limerick', 'Galway', 'Waterford', 'Kilkenny', 'Sligo'],
  islanda: ['Reykjavík', 'Akureyri', 'Keflavík', 'Ísafjörður'],
  danimarca: ['Copenaghen', 'Aarhus', 'Odense', 'Aalborg', 'Esbjerg', 'Roskilde'],
  norvegia: ['Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Narvik', 'Tromsø', 'Kristiansand', 'Bodø'],
  svezia: ['Stoccolma', 'Göteborg', 'Malmö', 'Uppsala', 'Umeå', 'Kiruna', 'Linköping', 'Sundsvall'],
  finlandia: ['Helsinki', 'Tampere', 'Turku', 'Oulu', 'Viipuri', 'Rovaniemi', 'Kuopio', 'Vaasa'],
  polonia: ['Varsavia', 'Cracovia', 'Danzica', 'Poznań', 'Breslavia', 'Łódź', 'Lublino', 'Stettino', 'Katowice', 'Białystok'],
  cecoslovacchia: ['Praga', 'Brno', 'Bratislava', 'Pilsen', 'Ostrava', 'Košice', 'Olomouc', 'Liberec'],
  'repubblica-ceca': ['Praga', 'Brno', 'Ostrava', 'Pilsen', 'Liberec', 'Olomouc', 'České Budějovice'],
  slovacchia: ['Bratislava', 'Košice', 'Žilina', 'Nitra', 'Banská Bystrica', 'Prešov'],
  ungheria: ['Budapest', 'Debrecen', 'Szeged', 'Győr', 'Pécs', 'Miskolc', 'Székesfehérvár', 'Nyíregyháza'],
  romania: ['Bucarest', 'Cluj-Napoca', 'Timișoara', 'Iași', 'Costanza', 'Brașov', 'Craiova', 'Galați', 'Oradea'],
  bulgaria: ['Sofia', 'Plovdiv', 'Varna', 'Burgas', 'Ruse', 'Pleven', 'Stara Zagora', 'Veliko Tărnovo'],
  grecia: ['Atene', 'Salonicco', 'Patrasso', 'Candia', 'Larissa', 'Kavala', 'Giannina', 'Volo', 'Rodi'],
  jugoslavia: ['Belgrado', 'Zagabria', 'Lubiana', 'Sarajevo', 'Spalato', 'Skopje', 'Novi Sad', 'Podgorica', 'Fiume', 'Niš'],
  serbia: ['Belgrado', 'Novi Sad', 'Niš', 'Kragujevac', 'Subotica', 'Kraljevo'],
  croazia: ['Zagabria', 'Spalato', 'Fiume', 'Osijek', 'Zara', 'Ragusa'],
  'bosnia-ed-erzegovina': ['Sarajevo', 'Banja Luka', 'Mostar', 'Tuzla', 'Zenica'],
  slovenia: ['Lubiana', 'Maribor', 'Celje', 'Capodistria'],
  ucraina: ['Kiev', 'Kharkiv', 'Odessa', 'Leopoli', 'Dnipro', 'Donetsk', 'Sebastopoli', 'Zaporižžja', 'Vinnycja', 'Černihiv'],
  bielorussia: ['Minsk', 'Gomel', 'Brest', 'Vitebsk', 'Grodno', 'Mahilëŭ', 'Babrujsk'],
  moldavia: ['Chișinău', 'Bălți', 'Tiraspol', 'Cahul'],
  estonia: ['Tallinn', 'Tartu', 'Narva', 'Pärnu'],
  lettonia: ['Riga', 'Daugavpils', 'Liepāja', 'Jelgava', 'Ventspils'],
  lituania: ['Vilnius', 'Kaunas', 'Klaipėda', 'Šiauliai', 'Panevėžys'],
  turchia: ['Ankara', 'Istanbul', 'Smirne', 'Bursa', 'Adana', 'Antalya', 'Trebisonda', 'Erzurum', 'Konya', 'Diyarbakır'],
  russia: ['Mosca', 'San Pietroburgo', 'Stalingrado', 'Novosibirsk', 'Sverdlovsk', 'Kazan', 'Rostov', 'Vladivostok', 'Murmansk', 'Irkutsk', 'Omsk', 'Chabarovsk', 'Samara', 'Perm’', 'Krasnojarsk', 'Jakutsk'],
  'stati-uniti': ['Washington D.C.', 'New York', 'Chicago', 'Los Angeles', 'San Francisco', 'Houston', 'Boston', 'Detroit', 'Atlanta', 'Seattle', 'Denver', 'Miami', 'Dallas', 'Filadelfia', 'New Orleans'],
  canada: ['Ottawa', 'Toronto', 'Montréal', 'Vancouver', 'Calgary', 'Winnipeg', 'Halifax', 'Edmonton', 'Québec'],
  messico: ['Città del Messico', 'Guadalajara', 'Monterrey', 'Veracruz', 'Mérida', 'Tijuana', 'Puebla', 'Chihuahua'],
  cuba: ['L’Avana', 'Santiago de Cuba', 'Camagüey', 'Santa Clara', 'Matanzas'],
  colombia: ['Bogotá', 'Medellín', 'Cali', 'Cartagena', 'Barranquilla', 'Bucaramanga', 'Cúcuta'],
  venezuela: ['Caracas', 'Maracaibo', 'Valencia', 'Ciudad Bolívar', 'Barquisimeto', 'Puerto La Cruz'],
  peru: ['Lima', 'Cusco', 'Arequipa', 'Trujillo', 'Iquitos', 'Piura', 'Chiclayo'],
  cile: ['Santiago', 'Valparaíso', 'Concepción', 'Antofagasta', 'Punta Arenas', 'Puerto Montt', 'Temuco'],
  bolivia: ['La Paz', 'Santa Cruz', 'Cochabamba', 'Sucre', 'Potosí', 'Oruro'],
  ecuador: ['Quito', 'Guayaquil', 'Cuenca', 'Manta', 'Ambato'],
  paraguay: ['Asunción', 'Ciudad del Este', 'Encarnación', 'Concepción'],
  uruguay: ['Montevideo', 'Salto', 'Paysandú', 'Maldonado', 'Rivera'],
  egitto: ['Il Cairo', 'Alessandria', 'Suez', 'Luxor', 'Assuan', 'Port Said', 'Mansura', 'Asyut'],
  marocco: ['Rabat', 'Casablanca', 'Marrakech', 'Fès', 'Tangeri', 'Agadir', 'Meknès', 'Oujda'],
  algeria: ['Algeri', 'Orano', 'Costantina', 'Annaba', 'Tamanrasset', 'Sétif', 'Tlemcen', 'Béjaïa'],
  tunisia: ['Tunisi', 'Sfax', 'Susa', 'Biserta', 'Gabès', 'Kairouan', 'Gafsa'],
  libia: ['Tripoli', 'Bengasi', 'Tobruch', 'Misurata', 'Sebha', 'Derna', 'Sirte'],
  etiopia: ['Addis Abeba', 'Gondar', 'Dire Daua', 'Macallè', 'Harar', 'Bahir Dar', 'Auasa'],
  sudafrica: ['Pretoria', 'Johannesburg', 'Città del Capo', 'Durban', 'Port Elizabeth', 'Bloemfontein', 'Kimberley'],
  nigeria: ['Lagos', 'Abuja', 'Kano', 'Ibadan', 'Port Harcourt', 'Maiduguri', 'Kaduna', 'Enugu'],
  kenya: ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret'],
  tanzania: ['Dar es Salaam', 'Dodoma', 'Arusha', 'Mwanza', 'Zanzibar', 'Mbeya'],
  iran: ['Teheran', 'Isfahan', 'Tabriz', 'Mashhad', 'Shiraz', 'Abadan', 'Ahvaz', 'Kerman'],
  iraq: ['Baghdad', 'Bassora', 'Mosul', 'Kirkuk', 'Najaf', 'Erbil', 'Karbala'],
  siria: ['Damasco', 'Aleppo', 'Homs', 'Latakia', 'Deir ez-Zor', 'Hama'],
  giordania: ['Amman', 'Irbid', 'Aqaba', 'Zarqa'],
  'arabia-saudita': ['Riad', 'Gedda', 'La Mecca', 'Medina', 'Dammam', 'Abha', 'Tabuk'],
  yemen: ['Sana’a', 'Aden', 'Ta’izz', 'Al-Hudayda', 'Mukalla'],
  oman: ['Mascate', 'Salalah', 'Sohar', 'Nizwa'],
  cina: ['Pechino', 'Shanghai', 'Nanchino', 'Canton', 'Wuhan', 'Chongqing', 'Xi’an', 'Tianjin', 'Harbin', 'Shenyang', 'Chengdu', 'Kunming', 'Qingdao', 'Fuzhou'],
  giappone: ['Tokyo', 'Osaka', 'Kyoto', 'Nagoya', 'Sapporo', 'Fukuoka', 'Hiroshima', 'Sendai', 'Nagasaki', 'Kobe'],
  india: ['Nuova Delhi', 'Mumbai', 'Calcutta', 'Madras', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Lucknow', 'Jaipur', 'Pune'],
  pakistan: ['Islamabad', 'Karachi', 'Lahore', 'Peshawar', 'Quetta', 'Multan', 'Faisalabad'],
  indonesia: ['Giacarta', 'Surabaya', 'Medan', 'Bandung', 'Makassar', 'Palembang', 'Semarang', 'Denpasar'],
  australia: ['Canberra', 'Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Darwin', 'Hobart', 'Townsville'],
  'nuova-zelanda': ['Wellington', 'Auckland', 'Christchurch', 'Dunedin', 'Hamilton'],
  'corea-del-sud': ['Seul', 'Busan', 'Incheon', 'Daegu', 'Gwangju', 'Daejeon'],
  'corea-del-nord': ['Pyongyang', 'Hamhung', 'Chongjin', 'Wonsan', 'Sinuiju'],
  vietnam: ['Hanoi', 'Saigon', 'Da Nang', 'Hai Phong', 'Huế', 'Can Tho'],
  thailandia: ['Bangkok', 'Chiang Mai', 'Phuket', 'Khon Kaen', 'Nakhon Ratchasima'],
  filippine: ['Manila', 'Cebu', 'Davao', 'Iloilo', 'Zamboanga', 'Baguio'],
  georgia: ['Tbilisi', 'Batumi', 'Kutaisi', 'Rustavi'],
  armenia: ['Yerevan', 'Gyumri', 'Vanadzor'],
  azerbaigian: ['Baku', 'Ganja', 'Sumqayit', 'Lankaran'],
  uzbekistan: ['Tashkent', 'Samarcanda', 'Bukhara', 'Namangan', 'Andijan'],
  turkmenistan: ['Aşgabat', 'Türkmenabat', 'Mary', 'Türkmenbaşy'],
  kirghizistan: ['Biškek', 'Osh', 'Karakol'],
  tagikistan: ['Dušanbe', 'Khujand', 'Kulob'],
  afghanistan: ['Kabul', 'Kandahar', 'Herat', 'Mazar-i-Sharif', 'Jalalabad', 'Kunduz', 'Ghazni'],
  mongolia: ['Ulan Bator', 'Erdenet', 'Darkhan', 'Choibalsan', 'Ölgii'],
  kazakistan: ['Astana', 'Almaty', 'Shymkent', 'Karaganda', 'Aktobe', 'Atyrau', 'Pavlodar', 'Semey', 'Aktau', 'Oral'],
  birmania: ['Naypyidaw', 'Yangon', 'Mandalay', 'Mawlamyine', 'Bago', 'Pathein', 'Taunggyi', 'Myitkyina'],
  malesia: ['Kuala Lumpur', 'George Town', 'Johor Bahru', 'Ipoh', 'Kuching', 'Kota Kinabalu', 'Malacca'],
  cambogia: ['Phnom Penh', 'Siem Reap', 'Battambang', 'Sihanoukville'],
  laos: ['Vientiane', 'Luang Prabang', 'Pakse', 'Savannakhet'],
  bangladesh: ['Dacca', 'Chittagong', 'Khulna', 'Rajshahi', 'Sylhet'],
  nepal: ['Kathmandu', 'Pokhara', 'Biratnagar', 'Lalitpur'],
  'sri-lanka': ['Colombo', 'Kandy', 'Galle', 'Jaffna', 'Trincomalee'],
  'emirati-arabi-uniti': ['Abu Dhabi', 'Dubai', 'Sharjah', 'Al Ain', 'Fujairah'],
  israele: ['Gerusalemme', 'Tel Aviv', 'Haifa', 'Be’er Sheva', 'Eilat'],
  libano: ['Beirut', 'Tripoli', 'Sidone', 'Tiro', 'Zahle'],
  sudan: ['Khartum', 'Omdurman', 'Port Sudan', 'Kassala', 'El-Obeid', 'Nyala', 'Al-Fashir', 'Wad Madani'],
  'sudan-del-sud': ['Giuba', 'Wau', 'Malakal', 'Yei'],
  angola: ['Luanda', 'Huambo', 'Lobito', 'Benguela', 'Lubango', 'Cabinda', 'Malanje', 'Namibe'],
  mozambico: ['Maputo', 'Beira', 'Nampula', 'Quelimane', 'Tete', 'Nacala', 'Pemba', 'Inhambane'],
  'repubblica-democratica-del-congo': ['Kinshasa', 'Lubumbashi', 'Mbuji-Mayi', 'Kisangani', 'Kananga', 'Goma', 'Bukavu', 'Matadi', 'Kolwezi'],
  mali: ['Bamako', 'Sikasso', 'Mopti', 'Ségou', 'Kayes', 'Timbuctù', 'Gao'],
  niger: ['Niamey', 'Zinder', 'Maradi', 'Agadez', 'Tahoua', 'Dosso'],
  ciad: ['N’Djamena', 'Moundou', 'Sarh', 'Abéché', 'Faya-Largeau'],
  namibia: ['Windhoek', 'Walvis Bay', 'Swakopmund', 'Oshakati', 'Lüderitz', 'Keetmanshoop'],
  botswana: ['Gaborone', 'Francistown', 'Maun', 'Serowe', 'Kasane'],
  madagascar: ['Antananarivo', 'Toamasina', 'Antsirabe', 'Mahajanga', 'Fianarantsoa', 'Toliara', 'Antsiranana'],
  somalia: ['Mogadiscio', 'Hargeisa', 'Bosaso', 'Chisimaio', 'Berbera', 'Baidoa'],
  camerun: ['Yaoundé', 'Douala', 'Garoua', 'Bamenda', 'Maroua', 'Bafoussam'],
  senegal: ['Dakar', 'Touba', 'Thiès', 'Saint-Louis', 'Kaolack', 'Ziguinchor'],
  ghana: ['Accra', 'Kumasi', 'Tamale', 'Takoradi', 'Cape Coast'],
  'costa-davorio': ['Yamoussoukro', 'Abidjan', 'Bouaké', 'San-Pédro', 'Korhogo'],
  uganda: ['Kampala', 'Gulu', 'Lira', 'Mbarara', 'Jinja', 'Entebbe'],
  zambia: ['Lusaka', 'Kitwe', 'Ndola', 'Livingstone', 'Kabwe', 'Chipata'],
  zimbabwe: ['Harare', 'Bulawayo', 'Mutare', 'Gweru', 'Masvingo'],
  mauritania: ['Nouakchott', 'Nouadhibou', 'Kiffa', 'Kaédi', 'Atar', 'Zouérat'],
  guinea: ['Conakry', 'Nzérékoré', 'Kankan', 'Kindia', 'Labé'],
  'burkina-faso': ['Ouagadougou', 'Bobo-Dioulasso', 'Koudougou', 'Ouahigouya'],
  eritrea: ['Asmara', 'Massaua', 'Assab', 'Cheren'],
  gabon: ['Libreville', 'Port-Gentil', 'Franceville', 'Oyem'],
  congo: ['Brazzaville', 'Pointe-Noire', 'Dolisie', 'Owando'],
  'repubblica-centrafricana': ['Bangui', 'Bimbo', 'Berbérati', 'Bambari', 'Bouar'],
  'africa-francese': [
    'Algeri', 'Orano', 'Costantina', 'Tunisi', 'Casablanca', 'Rabat', 'Marrakech', 'Fès',
    'Dakar', 'Bamako', 'Timbuctù', 'Abidjan', 'Conakry', 'Niamey', 'Ouagadougou',
    'Brazzaville', 'Libreville', 'Bangui', 'Fort-Lamy', 'Douala', 'Yaoundé', 'Tananarive', 'Tamatave',
  ],
  'africa-orientale-italiana': ['Addis Abeba', 'Asmara', 'Mogadiscio', 'Massaua', 'Gondar', 'Harar', 'Dire Daua', 'Chisimaio', 'Assab'],
  'indocina-francese': ['Hanoi', 'Saigon', 'Haiphong', 'Huế', 'Phnom Penh', 'Vientiane', 'Da Nang', 'Luang Prabang'],
  'india-britannica': ['Nuova Delhi', 'Calcutta', 'Bombay', 'Madras', 'Karachi', 'Lahore', 'Rangoon', 'Dacca', 'Bangalore', 'Hyderabad', 'Lucknow', 'Ahmedabad'],
  'indie-orientali-olandesi': ['Batavia', 'Surabaya', 'Medan', 'Bandung', 'Semarang', 'Makassar', 'Palembang', 'Balikpapan'],
  argentina: ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'San Miguel de Tucumán', 'La Plata', 'Mar del Plata', 'Salta', 'Santa Fe', 'Bahía Blanca', 'Neuquén', 'Ushuaia'],
  brasile: ['Rio de Janeiro', 'San Paolo', 'Brasilia', 'Salvador', 'Fortaleza', 'Belo Horizonte', 'Manaus', 'Curitiba', 'Recife', 'Porto Alegre', 'Belém', 'Goiânia', 'Natal', 'Florianópolis', 'Cuiabá'],
  guatemala: ['Città del Guatemala', 'Quetzaltenango', 'Escuintla', 'Puerto Barrios'],
  honduras: ['Tegucigalpa', 'San Pedro Sula', 'La Ceiba', 'Choluteca'],
  nicaragua: ['Managua', 'León', 'Granada', 'Matagalpa'],
  'costa-rica': ['San José', 'Alajuela', 'Limón', 'Puntarenas'],
  panama: ['Città di Panama', 'Colón', 'David'],
  'repubblica-dominicana': ['Santo Domingo', 'Santiago de los Caballeros', 'La Romana', 'Puerto Plata'],
  haiti: ['Port-au-Prince', 'Cap-Haïtien', 'Les Cayes', 'Gonaïves'],
  giamaica: ['Kingston', 'Montego Bay', 'Spanish Town'],
  'papua-nuova-guinea': ['Port Moresby', 'Lae', 'Mount Hagen', 'Madang', 'Rabaul'],
  manciukuo: ['Changchun', 'Mukden', 'Harbin', 'Dalian', 'Jilin', 'Qiqihar', 'Jinzhou', 'Andong'],
  tibet: ['Lhasa', 'Shigatse', 'Chamdo', 'Gyantse'],
  sinkiang: ['Ürümqi', 'Kashgar', 'Yining', 'Turfan', 'Hami', 'Hotan'],
  'impero-austro-ungarico': ['Vienna', 'Budapest', 'Praga', 'Graz', 'Trieste', 'Cracovia', 'Leopoli', 'Zagabria', 'Brno', 'Sarajevo', 'Innsbruck', 'Salisburgo', 'Fiume', 'Timișoara', 'Cluj-Napoca', 'Debrecen'],
  'impero-tedesco': ['Berlino', 'Amburgo', 'Monaco di Baviera', 'Colonia', 'Francoforte', 'Lipsia', 'Dresda', 'Breslavia', 'Stoccarda', 'Königsberg', 'Danzica', 'Stettino', 'Strasburgo', 'Hannover', 'Norimberga'],
  'impero-russo': ['San Pietroburgo', 'Mosca', 'Varsavia', 'Kiev', 'Odessa', 'Helsinki', 'Riga', 'Tbilisi', 'Baku', 'Tashkent', 'Kazan', 'Rostov sul Don', 'Novosibirsk', 'Irkutsk', 'Vladivostok', 'Ekaterinburg'],
  'impero-britannico': ['Londra', 'Birmingham', 'Manchester', 'Glasgow', 'Edimburgo', 'Liverpool', 'Belfast', 'Dublino', 'Cardiff', 'Il Cairo', 'Nuova Delhi', 'Singapore', 'Hong Kong'],
  'regno-unito': ['Londra', 'Birmingham', 'Manchester', 'Liverpool', 'Glasgow', 'Edimburgo', 'Leeds', 'Bristol', 'Cardiff', 'Belfast', 'Sheffield', 'Newcastle', 'Aberdeen', 'Plymouth'],
  francia: ['Parigi', 'Marsiglia', 'Lione', 'Tolosa', 'Nizza', 'Nantes', 'Strasburgo', 'Montpellier', 'Bordeaux', 'Lilla', 'Rennes', 'Reims', 'Rouen', 'Tolone', 'Grenoble', 'Brest'],
  germania: ['Berlino', 'Amburgo', 'Monaco di Baviera', 'Colonia', 'Francoforte', 'Stoccarda', 'Düsseldorf', 'Lipsia', 'Dortmund', 'Essen', 'Brema', 'Dresda', 'Hannover', 'Norimberga', 'Kiel'],
  italia: ['Roma', 'Milano', 'Napoli', 'Torino', 'Palermo', 'Genova', 'Bologna', 'Firenze', 'Bari', 'Catania', 'Venezia', 'Verona', 'Messina', 'Padova', 'Trieste', 'Cagliari', 'Taranto', 'Brescia'],
  spagna: ['Madrid', 'Barcellona', 'Valencia', 'Siviglia', 'Saragozza', 'Malaga', 'Murcia', 'Palma di Maiorca', 'Bilbao', 'Alicante', 'Cordova', 'Valladolid', 'Vigo', 'La Coruña', 'Granada'],
};

const KNOWN_NON_CITY_GEOGRAPHIC_RE =
  /^(monti\b|monte\s+(?!carlo\b|video\b)|catena\b|alpi\b|appennini\b|deserto\b|pianura\b|piana\b|altopiano\b|altopiani\b|altipiani\b|bacino\b|valle\b|valli\b|costa\s+|costiera\b|riviera\b|delta\b|golfo\b|baia\b|penisola\b|isola\b|isole\b|arcipelago\b|stretto\b|istmo\b|foresta\b|selva\b|steppa\b|tundra\b|taiga\b|savana\b|praterie\b|prateria\b|regione\b|provincia\b|province\b|territorio\b|territori\b|distretto\b|oblast[’']?\b|voivodato\b|dipartimento\b|sierra\b|cordigliera\b|amazzonia\b|sahara\b|sahel\b|kalahari\b|patagonia\b|pampas\b|llanos\b|siberia\b|caucaso\b|urali\b|estremo\s+oriente|corridoio\b|fascia\b|agro\b|borgo\s+|san\s+giorgio\s+di\s+|passo\s+di\s+|colle\s+di\s+|riva\s+di\s+|forte\s+(?!de\s+fran|lauderdale|worth|wayne|lamy)|rocca\s+di\s+|campo\s+di\s+|bosco\s+di\s+|ponte\s+di\s+|marca\s+di\s+|val\s+|alta\s+|bassa\s+|alto\s+|basso\s+|grande\s+|piccola\s+)/i;

const KNOWN_DIRECTIONAL_WORD_RE =
  /\b(nord|sud|est|ovest|nord-est|nord-ovest|sud-est|sud-ovest|settentrionale|meridionale|orientale|occidentale|centrale|centrali|settentrionali|meridionali|orientali|occidentali)\b/i;

const DIRECTIONAL_REAL_CITY_WHITELIST = new Set([
  'east london',
  'west palm beach',
  'south bend',
  'north bay',
  'port sudan',
  'sudbury',
  'nordhausen',
  'oostende',
  'ostenda',
  'westerland',
  'mar del plata',
  'tarawa sud',
]);

/**
 * Strips verbose encyclopedic annotations from capital strings (e.g.
 * "Berna (città federale)" -> "Berna", "Pretoria (esecutiva), Città del Capo..." -> "Pretoria").
 */
export function cleanCapitalCityName(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const withoutParens = trimmed.replace(/\s*\([^)]*\)/g, '').trim();
  const primary = withoutParens.split(/\s*[/,;]\s*/)[0]?.trim() || withoutParens;
  return primary;
}

/**
 * Strict filter ensuring only real settlements/cities are stored in `prov.cities`.
 * Rejects fabricated fallback prefixes, numbered districts, compass/directional labels,
 * and physical landforms (mountains, deserts, plains, basins, coasts, etc.).
 */
export function isLikelyRealCityName(name: string): boolean {
  const clean = name.trim();
  if (clean.length < 2 || clean.length > 44) return false;
  if (/[&/()[\]]/.test(clean)) return false;
  if (/\s+\d+$/.test(clean) || /\b\d+\.\d+\b/.test(clean)) return false;
  const lower = clean.toLowerCase();
  if (DIRECTIONAL_REAL_CITY_WHITELIST.has(lower)) return true;
  if (KNOWN_NON_CITY_GEOGRAPHIC_RE.test(clean)) return false;
  if (KNOWN_DIRECTIONAL_WORD_RE.test(clean)) return false;
  if (/^(settore|zona|area|fronte|confine|interno|litorale|entroterra|mar\s+(?!del\s+plata)|mare\s+|oceano\s+|rio\s+(?!de\s+janeiro|cuarto|gallegos|branco))/i.test(clean)) {
    return false;
  }
  return true;
}

export function slugifyRegionKey(regionName: string): string {
  return regionName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

/**
 * Cleanly resolves an authentic real region name & verified real cities from any curated or organic seed.
 * Never fabricates synthetic cities or pushes geographic landforms as cities.
 */
export function buildRegionAndCitiesForSeed(params: {
  slug: string;
  seedIndex: number;
  seedName: string;
  countryCapital: string;
  countryName: string;
  rawVp: number;
  isCapital: boolean;
  forcedRegionName?: string;
}): {
  regionId: string;
  regionName: string;
  cities: TileCity[];
  victoryPoints: number;
} {
  const {
    slug,
    seedIndex,
    seedName,
    countryCapital,
    countryName,
    rawVp,
    isCapital,
    forcedRegionName,
  } = params;

  const cleanCap = cleanCapitalCityName(countryCapital);
  const override = CURATED_SEED_REGION_OVERRIDES[seedName];
  let regionName = forcedRegionName || override?.regionName || seedName;
  const extractedCities: string[] = override ? [...override.cities] : [];
  const pool = REAL_CITIES_BY_COUNTRY_SLUG[slug] ?? [];
  const poolLower = new Set(pool.map((c) => c.toLowerCase()));
  const capLower = cleanCap.toLowerCase();

  const acceptExtractedCandidate = (cand: string) => {
    const clean = cand.trim();
    if (clean.length < 2) return;
    const lower = clean.toLowerCase();
    // Always accept verified country capital or entries from the real city pool
    if (lower === capLower || poolLower.has(lower)) {
      extractedCities.push(clean);
      return;
    }
    if (lower === countryName.toLowerCase()) return;
    if (isLikelyRealCityName(clean)) {
      extractedCities.push(clean);
    }
  };

  if (!override) {
    // Parse parenthetical city hint if present, e.g. "Transilvania (Cluj)" -> region="Transilvania", city="Cluj"
    const parenMatch = seedName.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
    if (parenMatch) {
      const left = parenMatch[1].trim();
      const inside = parenMatch[2].trim();
      const lowerInside = inside.toLowerCase();
      const isMetaTag =
        lowerInside.includes('regione') ||
        lowerInside.includes('isola') ||
        lowerInside.includes('nord') ||
        lowerInside.includes('sud') ||
        lowerInside.includes('est') ||
        lowerInside.includes('ovest') ||
        lowerInside.includes('aof') ||
        lowerInside.includes('aef') ||
        lowerInside.includes('aot') ||
        lowerInside === countryName.toLowerCase();

      if (!forcedRegionName) {
        regionName = left;
      }
      if (!isMetaTag) {
        for (const piece of inside.split(/[/,·]/)) {
          acceptExtractedCandidate(piece);
        }
      }
      // Also check left side if it's a real city name (e.g. "Algeri (Africa Nord Fr.)")
      if (isMetaTag && (left.toLowerCase() === capLower || poolLower.has(left.toLowerCase()))) {
        acceptExtractedCandidate(left);
      }
    } else if (seedName.includes('&')) {
      const parts = seedName.split('&').map((p) => p.trim());
      if (!forcedRegionName) {
        // When formatted as "City & Region" (e.g. "Kabul & Monti dell'Hindukush"), prefer the geographic region part!
        const leftIsCity =
          parts[0].toLowerCase() === capLower ||
          poolLower.has(parts[0].toLowerCase());
        regionName =
          leftIsCity && parts[1] && parts[1].length >= 3
            ? parts[1].replace(/^(Pianura|Bacino|Altopiano|Valle|Costa|Monti|Deserto)\s+(del|della|dell’|dell'|di|dei|delle)\s+/i, '').trim() || parts[1]
            : parts[0];
      }
      // Only push halves that are genuine real city names (NEVER landforms like "Monti dell'Hindukush"!)
      if (parts[0]) acceptExtractedCandidate(parts[0]);
      if (parts[1] && (parts[1].toLowerCase() === capLower || poolLower.has(parts[1].toLowerCase()))) {
        acceptExtractedCandidate(parts[1]);
      }
    }
  }

  const cities: TileCity[] = [];
  const pushUniqueCity = (name: string, vp: number, cap = false) => {
    const clean = name.trim();
    if (!clean) return;
    if (!cap && !override && !poolLower.has(clean.toLowerCase()) && clean.toLowerCase() !== capLower && !isLikelyRealCityName(clean)) {
      return;
    }
    if (cities.some((c) => c.name.toLowerCase() === clean.toLowerCase())) return;
    cities.push(cap ? { name: clean, isCapital: true, vp } : { name: clean, vp });
  };

  if (isCapital) {
    const capName = cleanCap || extractedCities[0] || pool[0] || countryName;
    const capVp = Math.max(18, Math.round(rawVp * 1.85));
    pushUniqueCity(capName, capVp, true);

    for (const cand of extractedCities) {
      if (cities.length >= 3) break;
      pushUniqueCity(cand, Math.max(2, Math.round(rawVp * 0.28)));
    }
    for (let k = 0; k < pool.length && cities.length < 3; k++) {
      pushUniqueCity(pool[k], Math.max(2, Math.round(rawVp * 0.25)));
    }
  } else {
    const primaryName =
      extractedCities[0] ||
      (pool.length > 0 ? pool[(seedIndex + 1) % pool.length] : '');
    if (primaryName) {
      const primaryVp = Math.max(2, Math.round(rawVp * 0.8));
      pushUniqueCity(primaryName, primaryVp);
    }

    for (let k = 1; k < extractedCities.length && cities.length < 3; k++) {
      pushUniqueCity(extractedCities[k], Math.max(2, Math.round(rawVp * 0.35)));
    }
    if (pool.length > 0 && cities.length < 2) {
      const secondary = pool[(seedIndex + 2) % pool.length];
      if (secondary) {
        pushUniqueCity(secondary, Math.max(2, Math.round(rawVp * 0.35)));
      }
    }
  }

  const totalVp = Math.max(1, cities.reduce((sum, c) => sum + c.vp, 0));
  const slugifiedRegion = slugifyRegionKey(regionName);

  return {
    regionId: `reg_${slug}_${slugifiedRegion || seedIndex}`,
    regionName,
    cities,
    victoryPoints: totalVp,
  };
}

/**
 * Extra authentic local cities per real region name so that when any region is subdivided
 * into internal tiles, real urban tiles get authentic local cities of that region.
 */
const EXTRA_CITIES_BY_REGION_NAME: Record<string, string[]> = {
  Piemonte: ['Torino', 'Novara', 'Alessandria', 'Cuneo', 'Asti', 'Biella', 'Vercelli'],
  Liguria: ['Genova', 'La Spezia', 'Savona', 'Imperia', 'Sanremo'],
  Lombardia: ['Milano', 'Brescia', 'Bergamo', 'Monza', 'Como', 'Pavia', 'Mantova', 'Cremona', 'Varese', 'Lecco'],
  Veneto: ['Venezia', 'Verona', 'Padova', 'Vicenza', 'Treviso', 'Belluno', 'Rovigo'],
  'Friuli-Venezia Giulia': ['Trieste', 'Udine', 'Pordenone', 'Gorizia', 'Monfalcone'],
  'Emilia-Romagna': ['Bologna', 'Parma', 'Modena', 'Reggio Emilia', 'Ravenna', 'Rimini', 'Ferrara', 'Piacenza'],
  Toscana: ['Firenze', 'Pisa', 'Livorno', 'Siena', 'Lucca', 'Arezzo', 'Grosseto', 'Prato'],
  Marche: ['Ancona', 'Pesaro', 'Macerata', 'Ascoli Piceno', 'Fermo'],
  Umbria: ['Perugia', 'Terni', 'Foligno', 'Spoleto', 'Orvieto'],
  Lazio: ['Roma', 'Latina', 'Viterbo', 'Frosinone', 'Civitavecchia', 'Rieti', 'Tivoli'],
  Abruzzo: ['L’Aquila', 'Pescara', 'Chieti', 'Teramo', 'Sulmona'],
  Campania: ['Napoli', 'Salerno', 'Caserta', 'Avellino', 'Benevento', 'Sorrento'],
  Puglia: ['Bari', 'Taranto', 'Foggia', 'Lecce', 'Brindisi', 'Barletta'],
  Calabria: ['Reggio Calabria', 'Catanzaro', 'Cosenza', 'Crotone', 'Vibo Valentia'],
  Sicilia: ['Palermo', 'Catania', 'Messina', 'Siracusa', 'Trapani', 'Agrigento', 'Ragusa', 'Marsala'],
  Sardegna: ['Cagliari', 'Sassari', 'Olbia', 'Nuoro', 'Oristano', 'Alghero'],
  'Île-de-France': ['Parigi', 'Versailles', 'Saint-Denis', 'Meaux', 'Fontainebleau'],
  Normandia: ['Rouen', 'Caen', 'Le Havre', 'Cherbourg', 'Évreux'],
  Bretagna: ['Rennes', 'Brest', 'Quimper', 'Saint-Malo', 'Vannes'],
  'Alvernia-Rodano-Alpi': ['Lione', 'Grenoble', 'Saint-Étienne', 'Clermont-Ferrand', 'Annecy', 'Valence'],
  'Provenza-Alpi-Costa Azzurra': ['Marsiglia', 'Nizza', 'Tolone', 'Avignone', 'Aix-en-Provence'],
  Occitania: ['Tolosa', 'Montpellier', 'Nîmes', 'Perpignano', 'Carcassonne'],
  'Nuova Aquitania': ['Bordeaux', 'Limoges', 'Poitiers', 'La Rochelle', 'Bayonne', 'Pau'],
  'Grand Est': ['Strasburgo', 'Metz', 'Nancy', 'Reims', 'Mulhouse', 'Colmar'],
  'Grande Est': ['Strasburgo', 'Metz', 'Nancy', 'Reims', 'Mulhouse', 'Colmar'],
  'Alta Francia': ['Lilla', 'Amiens', 'Calais', 'Dunkerque', 'Arras'],
  Baviera: ['Monaco di Baviera', 'Norimberga', 'Augusta', 'Ratisbona', 'Würzburg', 'Passavia'],
  'Baden-Württemberg': ['Stoccarda', 'Mannheim', 'Karlsruhe', 'Friburgo', 'Ulma', 'Heidelberg'],
  'Renania Settentrionale-Vestfalia': ['Colonia', 'Düsseldorf', 'Dortmund', 'Essen', 'Aquisgrana', 'Münster'],
  Assia: ['Francoforte', 'Wiesbaden', 'Kassel', 'Darmstadt', 'Marburgo'],
  Sassonia: ['Dresda', 'Lipsia', 'Chemnitz', 'Zwickau', 'Görlitz'],
  Brandeburgo: ['Berlino', 'Potsdam', 'Cottbus', 'Francoforte sull’Oder', 'Brandeburgo'],
  'Bassa Sassonia': ['Hannover', 'Amburgo', 'Brema', 'Braunschweig', 'Osnabrück', 'Gottinga'],
  Catalogna: ['Barcellona', 'Tarragona', 'Girona', 'Lleida', 'Reus'],
  Andalusia: ['Siviglia', 'Malaga', 'Granada', 'Cordova', 'Cadice', 'Almería', 'Jerez'],
  'Comunità di Madrid': ['Madrid', 'Toledo', 'Alcalá de Henares', 'Aranjuez', 'Segovia'],
  'Castiglia e León': ['Valladolid', 'Salamanca', 'Burgos', 'León', 'Zamora', 'Ávila'],
  'Comunità Valenciana': ['Valencia', 'Alicante', 'Castellón', 'Elche', 'Sagunto'],
  Aragona: ['Saragozza', 'Huesca', 'Teruel', 'Calatayud'],
  Galizia: ['La Coruña', 'Vigo', 'Santiago di Compostela', 'Lugo', 'Ourense'],
  Valacchia: ['Bucarest', 'Ploiești', 'Pitești', 'Târgoviște', 'Brăila', 'Buzău'],
  Transilvania: ['Cluj-Napoca', 'Brașov', 'Sibiu', 'Târgu Mureș', 'Alba Iulia', 'Oradea'],
  'Moldavia Romena': ['Iași', 'Bacău', 'Galați', 'Suceava', 'Piatra Neamț'],
  Dobrugia: ['Costanza', 'Tulcea', 'Mangalia', 'Medgidia'],
  'Banato & Oltenia': ['Timișoara', 'Craiova', 'Arad', 'Reșița', 'Drobeta-Turnu Severin'],
  Masovia: ['Varsavia', 'Radom', 'Płock', 'Siedlce', 'Ostrołęka'],
  Slesia: ['Breslavia', 'Katowice', 'Opole', 'Gliwice', 'Legnica'],
  'Piccola Polonia': ['Cracovia', 'Tarnów', 'Rzeszów', 'Nowy Sącz', 'Kielce'],
  Pomerania: ['Danzica', 'Stettino', 'Gdynia', 'Słupsk', 'Kołobrzeg'],
  'Grande Polonia': ['Poznań', 'Bydgoszcz', 'Kalisz', 'Toruń', 'Gniezno'],
  Attica: ['Atene', 'Il Pireo', 'Calcide', 'Eleusi', 'Maratona'],
  Macedonia: ['Salonicco', 'Kavala', 'Alessandropoli', 'Serres', 'Verroia'],
  Peloponneso: ['Patrasso', 'Calamata', 'Corinto', 'Tripoli', 'Sparta'],
  'Oblast’ di Mosca': ['Mosca', 'Tula', 'Jaroslavl’', 'Kaluga', 'Rjazan’', 'Vladimir', 'Tver’'],
  'Oblast’ di Leningrado': ['San Pietroburgo', 'Velikij Novgorod', 'Pskov', 'Vyborg', 'Gatčina'],
  'Oblast’ di Volgograd': ['Stalingrado', 'Saratov', 'Astrachan’', 'Kamyšin', 'Engel’s'],
  'Oblast’ di Rostov': ['Rostov sul Don', 'Krasnodar', 'Taganrog', 'Novorossijsk', 'Šachty'],
  'Oblast’ di Sverdlovsk': ['Sverdlovsk', 'Čeljabinsk', 'Ufa', 'Nižnij Tagil', 'Magnitogorsk'],
  'Oblast’ di Novosibirsk': ['Novosibirsk', 'Omsk', 'Tomsk', 'Barnaul', 'Kemerovo'],
  Texas: ['Houston', 'Dallas', 'San Antonio', 'Austin', 'El Paso', 'Fort Worth'],
  California: ['Los Angeles', 'San Francisco', 'San Diego', 'Sacramento', 'Fresno', 'Oakland'],
  'Nuova Inghilterra': ['New York', 'Boston', 'Filadelfia', 'Providence', 'Hartford', 'Newark'],
  'Illinois & Michigan': ['Chicago', 'Detroit', 'Milwaukee', 'Minneapolis', 'Cleveland', 'Indianapolis'],
  Hebei: ['Pechino', 'Tianjin', 'Shijiazhuang', 'Baoding', 'Tangshan', 'Qinhuangdao'],
  Jiangsu: ['Nanchino', 'Shanghai', 'Suzhou', 'Wuxi', 'Xuzhou', 'Yangzhou'],
  Sichuan: ['Chongqing', 'Chengdu', 'Mianyang', 'Yibin', 'Luzhou'],
  Guangdong: ['Canton', 'Shenzhen', 'Shantou', 'Foshan', 'Zhanjiang'],
  Serbia: ['Belgrado', 'Niš', 'Kragujevac', 'Čačak', 'Leskovac', 'Šabac', 'Kruševac', 'Užice'],
  'Serbia & Belgrado': ['Belgrado', 'Niš', 'Kragujevac', 'Čačak', 'Leskovac', 'Šabac', 'Kruševac'],
  Vojvodina: ['Novi Sad', 'Subotica', 'Zrenjanin', 'Pančevo', 'Sombor', 'Kikinda'],
  Croazia: ['Zagabria', 'Spalato', 'Fiume', 'Osijek', 'Zara', 'Ragusa', 'Karlovac', 'Varaždin', 'Pola', 'Šibenik'],
  'Croazia & Dalmazia': ['Zagabria', 'Spalato', 'Fiume', 'Osijek', 'Zara', 'Ragusa', 'Karlovac', 'Pola'],
  Dalmazia: ['Spalato', 'Zara', 'Ragusa', 'Šibenik', 'Traù', 'Macarsca'],
  Slovenia: ['Lubiana', 'Maribor', 'Celje', 'Kranj', 'Capodistria', 'Novo Mesto'],
  Bosnia: ['Sarajevo', 'Banja Luka', 'Mostar', 'Tuzla', 'Zenica', 'Bihać', 'Trebinje'],
  'Bosnia ed Erzegovina': ['Sarajevo', 'Banja Luka', 'Mostar', 'Tuzla', 'Zenica', 'Bihać'],
  Montenegro: ['Podgorica', 'Nikšić', 'Cettigne', 'Cattaro', 'Antivari', 'Budua'],
  'Macedonia del Nord': ['Skopje', 'Bitola', 'Prilep', 'Kumanovo', 'Ocrida', 'Tetovo', 'Štip'],
  Sofia: ['Sofia', 'Pernik', 'Kjustendil', 'Blagoevgrad', 'Samokov'],
  Tracia: ['Plovdiv', 'Stara Zagora', 'Haskovo', 'Pazardžik', 'Sliven', 'Jambol', 'Kazanlăk'],
  'Tracia Orientale': ['Istanbul', 'Edirne', 'Tekirdağ', 'Çorlu', 'Kırklareli', 'Gallipoli'],
  'Anatolia Centrale': ['Ankara', 'Konya', 'Kayseri', 'Eskişehir', 'Sivas', 'Kırıkkale'],
  Egeo: ['Smirne', 'Bursa', 'Denizli', 'Manisa', 'Aydın', 'Balıkesir', 'Muğla'],
  'Anatolia Orientale': ['Erzurum', 'Van', 'Diyarbakır', 'Malatya', 'Elazığ', 'Kars'],
  'Mar Nero': ['Trebisonda', 'Samsun', 'Zonguldak', 'Ordu', 'Giresun', 'Sinope'],
  'Bassa Austria': ['Vienna', 'Sankt Pölten', 'Wiener Neustadt', 'Krems', 'Amstetten'],
  Stiria: ['Graz', 'Leoben', 'Kapfenberg', 'Bruck an der Mur', 'Judenburg'],
  Tirolo: ['Innsbruck', 'Salisburgo', 'Bregenz', 'Kufstein', 'Lienz', 'Villaco', 'Klagenfurt'],
  Inghilterra: ['Londra', 'Birmingham', 'Manchester', 'Liverpool', 'Leeds', 'Bristol', 'Sheffield', 'Newcastle', 'Plymouth', 'Portsmouth'],
  Scozia: ['Edimburgo', 'Glasgow', 'Aberdeen', 'Dundee', 'Inverness', 'Stirling'],
  Galles: ['Cardiff', 'Swansea', 'Newport', 'Wrexham', 'Bangor'],
  'Irlanda del Nord': ['Belfast', 'Derry', 'Lisburn', 'Newry', 'Armagh'],
  Groenlandia: ['Nuuk', 'Sisimiut', 'Ilulissat', 'Qaqortoq', 'Aasiaat', 'Maniitsoq', 'Tasiilaq', 'Narsaq', 'Paamiut', 'Uummannaq', 'Qaanaaq', 'Kangerlussuaq'],
};

const EXTRA_NATION_CITIES_BY_SLUG: Record<string, string[]> = {
  jugoslavia: [
    'Belgrado', 'Zagabria', 'Lubiana', 'Sarajevo', 'Spalato', 'Fiume', 'Novi Sad', 'Niš',
    'Skopje', 'Podgorica', 'Osijek', 'Mostar', 'Banja Luka', 'Kragujevac', 'Subotica',
    'Maribor', 'Zara', 'Ragusa', 'Cattaro', 'Pola', 'Tuzla', 'Bitola', 'Prilep',
    'Priština', 'Prizren', 'Čačak', 'Leskovac', 'Zrenjanin', 'Šabac', 'Varaždin',
    'Karlovac', 'Šibenik', 'Zenica', 'Nikšić', 'Celje', 'Kumanovo', 'Ocrida', 'Pančevo',
  ],
  bulgaria: [
    'Sofia', 'Plovdiv', 'Varna', 'Burgas', 'Ruse', 'Stara Zagora', 'Pleven', 'Sliven',
    'Dobrič', 'Šumen', 'Pernik', 'Haskovo', 'Jambol', 'Pazardžik', 'Blagoevgrad',
    'Veliko Tărnovo', 'Vraca', 'Gabrovo', 'Vidin', 'Kazanlăk', 'Asenovgrad', 'Kjustendil',
    'Montana', 'Loveč', 'Silistra', 'Tărgovište', 'Razgrad', 'Kărdžali',
  ],
  turchia: [
    'Istanbul', 'Ankara', 'Smirne', 'Bursa', 'Adana', 'Gaziantep', 'Konya', 'Antalya',
    'Kayseri', 'Mersina', 'Diyarbakır', 'Samsun', 'Trebisonda', 'Erzurum', 'Eskişehir',
    'Edirne', 'Denizli', 'Malatya', 'Van', 'Sivas', 'Balıkesir', 'Tekirdağ', 'Zonguldak',
  ],
  'impero-ottomano': [
    'Costantinopoli', 'Smirne', 'Ankara', 'Salonicco', 'Damasco', 'Aleppo', 'Baghdad',
    'Beirut', 'Gerusalemme', 'Trebisonda', 'Erzurum', 'Bursa', 'Konya', 'Adana', 'Bassora',
    'Mosul', 'Edirne', 'Antalya', 'Samsun', 'Diyarbakır', 'La Mecca', 'Medina',
  ],
};

/**
 * Distributes ONLY authentic real cities & Victory Points cleanly across `subCount`
 * internal organic sub-tiles INSIDE a real region.
 * - All internal sub-tiles keep the exact same `regionId` and real `regionName`.
 * - ONLY the sub-tile at `capitalSubIdx` keeps `isCapital: true` and the high capital city VP.
 * - NEVER fabricates non-existent or synthetic city names ("Borgo ...", "San Giorgio di ...",
 *   "Val ...", "Distretto ...", etc.): rural/wilderness sub-tiles beyond available real cities
 *   cleanly remain territorial tiles with `cities: []` and `victoryPoints: 1`.
 */
export function distributeRegionCitiesAcrossSubTiles(params: {
  slug: string;
  regionName: string;
  parentSeedName: string;
  parentCities: TileCity[];
  subCount: number;
  capitalSubIdx: number; // -1 if region does not hold the nation's capital
  seedIndex: number;
  usedCityNames?: Set<string>;
}): {
  tileName: string;
  cities: TileCity[];
  victoryPoints: number;
  isCapital: boolean;
}[] {
  const {
    slug,
    regionName,
    parentSeedName,
    parentCities,
    subCount,
    capitalSubIdx,
    seedIndex,
    usedCityNames,
  } = params;

  const isCityUsed = (name: string): boolean => {
    const key = name.toLowerCase();
    return Boolean(usedCityNames?.has(key));
  };
  const markCityUsed = (name: string): void => {
    usedCityNames?.add(name.toLowerCase());
  };

  if (subCount <= 1) {
    const safeCities: TileCity[] = [];
    for (const c of parentCities) {
      if (c.isCapital || !isCityUsed(c.name)) {
        markCityUsed(c.name);
        safeCities.push({ ...c });
      }
    }
    const vp = safeCities.reduce((s, c) => s + c.vp, 0);
    return [
      {
        tileName: parentSeedName,
        cities: safeCities,
        victoryPoints: Math.max(1, vp),
        isCapital: capitalSubIdx >= 0,
      },
    ];
  }

  const regionalExtras = EXTRA_CITIES_BY_REGION_NAME[regionName] ?? [];
  const pool = [
    ...(EXTRA_NATION_CITIES_BY_SLUG[slug] ?? []),
    ...(REAL_CITIES_BY_COUNTRY_SLUG[slug] ?? []),
  ];
  const existingNames = new Set<string>();
  const orderedCities: TileCity[] = [];
  for (const c of parentCities) {
    const key = c.name.toLowerCase();
    if (c.isCapital || (!existingNames.has(key) && !isCityUsed(c.name))) {
      existingNames.add(key);
      markCityUsed(c.name);
      orderedCities.push({ ...c });
    }
  }

  // First pull extra real cities belonging specifically to this real region
  for (const cand of regionalExtras) {
    if (orderedCities.length >= subCount) break;
    const key = cand.toLowerCase();
    if (cand && !existingNames.has(key) && !isCityUsed(cand)) {
      existingNames.add(key);
      markCityUsed(cand);
      orderedCities.push({ name: cand, vp: 2 });
    }
  }

  // Next pull unused real cities from the country's real city pool (strictly real cities, zero fabrication!)
  let poolCursor = seedIndex * 3 + 1;
  while (
    orderedCities.length < subCount &&
    pool.length > 0 &&
    poolCursor < seedIndex * 3 + pool.length + 2
  ) {
    const candidate = pool[poolCursor % pool.length];
    poolCursor++;
    const key = candidate ? candidate.toLowerCase() : '';
    if (candidate && !existingNames.has(key) && !isCityUsed(candidate)) {
      existingNames.add(key);
      markCityUsed(candidate);
      orderedCities.push({ name: candidate, vp: 2 });
    }
  }

  // Separate capital city (if any) from non-capital cities so capital ALWAYS goes to capitalSubIdx
  const capCityIdx = orderedCities.findIndex((c) => c.isCapital);
  const capCity = capCityIdx >= 0 ? orderedCities[capCityIdx] : null;
  const nonCapCities = orderedCities.filter((_, idx) => idx !== capCityIdx);

  const buckets: TileCity[][] = Array.from({ length: subCount }, () => []);
  const primaryIdx = capitalSubIdx >= 0 ? capitalSubIdx : 0;

  if (capCity && capitalSubIdx >= 0) {
    buckets[capitalSubIdx].push({ ...capCity });
  }

  // First pass: assign ONLY genuine real cities to sub-tiles; rural tiles without a real city cleanly stay empty (`[]`)
  let cursor = 0;
  for (let s = 0; s < subCount; s++) {
    if (buckets[s].length > 0) continue;
    if (cursor < nonCapCities.length) {
      buckets[s].push({ ...nonCapCities[cursor] });
      cursor++;
    }
  }

  // Second pass: if any extra verified regional cities remain, distribute them across buckets
  let roundTarget = (primaryIdx + 1) % subCount;
  while (cursor < nonCapCities.length) {
    buckets[roundTarget].push({ ...nonCapCities[cursor] });
    cursor++;
    roundTarget = (roundTarget + 1) % subCount;
  }

  const baseRoot =
    regionName
      .replace(/^Oblast’\s+di\s+|^Territorio\s+di\s+|^Voivodato\s+di\s+|^Regione\s+(del|della|dell’)\s+/i, '')
      .trim() || regionName;

  return buckets.map((tileCities, s) => {
    const isCapTile = s === capitalSubIdx && capitalSubIdx >= 0;
    const totalVp =
      tileCities.length > 0
        ? Math.max(2, tileCities.reduce((acc, c) => acc + c.vp, 0))
        : 1;

    let tileName: string;
    if (s === primaryIdx) {
      tileName = parentSeedName;
    } else if (tileCities.length >= 2) {
      tileName = `${tileCities[0].name} & ${tileCities[1].name}`;
    } else if (tileCities.length === 1) {
      tileName =
        tileCities[0].name.includes(regionName) || tileCities[0].name.includes(baseRoot)
          ? tileCities[0].name
          : `${tileCities[0].name} (${regionName})`;
    } else {
      // Rural/non-urban territorial tile inside this real region — no fake city name
      tileName = regionName;
    }

    return {
      tileName,
      cities: tileCities,
      victoryPoints: totalVp,
      isCapital: isCapTile,
    };
  });
}
