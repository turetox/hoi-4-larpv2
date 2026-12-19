import { ArrowRight } from 'lucide-react';
import { GLOBAL_ERAS } from '../data/globalEras';
import {
  ERA_SHORT_LABELS,
  EraId,
  IDEOLOGY_FAMILY_LABELS,
  IdeologyFamily,
  StateRecord,
} from '../data/types';
import { DatasetIntegrityReport } from '../lib/atlasEngine';
import { ArchivalImage } from './ArchivalImage';

interface GlobalPoliticsViewProps {
  selectedEra: EraId;
  onSelectEra: (era: EraId) => void;
  integrityReport: DatasetIntegrityReport;
  featuredMonographs: StateRecord[];
  onOpenState: (slug: string, era?: EraId) => void;
  onExploreStates: (era?: EraId, family?: IdeologyFamily) => void;
  onOpenRepository: () => void;
}

const ERAS_ORDER: EraId[] = ['ww1', 'ww2', 'modern'];

export function GlobalPoliticsView({
  selectedEra,
  onSelectEra,
  integrityReport,
  featuredMonographs,
  onOpenState,
  onExploreStates,
  onOpenRepository,
}: GlobalPoliticsViewProps) {
  const essay = GLOBAL_ERAS[selectedEra];

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Editorial Hero: 2-column balanced stretch layout */}
      <section className="grid grid-cols-1 gap-8 pb-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#696E77]">
              Archivio Storico-Politico Comparato · 1914–2026
            </p>
            <h1 className="mt-4 font-serif text-[clamp(2.3rem,4.2vw,3.65rem)] font-semibold leading-[1.06] tracking-tight text-[#111315]">
              Politica Mondiale, Ideologie ed Esponenti di Tutti gli Stati
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4A4F55]">
              Ricerca enciclopedica sull’evoluzione geopolitica e dottrinale del pianeta e di tutti
              i 197 Stati sovrani e riconosciuti attraverso la Prima Guerra Mondiale, la Seconda
              Guerra Mondiale e l’Era Moderna, completa di correnti partitiche, biografie degli
              esponenti e repository documentale in Markdown.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onExploreStates(selectedEra)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap bg-[#1D3B6E] px-6 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#142A50] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3B6E]"
            >
              <span>Consulta l’Atlante dei 197 Stati</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenRepository}
              className="inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap border border-[#D4D0C8] bg-white px-5 py-2.5 text-sm font-medium text-[#111315] transition-colors duration-150 hover:bg-[#F3F2EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3B6E]"
            >
              Apri Repository Markdown
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <ArchivalImage
            src="./src/assets/images/hero_atlas_cartography_1797500090506.jpg"
            alt="Cartografia geopolitica storica e volumi archivistici sulla diplomazia internazionale"
            caption="Tavola d’apertura — Cartografia politica comparata dei confini e degli equilibri internazionali dal 1914 al 2026."
            fallbackTitle="Atlante Politico Mondiale"
            fallbackSubtitle="Cartografia geopolitica comparata · 1WW, 2WW ed Era Moderna"
            fullHeight
          />
        </div>
      </section>

      {/* Full-width 4-column quantitative proof strip directly adjacent to hero claim */}
      <section
        aria-label="Consistenza quantitativa dell’archivio"
        className="grid grid-cols-2 border-y border-[#E2E0DA] py-6 sm:grid-cols-4"
      >
        <div className="pr-4">
          <p className="font-mono text-2xl font-medium tabular-nums text-[#111315] sm:text-3xl">
            {integrityReport.totalStates}
          </p>
          <p className="mt-1 text-xs text-[#4A4F55]">
            Stati sovrani e riconosciuti (193 ONU + 4)
          </p>
        </div>
        <div className="border-l border-[#E2E0DA] px-4">
          <p className="font-mono text-2xl font-medium tabular-nums text-[#111315] sm:text-3xl">
            {integrityReport.monographCount}
          </p>
          <p className="mt-1 text-xs text-[#4A4F55]">
            Monografie integrali · {integrityReport.compactCount} schede complete
          </p>
        </div>
        <div className="mt-5 border-t border-[#E2E0DA] pt-4 pr-4 sm:mt-0 sm:border-t-0 sm:border-l sm:px-4 sm:pt-0">
          <p className="font-mono text-2xl font-medium tabular-nums text-[#111315] sm:text-3xl">
            {integrityReport.totalIdeologyEntries}
          </p>
          <p className="mt-1 text-xs text-[#4A4F55]">
            Correnti ideologiche schedate nelle 3 epoche
          </p>
        </div>
        <div className="mt-5 border-t border-l border-[#E2E0DA] pt-4 pl-4 sm:mt-0 sm:border-t-0 sm:pt-0">
          <p className="font-mono text-2xl font-medium tabular-nums text-[#111315] sm:text-3xl">
            {integrityReport.totalExponents}
          </p>
          <p className="mt-1 text-xs text-[#4A4F55]">
            Esponenti storici e contemporanei censiti
          </p>
        </div>
      </section>

      {/* Era Selector Bar */}
      <section aria-label="Selezione epoca storica" className="mt-12">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2E0DA] pb-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#696E77]">
              Sezione 01 · Politica Mondiale per Epoca
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#111315]">
              {essay.title}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Epoche della politica mondiale"
            className="flex flex-wrap items-center gap-1 border border-[#E2E0DA] bg-[#F3F2EE] p-1"
          >
            {ERAS_ORDER.map((eraId) => {
              const active = eraId === selectedEra;
              return (
                <button
                  key={eraId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectEra(eraId)}
                  className={`min-h-[40px] cursor-pointer whitespace-nowrap px-4 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3B6E] ${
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
        </div>

        {/* Asymmetric 70/30 Editorial Reading Layout */}
        <article className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Main 8-col Essay Column */}
          <div className="lg:col-span-8">
            <p className="font-serif text-xl italic leading-snug text-[#4A4F55]">
              {essay.subtitle}
            </p>

            <div className="mt-6">
              <ArchivalImage
                src={essay.imagePath}
                alt={essay.title}
                caption={essay.imageCaption}
                fallbackTitle={essay.title}
                fallbackSubtitle={essay.years}
                aspectClass="aspect-[16/9]"
              />
            </div>

            <div className="mt-8 max-w-2xl space-y-6 text-[16px] leading-[1.78] text-[#111315]">
              <p className="first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#1D3B6E]">
                {essay.leadParagraph}
              </p>

              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#111315]">
                  Architettura geopolitica e sistema delle alleanze
                </h3>
                <p className="mt-3 text-[#2B2F34]">{essay.geopoliticalArchitecture}</p>
              </div>

              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#111315]">
                  Trasformazione del panorama ideologico globale
                </h3>
                <p className="mt-3 text-[#2B2F34]">{essay.ideologicalLandscape}</p>
              </div>
            </div>

            {/* Strategic Axes */}
            <div className="mt-10 border-t border-[#E2E0DA] pt-8">
              <h3 className="font-serif text-2xl font-semibold text-[#111315]">
                Grandi blocchi e assi ideologici ({essay.years})
              </h3>
              <div className="mt-6 divide-y divide-[#E2E0DA] border-y border-[#E2E0DA]">
                {essay.axes.map((axis, idx) => (
                  <div key={axis.title} className="py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-serif text-xl font-semibold text-[#111315]">
                        0{idx + 1}. {axis.title}
                      </h4>
                      <span className="font-mono text-xs text-[#696E77]">
                        {axis.keyPowers.length} attori chiave
                      </span>
                    </div>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4A4F55]">
                      {axis.description}
                    </p>
                    <p className="mt-3 text-xs text-[#696E77]">
                      <span className="font-medium text-[#111315]">Potenze e movimenti: </span>
                      {axis.keyPowers.join(' · ')}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span className="font-medium text-[#111315]">Filtra Stati per ideologia:</span>
                      {axis.ideologiesInvolved.map((family) => (
                        <button
                          key={family}
                          type="button"
                          onClick={() => onExploreStates(selectedEra, family)}
                          className="cursor-pointer text-[#1D3B6E] underline decoration-[#1D3B6E]/35 underline-offset-4 transition-colors hover:text-[#142A50] hover:decoration-[#142A50]"
                        >
                          {IDEOLOGY_FAMILY_LABELS[family]}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right 4-col Margin Notes Rail */}
          <aside className="space-y-8 lg:col-span-4">
            {/* Diplomatic Milestones */}
            <div className="border border-[#E2E0DA] bg-white p-6">
              <h3 className="font-serif text-xl font-semibold text-[#111315]">
                Cronologia diplomatica
              </h3>
              <p className="mt-1 text-xs text-[#696E77]">
                Snodi istituzionali e trattati del periodo {essay.years}
              </p>
              <ol className="mt-5 divide-y divide-[#E2E0DA]">
                {essay.diplomaticMilestones.map((item) => (
                  <li key={item.year + item.event} className="py-3.5 first:pt-0 last:pb-0">
                    <p className="font-mono text-xs font-medium tabular-nums text-[#7A5628]">
                      {item.year}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#111315]">{item.event}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4A4F55]">
                      {item.significance}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Key Global Exponents */}
            <div className="border border-[#E2E0DA] bg-white p-6">
              <h3 className="font-serif text-xl font-semibold text-[#111315]">
                Esponenti globali di riferimento
              </h3>
              <ul className="mt-4 divide-y divide-[#E2E0DA]">
                {essay.keyGlobalExponents.map((exp) => (
                  <li key={exp.name} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-sm font-semibold text-[#111315]">{exp.name}</p>
                      {exp.years && (
                        <span className="shrink-0 font-mono text-xs tabular-nums text-[#696E77]">
                          {exp.years}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#1D3B6E]">{exp.role}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4A4F55]">{exp.notes}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Sources */}
            <div className="border-t border-[#E2E0DA] pt-5">
              <h3 className="text-xs font-medium tracking-[0.12em] uppercase text-[#696E77]">
                Fonti storiografiche e documentali
              </h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#4A4F55]">
                {essay.sources.map((src) => (
                  <li key={src}>{src}</li>
                ))}
              </ul>
            </div>
          </aside>
        </article>
      </section>

      {/* Curated Monographs Index Preview */}
      <section className="mt-16 border-t border-[#E2E0DA] pt-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#696E77]">
              Sezione 02 · Monografie in Evidenza ({ERA_SHORT_LABELS[selectedEra]})
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#111315]">
              Potenze e casi-studio principali
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onExploreStates(selectedEra)}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-sm font-medium text-[#1D3B6E] underline decoration-[#1D3B6E]/40 underline-offset-4 hover:text-[#142A50]"
          >
            <span>Vedi tutti i 197 Stati</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-px border border-[#E2E0DA] bg-[#E2E0DA] sm:grid-cols-2 lg:grid-cols-3">
          {featuredMonographs.map((state) => {
            const dossier = state.eras[selectedEra];
            return (
              <button
                key={state.slug}
                type="button"
                onClick={() => onOpenState(state.slug, selectedEra)}
                className="group flex cursor-pointer flex-col justify-between bg-white p-6 text-left transition-colors duration-150 hover:bg-[#FAF9F6] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1D3B6E]"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3 text-xs text-[#696E77]">
                    <span className="truncate">{state.subRegion}</span>
                    <span className="font-mono tabular-nums">{state.isoCode}</span>
                  </div>
                  <h3 className="mt-2 font-serif text-2xl font-semibold text-[#111315] group-hover:text-[#1D3B6E]">
                    {state.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#7A5628]">{dossier.stateTitle}</p>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#4A4F55]">
                    {dossier.executiveSummary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#E2E0DA] pt-3 text-xs text-[#696E77]">
                  <span className="tabular-nums">
                    {dossier.ideologies.length} correnti ·{' '}
                    {dossier.ideologies.reduce((sum, i) => sum + i.exponents.length, 0)} esponenti
                  </span>
                  <span className="font-medium text-[#1D3B6E] group-hover:underline">
                    Apri dossier
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
