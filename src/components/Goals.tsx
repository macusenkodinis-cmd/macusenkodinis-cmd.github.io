import data from '../content/goals.json';
import { useI18n } from '../lib/i18n';
import { Eyebrow, SplitHeading, T } from './ui';

const HORIZONS = ['now', 'next', 'later'] as const;

export default function Goals() {
  const { t } = useI18n();
  return (
    <section id="goals" data-theme="silver" className="relative py-[clamp(96px,12vw,180px)]">
      <div className="wrap">
        <div className="mb-[clamp(48px,6vw,96px)] grid gap-8 lg:grid-cols-12">
          <Eyebrow n="06" className="lg:col-span-4">
            {t.goals.eyebrow}
          </Eyebrow>
          <div className="lg:col-span-8">
            <SplitHeading text={t.goals.title} className="display text-[clamp(72px,14vw,240px)]" />
            <T v={data.manifesto} as="p" className="mt-8 block max-w-[30ch] text-[clamp(22px,2.4vw,34px)] font-medium leading-[1.3]" />
            <T v={data.manifestoText} as="p" className="mt-5 block max-w-[52ch] text-[17px] text-[var(--mute)]" />
          </div>
        </div>

        <div className="grid gap-px bg-[var(--line)] md:grid-cols-3">
          {HORIZONS.map((h, col) => {
            const items = data.goals.filter((g) => g.horizon === h);
            return (
              <div key={h} className="bg-[var(--bg)] p-0 md:px-8 md:first:pl-0 md:last:pr-0" data-reveal>
                <div className="flex items-baseline justify-between border-b border-[var(--fg)] pb-4">
                  <span className="display text-[56px] leading-none">{t.goals[h]}</span>
                  <span className="mono">
                    {String(col + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                  </span>
                </div>
                <ul>
                  {items.map((g, i) => (
                    <li key={i} className="border-b hairline py-6">
                      <div className="flex items-start gap-4">
                        <span className={`mt-2 block h-3 w-3 shrink-0 border border-[var(--fg)] ${g.done ? 'bg-[var(--fg)]' : ''}`} aria-hidden />
                        <div>
                          <T v={g.title} as="h3" className={`block text-xl font-semibold leading-snug ${g.done ? 'line-through opacity-60' : ''}`} />
                          <T v={g.text} as="p" className="mt-2 block text-[15px] text-[var(--mute)]" />
                          {g.done && <span className="mono mt-3 block">{t.goals.done}</span>}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
