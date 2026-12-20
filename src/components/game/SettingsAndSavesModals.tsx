import { useEffect, useState } from 'react';
import {
  FolderOpen,
  Maximize2,
  Minimize2,
  Monitor,
  Play,
  SlidersHorizontal,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DIFFICULTY_CONFIGS,
  GAME_ERA_LABELS,
  THEATER_LABELS,
} from '../../game/gameTypes';
import {
  GameSettings,
  GRAPHICS_QUALITY_LIST,
  GRAPHICS_QUALITY_SPECS,
  GraphicsQuality,
  isFullscreenActive,
  SavedCampaignSlot,
  toggleDocumentFullscreen,
} from '../../game/gameSettings';
import { NationFlag } from './NationFlag';

interface SettingsModalProps {
  settings: GameSettings;
  onChangeGraphicsQuality: (quality: GraphicsQuality) => void;
  onToggleMute: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onChangeGraphicsQuality,
  onToggleMute,
  onClose,
}: SettingsModalProps) {
  const [fullscreen, setFullscreen] = useState<boolean>(() => isFullscreenActive());
  const [fullscreenNotice, setFullscreenNotice] = useState<string | null>(null);

  useEffect(() => {
    const syncFs = () => setFullscreen(isFullscreenActive());
    document.addEventListener('fullscreenchange', syncFs);
    document.addEventListener('webkitfullscreenchange', syncFs as EventListener);
    return () => {
      document.removeEventListener('fullscreenchange', syncFs);
      document.removeEventListener('webkitfullscreenchange', syncFs as EventListener);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const handleToggleFullscreen = async () => {
    setFullscreenNotice(null);
    const res = await toggleDocumentFullscreen();
    setFullscreen(res.active);
    if (res.blocked) {
      setFullscreenNotice(
        'Il riquadro di anteprima corrente limita lo schermo intero nativo: premi F11 o apri la finestra dedicata per attivarlo.'
      );
    }
  };

  const activeQualitySpec = GRAPHICS_QUALITY_SPECS[settings.graphicsQuality];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      data-testid="settings-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05090F]/84 p-4"
    >
      <div className="w-full max-w-[540px] border border-[#34465C] bg-[#0E1621] p-6 text-[#EEF1F5] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#223041] pb-4">
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="h-5 w-5 text-[#C89B3C]" />
            <div>
              <h2
                id="settings-modal-title"
                className="font-serif text-2xl font-semibold text-[#F6F3EC] leading-tight"
              >
                Impostazioni
              </h2>
              <p className="mt-0.5 text-xs text-[#92A3B6]">
                Grafica della mappa, schermo intero e audio di comando
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi impostazioni"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#2A3B4E] bg-[#141F2D] text-[#A9B8CA] transition-colors hover:border-[#C89B3C] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Graphics Quality */}
        <div className="mt-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="flex items-center gap-2 text-sm font-semibold text-[#F6F3EC]">
              <Monitor className="h-4 w-4 text-[#C89B3C]" />
              Qualità Grafica
            </span>
            <span className="font-mono text-xs text-[#E5C068]">
              {activeQualitySpec.label}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#94A5B8]">
            {activeQualitySpec.description}
          </p>

          <div
            role="group"
            aria-label="Seleziona qualità grafica"
            className="mt-3 grid grid-cols-4 gap-2"
          >
            {GRAPHICS_QUALITY_LIST.map((spec) => {
              const active = settings.graphicsQuality === spec.id;
              return (
                <button
                  key={spec.id}
                  type="button"
                  data-testid={`graphics-quality-${spec.id}`}
                  aria-pressed={active}
                  onClick={() => onChangeGraphicsQuality(spec.id)}
                  className={`min-h-[42px] cursor-pointer border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] ${
                    active
                      ? 'border-[#DFB963] bg-[#C89B3C] text-[#0B1119]'
                      : 'border-[#2A3B4F] bg-[#141F2E] text-[#C6D2E0] hover:border-[#5B7798] hover:text-white'
                  }`}
                >
                  {spec.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fullscreen Toggle */}
        <div className="mt-5 border-t border-[#202D3E] pt-5">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <span className="block text-sm font-semibold text-[#F6F3EC]">
                Modalità Schermo Intero
              </span>
              <span className="mt-0.5 block text-xs text-[#92A3B6]">
                {fullscreen
                  ? 'Schermo intero attivo · Premi Esc o clicca per uscire'
                  : 'Espandi la plancia strategica a tutto schermo'}
              </span>
            </div>
            <button
              type="button"
              data-testid="fullscreen-toggle-btn"
              onClick={handleToggleFullscreen}
              className={`inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 border px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] ${
                fullscreen
                  ? 'border-[#C89B3C] bg-[#1F2F43] text-[#F5D57A] hover:bg-[#273B53]'
                  : 'border-[#334860] bg-[#162232] text-[#E5EDF7] hover:border-[#C89B3C] hover:text-white'
              }`}
            >
              {fullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>Esci da Schermo Intero</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5 text-[#C89B3C]" />
                  <span>Schermo Intero</span>
                </>
              )}
            </button>
          </div>
          {fullscreenNotice && (
            <p className="mt-2.5 border border-[#3B4C61] bg-[#131E2B] px-3 py-2 text-xs text-[#CBD7E6]">
              {fullscreenNotice}
            </p>
          )}
        </div>

        {/* Audio Toggle */}
        <div className="mt-5 border-t border-[#202D3E] pt-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="block text-sm font-semibold text-[#F6F3EC]">
                Audio &amp; Effetti di Comando
              </span>
              <span className="mt-0.5 block text-xs text-[#92A3B6]">
                Segnali sonori di guerra, ultimatum, focus e ricerca
              </span>
            </div>
            <button
              type="button"
              data-testid="settings-audio-toggle-btn"
              onClick={onToggleMute}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 border border-[#334860] bg-[#162232] px-4 py-2 text-xs font-semibold text-[#E5EDF7] whitespace-nowrap transition-colors hover:border-[#C89B3C] hover:text-white"
            >
              {settings.muted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-[#F87171]" />
                  <span>Audio Disattivato</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#6EE7B7]" />
                  <span>Audio Attivo</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end border-t border-[#223041] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] cursor-pointer border border-[#DFB963] bg-[#C89B3C] px-6 py-2 text-xs font-semibold text-[#0B1119] transition-colors hover:bg-[#D9AE52]"
          >
            Salva e Chiudi
          </button>
        </div>
      </div>
    </div>
  );
}

interface LoadGameModalProps {
  saveSlots: SavedCampaignSlot[];
  onLoadSlot: (slot: SavedCampaignSlot) => void;
  onDeleteSlot: (slotId: string) => void;
  onClose: () => void;
}

function formatSavedTimestamp(ts: number): string {
  try {
    return new Intl.DateTimeFormat('it-IT', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}

export function LoadGameModal({
  saveSlots,
  onLoadSlot,
  onDeleteSlot,
  onClose,
}: LoadGameModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="load-game-modal-title"
      data-testid="load-game-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05090F]/84 p-4"
    >
      <div className="flex max-h-[84vh] w-full max-w-[620px] flex-col border border-[#34465C] bg-[#0E1621] p-6 text-[#EEF1F5] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#223041] pb-4">
          <div className="flex items-center gap-3">
            <FolderOpen className="h-5 w-5 text-[#C89B3C]" />
            <div>
              <h2
                id="load-game-modal-title"
                className="font-serif text-2xl font-semibold text-[#F6F3EC] leading-tight"
              >
                Carica Partita
              </h2>
              <p className="mt-0.5 text-xs text-[#92A3B6]">
                {saveSlots.length > 0
                  ? `${saveSlots.length} ${saveSlots.length === 1 ? 'campagna salvata' : 'campagne salvate'} in archivio locale`
                  : 'Archivio locale delle campagne strategiche'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi carica partita"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#2A3B4E] bg-[#141F2D] text-[#A9B8CA] transition-colors hover:border-[#C89B3C] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Save Slot Directory */}
        <div className="mt-4 flex-1 overflow-y-auto divide-y divide-[#1D2A3A] border border-[#1E2B3B] bg-[#0A111A]">
          {saveSlots.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="font-serif text-lg text-[#DCE4EE]">
                Nessuna partita salvata
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#8D9EB1]">
                Avvia una Nuova Partita: il progresso viene salvato automaticamente durante la campagna oppure manualmente dal menu di pausa.
              </p>
            </div>
          ) : (
            saveSlots.map((slot) => (
              <div
                key={slot.id}
                data-testid={`save-slot-${slot.id}`}
                className="flex flex-col justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[#121D2B] sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <NationFlag
                    slug={slot.playerSlug}
                    isoCode={slot.playerIso}
                    era={slot.era}
                    size="sm"
                    title={slot.playerName}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-[#F6F3EC]">
                        {slot.playerName}
                      </span>
                      {slot.isAutoSave && (
                        <span className="text-[11px] text-[#95A7BA]">
                          · Auto
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#9FB0C3] tabular-nums">
                      {slot.dateLabel} · Giorno {slot.dayIndex} · {THEATER_LABELS[slot.theater]} ·{' '}
                      {GAME_ERA_LABELS[slot.era]}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#7D90A5] tabular-nums">
                      Potenza {slot.powerScore} · {slot.divisions} div. ·{' '}
                      {DIFFICULTY_CONFIGS[slot.difficulty].label} · Salvato{' '}
                      {formatSavedTimestamp(slot.savedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Carica ${slot.playerName} ${slot.dateLabel}`}
                    onClick={() => onLoadSlot(slot)}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#DFB963] bg-[#C89B3C] px-3.5 py-1.5 text-xs font-semibold text-[#0B1119] whitespace-nowrap transition-colors hover:bg-[#D9AE52]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Carica</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Elimina salvataggio ${slot.playerName} ${slot.dateLabel}`}
                    onClick={() => onDeleteSlot(slot.id)}
                    className="flex h-[38px] w-[38px] cursor-pointer items-center justify-center border border-[#35465B] bg-[#141F2D] text-[#9FB0C3] transition-colors hover:border-[#DC2626] hover:bg-[#2A1519] hover:text-[#FCA5A5]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="mt-5 flex justify-end border-t border-[#223041] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] cursor-pointer border border-[#334860] bg-[#162232] px-5 py-2 text-xs font-semibold text-[#DCE4EE] transition-colors hover:border-[#C89B3C] hover:text-white"
          >
            Chiudi
          </button>
        </div>
      </div>
    </div>
  );
}
