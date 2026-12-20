import { EraId } from '../data/types';
import { CampaignState, GameDifficulty, TheaterId } from './gameTypes';
import { getTechTreeForEra } from './focusAndTech';
import { defaultSubIdeologyForFamily } from './ideologySystem';

export type GraphicsQuality = 'low' | 'medium' | 'high' | 'ultra';

export interface GraphicsQualitySpec {
  id: GraphicsQuality;
  label: string;
  shortLabel: string;
  description: string;
  svgShapeRendering: 'optimizeSpeed' | 'auto' | 'geometricPrecision';
  showAmbientEffects: boolean;
  showShadows: boolean;
  cityLabelZoomBoost: number;
  maxVisibleMicroCities: number;
}

export const GRAPHICS_QUALITY_SPECS: Record<GraphicsQuality, GraphicsQualitySpec> = {
  low: {
    id: 'low',
    label: 'Bassa',
    shortLabel: 'Bassa',
    description: 'Prestazioni massime: mappa semplificata senza ombre o filtri, ideale su dispositivi leggeri.',
    svgShapeRendering: 'optimizeSpeed',
    showAmbientEffects: false,
    showShadows: false,
    cityLabelZoomBoost: -1.2,
    maxVisibleMicroCities: 60,
  },
  medium: {
    id: 'medium',
    label: 'Media',
    shortLabel: 'Media',
    description: 'Equilibrio fluido tra nitidezza dei confini regionali e fluidità di zoom.',
    svgShapeRendering: 'auto',
    showAmbientEffects: false,
    showShadows: true,
    cityLabelZoomBoost: 0,
    maxVisibleMicroCities: 180,
  },
  high: {
    id: 'high',
    label: 'Alta',
    shortLabel: 'Alta',
    description: 'Dettaglio completo con confini a 3 livelli, città in ogni divisione ed evidenziazioni regionali.',
    svgShapeRendering: 'geometricPrecision',
    showAmbientEffects: true,
    showShadows: true,
    cityLabelZoomBoost: 0.6,
    maxVisibleMicroCities: 420,
  },
  ultra: {
    id: 'ultra',
    label: 'Ultra',
    shortLabel: 'Ultra',
    description: 'Massima fedeltà cartografica: etichette città estese su ogni tile, illuminazione e rilievi.',
    svgShapeRendering: 'geometricPrecision',
    showAmbientEffects: true,
    showShadows: true,
    cityLabelZoomBoost: 1.35,
    maxVisibleMicroCities: 1200,
  },
};

export const GRAPHICS_QUALITY_LIST: GraphicsQualitySpec[] = [
  GRAPHICS_QUALITY_SPECS.low,
  GRAPHICS_QUALITY_SPECS.medium,
  GRAPHICS_QUALITY_SPECS.high,
  GRAPHICS_QUALITY_SPECS.ultra,
];

export interface GameSettings {
  graphicsQuality: GraphicsQuality;
  muted: boolean;
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  graphicsQuality: 'high',
  muted: false,
};

export const SETTINGS_STORAGE_KEY = 'iron_atlas_settings_v1';
export const SAVE_SLOTS_STORAGE_KEY = 'iron_atlas_save_slots_v1';
export const LEGACY_CAMPAIGN_STORAGE_KEY = 'iron_atlas_campaign_save_v2';
export const MAX_SAVE_SLOTS = 8;

export interface SavedCampaignSlot {
  id: string;
  label: string;
  savedAt: number;
  era: EraId;
  theater: TheaterId;
  difficulty: GameDifficulty;
  playerSlug: string;
  playerName: string;
  playerIso: string;
  dayIndex: number;
  dateLabel: string;
  divisions: number;
  powerScore: number;
  isAutoSave?: boolean;
  state: CampaignState;
}

export function normalizeGameSettings(raw: unknown): GameSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_GAME_SETTINGS };
  const obj = raw as Record<string, unknown>;
  const q = obj.graphicsQuality;
  const graphicsQuality: GraphicsQuality =
    q === 'low' || q === 'medium' || q === 'high' || q === 'ultra' ? q : 'high';
  const muted = typeof obj.muted === 'boolean' ? obj.muted : false;
  return { graphicsQuality, muted };
}

export function loadGameSettings(): GameSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_GAME_SETTINGS };
    return normalizeGameSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_GAME_SETTINGS };
  }
}

export function saveGameSettings(settings: GameSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(normalizeGameSettings(settings)));
  } catch {
    // Ignore storage quota issues
  }
}

export function hydrateSavedCampaignState(parsed: unknown): CampaignState | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const state = parsed as CampaignState;
  if (
    !state.playerSlug ||
    !state.nations ||
    !state.nations[state.playerSlug] ||
    !state.provinces ||
    !Array.isArray(state.armies)
  ) {
    return null;
  }
  if (!state.theater) state.theater = 'world';
  if (!state.difficulty) state.difficulty = 'normale';
  if (!Array.isArray(state.navalInvasions)) state.navalInvasions = [];
  if (!Array.isArray(state.claims)) state.claims = [];
  if (!Array.isArray(state.completedStoryIds)) state.completedStoryIds = [];
  if (!Array.isArray(state.storyChronicle)) state.storyChronicle = [];
  if (state.activeStoryEvent === undefined) state.activeStoryEvent = null;

  for (const nation of Object.values(state.nations)) {
    if (!nation.subIdeology) {
      nation.subIdeology = defaultSubIdeologyForFamily(nation.rulingIdeology, state.era, nation.slug);
    }
    if (typeof nation.navalPower !== 'number') {
      nation.navalPower = Math.max(4, Math.round(nation.powerScore * 0.25));
    }
    if (typeof nation.navalDockyards !== 'number') {
      nation.navalDockyards = Math.max(1, Math.round(nation.militaryFactories * 0.35));
    }
    if (typeof nation.navalAttackBonus !== 'number') {
      nation.navalAttackBonus = 0;
    }
    if (typeof nation.autonomyScore !== 'number') {
      nation.autonomyScore = nation.puppetOf ? 45 : 100;
    }
    if (!nation.tributeLevel) {
      nation.tributeLevel = 'normale';
    }
  }

  for (const prov of Object.values(state.provinces)) {
    if (!prov.regionId) prov.regionId = `${prov.originalSlug}__reg_0`;
    if (!prov.regionName) prov.regionName = prov.name.split(' (')[0];
    if (!Array.isArray(prov.cities) || prov.cities.length === 0) {
      prov.cities = [
        {
          name: prov.name.split(' (')[0],
          isCapital: prov.isCapital,
          vp: Math.max(1, prov.victoryPoints || (prov.isCapital ? 18 : 3)),
        },
      ];
    }
  }

  const latestTechTree = getTechTreeForEra(state.era);
  if (
    !Array.isArray(state.techTree) ||
    state.techTree.length < latestTechTree.length ||
    state.techTree.some((t) => typeof t.year !== 'number')
  ) {
    state.techTree = latestTechTree;
  }
  return state;
}

const ITALIAN_MONTHS = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];

function formatCampaignDateLabel(campaign: CampaignState): string {
  const base = new Date(Date.UTC(campaign.startYear, campaign.startMonth - 1, campaign.startDay + campaign.dayIndex));
  const day = base.getUTCDate();
  const month = ITALIAN_MONTHS[base.getUTCMonth()] ?? 'Gen';
  const year = base.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

export function buildSaveSlotFromCampaign(
  campaign: CampaignState,
  options?: { id?: string; label?: string; isAutoSave?: boolean; savedAt?: number }
): SavedCampaignSlot {
  const player = campaign.nations[campaign.playerSlug];
  const savedAt = options?.savedAt ?? Date.now();
  const dateLabel = formatCampaignDateLabel(campaign);
  const id =
    options?.id ??
    (options?.isAutoSave
      ? `autosave_${campaign.era}_${campaign.theater}_${campaign.playerSlug}`
      : `save_${savedAt}_${campaign.playerSlug}`);

  return {
    id,
    label:
      options?.label ??
      (options?.isAutoSave
        ? `${player?.name ?? campaign.playerSlug} (Salvataggio Automatico)`
        : `${player?.name ?? campaign.playerSlug} · ${dateLabel}`),
    savedAt,
    era: campaign.era,
    theater: campaign.theater,
    difficulty: campaign.difficulty,
    playerSlug: campaign.playerSlug,
    playerName: player?.name ?? campaign.playerSlug,
    playerIso: player?.isoCode ?? 'XX',
    dayIndex: campaign.dayIndex,
    dateLabel,
    divisions: player?.divisions ?? 0,
    powerScore: player?.powerScore ?? 0,
    isAutoSave: Boolean(options?.isAutoSave),
    state: campaign,
  };
}

export function upsertSaveSlotInList(
  existing: SavedCampaignSlot[],
  nextSlot: SavedCampaignSlot,
  maxSlots = MAX_SAVE_SLOTS
): SavedCampaignSlot[] {
  const filtered = existing.filter((s) => s.id !== nextSlot.id);
  const merged = [nextSlot, ...filtered].sort((a, b) => b.savedAt - a.savedAt);
  return merged.slice(0, maxSlots);
}

export function removeSaveSlotFromList(
  existing: SavedCampaignSlot[],
  slotId: string
): SavedCampaignSlot[] {
  return existing.filter((s) => s.id !== slotId);
}

export function loadAllSaveSlots(): SavedCampaignSlot[] {
  const slots: SavedCampaignSlot[] = [];
  const seenIds = new Set<string>();
  try {
    const raw = window.localStorage.getItem(SAVE_SLOTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (!item || typeof item !== 'object') continue;
          const hydrated = hydrateSavedCampaignState((item as SavedCampaignSlot).state);
          if (!hydrated) continue;
          const slot: SavedCampaignSlot = {
            ...(item as SavedCampaignSlot),
            state: hydrated,
          };
          if (!seenIds.has(slot.id)) {
            seenIds.add(slot.id);
            slots.push(slot);
          }
        }
      }
    }
  } catch {
    // Ignore malformed save slots
  }

  // Migrate legacy single-slot autosave if no slots exist yet
  if (slots.length === 0) {
    try {
      const legacyRaw = window.localStorage.getItem(LEGACY_CAMPAIGN_STORAGE_KEY);
      if (legacyRaw) {
        const hydrated = hydrateSavedCampaignState(JSON.parse(legacyRaw));
        if (hydrated) {
          slots.push(buildSaveSlotFromCampaign(hydrated, { isAutoSave: true }));
        }
      }
    } catch {
      // Ignore malformed legacy save
    }
  }

  return slots.sort((a, b) => b.savedAt - a.savedAt).slice(0, MAX_SAVE_SLOTS);
}

export function persistAllSaveSlots(slots: SavedCampaignSlot[]): boolean {
  try {
    window.localStorage.setItem(SAVE_SLOTS_STORAGE_KEY, JSON.stringify(slots));
    return true;
  } catch {
    // Quota fallback: retain only the most recent 2 slots so saving succeeds
    try {
      window.localStorage.setItem(SAVE_SLOTS_STORAGE_KEY, JSON.stringify(slots.slice(0, 2)));
      return true;
    } catch {
      return false;
    }
  }
}

export function isFullscreenActive(): boolean {
  if (typeof document === 'undefined') return false;
  return Boolean(
    document.fullscreenElement ||
      (document as Document & { webkitFullscreenElement?: Element | null }).webkitFullscreenElement
  );
}

export async function toggleDocumentFullscreen(): Promise<{
  active: boolean;
  blocked?: boolean;
}> {
  if (typeof document === 'undefined') {
    return { active: false, blocked: true };
  }
  const doc = document as Document & {
    webkitExitFullscreen?: () => Promise<void> | void;
    webkitFullscreenElement?: Element | null;
  };
  const root = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };

  try {
    if (isFullscreenActive()) {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      }
      return { active: false };
    }
    if (root.requestFullscreen) {
      await root.requestFullscreen();
      return { active: true };
    }
    if (root.webkitRequestFullscreen) {
      await root.webkitRequestFullscreen();
      return { active: true };
    }
    return { active: false, blocked: true };
  } catch {
    return { active: isFullscreenActive(), blocked: true };
  }
}
