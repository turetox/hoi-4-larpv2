import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type ActiveTab = 'world' | 'states' | 'ideologies' | 'compare' | 'repository';

interface TopBarProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
  onQuickSearchClick: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'world', label: 'Politica Mondiale' },
  { id: 'states', label: 'Stati' },
  { id: 'ideologies', label: 'Ideologie' },
  { id: 'compare', label: 'Confronto' },
  { id: 'repository', label: 'Archivio MD' },
];

export function TopBar({ activeTab, onNavigate, onQuickSearchClick }: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (tab: ActiveTab) => {
    onNavigate(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E0DA] bg-[#FAF9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('world')}
          className="cursor-pointer whitespace-nowrap shrink-0 font-serif text-xl font-semibold tracking-tight text-[#111315] transition-colors hover:text-[#1D3B6E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D3B6E] sm:text-2xl"
        >
          Atlante Politico Mondiale
        </button>

        {/* Zone 2: 5 clean single-line text navigation links */}
        <nav
          aria-label="Navigazione principale"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`cursor-pointer whitespace-nowrap shrink-0 border-b pb-0.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D3B6E] ${
                  isActive
                    ? 'border-[#1D3B6E] text-[#111315]'
                    : 'border-transparent text-[#4A4F55] hover:border-[#C5C1B8] hover:text-[#111315]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onQuickSearchClick}
            className="hidden cursor-pointer whitespace-nowrap shrink-0 bg-[#1D3B6E] px-4 py-2 text-xs font-medium tracking-wide text-white transition-colors duration-150 hover:bg-[#142A50] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3B6E] sm:inline-flex"
          >
            Esplora 197 Stati
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Chiudi menu di navigazione' : 'Apri menu di navigazione'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#E2E0DA] bg-white text-[#111315] transition-colors hover:bg-[#F3F2EE] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile disclosure menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Menu mobile"
          className="border-t border-[#E2E0DA] bg-[#FAF9F6] px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col divide-y divide-[#E2E0DA]">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between py-2.5 text-left text-sm font-medium ${
                    isActive ? 'text-[#1D3B6E]' : 'text-[#111315]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="font-mono text-xs text-[#696E77]">Attiva</span>
                  )}
                </button>
              );
            })}
            <div className="pt-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onQuickSearchClick();
                }}
                className="min-h-[44px] w-full cursor-pointer bg-[#1D3B6E] px-4 py-2.5 text-center text-sm font-medium text-white"
              >
                Esplora 197 Stati
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
