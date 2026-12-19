import { useLayoutEffect, useRef } from 'react';
import data from '../content/journey.json';
import { isPlaceholder, useI18n } from '../lib/i18n';
import { gsap, reducedMotion } from '../lib/motion';
import { Eyebrow, SplitHeading, T } from './ui';

/** Vertical timeline; the line draws itself while scrolling. New events = new objects in journey.json. */
export default function Journey() {
  const { t, loc } = useI18n();
  const list = useRef<HTMLOListElement>(null);

  useLayoutEffect(() => {
    const el = list.current;
    if (!el || reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.j-line', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 70%', end: 'bottom 60%', scrub: true } });
      gsap.utils.toArray<HTMLElement>('.j-dot').forEach((d) =>
        gsap.fromTo(d, { scale: 0 }, { scale: 1, duration: 0.6, ease: 'back.out(3)', scrollTrigger: { trigger: d, start: 'top 65%' } }),
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="journey" data-theme="paper" className="relative py-[clamp(96px,12vw,180px)]">
      <div className="wrap grid gap-x-8 gap-y-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Eyebrow n="05">{t.journey.eyebrow}</Eyebrow>
            <SplitHeading text={t.journey.title} className="display mt-8 text-[clamp(72px,11vw,190px)]" />
          </div>
        </div>

        <ol ref={list} className="relative lg:col-span-7">
          <span className="absolute bottom-0 left-[7px] top-0 w-px bg-[var(--line)]" aria-hidden />
          <span className="j-line absolute bottom-0 left-[7px] top-0 w-px origin-top bg-[var(--fg)]" aria-hidden />
          {data.milestones.map((m, i) => (
            <li key={i} className="relative grid gap-3 pb-16 pl-12 md:grid-cols-[160px_1fr] md:gap-8" data-reveal>
              <span className="j-dot absolute left-0 top-2 block h-[15px] w-[15px] border border-[var(--fg)] bg-[var(--bg)]" aria-hidden />
              <div>
                <span className={`display block text-[48px] leading-none ${isPlaceholder(loc(m.date)) ? 'ph' : ''}`}>{loc(m.date)}</span>
                <span className="mono mt-2 block text-[var(--mute)]">{t.journey.types[m.type as keyof typeof t.journey.types] ?? m.type}</span>
              </div>
              <div>
                <T v={m.title} as="h3" className="block text-[clamp(22px,2vw,30px)] font-semibold leading-tight" />
                <T v={m.text} as="p" className="mt-3 block max-w-[52ch] text-[var(--mute)]" />
              </div>
            </li>
          ))}
          <li className="relative pl-12" data-reveal>
            <span className="absolute left-0 top-1 block h-[15px] w-[15px] bg-[var(--fg)]" aria-hidden />
            <span className="mono">{t.journey.next}</span>
          </li>
        </ol>
      </div>
    </section>
  );
}
