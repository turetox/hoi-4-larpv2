import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Play,
  Plus,
  RotateCcw,
  Shield,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import { EraId, IDEOLOGY_FAMILY_LABELS, IdeologyFamily, StateRecord } from '../../data/types';
import {
  CampaignState,
  ConscriptionLawId,
  CustomScenarioConfig,
  MapLensMode,
  PoliticalActionType,
  POSITIONING_LABELS,
  TheaterId,
  UltimatumDemandType,
  WarStance,
} from '../../game/gameTypes';
import {
  adoptSubIdeology,
  advanceCampaignDay,
  callAllyIntoWar,
  changeConscriptionLaw,
  claimAllAffordableProvinces,
  computeRecruitableManpower,
  createCustomCampaign,
  createNewCampaign,
  declareWar,
  DIVISION_MANPOWER_COST,
  finalizePeaceConference,
  formatManpower,
  formHistoricalEmpire,
  getHistoricalEmpireById,
  orderAllPlayerArmiesAdvance,
  orderArmyMove,
  performPoliticalAction,
  pickRandomSetup,
  recruitDivision,
  respondToIncomingUltimatum,
  runCpuPeaceConferenceTurn,
  sendPlayerUltimatum,
  setWarStance,
  startFocus,
  startResearch,
  startWarJustification,
  togglePeaceProvinceDemand,
  togglePeacePuppetDemand,
  togglePeaceReparationsDemand,
} from '../../game/gameEngine';
import { resolveEmpireProvincesOnMap } from '../../game/historicalEmpires';
import { defaultSubIdeologyForFamily, type SubIdeologyId } from '../../game/ideologySystem';
import { soundFx } from '../../game/soundFx';
import { CustomGameEditor } from './CustomGameEditor';
import { DiplomacyInspector } from './DiplomacyInspector';
import { FocusTreePanel } from './FocusTreePanel';
import { FormableEmpiresPanel } from './FormableEmpiresPanel';
import { GameTitleScreen } from './GameTitleScreen';
import { PeaceConferenceModal } from './PeaceConferenceModal';
import { PoliticsManpowerPanel } from './PoliticsManpowerPanel';
import { ResearchPanel } from './ResearchPanel';
import { ActiveGameDrawer, WarRoomHud } from './WarRoomHud';
import { WorldWarMap } from './WorldWarMap';

const CAMPAIGN_STORAGE_KEY = 'iron_atlas_campaign_save_v2';

interface GrandStrategyGameProps {
  allStates: StateRecord[];
  onOpenAtlas: () => void;
}

function loadSavedCampaign(): CampaignState | null {
  try {
    const raw = window.localStorage.getItem(CAMPAIGN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CampaignState;
    if (
      !parsed ||
      !parsed.playerSlug ||
      !parsed.nations ||
      !parsed.nations[parsed.playerSlug] ||
      !parsed.provinces ||
      !Array.isArray(parsed.armies)
    ) {
      return null;
    }
    if (!parsed.theater) {
      parsed.theater = 'world';
    }
    for (const nation of Object.values(parsed.nations)) {
      if (!nation.subIdeology) {
        nation.subIdeology = defaultSubIdeologyForFamily(nation.rulingIdeology, parsed.era, nation.slug);
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

export function GrandStrategyGame({ allStates, onOpenAtlas }: GrandStrategyGameProps) {
  const [selectedEra, setSelectedEra] = useState<EraId>('ww2');
  const [selectedTheater, setSelectedTheater] = useState<TheaterId>('world');
  const [selectedStartSlug, setSelectedStartSlug] = useState<string>('italia');
  const [savedCampaign, setSavedCampaign] = useState<CampaignState | null>(() => loadSavedCampaign());
  const [campaign, setCampaign] = useState<CampaignState | null>(null);
  const [isCustomEditorOpen, setIsCustomEditorOpen] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<ActiveGameDrawer>(null);
  const [selectedMapNation, setSelectedMapNation] = useState<string | null>(null);
  const [selectedArmyId, setSelectedArmyId] = useState<string | null>(null);
  const [highlightedEmpireId, setHighlightedEmpireId] = useState<string | null>(null);
  const [lensMode, setLensMode] = useState<MapLensMode>('political');
  const [muted, setMuted] = useState(false);

  const prevEventCountRef = useRef<number>(0);

  // Mirror game state to document.body.dataset.state ('title' | 'playing' | 'paused' | 'gameover')
  useEffect(() => {
    if (!campaign) {
      document.body.dataset.state = 'title';
    } else if (campaign.phase === 'paused') {
      document.body.dataset.state = 'paused';
    } else if (campaign.phase === 'victory' || campaign.phase === 'defeat') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
    return () => {
      delete document.body.dataset.state;
    };
  }, [campaign]);

  const handleStartCampaign = useCallback(
    (
      eraOverride?: EraId,
      slugOverride?: string,
      silent = false,
      theaterOverride?: TheaterId
    ) => {
      const era = eraOverride ?? selectedEra;
      const slug = slugOverride ?? selectedStartSlug;
      const theater = theaterOverride ?? selectedTheater;
      const fresh = createNewCampaign(allStates, era, slug, theater);
      if (!silent) soundFx.click();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setIsCustomEditorOpen(false);
      setCampaign(fresh);
      setActiveDrawer(null);
      setSelectedMapNation(null);
      setSelectedArmyId(null);
      setHighlightedEmpireId(null);
      prevEventCountRef.current = fresh.events.length;
    },
    [allStates, selectedEra, selectedStartSlug, selectedTheater]
  );

  const handleStartCustomCampaign = useCallback(
    (config: CustomScenarioConfig) => {
      const fresh = createCustomCampaign(allStates, config);
      soundFx.click();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setIsCustomEditorOpen(false);
      setCampaign(fresh);
      setActiveDrawer(null);
      setSelectedMapNation(null);
      setSelectedArmyId(null);
      setHighlightedEmpireId(null);
      prevEventCountRef.current = fresh.events.length;
    },
    [allStates]
  );

  // Support ?autostart=1 to jump directly into active gameplay
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1' && !campaign) {
      handleStartCampaign('ww2', 'italia', true);
    }
  }, [campaign, handleStartCampaign]);

  // Persist active campaign to localStorage periodically
  useEffect(() => {
    if (!campaign) return;
    if (campaign.dayIndex % 3 === 0 || campaign.phase !== 'playing') {
      try {
        window.localStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(campaign));
        setSavedCampaign(campaign);
      } catch {
        // Ignore storage quota issues
      }
    }
  }, [campaign]);

  // Sound feedback when major campaign events arrive
  useEffect(() => {
    if (!campaign) return;
    if (campaign.events.length > prevEventCountRef.current) {
      const latest = campaign.events[0];
      if (latest) {
        if (latest.tone === 'war') soundFx.warDeclared();
        else if (latest.tone === 'success' && latest.title.startsWith('Focus')) {
          soundFx.focusComplete();
        } else if (latest.tone === 'success' && latest.title.startsWith('Ricerca')) {
          soundFx.researchComplete();
        }
      }
    }
    prevEventCountRef.current = campaign.events.length;
  }, [campaign]);

  useEffect(() => {
    if (campaign?.pendingIncomingUltimatum) {
      soundFx.ultimatumAlert();
    }
  }, [campaign?.pendingIncomingUltimatum]);

  useEffect(() => {
    if (campaign?.phase === 'victory') {
      soundFx.victory();
    }
  }, [campaign?.phase]);

  // Real-time pausable grand strategy daily simulation clock
  useEffect(() => {
    if (!campaign) return;
    if (
      campaign.phase !== 'playing' ||
      campaign.isSimPaused ||
      campaign.pendingIncomingUltimatum ||
      campaign.peaceConference
    ) {
      return;
    }

    const msPerDay =
      campaign.speed === 5 ? 160 : campaign.speed === 3 ? 380 : campaign.speed === 2 ? 750 : 1250;

    const timer = window.setInterval(() => {
      setCampaign((prev) => (prev ? advanceCampaignDay(prev) : null));
    }, msPerDay);

    return () => window.clearInterval(timer);
  }, [
    campaign?.phase,
    campaign?.isSimPaused,
    campaign?.speed,
    Boolean(campaign?.pendingIncomingUltimatum),
    Boolean(campaign?.peaceConference),
  ]);

  // Global keyboard shortcuts (Title Enter/Space, Playing Space/Esc/M/1/2/3/5)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (isTyping) return;

      if (!campaign) {
        if (isCustomEditorOpen) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartCampaign();
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (selectedArmyId) {
          setSelectedArmyId(null);
        } else if (activeDrawer) {
          setActiveDrawer(null);
        } else if (campaign.phase === 'playing') {
          setCampaign((prev) => (prev ? { ...prev, phase: 'paused' } : null));
        } else if (campaign.phase === 'paused') {
          setCampaign((prev) => (prev ? { ...prev, phase: 'playing' } : null));
        }
        return;
      }

      if (
        e.key === ' ' &&
        campaign.phase === 'playing' &&
        !campaign.pendingIncomingUltimatum &&
        !campaign.peaceConference
      ) {
        e.preventDefault();
        setCampaign((prev) => (prev ? { ...prev, isSimPaused: !prev.isSimPaused } : null));
      } else if (e.key.toLowerCase() === 'm') {
        setMuted((prev) => {
          soundFx.muted = !prev;
          return !prev;
        });
      } else if (e.key === '1' && campaign.phase === 'playing') {
        setCampaign((prev) => (prev ? { ...prev, speed: 1, isSimPaused: false } : null));
      } else if (e.key === '2' && campaign.phase === 'playing') {
        setCampaign((prev) => (prev ? { ...prev, speed: 2, isSimPaused: false } : null));
      } else if (e.key === '3' && campaign.phase === 'playing') {
        setCampaign((prev) => (prev ? { ...prev, speed: 3, isSimPaused: false } : null));
      } else if (e.key === '5' && campaign.phase === 'playing') {
        setCampaign((prev) => (prev ? { ...prev, speed: 5, isSimPaused: false } : null));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [campaign, isCustomEditorOpen, activeDrawer, selectedArmyId, handleStartCampaign]);

  const handleRandomNation = () => {
    const pick = pickRandomSetup(allStates, 'nation', selectedEra, Math.random, selectedTheater);
    soundFx.click();
    setSelectedStartSlug(pick.playerSlug);
  };

  const handleRandomAll = () => {
    const pick = pickRandomSetup(allStates, 'both', selectedEra, Math.random, selectedTheater);
    soundFx.click();
    setSelectedEra(pick.era);
    setSelectedStartSlug(pick.playerSlug);
  };

  const handleContinueCampaign = () => {
    if (!savedCampaign) return;
    soundFx.click();
    setCampaign({ ...savedCampaign, phase: 'playing' });
    setActiveDrawer(null);
    setSelectedMapNation(null);
  };

  const handleToggleMute = () => {
    setMuted((prev) => {
      soundFx.muted = !prev;
      return !prev;
    });
  };

  const { highlightedProvinceIds, highlightedEmpireName } = useMemo(() => {
    if (!campaign || !highlightedEmpireId) {
      return { highlightedProvinceIds: null, highlightedEmpireName: null };
    }
    const empire = getHistoricalEmpireById(highlightedEmpireId);
    if (!empire) return { highlightedProvinceIds: null, highlightedEmpireName: null };
    const { provinceIds } = resolveEmpireProvincesOnMap(
      empire,
      campaign.provinces,
      campaign.theater,
      campaign.customGeoBounds
    );
    return {
      highlightedProvinceIds: new Set(provinceIds),
      highlightedEmpireName: empire.name,
    };
  }, [campaign, highlightedEmpireId]);

  if (!campaign) {
    if (isCustomEditorOpen) {
      return (
        <CustomGameEditor
          allStates={allStates}
          initialEra={selectedEra}
          onBack={() => {
            soundFx.click();
            setIsCustomEditorOpen(false);
          }}
          onStartCustomCampaign={handleStartCustomCampaign}
        />
      );
    }
    return (
      <GameTitleScreen
        allStates={allStates}
        selectedEra={selectedEra}
        selectedTheater={selectedTheater}
        selectedSlug={selectedStartSlug}
        hasSavedCampaign={Boolean(savedCampaign)}
        onSelectEra={setSelectedEra}
        onSelectTheater={setSelectedTheater}
        onSelectSlug={setSelectedStartSlug}
        onRandomNation={handleRandomNation}
        onRandomAll={handleRandomAll}
        onStartCampaign={() => handleStartCampaign()}
        onOpenCustomEditor={() => {
          soundFx.click();
          setIsCustomEditorOpen(true);
        }}
        onContinueCampaign={handleContinueCampaign}
        onOpenAtlas={onOpenAtlas}
      />
    );
  }

  const player = campaign.nations[campaign.playerSlug];
  const mp = computeRecruitableManpower(player);
  const playerWars = campaign.wars.filter(
    (w) => w.attackerSlug === player.slug || w.defenderSlug === player.slug
  );
  const incomingUlt = campaign.pendingIncomingUltimatum;
  const incomingSender = incomingUlt ? campaign.nations[incomingUlt.senderSlug] : null;

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#0A121C] text-[#EEF1F5]">
      {/* Top Strategic HUD + National Command Dock */}
      <WarRoomHud
        campaign={campaign}
        activeDrawer={activeDrawer}
        muted={muted}
        onToggleDrawer={(d) => {
          soundFx.click();
          setActiveDrawer(d);
        }}
        onToggleSimPause={() => {
          soundFx.click();
          setCampaign((prev) => (prev ? { ...prev, isSimPaused: !prev.isSimPaused } : null));
        }}
        onSetSpeed={(sp) => {
          soundFx.click();
          setCampaign((prev) => (prev ? { ...prev, speed: sp, isSimPaused: false } : null));
        }}
        onToggleMute={handleToggleMute}
        onOpenPauseMenu={() => {
          soundFx.click();
          setCampaign((prev) => (prev ? { ...prev, phase: 'paused' } : null));
        }}
      />

      {/* Main Spatial War Room Area */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* World Map Canvas (Always visible underneath or alongside drawers) */}
        <div className="relative flex-1 overflow-hidden">
          <WorldWarMap
            campaign={campaign}
            selectedNationSlug={selectedMapNation}
            selectedArmyId={selectedArmyId}
            lensMode={lensMode}
            highlightedProvinceIds={highlightedProvinceIds}
            highlightedEmpireName={highlightedEmpireName}
            onClearEmpireHighlight={() => setHighlightedEmpireId(null)}
            onOpenEmpiresPanel={() => {
              soundFx.click();
              setActiveDrawer('empires');
            }}
            onChangeLensMode={setLensMode}
            onSelectNation={(slug) => {
              soundFx.click();
              setSelectedMapNation(slug);
              if (
                activeDrawer === 'focus' ||
                activeDrawer === 'research' ||
                activeDrawer === 'politics' ||
                activeDrawer === 'empires'
              ) {
                setActiveDrawer(null);
              }
            }}
            onSelectArmy={(armyId) => {
              soundFx.click();
              setSelectedArmyId(armyId);
            }}
            onOrderArmyMove={(armyId, targetProvinceId) => {
              soundFx.click();
              setCampaign((prev) => (prev ? orderArmyMove(prev, armyId, targetProvinceId) : null));
            }}
            onAutoAdvanceArmies={() => {
              soundFx.click();
              setCampaign((prev) => (prev ? orderAllPlayerArmiesAdvance(prev) : null));
            }}
          />

          {/* Full-Height Left/Center Strategic Drawer (Focus, Research, Politics, Wars, Log) */}
          {activeDrawer && (
            <div className="absolute inset-0 z-20 flex bg-[#080E16]/75">
              <div
                className={`h-full shadow-2xl ${
                  activeDrawer === 'wars' || activeDrawer === 'log'
                    ? 'w-full max-w-[540px]'
                    : 'w-full max-w-[1160px]'
                }`}
              >
                {activeDrawer === 'focus' && (
                  <FocusTreePanel
                    campaign={campaign}
                    onStartFocus={(focusId) => {
                      soundFx.click();
                      setCampaign((prev) => (prev ? startFocus(prev, focusId) : null));
                    }}
                    onClose={() => setActiveDrawer(null)}
                  />
                )}

                {activeDrawer === 'research' && (
                  <ResearchPanel
                    campaign={campaign}
                    onStartResearch={(techId) => {
                      soundFx.click();
                      setCampaign((prev) => (prev ? startResearch(prev, techId) : null));
                    }}
                    onClose={() => setActiveDrawer(null)}
                  />
                )}

                {activeDrawer === 'politics' && (
                  <PoliticsManpowerPanel
                    campaign={campaign}
                    onPoliticalAction={(action: PoliticalActionType, targetIdeology?: IdeologyFamily) => {
                      soundFx.click();
                      setCampaign((prev) =>
                        prev ? performPoliticalAction(prev, action, targetIdeology) : null
                      );
                    }}
                    onAdoptSubIdeology={(subId: SubIdeologyId) => {
                      soundFx.click();
                      setCampaign((prev) => (prev ? adoptSubIdeology(prev, subId) : null));
                    }}
                    onChangeConscriptionLaw={(lawId: ConscriptionLawId) => {
                      soundFx.click();
                      setCampaign((prev) => (prev ? changeConscriptionLaw(prev, lawId) : null));
                    }}
                    onRecruitDivision={() => {
                      soundFx.click();
                      setCampaign((prev) => (prev ? recruitDivision(prev) : null));
                    }}
                    onClose={() => setActiveDrawer(null)}
                  />
                )}

                {activeDrawer === 'empires' && (
                  <FormableEmpiresPanel
                    campaign={campaign}
                    highlightedEmpireId={highlightedEmpireId}
                    onToggleHighlightEmpire={(empId) => {
                      soundFx.click();
                      setHighlightedEmpireId(empId);
                      if (empId) {
                        setActiveDrawer(null);
                      }
                    }}
                    onProclaimEmpire={(empId) => {
                      soundFx.victory();
                      setCampaign((prev) => (prev ? formHistoricalEmpire(prev, empId) : null));
                      setHighlightedEmpireId(null);
                    }}
                    onClose={() => setActiveDrawer(null)}
                  />
                )}

                {activeDrawer === 'wars' && (
                  <section
                    aria-label="Fronti di Guerra ed Esercito"
                    className="flex h-full flex-col border-r border-[#2B3B4E] bg-[#0E1621]"
                  >
                    <div className="flex items-center justify-between border-b border-[#243447] px-4 py-3">
                      <div>
                        <h2 className="font-serif text-xl font-semibold text-[#F6F3EC]">
                          Fronti Attivi &amp; Comando Militare
                        </h2>
                        <p className="text-xs text-[#94A5B8]">
                          {player.divisions} divisioni · Attacco +{Math.round(player.militaryAttackBonus * 100)}% · Difesa +{Math.round(player.militaryDefenseBonus * 100)}%
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveDrawer(null)}
                        aria-label="Chiudi Fronti di Guerra"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#141E2B] text-[#CBD5E1] hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex-1 space-y-4 overflow-y-auto p-4">
                      {/* Recruit bar */}
                      <div className="flex items-center justify-between gap-3 border border-[#26374B] bg-[#14202E] p-3 text-xs">
                        <div>
                          <span className="font-semibold text-[#F6F3EC]">
                            Riserva Arruolabile: {formatManpower(mp.availableManpower)}
                          </span>
                          <span className="block text-[11px] text-[#95A6B8]">
                            Recluta nuove divisioni (10k uomini · 15 PP) per rafforzare il fronte
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={
                            mp.availableManpower < DIVISION_MANPOWER_COST ||
                            player.politicalPower < 15
                          }
                          onClick={() => {
                            soundFx.click();
                            setCampaign((prev) => (prev ? recruitDivision(prev) : null));
                          }}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                            mp.availableManpower >= DIVISION_MANPOWER_COST &&
                            player.politicalPower >= 15
                              ? 'cursor-pointer border border-[#DFB963] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                              : 'cursor-not-allowed border border-[#243447] bg-[#16202D] text-[#6B7B8E]'
                          }`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          +1 Divisione
                        </button>
                      </div>

                      {/* Pending Justifications */}
                      {player.justificationsSent.length > 0 && (
                        <div className="border border-[#3D331B] bg-[#1A160D] p-3 text-xs">
                          <h3 className="font-semibold text-[#F5D57A]">
                            Giustificazioni in corso / pronte
                          </h3>
                          <div className="mt-2 space-y-2">
                            {player.justificationsSent.map((j) => {
                              const t = campaign.nations[j.targetSlug];
                              return (
                                <div
                                  key={j.id}
                                  className="flex items-center justify-between gap-2 border-t border-[#2E2614] pt-2"
                                >
                                  <span>
                                    {t?.name ?? j.targetSlug} ·{' '}
                                    {j.status === 'ready'
                                      ? `Pronta (scade in ${j.readyExpiresInDays}g)`
                                      : `${j.daysRemaining}g rimanenti`}
                                  </span>
                                  {j.status === 'ready' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setCampaign((prev) =>
                                          prev ? declareWar(prev, player.slug, j.targetSlug) : null
                                        )
                                      }
                                      className="cursor-pointer border border-[#F87171] bg-[#B91C1C] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#DC2626]"
                                    >
                                      Dichiara Guerra
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Active Wars */}
                      {playerWars.length === 0 ? (
                        <div className="border border-[#223041] bg-[#111A25] p-6 text-center text-xs text-[#94A5B8]">
                          Nessuna guerra attiva. Clicca qualsiasi nazione sulla mappa per avviare una
                          giustificazione di guerra o inviare un ultimatum.
                        </div>
                      ) : (
                        playerWars.map((war) => {
                          const isAtk = war.attackerSlug === player.slug;
                          const enemy = campaign.nations[isAtk ? war.defenderSlug : war.attackerSlug];
                          const playerScore = isAtk ? war.warScore : -war.warScore;
                          const barPct = Math.max(0, Math.min(100, (playerScore + 100) / 2));

                          return (
                            <div
                              key={war.id}
                              className="border border-[#5A2429] bg-[#1A1317] p-3.5 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="flex items-center gap-1.5 font-serif text-lg font-semibold text-[#F6F3EC]">
                                  <Swords className="h-4 w-4 text-[#F87171]" />
                                  Guerra contro {enemy?.name}
                                </span>
                                <span className="font-mono text-xs text-[#FCA5A5] tabular-nums">
                                  Giorno {war.daysActive} · {POSITIONING_LABELS[war.positioning]}
                                </span>
                              </div>

                              <div className="mt-2.5">
                                <div className="flex justify-between font-mono text-[11px] tabular-nums">
                                  <span className="text-[#34D399]">
                                    Tu ({player.divisions} div.)
                                  </span>
                                  <span className="text-[#F5D57A]">
                                    Punteggio Fronte: {playerScore > 0 ? `+${playerScore.toFixed(0)}` : playerScore.toFixed(0)}%
                                  </span>
                                  <span className="text-[#F87171]">
                                    {enemy?.name} ({enemy?.divisions} div.)
                                  </span>
                                </div>
                                <div className="mt-1.5 h-2.5 w-full bg-[#3A161A]">
                                  <div
                                    className="h-full bg-[#2E8B57]"
                                    style={{ width: `${barPct}%` }}
                                  />
                                </div>
                              </div>

                              <div className="mt-2.5 flex justify-between font-mono text-[11px] text-[#9FB0C2] tabular-nums">
                                <span>
                                  Tue perdite:{' '}
                                  {formatManpower(
                                    isAtk ? war.attackerCasualties : war.defenderCasualties
                                  )}
                                </span>
                                <span>
                                  Perdite nemiche:{' '}
                                  {formatManpower(
                                    isAtk ? war.defenderCasualties : war.attackerCasualties
                                  )}
                                </span>
                              </div>

                                {/* Operational Stance + Call Ally into War */}
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[11px] text-[#94A5B8]">Dottrina:</span>
                                    {(['difensiva', 'offensiva', 'blitz'] as WarStance[]).map((st) => (
                                      <button
                                        key={st}
                                        type="button"
                                        onClick={() =>
                                          setCampaign((prev) => (prev ? setWarStance(prev, war.id, st) : null))
                                        }
                                        className={`min-h-[30px] cursor-pointer border px-2.5 text-[11px] font-medium capitalize ${
                                          war.attackerStance === st
                                            ? 'border-[#C89B3C] bg-[#2D2415] text-[#F5D57A]'
                                            : 'border-[#33262A] bg-[#120E10] text-[#A8B4C2] hover:text-white'
                                        }`}
                                      >
                                        {st}
                                      </button>
                                    ))}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      soundFx.click();
                                      setCampaign((prev) => (prev ? orderAllPlayerArmiesAdvance(prev) : null));
                                      setActiveDrawer(null);
                                    }}
                                    className="min-h-[30px] cursor-pointer border border-[#DFB963] bg-[#C89B3C] px-2.5 text-[11px] font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
                                  >
                                    Avanza Armate
                                  </button>
                                </div>

                                {/* Optional: Call Friendly / Puppet Ally into War for Shared Peace Conference Tokens */}
                                {(() => {
                                  const participants = new Set([
                                    ...(war.attackers ?? [war.attackerSlug]),
                                    ...(war.defenders ?? [war.defenderSlug]),
                                  ]);
                                  const eligibleAllies = Object.values(campaign.nations).filter(
                                    (n) =>
                                      !n.annexedBy &&
                                      !participants.has(n.slug) &&
                                      (n.puppetOf === player.slug || n.relationsWithPlayer >= 25)
                                  );
                                  if (eligibleAllies.length === 0) return null;
                                  return (
                                    <div className="mt-2.5 flex items-center gap-2 border-t border-[#3A1E22] pt-2.5">
                                      <span className="text-[11px] text-[#9EB0C3]">Chiama Alleato:</span>
                                      <select
                                        aria-label="Chiama alleato in guerra"
                                        defaultValue=""
                                        onChange={(e) => {
                                          if (!e.target.value) return;
                                          soundFx.click();
                                          const allySlug = e.target.value;
                                          setCampaign((prev) =>
                                            prev ? callAllyIntoWar(prev, war.id, allySlug) : null
                                          );
                                          e.target.value = '';
                                        }}
                                        className="flex-1 cursor-pointer border border-[#3B262B] bg-[#120D10] px-2 py-1 text-[11px] text-[#EEF1F5]"
                                      >
                                        <option value="">Seleziona nazione amica ({eligibleAllies.length})...</option>
                                        {eligibleAllies.slice(0, 25).map((a) => (
                                          <option key={a.slug} value={a.slug}>
                                            {a.name} ({a.divisions} div.)
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  );
                                })()}
                              </div>
                            );
                          })
                        )}
                    </div>
                  </section>
                )}

                {activeDrawer === 'log' && (
                  <section
                    aria-label="Dispacci e Cronaca Diplomatica"
                    className="flex h-full flex-col border-r border-[#2B3B4E] bg-[#0E1621]"
                  >
                    <div className="flex items-center justify-between border-b border-[#243447] px-4 py-3">
                      <h2 className="font-serif text-xl font-semibold text-[#F6F3EC]">
                        Dispacci Strategici ({campaign.events.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveDrawer(null)}
                        aria-label="Chiudi Dispacci"
                        className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#141E2B] text-[#CBD5E1] hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex-1 divide-y divide-[#1D2B3B] overflow-y-auto">
                      {campaign.events.map((ev) => (
                        <article key={ev.id} className="px-4 py-3 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-semibold ${
                                ev.tone === 'war'
                                  ? 'text-[#FCA5A5]'
                                  : ev.tone === 'success'
                                    ? 'text-[#6EE7B7]'
                                    : ev.tone === 'warning'
                                      ? 'text-[#F5D57A]'
                                      : 'text-[#EEF1F5]'
                              }`}
                            >
                              {ev.title}
                            </span>
                            <span className="shrink-0 font-mono text-[10px] text-[#7F91A5] tabular-nums">
                              {ev.dateLabel}
                            </span>
                          </div>
                          <p className="mt-1 leading-relaxed text-[#A7B5C4]">{ev.detail}</p>
                        </article>
                      ))}
                    </div>
                  </section>
                )}
              </div>
              <button
                type="button"
                aria-label="Chiudi pannello cliccando lo sfondo"
                onClick={() => setActiveDrawer(null)}
                className="flex-1 cursor-default bg-transparent"
              />
            </div>
          )}
        </div>

        {/* Right Foreign Diplomacy & War Justification Inspector */}
        {selectedMapNation && (
          <div className="z-10 h-full shrink-0">
            <DiplomacyInspector
              campaign={campaign}
              targetSlug={selectedMapNation}
              onStartJustification={(slug) => {
                soundFx.click();
                setCampaign((prev) => (prev ? startWarJustification(prev, slug) : null));
              }}
              onDeclareWar={(slug) => {
                soundFx.warDeclared();
                setCampaign((prev) =>
                  prev ? declareWar(prev, prev.playerSlug, slug) : null
                );
              }}
              onSendUltimatum={(slug, demand) => {
                soundFx.ultimatumAlert();
                setCampaign((prev) => (prev ? sendPlayerUltimatum(prev, slug, demand) : null));
              }}
              onImproveRelations={(slug) => {
                soundFx.click();
                setCampaign((prev) =>
                  prev ? performPoliticalAction(prev, 'improve_relations', undefined, slug) : null
                );
              }}
              onClose={() => setSelectedMapNation(null)}
            />
          </div>
        )}
      </div>

      {/* INTERACTIVE PEACE CONFERENCE MODAL (Trattato di Pace con Token di Contributo Bellico) */}
      {campaign.peaceConference && (
        <PeaceConferenceModal
          campaign={campaign}
          onToggleProvince={(provId) => {
            soundFx.click();
            setCampaign((prev) => (prev ? togglePeaceProvinceDemand(prev, provId) : null));
          }}
          onClaimAllNation={(targetSlug) => {
            soundFx.click();
            setCampaign((prev) => (prev ? claimAllAffordableProvinces(prev, targetSlug) : null));
          }}
          onTogglePuppet={(targetSlug) => {
            soundFx.click();
            setCampaign((prev) => (prev ? togglePeacePuppetDemand(prev, targetSlug) : null));
          }}
          onToggleReparations={(targetSlug) => {
            soundFx.click();
            setCampaign((prev) => (prev ? togglePeaceReparationsDemand(prev, targetSlug) : null));
          }}
          onNextRound={() => {
            soundFx.click();
            setCampaign((prev) => (prev ? runCpuPeaceConferenceTurn(prev) : null));
          }}
          onFinalizeTreaty={() => {
            soundFx.victory();
            setCampaign((prev) => (prev ? finalizePeaceConference(prev) : null));
          }}
        />
      )}

      {/* URGENT INCOMING CPU ULTIMATUM MODAL */}
      {incomingUlt && incomingSender && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="incoming-ult-title"
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#060B11]/85 p-4"
        >
          <div className="w-full max-w-[500px] border border-[#DC2626] bg-[#121821] p-6 shadow-2xl">
            <div className="flex items-center gap-2.5 text-[#FCA5A5]">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span className="font-mono text-xs uppercase tracking-wider">
                Dispaccio Diplomatico Urgente
              </span>
            </div>
            <h2
              id="incoming-ult-title"
              className="mt-2 font-serif text-2xl font-semibold text-[#F6F3EC]"
            >
              Ultimatum da {incomingSender.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#C6D1DE]">
              <strong>{incomingSender.stateTitle}</strong> ({IDEOLOGY_FAMILY_LABELS[incomingSender.rulingIdeology]}, Potenza{' '}
              <span className="font-mono text-[#E5C068]">{incomingSender.powerScore}</span>, {incomingSender.divisions}{' '}
              divisioni) ti intima{' '}
              <strong>
                {incomingUlt.demandType === 'territorio'
                  ? 'la cessione di territori strategici e fabbriche'
                  : incomingUlt.demandType === 'cambio_regime'
                    ? 'un cambio di regime allineato alla loro ideologia'
                    : 'la resa e annessione totale'}
              </strong>
              .
            </p>
            <p className="mt-2 text-xs text-[#94A5B8]">
              Se rifiuti, {incomingSender.name} dichiarerà immediatamente guerra contro di te.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setCampaign((prev) => (prev ? respondToIncomingUltimatum(prev, true) : null));
                }}
                className="min-h-[44px] cursor-pointer border border-[#475C75] bg-[#192534] px-4 py-2 text-xs font-semibold text-[#E5EDF7] hover:bg-[#233449]"
              >
                Accetta Ultimatum
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.warDeclared();
                  setCampaign((prev) => (prev ? respondToIncomingUltimatum(prev, false) : null));
                }}
                className="min-h-[44px] cursor-pointer border border-[#F87171] bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#DC2626]"
              >
                Rifiuta e Combatti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAUSE MODAL */}
      {campaign.phase === 'paused' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-modal-title"
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#060B11]/85 p-4"
        >
          <div className="w-full max-w-[420px] border border-[#34475E] bg-[#101822] p-6 shadow-2xl">
            <h2
              id="pause-modal-title"
              className="font-serif text-3xl font-semibold text-[#F6F3EC]"
            >
              Campagna in Pausa
            </h2>
            <p className="mt-1 text-xs text-[#95A6B8]">
              {player.stateTitle} · Giorno {campaign.dayIndex} · Potenza {player.powerScore}/100
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 border-y border-[#223041] py-3 text-center">
              <div>
                <span className="block text-[10px] uppercase text-[#8293A6]">Focus</span>
                <span className="font-mono text-base font-semibold text-[#F5D57A] tabular-nums">
                  {player.completedFocusIds.length}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-[#8293A6]">Ricerche</span>
                <span className="font-mono text-base font-semibold text-[#7DD3FC] tabular-nums">
                  {player.completedTechIds.length}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-[#8293A6]">Annessioni</span>
                <span className="font-mono text-base font-semibold text-[#6EE7B7] tabular-nums">
                  {campaign.territoriesAnnexed}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setCampaign((prev) => (prev ? { ...prev, phase: 'playing' } : null));
                }}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 border border-[#DFB963] bg-[#C89B3C] px-4 py-2 text-xs font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
              >
                <Play className="h-4 w-4 fill-current" />
                Riprendi Campagna
              </button>
              <button
                type="button"
                onClick={() => {
                  if (campaign.customConfig) {
                    handleStartCustomCampaign(campaign.customConfig);
                  } else {
                    handleStartCampaign(campaign.era, campaign.playerSlug, false, campaign.theater);
                  }
                }}
                className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 border border-[#31445A] bg-[#162231] px-4 py-2 text-xs font-medium text-[#DCE4EE] hover:bg-[#1E2E42]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Ricomincia Campagna
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFx.click();
                  setCampaign(null);
                  setActiveDrawer(null);
                  setSelectedMapNation(null);
                }}
                className="min-h-[42px] w-full cursor-pointer border border-[#263547] bg-[#111A24] px-4 py-2 text-xs font-medium text-[#A9B7C7] hover:text-white"
              >
                Torna al Menu Scelta Epoca &amp; Nazione
              </button>
              <button
                type="button"
                onClick={onOpenAtlas}
                className="flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 text-xs font-medium text-[#A9B8CA] hover:text-white hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Apri Atlante Politico Mondiale (197 Stati)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY / DEFEAT MODAL */}
      {(campaign.phase === 'victory' || campaign.phase === 'defeat') && campaign.endSnapshot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="endgame-modal-title"
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#060B11]/88 p-4"
        >
          <div className="w-full max-w-[480px] border border-[#C89B3C] bg-[#101822] p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-[#E5C068]">
              {campaign.phase === 'victory' ? (
                <Trophy className="h-5 w-5" />
              ) : (
                <Shield className="h-5 w-5 text-[#F87171]" />
              )}
              <span className="font-mono text-xs uppercase tracking-wider">
                {campaign.phase === 'victory' ? 'Egemonia Raggiunta' : 'Fine della Campagna'}
              </span>
            </div>
            <h2
              id="endgame-modal-title"
              className="mt-2 font-serif text-3xl font-semibold text-[#F6F3EC]"
            >
              {campaign.phase === 'victory'
                ? `Vittoria di ${campaign.endSnapshot.nationName}`
                : `Sconfitta di ${campaign.endSnapshot.nationName}`}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#B7C3D1]">
              {campaign.endSnapshot.outcomeReason}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 border-y border-[#223041] py-3 text-center">
              <div>
                <span className="block text-[10px] uppercase text-[#8293A6]">Potenza Finale</span>
                <span className="font-mono text-lg font-semibold text-[#F5D57A] tabular-nums">
                  {campaign.endSnapshot.finalPowerScore}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-[#8293A6]">Giorni</span>
                <span className="font-mono text-lg font-semibold text-[#EEF1F5] tabular-nums">
                  {campaign.endSnapshot.daysElapsed}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-[#8293A6]">Guerre Vinte</span>
                <span className="font-mono text-lg font-semibold text-[#6EE7B7] tabular-nums">
                  {campaign.endSnapshot.warsWon}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                data-start="true"
                onClick={() => {
                  if (campaign.customConfig) {
                    handleStartCustomCampaign(campaign.customConfig);
                  } else {
                    handleStartCampaign(campaign.era, campaign.playerSlug, false, campaign.theater);
                  }
                }}
                className="min-h-[44px] w-full cursor-pointer border border-[#DFB963] bg-[#C89B3C] px-4 py-2 text-xs font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
              >
                Gioca di Nuovo
              </button>
              <button
                type="button"
                onClick={() => setCampaign(null)}
                className="min-h-[42px] w-full cursor-pointer border border-[#31445A] bg-[#162231] px-4 py-2 text-xs font-medium text-[#DCE4EE] hover:bg-[#1E2E42]"
              >
                Scegli Nuova Epoca o Nazione
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
