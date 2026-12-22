import { useEffect, useState } from 'react';

interface TutorialSpotlightProps {
  /** CSS selector(s) pointing at the exact UI button to highlight */
  selector: string | null;
  /** Short callout label shown next to the target button (e.g., "Premi Focus Tree") */
  label: string;
  enabled: boolean;
}

interface TargetBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

/**
 * Non-blocking visual spotlight overlay that highlights the exact control the tutorial
 * asks the player to press, with a high-contrast gold target ring and directional callout.
 */
export function TutorialSpotlight({ selector, label, enabled }: TutorialSpotlightProps) {
  const [box, setBox] = useState<TargetBox | null>(null);

  useEffect(() => {
    if (!enabled || !selector) {
      setBox(null);
      return;
    }

    let rafId = 0;
    let lastSig = '';

    const measure = () => {
      try {
        const candidates = selector
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        let found: HTMLElement | null = null;
        for (const sel of candidates) {
          const el = document.querySelector<HTMLElement>(sel);
          if (el) {
            const r = el.getBoundingClientRect();
            if (r.width > 4 && r.height > 4) {
              found = el;
              break;
            }
          }
        }
        if (!found) {
          if (lastSig !== 'none') {
            lastSig = 'none';
            setBox(null);
          }
          return;
        }
        const rect = found.getBoundingClientRect();
        const sig = `${Math.round(rect.top)}:${Math.round(rect.left)}:${Math.round(rect.width)}:${Math.round(rect.height)}`;
        if (sig !== lastSig) {
          lastSig = sig;
          setBox({
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          });
        }
      } catch {
        setBox(null);
      }
    };

    const tick = () => {
      measure();
      rafId = window.requestAnimationFrame(tick);
    };

    measure();
    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [selector, enabled]);

  if (!enabled || !box) return null;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const placeBelow = box.top < 110;
  const placeAbove = !placeBelow && box.top + box.height > vh - 96;
  const calloutY = placeBelow
    ? Math.min(vh - 44, box.top + box.height + 10)
    : placeAbove
      ? Math.max(12, box.top - 38)
      : Math.min(vh - 44, box.top + box.height + 10);
  const calloutCenterX = Math.max(108, Math.min(vw - 108, box.left + box.width / 2));

  return (
    <div
      data-testid="tutorial-spotlight"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      {/* Pulsing Brass Target Frame */}
      <div
        className="fixed border-2 border-[#FDE68A] shadow-[0_0_0_3px_rgba(200,155,60,0.45),0_0_24px_rgba(245,213,122,0.75)] transition-all duration-150"
        style={{
          top: box.top - 4,
          left: box.left - 4,
          width: box.width + 8,
          height: box.height + 8,
        }}
      >
        <div className="h-full w-full animate-pulse border border-[#C89B3C]/90" />
      </div>

      {/* Directional Pointer Callout */}
      <div
        className="fixed -translate-x-1/2 border border-[#F5D57A] bg-[#1D1609]/96 px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#FDE68A] shadow-xl whitespace-nowrap"
        style={{
          top: calloutY,
          left: calloutCenterX,
        }}
      >
        <span>
          {placeAbove ? '↓ ' : '↑ '}
          PREMI QUI · {label}
        </span>
      </div>
    </div>
  );
}
