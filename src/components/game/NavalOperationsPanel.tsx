import { useEffect, useMemo, useState } from 'react';
import { Anchor, Crosshair, Flame, Ship, Waves, X } from 'lucide-react';
import { CampaignState, PP_COSTS, ProvinceTile } from '../../game/gameTypes';
import {
  canLaunchNavalInvasion,
  getNationCoastalProvinces,
  isAtWarWith,
} from '../../game/gameEngine';

interface NavalOperationsPanelProps {
  campaign: CampaignState;
  initialTargetNationSlug?: string | null;
  onBuildShips: () => void;
  onLaunchInvasion: (
    originProvinceId: string,
    targetProvinceId: string,
    divisions: number
  ) => void;
  onCoastalBombardment: (targetProvinceId: string) => void;
  onClose: () => void;
}

const INVASION_STATUS_LABELS: Record<'preparing' | 'at_sea' | 'landing', string> = {
  preparing: 'Imbarco in Porto',
  at_sea: 'In Navigazione',
  landing: 'Assalto Anfibio',
};

export function NavalOperationsPanel({
  campaign,
  initialTargetNationSlug,
  onBuildShips,
  onLaunchInvasion,
  onCoastalBombardment,
  onClose,
}: NavalOperationsPanelProps) {
  const player = campaign.nations[campaign.playerSlug];

  const playerPorts = useMemo<ProvinceTile[]>(
    () =>
      getNationCoastalProvinces(campaign.provinces, player.slug).sort((a, b) =>
        a.name.localeCompare(b.name, 'it')
      ),
    [campaign.provinces, player.slug]
  );

  // Coastal provinces belonging to nations currently at war with the player
  const enemyCoastalTargets = useMemo<ProvinceTile[]>(() => {
    const list: ProvinceTile[] = [];
    for (const p of Object.values(campaign.provinces)) {
      if (!p.isCoastal) continue;
      if (p.controllerSlug === player.slug) continue;
      if (
        isAtWarWith(campaign, player.slug, p.controllerSlug) ||
        isAtWarWith(campaign, player.slug, p.ownerSlug)
      ) {
        list.push(p);
      }
    }
    return list.sort((a, b) => {
      if (initialTargetNationSlug) {
        const aMatch =
          a.ownerSlug === initialTargetNationSlug || a.controllerSlug === initialTargetNationSlug;
        const bMatch =
          b.ownerSlug === initialTargetNationSlug || b.controllerSlug === initialTargetNationSlug;
        if (aMatch !== bMatch) return aMatch ? -1 : 1;
      }
      return b.victoryPoints - a.victoryPoints || a.name.localeCompare(b.name, 'it');
    });
  }, [campaign, player.slug, initialTargetNationSlug]);

  const [originId, setOriginId] = useState<string>(() => playerPorts[0]?.id ?? '');
  const [targetId, setTargetId] = useState<string>(() => enemyCoastalTargets[0]?.id ?? '');
  const [divisions, setDivisions] = useState<number>(2);

  useEffect(() => {
    if (playerPorts.length > 0 && !playerPorts.some((p) => p.id === originId)) {
      setOriginId(playerPorts[0].id);
    }
  }, [playerPorts, originId]);

  useEffect(() => {
    if (enemyCoastalTargets.length === 0) {
      setTargetId('');
      return;
    }
    if (initialTargetNationSlug) {
      const preferred = enemyCoastalTargets.find(
        (p) =>
          p.controllerSlug === initialTargetNationSlug || p.ownerSlug === initialTargetNationSlug
      );
      if (preferred) {
        setTargetId(preferred.id);
        return;
      }
    }
    if (!enemyCoastalTargets.some((p) => p.id === targetId)) {
      setTargetId(enemyCoastalTargets[0].id);
    }
  }, [enemyCoastalTargets, targetId, initialTargetNationSlug]);

  const maxDivisionsAvailable = Math.max(1, Math.min(8, player.divisions - 1));
  const clampedDivisions = Math.max(1, Math.min(maxDivisionsAvailable, divisions));

  const invasionCheck = useMemo(() => {
    if (!originId || !targetId) {
      return {
        allowed: false,
        reason:
          playerPorts.length === 0
            ? 'Nessun porto costiero controllato.'
            : 'Dichiara guerra a una nazione costiera per sbloccare gli sbarchi anfibi.',
        shipsNeeded: Math.max(2, clampedDivisions * 2),
        transitDays: 6,
      };
    }
    return canLaunchNavalInvasion(campaign, originId, targetId, clampedDivisions);
  }, [campaign, originId, targetId, clampedDivisions, playerPorts.length]);

  const canBuildShips =
    playerPorts.length > 0 && player.politicalPower >= PP_COSTS.buildNavalShips;

  const canBombard =
    Boolean(targetId) &&
    player.navalPower >= 3 &&
    player.politicalPower >= PP_COSTS.coastalBombardment;

  const playerInvasions = campaign.navalInvasions.filter(
    (inv) => inv.ownerSlug === player.slug || inv.targetSlug === player.slug
  );

  const selectedTargetProv = targetId ? campaign.provinces[targetId] : null;
  const selectedTargetNation = selectedTargetProv
    ? campaign.nations[selectedTargetProv.controllerSlug]
    : null;

  return (
    <section
      aria-label="Comando Marina e Attacchi Navali"
      data-testid="naval-operations-panel"
      className="flex h-full w-full flex-col border-r border-[#2B3B4E] bg-[#0E1621] text-[#EEF1F5]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#243447] px-4 py-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#F6F3EC]">
            Ammiragliato &amp; Attacchi Navali · {player.name}
          </h2>
          <p className="text-xs text-[#94A5B8]">
            Flotta da guerra, cantieri navali, bombardamento costiero e sbarchi anfibi oltremare
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi pannello Marina"
          className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#141E2B] text-[#CBD5E1] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Fleet Telemetry Strip */}
      <div className="grid grid-cols-2 gap-3 border-b border-[#223041] bg-[#121C29] px-4 py-3 text-xs sm:grid-cols-4">
        <div>
          <span className="block text-[10px] uppercase tracking-wider text-[#8293A6]">
            Flotta Attiva
          </span>
          <span
            data-testid="naval-fleet-count"
            className="font-mono text-base font-semibold text-[#7DD3FC] tabular-nums"
          >
            {player.navalPower} Navi
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-wider text-[#8293A6]">
            Cantieri Navali
          </span>
          <span className="font-mono text-base font-semibold text-[#EEF1F5] tabular-nums">
            {player.navalDockyards}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-wider text-[#8293A6]">
            Porti Costieri
          </span>
          <span className="font-mono text-base font-semibold text-[#EEF1F5] tabular-nums">
            {playerPorts.length}
          </span>
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-wider text-[#8293A6]">
            Bonus Anfibio
          </span>
          <span className="font-mono text-base font-semibold text-[#34D399] tabular-nums">
            +{Math.round((player.navalAttackBonus ?? 0) * 100)}%
          </span>
        </div>
      </div>

      {/* Scrollable Naval Operations Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {/* 1. Shipbuilding */}
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[#26384C] bg-[#131F2E] p-3.5 text-xs">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 font-semibold text-[#F6F3EC]">
              <Ship className="h-4 w-4 text-[#7DD3FC]" />
              <span>Varo Nuova Squadra Navale</span>
            </div>
            <p className="mt-1 text-[11px] text-[#9FB0C2]">
              {playerPorts.length > 0
                ? `Costruisci +${Math.max(2, Math.min(6, 2 + Math.floor((player.navalDockyards ?? 1) / 2)))} navi da guerra e +1 cantiere navale per dominare le rotte marittime.`
                : 'La tua nazione è attualmente senza sbocco al mare: conquista una provincia costiera per costruire una flotta.'}
            </p>
          </div>
          <button
            type="button"
            data-testid="btn-build-ships"
            disabled={!canBuildShips}
            onClick={onBuildShips}
            className={`inline-flex min-h-[38px] items-center gap-2 border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              canBuildShips
                ? 'cursor-pointer border-[#7DD3FC] bg-[#163652] text-[#E0F2FE] hover:bg-[#1E476B]'
                : 'cursor-not-allowed border-[#243447] bg-[#141E2B] text-[#6B7B8E]'
            }`}
          >
            <Anchor className="h-3.5 w-3.5" />
            <span>Costruisci Navi ({PP_COSTS.buildNavalShips} PP)</span>
          </button>
        </div>

        {/* 2. Plan & Launch Amphibious Invasion */}
        <div className="border border-[#26384C] bg-[#111A26] p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#223041] pb-2.5">
            <h3 className="flex items-center gap-2 font-serif text-lg font-semibold text-[#F6F3EC]">
              <Waves className="h-4 w-4 text-[#38BDF8]" />
              Pianifica Sbarco Navale Anfibio
            </h3>
            <span className="font-mono text-[11px] text-[#E5C068] tabular-nums">
              Costo: {PP_COSTS.navalInvasionLaunch} PP
            </span>
          </div>

          {playerPorts.length === 0 ? (
            <p className="mt-3 text-xs text-[#95A6B8]">
              Controlli 0 province costiere. Gli sbarchi navali richiedono almeno un porto di
              partenza sul mare.
            </p>
          ) : enemyCoastalTargets.length === 0 ? (
            <div className="mt-3 border border-[#223244] bg-[#0C141E] p-3.5 text-xs text-[#A3B4C5]">
              Nessun obiettivo costiero nemico disponibile. Dichiara guerra a una nazione con
              accesso al mare (dalla mappa cliccando lo stato desiderato) per pianificare uno sbarco
              anfibio o un bombardamento navale.
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="naval-origin-port"
                    className="block text-[11px] font-medium text-[#9EB0C3]"
                  >
                    Porto di partenza (tuo)
                  </label>
                  <select
                    id="naval-origin-port"
                    value={originId}
                    onChange={(e) => setOriginId(e.target.value)}
                    className="mt-1 min-h-[38px] w-full cursor-pointer border border-[#2C3F56] bg-[#0B121B] px-2.5 text-xs text-[#EEF1F5] focus:border-[#C89B3C] focus:outline-none"
                  >
                    {playerPorts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="naval-target-coast"
                    className="block text-[11px] font-medium text-[#9EB0C3]"
                  >
                    Costa nemica da invadere ({enemyCoastalTargets.length})
                  </label>
                  <select
                    id="naval-target-coast"
                    value={targetId}
                    onChange={(e) => setTargetId(e.target.value)}
                    className="mt-1 min-h-[38px] w-full cursor-pointer border border-[#2C3F56] bg-[#0B121B] px-2.5 text-xs text-[#EEF1F5] focus:border-[#C89B3C] focus:outline-none"
                  >
                    {enemyCoastalTargets.map((p) => {
                      const enemy = campaign.nations[p.controllerSlug];
                      return (
                        <option key={p.id} value={p.id}>
                          {p.name} — {enemy?.name ?? p.controllerSlug} ({p.victoryPoints} PV)
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              {/* Division Selector */}
              <div className="flex flex-wrap items-center justify-between gap-3 border border-[#1E2D3E] bg-[#0C141E] p-3">
                <div>
                  <label
                    htmlFor="naval-divisions-range"
                    className="block text-[11px] font-medium text-[#D2DCE8]"
                  >
                    Corpo da sbarco:{' '}
                    <strong className="font-mono text-[#F5D57A] tabular-nums">
                      {clampedDivisions} divisioni
                    </strong>
                  </label>
                  <span className="block text-[10px] text-[#8E9FAD]">
                    Scorta richiesta: {invasionCheck.shipsNeeded} navi · Traversata stimata:{' '}
                    {invasionCheck.transitDays} giorni
                  </span>
                </div>
                <input
                  id="naval-divisions-range"
                  type="range"
                  min={1}
                  max={maxDivisionsAvailable}
                  value={clampedDivisions}
                  onChange={(e) => setDivisions(Number(e.target.value))}
                  className="w-40 accent-[#C89B3C]"
                />
              </div>

              {!invasionCheck.allowed && invasionCheck.reason && (
                <p className="text-[11px] text-[#FCA5A5]">{invasionCheck.reason}</p>
              )}

              {/* Primary Naval Actions */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  data-testid="btn-launch-invasion"
                  disabled={!invasionCheck.allowed}
                  onClick={() => onLaunchInvasion(originId, targetId, clampedDivisions)}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 border px-3 py-2 text-xs font-semibold transition-colors ${
                    invasionCheck.allowed
                      ? 'cursor-pointer border-[#DFB963] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                      : 'cursor-not-allowed border-[#243447] bg-[#141E2B] text-[#6B7B8E]'
                  }`}
                >
                  <Crosshair className="h-4 w-4" />
                  <span>
                    Lancia Sbarco ({PP_COSTS.navalInvasionLaunch} PP)
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="btn-coastal-bombardment"
                  disabled={!canBombard}
                  onClick={() => onCoastalBombardment(targetId)}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 border px-3 py-2 text-xs font-semibold transition-colors ${
                    canBombard
                      ? 'cursor-pointer border-[#F87171] bg-[#36161B] text-[#FECACA] hover:bg-[#4C1D24]'
                      : 'cursor-not-allowed border-[#243447] bg-[#141E2B] text-[#6B7B8E]'
                  }`}
                >
                  <Flame className="h-4 w-4" />
                  <span>
                    Bombardamento Navale ({PP_COSTS.coastalBombardment} PP)
                  </span>
                </button>
              </div>

              {selectedTargetProv && selectedTargetNation && (
                <p className="text-[11px] text-[#8E9FAD]">
                  Obiettivo selezionato: <strong className="text-[#EEF1F5]">{selectedTargetProv.name}</strong>{' '}
                  ({selectedTargetNation.name}, flotta nemica:{' '}
                  <span className="font-mono text-[#FCA5A5] tabular-nums">
                    {selectedTargetNation.navalPower} navi
                  </span>
                  ). Il bombardamento riduce l&apos;organizzazione delle truppe nemiche prima dello sbarco.
                </p>
              )}
            </div>
          )}
        </div>

        {/* 3. Live Active Naval Invasions */}
        <div className="border border-[#233245] bg-[#111A26] p-4 text-xs">
          <h3 className="font-serif text-base font-semibold text-[#F6F3EC]">
            Operazioni Anfibie in Corso ({playerInvasions.length})
          </h3>

          {playerInvasions.length === 0 ? (
            <p className="mt-2 text-xs text-[#8E9FAD]">
              Nessun convoglio anfibio attivo. Le rotte di invasione appariranno anche direttamente
              sulla mappa strategica.
            </p>
          ) : (
            <div className="mt-2.5 space-y-2">
              {playerInvasions.map((inv) => {
                const origin = campaign.provinces[inv.originProvinceId];
                const target = campaign.provinces[inv.targetProvinceId];
                const isMine = inv.ownerSlug === player.slug;
                const pct = Math.min(
                  100,
                  Math.round(
                    ((inv.daysTotal - inv.daysRemaining) / Math.max(1, inv.daysTotal)) * 100
                  )
                );
                return (
                  <div
                    key={inv.id}
                    className={`border p-3 ${
                      isMine
                        ? 'border-[#2D587A] bg-[#0F1E2E]'
                        : 'border-[#7F1D1D] bg-[#241215]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#F6F3EC]">
                        {isMine
                          ? `Tuo Sbarco → ${target?.name ?? inv.targetProvinceId}`
                          : `Allerta Sbarco da ${campaign.nations[inv.ownerSlug]?.name ?? inv.ownerSlug} su ${target?.name ?? inv.targetProvinceId}`}
                      </span>
                      <span className="font-mono text-[11px] text-[#7DD3FC] tabular-nums">
                        {INVASION_STATUS_LABELS[inv.status]} · {inv.daysRemaining}g
                      </span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#9EB0C3] font-mono tabular-nums">
                      Da {origin?.name ?? inv.originProvinceId} · {inv.divisions} div. · Scorta{' '}
                      {inv.shipsAssigned} navi
                    </div>
                    <div className="mt-2 h-1.5 w-full bg-[#091018]">
                      <div
                        className={`h-full ${isMine ? 'bg-[#38BDF8]' : 'bg-[#EF4444]'}`}
                        style={{ width: `${Math.max(8, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
