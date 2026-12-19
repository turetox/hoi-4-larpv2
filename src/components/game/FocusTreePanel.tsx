import { useMemo, useState } from 'react';
import { Check, Clock, Lock, X } from 'lucide-react';
import {
  CampaignState,
  FocusCategory,
  FocusNode,
  IDEOLOGY_COLORS,
  IDEOLOGY_SHORT_LABELS,
} from '../../game/gameTypes';
import { canStartFocus } from '../../game/gameEngine';

interface FocusTreePanelProps {
  campaign: CampaignState;
  onStartFocus: (focusId: string) => void;
  onClose: () => void;
}

function summarizeEffects(focus: FocusNode): string[] {
  const ef = focus.effects;
  const list: string[] = [];
  if (ef.politicalPower) list.push(`+${ef.politicalPower} PP`);
  if (ef.stability) list.push(`${ef.stability > 0 ? '+' : ''}${ef.stability}% Stabilità`);
  if (ef.warSupport) list.push(`${ef.warSupport > 0 ? '+' : ''}${ef.warSupport}% Supporto Bellico`);
  if (ef.ideologyShift) {
    list.push(`+${ef.ideologyShift.amount}% ${IDEOLOGY_SHORT_LABELS[ef.ideologyShift.family]}`);
  }
  if (ef.setRulingIdeology) {
    list.push(`Regime: ${IDEOLOGY_SHORT_LABELS[ef.setRulingIdeology]}`);
  }
  if (ef.civilianFactories) list.push(`+${ef.civilianFactories} Fabbriche Civili`);
  if (ef.militaryFactories) list.push(`+${ef.militaryFactories} Fabbriche Militari`);
  if (ef.infrastructure) list.push(`+${ef.infrastructure} Infrastrutture`);
  if (ef.extraResearchSlot) list.push(`+${ef.extraResearchSlot} Slot Ricerca`);
  if (ef.researchSpeedBonus) list.push(`+${Math.round(ef.researchSpeedBonus * 100)}% Vel. Ricerca`);
  if (ef.manpowerRateBonus) list.push(`+${(ef.manpowerRateBonus * 100).toFixed(1)}% Arruolabili`);
  if (ef.justificationSpeedBonus) {
    list.push(`-${Math.round(ef.justificationSpeedBonus * 100)}% Giorni Giustificazione`);
  }
  if (ef.militaryAttackBonus) list.push(`+${Math.round(ef.militaryAttackBonus * 100)}% Attacco`);
  if (ef.freeDivisions) list.push(`+${ef.freeDivisions} Divisioni`);
  return list;
}

export function FocusTreePanel({ campaign, onStartFocus, onClose }: FocusTreePanelProps) {
  const [category, setCategory] = useState<FocusCategory>('political');
  const [selectedFocusId, setSelectedFocusId] = useState<string | null>(null);

  const player = campaign.nations[campaign.playerSlug];

  const categoryNodes = useMemo(
    () => campaign.playerFocusTree.filter((f) => f.category === category),
    [campaign.playerFocusTree, category]
  );

  const selectedFocus = useMemo(() => {
    if (selectedFocusId) {
      const found = categoryNodes.find((n) => n.id === selectedFocusId);
      if (found) return found;
    }
    return categoryNodes[0] ?? null;
  }, [categoryNodes, selectedFocusId]);

  const maxCol = Math.max(0, ...categoryNodes.map((n) => n.col));
  const maxRow = Math.max(0, ...categoryNodes.map((n) => n.row));
  const colWidth = 236;
  const rowHeight = 136;
  const padX = 24;
  const padY = 24;
  const canvasW = (maxCol + 1) * colWidth + padX * 2;
  const canvasH = (maxRow + 1) * rowHeight + padY * 2;

  const nodePos = (node: FocusNode) => ({
    x: padX + node.col * colWidth,
    y: padY + node.row * rowHeight,
    cx: padX + node.col * colWidth + 106,
    cy: padY + node.row * rowHeight + 46,
  });

  const nodeMap = useMemo(
    () => Object.fromEntries(categoryNodes.map((n) => [n.id, n])),
    [categoryNodes]
  );

  return (
    <section
      aria-label="Albero Focus Nazionale"
      className="flex h-full w-full flex-col border-r border-[#2B3B4E] bg-[#0E1621] text-[#EEF1F5]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#243447] px-4 py-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#F6F3EC]">
            Albero Focus · {player.name}
          </h2>
          <p className="text-xs text-[#94A5B8]">
            Percorsi politici basati sulle ideologie reali di {player.stateTitle} e piano industriale
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label="Categoria albero focus"
            className="flex items-center border border-[#2A3A4E] bg-[#131E2B] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={category === 'political'}
              onClick={() => {
                setCategory('political');
                setSelectedFocusId(null);
              }}
              className={`min-h-[34px] cursor-pointer px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                category === 'political'
                  ? 'bg-[#C89B3C] text-[#0C1219]'
                  : 'text-[#A6B4C4] hover:text-white'
              }`}
            >
              Albero Politico (Ideologie)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={category === 'industrial'}
              onClick={() => {
                setCategory('industrial');
                setSelectedFocusId(null);
              }}
              className={`min-h-[34px] cursor-pointer px-3 text-xs font-medium whitespace-nowrap transition-colors ${
                category === 'industrial'
                  ? 'bg-[#C89B3C] text-[#0C1219]'
                  : 'text-[#A6B4C4] hover:text-white'
              }`}
            >
              Albero Industriale
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Albero Focus"
            className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#141E2B] text-[#CBD5E1] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Active Focus Progress Banner */}
      {player.activeFocus && (
        <div className="flex items-center justify-between gap-4 border-b border-[#243447] bg-[#152231] px-4 py-2 text-xs">
          <div className="min-w-0">
            <span className="text-[#C89B3C]">Focus in corso: </span>
            <span className="font-semibold text-[#F6F3EC]">
              {campaign.playerFocusTree.find((f) => f.id === player.activeFocus?.focusId)?.title}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <div className="h-2 w-32 bg-[#0B121B]">
              <div
                className="h-full bg-[#C89B3C]"
                style={{
                  width: `${Math.min(100, (player.activeFocus.daysProgress / player.activeFocus.daysTotal) * 100)}%`,
                }}
              />
            </div>
            <span className="font-mono text-[#E5C068] tabular-nums">
              {player.activeFocus.daysProgress}/{player.activeFocus.daysTotal}g
            </span>
          </div>
        </div>
      )}

      {/* Main Tree Graph + Detail Inspector */}
      <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
        {/* Interactive Scrollable Node Graph */}
        <div className="flex-1 overflow-auto bg-[#0A111A] p-2">
          <div className="relative" style={{ width: canvasW, height: canvasH }}>
            {/* Prerequisite Connector Lines */}
            <svg
              width={canvasW}
              height={canvasH}
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
            >
              {categoryNodes.map((node) =>
                node.prerequisites.map((preId) => {
                  const pre = nodeMap[preId];
                  if (!pre) return null;
                  const p1 = nodePos(pre);
                  const p2 = nodePos(node);
                  const midY = (p1.y + 92 + p2.y) / 2;
                  const done =
                    player.completedFocusIds.includes(pre.id) &&
                    player.completedFocusIds.includes(node.id);
                  const active =
                    player.completedFocusIds.includes(pre.id) &&
                    player.activeFocus?.focusId === node.id;
                  return (
                    <path
                      key={`${preId}->${node.id}`}
                      d={`M ${p1.cx} ${p1.y + 92} L ${p1.cx} ${midY} L ${p2.cx} ${midY} L ${p2.cx} ${p2.y}`}
                      fill="none"
                      stroke={done ? '#34D399' : active ? '#C89B3C' : '#2D4157'}
                      strokeWidth={done || active ? 2.2 : 1.5}
                    />
                  );
                })
              )}
            </svg>

            {/* Focus Cards */}
            {categoryNodes.map((node) => {
              const pos = nodePos(node);
              const isCompleted = player.completedFocusIds.includes(node.id);
              const isActive = player.activeFocus?.focusId === node.id;
              const check = canStartFocus(campaign, node);
              const isSelected = selectedFocus?.id === node.id;
              const accentColor = node.ideologyFamily
                ? IDEOLOGY_COLORS[node.ideologyFamily]
                : '#C89B3C';

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedFocusId(node.id)}
                  style={{ left: pos.x, top: pos.y, width: 212, height: 92 }}
                  className={`absolute flex cursor-pointer flex-col justify-between border p-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-[#F5D57A] bg-[#1C2B3D]'
                      : isCompleted
                        ? 'border-[#2E8B57] bg-[#10261F]'
                        : isActive
                          ? 'border-[#C89B3C] bg-[#242014]'
                          : check.allowed
                            ? 'border-[#3C536E] bg-[#14202E] hover:border-[#C89B3C]'
                            : 'border-[#202D3C] bg-[#0F1722] opacity-75'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1.5">
                    <span
                      className="inline-block h-2 w-2 shrink-0 translate-y-1"
                      style={{ backgroundColor: accentColor }}
                    />
                    <span className="line-clamp-2 flex-1 text-xs font-semibold leading-snug text-[#F2F5F8]">
                      {node.title}
                    </span>
                    <span className="shrink-0">
                      {isCompleted ? (
                        <Check className="h-3.5 w-3.5 text-[#34D399]" />
                      ) : isActive ? (
                        <Clock className="h-3.5 w-3.5 text-[#E5C068]" />
                      ) : !check.allowed ? (
                        <Lock className="h-3.5 w-3.5 text-[#69798C]" />
                      ) : null}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[10px] text-[#95A6B8]">
                    <span className="truncate">{node.subtitle}</span>
                    <span className="font-mono text-[#E5C068] tabular-nums shrink-0">
                      {node.daysRequired}g
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Focus Inspector */}
        {selectedFocus && (
          <aside className="w-full shrink-0 overflow-y-auto border-t border-[#243447] bg-[#111A25] p-4 lg:w-[320px] lg:border-t-0 lg:border-l">
            <div className="text-xs text-[#94A5B8]">
              {selectedFocus.branchLabel} · {selectedFocus.daysRequired} giorni
            </div>
            <h3 className="mt-1 font-serif text-xl font-semibold text-[#F6F3EC]">
              {selectedFocus.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#C4CEDB]">
              {selectedFocus.description}
            </p>

            {(selectedFocus.partyRef || selectedFocus.exponentRef) && (
              <div className="mt-3 border-t border-[#223041] pt-3 text-xs text-[#A3B2C3]">
                {selectedFocus.partyRef && (
                  <p>
                    <strong className="text-[#EEF1F5]">Movimento:</strong> {selectedFocus.partyRef}
                  </p>
                )}
                {selectedFocus.exponentRef && (
                  <p className="mt-1">
                    <strong className="text-[#EEF1F5]">Esponente storico:</strong>{' '}
                    {selectedFocus.exponentRef}
                  </p>
                )}
              </div>
            )}

            {selectedFocus.mutuallyExclusiveWith.length > 0 && (
              <p className="mt-3 border border-[#4A3720] bg-[#1F1810] px-2.5 py-2 text-[11px] text-[#E5C068]">
                Scelta ideologica esclusiva: avvia questo ramo per escludere gli altri percorsi politici.
              </p>
            )}

            <div className="mt-4 border-t border-[#223041] pt-3">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#8E9FAD]">
                Effetti al completamento
              </span>
              <ul className="mt-2 space-y-1 text-xs text-[#D6E0EC]">
                {summarizeEffects(selectedFocus).map((eff) => (
                  <li key={eff} className="font-mono text-[11px]">
                    · {eff}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5">
              {(() => {
                const isCompleted = player.completedFocusIds.includes(selectedFocus.id);
                const isActive = player.activeFocus?.focusId === selectedFocus.id;
                const check = canStartFocus(campaign, selectedFocus);

                if (isCompleted) {
                  return (
                    <div className="border border-[#2E8B57] bg-[#10261F] px-3 py-2.5 text-center text-xs font-medium text-[#6EE7B7]">
                      Focus completato
                    </div>
                  );
                }
                if (isActive) {
                  return (
                    <div className="border border-[#C89B3C] bg-[#242014] px-3 py-2.5 text-center text-xs font-medium text-[#F5D57A]">
                      In corso ({player.activeFocus?.daysProgress}/{player.activeFocus?.daysTotal}g)
                    </div>
                  );
                }
                return (
                  <>
                    <button
                      type="button"
                      disabled={!check.allowed}
                      onClick={() => onStartFocus(selectedFocus.id)}
                      className={`min-h-[42px] w-full px-4 py-2 text-xs font-semibold transition-colors ${
                        check.allowed
                          ? 'cursor-pointer border border-[#DFB963] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                          : 'cursor-not-allowed border border-[#243447] bg-[#17212E] text-[#6B7B8E]'
                      }`}
                    >
                      Avvia Focus ({selectedFocus.daysRequired} giorni)
                    </button>
                    {!check.allowed && check.reason && (
                      <p className="mt-2 text-[11px] text-[#9AA9BA]">{check.reason}</p>
                    )}
                  </>
                );
              })()}
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}
