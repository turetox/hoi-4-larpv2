import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Play,
  Plus,
  RotateCcw,
  Save,
  Shield,
  SlidersHorizontal,
  Swords,
  Trophy,
  X,
} from 'lucide-react';
import { EraId, IDEOLOGY_FAMILY_LABELS, IdeologyFamily, StateRecord } from '../../data/types';
import {
  CampaignState,
  ConscriptionLawId,
  CustomScenarioConfig,
  GameDifficulty,
  MapLensMode,
  OverlordPuppetActionType,
  PoliticalActionType,
  POSITIONING_LABELS,
  PP_COSTS,
  PuppetSubjectActionType,
  TheaterId,
  UltimatumDemandType,
  WarStance,
} from '../../game/gameTypes';
import {
  adoptSubIdeology,
  advanceCampaignDay,
  buildNavalShips,
  callAllyIntoWar,
  cancelResearch,
  cedeClaimedTerritories,
  changeConscriptionLaw,
  claimAllAffordableProvinces,
  coastalNavalBombardment,
  computeRecruitableManpower,
  createCustomCampaign,
  createNewCampaign,
  createTutorialCampaign,
  declareWar,
  demandClaimedTerritories,
  DIVISION_MANPOWER_COST,
  evaluateTutorialProgress,
  fabricateBorderClaim,
  finalizePeaceConference,
  formatManpower,
  formHistoricalEmpire,
  getHistoricalEmpireById,
  launchNavalInvasion,
  orderAllPlayerArmiesAdvance,
  orderMultipleArmiesMove,
  performOverlordPuppetAction,
  performPoliticalAction,
  performPuppetSubjectAction,
  pickRandomSetup,
  recruitDivision,
  resolveIdeologyStoryChoice,
  respondToIncomingUltimatum,
  runCpuPeaceConferenceTurn,
  sendPlayerUltimatum,
  setWarStance,
  startFocus,
  startResearch,
  startWarJustification,
  stopArmiesMovement,
  togglePeaceProvinceDemand,
  togglePeacePuppetDemand,
  togglePeaceReparationsDemand,
} from '../../game/gameEngine';
import {
  TutorialMissionAction,
  TutorialUiSignals,
} from '../../game/tutorialEngine';
import { resolveEmpireProvincesOnMap } from '../../game/historicalEmpires';
import { type SubIdeologyId } from '../../game/ideologySystem';
import { soundFx } from '../../game/soundFx';
import {
  buildSaveSlotFromCampaign,
  GameSettings,
  GraphicsQuality,
  loadAllSaveSlots,
  loadGameSettings,
  persistAllSaveSlots,
  removeSaveSlotFromList,
  SavedCampaignSlot,
  saveGameSettings,
  upsertSaveSlotInList,
} from '../../game/gameSettings';
import { CustomGameEditor } from './CustomGameEditor';
import { DiplomacyInspector } from './DiplomacyInspector';
import { FocusTreePanel } from './FocusTreePanel';
import { FormableEmpiresPanel } from './FormableEmpiresPanel';
import { GameTitleScreen } from './GameTitleScreen';
import { IdeologyStoryModal, StoryChronicleDrawer } from './IdeologyStoryModal';
import { MainMenuScreen } from './MainMenuScreen';
import { NavalOperationsPanel } from './NavalOperationsPanel';
import { PeaceConferenceModal } from './PeaceConferenceModal';
import {
  InDrawerTutorialCoach,
  PlayableTutorialBanner,
} from './PlayableTutorialBanner';
import { PoliticsManpowerPanel } from './PoliticsManpowerPanel';
import { ResearchPanel } from './ResearchPanel';
import { LoadGameModal, SettingsModal } from './SettingsAndSavesModals';
import { TutorialOverlay } from './TutorialOverlay';
import { TutorialSpotlight } from './TutorialSpotlight';
import { ActiveGameDrawer, WarRoomHud } from './WarRoomHud';
import { WorldWarMap } from './WorldWarMap';

const TUTORIAL_SEEN_STORAGE_KEY = 'iron_atlas_tutorial_seen_v1';

interface GrandStrategyGameProps {
  allStates: StateRecord[];
  onOpenAtlas: () => void;
}

export function GrandStrategyGame({ allStates, onOpenAtlas }: GrandStrategyGameProps) {
  const [titleView, setTitleView] = useState<'main_menu' | 'new_game'>('main_menu');
  const [selectedEra, setSelectedEra] = useState<EraId>('ww2');
  const [selectedTheater, setSelectedTheater] = useState<TheaterId>('world');
  const [selectedDifficulty, setSelectedDifficulty] = useState<GameDifficulty>('normale');
  const [selectedStartSlug, setSelectedStartSlug] = useState<string>('italia');
  const [settings, setSettings] = useState<GameSettings>(() => loadGameSettings());
  const [saveSlots, setSaveSlots] = useState<SavedCampaignSlot[]>(() => loadAllSaveSlots());
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
  const [saveConfirmMessage, setSaveConfirmMessage] = useState<string | null>(null);
  const [campaign, setCampaign] = useState<CampaignState | null>(null);
  const [isCustomEditorOpen, setIsCustomEditorOpen] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<ActiveGameDrawer>(null);
  const [selectedMapNation, setSelectedMapNation] = useState<string | null>(null);
  const [selectedArmyIds, setSelectedArmyIds] = useState<string[]>([]);
  const [highlightedEmpireId, setHighlightedEmpireId] = useState<string | null>(null);
  const [navalTargetNationSlug, setNavalTargetNationSlug] = useState<string | null>(null);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [tutorialSpotlightEnabled, setTutorialSpotlightEnabled] = useState(true);
  const [tutorialSignals, setTutorialSignals] = useState<TutorialUiSignals>({
    armyMovedByPlayer: false,
    terrainLensVisited: false,
    diplomacyTargetOpened: false,
    skippedStepIds: [],
  });
  const [lensMode, setLensMode] = useState<MapLensMode>('political');

  const muted = settings.muted;
  const savedCampaign = saveSlots[0]?.state ?? null;

  // Keep Web Audio mute synced with persisted settings
  useEffect(() => {
    soundFx.muted = settings.muted;
    saveGameSettings(settings);
  }, [settings]);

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
      theaterOverride?: TheaterId,
      difficultyOverride?: GameDifficulty
    ) => {
      const era = eraOverride ?? selectedEra;
      const slug = slugOverride ?? selectedStartSlug;
      const theater = theaterOverride ?? selectedTheater;
      const difficulty = difficultyOverride ?? selectedDifficulty;
      const fresh = createNewCampaign(allStates, era, slug, theater, difficulty);
      if (!silent) soundFx.click();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setIsCustomEditorOpen(false);
      setCampaign(fresh);
      setActiveDrawer(null);
      setSelectedMapNation(null);
      setSelectedArmyIds([]);
      setHighlightedEmpireId(null);
      setNavalTargetNationSlug(null);
      prevEventCountRef.current = fresh.events.length;
    },
    [allStates, selectedEra, selectedStartSlug, selectedTheater, selectedDifficulty]
  );

  const handleStartTutorialCampaign = useCallback(
    (silent = false) => {
      const fresh = createTutorialCampaign(allStates);
      if (!silent) soundFx.click();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setIsCustomEditorOpen(false);
      setIsTutorialOpen(false);
      setCampaign(fresh);
      setActiveDrawer(null);
      setSelectedMapNation(null);
      setSelectedArmyIds([]);
      setHighlightedEmpireId(null);
      setNavalTargetNationSlug(null);
      setLensMode('political');
      setTutorialSignals({
        armyMovedByPlayer: false,
        terrainLensVisited: false,
        diplomacyTargetOpened: false,
        skippedStepIds: [],
      });
      prevEventCountRef.current = fresh.events.length;
    },
    [allStates]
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
      setSelectedArmyIds([]);
      setHighlightedEmpireId(null);
      prevEventCountRef.current = fresh.events.length;
    },
    [allStates]
  );

  // Support ?autostart=1 and ?tutorial=1 query parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!campaign) {
      if (params.get('tutorial') === '1') {
        handleStartTutorialCampaign(true);
      } else if (params.get('autostart') === '1') {
        handleStartCampaign('ww2', 'italia', true);
      }
    }
  }, [campaign, handleStartCampaign, handleStartTutorialCampaign]);

  // Persist active campaign asynchronously during browser idle time every 30 in-game days or on pause/end
  const lastAutosavedKeyRef = useRef<string>('');
  useEffect(() => {
    if (!campaign) return;
    const shouldSave =
      (campaign.dayIndex > 0 && campaign.dayIndex % 30 === 0) || campaign.phase !== 'playing';
    if (!shouldSave) return;
    const saveKey = `${campaign.id}:${campaign.dayIndex}:${campaign.phase}`;
    if (lastAutosavedKeyRef.current === saveKey) return;
    lastAutosavedKeyRef.current = saveKey;

    const snapshot = campaign;
    const runSave = () => {
      const autoSlot = buildSaveSlotFromCampaign(snapshot, { isAutoSave: true });
      setSaveSlots((prev) => {
        const next = upsertSaveSlotInList(prev, autoSlot);
        persistAllSaveSlots(next);
        return next;
      });
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(runSave, { timeout: 1500 });
      return () => {
        win.cancelIdleCallback?.(idleId);
      };
    }
    const timerId = window.setTimeout(runSave, 120);
    return () => window.clearTimeout(timerId);
  }, [campaign?.id, campaign?.dayIndex, campaign?.phase]);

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
      campaign.peaceConference ||
      campaign.activeStoryEvent ||
      isTutorialOpen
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
    Boolean(campaign?.activeStoryEvent),
    isTutorialOpen,
  ]);

  // Global keyboard shortcuts (single stable listener backed by ref — zero re-binds on daily ticks!)
  const keyStateRef = useRef({
    campaign,
    titleView,
    isCustomEditorOpen,
    isSettingsOpen,
    isLoadModalOpen,
    isTutorialOpen,
    activeDrawer,
    selectedArmyIds,
    handleStartCampaign,
  });
  keyStateRef.current = {
    campaign,
    titleView,
    isCustomEditorOpen,
    isSettingsOpen,
    isLoadModalOpen,
    isTutorialOpen,
    activeDrawer,
    selectedArmyIds,
    handleStartCampaign,
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (isTyping) return;

      const s = keyStateRef.current;
      if (!s.campaign) {
        if (s.isCustomEditorOpen || s.isSettingsOpen || s.isLoadModalOpen) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (s.titleView === 'main_menu') {
            soundFx.click();
            setTitleView('new_game');
          } else {
            s.handleStartCampaign();
          }
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        if (s.isSettingsOpen) {
          setIsSettingsOpen(false);
        } else if (s.isLoadModalOpen) {
          setIsLoadModalOpen(false);
        } else if (s.selectedArmyIds.length > 0) {
          setSelectedArmyIds([]);
        } else if (s.activeDrawer) {
          setActiveDrawer(null);
        } else if (s.campaign.phase === 'playing') {
          setSaveConfirmMessage(null);
          setCampaign((prev) => (prev ? { ...prev, phase: 'paused' } : null));
        } else if (s.campaign.phase === 'paused') {
          setSaveConfirmMessage(null);
          setCampaign((prev) => (prev ? { ...prev, phase: 'playing' } : null));
        }
        return;
      }

      if (
        e.key === ' ' &&
        s.campaign.phase === 'playing' &&
        !s.campaign.pendingIncomingUltimatum &&
        !s.campaign.peaceConference &&
        !s.campaign.activeStoryEvent &&
        !s.isTutorialOpen &&
        !s.isSettingsOpen
      ) {
        e.preventDefault();
        setCampaign((prev) => (prev ? { ...prev, isSimPaused: !prev.isSimPaused } : null));
      } else if (e.key.toLowerCase() === 'm') {
        setSettings((prev) => ({ ...prev, muted: !prev.muted }));
      } else if (e.key === '1' && s.campaign.phase === 'playing') {
        setCampaign((prev) => (prev ? { ...prev, speed: 1, isSimPaused: false } : null));
      } else if (e.key === '2' && s.campaign.phase === 'playing') {
        setCampaign((prev) => (prev ? { ...prev, speed: 2, isSimPaused: false } : null));
      } else if (e.key === '3' && s.campaign.phase === 'playing') {
        setCampaign((prev) => (prev ? { ...prev, speed: 3, isSimPaused: false } : null));
      } else if (e.key === '5' && s.campaign.phase === 'playing') {
        setCampaign((prev) => (prev ? { ...prev, speed: 5, isSimPaused: false } : null));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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

  const handleLoadSlot = (slot: SavedCampaignSlot) => {
    soundFx.click();
    setIsLoadModalOpen(false);
    setIsCustomEditorOpen(false);
    setCampaign({ ...slot.state, phase: 'playing' });
    setActiveDrawer(null);
    setSelectedMapNation(null);
    setSelectedArmyIds([]);
    setHighlightedEmpireId(null);
    setNavalTargetNationSlug(null);
    prevEventCountRef.current = slot.state.events.length;
  };

  const handleDeleteSlot = (slotId: string) => {
    soundFx.click();
    setSaveSlots((prev) => {
      const next = removeSaveSlotFromList(prev, slotId);
      persistAllSaveSlots(next);
      return next;
    });
  };

  const handleManualSaveCampaign = () => {
    if (!campaign) return;
    soundFx.click();
    const slot = buildSaveSlotFromCampaign(campaign, { isAutoSave: false });
    setSaveSlots((prev) => {
      const next = upsertSaveSlotInList(prev, slot);
      persistAllSaveSlots(next);
      return next;
    });
    setSaveConfirmMessage(`Salvato: ${slot.playerName} (${slot.dateLabel})`);
  };

  const handleContinueCampaign = () => {
    if (!saveSlots[0]) return;
    handleLoadSlot(saveSlots[0]);
  };

  const handleChangeGraphicsQuality = (graphicsQuality: GraphicsQuality) => {
    soundFx.click();
    setSettings((prev) => ({ ...prev, graphicsQuality }));
  };

  const handleToggleMute = () => {
    setSettings((prev) => ({ ...prev, muted: !prev.muted }));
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

  const tutorialProgress = useMemo(() => {
    if (!campaign?.isTutorial) return null;
    return evaluateTutorialProgress(campaign, tutorialSignals);
  }, [campaign, tutorialSignals]);

  if (!campaign) {
    if (isCustomEditorOpen) {
      return (
        <CustomGameEditor
          allStates={allStates}
          initialEra={selectedEra}
          initialDifficulty={selectedDifficulty}
          onBack={() => {
            soundFx.click();
            setIsCustomEditorOpen(false);
          }}
          onStartCustomCampaign={handleStartCustomCampaign}
        />
      );
    }

    if (titleView === 'main_menu') {
      return (
        <>
          <MainMenuScreen
            saveCount={saveSlots.length}
            graphicsQuality={settings.graphicsQuality}
            onNewGame={() => {
              soundFx.click();
              setTitleView('new_game');
            }}
            onOpenLoadGame={() => {
              soundFx.click();
              setIsLoadModalOpen(true);
            }}
            onOpenSettings={() => {
              soundFx.click();
              setIsSettingsOpen(true);
            }}
          />
          {isLoadModalOpen && (
            <LoadGameModal
              saveSlots={saveSlots}
              onLoadSlot={handleLoadSlot}
              onDeleteSlot={handleDeleteSlot}
              onClose={() => {
                soundFx.click();
                setIsLoadModalOpen(false);
              }}
            />
          )}
          {isSettingsOpen && (
            <SettingsModal
              settings={settings}
              onChangeGraphicsQuality={handleChangeGraphicsQuality}
              onToggleMute={handleToggleMute}
              onClose={() => {
                soundFx.click();
                setIsSettingsOpen(false);
              }}
            />
          )}
        </>
      );
    }

    return (
      <>
        <GameTitleScreen
          allStates={allStates}
          selectedEra={selectedEra}
          selectedTheater={selectedTheater}
          selectedDifficulty={selectedDifficulty}
          selectedSlug={selectedStartSlug}
          hasSavedCampaign={Boolean(savedCampaign)}
          onSelectEra={setSelectedEra}
          onSelectTheater={setSelectedTheater}
          onSelectDifficulty={setSelectedDifficulty}
          onSelectSlug={setSelectedStartSlug}
          onRandomNation={handleRandomNation}
          onRandomAll={handleRandomAll}
          onStartCampaign={() => handleStartCampaign()}
          onStartTutorialCampaign={() => handleStartTutorialCampaign(false)}
          onOpenCustomEditor={() => {
            soundFx.click();
            setIsCustomEditorOpen(true);
          }}
          onContinueCampaign={handleContinueCampaign}
          onOpenAtlas={onOpenAtlas}
          onBackToMainMenu={() => {
            soundFx.click();
            setTitleView('main_menu');
          }}
          onOpenLoadGame={() => {
            soundFx.click();
            setIsLoadModalOpen(true);
          }}
          onOpenSettings={() => {
            soundFx.click();
            setIsSettingsOpen(true);
          }}
        />
        {isLoadModalOpen && (
          <LoadGameModal
            saveSlots={saveSlots}
            onLoadSlot={handleLoadSlot}
            onDeleteSlot={handleDeleteSlot}
            onClose={() => {
              soundFx.click();
              setIsLoadModalOpen(false);
            }}
          />
        )}
        {isSettingsOpen && (
          <SettingsModal
            settings={settings}
            onChangeGraphicsQuality={handleChangeGraphicsQuality}
            onToggleMute={handleToggleMute}
            onClose={() => {
              soundFx.click();
              setIsSettingsOpen(false);
            }}
          />
        )}
      </>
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
        onOpenTutorial={() => {
          soundFx.click();
          setIsTutorialOpen(true);
        }}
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
            selectedArmyIds={selectedArmyIds}
            lensMode={lensMode}
            graphicsQuality={settings.graphicsQuality}
            hasTutorialBanner={Boolean(tutorialProgress)}
            highlightedProvinceIds={highlightedProvinceIds}
            highlightedEmpireName={highlightedEmpireName}
            onClearEmpireHighlight={() => setHighlightedEmpireId(null)}
            onOpenEmpiresPanel={() => {
              soundFx.click();
              setActiveDrawer('empires');
            }}
            onChangeLensMode={(mode) => {
              setLensMode(mode);
              if (mode === 'terrain') {
                setTutorialSignals((prev) =>
                  prev.terrainLensVisited ? prev : { ...prev, terrainLensVisited: true }
                );
              }
            }}
            onSelectNation={(slug) => {
              soundFx.click();
              setSelectedMapNation(slug);
              if (slug !== campaign.playerSlug) {
                setTutorialSignals((prev) =>
                  prev.diplomacyTargetOpened ? prev : { ...prev, diplomacyTargetOpened: true }
                );
              }
              if (
                activeDrawer === 'focus' ||
                activeDrawer === 'research' ||
                activeDrawer === 'politics' ||
                activeDrawer === 'empires'
              ) {
                setActiveDrawer(null);
              }
            }}
            onSelectArmies={(armyIds) => {
              soundFx.click();
              setSelectedArmyIds(armyIds);
            }}
            onOrderArmiesMove={(armyIds, targetProvinceId) => {
              soundFx.click();
              setCampaign((prev) =>
                prev ? orderMultipleArmiesMove(prev, armyIds, targetProvinceId) : null
              );
              setTutorialSignals((prev) =>
                prev.armyMovedByPlayer ? prev : { ...prev, armyMovedByPlayer: true }
              );
            }}
            onStopArmies={(armyIds) => {
              soundFx.click();
              setCampaign((prev) => (prev ? stopArmiesMovement(prev, armyIds) : null));
            }}
            onAutoAdvanceArmies={() => {
              soundFx.click();
              setCampaign((prev) => (prev ? orderAllPlayerArmiesAdvance(prev) : null));
              setTutorialSignals((prev) =>
                prev.armyMovedByPlayer ? prev : { ...prev, armyMovedByPlayer: true }
              );
            }}
          />

          {/* LIVE INTERACTIVE PLAYABLE TUTORIAL TRACKER (Top-Left Floating Briefing) */}
          {tutorialProgress && !activeDrawer && (
            <div className="pointer-events-none absolute top-10 left-3 z-20">
              <PlayableTutorialBanner
                progress={tutorialProgress}
                spotlightEnabled={tutorialSpotlightEnabled}
                onToggleSpotlight={() => {
                  soundFx.click();
                  setTutorialSpotlightEnabled((v) => !v);
                }}
                onTriggerAction={(action: TutorialMissionAction) => {
                  soundFx.click();
                  if (action === 'open_focus') {
                    setActiveDrawer('focus');
                  } else if (action === 'open_research') {
                    setActiveDrawer('research');
                  } else if (action === 'select_army') {
                    const firstArmy = campaign.armies.find(
                      (a) => a.ownerSlug === campaign.playerSlug
                    );
                    if (firstArmy) setSelectedArmyIds([firstArmy.id]);
                  } else if (action === 'enable_terrain_lens') {
                    setLensMode('terrain');
                    setTutorialSignals((prev) => ({ ...prev, terrainLensVisited: true }));
                  } else if (action === 'open_diplomacy_target') {
                    const targetSlug = tutorialProgress.recommendedTargetSlug;
                    if (targetSlug) {
                      setSelectedMapNation(targetSlug);
                      setTutorialSignals((prev) => ({ ...prev, diplomacyTargetOpened: true }));
                    }
                  } else if (action === 'advance_front') {
                    setCampaign((prev) => {
                      if (!prev) return null;
                      const advanced = orderAllPlayerArmiesAdvance(prev);
                      return { ...advanced, isSimPaused: false, speed: Math.max(2, advanced.speed) as 1 | 2 | 3 | 5 };
                    });
                  }
                }}
                onSkipCurrentStep={(stepId) => {
                  soundFx.click();
                  setTutorialSignals((prev) => ({
                    ...prev,
                    skippedStepIds: prev.skippedStepIds.includes(stepId)
                      ? prev.skippedStepIds
                      : [...prev.skippedStepIds, stepId],
                  }));
                }}
                onFinishTutorial={() => {
                  soundFx.click();
                  setCampaign((prev) => (prev ? { ...prev, isTutorial: false } : null));
                }}
                onReturnToMenu={() => {
                  soundFx.click();
                  setCampaign(null);
                  setActiveDrawer(null);
                  setSelectedMapNation(null);
                }}
              />
            </div>
          )}

          {/* IN-DRAWER TUTORIAL COACH RIBBON (keeps guidance visible while Focus/Research drawer is open) */}
          {tutorialProgress && activeDrawer && tutorialProgress.activeStep && (
            <InDrawerTutorialCoach
              step={tutorialProgress.activeStep}
              totalCount={tutorialProgress.totalCount}
              onSkipStep={(stepId) => {
                soundFx.click();
                setTutorialSignals((prev) => ({
                  ...prev,
                  skippedStepIds: prev.skippedStepIds.includes(stepId)
                    ? prev.skippedStepIds
                    : [...prev.skippedStepIds, stepId],
                }));
              }}
            />
          )}

          {/* LIVE VISUAL TUTORIAL SPOTLIGHT (points directly at the exact button to press!) */}
          {tutorialProgress?.activeStep && !isTutorialOpen && campaign.phase === 'playing' && (
            <TutorialSpotlight
              enabled={tutorialSpotlightEnabled}
              selector={
                activeDrawer === 'focus' && tutorialProgress.activeStep.id === 'tut_focus'
                  ? tutorialProgress.activeStep.inDrawerSelector ?? null
                  : activeDrawer === 'research' && tutorialProgress.activeStep.id === 'tut_research'
                    ? tutorialProgress.activeStep.inDrawerSelector ?? null
                    : !activeDrawer &&
                        selectedMapNation &&
                        selectedMapNation !== campaign.playerSlug &&
                        tutorialProgress.activeStep.id === 'tut_war'
                      ? tutorialProgress.activeStep.inDrawerSelector ?? tutorialProgress.activeStep.targetSelector
                      : !activeDrawer
                        ? tutorialProgress.activeStep.targetSelector
                        : null
              }
              label={tutorialProgress.activeStep.buttonName}
            />
          )}

          {/* FULL-SCREEN HOI4 FOCUS TREE MODAL */}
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

          {/* HOI4 LEFT-SIDE RESEARCH SLOTS DRAWER (floats directly over left edge of live map -> clicks open Full Tech Tree!) */}
          {activeDrawer === 'research' && (
            <div className="pointer-events-none absolute inset-0 z-20 flex">
              <ResearchPanel
                campaign={campaign}
                onStartResearch={(techId) => {
                  soundFx.click();
                  setCampaign((prev) => (prev ? startResearch(prev, techId) : null));
                }}
                onCancelResearch={(techId) => {
                  soundFx.click();
                  setCampaign((prev) => (prev ? cancelResearch(prev, techId) : null));
                }}
                onClose={() => setActiveDrawer(null)}
              />
            </div>
          )}

          {/* Full-Height Left/Center Strategic Drawer (Politics, Naval, Story, Empires, Wars, Log) */}
          {activeDrawer && activeDrawer !== 'focus' && activeDrawer !== 'research' && (
            <div className="absolute inset-0 z-20 flex bg-[#080E16]/75">
              <div
                className={`h-full shadow-2xl ${
                  activeDrawer === 'wars' ||
                  activeDrawer === 'log' ||
                  activeDrawer === 'story' ||
                  activeDrawer === 'naval'
                    ? 'w-full max-w-[600px]'
                    : 'w-full max-w-[1220px]'
                }`}
              >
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
                    onPuppetSubjectAction={(action: PuppetSubjectActionType) => {
                      if (action === 'war_of_liberation') soundFx.warDeclared();
                      else soundFx.click();
                      setCampaign((prev) =>
                        prev ? performPuppetSubjectAction(prev, action) : null
                      );
                    }}
                    onOverlordPuppetAction={(puppetSlug: string, action: OverlordPuppetActionType) => {
                      soundFx.click();
                      setCampaign((prev) =>
                        prev ? performOverlordPuppetAction(prev, puppetSlug, action) : null
                      );
                    }}
                    onOpenFocusTree={() => {
                      soundFx.click();
                      setActiveDrawer('focus');
                    }}
                    onClose={() => setActiveDrawer(null)}
                  />
                )}

                {activeDrawer === 'naval' && (
                  <NavalOperationsPanel
                    campaign={campaign}
                    initialTargetNationSlug={navalTargetNationSlug}
                    onBuildShips={() => {
                      soundFx.click();
                      setCampaign((prev) => (prev ? buildNavalShips(prev) : null));
                    }}
                    onLaunchInvasion={(originId, targetId, divs) => {
                      soundFx.warDeclared();
                      setCampaign((prev) =>
                        prev ? launchNavalInvasion(prev, originId, targetId, divs) : null
                      );
                    }}
                    onCoastalBombardment={(targetId) => {
                      soundFx.warDeclared();
                      setCampaign((prev) =>
                        prev ? coastalNavalBombardment(prev, targetId) : null
                      );
                    }}
                    onClose={() => setActiveDrawer(null)}
                  />
                )}

                {activeDrawer === 'story' && (
                  <StoryChronicleDrawer
                    campaign={campaign}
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
                            Recluta nuove divisioni (10k uomini · {PP_COSTS.recruitDivision} PP) per rafforzare il fronte
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={
                            mp.availableManpower < DIVISION_MANPOWER_COST ||
                            player.politicalPower < PP_COSTS.recruitDivision
                          }
                          onClick={() => {
                            soundFx.click();
                            setCampaign((prev) => (prev ? recruitDivision(prev) : null));
                          }}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                            mp.availableManpower >= DIVISION_MANPOWER_COST &&
                            player.politicalPower >= PP_COSTS.recruitDivision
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
              onFabricateClaim={(slug) => {
                soundFx.click();
                setCampaign((prev) => (prev ? fabricateBorderClaim(prev, slug) : null));
              }}
              onDemandClaims={(slug) => {
                soundFx.ultimatumAlert();
                setCampaign((prev) => (prev ? demandClaimedTerritories(prev, slug) : null));
              }}
              onCedeClaims={(slug) => {
                soundFx.click();
                setCampaign((prev) => (prev ? cedeClaimedTerritories(prev, slug) : null));
              }}
              onOverlordPuppetAction={(puppetSlug, action) => {
                soundFx.click();
                setCampaign((prev) =>
                  prev ? performOverlordPuppetAction(prev, puppetSlug, action) : null
                );
              }}
              onPuppetSubjectAction={(action) => {
                if (action === 'war_of_liberation') soundFx.warDeclared();
                else soundFx.click();
                setCampaign((prev) =>
                  prev ? performPuppetSubjectAction(prev, action) : null
                );
              }}
              onOpenNavalAttack={(slug) => {
                soundFx.click();
                setNavalTargetNationSlug(slug);
                setActiveDrawer('naval');
              }}
              onClose={() => setSelectedMapNation(null)}
            />
          </div>
        )}
      </div>

      {/* IDEOLOGY-DRIVEN BRANCHING STORY EVENT MODAL */}
      {campaign.activeStoryEvent && !campaign.peaceConference && !incomingUlt && (
        <IdeologyStoryModal
          campaign={campaign}
          event={campaign.activeStoryEvent}
          onChoose={(choiceId) => {
            soundFx.focusComplete();
            setCampaign((prev) => (prev ? resolveIdeologyStoryChoice(prev, choiceId) : null));
          }}
        />
      )}

      {/* INTERACTIVE GUIDED TUTORIAL OVERLAY */}
      {isTutorialOpen && (
        <TutorialOverlay
          onClose={() => {
            try {
              window.localStorage.setItem(TUTORIAL_SEEN_STORAGE_KEY, '1');
            } catch {
              // ignore storage errors
            }
            setIsTutorialOpen(false);
          }}
          onJumpToDrawer={(drawer) => {
            soundFx.click();
            setActiveDrawer(drawer);
          }}
          onStartPlayableTutorial={() => handleStartTutorialCampaign(false)}
        />
      )}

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
                  setSaveConfirmMessage(null);
                  setCampaign((prev) => (prev ? { ...prev, phase: 'playing' } : null));
                }}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 border border-[#DFB963] bg-[#C89B3C] px-4 py-2 text-xs font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
              >
                <Play className="h-4 w-4 fill-current" />
                Riprendi Campagna
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="pause-save-btn"
                  onClick={handleManualSaveCampaign}
                  className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 border border-[#3B5470] bg-[#162435] px-3 py-2 text-xs font-semibold text-[#E5EDF7] hover:border-[#C89B3C] hover:bg-[#1E3147]"
                >
                  <Save className="h-3.5 w-3.5 text-[#C89B3C]" />
                  <span>Salva Partita</span>
                </button>
                <button
                  type="button"
                  data-testid="pause-settings-btn"
                  onClick={() => {
                    soundFx.click();
                    setIsSettingsOpen(true);
                  }}
                  className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 border border-[#3B5470] bg-[#162435] px-3 py-2 text-xs font-semibold text-[#E5EDF7] hover:border-[#C89B3C] hover:bg-[#1E3147]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#C89B3C]" />
                  <span>Impostazioni</span>
                </button>
              </div>
              {saveConfirmMessage && (
                <p
                  data-testid="save-confirm-banner"
                  className="flex items-center justify-center gap-1.5 border border-[#2F6A52] bg-[#10261E] px-3 py-1.5 text-xs text-[#A7F3D0]"
                >
                  <Check className="h-3.5 w-3.5 shrink-0" />
                  <span>{saveConfirmMessage}</span>
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  setSaveConfirmMessage(null);
                  if (campaign.customConfig) {
                    handleStartCustomCampaign(campaign.customConfig);
                  } else {
                    handleStartCampaign(
                      campaign.era,
                      campaign.playerSlug,
                      false,
                      campaign.theater,
                      campaign.difficulty
                    );
                  }
                }}
                className="flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 border border-[#31445A] bg-[#162231] px-4 py-2 text-xs font-medium text-[#DCE4EE] hover:bg-[#1E2E42]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Ricomincia Campagna
              </button>
              <button
                type="button"
                data-testid="pause-return-main-menu-btn"
                onClick={() => {
                  soundFx.click();
                  setSaveConfirmMessage(null);
                  setCampaign(null);
                  setTitleView('main_menu');
                  setActiveDrawer(null);
                  setSelectedMapNation(null);
                }}
                className="min-h-[42px] w-full cursor-pointer border border-[#263547] bg-[#111A24] px-4 py-2 text-xs font-medium text-[#A9B7C7] hover:text-white"
              >
                Torna al Menu Principale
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

      {/* IN-GAME SETTINGS MODAL */}
      {isSettingsOpen && (
        <SettingsModal
          settings={settings}
          onChangeGraphicsQuality={handleChangeGraphicsQuality}
          onToggleMute={handleToggleMute}
          onClose={() => {
            soundFx.click();
            setIsSettingsOpen(false);
          }}
        />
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
