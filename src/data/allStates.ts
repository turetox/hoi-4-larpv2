import { MONOGRAPHS_EUROPE } from './monographsEurope';
import { MONOGRAPHS_WORLD } from './monographsWorld';
import { STATES_EUROPE_REST } from './statesEuropeRest';
import { STATES_AMERICAS_REST } from './statesAmericasRest';
import { STATES_ASIA_WEST_CENTRAL } from './statesAsiaWestCentral';
import { STATES_ASIA_SOUTH_EAST } from './statesAsiaSouthEast';
import { STATES_AFRICA_NORTH_WEST } from './statesAfricaNorthWest';
import { STATES_AFRICA_EAST_SOUTH } from './statesAfricaEastSouth';
import { STATES_OCEANIA_REST } from './statesOceaniaRest';
import { StateRecord } from './types';

const RAW_STATES: StateRecord[] = [
  ...MONOGRAPHS_EUROPE,
  ...MONOGRAPHS_WORLD,
  ...STATES_EUROPE_REST,
  ...STATES_AMERICAS_REST,
  ...STATES_ASIA_WEST_CENTRAL,
  ...STATES_ASIA_SOUTH_EAST,
  ...STATES_AFRICA_NORTH_WEST,
  ...STATES_AFRICA_EAST_SOUTH,
  ...STATES_OCEANIA_REST,
];

export const ALL_STATES: StateRecord[] = [...RAW_STATES].sort((a, b) =>
  a.name.localeCompare(b.name, 'it', { sensitivity: 'base' })
);

export const STATES_BY_SLUG: Record<string, StateRecord> = Object.fromEntries(
  ALL_STATES.map((state) => [state.slug, state])
);

export const TOTAL_STATES_COUNT = ALL_STATES.length;
