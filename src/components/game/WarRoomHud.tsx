import { useMemo } from 'react';
import {
  Anchor,
  BookOpen,
  Crown,
  FlaskConical,
  GitBranch,
  HelpCircle,
  Landmark,
  Pause,
  Play,
  ScrollText,
  Settings,
  Swords,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CampaignState,
  DIFFICULTY_CONFIGS,
  THEATER_LABELS,
} from '../../game/gameTypes';
import {
  computeDailyPoliticalPowerGain,
  computeRecruitableManpower,
  evaluateFormableEmpiresForPlayer,
  formatCampaignDate,
  formatManpower,
  getIdeologyStoryOverview,
} from '../../game/gameEngine';
import { getSubIdeologySpec } from '../../game/ideologySystem';
import { formatContinentsSummary } from '../../game/customScenario';
import { NationFlag } from './NationFlag';

export type ActiveGameDrawer =
  | null
  | 'focus'
  | 'research'
  | 'politics'
  | 'naval'
  | 'story'
  | 'empires'
  | 'wars'
  | 'log';

interface WarRoomHudProps {
  campaign: CampaignState;
  activeDrawer: ActiveGameDrawer;
  muted: boolean;
  onToggleDrawer: (drawer: ActiveGameDrawer) => void;
  onToggleSimPause: () => void;
  onSetSpeed: (speed: 1 | 2 | 3 | 5) => void;
  onToggleMute: () => void;
  onOpenTutorial: () => void;
  onOpenPauseMenu: () => void;
}

export function WarRoomHud({
  campaign,
  activeDrawer,
  muted,
  onToggleDrawer,
  onToggleSimPause,
  onSetSpeed,
  onToggleMute,
  onOpenTutorial,
  onOpenPauseMenu,
}: WarRoomHudProps) {
  const player = campaign.nations[campaign.playerSlug];
  const mp = computeRecruitableManpower(player);
  const dailyPp = computeDailyPoliticalPowerGain(campaign, player);
  const difficultyMeta = DIFFICULTY_CONFIGS[campaign.difficulty ?? 'normale'];
  const storyOverview = useMemo(
    () => getIdeologyStoryOverview(campaign),
    [
      campaign.id,
      campaign.playerSlug,
      campaign.completedStoryIds,
      campaign.storyChronicle.length,
      player.subIdeology,
      player.rulingIdeology,
    ]
  );

  const dateLabel = formatCampaignDate(
    campaign.startYear,
    campaign.startMonth,
    campaign.startDay,
    campaign.dayIndex
  );

  const playerWarsCount = campaign.wars.filter(
    (w) =>
      (w.attackers ?? [w.attackerSlug]).includes(player.slug) ||
      (w.defenders ?? [w.defenderSlug]).includes(player.slug)
  ).length;

  const activeNavalOps = campaign.navalInvasions.filter(
    (inv) => inv.ownerSlug === player.slug || inv.targetSlug === player.slug
  ).length;

  const { formableTotal, formableReady } = useMemo(() => {
    const evals = evaluateFormableEmpiresForPlayer(
      campaign.provinces,
      campaign.playerSlug,
      player.formedEmpireIds ?? [],
      campaign.theater,
      campaign.customGeoBounds
    );
    return {
      formableTotal: evals.length,
      formableReady: evals.filter((e) => e.canForm).length,
    };
  }, [
    campaign.provinces,
    campaign.playerSlug,
    player.formedEmpireIds,
    campaign.theater,
    campaign.customGeoBounds,
  ]);

  const dockBtnClass = (isActive: boolean, highlight?: 'gold' | 'red' | 'cyan') =>
    `flex min-h-[34px] cursor-pointer items-center gap-1.5 border px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
      isActive
        ? highlight === 'red'
          ? 'border-[#EF4444] bg-[#2D1A1F] text-[#FCA5A5]'
          : 'border-[#C89B3C] bg-[#1E2C3E] text-[#F5D57A]'
        : highlight === 'gold'
          ? 'border-[#DFB963] bg-[#29200E] text-[#FDE68A] hover:bg-[#382B13]'
          : highlight === 'red'
            ? 'border-[#991B1B] bg-[#26161B] text-[#FCA5A5] hover:border-[#EF4444]'
            : highlight === 'cyan'
              ? 'border-[#2D6288] bg-[#102436] text-[#BAE6FD] hover:border-[#38BDF8]'
              : 'border-[#243447] bg-[#141F2D] text-[#CBD5E1] hover:border-[#4B6482] hover:text-white'
    }`;

  return (
    <>
      {/* TOP COMMAND BAR */}
      <div
        role="region"
        aria-label="Barra di comando strategico"
        className="z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#2A3A4D] bg-[#0D1520] px-3 py-2 text-[#EEF1F5]"
      >
        {/* Left: Nation Identity + Core Metrics */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <button
            type="button"
            onClick={() => onToggleDrawer(activeDrawer === 'politics' ? null : 'politics')}
            className="flex cursor-pointer items-center gap-2.5 text-left hover:opacity-90"
            aria-label={`Apri politica e consenso di ${player.name}`}
          >
            <NationFlag
              flag={player.customFlag}
              slug={player.slug}
              isoCode={player.isoCode}
              era={campaign.era}
              accentColor={getSubIdeologySpec(player.subIdeology).color}
              size="md"
              title={player.name}
            />
            <div className="leading-tight">
              <span className="block font-serif text-base font-semibold text-[#F6F3EC] whitespace-nowrap">
                {player.name}
              </span>
              <span className="block text-[11px] text-[#98A7B8] whitespace-nowrap">
                {getSubIdeologySpec(player.subIdeology).shortName} · Pot.{' '}
                <strong className="font-mono text-[#E5C068] tabular-nums">{player.powerScore}</strong>
              </span>
            </div>
          </button>

          <div className="hidden h-7 w-px bg-[#243447] sm:block" aria-hidden="true" />

          {/* Live Readout Strip */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <div title={`Potere Politico (+${dailyPp.toFixed(2)} al giorno)`}>
              <span className="block text-[10px] uppercase tracking-wider text-[#8293A6]">
                PP{' '}
                <span className="font-mono text-[#34D399] normal-case tabular-nums">
                  +{dailyPp.toFixed(2)}/g
                </span>
              </span>
              <span
                data-testid="hud-pp"
                className="font-mono text-sm font-semibold text-[#F5D57A] tabular-nums"
              >
                {Math.floor(player.politicalPower)}
              </span>
            </div>

            <div title="Stabilità Nazionale">
              <span className="block text-[10px] uppercase tracking-wider text-[#8293A6]">
                Stabilità
              </span>
              <span className="font-mono text-sm font-semibold text-[#EEF1F5] tabular-nums">
                {Math.round(player.stability)}%
              </span>
            </div>

            <div title="Supporto Bellico">
              <span className="block text-[10px] uppercase tracking-wider text-[#8293A6]">
                Bellico
              </span>
              <span className="font-mono text-sm font-semibold text-[#EEF1F5] tabular-nums">
                {Math.round(player.warSupport)}%
              </span>
            </div>

            <div title="Uomini Arruolabili Disponibili e % Mobilitata">
              <span className="block text-[10px] uppercase tracking-wider text-[#8293A6]">
                Leva ({(mp.mobilizedRate * 100).toFixed(1)}%)
              </span>
              <span
                data-testid="hud-manpower"
                className="font-mono text-sm font-semibold text-[#7DD3FC] tabular-nums"
              >
                {formatManpower(mp.availableManpower)}
              </span>
            </div>

            <div className="hidden lg:block" title="Fabbriche Civili / Militari">
              <span className="block text-[10px] uppercase tracking-wider text-[#8293A6]">
                Fabbriche
              </span>
              <span className="font-mono text-sm font-semibold text-[#EEF1F5] tabular-nums">
                {player.civilianFactories}C / {player.militaryFactories}M
              </span>
            </div>

            <div className="hidden md:block" title="Divisioni Schierate">
              <span className="block text-[10px] uppercase tracking-wider text-[#8293A6]">
                Divisioni
              </span>
              <span
                data-testid="hud-divisions"
                className="font-mono text-sm font-semibold text-[#EEF1F5] tabular-nums"
              >
                {player.divisions}
              </span>
            </div>

            <div className="hidden md:block" title="Flotta Navale & Cantieri">
              <span className="block text-[10px] uppercase tracking-wider text-[#8293A6]">
                Marina
              </span>
              <span
                data-testid="hud-naval"
                className="font-mono text-sm font-semibold text-[#7DD3FC] tabular-nums"
              >
                {player.navalPower} Navi
              </span>
            </div>

            <div className="hidden xl:block" title="Tensione Mondiale">
              <span className="block text-[10px] uppercase tracking-wider text-[#8293A6]">
                Tensione
              </span>
              <span className="font-mono text-sm font-semibold text-[#FCA5A5] tabular-nums">
                {Math.round(campaign.worldTension)}%
              </span>
            </div>
          </div>
        </div>

        {/* Right: Date, Simulation Speed & Utility Square Buttons */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center border border-[#2B3B4E] bg-[#131E2C]">
            <div className="px-2.5 py-1 text-right">
              <span
                data-testid="hud-date"
                className="block font-mono text-xs font-semibold text-[#F6F3EC] tabular-nums whitespace-nowrap"
              >
                {dateLabel}
              </span>
              <span
                data-testid="hud-difficulty"
                className="block font-mono text-[10px] text-[#8E9FAD] tabular-nums whitespace-nowrap"
              >
                G.{campaign.dayIndex} · {difficultyMeta.label}
              </span>
            </div>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleSimPause();
              }}
              aria-label={campaign.isSimPaused ? 'Riprendi tempo' : 'Metti in pausa tempo'}
              className={`flex h-9 w-9 cursor-pointer items-center justify-center border-l border-[#263649] transition-colors ${
                campaign.isSimPaused
                  ? 'bg-[#C89B3C] text-[#0C1219]'
                  : 'text-[#DCE4EE] hover:bg-[#1D2D40]'
              }`}
            >
              {campaign.isSimPaused ? (
                <Play className="h-4 w-4 fill-current" />
              ) : (
                <Pause className="h-4 w-4" />
              )}
            </button>

            {([1, 2, 3, 5] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSetSpeed(sp);
                }}
                aria-label={`Velocità ${sp}x`}
                aria-pressed={!campaign.isSimPaused && campaign.speed === sp}
                className={`flex h-9 min-w-[28px] cursor-pointer items-center justify-center border-l border-[#263649] font-mono text-xs font-semibold tabular-nums transition-colors ${
                  !campaign.isSimPaused && campaign.speed === sp
                    ? 'bg-[#263A52] text-[#F5D57A]'
                    : 'text-[#92A3B6] hover:bg-[#1A2838] hover:text-white'
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>

          <button
            type="button"
            data-testid="hud-tutorial-btn"
            onClick={onOpenTutorial}
            aria-label="Apri Tutorial Guida Strategica"
            className="flex h-9 cursor-pointer items-center gap-1.5 border border-[#2B3B4E] bg-[#131E2C] px-2.5 text-xs font-medium text-[#DCE4EE] hover:border-[#C89B3C] hover:text-[#F5D57A]"
          >
            <HelpCircle className="h-4 w-4 text-[#E5C068]" />
            <span className="hidden sm:inline">Guida</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Attiva audio' : 'Disattiva audio'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#131E2C] text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenPauseMenu();
            }}
            aria-label="Apri menu di pausa"
            className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#131E2C] text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* SECOND COMPACT ACTION STRIP: Unified Command Dock */}
      <nav
        aria-label="Comandi nazionali"
        className="z-20 flex items-center gap-1.5 overflow-x-auto border-b border-[#223041] bg-[#111B27] px-3 py-1.5"
      >
        <button
          type="button"
          data-testid="hud-drawer-focus"
          onClick={() => onToggleDrawer(activeDrawer === 'focus' ? null : 'focus')}
          aria-pressed={activeDrawer === 'focus'}
          className={dockBtnClass(activeDrawer === 'focus', !player.activeFocus ? 'gold' : undefined)}
        >
          <GitBranch className="h-3.5 w-3.5 text-[#E5C068]" />
          <span>Focus Tree</span>
          <span className="font-mono text-[11px] tabular-nums opacity-90">
            {player.activeFocus
              ? `${player.activeFocus.daysProgress}/${player.activeFocus.daysTotal}g`
              : 'Scegli'}
          </span>
        </button>

        <button
          type="button"
          data-testid="hud-drawer-research"
          onClick={() => onToggleDrawer(activeDrawer === 'research' ? null : 'research')}
          aria-pressed={activeDrawer === 'research'}
          className={dockBtnClass(
            activeDrawer === 'research',
            player.activeResearch.length < player.researchSlots ? 'cyan' : undefined
          )}
        >
          <FlaskConical className="h-3.5 w-3.5 text-[#60A5FA]" />
          <span>Ricerca</span>
          <span className="font-mono text-[11px] tabular-nums opacity-90">
            {player.activeResearch.length}/{player.researchSlots}
          </span>
        </button>

        <button
          type="button"
          data-testid="hud-drawer-politics"
          onClick={() => onToggleDrawer(activeDrawer === 'politics' ? null : 'politics')}
          aria-pressed={activeDrawer === 'politics'}
          className={dockBtnClass(activeDrawer === 'politics')}
        >
          <Landmark className="h-3.5 w-3.5 text-[#A78BFA]" />
          <span>Politica &amp; Leva</span>
          <span className="font-mono text-[11px] text-[#8E9FAD] tabular-nums">
            {(mp.targetRate * 100).toFixed(1)}%
          </span>
        </button>

        <button
          type="button"
          data-testid="hud-drawer-naval"
          onClick={() => onToggleDrawer(activeDrawer === 'naval' ? null : 'naval')}
          aria-pressed={activeDrawer === 'naval'}
          className={dockBtnClass(activeDrawer === 'naval', activeNavalOps > 0 ? 'cyan' : undefined)}
        >
          <Anchor className="h-3.5 w-3.5 text-[#38BDF8]" />
          <span>Marina</span>
          <span className="font-mono text-[11px] text-[#7DD3FC] tabular-nums">
            {activeNavalOps > 0 ? `${activeNavalOps} sbarchi` : `${player.navalPower}`}
          </span>
        </button>

        <button
          type="button"
          data-testid="hud-drawer-story"
          onClick={() => onToggleDrawer(activeDrawer === 'story' ? null : 'story')}
          aria-pressed={activeDrawer === 'story'}
          className={dockBtnClass(activeDrawer === 'story')}
        >
          <BookOpen className="h-3.5 w-3.5 text-[#F5D57A]" />
          <span>Storia</span>
          <span className="font-mono text-[11px] text-[#8E9FAD] tabular-nums">
            {storyOverview.completedCount}/{storyOverview.totalCount}
          </span>
        </button>

        <button
          type="button"
          data-testid="hud-drawer-empires"
          onClick={() => onToggleDrawer(activeDrawer === 'empires' ? null : 'empires')}
          aria-pressed={activeDrawer === 'empires'}
          className={dockBtnClass(activeDrawer === 'empires', formableReady > 0 ? 'gold' : undefined)}
        >
          <Crown className="h-3.5 w-3.5 text-[#EAB308]" />
          <span>Imperi</span>
          <span
            className={`font-mono text-[11px] tabular-nums ${
              formableReady > 0 ? 'font-bold text-[#FDE68A]' : 'text-[#8E9FAD]'
            }`}
          >
            {formableReady > 0 ? `${formableReady} pronti!` : `${formableTotal}`}
          </span>
        </button>

        <button
          type="button"
          data-testid="hud-drawer-wars"
          onClick={() => onToggleDrawer(activeDrawer === 'wars' ? null : 'wars')}
          aria-pressed={activeDrawer === 'wars'}
          className={dockBtnClass(activeDrawer === 'wars', playerWarsCount > 0 ? 'red' : undefined)}
        >
          <Swords className="h-3.5 w-3.5 text-[#F87171]" />
          <span>Fronti</span>
          <span className="font-mono text-[11px] tabular-nums">
            {playerWarsCount > 0 ? `${playerWarsCount} guerre` : `${player.divisions} div.`}
          </span>
        </button>

        <button
          type="button"
          data-testid="hud-drawer-log"
          onClick={() => onToggleDrawer(activeDrawer === 'log' ? null : 'log')}
          aria-pressed={activeDrawer === 'log'}
          className={dockBtnClass(activeDrawer === 'log')}
        >
          <ScrollText className="h-3.5 w-3.5 text-[#94A3B8]" />
          <span>Dispacci ({campaign.events.length})</span>
        </button>

        <div className="ml-auto hidden items-center gap-2.5 text-[11px] text-[#8E9FAD] xl:flex whitespace-nowrap">
          {campaign.theater && campaign.theater !== 'world' && (
            <>
              <span className="font-medium text-[#E5C068]">
                {campaign.theater === 'custom' && campaign.customContinents
                  ? formatContinentsSummary(campaign.customContinents)
                  : THEATER_LABELS[campaign.theater]}
              </span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span>Infra Lv.{player.infrastructure}</span>
          <span aria-hidden="true">·</span>
          <span>Pop. {formatManpower(player.population)}</span>
        </div>
      </nav>
    </>
  );
}
