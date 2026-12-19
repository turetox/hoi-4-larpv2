import { useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Bookmark,
  BookmarkCheck,
  Columns3,
  Download,
  Printer,
} from 'lucide-react';
import {
  ERA_LABELS,
  ERA_SHORT_LABELS,
  EraId,
  IDEOLOGY_FAMILY_LABELS,
  REGION_LABELS,
  StateEraDossier,
  StateRecord,
} from '../data/types';
import { generateStateMarkdown } from '../lib/atlasEngine';
import { NationFlag } from './game/NationFlag';

interface StateDossierViewProps {
  state: StateRecord;
  initialEra: EraId;
  isBookmarked: boolean;
  onToggleBookmark: (slug: string) => void;
  onBack: () => void;
  onCompareWith: (slug: string) => void;
}

const ERAS: EraId[] = ['ww1', 'ww2', 'modern'];

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function EraDossierBody({ dossier }: { dossier: StateEraDossier }) {
  return (
    <div className="space-y-10">
      {/* Museum Accession Metadata Definition List */}
      <dl className="grid grid-cols-1 divide-y divide-[#E2E0DA] border-y border-[#E2E0DA] sm:grid-cols-2 sm:divide-y-0">
        <div className="py-4 sm:border-b sm:border-r sm:border-[#E2E0DA] sm:pr-6">
          <dt className="text-xs font-medium tracking-[0.12em] uppercase text-[#696E77]">
            Denominazione storica ({dossier.periodLabel})
          </dt>
          <dd className="mt-1.5 font-serif text-xl font-semibold text-[#111315]">
            {dossier.stateTitle}
          </dd>
        </div>
        <div className="py-4 sm:border-b sm:border-[#E2E0DA] sm:pl-6">
          <dt className="text-xs font-medium tracking-[0.12em] uppercase text-[#696E77]">
            Forma di governo e regime
          </dt>
          <dd className="mt-1.5 text-sm leading-relaxed text-[#111315]">{dossier.regimeType}</dd>
        </div>
        <div className="py-4 sm:border-r sm:border-[#E2E0DA] sm:pr-6">
          <dt className="text-xs font-medium tracking-[0.12em] uppercase text-[#696E77]">
            Alleanza o blocco internazionale
          </dt>
          <dd className="mt-1.5 text-sm leading-relaxed text-[#111315]">
            {dossier.allianceOrBloc}
          </dd>
        </div>
        <div className="py-4 sm:pl-6">
          <dt className="text-xs font-medium tracking-[0.12em] uppercase text-[#696E77]">
            Vertici istituzionali e leadership
          </dt>
          <dd className="mt-1.5 text-sm leading-relaxed text-[#111315]">
            {dossier.headOfStateOrGov}
          </dd>
        </div>
      </dl>

      {/* Executive Summary & Institutional Dynamics */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h3 className="font-serif text-2xl font-semibold text-[#111315]">
            Quadro storico-politico dell’epoca
          </h3>
          <p className="max-w-2xl text-[15px] leading-[1.78] text-[#2B2F34]">
            {dossier.executiveSummary}
          </p>
        </div>
        <div className="border border-[#E2E0DA] bg-[#F3F2EE]/60 p-5 lg:col-span-5">
          <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-[#696E77]">
            Dinamiche istituzionali
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#2B2F34]">
            {dossier.institutionalDynamics}
          </p>
        </div>
      </div>

      {/* Detailed Ideologies & Exponents Ledger */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E2E0DA] pb-3">
          <h3 className="font-serif text-2xl font-semibold text-[#111315]">
            Ideologie presenti, partiti ed esponenti
          </h3>
          <span className="font-mono text-xs tabular-nums text-[#696E77]">
            {dossier.ideologies.length}{' '}
            {dossier.ideologies.length === 1 ? 'corrente' : 'correnti'} ·{' '}
            {(() => {
              const totalExp = dossier.ideologies.reduce((acc, i) => acc + i.exponents.length, 0);
              return `${totalExp} ${totalExp === 1 ? 'esponente' : 'esponenti'}`;
            })()}
          </span>
        </div>

        <div className="mt-6 space-y-6">
          {dossier.ideologies.map((ide, index) => (
            <article
              key={`${ide.name}-${index}`}
              className="border border-[#E2E0DA] bg-white p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#696E77]">
                <span>
                  0{index + 1} · {IDEOLOGY_FAMILY_LABELS[ide.family]}
                </span>
                <span>{ide.status}</span>
              </div>

              <h4 className="mt-2 font-serif text-2xl font-semibold text-[#111315]">
                {ide.name}
              </h4>

              <p className="mt-1 text-sm font-medium text-[#1D3B6E]">
                {ide.partyOrMovement}
                {ide.subCurrent && ide.subCurrent !== ide.name ? (
                  <span className="font-normal text-[#696E77]"> · {ide.subCurrent}</span>
                ) : null}
              </p>

              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#2B2F34]">
                {ide.description}
              </p>

              {/* Exponents table/list */}
              <div className="mt-5 border-t border-[#E2E0DA] pt-4">
                <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#696E77]">
                  Esponenti principali
                </p>
                <ul className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {ide.exponents.map((exp, expIndex) => (
                    <li
                      key={`${exp.name}-${expIndex}`}
                      className="border-t border-[#E2E0DA]/70 pt-2.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-[#111315]">{exp.name}</span>
                        {exp.years && (
                          <span className="shrink-0 font-mono text-xs tabular-nums text-[#696E77]">
                            {exp.years}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-[#7A5628]">{exp.role}</p>
                      <p className="mt-1 text-xs leading-relaxed text-[#4A4F55]">{exp.notes}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Turning Points & Sources */}
      <div className="grid grid-cols-1 gap-8 border-t border-[#E2E0DA] pt-8 md:grid-cols-2">
        <div>
          <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-[#696E77]">
            Svolte storiche determinanti
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#2B2F34]">
            {dossier.turningPoints.map((tp, idx) => (
              <li key={idx} className="flex gap-3">
                <span className="font-mono text-xs tabular-nums text-[#7A5628]">
                  0{idx + 1}.
                </span>
                <span>{tp}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-[#696E77]">
            Fonti e riferimenti documentali
          </h3>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#4A4F55]">
            {dossier.sources.map((src, idx) => (
              <li key={idx}>{src}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function StateDossierView({
  state,
  initialEra,
  isBookmarked,
  onToggleBookmark,
  onBack,
  onCompareWith,
}: StateDossierViewProps) {
  const [activeEra, setActiveEra] = useState<EraId>(initialEra);
  const [synopticMode, setSynopticMode] = useState(false);

  const handleDownloadMarkdown = () => {
    const md = generateStateMarkdown(state);
    downloadTextFile(`${state.slug}.md`, md);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Top breadcrumb & actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E0DA] pb-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap text-sm font-medium text-[#1D3B6E] hover:text-[#142A50]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Torna all’Atlante degli Stati</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleBookmark(state.slug)}
            className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap border px-3.5 py-2 text-xs font-medium ${
              isBookmarked
                ? 'border-[#1D3B6E] bg-[#1D3B6E] text-white'
                : 'border-[#D4D0C8] bg-white text-[#111315] hover:bg-[#F3F2EE]'
            }`}
          >
            {isBookmarked ? (
              <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isBookmarked ? 'Salvato nell’Archivio' : 'Salva Stato'}</span>
          </button>

          <button
            type="button"
            onClick={() => onCompareWith(state.slug)}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap border border-[#D4D0C8] bg-white px-3.5 py-2 text-xs font-medium text-[#111315] transition-colors hover:bg-[#F3F2EE]"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Confronta Stato</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap border border-[#D4D0C8] bg-white px-3.5 py-2 text-xs font-medium text-[#111315] transition-colors hover:bg-[#F3F2EE]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Esporta .md</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="hidden min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap border border-[#D4D0C8] bg-white px-3.5 py-2 text-xs font-medium text-[#111315] transition-colors hover:bg-[#F3F2EE] sm:inline-flex"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Stampa</span>
          </button>
        </div>
      </div>

      {/* State Header */}
      <header className="mt-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#696E77]">
          <span>{REGION_LABELS[state.region]}</span>
          <span aria-hidden="true">·</span>
          <span>{state.subRegion}</span>
          <span aria-hidden="true">·</span>
          <span>Capitale: {state.capital}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">ISO {state.isoCode}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-[#7A5628]">
            {state.depthTier === 'monografia' ? 'Monografia integrale' : 'Scheda completa'}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-4">
          <NationFlag
            slug={state.slug}
            isoCode={state.isoCode}
            era={activeEra}
            size="md"
            title={state.name}
          />
          <h1 className="font-serif text-4xl font-semibold text-[#111315] sm:text-5xl">
            {state.name}
          </h1>
        </div>
        <p className="mt-1 font-serif text-lg italic text-[#4A4F55]">{state.officialName}</p>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#2B2F34]">{state.overview}</p>
      </header>

      {/* Era Switcher + Synoptic Toggle */}
      <div className="mt-8 flex flex-col justify-between gap-4 border-y border-[#E2E0DA] py-4 sm:flex-row sm:items-center">
        <div
          role="tablist"
          aria-label="Seleziona epoca del dossier statale"
          className="flex flex-wrap items-center gap-1 border border-[#E2E0DA] bg-[#F3F2EE] p-1"
        >
          {ERAS.map((eraId) => {
            const active = !synopticMode && activeEra === eraId;
            return (
              <button
                key={eraId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSynopticMode(false);
                  setActiveEra(eraId);
                }}
                className={`min-h-[40px] cursor-pointer whitespace-nowrap px-4 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#111315] text-white'
                    : 'text-[#4A4F55] hover:bg-white hover:text-[#111315]'
                }`}
              >
                {ERA_SHORT_LABELS[eraId]}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setSynopticMode((prev) => !prev)}
          aria-pressed={synopticMode}
          className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 whitespace-nowrap border px-4 py-2 text-xs font-medium transition-colors ${
            synopticMode
              ? 'border-[#1D3B6E] bg-[#1D3B6E] text-white'
              : 'border-[#D4D0C8] bg-white text-[#111315] hover:bg-[#F3F2EE]'
          }`}
        >
          <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{synopticMode ? 'Torna alla vista per epoca' : 'Vista Sinottica 3 Epoche'}</span>
        </button>
      </div>

      {/* Main Content: Single Era or 3-Era Synoptic Table */}
      <div className="mt-8">
        {!synopticMode ? (
          <EraDossierBody dossier={state.eras[activeEra]} />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {ERAS.map((eraId) => {
              const d = state.eras[eraId];
              return (
                <section
                  key={eraId}
                  className="flex flex-col border border-[#E2E0DA] bg-white p-6"
                >
                  <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#7A5628]">
                    {ERA_SHORT_LABELS[eraId]}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-[#111315]">
                    {d.stateTitle}
                  </h2>
                  <p className="mt-2 text-xs text-[#696E77]">{d.regimeType}</p>
                  <p className="mt-1 text-xs font-medium text-[#1D3B6E]">{d.allianceOrBloc}</p>

                  <p className="mt-4 text-sm leading-relaxed text-[#2B2F34]">
                    {d.executiveSummary}
                  </p>

                  <div className="mt-5 border-t border-[#E2E0DA] pt-4">
                    <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-[#696E77]">
                      Ideologie ed esponenti ({d.ideologies.length})
                    </h3>
                    <ul className="mt-3 space-y-4">
                      {d.ideologies.map((ide, idx) => (
                        <li key={idx} className="border-t border-[#E2E0DA]/70 pt-3 first:border-t-0 first:pt-0">
                          <p className="text-sm font-semibold text-[#111315]">{ide.name}</p>
                          <p className="text-xs text-[#1D3B6E]">{ide.partyOrMovement}</p>
                          <p className="mt-1 text-xs text-[#4A4F55]">
                            {ide.exponents.map((e) => e.name).join(' · ')}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-auto pt-5">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveEra(eraId);
                        setSynopticMode(false);
                      }}
                      className="cursor-pointer text-xs font-medium text-[#1D3B6E] underline underline-offset-4 hover:text-[#142A50]"
                    >
                      Apri scheda integrale {ERA_LABELS[eraId].split(' ')[0]}
                    </button>
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
