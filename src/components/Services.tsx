import { useState } from 'react';
import data from '../content/services.json';
import { useI18n } from '../lib/i18n';
import { Arrow, Eyebrow, SplitHeading, T } from './ui';

/** Editorial list: huge numbers, hairlines, rows that open and invert on hover/focus. */
export default function Services() {
  const { t, loc } = useI18n();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="services" data-theme="dark" className="relative py-[clamp(96px,12vw,180px)]">
      <div className="wrap">
        <div className="mb-[clamp(48px,6vw,96px)] grid items-end gap-8 lg:grid-cols-12">
          <Eyebrow n="04" className="lg:col-span-4">
            {t.services.eyebrow}
          </Eyebrow>
          <div className="flex items-end justify-between gap-6 lg:col-span-8">
            <SplitHeading text={t.services.title} className="display text-[clamp(72px,14vw,240px)]" />
            <span className="display outline-text mb-3 text-[clamp(48px,7vw,120px)]" aria-hidden>
              ({String(data.services.length).padStart(2, '0')})
            </span>
          </div>
        </div>

        <p className="mb-12 max-w-[40ch] text-[clamp(18px,1.6vw,22px)] text-[var(--mute)] lg:ml-[calc(100%/3+1.33rem)]" data-reveal>
          {t.services.lead}
        </p>

        <ul className="border-t hairline">
          {data.services.map((s, i) => {
            const active = open === i;
            return (
              <li key={i} className="group relative overflow-hidden border-b hairline" onPointerEnter={() => setOpen(i)} data-reveal>
                {/* inverse fill sweeping up on the active row */}
                <span
                  className={`pointer-events-none absolute inset-0 origin-bottom bg-[var(--fg)] transition-transform duration-700 ease-[var(--ease-expo)] ${active ? 'scale-y-100' : 'scale-y-0'}`}
                  aria-hidden
                />
                <button
                  type="button"
                  onClick={() => setOpen(active ? null : i)}
                  onFocus={() => setOpen(i)}
                  aria-expanded={active}
                  className={`relative grid w-full grid-cols-[64px_1fr_auto] items-center gap-4 py-5 text-left transition-colors duration-500 md:grid-cols-[140px_1fr_auto] md:py-7 ${active ? 'text-[var(--bg)]' : ''}`}
                >
                  <span className="display text-[clamp(40px,5vw,80px)] leading-none">{String(i + 1).padStart(2, '0')}</span>
                  <span className="display text-[clamp(32px,5vw,84px)] leading-none transition-transform duration-700 ease-[var(--ease-expo)] group-hover:translate-x-3">
                    {loc(s.title)}
                  </span>
                  <span className={`grid h-12 w-12 place-items-center rounded-full border transition-transform duration-700 ${active ? 'rotate-90' : ''}`} style={{ borderColor: 'currentColor' }}>
                    <Arrow className="h-4 w-4" dir="down" />
                  </span>
                </button>
                <div className={`relative grid transition-[grid-template-rows] duration-700 ease-[var(--ease-expo)] ${active ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden">
                    <div className={`grid gap-6 pb-8 md:grid-cols-[140px_1fr_1fr] ${active ? 'text-[var(--bg)]' : ''}`}>
                      <span />
                      <T v={s.text} as="p" className="block max-w-[46ch] text-[17px]" />
                      <div className="flex flex-wrap content-start gap-2 md:justify-end">
                        {s.tags.map((tag) => (
                          <span key={tag} className="mono border px-3 py-1.5" style={{ borderColor: 'currentColor' }}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
