import { useEffect, useMemo, useRef, useState } from 'react';
import { ALL_STATES, STATES_BY_SLUG } from './data/allStates';
import { EraId, IdeologyFamily, RegionId } from './data/types';
import { validateDatasetIntegrity } from './lib/atlasEngine';
import { CompareView } from './components/CompareView';
import { GlobalPoliticsView } from './components/GlobalPoliticsView';
import { GrandStrategyGame } from './components/game/GrandStrategyGame';
import { IdeologiesView } from './components/IdeologiesView';
import { RepositoryArchiveView } from './components/RepositoryArchiveView';
import { StateDossierView } from './components/StateDossierView';
import { StatesAtlasView } from './components/StatesAtlasView';
import { ActiveTab, TopBar } from './components/TopBar';

const BOOKMARKS_STORAGE_KEY = 'atlante_politico_bookmarks_v1';

const FEATURED_SLUGS = [
  'italia',
  'germania',
  'stati-uniti',
  'russia',
  'cina',
  'regno-unito',
];

function loadInitialBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [appMode, setAppMode] = useState<'game' | 'atlas'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'atlas') return 'atlas';
    }
    return 'game';
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('world');
  const [selectedEra, setSelectedEra] = useState<EraId>('modern');
  const [selectedStateSlug, setSelectedStateSlug] = useState<string | null>(null);

  // Atlas filters
  const [regionFilter, setRegionFilter] = useState<RegionId | 'all'>('all');
  const [ideologyFilter, setIdeologyFilter] = useState<IdeologyFamily | 'all'>('all');
  const [depthFilter, setDepthFilter] = useState<
    'all' | 'monografia' | 'scheda_completa' | 'bookmarked'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Comparison state
  const [compareLeft, setCompareLeft] = useState('italia');
  const [compareRight, setCompareRight] = useState('germania');

  // Bookmarks persisted in localStorage
  const [bookmarkedSlugs, setBookmarkedSlugs] = useState<string[]>(loadInitialBookmarks);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarkedSlugs));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [bookmarkedSlugs]);

  const integrityReport = useMemo(() => validateDatasetIntegrity(ALL_STATES), []);

  const featuredMonographs = useMemo(
    () => FEATURED_SLUGS.map((slug) => STATES_BY_SLUG[slug]).filter(Boolean),
    []
  );

  const toggleBookmark = (slug: string) => {
    setBookmarkedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  };

  const handleNavigate = (tab: ActiveTab) => {
    setSelectedStateSlug(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenState = (slug: string, era?: EraId) => {
    if (era) setSelectedEra(era);
    setSelectedStateSlug(slug);
    setActiveTab('states');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreStates = (era?: EraId, family?: IdeologyFamily) => {
    if (era) setSelectedEra(era);
    if (family) {
      setIdeologyFilter(family);
      setRegionFilter('all');
      setDepthFilter('all');
      setSearchQuery('');
    }
    setSelectedStateSlug(null);
    setActiveTab('states');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompareWith = (slug: string) => {
    setCompareLeft(slug);
    setCompareRight(slug === 'germania' ? 'francia' : 'germania');
    setSelectedStateSlug(null);
    setActiveTab('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (appMode === 'game') {
    return (
      <GrandStrategyGame
        allStates={ALL_STATES}
        onOpenAtlas={() => {
          setAppMode('atlas');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  const selectedState = selectedStateSlug ? STATES_BY_SLUG[selectedStateSlug] : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#111315]">
      <TopBar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onQuickSearchClick={() => setAppMode('game')}
      />

      <main className="flex-1">
        {selectedState ? (
          <StateDossierView
            state={selectedState}
            initialEra={selectedEra}
            isBookmarked={bookmarkedSlugs.includes(selectedState.slug)}
            onToggleBookmark={toggleBookmark}
            onBack={() => {
              setSelectedStateSlug(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onCompareWith={handleCompareWith}
          />
        ) : activeTab === 'world' ? (
          <GlobalPoliticsView
            selectedEra={selectedEra}
            onSelectEra={setSelectedEra}
            integrityReport={integrityReport}
            featuredMonographs={featuredMonographs}
            onOpenState={handleOpenState}
            onExploreStates={handleExploreStates}
            onOpenRepository={() => handleNavigate('repository')}
          />
        ) : activeTab === 'states' ? (
          <StatesAtlasView
            allStates={ALL_STATES}
            era={selectedEra}
            onEraChange={setSelectedEra}
            region={regionFilter}
            onRegionChange={setRegionFilter}
            ideologyFamily={ideologyFilter}
            onIdeologyFamilyChange={setIdeologyFilter}
            depthFilter={depthFilter}
            onDepthFilterChange={setDepthFilter}
            query={searchQuery}
            onQueryChange={setSearchQuery}
            bookmarkedSlugs={bookmarkedSlugs}
            onToggleBookmark={toggleBookmark}
            onSelectState={(slug) => handleOpenState(slug, selectedEra)}
            searchInputRef={searchInputRef}
          />
        ) : activeTab === 'ideologies' ? (
          <IdeologiesView
            allStates={ALL_STATES}
            onExploreFamilyInEra={(era, family) => handleExploreStates(era, family)}
          />
        ) : activeTab === 'compare' ? (
          <CompareView
            allStates={ALL_STATES}
            statesBySlug={STATES_BY_SLUG}
            initialLeftSlug={compareLeft}
            initialRightSlug={compareRight}
            onOpenState={handleOpenState}
          />
        ) : (
          <RepositoryArchiveView
            allStates={ALL_STATES}
            statesBySlug={STATES_BY_SLUG}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-[#E2E0DA] bg-[#F3F2EE]/60">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 px-4 py-8 text-xs text-[#4A4F55] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-serif text-base font-semibold text-[#111315]">
              Atlante Politico Mondiale
            </p>
            <p className="mt-0.5 text-[#696E77]">
              Archivio storico-politico comparato · {integrityReport.totalStates} Stati · 1WW
              (1914–1918), 2WW (1939–1945), Era Moderna (1945–2026)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => handleNavigate('world')}
              className="cursor-pointer hover:text-[#111315] hover:underline"
            >
              Politica Mondiale
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('states')}
              className="cursor-pointer hover:text-[#111315] hover:underline"
            >
              Stati ({integrityReport.totalStates})
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('ideologies')}
              className="cursor-pointer hover:text-[#111315] hover:underline"
            >
              Ideologie
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('compare')}
              className="cursor-pointer hover:text-[#111315] hover:underline"
            >
              Confronto
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('repository')}
              className="cursor-pointer hover:text-[#111315] hover:underline"
            >
              Archivio Markdown
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
