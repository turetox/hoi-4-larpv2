import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FastForward,
  Play,
  SkipForward,
  Trophy,
  X,
} from 'lucide-react';
import {
  TutorialMissionAction,
  TutorialProgressSummary,
} from '../../game/tutorialEngine';

interface PlayableTutorialBannerProps {
  progress: TutorialProgressSummary;
  onTriggerAction: (action: TutorialMissionAction) => void;
  onSkipCurrentStep: (stepId: string) => void;
  onFinishTutorial: () => void;
  onReturnToMenu: () => void;
}

export function PlayableTutorialBanner({
  progress,
  onTriggerAction,
  onSkipCurrentStep,
  onFinishTutorial,
  onReturnToMenu,
}: PlayableTutorialBannerProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [showAllSteps, setShowAllSteps] = useState(false);

  const pct = Math.round((progress.completedCount / Math.max(1, progress.totalCount)) * 100);

  return (
    <aside
      role="region"
      aria-label="Missioni Tutorial Interattivo"
      data-testid="playable-tutorial-banner"
      className="pointer-events-auto w-[340px] max-w-[calc(100vw-24px)] border border-[#5A4B2E] bg-[#111822]/96 text-[#EEF1F5] shadow-2xl"
    >
      {/* Progress hairline */}
      <div className="h-1 w-full bg-[#1C2735]">
        <div
          className="h-full bg-[#D4A74A] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#263447] bg-[#161F2D] px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          {progress.isAllComplete ? (
            <Trophy className="h-4 w-4 shrink-0 text-[#F5D57A]" />
          ) : (
            <Compass className="h-4 w-4 shrink-0 text-[#E5C068]" />
          )}
          <div className="min-w-0">
            <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#E5C068]">
              {progress.isAllComplete
                ? 'Tutorial Completato'
                : `Tutorial Giocabile · Passo ${progress.activeStep?.stepNumber ?? progress.totalCount}/${progress.totalCount}`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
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
                  Hai completato tutte le manovre fondamentali: Focus, Ricerca, spostamento truppe, lettura del terreno e operazioni belliche.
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
            progress.activeStep && (
              <div className="space-y-2.5">
                <div>
                  <h3
                    data-testid="tutorial-active-step-title"
                    className="font-serif text-[15px] font-semibold leading-snug text-[#F6F3EC]"
                  >
                    {progress.activeStep.stepNumber}. {progress.activeStep.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#CBD6E2]">
                    {progress.activeStep.instruction}
                  </p>
                </div>

                <p className="border border-[#263649] bg-[#142030] px-2.5 py-1.5 text-[11px] leading-snug text-[#A7BDD4]">
                  {progress.activeStep.hint}
                </p>

                <div className="flex items-center gap-2 pt-0.5">
                  <button
                    type="button"
                    data-testid="tutorial-step-action-btn"
                    onClick={() => onTriggerAction(progress.activeStep!.actionType)}
                    className="inline-flex min-h-[34px] flex-1 cursor-pointer items-center justify-center gap-1.5 border border-[#DFB963] bg-[#C89B3C] px-3 text-xs font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
                  >
                    <FastForward className="h-3.5 w-3.5" />
                    <span>{progress.activeStep.actionLabel}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="tutorial-skip-step-btn"
                    onClick={() => onSkipCurrentStep(progress.activeStep!.id)}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 border border-[#2D3E52] bg-[#131E2C] px-2.5 text-[11px] font-medium text-[#94A3B8] hover:border-[#516A85] hover:text-white"
                    title="Segna questo passo come completato"
                  >
                    <SkipForward className="h-3 w-3" />
                    <span>Salta</span>
                  </button>
                </div>

                {/* Compact Step Checklist Toggle */}
                <div className="border-t border-[#202F40] pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAllSteps((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between text-[11px] text-[#8E9FAD] hover:text-white"
                  >
                    <span>
                      Obiettivi completati: <strong className="font-mono text-[#E5C068] tabular-nums">{progress.completedCount}/{progress.totalCount}</strong>
                    </span>
                    <span>{showAllSteps ? 'Nascondi lista' : 'Mostra tutti i passi'}</span>
                  </button>

                  {showAllSteps && (
                    <ol className="mt-2 space-y-1">
                      {progress.steps.map((s) => (
                        <li
                          key={s.id}
                          className={`flex items-center gap-1.5 text-[11px] ${
                            s.completed
                              ? 'text-[#6EE7B7] line-through opacity-80'
                              : s.id === progress.activeStep?.id
                                ? 'font-semibold text-[#F5D57A]'
                                : 'text-[#7F91A4]'
                          }`}
                        >
                          <CheckCircle2
                            className={`h-3.5 w-3.5 shrink-0 ${
                              s.completed ? 'text-[#34D399]' : 'text-[#394B60]'
                            }`}
                          />
                          <span className="truncate">{s.stepNumber}. {s.title}</span>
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
