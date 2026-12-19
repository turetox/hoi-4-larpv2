import { Check, Clock, Cpu, Factory, Lock, Shield, X } from 'lucide-react';
import { CampaignState, POWER_TIER_LABELS, TechDomain, TechNode } from '../../game/gameTypes';
import { canResearchTech } from '../../game/gameEngine';

interface ResearchPanelProps {
  campaign: CampaignState;
  onStartResearch: (techId: string) => void;
  onClose: () => void;
}

const DOMAIN_META: {
  id: TechDomain;
  label: string;
  subtitle: string;
  accent: string;
  Icon: typeof Shield;
}[] = [
  {
    id: 'military',
    label: 'Ricerca Militare',
    subtitle: 'Attacco, difesa e dottrine campali',
    accent: '#F87171',
    Icon: Shield,
  },
  {
    id: 'industrial',
    label: 'Ricerca Industriale',
    subtitle: 'Produzione bellica, logistica e stabilità',
    accent: '#E5C068',
    Icon: Factory,
  },
  {
    id: 'scientific',
    label: 'Ricerca Scientifica',
    subtitle: 'Velocità R&S, medicina, crittografia e frontiera',
    accent: '#60A5FA',
    Icon: Cpu,
  },
];

function summarizeTechEffects(tech: TechNode): string[] {
  const ef = tech.effects;
  const out: string[] = [];
  if (ef.militaryAttack) out.push(`+${Math.round(ef.militaryAttack * 100)}% Attacco Divisioni`);
  if (ef.militaryDefense) out.push(`+${Math.round(ef.militaryDefense * 100)}% Difesa Divisioni`);
  if (ef.industrialOutput) out.push(`+${Math.round(ef.industrialOutput * 100)}% Resa Industriale`);
  if (ef.researchSpeed) out.push(`+${Math.round(ef.researchSpeed * 100)}% Velocità Ricerca`);
  if (ef.manpowerEfficiency) out.push(`-${Math.round(ef.manpowerEfficiency * 100)}% Perdite Umane`);
  if (ef.justificationSpeed) out.push(`-${Math.round(ef.justificationSpeed * 100)}% Tempo Giustificazione`);
  if (ef.stabilityBonus) out.push(`+${ef.stabilityBonus}% Stabilità`);
  return out;
}

export function ResearchPanel({ campaign, onStartResearch, onClose }: ResearchPanelProps) {
  const player = campaign.nations[campaign.playerSlug];

  return (
    <section
      aria-label="Ricerca Militare, Industriale e Scientifica"
      className="flex h-full w-full flex-col border-r border-[#2B3B4E] bg-[#0E1621] text-[#EEF1F5]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#243447] px-4 py-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#F6F3EC]">
            Ricerca &amp; Sviluppo · {player.name}
          </h2>
          <p className="text-xs text-[#94A5B8]">
            Slot e accesso ai livelli proporzionati alla forza nazionale ({POWER_TIER_LABELS[player.powerTier]} · Potenza{' '}
            <span className="font-mono text-[#E5C068] tabular-nums">{player.powerScore}/100</span>)
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi pannello Ricerca"
          className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#141E2B] text-[#CBD5E1] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Active Research Slots Bar */}
      <div className="border-b border-[#243447] bg-[#121C29] px-4 py-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#DCE4EE]">
            Slot di Ricerca Disponibili ({player.activeResearch.length} / {player.researchSlots})
          </span>
          <span className="font-mono text-[#94A5B8] tabular-nums">
            Bonus velocità: +{Math.round(player.researchSpeedBonus * 100)}%
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: player.researchSlots }).map((_, idx) => {
            const slot = player.activeResearch[idx];
            const tech = slot ? campaign.techTree.find((t) => t.id === slot.techId) : null;
            return (
              <div
                key={idx}
                className={`border px-3 py-2 text-xs ${
                  slot
                    ? 'border-[#C89B3C] bg-[#1B2430]'
                    : 'border-dashed border-[#2C3E52] bg-[#0D151F] text-[#7D8E9F]'
                }`}
              >
                {slot && tech ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-semibold text-[#F6F3EC]">{tech.title}</span>
                      <span className="font-mono text-[11px] text-[#E5C068] tabular-nums shrink-0">
                        {slot.daysProgress}/{slot.daysTotal}g
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full bg-[#0A111A]">
                      <div
                        className="h-full bg-[#C89B3C]"
                        style={{
                          width: `${Math.min(100, (slot.daysProgress / slot.daysTotal) * 100)}%`,
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <span>Slot {idx + 1} · Libero</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3-Column Tech Domains */}
      <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-3">
        {DOMAIN_META.map(({ id, label, subtitle, accent, Icon }) => {
          const techs = campaign.techTree.filter((t) => t.domain === id);
          return (
            <div key={id} className="flex flex-col border border-[#233245] bg-[#111A26]">
              <div className="flex items-center gap-2.5 border-b border-[#223041] px-3.5 py-3">
                <Icon className="h-4 w-4 shrink-0" style={{ color: accent }} />
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#F6F3EC]">{label}</h3>
                  <p className="text-[11px] text-[#8E9FAD]">{subtitle}</p>
                </div>
              </div>

              <div className="flex flex-1 flex-col divide-y divide-[#1D2B3B]">
                {techs.map((tech) => {
                  const isDone = player.completedTechIds.includes(tech.id);
                  const activeSlot = player.activeResearch.find((r) => r.techId === tech.id);
                  const check = canResearchTech(campaign, tech);
                  const powerLocked = player.powerScore < tech.minPowerRequired;

                  return (
                    <div key={tech.id} className="p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] text-[#8E9FAD]">
                            {tech.subtitle} · Pot. richiesta ≥ {tech.minPowerRequired}
                          </span>
                          <h4 className="mt-0.5 text-sm font-semibold text-[#F2F5F8]">
                            {tech.title}
                          </h4>
                        </div>
                        <span className="shrink-0 font-mono text-xs text-[#E5C068] tabular-nums">
                          {check.adjustedDays}g
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs leading-relaxed text-[#A7B5C4]">
                        {tech.description}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-[#CBD5E1]">
                        {summarizeTechEffects(tech).map((ef) => (
                          <span key={ef}>· {ef}</span>
                        ))}
                      </div>

                      <div className="mt-3">
                        {isDone ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#34D399]">
                            <Check className="h-3.5 w-3.5" />
                            Completata
                          </span>
                        ) : activeSlot ? (
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#E5C068] tabular-nums">
                            <Clock className="h-3.5 w-3.5" />
                            In ricerca ({activeSlot.daysProgress}/{activeSlot.daysTotal}g)
                          </span>
                        ) : (
                          <div className="flex flex-col gap-1">
                            <button
                              type="button"
                              disabled={!check.allowed}
                              onClick={() => onStartResearch(tech.id)}
                              className={`min-h-[36px] w-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                                check.allowed
                                  ? 'cursor-pointer border border-[#DFB963] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                                  : 'cursor-not-allowed border border-[#243447] bg-[#16202D] text-[#6B7B8E]'
                              }`}
                            >
                              {powerLocked ? (
                                <span className="inline-flex items-center gap-1.5">
                                  <Lock className="h-3.5 w-3.5" />
                                  Bloccata (Potenza ≥ {tech.minPowerRequired})
                                </span>
                              ) : (
                                `Avvia Ricerca (${check.adjustedDays}g)`
                              )}
                            </button>
                            {!check.allowed && !powerLocked && check.reason && (
                              <span className="text-[11px] text-[#8E9FAD]">{check.reason}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
