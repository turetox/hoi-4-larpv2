import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Eye,
  EyeOff,
  MapPin,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CampaignState } from '../../game/gameTypes';
import {
  EMPIRE_CATEGORY_LABELS,
  evaluateFormableEmpiresForPlayer,
  type EmpireCategory,
  type FormableEmpireProgress,
} from '../../game/historicalEmpires';
import { NationFlag } from './NationFlag';

interface FormableEmpiresPanelProps {
  campaign: CampaignState;
  highlightedEmpireId: string | null;
  onToggleHighlightEmpire: (empireId: string | null) => void;
  onProclaimEmpire: (empireId: string) => void;
  onClose: () => void;
}

export function FormableEmpiresPanel({
  campaign,
  highlightedEmpireId,
  onToggleHighlightEmpire,
  onProclaimEmpire,
  onClose,
}: FormableEmpiresPanelProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | EmpireCategory>('all');
  const [onlyRelevant, setOnlyRelevant] = useState(false);

  const player = campaign.nations[campaign.playerSlug];

  const evaluations = useMemo(
    () =>
      evaluateFormableEmpiresForPlayer(
        campaign.provinces,
        campaign.playerSlug,
        player?.formedEmpireIds ?? [],
        campaign.theater,
        campaign.customGeoBounds
      ),
    [
      campaign.provinces,
      campaign.playerSlug,
      player?.formedEmpireIds,
      campaign.theater,
      campaign.customGeoBounds,
    ]
  );

  const readyCount = useMemo(
    () => evaluations.filter((e) => e.canForm).length,
    [evaluations]
  );

  const filtered = useMemo(() => {
    const q = search
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return evaluations.filter((item) => {
      if (categoryFilter !== 'all' && item.empire.category !== categoryFilter) {
        return false;
      }
      if (
        onlyRelevant &&
        !item.canForm &&
        !item.isRecommendedForPlayer &&
        item.controlledCount === 0 &&
        !item.alreadyFormed
      ) {
        return false;
      }
      if (!q) return true;
      const hay = `${item.empire.name} ${item.empire.officialName} ${item.empire.description} ${item.empire.capitalLabel}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return hay.includes(q);
    });
  }, [evaluations, categoryFilter, onlyRelevant, search]);

  return (
    <section
      data-testid="formable-empires-panel"
      aria-label="Decisioni Imperi Storici Formabili"
      className="flex h-full flex-col border-r border-[#2B3B4E] bg-[#0E1621]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#243447] bg-[#111A26] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#C89B3C] bg-[#1D2634] text-[#F5D57A]">
            <Crown className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#F6F3EC]">
              Imperi Storici Formabili
            </h2>
            <p className="text-xs text-[#95A6B8]">
              Conquista gli appezzamenti chiave in guerra o tramite trattati di pace per trasformare{' '}
              <strong className="text-[#F5D57A]">{player?.name}</strong> in un grande impero storico.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi pannello Imperi Formabili"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#141E2B] text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#203042] bg-[#101824] px-5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', `Tutti (${evaluations.length})`],
              ['antichita', EMPIRE_CATEGORY_LABELS.antichita],
              ['medioevo_moderna', EMPIRE_CATEGORY_LABELS.medioevo_moderna],
              ['imperiale', EMPIRE_CATEGORY_LABELS.imperiale],
            ] as const
          ).map(([cat, label]) => (
            <button
              key={cat}
              type="button"
              aria-pressed={categoryFilter === cat}
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[30px] cursor-pointer border px-2.5 text-[11px] font-medium transition-colors ${
                categoryFilter === cat
                  ? 'border-[#C89B3C] bg-[#1E2C3E] text-[#F5D57A]'
                  : 'border-[#25364A] bg-[#0C131D] text-[#9FB0C2] hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={onlyRelevant}
            onClick={() => setOnlyRelevant((v) => !v)}
            className={`min-h-[30px] cursor-pointer border px-2.5 text-[11px] font-medium transition-colors ${
              onlyRelevant
                ? 'border-[#38BDF8] bg-[#122638] text-[#7DD3FC]'
                : 'border-[#25364A] bg-[#0C131D] text-[#9FB0C2] hover:text-white'
            }`}
          >
            Solo rilevanti / in corso
          </button>
        </div>

        <div className="relative min-w-[200px]">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#7E90A4]" />
          <label htmlFor="formable-empire-search" className="sr-only">
            Cerca impero storico
          </label>
          <input
            id="formable-empire-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca impero (es. Romano, Cartagine...)"
            className="min-h-[32px] w-full border border-[#28394D] bg-[#0B121B] pr-2.5 pl-8 text-xs text-[#EEF1F5] placeholder-[#6D7E91] focus:border-[#C89B3C] focus:outline-none"
          />
        </div>
      </div>

      {/* Ready-to-proclaim callout banner */}
      {readyCount > 0 && (
        <div className="flex items-center justify-between gap-2 border-b border-[#8C6A22] bg-[#241C0C] px-5 py-2 text-xs text-[#FDE68A]">
          <span className="flex items-center gap-2 font-semibold">
            <Sparkles className="h-4 w-4 text-[#EAB308]" />
            {readyCount === 1
              ? 'Hai soddisfatto i requisiti per proclamare 1 Impero Storico!'
              : `Hai soddisfatto i requisiti per proclamare ${readyCount} Imperi Storici!`}
          </span>
          <span className="text-[11px] text-[#E5C068]">
            La proclamazione aggiorna bandiera, nome, colore mappa e conferisce bonus permanenti.
          </span>
        </div>
      )}

      {/* Empire Decision Cards Grid */}
      <div className="flex-1 overflow-y-auto p-5">
        {filtered.length === 0 ? (
          <div className="border border-[#223244] bg-[#111B27] p-8 text-center text-xs text-[#95A6B8]">
            Nessun impero storico disponibile con questi filtri sul teatro corrente.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {filtered.map((item) => (
              <EmpireDecisionCard
                key={item.empire.id}
                item={item}
                isHighlighted={highlightedEmpireId === item.empire.id}
                onToggleHighlight={() =>
                  onToggleHighlightEmpire(
                    highlightedEmpireId === item.empire.id ? null : item.empire.id
                  )
                }
                onProclaim={() => onProclaimEmpire(item.empire.id)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function EmpireDecisionCard({
  item,
  isHighlighted,
  onToggleHighlight,
  onProclaim,
}: {
  item: FormableEmpireProgress;
  isHighlighted: boolean;
  onToggleHighlight: () => void;
  onProclaim: () => void;
}) {
  const { empire } = item;
  const sampleMissing = item.missingProvinceNames.slice(0, 6);
  const extraMissing = Math.max(0, item.missingProvinceNames.length - sampleMissing.length);

  return (
    <article
      data-testid={`formable-empire-card-${empire.id}`}
      className={`flex flex-col justify-between border p-4 transition-colors ${
        item.canForm
          ? 'border-[#DFB963] bg-[#191E2A]'
          : item.alreadyFormed
            ? 'border-[#2E6F52] bg-[#101F1C]'
            : isHighlighted
              ? 'border-[#38BDF8] bg-[#131F2F]'
              : 'border-[#243447] bg-[#121B27]'
      }`}
    >
      <div>
        {/* Top Row: Flag, Title, Period, Status */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <NationFlag flag={empire.flag} size="md" title={empire.name} />
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="font-serif text-lg font-semibold text-[#F6F3EC] leading-tight">
                  {empire.name}
                </h3>
                <span className="font-mono text-[10px] text-[#8EA0B5]">{empire.isoCode}</span>
                {item.isRecommendedForPlayer && !item.alreadyFormed && (
                  <span className="border border-[#5A4720] bg-[#241D0E] px-1.5 py-0.5 text-[10px] font-semibold text-[#F5D57A]">
                    Storico per te
                  </span>
                )}
              </div>
              <span className="block text-[11px] text-[#95A6B8]">
                {empire.periodLabel} · {empire.officialName}
              </span>
            </div>
          </div>

          <span
            className="h-5 w-5 shrink-0 border border-white/40"
            style={{ backgroundColor: empire.mapColor }}
            title={`Colore mappa: ${empire.mapColor}`}
          />
        </div>

        {/* Description */}
        <p className="mt-2.5 text-xs leading-relaxed text-[#B6C4D4]">{empire.description}</p>

        {/* Conquest Progress Bar */}
        <div className="mt-3 border border-[#1E2D3E] bg-[#0B121B] p-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-[#DCE4EE]">
              Territori controllati:{' '}
              <strong className="font-mono text-[#F5D57A] tabular-nums">
                {item.controlledCount} / {item.requiredCount}
              </strong>{' '}
              <span className="text-[#7F91A5]">(su {item.totalOnMap} storici)</span>
            </span>
            <span className="font-mono font-semibold text-[#E5C068] tabular-nums">
              {item.progressPct}%
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full bg-[#192534]">
            <div
              className={`h-full transition-all ${
                item.alreadyFormed || item.canForm ? 'bg-[#EAB308]' : 'bg-[#38BDF8]'
              }`}
              style={{ width: `${item.progressPct}%` }}
            />
          </div>

          {/* Core Capital + Missing Provinces Hint */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                item.controlsCapital ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'
              }`}
            >
              <MapPin className="h-3 w-3" />
              Capitale richiesta: {item.capitalProvinceName}{' '}
              {item.controlsCapital ? '✓' : '(non controllata)'}
            </span>
          </div>

          {!item.alreadyFormed && sampleMissing.length > 0 && (
            <p className="mt-1.5 text-[10px] leading-snug text-[#8D9FB3]">
              Mancano tra gli altri: {sampleMissing.join(', ')}
              {extraMissing > 0 ? ` e altri ${extraMissing} appezzamenti` : ''}.
            </p>
          )}
        </div>

        {/* Imperial Bonuses Strip */}
        <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] text-[#9EE2C4]">
          <span>+{empire.bonuses.politicalPower} PP</span>
          <span>+{empire.bonuses.stability}% Stab.</span>
          <span>+{empire.bonuses.warSupport}% Sup.Bell.</span>
          <span>+{(empire.bonuses.manpowerRateBonus * 100).toFixed(1)}% Leva</span>
          <span>
            +{empire.bonuses.civilianFactories}C/+{empire.bonuses.militaryFactories}M Fabb.
          </span>
          <span>+{empire.bonuses.powerBonus} Pot.</span>
        </div>
      </div>

      {/* Action Buttons Row */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#1E2D3E] pt-3">
        <button
          type="button"
          onClick={onToggleHighlight}
          aria-pressed={isHighlighted}
          className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 border px-3 text-xs font-medium transition-colors ${
            isHighlighted
              ? 'border-[#38BDF8] bg-[#13293D] text-[#7DD3FC]'
              : 'border-[#2B3D52] bg-[#14202F] text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white'
          }`}
        >
          {isHighlighted ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          <span>{isHighlighted ? 'Nascondi Confini' : 'Confini su Mappa'}</span>
        </button>

        {item.alreadyFormed ? (
          <span className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#2E6F52] bg-[#143025] px-3 text-xs font-semibold text-[#6EE7B7]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Impero Proclamato</span>
          </span>
        ) : (
          <button
            type="button"
            disabled={!item.canForm}
            onClick={onProclaim}
            className={`inline-flex min-h-[34px] items-center gap-1.5 px-3.5 text-xs font-semibold transition-colors ${
              item.canForm
                ? 'cursor-pointer border border-[#F2CE74] bg-[#C89B3C] text-[#0C1219] hover:bg-[#D9AE52]'
                : 'cursor-not-allowed border border-[#253547] bg-[#15202E] text-[#6D7E91]'
            }`}
          >
            <Crown className="h-3.5 w-3.5" />
            <span>Proclama {empire.name}</span>
          </button>
        )}
      </div>
    </article>
  );
}
