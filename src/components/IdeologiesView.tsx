import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { IDEOLOGIES_CATALOG } from '../data/ideologiesCatalog';
import {
  ERA_SHORT_LABELS,
  EraId,
  IdeologyFamily,
  REGION_LABELS,
  RegionId,
  StateRecord,
} from '../data/types';
import { computeIdeologyDistribution } from '../lib/atlasEngine';

interface IdeologiesViewProps {
  allStates: StateRecord[];
  onExploreFamilyInEra: (era: EraId, family: IdeologyFamily) => void;
}

const REGIONS: (RegionId | 'all')[] = ['all', 'europa', 'asia', 'africa', 'americhe', 'oceania'];

export function IdeologiesView({ allStates, onExploreFamilyInEra }: IdeologiesViewProps) {
  const [regionScope, setRegionScope] = useState<RegionId | 'all'>('all');

  const scopedTotal = useMemo(
    () =>
      regionScope === 'all'
        ? allStates.length
        : allStates.filter((s) => s.region === regionScope).length,
    [allStates, regionScope]
  );

  const distribution = useMemo(
    () => computeIdeologyDistribution(allStates, regionScope),
    [allStates, regionScope]
  );

  const statsByFamily = useMemo(
    () => Object.fromEntries(distribution.map((item) => [item.family, item])),
    [distribution]
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <header className="border-b border-[#E2E0DA] pb-8">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#696E77]">
          Tassonomia Comparata · 12 Famiglie Ideologiche
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-[#111315] sm:text-5xl">
          Mappa Diacronica delle Ideologie Politiche
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#4A4F55]">
          Distribuzione statistica delle grandi famiglie dottrinali nei {allStates.length} Stati
          censiti tra Prima Guerra Mondiale, Seconda Guerra Mondiale ed Era Moderna, con
          enciclopedia comparata e accesso diretto agli Stati corrispondenti.
        </p>
      </header>

      {/* Cross-Era Quantitative Matrix */}
      <section aria-label="Distribuzione statistica per epoca" className="mt-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#111315]">
              Diffusione per epoca ({scopedTotal} Stati analizzati)
            </h2>
            <p className="mt-1 text-xs text-[#696E77]">
              Numero di Stati in cui la famiglia ideologica risulta documentata in ciascuna epoca
            </p>
          </div>

          <div
            role="group"
            aria-label="Filtra statistiche per continente"
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5"
          >
            {REGIONS.map((r) => {
              const active = r === regionScope;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegionScope(r)}
                  className={`cursor-pointer whitespace-nowrap border-b pb-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#1D3B6E] text-[#111315]'
                      : 'border-transparent text-[#4A4F55] hover:text-[#111315]'
                  }`}
                >
                  {r === 'all' ? 'Mondo intero' : REGION_LABELS[r]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 overflow-x-auto border border-[#E2E0DA] bg-white">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E2E0DA] bg-[#F3F2EE] text-xs font-medium text-[#4A4F55]">
                <th scope="col" className="px-5 py-3.5">
                  Famiglia ideologica
                </th>
                <th scope="col" className="px-4 py-3.5 text-right font-mono">
                  1WW (1914–18)
                </th>
                <th scope="col" className="px-4 py-3.5 text-right font-mono">
                  2WW (1939–45)
                </th>
                <th scope="col" className="px-4 py-3.5 text-right font-mono">
                  Moderna (1945–26)
                </th>
                <th scope="col" className="px-4 py-3.5 text-right font-mono">
                  Variazione
                </th>
                <th scope="col" className="px-5 py-3.5 text-right">
                  Esplora
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E0DA] text-sm">
              {distribution.map((row) => {
                const maxVal = Math.max(scopedTotal, 1);
                const modernPct = Math.round((row.counts.modern / maxVal) * 100);
                const deltaSign = row.deltaWw1ToModern > 0 ? '+' : '';
                return (
                  <tr
                    key={row.family}
                    className="transition-colors hover:bg-[#FAF9F6]"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#111315]">{row.label}</p>
                      <div className="mt-1.5 h-1.5 w-full max-w-[260px] bg-[#ECEAE4]">
                        <div
                          className="h-full bg-[#1D3B6E]"
                          style={{ width: `${Math.max(modernPct, row.counts.modern > 0 ? 3 : 0)}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[#4A4F55]">
                      {row.counts.ww1}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[#4A4F55]">
                      {row.counts.ww2}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-[#111315]">
                      {row.counts.modern}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-[#7A5628]">
                      {deltaSign}
                      {row.deltaWw1ToModern}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onExploreFamilyInEra('modern', row.family)}
                        className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap text-xs font-medium text-[#1D3B6E] underline decoration-[#1D3B6E]/35 underline-offset-4 hover:text-[#142A50]"
                      >
                        <span>Stati</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Encyclopedic Cards of all 12 Families */}
      <section aria-label="Enciclopedia delle 12 famiglie ideologiche" className="mt-14">
        <h2 className="font-serif text-3xl font-semibold text-[#111315]">
          Enciclopedia storica delle famiglie dottrinali
        </h2>
        <div className="mt-6 space-y-6">
          {IDEOLOGIES_CATALOG.map((item, idx) => {
            const stat = statsByFamily[item.family];
            return (
              <article
                key={item.family}
                className="border border-[#E2E0DA] bg-white p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#E2E0DA] pb-4">
                  <div>
                    <p className="font-mono text-xs text-[#696E77]">
                      Famiglia {String(idx + 1).padStart(2, '0')} / 12
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-semibold text-[#111315] sm:text-3xl">
                      {item.label}
                    </h3>
                  </div>

                  {stat && (
                    <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums text-[#4A4F55]">
                      <span>1WW: {stat.counts.ww1}</span>
                      <span aria-hidden="true">·</span>
                      <span>2WW: {stat.counts.ww2}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#111315]">
                        Moderna: {stat.counts.modern}
                      </span>
                    </div>
                  )}
                </div>

                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#2B2F34]">
                  {item.shortSummary}
                </p>

                <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#E2E0DA] pt-5 lg:grid-cols-3">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="text-xs font-medium tracking-[0.1em] uppercase text-[#7A5628]">
                        {ERA_SHORT_LABELS.ww1}
                      </h4>
                      <button
                        type="button"
                        onClick={() => onExploreFamilyInEra('ww1', item.family)}
                        className="cursor-pointer text-xs font-medium text-[#1D3B6E] hover:underline"
                      >
                        Filtra 1WW
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#4A4F55]">
                      {item.ww1Trajectory}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="text-xs font-medium tracking-[0.1em] uppercase text-[#7A5628]">
                        {ERA_SHORT_LABELS.ww2}
                      </h4>
                      <button
                        type="button"
                        onClick={() => onExploreFamilyInEra('ww2', item.family)}
                        className="cursor-pointer text-xs font-medium text-[#1D3B6E] hover:underline"
                      >
                        Filtra 2WW
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#4A4F55]">
                      {item.ww2Trajectory}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="text-xs font-medium tracking-[0.1em] uppercase text-[#7A5628]">
                        {ERA_SHORT_LABELS.modern}
                      </h4>
                      <button
                        type="button"
                        onClick={() => onExploreFamilyInEra('modern', item.family)}
                        className="cursor-pointer text-xs font-medium text-[#1D3B6E] hover:underline"
                      >
                        Filtra Moderna
                      </button>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#4A4F55]">
                      {item.modernTrajectory}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E0DA] pt-4 text-xs text-[#696E77]">
                  <p>
                    <span className="font-medium text-[#111315]">Autori e teorici chiave: </span>
                    {item.coreTextsAndThinkers.join(' · ')}
                  </p>
                  <p>{item.sources.join(' · ')}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
