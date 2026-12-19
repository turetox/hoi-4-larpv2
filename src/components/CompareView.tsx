import { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import {
  ERA_LABELS,
  ERA_SHORT_LABELS,
  EraId,
  IDEOLOGY_FAMILY_LABELS,
  REGION_LABELS,
  StateRecord,
} from '../data/types';
import { compareStates } from '../lib/atlasEngine';
import { NationFlag } from './game/NationFlag';

interface CompareViewProps {
  allStates: StateRecord[];
  statesBySlug: Record<string, StateRecord>;
  initialLeftSlug?: string;
  initialRightSlug?: string;
  onOpenState: (slug: string, era: EraId) => void;
}

const CURATED_PAIRS: { label: string; left: string; right: string }[] = [
  { label: 'Italia vs Germania', left: 'italia', right: 'germania' },
  { label: 'Stati Uniti vs Russia', left: 'stati-uniti', right: 'russia' },
  { label: 'Cina vs India', left: 'cina', right: 'india' },
  { label: 'Francia vs Regno Unito', left: 'francia', right: 'regno-unito' },
  { label: 'Brasile vs Argentina', left: 'brasile', right: 'argentina' },
  { label: 'Corea del Sud vs Corea del Nord', left: 'corea-del-sud', right: 'corea-del-nord' },
];

const ERAS: EraId[] = ['ww1', 'ww2', 'modern'];

export function CompareView({
  allStates,
  statesBySlug,
  initialLeftSlug = 'italia',
  initialRightSlug = 'germania',
  onOpenState,
}: CompareViewProps) {
  const [leftSlug, setLeftSlug] = useState(
    statesBySlug[initialLeftSlug] ? initialLeftSlug : 'italia'
  );
  const [rightSlug, setRightSlug] = useState(
    statesBySlug[initialRightSlug] && initialRightSlug !== initialLeftSlug
      ? initialRightSlug
      : initialLeftSlug === 'germania'
        ? 'francia'
        : 'germania'
  );
  const [eraFilter, setEraFilter] = useState<EraId | 'all'>('all');

  const leftState = statesBySlug[leftSlug] ?? allStates[0];
  const rightState = statesBySlug[rightSlug] ?? allStates[1];

  const comparison = useMemo(
    () => compareStates(leftState, rightState),
    [leftState, rightState]
  );

  const erasToShow: EraId[] = eraFilter === 'all' ? ERAS : [eraFilter];

  const handleSwap = () => {
    setLeftSlug(rightSlug);
    setRightSlug(leftSlug);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <header className="border-b border-[#E2E0DA] pb-8">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#696E77]">
          Laboratorio Comparativo · Analisi Sincronica e Diacronica
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-[#111315] sm:text-5xl">
          Confronto Storico tra Stati
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#4A4F55]">
          Metti a confronto qualsiasi coppia tra i {allStates.length} Stati censiti per osservare
          convergenze e divergenze di regime, alleanze, famiglie ideologiche ed esponenti tra 1WW,
          2WW ed Era Moderna.
        </p>
      </header>

      {/* Selector Bar */}
      <section className="mt-8 border border-[#E2E0DA] bg-white p-6">
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-11">
          <div className="md:col-span-5">
            <label
              htmlFor="compare-left"
              className="block text-xs font-medium tracking-[0.1em] uppercase text-[#696E77]"
            >
              Primo Stato
            </label>
            <select
              id="compare-left"
              value={leftSlug}
              onChange={(e) => setLeftSlug(e.target.value)}
              className="mt-2 min-h-[44px] w-full cursor-pointer border border-[#D4D0C8] bg-[#FAF9F6] px-3.5 py-2 text-sm font-medium text-[#111315] focus:border-[#1D3B6E] focus:outline-none"
            >
              {allStates.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name} ({REGION_LABELS[s.region]})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-center md:col-span-1">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Inverti i due Stati a confronto"
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-[#D4D0C8] bg-white text-[#111315] transition-colors hover:bg-[#F3F2EE]"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
          </div>

          <div className="md:col-span-5">
            <label
              htmlFor="compare-right"
              className="block text-xs font-medium tracking-[0.1em] uppercase text-[#696E77]"
            >
              Secondo Stato
            </label>
            <select
              id="compare-right"
              value={rightSlug}
              onChange={(e) => setRightSlug(e.target.value)}
              className="mt-2 min-h-[44px] w-full cursor-pointer border border-[#D4D0C8] bg-[#FAF9F6] px-3.5 py-2 text-sm font-medium text-[#111315] focus:border-[#1D3B6E] focus:outline-none"
            >
              {allStates.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name} ({REGION_LABELS[s.region]})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Curated pairs & Era scope */}
        <div className="mt-5 flex flex-col justify-between gap-4 border-t border-[#E2E0DA] pt-4 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <span className="font-medium text-[#696E77]">Confronti rapidi:</span>
            {CURATED_PAIRS.map((pair) => (
              <button
                key={pair.label}
                type="button"
                onClick={() => {
                  setLeftSlug(pair.left);
                  setRightSlug(pair.right);
                }}
                className="cursor-pointer whitespace-nowrap text-[#1D3B6E] underline decoration-[#1D3B6E]/35 underline-offset-4 hover:text-[#142A50]"
              >
                {pair.label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Filtra epoche del confronto"
            className="flex shrink-0 flex-nowrap items-center gap-1 self-start border border-[#E2E0DA] bg-[#F3F2EE] p-1 lg:self-auto"
          >
            {(['all', 'ww1', 'ww2', 'modern'] as const).map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEraFilter(e)}
                className={`min-h-[36px] cursor-pointer whitespace-nowrap shrink-0 px-3 py-1.5 text-xs font-medium ${
                  eraFilter === e
                    ? 'bg-[#111315] text-white'
                    : 'text-[#4A4F55] hover:bg-white hover:text-[#111315]'
                }`}
              >
                {e === 'all' ? 'Tutte e 3' : ERA_SHORT_LABELS[e].split(' · ')[0]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Era-by-era side-by-side comparison */}
      <div className="mt-10 space-y-12">
        {erasToShow.map((eraId) => {
          const leftDossier = leftState.eras[eraId];
          const rightDossier = rightState.eras[eraId];
          const eraDiff = comparison.byEra[eraId];

          return (
            <section key={eraId} className="border-t border-[#E2E0DA] pt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="font-serif text-3xl font-semibold text-[#111315]">
                  {ERA_LABELS[eraId]}
                </h2>
                <p className="text-xs text-[#696E77]">
                  <span className="font-medium text-[#111315]">Famiglie condivise: </span>
                  {eraDiff.sharedFamilies.length > 0
                    ? eraDiff.sharedFamilies.map((f) => IDEOLOGY_FAMILY_LABELS[f]).join(' · ')
                    : 'Nessuna sovrapposizione diretta'}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                {[
                  { state: leftState, dossier: leftDossier },
                  { state: rightState, dossier: rightDossier },
                ].map(({ state, dossier }, colIdx) => (
                  <article
                    key={`${state.slug}-${colIdx}`}
                    className="flex flex-col border border-[#E2E0DA] bg-white p-6"
                  >
                    <div className="flex items-baseline justify-between gap-2 border-b border-[#E2E0DA] pb-3">
                      <div className="flex items-start gap-3">
                        <NationFlag
                          slug={state.slug}
                          isoCode={state.isoCode}
                          era={eraId}
                          size="sm"
                          title={state.name}
                          className="mt-1"
                        />
                        <div>
                          <p className="text-xs text-[#696E77]">
                            {REGION_LABELS[state.region]} ·{' '}
                            <span className="font-mono">{state.isoCode}</span>
                          </p>
                          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#111315]">
                            {state.name}
                          </h3>
                          <p className="text-xs font-medium text-[#7A5628]">{dossier.stateTitle}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenState(state.slug, eraId)}
                        className="cursor-pointer whitespace-nowrap text-xs font-medium text-[#1D3B6E] underline underline-offset-4 hover:text-[#142A50]"
                      >
                        Apri dossier
                      </button>
                    </div>

                    <dl className="mt-4 space-y-2.5 text-xs">
                      <div>
                        <dt className="font-medium text-[#696E77]">Regime</dt>
                        <dd className="mt-0.5 text-[#111315]">{dossier.regimeType}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-[#696E77]">Alleanza / Blocco</dt>
                        <dd className="mt-0.5 text-[#111315]">{dossier.allianceOrBloc}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-[#696E77]">Leadership</dt>
                        <dd className="mt-0.5 text-[#111315]">{dossier.headOfStateOrGov}</dd>
                      </div>
                    </dl>

                    <p className="mt-4 border-t border-[#E2E0DA] pt-4 text-sm leading-relaxed text-[#2B2F34]">
                      {dossier.executiveSummary}
                    </p>

                    <div className="mt-5 border-t border-[#E2E0DA] pt-4">
                      <h4 className="text-xs font-medium tracking-[0.1em] uppercase text-[#696E77]">
                        Correnti ideologiche ed esponenti ({dossier.ideologies.length})
                      </h4>
                      <ul className="mt-3 space-y-3.5">
                        {dossier.ideologies.map((ide, i) => (
                          <li key={i} className="border-t border-[#E2E0DA]/70 pt-2.5 first:border-t-0 first:pt-0">
                            <p className="text-sm font-semibold text-[#111315]">{ide.name}</p>
                            <p className="text-xs text-[#1D3B6E]">
                              {ide.partyOrMovement} · {IDEOLOGY_FAMILY_LABELS[ide.family]}
                            </p>
                            <p className="mt-1 text-xs text-[#4A4F55]">
                              {ide.exponents.map((e) => e.name).join(' · ')}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
