import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, FolderOpen, Search } from 'lucide-react';
import { GLOBAL_ERAS } from '../data/globalEras';
import { IDEOLOGIES_CATALOG } from '../data/ideologiesCatalog';
import { StateRecord } from '../data/types';
import {
  buildRepoFileIndex,
  generateGlobalEraMarkdown,
  generateIdeologiesCatalogMarkdown,
  generateRepositoryReadme,
  generateStateMarkdown,
  normalizeText,
  RepoFileDescriptor,
} from '../lib/atlasEngine';

interface RepositoryArchiveViewProps {
  allStates: StateRecord[];
  statesBySlug: Record<string, StateRecord>;
}

function downloadMarkdown(filename: string, content: string) {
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

export function RepositoryArchiveView({
  allStates,
  statesBySlug,
}: RepositoryArchiveViewProps) {
  const allFiles = useMemo(() => buildRepoFileIndex(allStates), [allStates]);
  const [selectedPath, setSelectedPath] = useState<string>('docs/README.md');
  const [categoryFilter, setCategoryFilter] = useState<
    'Tutti' | 'Indice' | 'Politica Mondiale' | 'Ideologie' | 'Stati'
  >('Tutti');
  const [fileSearch, setFileSearch] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredFiles = useMemo(() => {
    const q = normalizeText(fileSearch);
    return allFiles.filter((file) => {
      if (categoryFilter !== 'Tutti' && file.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return normalizeText(`${file.path} ${file.title} ${file.subtitle}`).includes(q);
    });
  }, [allFiles, categoryFilter, fileSearch]);

  const activeFile: RepoFileDescriptor =
    allFiles.find((f) => f.path === selectedPath) ?? allFiles[0];

  const markdownContent = useMemo(() => {
    if (activeFile.path === 'docs/README.md') {
      return generateRepositoryReadme(allStates);
    }
    if (activeFile.eraId) {
      return generateGlobalEraMarkdown(GLOBAL_ERAS[activeFile.eraId]);
    }
    if (activeFile.path === 'docs/ideologie/tassonomia-ideologie.md') {
      return generateIdeologiesCatalogMarkdown(IDEOLOGIES_CATALOG);
    }
    if (activeFile.slug && statesBySlug[activeFile.slug]) {
      return generateStateMarkdown(statesBySlug[activeFile.slug]);
    }
    return '';
  }, [activeFile, allStates, statesBySlug]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdownContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted iframe contexts
    }
  };

  const handleDownloadCurrent = () => {
    const baseName = activeFile.path.split('/').pop() || 'documento.md';
    downloadMarkdown(baseName, markdownContent);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <header className="border-b border-[#E2E0DA] pb-8">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#696E77]">
          Repository Documentale Markdown · {allFiles.length} File Strutturati in docs/
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-[#111315] sm:text-5xl">
          Archivio Markdown pronto per GitHub
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#4A4F55]">
          L’intera ricerca — saggi globali sulle tre epoche, tassonomia delle 12 famiglie
          ideologiche e dossier individuali di tutti i {allStates.length} Stati — è già generata
          come repository documentale nella cartella <code className="font-mono text-xs text-[#111315]">docs/</code> del
          progetto, pronta per la sincronizzazione diretta su GitHub.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: File Tree Browser */}
        <aside className="flex flex-col border border-[#E2E0DA] bg-white lg:col-span-4">
          <div className="border-b border-[#E2E0DA] p-4">
            <div className="relative">
              <label htmlFor="repo-file-search" className="sr-only">
                Filtra file nella repository Markdown
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#696E77]"
                aria-hidden="true"
              />
              <input
                id="repo-file-search"
                type="search"
                value={fileSearch}
                onChange={(e) => setFileSearch(e.target.value)}
                placeholder="Cerca file (es. italia, ww1, readme)..."
                className="min-h-[40px] w-full border border-[#D4D0C8] bg-[#FAF9F6] py-2 pr-3 pl-9 text-xs text-[#111315] placeholder:text-[#696E77] focus:border-[#1D3B6E] focus:outline-none"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs">
              {(['Tutti', 'Indice', 'Politica Mondiale', 'Ideologie', 'Stati'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`cursor-pointer border-b pb-0.5 font-medium transition-colors ${
                      categoryFilter === cat
                        ? 'border-[#1D3B6E] text-[#111315]'
                        : 'border-transparent text-[#696E77] hover:text-[#111315]'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-[#E2E0DA] bg-[#F3F2EE] px-4 py-2 text-xs text-[#696E77]">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>docs/</span>
            </span>
            <span className="font-mono tabular-nums">{filteredFiles.length} file</span>
          </div>

          <ul className="max-h-[540px] divide-y divide-[#E2E0DA] overflow-y-auto">
            {filteredFiles.map((file) => {
              const active = file.path === activeFile.path;
              return (
                <li key={file.path}>
                  <button
                    type="button"
                    onClick={() => setSelectedPath(file.path)}
                    aria-current={active ? 'true' : undefined}
                    className={`flex w-full cursor-pointer items-start gap-2.5 px-4 py-3 text-left ${
                      active
                        ? 'bg-[#E9EEF5] text-[#111315]'
                        : 'bg-white text-[#111315] hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <FileText
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        active ? 'text-[#1D3B6E]' : 'text-[#696E77]'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-xs font-semibold ${
                          active ? 'text-[#1D3B6E]' : 'text-[#111315]'
                        }`}
                      >
                        {file.title}
                      </p>
                      <p
                        className={`mt-0.5 truncate font-mono text-[11px] ${
                          active ? 'text-[#2B3F61]' : 'text-[#696E77]'
                        }`}
                      >
                        {file.path}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Right: Markdown Source Preview */}
        <section className="flex flex-col border border-[#E2E0DA] bg-white lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E0DA] bg-[#F3F2EE] px-5 py-3.5">
            <div className="min-w-0">
              <p className="truncate font-mono text-xs font-medium text-[#111315]">
                {activeFile.path}
              </p>
              <p className="text-xs text-[#696E77]">{activeFile.subtitle}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap border border-[#D4D0C8] bg-white px-3 py-1.5 text-xs font-medium text-[#111315] hover:bg-[#FAF9F6]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#14532D]" aria-hidden="true" />
                    <span>Copiato</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copia Markdown</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadCurrent}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap bg-[#1D3B6E] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#142A50]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Scarica .md</span>
              </button>
            </div>
          </div>

          <pre className="max-h-[620px] overflow-auto bg-[#FAF9F6] p-6 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#1F2328]">
            {markdownContent}
          </pre>
        </section>
      </div>
    </div>
  );
}
