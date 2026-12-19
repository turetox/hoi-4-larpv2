import { RefObject, useMemo } from 'react';
import { Bookmark, BookmarkCheck, RotateCcw, Search, X } from 'lucide-react';
import {
  ERA_SHORT_LABELS,
  EraId,
  IDEOLOGY_FAMILY_LABELS,
  IdeologyFamily,
  REGION_LABELS,
  RegionId,
  StateRecord,
} from '../data/types';
import { filterStates } from '../lib/atlasEngine';
import { NationFlag } from './game/NationFlag';

interface StatesAtlasViewProps {
  allStates: StateRecord[];
  era: EraId;
  onEraChange: (era: EraId) => void;
  region: RegionId | 'all';
  onRegionChange: (region: RegionId | 'all') => void;
  ideologyFamily: IdeologyFamily | 'all';
  onIdeologyFamilyChange: (family: IdeologyFamily | 'all') => void;
  depthFilter: 'all' | 'monografia' | 'scheda_completa' | 'bookmarked';
  onDepthFilterChange: (depth: 'all' | 'monografia' | 'scheda_completa' | 'bookmarked') => void;
  query: string;
  onQueryChange: (q: string) => void;
  bookmarkedSlugs: string[];
  onToggleBookmark: (slug: string) => void;
  onSelectState: (slug: string) => void;
  searchInputRef?: RefObject<HTMLInputElement | null>;
}

const ERAS: EraId[] = ['ww1', 'ww2', 'modern'];
const REGIONS: (RegionId | 'all')[] = ['all', 'europa', 'asia', 'africa', 'americhe', 'oceania'];
const IDEOLOGY_FAMILIES = Object.keys(IDEOLOGY_FAMILY_LABELS) as IdeologyFamily[];

export function StatesAtlasView({
  allStates,
  era,
  onEraChange,
  region,
  onRegionChange,
  ideologyFamily,
  onIdeologyFamilyChange,
  depthFilter,
  onDepthFilterChange,
  query,
  onQueryChange,
  bookmarkedSlugs,
  onToggleBookmark,
  onSelectState,
  searchInputRef,
}: StatesAtlasViewProps) {
  const bookmarkSet = useMemo(() => new Set(bookmarkedSlugs), [bookmarkedSlugs]);

  const regionCounts = useMemo(() => {
    const counts: Record<RegionId | 'all', number> = {
      all: allStates.length,
      europa: 0,
      asia: 0,
      africa: 0,
      americhe: 0,
      oceania: 0,
    };
    for (const s of allStates) {
      counts[s.region] += 1;
    }
    return counts;
  }, [allStates]);

  const filteredStates = useMemo(
    () =>
      filterStates(allStates, {
        query,
        era,
        region,
        ideologyFamily,
        depthTier:
          depthFilter === 'monografia' || depthFilter === 'scheda_completa'
            ? depthFilter
            : 'all',
        onlyBookmarked: depthFilter === 'bookmarked',
        bookmarkedSlugs,
      }),
    [allStates, query, era, region, ideologyFamily, depthFilter, bookmarkedSlugs]
  );

  const hasActiveFilters =
    query.trim() !== '' ||
    region !== 'all' ||
    ideologyFamily !== 'all' ||
    depthFilter !== 'all';

  const resetAllFilters = () => {
    onQueryChange('');
    onRegionChange('all');
    onIdeologyFamilyChange('all');
    onDepthFilterChange('all');
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      {/* Page Header */}
      <header className="flex flex-col justify-between gap-6 border-b border-[#E2E0DA] pb-8 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#696E77]">
            Catalogo Integrale · {allStates.length} Stati Sovrani e Riconosciuti
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#111315] sm:text-5xl">
            Atlante Politico degli Stati del Mondo
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4A4F55]">
            Cerca per Stato, denominazione storica, corrente ideologica, partito o nome di un
            esponente (es. <span className="font-medium text-[#111315]">Gramsci</span>,{' '}
            <span className="font-medium text-[#111315]">Wilson</span>,{' '}
            <span className="font-medium text-[#111315]">Perón</span>,{' '}
            <span className="font-medium text-[#111315]">Mandela</span>,{' '}
            <span className="font-medium text-[#111315]">Ho Chi Minh</span>).
          </p>
        </div>

        {/* Era Lens Selector */}
        <div
          role="tablist"
          aria-label="Epoca visualizzata nelle schede"
          className="flex flex-wrap items-center gap-1 border border-[#E2E0DA] bg-[#F3F2EE] p-1"
        >
          {ERAS.map((eraId) => {
            const active = eraId === era;
            return (
              <button
                key={eraId}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onEraChange(eraId)}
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
      </header>

      {/* Filter & Search Bar */}
      <section aria-label="Filtri e ricerca nell’atlante" className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search input */}
          <div className="relative md:col-span-6">
            <label htmlFor="atlas-search" className="sr-only">
              Cerca Stato, ideologia, partito o esponente
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#696E77]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="atlas-search"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Cerca Stato, ideologia, partito o esponente..."
              className="min-h-[44px] w-full border border-[#D4D0C8] bg-white py-2.5 pr-10 pl-10 text-sm text-[#111315] placeholder:text-[#696E77] focus:border-[#1D3B6E] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Cancella testo di ricerca"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer p-1 text-[#696E77] hover:text-[#111315]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Ideology family select */}
          <div className="md:col-span-3">
            <label htmlFor="ideology-filter" className="sr-only">
              Filtra per famiglia ideologica
            </label>
            <select
              id="ideology-filter"
              value={ideologyFamily}
              onChange={(e) =>
                onIdeologyFamilyChange(e.target.value as IdeologyFamily | 'all')
              }
              className="min-h-[44px] w-full cursor-pointer border border-[#D4D0C8] bg-white px-3.5 py-2.5 text-sm text-[#111315] focus:border-[#1D3B6E] focus:outline-none"
            >
              <option value="all">Tutte le 12 famiglie ideologiche</option>
              {IDEOLOGY_FAMILIES.map((fam) => (
                <option key={fam} value={fam}>
                  {IDEOLOGY_FAMILY_LABELS[fam]}
                </option>
              ))}
            </select>
          </div>

          {/* Depth / Bookmarks select */}
          <div className="md:col-span-3">
            <label htmlFor="depth-filter" className="sr-only">
              Filtra per livello di approfondimento o salvati
            </label>
            <select
              id="depth-filter"
              value={depthFilter}
              onChange={(e) =>
                onDepthFilterChange(
                  e.target.value as 'all' | 'monografia' | 'scheda_completa' | 'bookmarked'
                )
              }
              className="min-h-[44px] w-full cursor-pointer border border-[#D4D0C8] bg-white px-3.5 py-2.5 text-sm text-[#111315] focus:border-[#1D3B6E] focus:outline-none"
            >
              <option value="all">Tutti i {allStates.length} Stati</option>
              <option value="monografia">Solo Monografie integrali (30)</option>
              <option value="scheda_completa">Schede complete (167)</option>
              <option value="bookmarked">Salvati nell’Archivio ({bookmarkedSlugs.length})</option>
            </select>
          </div>
        </div>

        {/* Regional tabs + results count */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E0DA] pb-4">
          <div
            role="group"
            aria-label="Filtra per area geografica"
            className="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            {REGIONS.map((r) => {
              const active = r === region;
              const label = r === 'all' ? 'Tutti i continenti' : REGION_LABELS[r];
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => onRegionChange(r)}
                  className={`cursor-pointer whitespace-nowrap border-b pb-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#1D3B6E] text-[#111315]'
                      : 'border-transparent text-[#4A4F55] hover:text-[#111315]'
                  }`}
                >
                  {label}{' '}
                  <span className="font-mono tabular-nums text-[#696E77]">({regionCounts[r]})</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4 text-xs text-[#4A4F55]">
            <span data-testid="states-result-count" className="font-mono tabular-nums">
              {filteredStates.length} / {allStates.length} Stati
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex cursor-pointer items-center gap-1 font-medium text-[#1D3B6E] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Azzera filtri</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* States Catalog Grid */}
      {filteredStates.length === 0 ? (
        <div className="mt-10 border border-[#E2E0DA] bg-white p-12 text-center">
          <p className="font-serif text-2xl font-semibold text-[#111315]">
            Nessuno Stato corrisponde ai criteri selezionati
          </p>
          <p className="mt-2 text-sm text-[#4A4F55]">
            Prova a rimuovere il filtro per famiglia ideologica o a cambiare l’epoca di
            riferimento ({ERA_SHORT_LABELS[era]}).
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-6 min-h-[42px] cursor-pointer bg-[#1D3B6E] px-5 py-2 text-xs font-medium text-white hover:bg-[#142A50]"
          >
            Mostra tutti i {allStates.length} Stati
          </button>
        </div>
      ) : (
        <div
          data-testid="states-grid"
          className="mt-8 grid grid-cols-1 gap-px border border-[#E2E0DA] bg-[#E2E0DA] md:grid-cols-2 lg:grid-cols-3"
        >
          {filteredStates.map((state) => {
            const dossier = state.eras[era];
            const saved = bookmarkSet.has(state.slug);
            const exponentNames = dossier.ideologies
              .flatMap((i) => i.exponents.map((e) => e.name))
              .slice(0, 3);
            const familyLabels = Array.from(
              new Set(dossier.ideologies.map((i) => IDEOLOGY_FAMILY_LABELS[i.family]))
            ).slice(0, 3);

            return (
              <article
                key={state.slug}
                className="flex flex-col justify-between bg-white p-6 transition-colors duration-150 hover:bg-[#FAF9F6]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2 text-xs text-[#696E77]">
                      <NationFlag
                        slug={state.slug}
                        isoCode={state.isoCode}
                        era={era}
                        size="xs"
                        title={state.name}
                      />
                      <span className="truncate">
                        <span>{REGION_LABELS[state.region]}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">{state.isoCode}</span>
                        {state.depthTier === 'monografia' && (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="font-medium text-[#7A5628]">Monografia</span>
                          </>
                        )}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(state.slug)}
                      aria-label={
                        saved
                          ? `Rimuovi ${state.name} dai salvati`
                          : `Salva ${state.name} nell’archivio`
                      }
                      aria-pressed={saved}
                      className="cursor-pointer p-1 text-[#696E77] transition-colors hover:text-[#1D3B6E]"
                    >
                      {saved ? (
                        <BookmarkCheck className="h-4 w-4 text-[#1D3B6E]" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectState(state.slug)}
                    className="mt-2 block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3B6E]"
                  >
                    <h2 className="font-serif text-2xl font-semibold text-[#111315] hover:text-[#1D3B6E]">
                      {state.name}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-[#7A5628]">{dossier.stateTitle}</p>
                  </button>

                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#4A4F55]">
                    {dossier.regimeType}
                  </p>

                  <div className="mt-4 space-y-1.5 border-t border-[#E2E0DA] pt-3 text-xs">
                    <p className="line-clamp-1 text-[#2B2F34]">
                      <span className="font-medium text-[#111315]">Ideologie: </span>
                      {familyLabels.join(' · ')}
                    </p>
                    <p className="line-clamp-1 text-[#4A4F55]">
                      <span className="font-medium text-[#111315]">Esponenti: </span>
                      {exponentNames.join(', ')}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between pt-2 text-xs">
                  <span className="font-mono tabular-nums text-[#696E77]">
                    {dossier.ideologies.length}{' '}
                    {dossier.ideologies.length === 1 ? 'corrente' : 'correnti'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectState(state.slug)}
                    className="cursor-pointer font-medium text-[#1D3B6E] underline decoration-[#1D3B6E]/35 underline-offset-4 hover:text-[#142A50] hover:decoration-[#142A50]"
                  >
                    Apri scheda {state.name}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
