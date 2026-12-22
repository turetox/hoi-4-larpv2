import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Crosshair,
  Eye,
  EyeOff,
  FastForward,
  Info,
  Play,
  SkipForward,
  Trophy,
  X,
} from 'lucide-react';
import {
  TutorialMissionAction,
  TutorialMissionStep,
  TutorialProgressSummary,
} from '../../game/tutorialEngine';

interface PlayableTutorialBannerProps {
  progress: TutorialProgressSummary;
  spotlightEnabled: boolean;
  onToggleSpotlight: () => void;
  onTriggerAction: (action: TutorialMissionAction) => void;
  onSkipCurrentStep: (stepId: string) => void;
  onFinishTutorial: () => void;
  onReturnToMenu: () => void;
}

/**
 * Schematized 3-block interactive tutorial card:
 * 1) DOVE PREMERE (exact button + screen zone)
 * 2) COSA FARE (numbered 1 -> 2 -> 3 steps)
 * 3) PERCHÉ LO PREMI (clear strategic cause & benefit)
 */
export function PlayableTutorialBanner({
  progress,
  spotlightEnabled,
  onToggleSpotlight,
  onTriggerAction,
  onSkipCurrentStep,
  onFinishTutorial,
  onReturnToMenu,
}: PlayableTutorialBannerProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [showAllSteps, setShowAllSteps] = useState(false);

  const active = progress.activeStep;

  return (
    <aside
      role="region"
      aria-label="Missioni Tutorial Interattivo"
      data-testid="playable-tutorial-banner"
      className="pointer-events-auto w-[372px] max-w-[calc(100vw-24px)] border-2 border-[#6B5835] bg-[#101721]/97 text-[#EEF1F5] shadow-[0_18px_48px_rgba(0,0,0,0.75)]"
    >
      {/* 6-Segment Visual Step Meter */}
      <div className="grid grid-cols-6 gap-0.5 bg-[#0A1018] p-1">
        {progress.steps.map((s) => (
          <div
            key={s.id}
            className={`h-1.5 transition-colors ${
              s.completed
                ? 'bg-[#34D399]'
                : s.id === active?.id
                  ? 'bg-[#F5D57A]'
                  : 'bg-[#223042]'
            }`}
          />
        ))}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#273649] bg-[#16202E] px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          {progress.isAllComplete ? (
            <Trophy className="h-4 w-4 shrink-0 text-[#F5D57A]" />
          ) : (
            <Compass className="h-4 w-4 shrink-0 text-[#E5C068]" />
          )}
          <div className="min-w-0">
            <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E5C068]">
              {progress.isAllComplete
                ? 'Addestramento Completato'
                : `Tutorial Guidato · Passo ${active?.stepNumber ?? progress.totalCount} di ${progress.totalCount}`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {!progress.isAllComplete && (
            <button
              type="button"
              onClick={onToggleSpotlight}
              title={spotlightEnabled ? 'Nascondi freccia luminosa' : 'Mostra freccia luminosa sul tasto'}
              aria-pressed={spotlightEnabled}
              className={`flex h-7 cursor-pointer items-center gap-1 border px-2 text-[10px] font-semibold ${
                spotlightEnabled
                  ? 'border-[#C89B3C] bg-[#282112] text-[#FDE68A]'
                  : 'border-[#2B3B4E] bg-[#101822] text-[#94A3B8] hover:text-white'
              }`}
            >
              {spotlightEnabled ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
              <span>Indicatore</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Espandi guida tutorial' : 'Comprimi guida tutorial'}
            className="flex h-7 w-7 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#101822] text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white"
          >
            {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={onFinishTutorial}
            aria-label="Chiudi guida tutorial"
            title="Continua in partita libera"
            className="flex h-7 w-7 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#101822] text-[#94A3B8] hover:border-[#EF4444] hover:text-[#FCA5A5]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="px-3.5 py-3">
          {progress.isAllComplete ? (
            <div className="space-y-3">
              <div>
                <h3 className="font-serif text-base font-semibold text-[#FDE68A]">
                  Sei pronto al Comando Supremo!
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                  Hai imparato dove si trovano e perché usare Focus, Ricerca, Armate, Terreno, Diplomazia e Conquista.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onFinishTutorial}
                  className="inline-flex min-h-[34px] flex-1 cursor-pointer items-center justify-center gap-1.5 border border-[#DFB963] bg-[#C89B3C] px-3 text-xs font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>Continua Partita</span>
                </button>
                <button
                  type="button"
                  onClick={onReturnToMenu}
                  className="inline-flex min-h-[34px] cursor-pointer items-center justify-center border border-[#304257] bg-[#162231] px-3 text-xs font-medium text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white"
                >
                  Menu
                </button>
              </div>
            </div>
          ) : (
            active && (
              <div className="space-y-2.5">
                <h3
                  data-testid="tutorial-active-step-title"
                  className="font-serif text-[15px] font-bold leading-snug text-[#F8F4EA]"
                >
                  {active.stepNumber}. {active.title}
                </h3>

                {/* BLOCK 1: DOVE PREMERE */}
                <div
                  data-testid="tutorial-where-block"
                  className="border border-[#7A6232] bg-[#1F1A0F] px-2.5 py-2"
                >
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#F5D57A]">
                    <Crosshair className="h-3.5 w-3.5 shrink-0 text-[#F5D57A]" />
                    <span>Dove premere</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold leading-snug text-[#FFF7E0]">
                    {active.whereLabel}
                  </p>
                </div>

                {/* BLOCK 2: COSA FARE (SCHEMA 1 -> 2 -> 3) */}
                <div
                  data-testid="tutorial-how-block"
                  className="border border-[#27384C] bg-[#121D2B] px-2.5 py-2"
                >
                  <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#93C5FD]">
                    Sequenza rapida
                  </span>
                  <ol className="mt-1.5 space-y-1">
                    {active.howSteps.map((line, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs leading-snug text-[#DCE4EE]">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border border-[#445B76] bg-[#1A293B] font-mono text-[10px] font-bold text-[#F5D57A]">
                          {i + 1}
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* BLOCK 3: PERCHÉ LO PREMI */}
                <div
                  data-testid="tutorial-why-block"
                  className="border border-[#2A4C3E] bg-[#10221C] px-2.5 py-2"
                >
                  <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#6EE7B7]">
                    <Info className="h-3.5 w-3.5 shrink-0 text-[#6EE7B7]" />
                    <span>Perché lo premi</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#D1FAE5]">
                    {active.whyItMatters}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    data-testid="tutorial-step-action-btn"
                    onClick={() => onTriggerAction(active.actionType)}
                    className="inline-flex min-h-[34px] flex-1 cursor-pointer items-center justify-center gap-1.5 border border-[#DFB963] bg-[#C89B3C] px-3 text-xs font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
                  >
                    <FastForward className="h-3.5 w-3.5" />
                    <span>{active.actionLabel}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="tutorial-skip-step-btn"
                    onClick={() => onSkipCurrentStep(active.id)}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 border border-[#2D3E52] bg-[#131E2C] px-2.5 text-[11px] font-medium text-[#94A3B8] hover:border-[#516A85] hover:text-white"
                    title="Segna questo passo come completato"
                  >
                    <SkipForward className="h-3 w-3" />
                    <span>Salta</span>
                  </button>
                </div>

                {/* Collapsible 6-Step Overview */}
                <div className="border-t border-[#202F40] pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAllSteps((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between text-[11px] text-[#8E9FAD] hover:text-white"
                  >
                    <span>
                      Progresso:{' '}
                      <strong className="font-mono text-[#E5C068] tabular-nums">
                        {progress.completedCount}/{progress.totalCount}
                      </strong>
                    </span>
                    <span>{showAllSteps ? 'Nascondi schema' : 'Vedi tutti i 6 passi'}</span>
                  </button>

                  {showAllSteps && (
                    <ol className="mt-2 space-y-1">
                      {progress.steps.map((s) => (
                        <li
                          key={s.id}
                          className={`flex items-center gap-1.5 text-[11px] ${
                            s.completed
                              ? 'text-[#6EE7B7] line-through opacity-80'
                              : s.id === active.id
                                ? 'font-semibold text-[#F5D57A]'
                                : 'text-[#7F91A4]'
                          }`}
                        >
                          <CheckCircle2
                            className={`h-3.5 w-3.5 shrink-0 ${
                              s.completed ? 'text-[#34D399]' : 'text-[#394B60]'
                            }`}
                          />
                          <span className="truncate">
                            {s.stepNumber}. {s.title}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </aside>
  );
}

/**
 * Compact 1-line floating ribbon that stays visible while Focus Tree, Research, or Diplomacy
 * is open during the playable tutorial so the player is guided all the way to completion.
 */
export function InDrawerTutorialCoach({
  step,
  totalCount,
  onSkipStep,
}: {
  step: TutorialMissionStep;
  totalCount: number;
  onSkipStep: (stepId: string) => void;
}) {
  return (
    <div
      data-testid="tutorial-in-drawer-coach"
      className="pointer-events-auto fixed bottom-3 left-1/2 z-50 flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-3 border-2 border-[#C89B3C] bg-[#14110A]/96 px-4 py-2 text-xs text-[#F8F3E6] shadow-2xl"
    >
      <Crosshair className="h-4 w-4 shrink-0 text-[#F5D57A]" />
      <div className="min-w-0">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F5D57A]">
          Passo {step.stepNumber}/{totalCount} · Prossimo clic:
        </span>
        <p className="truncate text-xs font-medium text-[#FFF9EB]">
          {step.drawerCoach ?? step.instruction}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onSkipStep(step.id)}
        className="shrink-0 cursor-pointer border border-[#5B4C2E] bg-[#241E12] px-2 py-1 text-[10px] font-semibold text-[#E5C068] hover:border-[#F5D57A]"
      >
        Salta
      </button>
    </div>
  );
}
