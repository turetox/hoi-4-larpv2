import { useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  Crown,
  Flag,
  Handshake,
  MapPin,
  ShieldAlert,
  Swords,
  X,
} from 'lucide-react';
import { REGION_LABELS } from '../../data/types';
import {
  CampaignState,
  OverlordPuppetActionType,
  POSITIONING_LABELS,
  POWER_TIER_LABELS,
  PP_COSTS,
  PuppetSubjectActionType,
  UltimatumDemandType,
} from '../../game/gameTypes';
import {
  calculateUltimatumAcceptance,
  calculateWarJustification,
  formatManpower,
  getNationCoastalProvinces,
  isAtWarWith,
} from '../../game/gameEngine';
import {
  CLAIM_SOURCE_LABELS,
  getActiveClaimsAgainst,
} from '../../game/territorialClaims';
import {
  ANNEX_PUPPET_AUTONOMY_THRESHOLD,
  canOverlordAnnexPuppet,
  canPuppetRequestPeacefulIndependence,
  getAutonomyTierSpec,
  getEffectiveAutonomyScore,
  INDEPENDENCE_AUTONOMY_THRESHOLD,
} from '../../game/puppetSystem';
import { getTerritorialPositioning } from '../../game/worldGeoData';
import { getSubIdeologySpec, MACRO_GROUP_META } from '../../game/ideologySystem';
import { LeaderPortrait } from './LeaderPortrait';
import { NationFlag } from './NationFlag';

interface DiplomacyInspectorProps {
  campaign: CampaignState;
  targetSlug: string;
  onStartJustification: (targetSlug: string) => void;
  onDeclareWar: (targetSlug: string) => void;
  onSendUltimatum: (targetSlug: string, demandType: UltimatumDemandType) => void;
  onImproveRelations: (targetSlug: string) => void;
  onFabricateClaim?: (targetSlug: string) => void;
  onDemandClaims?: (targetSlug: string) => void;
  onCedeClaims?: (targetSlug: string) => void;
  onOverlordPuppetAction?: (puppetSlug: string, action: OverlordPuppetActionType) => void;
  onPuppetSubjectAction?: (action: PuppetSubjectActionType) => void;
  onOpenNavalAttack?: (targetSlug: string) => void;
  onClose: () => void;
}

const DEMAND_OPTIONS: { id: UltimatumDemandType; label: string; cost: number }[] = [
  { id: 'territorio', label: 'Cessione Territoriale', cost: PP_COSTS.ultimatumTerritorio },
  { id: 'cambio_regime', label: 'Cambio di Regime', cost: PP_COSTS.ultimatumCambioRegime },
  { id: 'annessione', label: 'Annessione Totale', cost: PP_COSTS.ultimatumAnnessione },
];

export function DiplomacyInspector({
  campaign,
  targetSlug,
  onStartJustification,
  onDeclareWar,
  onSendUltimatum,
  onImproveRelations,
  onFabricateClaim,
  onDemandClaims,
  onCedeClaims,
  onOverlordPuppetAction,
  onPuppetSubjectAction,
  onOpenNavalAttack,
  onClose,
}: DiplomacyInspectorProps) {
  const [demandType, setDemandType] = useState<UltimatumDemandType>('territorio');

  const player = campaign.nations[campaign.playerSlug];
  const target = campaign.nations[targetSlug];
  if (!target) return null;

  const isSelf = target.slug === player.slug;
  const atWar = isAtWarWith(campaign, player.slug, target.slug);
  const positioning = getTerritorialPositioning(player, target);
  const claimsAgainstTarget = isSelf
    ? []
    : getActiveClaimsAgainst(campaign.claims ?? [], campaign.provinces, player.slug, target.slug);
  const claimsFromTargetOnPlayer = isSelf
    ? []
    : getActiveClaimsAgainst(campaign.claims ?? [], campaign.provinces, target.slug, player.slug);
  const justEstimate = calculateWarJustification(player, target, claimsAgainstTarget.length);
  const activeJust = player.justificationsSent.find((j) => j.targetSlug === target.slug);
  const casusDays = player.casusBelliTargets[target.slug] ?? 0;
  const canDeclareNow =
    !isSelf &&
    !target.annexedBy &&
    !atWar &&
    (activeJust?.status === 'ready' || casusDays > 0);
  const isTargetOurPuppet = target.puppetOf === player.slug;
  const isTargetOurOverlord = player.puppetOf === target.slug;

  const ultimatumEst = calculateUltimatumAcceptance(
    player,
    target,
    demandType,
    campaign.difficulty ?? 'normale'
  );
  const pendingUlt = campaign.ultimatums.find(
    (u) => u.senderSlug === player.slug && u.targetSlug === target.slug && u.status === 'pending'
  );
  const demandCost = DEMAND_OPTIONS.find((d) => d.id === demandType)?.cost ?? PP_COSTS.ultimatumTerritorio;
  const targetCoastalCount = getNationCoastalProvinces(campaign.provinces, target.slug).length;

  return (
    <aside
      aria-label={`Diplomazia con ${target.name}`}
      className="flex h-full w-full flex-col overflow-y-auto border-l border-[#2B3B4E] bg-[#0F1722] text-[#EEF1F5] sm:w-[390px]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[#243447] p-4">
        <div className="flex min-w-0 items-start gap-2.5">
          <LeaderPortrait
            slug={target.slug}
            era={campaign.era}
            leaderName={target.leaderName}
            ideologyColor={getSubIdeologySpec(target.subIdeology).color}
            overlordSlug={target.puppetOf}
            size="compact"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] text-[#94A5B8]">
              <NationFlag
                flag={target.customFlag}
                slug={target.slug}
                isoCode={target.isoCode}
                era={campaign.era}
                size="xs"
                title={target.name}
              />
              <span>{target.isoCode}</span>
              <span aria-hidden="true">·</span>
              <span>{REGION_LABELS[target.region]}</span>
              <span aria-hidden="true">·</span>
              <span>{POWER_TIER_LABELS[target.powerTier]}</span>
            </div>
            <h2 className="mt-0.5 truncate font-serif text-xl font-semibold text-[#F6F3EC]">
              {target.name}
            </h2>
            <p className="truncate text-xs text-[#A8B6C6]">
              {target.stateTitle} · {target.leaderName}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi ispettore diplomatico"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#141E2B] text-[#CBD5E1] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-4 gap-2 border-b border-[#223041] bg-[#121C29] px-4 py-3 text-xs">
        <div>
          <span className="block text-[10px] uppercase text-[#8293A6]">Potenza</span>
          <span className="font-mono text-sm font-semibold text-[#E5C068] tabular-nums">
            {target.powerScore}/100
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase text-[#8293A6]">Divisioni</span>
          <span className="font-mono text-sm font-semibold text-[#EEF1F5] tabular-nums">
            {target.divisions}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase text-[#8293A6]">Marina</span>
          <span className="font-mono text-sm font-semibold text-[#7DD3FC] tabular-nums">
            {target.navalPower}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase text-[#8293A6]">Popolazione</span>
          <span className="font-mono text-sm font-semibold text-[#EEF1F5] tabular-nums">
            {formatManpower(target.population)}
          </span>
        </div>
      </div>

      {/* Real Regions -> Internal Tiles & Victory Points Breakdown */}
      {(() => {
        const ownedTiles = Object.values(campaign.provinces).filter(
          (p) => p.ownerSlug === target.slug
        );
        if (ownedTiles.length === 0) return null;
        const totalVp = ownedTiles.reduce((s, p) => s + p.victoryPoints, 0);

        const regionGroupsMap = new Map<
          string,
          {
            regionId: string;
            regionName: string;
            tileCount: number;
            totalVp: number;
            hasCapital: boolean;
            cities: string[];
          }
        >();

        for (const tile of ownedTiles) {
          const rKey = tile.regionId || tile.regionName || tile.id;
          const rName = tile.regionName || tile.name;
          const existing = regionGroupsMap.get(rKey);
          const tileCityNames =
            tile.cities && tile.cities.length > 0
              ? tile.cities.map((c) => c.name)
              : [];

          if (existing) {
            existing.tileCount += 1;
            existing.totalVp += tile.victoryPoints;
            if (tile.isCapital) existing.hasCapital = true;
            for (const cn of tileCityNames) {
              if (!existing.cities.includes(cn)) existing.cities.push(cn);
            }
          } else {
            regionGroupsMap.set(rKey, {
              regionId: rKey,
              regionName: rName,
              tileCount: 1,
              totalVp: tile.victoryPoints,
              hasCapital: Boolean(tile.isCapital),
              cities: [...tileCityNames],
            });
          }
        }

        const groupedRegions = Array.from(regionGroupsMap.values()).sort(
          (a, b) => Number(b.hasCapital) - Number(a.hasCapital) || b.totalVp - a.totalVp
        );

        return (
          <div
            data-testid="inspector-regions-breakdown"
            className="border-b border-[#223041] bg-[#0D151F] px-4 py-3 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold tracking-wider text-[#8BA0B6] uppercase">
                Regioni &amp; Punti Vittoria
              </span>
              <span className="font-mono text-[11px] text-[#F5D57A] tabular-nums">
                {totalVp} PV · {groupedRegions.length} reg. · {ownedTiles.length} tile
              </span>
            </div>
            <ul className="mt-2 space-y-1.5">
              {groupedRegions.slice(0, 6).map((reg) => {
                const citiesText = reg.cities.slice(0, 3).join(', ');
                return (
                  <li
                    key={reg.regionId}
                    className="flex items-baseline justify-between gap-2 text-[11px]"
                  >
                    <div className="min-w-0 truncate">
                      <span
                        className={
                          reg.hasCapital ? 'font-semibold text-[#FDE68A]' : 'font-medium text-[#DCE5F0]'
                        }
                      >
                        {reg.hasCapital ? '★ ' : ''}
                        {reg.regionName}
                      </span>
                      <span className="ml-1 font-mono text-[9.5px] text-[#7DD3FC]">
                        [{reg.tileCount} tile]
                      </span>
                      {citiesText && (
                        <span className="ml-1 text-[10px] text-[#8396AA]">({citiesText})</span>
                      )}
                    </div>
                    <span
                      className={`shrink-0 font-mono text-[11px] tabular-nums ${
                        reg.hasCapital ? 'font-bold text-[#F5D57A]' : 'text-[#A6B7C9]'
                      }`}
                    >
                      {reg.totalVp} PV
                    </span>
                  </li>
                );
              })}
            </ul>
            {groupedRegions.length > 6 && (
              <div className="mt-1 text-[10px] text-[#72879D]">
                +{groupedRegions.length - 6} altre regioni reali suddivise in tile
              </div>
            )}
          </div>
        );
      })()}

      {/* Ideology & Positioning */}
      <div className="border-b border-[#223041] px-4 py-3 text-xs space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#8E9FAD]">Dottrina &amp; Ideologia</span>
          <span className="flex items-center gap-1.5 font-medium text-[#EEF1F5]">
            <span
              className="inline-block h-2.5 w-2.5 shrink-0"
              style={{ backgroundColor: getSubIdeologySpec(target.subIdeology).color }}
            />
            <span className="truncate">
              {getSubIdeologySpec(target.subIdeology).name}
            </span>
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#8E9FAD]">Blocco ideologico</span>
          <span className="font-medium text-[#C8D4E2]">
            {MACRO_GROUP_META[getSubIdeologySpec(target.subIdeology).macroGroup].label}
          </span>
        </div>
        {(target.puppetOf || target.puppetOverlordName) && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#8E9FAD]">Stato Fantoccio di</span>
            <span className="font-semibold text-[#7DD3FC]">
              {(target.puppetOf && campaign.nations[target.puppetOf]?.name) ||
                target.puppetOverlordName ||
                target.puppetOf}
              {target.puppetOf && !campaign.nations[target.puppetOf] ? ' (fuori teatro)' : ''}
            </span>
          </div>
        )}
        {!isSelf && (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#8E9FAD]">Posizionamento</span>
              <span className="font-medium text-[#DCE4EE]">{POSITIONING_LABELS[positioning]}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#8E9FAD]">Relazioni con te</span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  target.relationsWithPlayer >= 20
                    ? 'text-[#34D399]'
                    : target.relationsWithPlayer <= -20
                      ? 'text-[#F87171]'
                      : 'text-[#CBD5E1]'
                }`}
              >
                {target.relationsWithPlayer > 0 ? '+' : ''}
                {target.relationsWithPlayer}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Status Notice if Self / Annexed / At War */}
      {isSelf ? (
        <div className="p-4 text-xs text-[#A5B4C5]">
          Questa è la tua nazione. Seleziona qualsiasi altra nazione sulla mappa per avviare
          giustificazioni di guerra, ultimatum o missioni diplomatiche.
        </div>
      ) : target.annexedBy ? (
        <div className="p-4 text-xs text-[#E5C068]">
          Territorio già annesso da{' '}
          <strong>{campaign.nations[target.annexedBy]?.name ?? target.annexedBy}</strong>.
        </div>
      ) : (
        <div className="flex flex-1 flex-col divide-y divide-[#223041]">
          {/* SECTION 0A: Partial-Region Territorial Claims (Historical, Focus Tree & Fabricated) */}
          <div data-testid="diplomacy-claims-section" className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#F6F3EC]">
                <MapPin className="h-4 w-4 text-[#F59E0B]" />
                Rivendicazioni Territoriali
              </h3>
              <span className="font-mono text-[11px] text-[#F5D57A] tabular-nums">
                {claimsAgainstTarget.length} attive
              </span>
            </div>

            {claimsAgainstTarget.length > 0 ? (
              <div className="mt-2 space-y-2">
                <p className="text-[11px] text-[#9FB2C6]">
                  Parti di regioni rivendicate da te su {target.name} (sconto -35% tempo e -30% PP
                  su Giustificazione di Guerra):
                </p>
                <ul className="space-y-1 border border-[#3B2E14] bg-[#16120A] p-2 text-[11px]">
                  {claimsAgainstTarget.map((claim) => {
                    const prov = campaign.provinces[claim.provinceId];
                    if (!prov) return null;
                    return (
                      <li
                        key={claim.id}
                        className="flex items-baseline justify-between gap-2 border-b border-[#2A2212] pb-1 last:border-b-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-[#FDE68A]">{prov.name}</span>
                          <span className="ml-1 text-[#9BAEC2]">
                            · {prov.regionName || prov.name}
                          </span>
                          <span className="block text-[10px] text-[#B8A582]">{claim.reason}</span>
                        </div>
                        <span className="shrink-0 font-mono text-[9.5px] text-[#F59E0B]">
                          {CLAIM_SOURCE_LABELS[claim.source]}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {!atWar && onDemandClaims && (
                  <button
                    type="button"
                    data-testid="demand-claimed-territories-btn"
                    disabled={player.politicalPower < PP_COSTS.demandClaimedTerritories}
                    onClick={() => onDemandClaims(target.slug)}
                    className={`min-h-[38px] w-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      player.politicalPower >= PP_COSTS.demandClaimedTerritories
                        ? 'cursor-pointer border border-[#F59E0B] bg-[#B45309] text-white hover:bg-[#D97706]'
                        : 'cursor-not-allowed border border-[#243447] bg-[#16202D] text-[#6B7B8E]'
                    }`}
                  >
                    Richiedi Territori Rivendicati ({claimsAgainstTarget.length} tile ·{' '}
                    {PP_COSTS.demandClaimedTerritories} PP)
                  </button>
                )}
              </div>
            ) : (
              <p className="mt-1.5 text-[11px] text-[#8E9FAD]">
                Nessuna rivendicazione attiva su {target.name}. Completa i focus irredentisti o
                fabbrica una rivendicazione di confine su una parte di regione.
              </p>
            )}

            {!atWar && onFabricateClaim && (
              <button
                type="button"
                data-testid="fabricate-claim-btn"
                disabled={player.politicalPower < PP_COSTS.fabricateBorderClaim}
                onClick={() => onFabricateClaim(target.slug)}
                className={`mt-2 min-h-[34px] w-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                  player.politicalPower >= PP_COSTS.fabricateBorderClaim
                    ? 'cursor-pointer border-[#3B5068] bg-[#152231] text-[#DCE4EE] hover:border-[#F59E0B]'
                    : 'cursor-not-allowed border-[#223041] bg-[#101822] text-[#607083]'
                }`}
              >
                Fabbrica Rivendicazione su Parte di Regione ({PP_COSTS.fabricateBorderClaim} PP)
              </button>
            )}

            {claimsFromTargetOnPlayer.length > 0 && (
              <div className="mt-2.5 border border-[#5C262B] bg-[#1E1014] p-2.5 text-[11px]">
                <span className="block font-semibold text-[#FCA5A5]">
                  {target.name} rivendica {claimsFromTargetOnPlayer.length} tue tile:
                </span>
                <ul className="mt-1 space-y-0.5 text-[#E5C8CC]">
                  {claimsFromTargetOnPlayer.map((c) => {
                    const p = campaign.provinces[c.provinceId];
                    return (
                      <li key={c.id} className="flex items-center justify-between gap-2">
                        <span className="truncate">
                          {p?.name ?? c.provinceId} ({p?.regionName ?? ''})
                        </span>
                        <span className="shrink-0 font-mono text-[9.5px] text-[#FCA5A5]">
                          {CLAIM_SOURCE_LABELS[c.source]}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {!atWar && onCedeClaims && (
                  <button
                    type="button"
                    data-testid="cede-claimed-territories-btn"
                    onClick={() => onCedeClaims(target.slug)}
                    className="mt-2 min-h-[32px] w-full cursor-pointer border border-[#7F3940] bg-[#36161B] px-2.5 text-[11px] font-medium text-[#FECACA] hover:bg-[#4C1E25]"
                  >
                    Cedi Territorio Rivendicato (Accordo Pacifico)
                  </button>
                )}
              </div>
            )}
          </div>

          {/* SECTION 0B: Overlord Management of Owned Puppet */}
          {isTargetOurPuppet && onOverlordPuppetAction && (() => {
            const score = getEffectiveAutonomyScore(target);
            const tier = getAutonomyTierSpec(score);
            const canAnnex = canOverlordAnnexPuppet(player, target);
            return (
              <div data-testid="diplomacy-overlord-puppet-section" className="bg-[#0D1A28] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#F6F3EC]">
                    <Crown className="h-4 w-4 text-[#E5C068]" />
                    Gestione Stato Fantoccio
                  </h3>
                  <span className="font-mono text-xs tabular-nums" style={{ color: tier.color }}>
                    {score}/100 · {tier.shortLabel}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full bg-[#09121B]">
                  <div className="h-full" style={{ width: `${score}%`, backgroundColor: tier.color }} />
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={player.politicalPower < PP_COSTS.overlordDemandTribute}
                    onClick={() => onOverlordPuppetAction(target.slug, 'demand_tribute')}
                    className={`min-h-[32px] border px-2 text-[11px] font-medium ${
                      player.politicalPower >= PP_COSTS.overlordDemandTribute
                        ? 'cursor-pointer border-[#39506B] bg-[#162435] text-[#DCE4EE] hover:border-[#C89B3C]'
                        : 'cursor-not-allowed border-[#202D3C] bg-[#101822] text-[#607083]'
                    }`}
                  >
                    Tributi ({PP_COSTS.overlordDemandTribute} PP)
                  </button>
                  <button
                    type="button"
                    disabled={
                      target.divisions < 2 ||
                      player.politicalPower < PP_COSTS.overlordLevyDivisions
                    }
                    onClick={() => onOverlordPuppetAction(target.slug, 'levy_divisions')}
                    className={`min-h-[32px] border px-2 text-[11px] font-medium ${
                      target.divisions >= 2 &&
                      player.politicalPower >= PP_COSTS.overlordLevyDivisions
                        ? 'cursor-pointer border-[#39506B] bg-[#162435] text-[#DCE4EE] hover:border-[#C89B3C]'
                        : 'cursor-not-allowed border-[#202D3C] bg-[#101822] text-[#607083]'
                    }`}
                  >
                    Leva +2 Div. ({PP_COSTS.overlordLevyDivisions} PP)
                  </button>
                  <button
                    type="button"
                    disabled={player.politicalPower < PP_COSTS.overlordReduceAutonomy}
                    onClick={() => onOverlordPuppetAction(target.slug, 'reduce_autonomy')}
                    className={`min-h-[32px] border px-2 text-[11px] font-medium ${
                      player.politicalPower >= PP_COSTS.overlordReduceAutonomy
                        ? 'cursor-pointer border-[#39506B] bg-[#162435] text-[#F5D57A] hover:border-[#E5C068]'
                        : 'cursor-not-allowed border-[#202D3C] bg-[#101822] text-[#607083]'
                    }`}
                  >
                    Centralizza -18 ({PP_COSTS.overlordReduceAutonomy} PP)
                  </button>
                  <button
                    type="button"
                    disabled={player.politicalPower < PP_COSTS.overlordGrantAutonomy}
                    onClick={() => onOverlordPuppetAction(target.slug, 'grant_autonomy')}
                    className={`min-h-[32px] border px-2 text-[11px] font-medium ${
                      player.politicalPower >= PP_COSTS.overlordGrantAutonomy
                        ? 'cursor-pointer border-[#2D5A4B] bg-[#112A23] text-[#A7F3D0] hover:border-[#34D399]'
                        : 'cursor-not-allowed border-[#202D3C] bg-[#101822] text-[#607083]'
                    }`}
                  >
                    Autonomia +18 ({PP_COSTS.overlordGrantAutonomy} PP)
                  </button>
                  <button
                    type="button"
                    disabled={
                      target.rulingIdeology === player.rulingIdeology ||
                      player.politicalPower < PP_COSTS.overlordAlignIdeology
                    }
                    onClick={() => onOverlordPuppetAction(target.slug, 'align_ideology')}
                    className={`min-h-[32px] border px-2 text-[11px] font-medium ${
                      target.rulingIdeology !== player.rulingIdeology &&
                      player.politicalPower >= PP_COSTS.overlordAlignIdeology
                        ? 'cursor-pointer border-[#39506B] bg-[#162435] text-[#DCE4EE] hover:border-[#7DD3FC]'
                        : 'cursor-not-allowed border-[#202D3C] bg-[#101822] text-[#607083]'
                    }`}
                  >
                    Allinea Regime ({PP_COSTS.overlordAlignIdeology} PP)
                  </button>
                  <button
                    type="button"
                    disabled={player.politicalPower < PP_COSTS.overlordReleasePuppet}
                    onClick={() => onOverlordPuppetAction(target.slug, 'release_puppet')}
                    className={`min-h-[32px] border px-2 text-[11px] font-medium ${
                      player.politicalPower >= PP_COSTS.overlordReleasePuppet
                        ? 'cursor-pointer border-[#315575] bg-[#132436] text-[#93C5FD] hover:border-[#7DD3FC]'
                        : 'cursor-not-allowed border-[#202D3C] bg-[#101822] text-[#607083]'
                    }`}
                  >
                    Concedi Libertà ({PP_COSTS.overlordReleasePuppet} PP)
                  </button>
                </div>
                <button
                  type="button"
                  disabled={!canAnnex || player.politicalPower < PP_COSTS.overlordAnnexPuppet}
                  onClick={() => onOverlordPuppetAction(target.slug, 'annex_puppet')}
                  className={`mt-2 min-h-[36px] w-full px-3 text-xs font-semibold ${
                    canAnnex && player.politicalPower >= PP_COSTS.overlordAnnexPuppet
                      ? 'cursor-pointer border border-[#DFB963] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                      : 'cursor-not-allowed border border-[#243447] bg-[#141E2B] text-[#6B7B8E]'
                  }`}
                >
                  Annetti Fantoccio (richiede autonomia ≤{ANNEX_PUPPET_AUTONOMY_THRESHOLD} ·{' '}
                  {PP_COSTS.overlordAnnexPuppet} PP)
                </button>
              </div>
            );
          })()}

          {/* SECTION 0C: Subject Relations with Overlord & Emancipation */}
          {isTargetOurOverlord && onPuppetSubjectAction && (() => {
            const score = getEffectiveAutonomyScore(player);
            const tier = getAutonomyTierSpec(score);
            return (
              <div data-testid="diplomacy-subject-freedom-section" className="bg-[#0D1A28] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#7DD3FC]">
                    <Flag className="h-4 w-4" />
                    Emancipazione da {target.name}
                  </h3>
                  <span className="font-mono text-xs tabular-nums" style={{ color: tier.color }}>
                    {score}/100 · {tier.shortLabel}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full bg-[#09121B]">
                  <div className="h-full" style={{ width: `${score}%`, backgroundColor: tier.color }} />
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    disabled={player.politicalPower < PP_COSTS.puppetClaimAutonomy}
                    onClick={() => onPuppetSubjectAction('claim_autonomy')}
                    className={`min-h-[32px] border px-2 text-[11px] font-medium ${
                      player.politicalPower >= PP_COSTS.puppetClaimAutonomy
                        ? 'cursor-pointer border-[#315575] bg-[#13283C] text-[#E0F2FE] hover:border-[#7DD3FC]'
                        : 'cursor-not-allowed border-[#202D3C] bg-[#101822] text-[#607083]'
                    }`}
                  >
                    +16 Autonomia ({PP_COSTS.puppetClaimAutonomy} PP)
                  </button>
                  <button
                    type="button"
                    disabled={
                      !canPuppetRequestPeacefulIndependence(player) ||
                      player.politicalPower < PP_COSTS.puppetRequestIndependence
                    }
                    onClick={() => onPuppetSubjectAction('request_independence')}
                    className={`min-h-[32px] border px-2 text-[11px] font-semibold ${
                      canPuppetRequestPeacefulIndependence(player) &&
                      player.politicalPower >= PP_COSTS.puppetRequestIndependence
                        ? 'cursor-pointer border-[#34D399] bg-[#123329] text-[#A7F3D0] hover:bg-[#174235]'
                        : 'cursor-not-allowed border-[#202D3C] bg-[#101822] text-[#607083]'
                    }`}
                  >
                    Indipendenza ≥{INDEPENDENCE_AUTONOMY_THRESHOLD} ({PP_COSTS.puppetRequestIndependence} PP)
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onPuppetSubjectAction('war_of_liberation')}
                  className="mt-2 min-h-[36px] w-full cursor-pointer border border-[#F87171] bg-[#7F1D1D] px-3 text-xs font-semibold text-white hover:bg-[#991B1B]"
                >
                  Dichiara Guerra di Liberazione (+3 Div.)
                </button>
              </div>
            );
          })()}

          {/* SECTION 1: War Justification & Declaration */}
          <div className="p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#F6F3EC]">
                <Swords className="h-4 w-4 text-[#F87171]" />
                Giustificazione &amp; Guerra
              </h3>
              <span className="font-mono text-xs text-[#E5C068] tabular-nums">
                {justEstimate.daysTotal} giorni · {justEstimate.ppCost} PP
              </span>
            </div>

            {target.puppetOf && campaign.nations[target.puppetOf] && target.puppetOf !== player.slug && (
              <div className="mt-2 border border-[#2B4E6B] bg-[#0D1E2E] px-2.5 py-1.5 text-[11px] text-[#93C5FD]">
                Attenzione: attaccare {target.name} farà intervenire automaticamente il suo signore{' '}
                <strong>{campaign.nations[target.puppetOf].name}</strong> in guerra.
              </div>
            )}

            {/* Transparent 4-Factor Justification Formula Breakdown */}
            <div className="mt-2.5 border border-[#223143] bg-[#0B121B] p-2.5 text-[11px]">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#7F91A5]">
                Calcolo giorni di giustificazione
              </span>
              <ul className="mt-1.5 space-y-1">
                {justEstimate.breakdown.map((b) => (
                  <li key={b.label} className="flex items-baseline justify-between gap-2">
                    <span className="text-[#B8C4D2]">
                      {b.label}{' '}
                      <span className="text-[#7E8F9F]">({b.detail})</span>
                    </span>
                    <span
                      className={`shrink-0 font-mono tabular-nums ${
                        b.daysDelta < 0 ? 'text-[#34D399]' : b.daysDelta > 0 ? 'text-[#FCA5A5]' : 'text-[#CBD5E1]'
                      }`}
                    >
                      {b.daysDelta > 0 ? `+${b.daysDelta}g` : `${b.daysDelta}g`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-3 space-y-2">
              {atWar ? (
                <div className="space-y-2">
                  <div className="border border-[#991B1B] bg-[#261418] px-3 py-2 text-center text-xs font-semibold text-[#FCA5A5]">
                    Siete attualmente in guerra aperta!
                  </div>
                  {targetCoastalCount > 0 && onOpenNavalAttack && (
                    <button
                      type="button"
                      onClick={() => onOpenNavalAttack(target.slug)}
                      className="flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-2 border border-[#38BDF8] bg-[#10263A] px-3 py-2 text-xs font-semibold text-[#BAE6FD] transition-colors hover:bg-[#173652]"
                    >
                      <Anchor className="h-3.5 w-3.5" />
                      <span>Pianifica Attacco Navale / Sbarco ({targetCoastalCount} coste)</span>
                    </button>
                  )}
                </div>
              ) : canDeclareNow ? (
                <button
                  type="button"
                  data-testid="diplomacy-declare-war-btn"
                  onClick={() => onDeclareWar(target.slug)}
                  className="min-h-[42px] w-full cursor-pointer border border-[#F87171] bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#DC2626]"
                >
                  Dichiara Guerra a {target.name} (Casus Belli pronto)
                </button>
              ) : activeJust ? (
                <div className="border border-[#C89B3C] bg-[#211C10] px-3 py-2.5 text-xs">
                  <div className="flex items-center justify-between text-[#F5D57A]">
                    <span>Giustificazione in corso...</span>
                    <span className="font-mono tabular-nums">
                      -{activeJust.daysRemaining} giorni
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full bg-[#0A111A]">
                    <div
                      className="h-full bg-[#C89B3C]"
                      style={{
                        width: `${Math.min(100, ((activeJust.daysTotal - activeJust.daysRemaining) / activeJust.daysTotal) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={player.politicalPower < justEstimate.ppCost}
                  onClick={() => onStartJustification(target.slug)}
                  className={`min-h-[40px] w-full px-4 py-2 text-xs font-semibold transition-colors ${
                    player.politicalPower >= justEstimate.ppCost
                      ? 'cursor-pointer border border-[#DFB963] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                      : 'cursor-not-allowed border border-[#243447] bg-[#16202D] text-[#6B7B8E]'
                  }`}
                >
                  Giustifica Guerra ({justEstimate.daysTotal}g · {justEstimate.ppCost} PP)
                </button>
              )}
            </div>
          </div>

          {/* SECTION 2: Ultimatum (Player -> CPU) */}
          {!atWar && (
            <div className="p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[#F6F3EC]">
                  <ShieldAlert className="h-4 w-4 text-[#E5C068]" />
                  Invia Ultimatum alla CPU
                </h3>
                <span className="font-mono text-xs text-[#7DD3FC] tabular-nums">
                  Accettazione: {ultimatumEst.chance}%
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#95A6B8]">
                Se la CPU accetta ottieni la richiesta senza combattere; se rifiuta ricevi un Casus
                Belli immediato.
              </p>

              <div className="mt-2.5 grid grid-cols-3 gap-1">
                {DEMAND_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDemandType(opt.id)}
                    className={`min-h-[36px] cursor-pointer border px-2 py-1 text-[11px] font-medium transition-colors ${
                      demandType === opt.id
                        ? 'border-[#C89B3C] bg-[#1E2B3D] text-[#F5D57A]'
                        : 'border-[#233245] bg-[#111A25] text-[#9FB0C2] hover:text-white'
                    }`}
                  >
                    <span className="block truncate">{opt.label}</span>
                    <span className="font-mono text-[10px] text-[#8E9FAD]">{opt.cost} PP</span>
                  </button>
                ))}
              </div>

              <ul className="mt-2 space-y-0.5 border border-[#1E2C3C] bg-[#0B121B] p-2 text-[11px]">
                {ultimatumEst.factors.map((f) => (
                  <li key={f.label} className="flex items-center justify-between gap-2">
                    <span className="truncate text-[#A5B4C5]">{f.label}</span>
                    <span
                      className={`shrink-0 font-mono tabular-nums ${
                        f.impact > 0 ? 'text-[#34D399]' : 'text-[#FCA5A5]'
                      }`}
                    >
                      {f.impact > 0 ? `+${f.impact}%` : `${f.impact}%`}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-3">
                {pendingUlt ? (
                  <div className="flex items-center gap-2 border border-[#C89B3C] bg-[#211C10] px-3 py-2 text-xs text-[#F5D57A]">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>
                      Ultimatum in attesa di risposta ({pendingUlt.daysRemaining}g)...
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={player.politicalPower < demandCost}
                    onClick={() => onSendUltimatum(target.slug, demandType)}
                    className={`min-h-[40px] w-full px-4 py-2 text-xs font-semibold transition-colors ${
                      player.politicalPower >= demandCost
                        ? 'cursor-pointer border border-[#E5C068] bg-[#243447] text-[#F5D57A] hover:bg-[#2F435B]'
                        : 'cursor-not-allowed border border-[#243447] bg-[#141E2B] text-[#6B7B8E]'
                    }`}
                  >
                    Invia Ultimatum ({demandCost} PP · {ultimatumEst.chance}% acc.)
                  </button>
                )}
              </div>
            </div>
          )}

          {/* SECTION 3: Diplomatic Relations */}
          {!atWar && (
            <div className="p-4">
              <button
                type="button"
                disabled={player.politicalPower < PP_COSTS.improveRelations}
                onClick={() => onImproveRelations(target.slug)}
                className={`flex min-h-[38px] w-full items-center justify-center gap-2 border px-3 py-2 text-xs font-medium transition-colors ${
                  player.politicalPower >= PP_COSTS.improveRelations
                    ? 'cursor-pointer border-[#2E4259] bg-[#14202E] text-[#DCE4EE] hover:border-[#34D399]'
                    : 'cursor-not-allowed border-[#202D3C] bg-[#101822] text-[#607083]'
                }`}
              >
                <Handshake className="h-3.5 w-3.5 text-[#34D399]" />
                <span>Migliora Relazioni (+22 · {PP_COSTS.improveRelations} PP)</span>
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
