import { useEffect, useState } from 'react';
import {
  Anchor,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crosshair,
  FlaskConical,
  GitBranch,
  Info,
  Map,
  ShieldAlert,
  X,
} from 'lucide-react';

interface TutorialOverlayProps {
  onClose: () => void;
  onJumpToDrawer?: (drawer: 'focus' | 'naval' | 'story' | 'politics' | 'research') => void;
  onStartPlayableTutorial?: () => void;
}

interface SchematizedGuideTopic {
  shortTab: string;
  title: string;
  subtitle: string;
  whereToClick: string;
  actionSequence: string[];
  whyItMatters: string[];
  icon: typeof Map;
  drawerAction?: {
    label: string;
    drawer: 'focus' | 'naval' | 'story' | 'politics' | 'research';
  };
}

const GUIDE_TOPICS: SchematizedGuideTopic[] = [
  {
    shortTab: '1. Armate & Terreno',
    title: 'Muovere le Armate e Leggere il Terreno',
    subtitle: 'Schema 1 di 6 · Controllo Truppe sulla Mappa',
    whereToClick: 'Barra Armate in basso a sinistra («1ª», «Tutte», «Avanza») + Barra Lenti in basso a destra («Terreno»).',
    actionSequence: [
      'Clicca «1ª» o «Tutte» nella barra Armate in basso a sinistra.',
      'Fai clic sinistro (o Tasto Destro) su una provincia per ordinare la marcia e leggere i giorni di arrivo.',
      'Premi «Terreno» in basso a destra per visualizzare Pianure, Montagne, Foreste e Città.',
    ],
    whyItMatters: [
      'Pianura: +10% Attacco e +15% Velocità di marcia (ideale per sfondamenti rapidi).',
      'Montagna: -30% Attacco e +42% Difesa nemica — evita attacchi frontali e aggira il fronte.',
    ],
    icon: Map,
  },
  {
    shortTab: '2. Focus Tree',
    title: 'Albero Focus Unificato (Politica + Industria)',
    subtitle: 'Schema 2 di 6 · Direzione Strategica',
    whereToClick: 'Barra Comandi in alto → pulsante «Focus Tree» (primo tasto a sinistra).',
    actionSequence: [
      'Premi «Focus Tree» nella barra comandi in alto.',
      'Usa i tasti rapidi in cima al pannello per saltare tra Ala Politica e Ala Industriale/Marina.',
      'Clicca un nodo illuminato e premi «Avvia Focus» (o fai doppio clic diretto).',
    ],
    whyItMatters: [
      'Sblocca fabbriche civili/militari, nuovi slot ricerca, cantieri navali e cambi di regime.',
      'Un Focus avanza automaticamente giorno per giorno: non lasciarlo mai vuoto!',
    ],
    icon: GitBranch,
    drawerAction: {
      label: 'Apri Focus Tree ora',
      drawer: 'focus',
    },
  },
  {
    shortTab: '3. Ricerca & PP',
    title: 'Ricerca Tecnologica e Potere Politico (PP)',
    subtitle: 'Schema 3 di 6 · Economia e Vantaggio Tecnologico',
    whereToClick: 'Barra Comandi in alto → «Ricerca» (2° tasto) e lettura live dei «PP +/g» in cima a sinistra.',
    actionSequence: [
      'Premi «Ricerca» nella barra comandi in alto.',
      'Clicca uno «Slot Ricerca Libero» nel cassetto a sinistra.',
      'Scegli una tecnologia (Fanteria, Corazzati, Industria, Marina) e premi «Avvia Ricerca».',
    ],
    whyItMatters: [
      'Ogni tecnologia completata potenzia in modo permanente Attacco, Difesa, Velocità e produzione.',
      'Il Potere Politico (PP) cresce ogni giorno: spendilo in «Politica & Leva» per leggi di coscrizione e divisioni.',
    ],
    icon: FlaskConical,
    drawerAction: {
      label: 'Apri Ricerca ora',
      drawer: 'research',
    },
  },
  {
    shortTab: '4. Politica & Storia',
    title: '42 Dottrine Politiche e Storia Ideologica',
    subtitle: 'Schema 4 di 6 · Consenso, Leva e Narrativa',
    whereToClick: 'Barra Comandi in alto → «Politica & Leva» (3° tasto) e «Storia» (5° tasto).',
    actionSequence: [
      'Apri «Politica & Leva» per aumentare la legge di coscrizione e reclutare nuove divisioni.',
      'Scegli una delle 42 sotto-ideologie oppure cambia regime tramite l’Albero Focus.',
      'Apri «Storia» per rivedere i 4 capitoli narrativi della tua ideologia e le scelte fatte.',
    ],
    whyItMatters: [
      'Leggi di leva più alte aumentano la Manodopera disponibile per rimpiazzare le perdite in guerra.',
      'Ogni blocco ideologico sblocca eventi decisionali con bonus unici su stabilità, guerra e fabbriche.',
    ],
    icon: BookOpen,
    drawerAction: {
      label: 'Apri Politica & Leva ora',
      drawer: 'politics',
    },
  },
  {
    shortTab: '5. Marina & Sbarchi',
    title: 'Flotta, Bombardamenti e Sbarchi Anfibi',
    subtitle: 'Schema 5 di 6 · Operazioni Navali',
    whereToClick: 'Barra Comandi in alto → pulsante «Marina» (4° tasto).',
    actionSequence: [
      'Premi «Marina» in alto per costruire nuove navi da guerra nei tuoi porti.',
      'Prima di uno sbarco, usa «Bombardamento Navale» sulla costa nemica per indebolirne le difese.',
      'Seleziona porto di partenza, costa bersaglio e divisioni, poi avvia lo «Sbarco Anfibio».',
    ],
    whyItMatters: [
      'Ti consente di invadere isole o aprire un secondo fronte alle spalle delle difese nemiche.',
      'Una flotta superiore riduce drasticamente le perdite durante l’attraversamento del mare.',
    ],
    icon: Anchor,
    drawerAction: {
      label: 'Apri Comando Marina ora',
      drawer: 'naval',
    },
  },
  {
    shortTab: '6. Guerra & Pace',
    title: 'Diplomazia, Ultimatum e Conferenza di Pace',
    subtitle: 'Schema 6 di 6 · Dichiarazioni e Annessioni',
    whereToClick: 'Clicca qualsiasi Stato straniero direttamente sulla mappa → si apre l’Ispettore Diplomatico a destra.',
    actionSequence: [
      'Clicca la nazione bersaglio sulla mappa per aprire la scheda a destra.',
      'Premi «Giustifica Guerra» (o «Invia Ultimatum» se hai netta superiorità militare).',
      'Appena il Casus Belli è pronto, premi «Dichiara Guerra», togli la pausa (Spazio) e conquista le province!',
    ],
    whyItMatters: [
      'Se un Ultimatum viene rifiutato ottieni subito un Casus Belli immediato senza attendere.',
      'Quando il nemico capitola si apre la Conferenza di Pace per annettere le regioni o creare uno Stato Fantoccio.',
    ],
    icon: ShieldAlert,
  },
];

export function TutorialOverlay({
  onClose,
  onJumpToDrawer,
  onStartPlayableTutorial,
}: TutorialOverlayProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const topic = GUIDE_TOPICS[stepIdx];
  const Icon = topic.icon;
  const isLast = stepIdx === GUIDE_TOPICS.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && stepIdx < GUIDE_TOPICS.length - 1) {
        setStepIdx((s) => s + 1);
      } else if (e.key === 'ArrowLeft' && stepIdx > 0) {
        setStepIdx((s) => s - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepIdx, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutorial-dialog-title"
      data-testid="tutorial-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060B11]/86 p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-[720px] flex-col border-2 border-[#594B30] bg-[#0F1722] text-[#EEF1F5] shadow-2xl">
        {/* 6-Step Progress Bar */}
        <div className="grid grid-cols-6 gap-0.5 bg-[#0A1018] p-1">
          {GUIDE_TOPICS.map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 transition-colors ${
                idx <= stepIdx ? 'bg-[#D4A74A]' : 'bg-[#1D2B3C]'
              }`}
            />
          ))}
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#233245] bg-[#131E2C] px-5 py-3.5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#C89B3C]/70 bg-[#1B2736] text-[#E5C068]">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#E5C068]">
                {topic.subtitle}
              </span>
              <h2
                id="tutorial-dialog-title"
                className="mt-0.5 font-serif text-xl font-semibold text-[#F6F3EC]"
              >
                {topic.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Guida"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#141E2B] text-[#CBD5E1] hover:border-[#C89B3C] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Topic Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[#223041] bg-[#0C131D] px-4 py-2">
          {GUIDE_TOPICS.map((t, idx) => (
            <button
              key={t.shortTab}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`h-7 shrink-0 cursor-pointer border px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                idx === stepIdx
                  ? 'border-[#C89B3C] bg-[#262013] font-semibold text-[#FDE68A]'
                  : 'border-[#243344] bg-[#131C28] text-[#9EB0C3] hover:border-[#49617C] hover:text-white'
              }`}
            >
              {t.shortTab}
            </button>
          ))}
        </div>

        {/* Schematized 3-Block Body */}
        <div className="space-y-3 overflow-y-auto px-5 py-4">
          {/* 1. DOVE SI TROVA */}
          <div className="border border-[#7A6232] bg-[#1D180E] p-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#F5D57A]">
              <Crosshair className="h-3.5 w-3.5 text-[#F5D57A]" />
              <span>Dove premere</span>
            </div>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-[#FFF7E0]">
              {topic.whereToClick}
            </p>
          </div>

          {/* 2. COSA PREMERE (1 -> 2 -> 3) */}
          <div className="border border-[#2A3C52] bg-[#131F2E] p-3">
            <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[#93C5FD]">
              Cosa fare (passo dopo passo)
            </span>
            <ol className="mt-2 space-y-1.5">
              {topic.actionSequence.map((stepLine, i) => (
                <li key={i} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#E2E8F0]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-[#496380] bg-[#1A2A3D] font-mono text-[11px] font-bold text-[#F5D57A]">
                    {i + 1}
                  </span>
                  <span>{stepLine}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* 3. PERCHÉ LO PREMI */}
          <div className="border border-[#2A4C3E] bg-[#10221C] p-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#6EE7B7]">
              <Info className="h-3.5 w-3.5 text-[#6EE7B7]" />
              <span>Perché lo premi</span>
            </div>
            <ul className="mt-1.5 space-y-1">
              {topic.whyItMatters.map((reason, i) => (
                <li key={i} className="text-xs leading-relaxed text-[#D1FAE5]">
                  · {reason}
                </li>
              ))}
            </ul>
          </div>

          {topic.drawerAction && onJumpToDrawer && (
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => {
                  const target = topic.drawerAction!.drawer;
                  onClose();
                  onJumpToDrawer(target);
                }}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 border border-[#517196] bg-[#16273A] px-3.5 py-1.5 text-xs font-semibold text-[#BAE6FD] transition-colors hover:border-[#C89B3C] hover:text-[#F5D57A]"
              >
                <span>{topic.drawerAction.label} →</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#233245] bg-[#111A25] px-5 py-3">
          <div className="flex items-center gap-2">
            {onStartPlayableTutorial && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartPlayableTutorial();
                }}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-[#518468] bg-[#13291F] px-3 text-xs font-semibold text-[#C6F6D5] hover:border-[#6EE7B7] hover:text-white"
              >
                <Compass className="h-3.5 w-3.5 text-[#6EE7B7]" />
                <span>Avvia Tutorial Interattivo</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-h-[36px] cursor-pointer px-2 text-xs font-medium text-[#95A6B8] hover:text-white"
            >
              Chiudi
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
              className={`inline-flex min-h-[36px] items-center gap-1 border px-3 text-xs font-medium ${
                stepIdx === 0
                  ? 'cursor-not-allowed border-[#223041] bg-[#131C26] text-[#5B6B7D]'
                  : 'cursor-pointer border-[#31445A] bg-[#162231] text-[#DCE4EE] hover:border-[#C89B3C]'
              }`}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Indietro</span>
            </button>

            <button
              type="button"
              data-testid="tutorial-next-btn"
              onClick={() => {
                if (isLast) onClose();
                else setStepIdx((s) => s + 1);
              }}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 border border-[#DFB963] bg-[#C89B3C] px-4 text-xs font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
            >
              <span>{isLast ? 'Ho Capito' : 'Avanti'}</span>
              {!isLast && <ChevronRight className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
