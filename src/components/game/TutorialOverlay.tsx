import { useEffect, useState } from 'react';
import {
  Anchor,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  Map,
  ShieldAlert,
  Sliders,
  X,
} from 'lucide-react';

interface TutorialOverlayProps {
  onClose: () => void;
  onJumpToDrawer?: (drawer: 'focus' | 'naval' | 'story' | 'politics' | 'research') => void;
  onStartPlayableTutorial?: () => void;
}

interface TutorialStep {
  title: string;
  subtitle: string;
  body: string[];
  tip: string;
  icon: typeof Map;
  drawerAction?: {
    label: string;
    drawer: 'focus' | 'naval' | 'story' | 'politics' | 'research';
  };
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'Mappa, Armate e Bonus/Malus del Terreno',
    subtitle: 'Passo 1 di 6 · Controllo Truppe & Terreni',
    body: [
      'Usa la barra Armate in basso per selezionare una singola armata o "Tutte" con un clic, poi fai clic o Tasto Destro su qualsiasi provincia raggiungibile per tracciare la marcia (con anteprima dei giorni!).',
      'Ogni terreno applica bonus e malus reali: la Pianura dà +10% Attacco e +15% Velocità, mentre Montagna (-30% Att, +42% Dif, -40% Vel), Giungla e Deserto rallentano e causano logoramento. Attiva la lente mappa "Terreno" per studiarli!',
    ],
    tip: 'Suggerimento: fai Tasto Destro su una provincia anche senza armate selezionate per inviare automaticamente la tua armata più vicina.',
    icon: Map,
  },
  {
    title: 'Albero Focus Unificato',
    subtitle: 'Passo 2 di 6 · Politica + Industria + Marina insieme',
    body: [
      'L’Albero Focus unifica in una sola schermata i rami Politici/Ideologici sulla sinistra e i rami Industriali, Scientifici, Militari e Navali sulla destra.',
      'Puoi alternare liberamente focus politici per cambiare regime e focus industriali/navali per ottenere fabbriche, cantieri, navi e slot ricerca extra.',
    ],
    tip: 'Usa i pulsanti di salto rapido in alto nell’Albero Focus per spostarti subito tra Ala Politica e Ala Industriale & Marina.',
    icon: GitBranch,
    drawerAction: {
      label: 'Apri Albero Focus Unificato',
      drawer: 'focus',
    },
  },
  {
    title: 'Storia Ideologica & 42 Dottrine',
    subtitle: 'Passo 3 di 6 · Narrativa Dinamica',
    body: [
      'In base all’ideologia del tuo governo (Comunismo, Fascismo, Nazismo, Democrazia, Teologismo o Altre) si sblocca una storia in 4 capitoli con scelte politiche e conseguenze concrete.',
      'Puoi adottare qualsiasi delle 42 sotto-ideologie dal pannello Consenso & Coscrizione e consultare tutte le scelte compiute nella Cronaca Storia.',
    ],
    tip: 'Se cambi blocco ideologico durante la partita, inizierà automaticamente la linea narrativa della nuova ideologia.',
    icon: BookOpen,
    drawerAction: {
      label: 'Apri Cronaca Storia',
      drawer: 'story',
    },
  },
  {
    title: 'Potere Politico (PP), Difficoltà e Ricerca',
    subtitle: 'Passo 4 di 6 · Gestione delle Risorse',
    body: [
      'Il Potere Politico cresce lentamente ogni giorno (mostrato live accanto ai PP nella barra superiore) e dipende da stabilità, focus attivo e livello di difficoltà scelto.',
      'Scegli con attenzione come spendere i PP tra leggi di coscrizione, reclutamento divisioni, cantieri navali, propaganda e diplomazia.',
    ],
    tip: 'Tieni sempre occupati tutti gli slot di Ricerca Tecnologica per potenziare attacco, difesa e velocità delle tue armate.',
    icon: Sliders,
    drawerAction: {
      label: 'Apri Ricerca Tecnologica',
      drawer: 'research',
    },
  },
  {
    title: 'Marina & Attacchi Navali Anfibi',
    subtitle: 'Passo 5 di 6 · Guerra sui Mari',
    body: [
      'Dal pannello Marina puoi costruire navi da guerra nei tuoi porti costieri, lanciare bombardamenti navali per indebolire le guarnigioni nemiche sulla costa e organizzare sbarchi anfibi oltremare.',
      'Gli sbarchi appaiono sulla mappa come rotte marittime curve con il conteggio dei giorni fino all’assalto. Anche la CPU può tentare sbarchi sulle tue coste.',
    ],
    tip: 'Prima di uno sbarco contro una costa fortificata, esegui un Bombardamento Navale e porta una scorta superiore alla flotta nemica.',
    icon: Anchor,
    drawerAction: {
      label: 'Apri Comando Marina',
      drawer: 'naval',
    },
  },
  {
    title: 'Diplomazia, Ultimatum e Conferenza di Pace',
    subtitle: 'Passo 6 di 6 · Guerra e Trattati',
    body: [
      'Clicca una nazione straniera sulla mappa per aprire l’Ispettore Diplomatico: puoi giustificare una guerra o inviare un Ultimatum.',
      'Gli ultimatum ora sono molto più difficili da far accettare: le nazioni difendono la propria sovranità a meno che la tua superiorità militare non sia schiacciante. Quando vinci una guerra si apre la Conferenza di Pace.',
    ],
    tip: 'Se un ultimatum viene rifiutato ottieni comunque un Casus Belli immediato per attaccare senza attendere i giorni di giustificazione.',
    icon: ShieldAlert,
  },
];

export function TutorialOverlay({
  onClose,
  onJumpToDrawer,
  onStartPlayableTutorial,
}: TutorialOverlayProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const step = TUTORIAL_STEPS[stepIdx];
  const Icon = step.icon;
  const isLast = stepIdx === TUTORIAL_STEPS.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && stepIdx < TUTORIAL_STEPS.length - 1) {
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
      <div className="flex w-full max-w-[600px] flex-col border border-[#3B4F66] bg-[#0F1722] text-[#EEF1F5] shadow-2xl">
        {/* Progress hairline */}
        <div className="h-1 w-full bg-[#182433]">
          <div
            className="h-full bg-[#C89B3C] transition-all"
            style={{ width: `${((stepIdx + 1) / TUTORIAL_STEPS.length) * 100}%` }}
          />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#233245] bg-[#131E2C] px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#C89B3C]/60 bg-[#1B2736] text-[#E5C068]">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <span className="block font-mono text-[11px] uppercase tracking-wider text-[#E5C068]">
                {step.subtitle}
              </span>
              <h2
                id="tutorial-dialog-title"
                className="mt-0.5 font-serif text-2xl font-semibold text-[#F6F3EC]"
              >
                {step.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi Tutorial"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#141E2B] text-[#CBD5E1] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step Content */}
        <div className="space-y-3 px-5 py-5 text-sm leading-relaxed text-[#CBD6E2]">
          {step.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}

          <div className="border border-[#2A3C52] bg-[#131F2E] px-3.5 py-2.5 text-xs text-[#C7D7E8]">
            {step.tip}
          </div>

          {step.drawerAction && onJumpToDrawer && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  const target = step.drawerAction!.drawer;
                  onClose();
                  onJumpToDrawer(target);
                }}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-2 border border-[#517196] bg-[#16273A] px-3 py-1.5 text-xs font-semibold text-[#93C5FD] transition-colors hover:border-[#C89B3C] hover:text-[#F5D57A]"
              >
                <span>{step.drawerAction.label} →</span>
              </button>
            </div>
          )}
        </div>

        {/* Step dots & Footer Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#233245] bg-[#111A25] px-5 py-3.5">
          <div className="flex items-center gap-2">
            {onStartPlayableTutorial && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartPlayableTutorial();
                }}
                className="min-h-[36px] cursor-pointer border border-[#518468] bg-[#13291F] px-3 text-xs font-semibold text-[#C6F6D5] hover:border-[#6EE7B7] hover:text-white"
              >
                Gioca Tutorial Interattivo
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

          <div className="flex items-center gap-1.5" aria-hidden="true">
            {TUTORIAL_STEPS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                tabIndex={-1}
                onClick={() => setStepIdx(idx)}
                className={`h-2 cursor-pointer transition-all ${
                  idx === stepIdx ? 'w-6 bg-[#C89B3C]' : 'w-2 bg-[#2B3E54] hover:bg-[#496380]'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
              className={`inline-flex min-h-[38px] items-center gap-1 border px-3 text-xs font-medium ${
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
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 border border-[#DFB963] bg-[#C89B3C] px-4 text-xs font-semibold text-[#0C1219] hover:bg-[#D9AE52]"
            >
              <span>{isLast ? 'Inizia a Giocare' : 'Avanti'}</span>
              {!isLast && <ChevronRight className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
