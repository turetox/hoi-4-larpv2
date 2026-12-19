import { Check, Coins, Crown, Flag, Gavel, Shield, Sparkles } from 'lucide-react';
import { CampaignState, TERRAIN_LABELS } from '../../game/gameTypes';
import { getProvinceTokenCostForClaimant } from '../../game/gameEngine';

interface PeaceConferenceModalProps {
  campaign: CampaignState;
  onToggleProvince: (provinceId: string) => void;
  onClaimAllNation: (targetNationSlug: string) => void;
  onTogglePuppet: (targetNationSlug: string) => void;
  onToggleReparations: (targetNationSlug: string) => void;
  onNextRound: () => void;
  onFinalizeTreaty: () => void;
}

export function PeaceConferenceModal({
  campaign,
  onToggleProvince,
  onClaimAllNation,
  onTogglePuppet,
  onToggleReparations,
  onNextRound,
  onFinalizeTreaty,
}: PeaceConferenceModalProps) {
  const conf = campaign.peaceConference;
  if (!conf) return null;

  const playerPart = conf.winners.find((w) => w.isPlayer);
  const hasCpuWinners = conf.winners.some((w) => !w.isPlayer);
  const cpuHasTokens = conf.winners.some((w) => !w.isPlayer && w.remainingTokens >= 16);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="peace-conference-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060B11]/90 p-3 sm:p-5"
    >
      <div className="flex max-h-[92vh] w-full max-w-[1120px] flex-col border border-[#C89B3C] bg-[#0E1621] text-[#EEF1F5] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#26374B] bg-[#121D2B] px-5 py-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#E5C068]">
              <Gavel className="h-4 w-4" />
              <span>Conferenza di Pace · Turno {conf.round}</span>
            </div>
            <h2
              id="peace-conference-title"
              className="mt-0.5 font-serif text-2xl font-semibold text-[#F6F3EC] sm:text-3xl"
            >
              {conf.treatyTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#9BB0C4]">
              Ripartisci gli appezzamenti delle potenze sconfitte spendendo i Token ottenuti dal tuo
              contributo bellico. Le province che hai occupato militarmente costano il 25% in meno.
            </p>
          </div>

          {playerPart && (
            <div className="border border-[#C89B3C] bg-[#1D1910] px-4 py-2.5 text-right">
              <span className="block text-[10px] uppercase tracking-wider text-[#C9B37D]">
                I tuoi Token Conferenza ({playerPart.contributionPct}% contrib.)
              </span>
              <div className="mt-0.5 flex items-center justify-end gap-2 font-mono text-2xl font-bold text-[#F5D57A] tabular-nums">
                <Coins className="h-5 w-5 text-[#E5C068]" />
                <span>
                  {playerPart.remainingTokens}{' '}
                  <span className="text-sm font-normal text-[#9FB0C2]">
                    / {playerPart.totalTokens}
                  </span>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* War Contribution Distribution Strip */}
        <div className="border-b border-[#223244] bg-[#0B121B] px-5 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold uppercase tracking-wider text-[#8EA2B6]">
              Contributo Bellico &amp; Token delle Potenze Vincitrici
            </span>
            <span className="text-[11px] text-[#7D91A6]">
              Calcolato su province occupate, punti vittoria e perdite inflitte
            </span>
          </div>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {conf.winners.map((w) => {
              const nation = campaign.nations[w.slug];
              return (
                <div
                  key={w.slug}
                  className={`flex items-center justify-between gap-3 border px-3 py-2 text-xs ${
                    w.isPlayer
                      ? 'border-[#C89B3C] bg-[#1A212C]'
                      : 'border-[#253548] bg-[#111A25]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block h-2.5 w-2.5 shrink-0"
                        style={{ backgroundColor: nation?.mapColor ?? '#C89B3C' }}
                      />
                      <span className="truncate font-semibold text-[#F6F3EC]">
                        {w.name} {w.isPlayer ? '(Tu)' : '(Alleato CPU)'}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full bg-[#090F17]">
                      <div
                        className={`h-full ${w.isPlayer ? 'bg-[#E5C068]' : 'bg-[#60A5FA]'}`}
                        style={{ width: `${w.contributionPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="shrink-0 text-right font-mono tabular-nums">
                    <span className="block text-sm font-semibold text-[#F5D57A]">
                      {w.contributionPct}%
                    </span>
                    <span className="block text-[11px] text-[#9FB0C2]">
                      {w.remainingTokens}/{w.totalTokens} tok
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Body: Left Defeated Territories | Right Treaty Clauses */}
        <div className="grid min-h-0 flex-1 grid-cols-1 divide-y divide-[#233447] overflow-hidden lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Defeated Nations & Claimable Provinces */}
          <div className="overflow-y-auto p-4 sm:p-5 lg:col-span-8 space-y-5">
            {conf.losers.map((loserSlug) => {
              const loser = campaign.nations[loserSlug];
              const loserProvs = Object.values(campaign.provinces)
                .filter((p) => p.ownerSlug === loserSlug)
                .sort((a, b) => b.victoryPoints - a.victoryPoints);

              const puppetDemand = conf.demands.find(
                (d) => d.type === 'puppet_nation' && d.targetNationSlug === loserSlug
              );
              const repDemand = conf.demands.find(
                (d) =>
                  d.type === 'war_reparations' &&
                  d.targetNationSlug === loserSlug &&
                  d.claimantSlug === campaign.playerSlug
              );

              return (
                <section
                  key={loserSlug}
                  className="border border-[#2A3B4F] bg-[#111A25] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#223244] pb-3">
                    <div>
                      <h3 className="flex items-center gap-2 font-serif text-xl font-semibold text-[#F6F3EC]">
                        <Flag className="h-4 w-4 text-[#F87171]" />
                        {loser?.name ?? loserSlug}
                        <span className="font-mono text-xs font-normal text-[#94A5B8]">
                          ({loserProvs.length} appezzamenti)
                        </span>
                      </h3>
                      <p className="text-[11px] text-[#8E9FAD]">
                        Scegli quali appezzamenti di terreno annettere oppure instaura un governo
                        fantoccio sui territori residui.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onClaimAllNation(loserSlug)}
                        className="min-h-[34px] cursor-pointer border border-[#C89B3C] bg-[#211C10] px-2.5 py-1 text-[11px] font-semibold text-[#F5D57A] hover:bg-[#2F2715]"
                      >
                        Rivendica Tutto il Possibile
                      </button>
                      <button
                        type="button"
                        disabled={!puppetDemand && (playerPart?.remainingTokens ?? 0) < 45}
                        onClick={() => onTogglePuppet(loserSlug)}
                        className={`inline-flex min-h-[34px] items-center gap-1 border px-2.5 py-1 text-[11px] font-medium ${
                          puppetDemand?.claimantSlug === campaign.playerSlug
                            ? 'cursor-pointer border-[#38BDF8] bg-[#122D3D] text-[#7DD3FC]'
                            : (playerPart?.remainingTokens ?? 0) >= 45 && !puppetDemand
                              ? 'cursor-pointer border-[#344A61] bg-[#162332] text-[#DCE4EE] hover:border-[#38BDF8]'
                              : 'cursor-not-allowed border-[#223041] bg-[#101822] text-[#64748B]'
                        }`}
                      >
                        <Crown className="h-3.5 w-3.5" />
                        {puppetDemand ? 'Fantoccio Richiesto' : 'Fantoccio (45 tok)'}
                      </button>
                      <button
                        type="button"
                        disabled={!repDemand && (playerPart?.remainingTokens ?? 0) < 30}
                        onClick={() => onToggleReparations(loserSlug)}
                        className={`inline-flex min-h-[34px] items-center gap-1 border px-2.5 py-1 text-[11px] font-medium ${
                          repDemand
                            ? 'cursor-pointer border-[#34D399] bg-[#102E24] text-[#6EE7B7]'
                            : (playerPart?.remainingTokens ?? 0) >= 30
                              ? 'cursor-pointer border-[#344A61] bg-[#162332] text-[#DCE4EE] hover:border-[#34D399]'
                              : 'cursor-not-allowed border-[#223041] bg-[#101822] text-[#64748B]'
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {repDemand ? 'Riparazioni (+2 Fab)' : 'Riparazioni (30 tok)'}
                      </button>
                    </div>
                  </div>

                  {/* Province Tiles Grid */}
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {loserProvs.map((prov) => {
                      const existingDemand = conf.demands.find(
                        (d) => d.type === 'annex_province' && d.provinceId === prov.id
                      );
                      const claimedByPlayer = existingDemand?.claimantSlug === campaign.playerSlug;
                      const claimedByOther = existingDemand && !claimedByPlayer;
                      const cost = getProvinceTokenCostForClaimant(
                        conf,
                        prov.id,
                        campaign.playerSlug
                      );
                      const occupiedByPlayer =
                        conf.provinceCosts[prov.id]?.occupiedBySlug === campaign.playerSlug;
                      const canAfford = (playerPart?.remainingTokens ?? 0) >= cost;

                      return (
                        <button
                          key={prov.id}
                          type="button"
                          disabled={Boolean(claimedByOther) || (!claimedByPlayer && !canAfford)}
                          onClick={() => onToggleProvince(prov.id)}
                          className={`flex items-center justify-between gap-2 border px-3 py-2.5 text-left text-xs transition-colors ${
                            claimedByPlayer
                              ? 'cursor-pointer border-[#DFB963] bg-[#241E11] text-[#F6F3EC]'
                              : claimedByOther
                                ? 'cursor-not-allowed border-[#3B4C61] bg-[#16202C] text-[#94A5B8]'
                                : canAfford
                                  ? 'cursor-pointer border-[#25364A] bg-[#0D151F] text-[#DCE4EE] hover:border-[#C89B3C] hover:bg-[#14202F]'
                                  : 'cursor-not-allowed border-[#1C2836] bg-[#0B1119] text-[#607082]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              {claimedByPlayer && <Check className="h-3.5 w-3.5 shrink-0 text-[#E5C068]" />}
                              <span className="truncate font-semibold">
                                {prov.name}
                                {prov.isCapital ? ' ★' : ''}
                              </span>
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#8E9FAD]">
                              {TERRAIN_LABELS[prov.terrain]} · {prov.territoryValuePct}% val. ·{' '}
                              {prov.victoryPoints} PV
                              {occupiedByPlayer && (
                                <span className="ml-1.5 text-[#34D399]">· Occupata (-25%)</span>
                              )}
                            </div>
                          </div>

                          <div className="shrink-0 text-right font-mono tabular-nums">
                            {claimedByPlayer ? (
                              <span className="text-[11px] font-semibold text-[#F5D57A]">
                                Tua (-{existingDemand.tokenCost})
                              </span>
                            ) : claimedByOther ? (
                              <span className="text-[11px] text-[#7DD3FC]">
                                {campaign.nations[existingDemand.claimantSlug]?.name}
                              </span>
                            ) : (
                              <span className="text-xs font-semibold text-[#E5C068]">
                                {cost} tok
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Right Summary & Treaty Signature Column */}
          <aside className="flex flex-col justify-between bg-[#0B121B] p-4 sm:p-5 lg:col-span-4">
            <div className="min-h-0 flex-1 overflow-y-auto">
              <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9BB0C4]">
                <Shield className="h-4 w-4 text-[#C89B3C]" />
                Clausole del Trattato ({conf.demands.length})
              </h3>

              {conf.demands.length === 0 ? (
                <div className="mt-3 border border-[#1E2C3D] bg-[#101822] p-4 text-xs leading-relaxed text-[#8E9FAD]">
                  Nessun appezzamento rivendicato ancora. Seleziona una o più province a sinistra
                  spendendo i tuoi Token di contributo bellico.
                </div>
              ) : (
                <ul className="mt-3 space-y-1.5">
                  {conf.demands.map((d) => {
                    const claimant = campaign.nations[d.claimantSlug];
                    const isMine = d.claimantSlug === campaign.playerSlug;
                    return (
                      <li
                        key={d.id}
                        className="flex items-center justify-between gap-2 border border-[#213144] bg-[#111A25] px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="block truncate font-medium text-[#EEF1F5]">
                            {d.label}
                          </span>
                          <span className="text-[11px] text-[#8E9FAD]">
                            A: {claimant?.name ?? d.claimantSlug}
                            {isMine ? ' (Tu)' : ' (CPU)'}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] text-[#E5C068] tabular-nums">
                          -{d.tokenCost} tok
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="mt-4 space-y-2.5 border-t border-[#223244] pt-4">
              {hasCpuWinners && cpuHasTokens && (
                <button
                  type="button"
                  onClick={onNextRound}
                  className="min-h-[42px] w-full cursor-pointer border border-[#3B526E] bg-[#172434] px-4 py-2 text-xs font-semibold text-[#DCE6F2] hover:bg-[#203247]"
                >
                  Passa Turno (Fai scegliere agli Alleati CPU)
                </button>
              )}

              <button
                type="button"
                onClick={onFinalizeTreaty}
                className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 border border-[#DFB963] bg-[#C89B3C] px-4 py-2.5 text-sm font-semibold text-[#0C1219] transition-colors hover:bg-[#D9AE52]"
              >
                <Gavel className="h-4 w-4" />
                Firma {conf.treatyTitle}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
