import { BookOpen, CheckCircle2, Compass, ScrollText, X } from 'lucide-react';
import { CampaignState, IdeologyStoryEvent } from '../../game/gameTypes';
import { getIdeologyStoryOverview } from '../../game/gameEngine';
import { getSubIdeologySpec, MACRO_GROUP_META } from '../../game/ideologySystem';

interface IdeologyStoryModalProps {
  campaign: CampaignState;
  event: IdeologyStoryEvent;
  onChoose: (choiceId: string) => void;
}

export function IdeologyStoryModal({
  campaign,
  event,
  onChoose,
}: IdeologyStoryModalProps) {
  const player = campaign.nations[campaign.playerSlug];
  const macroMeta = MACRO_GROUP_META[event.ideologyGroup] ?? MACRO_GROUP_META.altre;
  const subSpec = getSubIdeologySpec(player.subIdeology);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ideology-story-title"
      data-testid="ideology-story-modal"
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#060B11]/88 p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-[640px] flex-col overflow-hidden border border-[#3B4E66] bg-[#0F1722] text-[#EEF1F5] shadow-2xl">
        {/* Top ideological accent hairline */}
        <div
          className="h-1 w-full shrink-0"
          style={{ backgroundColor: macroMeta.color }}
          aria-hidden="true"
        />

        {/* Header */}
        <div className="border-b border-[#233245] bg-[#131E2C] px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9AB0C4]">
            <span className="inline-flex items-center gap-2 font-mono uppercase tracking-wider text-[#E5C068]">
              <BookOpen className="h-3.5 w-3.5" />
              Capitolo {event.chapterRoman} · {event.ideologyLabel}
            </span>
            <span className="font-mono tabular-nums text-[#8FA2B6]">
              {player.stateTitle} · {subSpec.shortName}
            </span>
          </div>
          <h2
            id="ideology-story-title"
            className="mt-2 font-serif text-2xl font-semibold leading-tight text-[#F6F3EC]"
          >
            {event.title}
          </h2>
          <p className="mt-1 text-xs font-medium text-[#C8B27A]">{event.subtitle}</p>
        </div>

        {/* Narrative Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <p className="text-sm leading-relaxed text-[#D4DEE9]">{event.narrative}</p>

          <div className="mt-5 space-y-2.5">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#8C9FB3]">
              Scegli la linea di governo
            </span>
            {event.choices.map((choice, idx) => (
              <button
                key={choice.id}
                type="button"
                data-testid={`story-choice-${idx}`}
                onClick={() => onChoose(choice.id)}
                className="group flex w-full cursor-pointer flex-col gap-1 border border-[#2C3F56] bg-[#14202F] px-4 py-3 text-left transition-colors hover:border-[#C89B3C] hover:bg-[#1B2B3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C]"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-semibold text-[#F6F3EC] group-hover:text-[#F5D57A]">
                    {idx + 1}. {choice.label}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] text-[#7DD3FC]">
                    Decidi →
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[11px] text-[#E5C068] tabular-nums">
                  Effetti: {choice.outcomeSummary}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface StoryChronicleDrawerProps {
  campaign: CampaignState;
  onClose: () => void;
}

export function StoryChronicleDrawer({ campaign, onClose }: StoryChronicleDrawerProps) {
  const player = campaign.nations[campaign.playerSlug];
  const overview = getIdeologyStoryOverview(campaign);
  const macroMeta = MACRO_GROUP_META[overview.ideologyGroup] ?? MACRO_GROUP_META.altre;
  const subSpec = getSubIdeologySpec(player.subIdeology);

  return (
    <section
      aria-label="Storia Ideologica e Cronaca Nazionale"
      data-testid="story-chronicle-drawer"
      className="flex h-full w-full flex-col border-r border-[#2B3B4E] bg-[#0E1621] text-[#EEF1F5]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[#243447] px-4 py-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[#F6F3EC]">
            Storia Ideologica · {player.name}
          </h2>
          <p className="text-xs text-[#94A5B8]">
            Arco narrativo guidato dalla dottrina scelta: {subSpec.name} ({overview.ideologyLabel})
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi Storia Ideologica"
          className="flex h-9 w-9 cursor-pointer items-center justify-center border border-[#2B3B4E] bg-[#141E2B] text-[#CBD5E1] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Arc Progress Overview */}
      <div className="border-b border-[#223041] bg-[#121C29] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-3 w-3 shrink-0"
              style={{ backgroundColor: macroMeta.color }}
            />
            <span className="font-serif text-base font-semibold text-[#F6F3EC]">
              Cronaca {overview.ideologyLabel} · {overview.subIdeologyName}
            </span>
          </div>
          <span className="font-mono text-xs text-[#E5C068] tabular-nums">
            Capitoli completati: {overview.completedCount} / {overview.totalCount}
          </span>
        </div>

        <div className="mt-2.5 h-2 w-full bg-[#0A111A]">
          <div
            className="h-full transition-all"
            style={{
              width: `${Math.min(100, (overview.completedCount / Math.max(1, overview.totalCount)) * 100)}%`,
              backgroundColor: macroMeta.color,
            }}
          />
        </div>

        <div className="mt-3 flex items-start gap-2 text-xs text-[#A8B7C7]">
          <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#7DD3FC]" />
          <div>
            {overview.completedCount < overview.totalCount ? (
              <p>
                <strong className="text-[#EEF1F5]">Prossima svolta:</strong>{' '}
                {overview.nextMilestoneHint}
              </p>
            ) : (
              <p className="text-[#6EE7B7]">
                Hai completato tutti i capitoli narrativi dell&apos;arco {overview.ideologyLabel}. Se
                cambi dottrina politica in &ldquo;Politica &amp; Leva&rdquo; o tramite il Focus
                Unificato, si sbloccherà la storia della nuova ideologia.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Chronicle Entries */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8C9FB3]">
          <ScrollText className="h-3.5 w-3.5 text-[#C89B3C]" />
          <span>Cronaca delle Decisioni Storiche ({campaign.storyChronicle.length})</span>
        </div>

        {campaign.storyChronicle.length === 0 ? (
          <div className="mt-3 border border-[#223041] bg-[#111A25] p-5 text-xs leading-relaxed text-[#95A6B8]">
            La storia della tua nazione inizierà nei primi giorni di governo. Fai avanzare il tempo
            o cambia ideologia nel pannello Politica / Focus Unificato per plasmare gli eventi
            storici del tuo regime.
          </div>
        ) : (
          <div className="mt-3 space-y-3">
            {campaign.storyChronicle.map((entry) => {
              const entryMeta = MACRO_GROUP_META[entry.ideologyGroup] ?? MACRO_GROUP_META.altre;
              return (
                <article
                  key={entry.id}
                  className="border border-[#233245] bg-[#111A26] p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#E5C068]">
                      <span
                        className="inline-block h-2 w-2"
                        style={{ backgroundColor: entryMeta.color }}
                      />
                      Cap. {entry.chapterRoman} · {entryMeta.shortLabel}
                    </span>
                    <span className="font-mono text-[10px] text-[#7E90A4] tabular-nums">
                      {entry.dateLabel}
                    </span>
                  </div>
                  <h3 className="mt-1 font-serif text-base font-semibold text-[#F6F3EC]">
                    {entry.title}
                  </h3>
                  <div className="mt-2 flex items-start gap-1.5 text-[#D2DCE8]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                    <span>
                      <strong>Scelta:</strong> {entry.choiceLabel}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[#9FB3C7] tabular-nums">
                    {entry.outcomeSummary}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
