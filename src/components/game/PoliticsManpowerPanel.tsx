import { useState } from 'react';
import { Check, Crown, Flag, Lock, Plus, Shield, Sparkles, Swords, X } from 'lucide-react';
import { IDEOLOGY_FAMILY_LABELS, IdeologyFamily } from '../../data/types';
import { CONSCRIPTION_LAWS } from '../../game/focusAndTech';
import {
  CampaignState,
  ConscriptionLawId,
  IDEOLOGY_COLORS,
  OverlordPuppetActionType,
  PoliticalActionType,
  PP_COSTS,
  PuppetSubjectActionType,
} from '../../game/gameTypes';
import {
  ADOPT_SUB_IDEOLOGY_PP_COST,
  canChangeConscriptionLaw,
  computeDailyPoliticalPowerGain,
  computeRecruitableManpower,
  DIVISION_MANPOWER_COST,
  formatManpower,
} from '../../game/gameEngine';
import {
  ANNEX_PUPPET_AUTONOMY_THRESHOLD,
  canOverlordAnnexPuppet,
  canPuppetRequestPeacefulIndependence,
  computeDailyAutonomyDrift,
  getAutonomyTierSpec,
  getEffectiveAutonomyScore,
  getOwnedPuppets,
  INDEPENDENCE_AUTONOMY_THRESHOLD,
  TRIBUTE_LEVEL_LABELS,
} from '../../game/puppetSystem';
import {
  getSubIdeologiesByMacroGroup,
  getSubIdeologySpec,
  IdeologyMacroGroup,
  MACRO_GROUP_META,
  MACRO_GROUP_ORDER,
  SUB_IDEOLOGIES,
  SubIdeologyId,
} from '../../game/ideologySystem';

interface PoliticsManpowerPanelProps {
  campaign: CampaignState;
  onPoliticalAction: (action: PoliticalActionType, targetIdeology?: IdeologyFamily) => void;
  onAdoptSubIdeology: (subIdeologyId: SubIdeologyId) => void;
  onChangeConscriptionLaw: (lawId: ConscriptionLawId) => void;
  onRecruitDivision: () => void;
  onPuppetSubjectAction?: (action: PuppetSubjectActionType) => void;
  onOverlordPuppetAction?: (puppetSlug: string, action: OverlordPuppetActionType) => void;
  onOpenFocusTree?: () => void;
  onClose: () => void;
}

export function PoliticsManpowerPanel({
  campaign,
  onPoliticalAction,
  onAdoptSubIdeology,
  onChangeConscriptionLaw,
  onRecruitDivision,
  onPuppetSubjectAction,
  onOverlordPuppetAction,
  onOpenFocusTree,
  onClose,
}: PoliticsManpowerPanelProps) {
  const player = campaign.nations[campaign.playerSlug];
  const mp = computeRecruitableManpower(player);
  const currentSub = getSubIdeologySpec(player.subIdeology);
  const [activeMacroTab, setActiveMacroTab] = useState<IdeologyMacroGroup>(currentSub.macroGroup);

  const ideologyEntries = (
    Object.entries(player.ideologySupport) as [IdeologyFamily, number][]
  ).sort((a, b) => b[1] - a[1]);

  const dailyPp = computeDailyPoliticalPowerGain(campaign, player);
  const canRecruit =
    mp.availableManpower >= DIVISION_MANPOWER_COST &&
    player.politicalPower >= PP_COSTS.recruitDivision;
  const visibleSubIdeologies = getSubIdeologiesByMacroGroup(activeMacroTab);
  const activeMacroMeta = MACRO_GROUP_META[activeMacroTab];
  const ownedPuppets = getOwnedPuppets(campaign.nations, player.slug);
  const playerAutonomy = getEffectiveAutonomyScore(player);
  const playerAutonomyTier = getAutonomyTierSpec(playerAutonomy);
  const playerAutonomyDrift = computeDailyAutonomyDrift(player);
  const overlordName =
    (player.puppetOf && campaign.nations[player.puppetOf]?.name) ||
    player.puppetOverlordName ||
    player.puppetOf ||
    '';

  return (
    <section
      aria-label="Consenso Politico, Dottrine Ideologiche e Leggi di Coscrizione"
      className="flex h-full w-full flex-col border-r border-[#2B3B4E] bg-[#0E1621] text-[#EEF1F5]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#243447] px-4 py-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#F6F3EC]">
            Consenso Politico, Dottrine &amp; Arruolamento · {player.name}
          </h2>
          <p className="text-xs text-[#94A5B8]">
            Dottrina attiva:{' '}
            <strong className="text-[#F5D57A]">{currentSub.name}</strong> (
            {MACRO_GROUP_META[currentSub.macroGroup].label}) · {player.leaderName}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi pannello Consenso e Coscrizione"
          className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#141E2B] text-[#CBD5E1] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Scrollable Two-Column Executive Grid */}
      <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-4 lg:grid-cols-2">
        {/* LEFT COLUMN: Puppet Freedom / Owned Puppets + Active Doctrine + 42 Sub-Ideologies + Political Consensus */}
        <div className="flex flex-col gap-4">
          {/* PUPPET PLAYER: Freedom & Autonomy Political Panel */}
          {player.puppetOf && onPuppetSubjectAction && (
            <div
              data-testid="puppet-freedom-panel"
              className="border border-[#38BDF8]/65 bg-[#0F1E2E] p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#213A52] pb-2.5">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
                    <Flag className="h-3.5 w-3.5" />
                    <span>Stato Fantoccio · Percorso verso la Libertà</span>
                  </div>
                  <h3 className="mt-1 font-serif text-lg font-semibold text-[#F6F3EC]">
                    Soggetto a {overlordName} · {playerAutonomyTier.label}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[#9EB8CE]">
                    {playerAutonomyTier.description}
                  </p>
                </div>
                {onOpenFocusTree && (
                  <button
                    type="button"
                    data-testid="open-freedom-focus-btn"
                    onClick={onOpenFocusTree}
                    className="min-h-[32px] shrink-0 cursor-pointer border border-[#38BDF8] bg-[#13324C] px-2.5 text-[11px] font-semibold text-[#E0F2FE] hover:bg-[#1B4568]"
                  >
                    Albero Focus Libertà
                  </button>
                )}
              </div>

              {/* Autonomy Progress Meter */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#B3C7DA]">
                    Livello Autonomia · Tributo:{' '}
                    <strong className="text-[#E2EDF8]">
                      {player.refusingTribute
                        ? 'Rifiutato (+0.25/g)'
                        : TRIBUTE_LEVEL_LABELS[player.tributeLevel ?? 'normale']}
                    </strong>
                  </span>
                  <span className="font-mono font-semibold text-[#7DD3FC] tabular-nums">
                    {playerAutonomy}/100
                    {playerAutonomyDrift !== 0 && (
                      <span className="ml-1 text-[10px] text-[#6EE7B7]">
                        ({playerAutonomyDrift > 0 ? '+' : ''}
                        {playerAutonomyDrift.toFixed(2)}/g)
                      </span>
                    )}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden border border-[#24405A] bg-[#09121C]">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${playerAutonomy}%`,
                      backgroundColor: playerAutonomyTier.color,
                    }}
                  />
                </div>
                <div className="mt-1 flex justify-between font-mono text-[10px] text-[#7D97B0] tabular-nums">
                  <span>0 (Annessione ≤{ANNEX_PUPPET_AUTONOMY_THRESHOLD})</span>
                  <span>50 Fantoccio</span>
                  <span>{INDEPENDENCE_AUTONOMY_THRESHOLD}+ Indipendenza</span>
                </div>
              </div>

              {/* 5 Puppet Political Decisions */}
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  data-testid="puppet-action-claim-autonomy"
                  disabled={player.politicalPower < PP_COSTS.puppetClaimAutonomy}
                  onClick={() => onPuppetSubjectAction('claim_autonomy')}
                  className={`border p-2.5 text-left text-xs transition-colors ${
                    player.politicalPower >= PP_COSTS.puppetClaimAutonomy
                      ? 'cursor-pointer border-[#315575] bg-[#13283C] hover:border-[#7DD3FC]'
                      : 'cursor-not-allowed border-[#1F3144] bg-[#0D1925] opacity-60'
                  }`}
                >
                  <span className="block font-semibold text-[#F6F3EC]">Rivendica Autonomia</span>
                  <span className="mt-0.5 block text-[11px] text-[#9BB4CA]">
                    +16 Autonomia · +4% Stabilità
                  </span>
                  <span className="mt-1 block font-mono text-[11px] text-[#E5C068]">
                    {PP_COSTS.puppetClaimAutonomy} PP
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="puppet-action-refuse-tribute"
                  disabled={
                    Boolean(player.refusingTribute) ||
                    player.politicalPower < PP_COSTS.puppetRefuseTribute
                  }
                  onClick={() => onPuppetSubjectAction('refuse_tribute')}
                  className={`border p-2.5 text-left text-xs transition-colors ${
                    !player.refusingTribute &&
                    player.politicalPower >= PP_COSTS.puppetRefuseTribute
                      ? 'cursor-pointer border-[#315575] bg-[#13283C] hover:border-[#F5D57A]'
                      : 'cursor-not-allowed border-[#1F3144] bg-[#0D1925] opacity-60'
                  }`}
                >
                  <span className="block font-semibold text-[#F6F3EC]">
                    {player.refusingTribute ? 'Tributi già sospesi' : 'Sospendi Tributi Coloniali'}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[#9BB4CA]">
                    +12 Autonomia · +1 Fab. Civile · +0.25/g
                  </span>
                  <span className="mt-1 block font-mono text-[11px] text-[#E5C068]">
                    {PP_COSTS.puppetRefuseTribute} PP
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="puppet-action-raise-militia"
                  disabled={player.politicalPower < PP_COSTS.puppetRaiseMilitia}
                  onClick={() => onPuppetSubjectAction('raise_liberation_militia')}
                  className={`border p-2.5 text-left text-xs transition-colors ${
                    player.politicalPower >= PP_COSTS.puppetRaiseMilitia
                      ? 'cursor-pointer border-[#315575] bg-[#13283C] hover:border-[#7DD3FC]'
                      : 'cursor-not-allowed border-[#1F3144] bg-[#0D1925] opacity-60'
                  }`}
                >
                  <span className="block font-semibold text-[#F6F3EC]">
                    Milizie Patriottiche Clandestine
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[#9BB4CA]">
                    +2 Divisioni nella capitale · +10 Autonomia
                  </span>
                  <span className="mt-1 block font-mono text-[11px] text-[#E5C068]">
                    {PP_COSTS.puppetRaiseMilitia} PP
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="puppet-action-request-independence"
                  disabled={
                    !canPuppetRequestPeacefulIndependence(player) ||
                    player.politicalPower < PP_COSTS.puppetRequestIndependence
                  }
                  onClick={() => onPuppetSubjectAction('request_independence')}
                  className={`border p-2.5 text-left text-xs transition-colors ${
                    canPuppetRequestPeacefulIndependence(player) &&
                    player.politicalPower >= PP_COSTS.puppetRequestIndependence
                      ? 'cursor-pointer border-[#34D399] bg-[#123329] hover:bg-[#174235]'
                      : 'cursor-not-allowed border-[#1F3144] bg-[#0D1925] opacity-60'
                  }`}
                >
                  <span className="block font-semibold text-[#A7F3D0]">
                    Proclama Indipendenza Pacifica
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[#9BB4CA]">
                    Richiede ≥{INDEPENDENCE_AUTONOMY_THRESHOLD} Autonomia
                  </span>
                  <span className="mt-1 block font-mono text-[11px] text-[#E5C068]">
                    {PP_COSTS.puppetRequestIndependence} PP
                  </span>
                </button>
              </div>

              <button
                type="button"
                data-testid="puppet-action-war-of-liberation"
                onClick={() => onPuppetSubjectAction('war_of_liberation')}
                className="mt-2.5 flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-2 border border-[#F87171] bg-[#7F1D1D] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#991B1B]"
              >
                <Swords className="h-3.5 w-3.5" />
                <span>Insurrezione Armata — Dichiara Guerra di Liberazione (+3 Div.)</span>
              </button>
            </div>
          )}

          {/* OVERLORD PLAYER: Owned Puppet States & Protectorates Management */}
          {ownedPuppets.length > 0 && onOverlordPuppetAction && (
            <div
              data-testid="overlord-puppets-panel"
              className="border border-[#385270] bg-[#101C2B] p-4"
            >
              <div className="flex items-baseline justify-between gap-2 border-b border-[#223449] pb-2">
                <div className="flex items-center gap-1.5">
                  <Crown className="h-4 w-4 text-[#E5C068]" />
                  <h3 className="font-serif text-base font-semibold text-[#F6F3EC]">
                    Stati Fantoccio &amp; Protettorati ({ownedPuppets.length})
                  </h3>
                </div>
                <span className="font-mono text-[10.5px] text-[#94A5B8]">
                  Gestione Imperiale &amp; Autonomia
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {ownedPuppets.map((pup) => {
                  const score = getEffectiveAutonomyScore(pup);
                  const tier = getAutonomyTierSpec(score);
                  const canAnnex = canOverlordAnnexPuppet(player, pup);
                  return (
                    <div
                      key={pup.slug}
                      data-testid={`overlord-puppet-card-${pup.slug}`}
                      className="border border-[#223449] bg-[#0B141F] p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-semibold text-[#F6F3EC]">{pup.name}</span>
                          <span className="ml-2 font-mono text-[10.5px]" style={{ color: tier.color }}>
                            {tier.label}
                          </span>
                          {pup.refusingTribute && (
                            <span className="ml-2 font-mono text-[10px] text-[#FCA5A5]">
                              · Tributi rifiutati
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-[#7DD3FC] tabular-nums">
                          Autonomia {score}/100 · {pup.divisions} div.
                        </span>
                      </div>

                      <div className="mt-1.5 h-1.5 w-full bg-[#152232]">
                        <div
                          className="h-full"
                          style={{ width: `${score}%`, backgroundColor: tier.color }}
                        />
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          disabled={player.politicalPower < PP_COSTS.overlordDemandTribute}
                          onClick={() => onOverlordPuppetAction(pup.slug, 'demand_tribute')}
                          className={`min-h-[28px] border px-2 text-[10.5px] font-medium ${
                            player.politicalPower >= PP_COSTS.overlordDemandTribute
                              ? 'cursor-pointer border-[#39506B] bg-[#162435] text-[#DCE4EE] hover:border-[#C89B3C]'
                              : 'cursor-not-allowed border-[#1F2C3B] bg-[#101822] text-[#5F6F82]'
                          }`}
                        >
                          Tributi +2 Fab. ({PP_COSTS.overlordDemandTribute} PP)
                        </button>
                        <button
                          type="button"
                          disabled={
                            pup.divisions < 2 ||
                            player.politicalPower < PP_COSTS.overlordLevyDivisions
                          }
                          onClick={() => onOverlordPuppetAction(pup.slug, 'levy_divisions')}
                          className={`min-h-[28px] border px-2 text-[10.5px] font-medium ${
                            pup.divisions >= 2 &&
                            player.politicalPower >= PP_COSTS.overlordLevyDivisions
                              ? 'cursor-pointer border-[#39506B] bg-[#162435] text-[#DCE4EE] hover:border-[#C89B3C]'
                              : 'cursor-not-allowed border-[#1F2C3B] bg-[#101822] text-[#5F6F82]'
                          }`}
                        >
                          Leva +2 Div. ({PP_COSTS.overlordLevyDivisions} PP)
                        </button>
                        <button
                          type="button"
                          disabled={player.politicalPower < PP_COSTS.overlordReduceAutonomy}
                          onClick={() => onOverlordPuppetAction(pup.slug, 'reduce_autonomy')}
                          className={`min-h-[28px] border px-2 text-[10.5px] font-medium ${
                            player.politicalPower >= PP_COSTS.overlordReduceAutonomy
                              ? 'cursor-pointer border-[#39506B] bg-[#162435] text-[#F5D57A] hover:border-[#E5C068]'
                              : 'cursor-not-allowed border-[#1F2C3B] bg-[#101822] text-[#5F6F82]'
                          }`}
                        >
                          Centralizza -18 ({PP_COSTS.overlordReduceAutonomy} PP)
                        </button>
                        <button
                          type="button"
                          disabled={player.politicalPower < PP_COSTS.overlordGrantAutonomy}
                          onClick={() => onOverlordPuppetAction(pup.slug, 'grant_autonomy')}
                          className={`min-h-[28px] border px-2 text-[10.5px] font-medium ${
                            player.politicalPower >= PP_COSTS.overlordGrantAutonomy
                              ? 'cursor-pointer border-[#2D5A4B] bg-[#112A23] text-[#A7F3D0] hover:border-[#34D399]'
                              : 'cursor-not-allowed border-[#1F2C3B] bg-[#101822] text-[#5F6F82]'
                          }`}
                        >
                          Autonomia +18 ({PP_COSTS.overlordGrantAutonomy} PP)
                        </button>
                        <button
                          type="button"
                          disabled={
                            pup.rulingIdeology === player.rulingIdeology ||
                            player.politicalPower < PP_COSTS.overlordAlignIdeology
                          }
                          onClick={() => onOverlordPuppetAction(pup.slug, 'align_ideology')}
                          className={`min-h-[28px] border px-2 text-[10.5px] font-medium ${
                            pup.rulingIdeology !== player.rulingIdeology &&
                            player.politicalPower >= PP_COSTS.overlordAlignIdeology
                              ? 'cursor-pointer border-[#39506B] bg-[#162435] text-[#DCE4EE] hover:border-[#7DD3FC]'
                              : 'cursor-not-allowed border-[#1F2C3B] bg-[#101822] text-[#5F6F82]'
                          }`}
                        >
                          Allinea Ideologia ({PP_COSTS.overlordAlignIdeology} PP)
                        </button>
                        <button
                          type="button"
                          disabled={
                            !canAnnex || player.politicalPower < PP_COSTS.overlordAnnexPuppet
                          }
                          title={`Richiede autonomia ≤${ANNEX_PUPPET_AUTONOMY_THRESHOLD} e ${PP_COSTS.overlordAnnexPuppet} PP`}
                          onClick={() => onOverlordPuppetAction(pup.slug, 'annex_puppet')}
                          className={`min-h-[28px] border px-2 text-[10.5px] font-semibold ${
                            canAnnex && player.politicalPower >= PP_COSTS.overlordAnnexPuppet
                              ? 'cursor-pointer border-[#DFB963] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                              : 'cursor-not-allowed border-[#1F2C3B] bg-[#101822] text-[#5F6F82]'
                          }`}
                        >
                          Annetti ≤{ANNEX_PUPPET_AUTONOMY_THRESHOLD} ({PP_COSTS.overlordAnnexPuppet} PP)
                        </button>
                        <button
                          type="button"
                          disabled={player.politicalPower < PP_COSTS.overlordReleasePuppet}
                          onClick={() => onOverlordPuppetAction(pup.slug, 'release_puppet')}
                          className={`min-h-[28px] border px-2 text-[10.5px] font-medium ${
                            player.politicalPower >= PP_COSTS.overlordReleasePuppet
                              ? 'cursor-pointer border-[#315575] bg-[#132436] text-[#93C5FD] hover:border-[#7DD3FC]'
                              : 'cursor-not-allowed border-[#1F2C3B] bg-[#101822] text-[#5F6F82]'
                          }`}
                        >
                          <Shield className="mr-1 inline h-3 w-3" />
                          Libera ({PP_COSTS.overlordReleasePuppet} PP)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active Sub-Ideology Banner & Modifiers */}
          <div className="border border-[#C89B3C]/60 bg-[#131E2C] p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 shrink-0"
                    style={{ backgroundColor: currentSub.color }}
                  />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E5C068]">
                    {MACRO_GROUP_META[currentSub.macroGroup].label} · Dottrina di Stato
                  </span>
                </div>
                <h3 className="mt-1 font-serif text-lg font-semibold text-[#F6F3EC]">
                  {currentSub.name}
                </h3>
                <p className="mt-1 text-xs text-[#B6C4D4]">{currentSub.summary}</p>
                <p className="mt-1 text-[11px] text-[#8E9FAD]">
                  Esponenti storici: {currentSub.keyExponents}
                </p>
              </div>
              <span className="shrink-0 font-mono text-xs text-[#F5D57A] tabular-nums">
                PP: {Math.floor(player.politicalPower)}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#243447] pt-2.5 text-[11px] sm:grid-cols-4">
              <div>
                <span className="block text-[#8293A6]">Giustificazione</span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    currentSub.warJustifyDaysDelta <= 0 ? 'text-[#34D399]' : 'text-[#FCA5A5]'
                  }`}
                >
                  {currentSub.warJustifyDaysDelta > 0 ? '+' : ''}
                  {currentSub.warJustifyDaysDelta}g
                </span>
              </div>
              <div>
                <span className="block text-[#8293A6]">Arruolabili</span>
                <span className="font-mono font-semibold text-[#7DD3FC] tabular-nums">
                  {currentSub.recruitableBonus >= 0 ? '+' : ''}
                  {(currentSub.recruitableBonus * 100).toFixed(1)}%
                </span>
              </div>
              <div>
                <span className="block text-[#8293A6]">Ricerca</span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    currentSub.researchSpeedBonus >= 0 ? 'text-[#34D399]' : 'text-[#FCA5A5]'
                  }`}
                >
                  {currentSub.researchSpeedBonus >= 0 ? '+' : ''}
                  {Math.round(currentSub.researchSpeedBonus * 100)}%
                </span>
              </div>
              <div>
                <span className="block text-[#8293A6]">PP / giorno</span>
                <span className="font-mono font-semibold text-[#F5D57A] tabular-nums">
                  +{dailyPp.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* 42 Sub-Ideologies Selector (Comunismo, Fascismo, Nazismo, Democrazia, Teologismo, Altre) */}
          <div className="border border-[#233245] bg-[#111A26] p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#223041] pb-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#E5C068]" />
                <h3 className="font-serif text-base font-semibold text-[#F6F3EC]">
                  Tutte le Dottrine &amp; Sotto-Ideologie ({SUB_IDEOLOGIES.length} Varianti)
                </h3>
              </div>
              <span className="font-mono text-[11px] text-[#9EB0C3]">
                Proclama: {ADOPT_SUB_IDEOLOGY_PP_COST} PP
              </span>
            </div>

            {/* 6 Macro-Group Tabs */}
            <div
              role="tablist"
              aria-label="Macro-categorie ideologiche"
              className="mt-3 flex flex-wrap gap-1.5"
            >
              {MACRO_GROUP_ORDER.map((group) => {
                const meta = MACRO_GROUP_META[group];
                const count = getSubIdeologiesByMacroGroup(group).length;
                const active = activeMacroTab === group;
                return (
                  <button
                    key={group}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveMacroTab(group)}
                    className={`inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      active
                        ? 'border-[#DFB963] bg-[#C89B3C] text-[#0C1219]'
                        : 'border-[#27384C] bg-[#141F2D] text-[#C8D4E2] hover:border-[#5D7592] hover:text-white'
                    }`}
                  >
                    <span
                      className="inline-block h-2 w-2 shrink-0"
                      style={{ backgroundColor: active ? '#0C1219' : meta.color }}
                    />
                    <span>{meta.shortLabel}</span>
                    <span className="font-mono text-[10px] opacity-80">({count})</span>
                  </button>
                );
              })}
            </div>

            <p className="mt-2 text-[11px] text-[#8E9FAD]">{activeMacroMeta.description}</p>

            {/* Sub-Ideologies Cards for Active Macro Tab */}
            <div className="mt-2.5 max-h-[330px] space-y-2 overflow-y-auto pr-1">
              {visibleSubIdeologies.map((spec) => {
                const isActive = player.subIdeology === spec.id;
                const canAdopt = !isActive && player.politicalPower >= ADOPT_SUB_IDEOLOGY_PP_COST;
                return (
                  <div
                    key={spec.id}
                    className={`flex flex-wrap items-start justify-between gap-2.5 border p-2.5 text-xs ${
                      isActive
                        ? 'border-[#C89B3C] bg-[#1C2A3B]'
                        : 'border-[#1E2D3E] bg-[#0D151F]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-2.5 w-2.5 shrink-0"
                          style={{ backgroundColor: spec.color }}
                        />
                        <span className="font-semibold text-[#F6F3EC]">{spec.name}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#A8B6C6]">{spec.summary}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-mono text-[10px] text-[#94A5B8] tabular-nums">
                        <span>
                          Giust.:{' '}
                          <strong
                            className={
                              spec.warJustifyDaysDelta <= 0 ? 'text-[#34D399]' : 'text-[#FCA5A5]'
                            }
                          >
                            {spec.warJustifyDaysDelta > 0 ? '+' : ''}
                            {spec.warJustifyDaysDelta}g
                          </strong>
                        </span>
                        <span>
                          Leva:{' '}
                          <strong className="text-[#7DD3FC]">
                            {spec.recruitableBonus >= 0 ? '+' : ''}
                            {(spec.recruitableBonus * 100).toFixed(1)}%
                          </strong>
                        </span>
                        <span>
                          Ricerca:{' '}
                          <strong
                            className={
                              spec.researchSpeedBonus >= 0 ? 'text-[#34D399]' : 'text-[#FCA5A5]'
                            }
                          >
                            {spec.researchSpeedBonus >= 0 ? '+' : ''}
                            {Math.round(spec.researchSpeedBonus * 100)}%
                          </strong>
                        </span>
                        <span>
                          Att.:{' '}
                          <strong className="text-[#F5D57A]">
                            {spec.militaryAttackBonus >= 0 ? '+' : ''}
                            {Math.round(spec.militaryAttackBonus * 100)}%
                          </strong>
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#34D399]">
                          <Check className="h-3.5 w-3.5" />
                          Attiva
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!canAdopt}
                          onClick={() => onAdoptSubIdeology(spec.id)}
                          className={`inline-flex min-h-[32px] items-center gap-1 border px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                            canAdopt
                              ? 'cursor-pointer border-[#DFB963] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                              : 'cursor-not-allowed border-[#243447] bg-[#141E2B] text-[#6B7B8E]'
                          }`}
                        >
                          Adotta ({ADOPT_SUB_IDEOLOGY_PP_COST} PP)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Political Consensus Distribution & Executive Actions */}
          <div className="flex flex-col border border-[#233245] bg-[#111A26] p-4">
            <div className="flex items-baseline justify-between gap-2 border-b border-[#223041] pb-2">
              <h3 className="font-serif text-base font-semibold text-[#F6F3EC]">
                Consenso Popolare per Corrente
              </h3>
            </div>

            <div className="mt-3">
              <div className="flex h-3.5 w-full overflow-hidden border border-[#263649] bg-[#0A111A]">
                {ideologyEntries.map(([fam, pct]) => (
                  <div
                    key={fam}
                    title={`${IDEOLOGY_FAMILY_LABELS[fam]}: ${pct.toFixed(1)}%`}
                    style={{
                      width: `${pct}%`,
                      backgroundColor: IDEOLOGY_COLORS[fam],
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="mt-3 divide-y divide-[#1D2A3A] border border-[#1E2C3C] bg-[#0D151F]">
              {ideologyEntries.map(([fam, pct]) => {
                const isRuling = fam === player.rulingIdeology;
                const canTransition =
                  !isRuling && pct >= 50 && player.politicalPower >= PP_COSTS.regimeTransition;
                return (
                  <div
                    key={fam}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="inline-block h-2.5 w-2.5 shrink-0"
                        style={{ backgroundColor: IDEOLOGY_COLORS[fam] }}
                      />
                      <span className="truncate font-medium text-[#EEF1F5]">
                        {IDEOLOGY_FAMILY_LABELS[fam]}
                      </span>
                      {isRuling && (
                        <span className="font-mono text-[10px] text-[#E5C068]">· Al Governo</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-[#F6F3EC] tabular-nums">
                        {pct.toFixed(1)}%
                      </span>
                      <button
                        type="button"
                        disabled={player.politicalPower < PP_COSTS.boostIdeology}
                        onClick={() => onPoliticalAction('boost_ideology', fam)}
                        className={`min-h-[28px] border px-2 text-[11px] font-medium whitespace-nowrap transition-colors ${
                          player.politicalPower >= PP_COSTS.boostIdeology
                            ? 'cursor-pointer border-[#39506B] bg-[#182534] text-[#DCE4EE] hover:border-[#C89B3C]'
                            : 'cursor-not-allowed border-[#223041] bg-[#131C26] text-[#5F6F82]'
                        }`}
                      >
                        Sostieni (+12% · {PP_COSTS.boostIdeology} PP)
                      </button>
                      {!isRuling && (
                        <button
                          type="button"
                          disabled={!canTransition}
                          onClick={() => onPoliticalAction('regime_transition', fam)}
                          title={`Richiede ≥ 50% consenso e ${PP_COSTS.regimeTransition} PP`}
                          className={`min-h-[28px] border px-2 text-[11px] font-medium whitespace-nowrap transition-colors ${
                            canTransition
                              ? 'cursor-pointer border-[#DFB963] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                              : 'cursor-not-allowed border-[#223041] bg-[#131C26] text-[#5F6F82]'
                          }`}
                        >
                          Svolta ({PP_COSTS.regimeTransition} PP)
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                disabled={player.politicalPower < PP_COSTS.propagandaRuling}
                onClick={() => onPoliticalAction('propaganda_ruling')}
                className={`border p-2.5 text-left text-xs transition-colors ${
                  player.politicalPower >= PP_COSTS.propagandaRuling
                    ? 'cursor-pointer border-[#31455C] bg-[#152231] hover:border-[#C89B3C]'
                    : 'cursor-not-allowed border-[#202D3C] bg-[#101822] opacity-60'
                }`}
              >
                <span className="block font-semibold text-[#F6F3EC]">Propaganda Governo</span>
                <span className="mt-0.5 block text-[11px] text-[#9FB0C2]">
                  +9% consenso · +3% stabilità
                </span>
                <span className="mt-1 block font-mono text-[11px] text-[#E5C068]">
                  {PP_COSTS.propagandaRuling} PP
                </span>
              </button>

              <button
                type="button"
                disabled={player.politicalPower < PP_COSTS.stabilizeCountry}
                onClick={() => onPoliticalAction('stabilize_country')}
                className={`border p-2.5 text-left text-xs transition-colors ${
                  player.politicalPower >= PP_COSTS.stabilizeCountry
                    ? 'cursor-pointer border-[#31455C] bg-[#152231] hover:border-[#C89B3C]'
                    : 'cursor-not-allowed border-[#202D3C] bg-[#101822] opacity-60'
                }`}
              >
                <span className="block font-semibold text-[#F6F3EC]">Coesione Sociale</span>
                <span className="mt-0.5 block text-[11px] text-[#9FB0C2]">
                  +11% Stabilità nazionale
                </span>
                <span className="mt-1 block font-mono text-[11px] text-[#E5C068]">
                  {PP_COSTS.stabilizeCountry} PP
                </span>
              </button>

              <button
                type="button"
                disabled={player.politicalPower < PP_COSTS.warPropaganda}
                onClick={() => onPoliticalAction('war_propaganda')}
                className={`border p-2.5 text-left text-xs transition-colors ${
                  player.politicalPower >= PP_COSTS.warPropaganda
                    ? 'cursor-pointer border-[#31455C] bg-[#152231] hover:border-[#C89B3C]'
                    : 'cursor-not-allowed border-[#202D3C] bg-[#101822] opacity-60'
                }`}
              >
                <span className="block font-semibold text-[#F6F3EC]">Discorso Bellico</span>
                <span className="mt-0.5 block text-[11px] text-[#9FB0C2]">
                  +12% Supporto Bellico
                </span>
                <span className="mt-1 block font-mono text-[11px] text-[#E5C068]">
                  {PP_COSTS.warPropaganda} PP
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Conscription Laws (% Recruitable Manpower) & Recruitment */}
        <div className="flex flex-col border border-[#233245] bg-[#111A26] p-4">
          <div className="flex items-baseline justify-between gap-2 border-b border-[#223041] pb-2.5">
            <h3 className="font-serif text-lg font-semibold text-[#F6F3EC]">
              Percentuale Uomini Arruolabili &amp; Leva
            </h3>
            <span className="font-mono text-xs text-[#7DD3FC] tabular-nums">
              Target {(mp.targetRate * 100).toFixed(1)}% · Attuale {(mp.mobilizedRate * 100).toFixed(2)}%
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 border border-[#1E2C3C] bg-[#0D151F] p-3 text-xs sm:grid-cols-4">
            <div>
              <span className="block text-[10px] uppercase text-[#8293A6]">Popolazione</span>
              <span className="font-mono text-sm font-semibold text-[#EEF1F5] tabular-nums">
                {formatManpower(player.population)}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase text-[#8293A6]">Mobilitati</span>
              <span className="font-mono text-sm font-semibold text-[#EEF1F5] tabular-nums">
                {formatManpower(mp.mobilizedPool)}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase text-[#8293A6]">In Divisioni</span>
              <span className="font-mono text-sm font-semibold text-[#EEF1F5] tabular-nums">
                {formatManpower(mp.deployedManpower)}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase text-[#8293A6]">Disponibili</span>
              <span className="font-mono text-sm font-semibold text-[#7DD3FC] tabular-nums">
                {formatManpower(mp.availableManpower)}
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-[#26374B] bg-[#152231] px-3 py-2.5 text-xs">
            <div>
              <span className="font-semibold text-[#F6F3EC]">
                Recluta Nuova Divisione ({player.divisions} attive)
              </span>
              <span className="block text-[11px] text-[#9FB0C2]">
                Costo: {formatManpower(DIVISION_MANPOWER_COST)} arruolabili ·{' '}
                {PP_COSTS.recruitDivision} PP
              </span>
            </div>
            <button
              type="button"
              disabled={!canRecruit}
              onClick={onRecruitDivision}
              className={`inline-flex min-h-[36px] items-center gap-1.5 px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                canRecruit
                  ? 'cursor-pointer border border-[#DFB963] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                  : 'cursor-not-allowed border border-[#243447] bg-[#16202D] text-[#6B7B8E]'
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
              Recluta +1 Divisione
            </button>
          </div>

          <div className="mt-3 flex-1 space-y-2">
            {CONSCRIPTION_LAWS.map((law) => {
              const isCurrent = player.conscriptionLaw === law.id;
              const check = canChangeConscriptionLaw(campaign, law.id);
              return (
                <div
                  key={law.id}
                  className={`flex flex-wrap items-center justify-between gap-2 border px-3 py-2 text-xs ${
                    isCurrent
                      ? 'border-[#C89B3C] bg-[#1E2B3D]'
                      : 'border-[#1E2C3C] bg-[#0D151F]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-[#7DD3FC] tabular-nums">
                        {(law.rate * 100).toFixed(1)}%
                      </span>
                      <span className="font-semibold text-[#F2F5F8]">{law.label}</span>
                      {law.factoryOutputModifier !== 0 && (
                        <span className="font-mono text-[10px] text-[#FCA5A5]">
                          {law.factoryOutputModifier > 0 ? '+' : ''}
                          {Math.round(law.factoryOutputModifier * 100)}% fab.
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#95A6B8]">{law.description}</p>
                    {!isCurrent && !check.allowed && check.reason && (
                      <p className="mt-0.5 text-[10px] text-[#E5C068]">{check.reason}</p>
                    )}
                  </div>

                  <div className="shrink-0">
                    {isCurrent ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#34D399]">
                        <Check className="h-3.5 w-3.5" />
                        Attiva
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!check.allowed}
                        onClick={() => onChangeConscriptionLaw(law.id)}
                        className={`inline-flex min-h-[34px] items-center gap-1 border px-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          check.allowed
                            ? 'cursor-pointer border-[#DFB963] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                            : 'cursor-not-allowed border-[#243447] bg-[#141E2B] text-[#6B7B8E]'
                        }`}
                      >
                        {!check.allowed && <Lock className="h-3 w-3" />}
                        Adotta ({law.ppCost} PP)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
