import { FolderOpen, Play, SlidersHorizontal } from 'lucide-react';
import {
  GRAPHICS_QUALITY_SPECS,
  GraphicsQuality,
} from '../../game/gameSettings';

interface MainMenuScreenProps {
  saveCount: number;
  graphicsQuality: GraphicsQuality;
  onNewGame: () => void;
  onOpenLoadGame: () => void;
  onOpenSettings: () => void;
}

export function MainMenuScreen({
  saveCount,
  graphicsQuality,
  onNewGame,
  onOpenLoadGame,
  onOpenSettings,
}: MainMenuScreenProps) {
  const qualitySpec = GRAPHICS_QUALITY_SPECS[graphicsQuality];

  return (
    <main
      data-testid="main-menu-screen"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#060B11] text-[#F4F0E6]"
    >
      {/* Full-bleed Atlantic Battleship Artwork (user reference image) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060B11]">
        <img
          src="./assets/aistudio/Corazzata_nell_Atlantico_in_tempesta_0f0abe06.png"
          alt="Corazzata nell'Atlantico in tempesta con caccia in volo al tramonto"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[76%_center] lg:object-right"
        />
        {/* Measured left-third storm scrim preserving 100% vividness on the battleship & aircraft on the right */}
        <div
          className={
            qualitySpec.showAmbientEffects
              ? 'absolute inset-0 bg-gradient-to-r from-[#05090E]/92 via-[#070D14]/62 to-transparent'
              : 'absolute inset-0 bg-gradient-to-r from-[#05090E]/92 via-[#070D14]/66 to-transparent'
          }
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#05090E]/82 via-transparent to-[#05090E]/32" />
      </div>

      {/* Top safe margin spacer */}
      <div className="relative z-10 h-6 sm:h-10" aria-hidden="true" />

      {/* Left-third negative-space Title Lockup & 3 Primary Menu Actions */}
      <section
        aria-label="Menu Principale"
        className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 items-center px-6 py-8 sm:px-12 lg:px-16"
      >
        <div className="w-full max-w-[430px]">
          {/* Bespoke inline SVG Naval & Compass Crest + Authoritative Display Title */}
          <div className="flex items-center gap-4">
            <svg
              viewBox="0 0 64 64"
              className="h-14 w-14 shrink-0"
              aria-hidden="true"
            >
              <polygon
                points="32,3 59,18 59,46 32,61 5,46 5,18"
                fill="#0D1622"
                fillOpacity="0.92"
                stroke="#D4A64A"
                strokeWidth="2.2"
              />
              <polygon
                points="32,9 53,21 53,43 32,55 11,43 11,21"
                fill="none"
                stroke="#D4A64A"
                strokeOpacity="0.48"
                strokeWidth="1"
              />
              <circle cx="32" cy="32" r="14" fill="none" stroke="#D4A64A" strokeWidth="1.4" />
              <path d="M18 32 H46 M32 18 V46" stroke="#D4A64A" strokeWidth="1.2" />
              <polygon points="32,13 35.5,27.5 32,24.5 28.5,27.5" fill="#F2CD74" />
              <circle cx="32" cy="32" r="3" fill="#D4A64A" />
            </svg>
            <div>
              <h1 className="font-serif text-5xl font-semibold tracking-tight text-[#FAF6ED] sm:text-[54px] leading-none [text-wrap:balance] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
                Iron Atlas
              </h1>
              <p className="mt-2 text-xs tracking-wide text-[#C4CEDB]">
                Grande Strategia Storica · 1911 · 1936 · 2025
              </p>
            </div>
          </div>

          {/* Brass hairline divider */}
          <div className="my-7 h-px w-full bg-gradient-to-r from-[#D4A64A]/75 via-[#D4A64A]/25 to-transparent" />

          {/* Exact 3 Requested Menu Options */}
          <nav aria-label="Opzioni iniziali" className="flex flex-col gap-3">
            <button
              type="button"
              data-testid="menu-new-game"
              data-start="true"
              onClick={onNewGame}
              className="group flex min-h-[54px] w-full cursor-pointer items-center justify-between border border-[#E5BF68] bg-[#C89B3C] px-5 py-3 text-left text-[#0A1017] transition-all duration-150 hover:bg-[#DAA949] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF6ED]"
            >
              <span className="flex items-center gap-3">
                <Play className="h-4 w-4 shrink-0 fill-current" />
                <span className="font-serif text-lg font-semibold tracking-tight whitespace-nowrap">
                  Nuova Partita
                </span>
              </span>
              <span className="text-xs font-semibold text-[#1E2630] whitespace-nowrap">
                Scegli Epoca
              </span>
            </button>

            <button
              type="button"
              data-testid="menu-load-game"
              onClick={onOpenLoadGame}
              className="group flex min-h-[52px] w-full cursor-pointer items-center justify-between border border-[#34475E] bg-[#0D1622]/90 px-5 py-3 text-left text-[#EEF2F7] transition-all duration-150 hover:border-[#C89B3C] hover:bg-[#152334]/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C]"
            >
              <span className="flex items-center gap-3">
                <FolderOpen className="h-4 w-4 shrink-0 text-[#D4A64A]" />
                <span className="font-serif text-lg font-medium tracking-tight whitespace-nowrap">
                  Carica Partita
                </span>
              </span>
              <span className="font-mono text-xs text-[#9CB0C5] tabular-nums whitespace-nowrap">
                {saveCount > 0
                  ? `${saveCount} ${saveCount === 1 ? 'salvataggio' : 'salvataggi'}`
                  : 'Vuoto'}
              </span>
            </button>

            <button
              type="button"
              data-testid="menu-settings"
              onClick={onOpenSettings}
              className="group flex min-h-[52px] w-full cursor-pointer items-center justify-between border border-[#34475E] bg-[#0D1622]/90 px-5 py-3 text-left text-[#EEF2F7] transition-all duration-150 hover:border-[#C89B3C] hover:bg-[#152334]/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C]"
            >
              <span className="flex items-center gap-3">
                <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#D4A64A]" />
                <span className="font-serif text-lg font-medium tracking-tight whitespace-nowrap">
                  Impostazioni
                </span>
              </span>
              <span className="font-mono text-xs text-[#9CB0C5] whitespace-nowrap">
                Grafica {qualitySpec.shortLabel}
              </span>
            </button>
          </nav>
        </div>
      </section>

      {/* Flat borderless bottom control hint in safe margin */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-6 text-xs text-[#9AA9BB] sm:px-12 lg:px-16">
        Invio Nuova Partita · Regola Qualità Grafica e Schermo Intero in Impostazioni
      </div>
    </main>
  );
}
