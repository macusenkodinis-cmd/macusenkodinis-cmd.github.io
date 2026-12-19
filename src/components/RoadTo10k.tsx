import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useI18n } from '../lib/i18n';
import { asset, gsap, reducedMotion, ScrollTrigger } from '../lib/motion';
import { Eyebrow } from './ui';

type Entry = { project?: string; amount: number; currency: string; rate?: number; rateDate?: string; rateSource?: string; usd?: number };
type Goal = { goal: number; currency: string; updated: string; entries?: Entry[]; current?: number };
const FALLBACK: Goal = { goal: 10000, currency: 'USD', updated: '', entries: [] };

/** USD value of one income entry: the stored `usd`, else amount itself for USD, else amount / rate. */
const toUsd = (e: Entry) => {
  if (typeof e.usd === 'number') return e.usd;
  if (e.currency === 'USD') return Number(e.amount) || 0;
  return e.rate ? Math.round(((Number(e.amount) || 0) / e.rate) * 100) / 100 : 0;
};

/**
 * Read-only progress block. Values come from public/goal.json, which only the
 * site owner edits (in the repository). Visitors cannot change anything here.
 */
export default function RoadTo10k() {
  const { t, lang } = useI18n();
  const root = useRef<HTMLElement>(null);
  const [g, setG] = useState<Goal>(FALLBACK);

  useEffect(() => {
    fetch(asset('goal.json'), { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : FALLBACK))
      .then((d: Partial<Goal>) => setG({ ...FALLBACK, ...d }))
      .catch(() => setG(FALLBACK));
  }, []);

  const entries = g.entries ?? [];
  const goal = Math.max(1, Number(g.goal) || FALLBACK.goal);
  const current = Math.max(0, entries.length ? entries.reduce((s, e) => s + toUsd(e), 0) : Number(g.current) || 0);
  const pct = Math.min(100, (current / goal) * 100);
  const remaining = Math.max(0, goal - current);

  const locale = { uk: 'uk-UA', ru: 'ru-RU', pl: 'pl-PL', en: 'en-US' }[lang] ?? 'en-US';
  const money = (n: number, cents = false) =>
    '$' + n.toLocaleString('en-US', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
  const fmtDate = (d?: string) => (d ? new Date(d + 'T12:00:00').toLocaleDateString(locale, { day: '2-digit', month: 'long', year: 'numeric' }) : '—');
  const hasCents = Math.round(current * 100) % 100 !== 0;
  const pctText = (p: number) => p.toFixed(p > 0 && p < 10 ? 1 : 0) + '%';

  // animate counters + bar + word fill when the block enters the screen
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const setAll = (k: number) => {
      el.querySelector('[data-c="saved"]')!.textContent = money(current * k, hasCents);
      el.querySelector('[data-c="remaining"]')!.textContent = money(goal - (goal - remaining) * k, hasCents);
      el.querySelector('[data-c="pct"]')!.textContent = pctText(pct * k);
      el.querySelector('[data-c="pct-static"]')!.textContent = pctText(pct * k);
      el.style.setProperty('--p', String((pct * k) / 100));
    };
    if (reducedMotion()) {
      setAll(1);
      return;
    }
    const state = { k: 0 };
    setAll(0);
    const tw = gsap.to(state, {
      k: 1,
      duration: 2.4,
      ease: 'expo.out',
      onUpdate: () => setAll(state.k),
      scrollTrigger: { trigger: el.querySelector('.road-meter'), start: 'top 75%' },
    });
    ScrollTrigger.refresh();
    return () => {
      tw.scrollTrigger?.kill();
      tw.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, goal]);

  const big = 'display block whitespace-nowrap text-center leading-[0.78] text-[clamp(110px,26vw,520px)]';

  return (
    <section ref={root} id="road" data-theme="dark" className="relative overflow-hidden py-[clamp(96px,12vw,180px)]" style={{ ['--p' as string]: 0 }}>
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Eyebrow n="07">{t.road.eyebrow}</Eyebrow>
          <p className="mono max-w-[48ch] text-[var(--mute)]">{t.road.note}</p>
        </div>

        {/* the story */}
        <div className="mt-[clamp(48px,6vw,96px)] grid gap-x-8 gap-y-10 lg:grid-cols-12">
          <h2 className="display text-[clamp(56px,8vw,140px)] lg:col-span-5" data-reveal>
            {t.road.headline}
          </h2>
          <div className="grid gap-5 text-[17px] text-[var(--mute)] lg:col-span-6 lg:col-start-7">
            {t.road.story.map((p, i) => (
              <p key={i} className={i === 0 ? 'text-[clamp(20px,1.8vw,26px)] font-medium leading-[1.35] text-[var(--fg)]' : 'max-w-[56ch]'} data-reveal>
                {p}
              </p>
            ))}
            <p className="mono mt-2 border-l border-[var(--fg)] pl-4 text-[var(--fg)]" data-reveal>
              {t.road.notDonation}
            </p>
          </div>
        </div>

        <p className="display mt-[clamp(64px,8vw,120px)] text-[clamp(40px,6vw,96px)] leading-none" data-reveal>
          {t.road.title}
        </p>

        {/* $10,000 — outline word, solid fill rises with progress */}
        <div className="road-meter relative mt-2" aria-label={`${t.road.goal}: ${money(goal)}, ${t.road.progress}: ${pct.toFixed(1)}%`} role="img">
          <span className={`${big} outline-text`} style={{ ['--stroke' as string]: 'rgba(255,255,255,0.45)' }} aria-hidden>
            {money(goal)}
          </span>
          <span className={`${big} absolute inset-0 text-paper`} style={{ clipPath: 'inset(calc((1 - var(--p)) * 100%) 0 0 0)' }} aria-hidden>
            {money(goal)}
          </span>
        </div>

        {/* bar */}
        <div className="mt-[clamp(40px,5vw,72px)]">
          <div className="mono mb-3 flex justify-between">
            <span>$0</span>
            <span data-c="pct">0%</span>
            <span>{money(goal)}</span>
          </div>
          <div className="relative h-[10px] w-full bg-graphite" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={current} aria-label={t.road.progress}>
            <div className="absolute inset-y-0 left-0 w-full origin-left bg-paper" style={{ transform: 'scaleX(var(--p))' }} />
            {[25, 50, 75].map((m) => (
              <span key={m} className="absolute -top-1 h-[18px] w-px bg-silver/50" style={{ left: `${m}%` }} aria-hidden />
            ))}
          </div>
        </div>

        {/* stats */}
        <dl className="mt-14 grid grid-cols-2 gap-px bg-graphite lg:grid-cols-5">
          {[
            [t.road.goal, money(goal), ''],
            [t.road.saved, money(current, hasCents), 'saved'],
            [t.road.progress, pctText(pct), 'pct-static'],
            [t.road.remaining, money(remaining, hasCents), 'remaining'],
            [t.road.updated, fmtDate(g.updated), 'date'],
          ].map(([label, value, key]) => (
            <div key={label} className={`bg-ink py-6 pr-6 lg:px-6 lg:first:pl-0 ${key === 'date' ? 'col-span-2 lg:col-span-1' : ''}`} data-reveal>
              <dt className="mono mb-3 text-[var(--mute)]">{label}</dt>
              <dd className={key === 'date' ? 'mono pt-3 text-[15px]' : 'display text-[clamp(36px,4vw,64px)] leading-none'} data-c={key && key !== 'date' ? key : undefined}>
                {value}
              </dd>
            </div>
          ))}
        </dl>

        {/* income log: every amount with its original currency and rate */}
        {entries.length > 0 && (
          <div className="mt-14" data-reveal>
            <p className="mono mb-4 text-[var(--mute)]">{t.road.log}</p>
            <ol className="border-t hairline">
              {entries.map((e, i) => (
                <li key={i} className="mono grid gap-2 border-b hairline py-4 sm:grid-cols-[48px_1fr_auto] sm:items-baseline sm:gap-6">
                  <span className="text-[var(--mute)]">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    {e.project ?? '—'} · {Number(e.amount).toLocaleString(locale)} {e.currency}
                    {e.currency !== 'USD' && e.rate ? (
                      <span className="text-[var(--mute)]">
                        {' '}
                        · {t.road.rate} {e.rate} ({e.rateSource?.split(',')[0] ?? ''} {fmtDate(e.rateDate)})
                      </span>
                    ) : null}
                  </span>
                  <span className="text-[15px]">{money(toUsd(e), true)}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        <p className="display mt-[clamp(64px,8vw,120px)] text-center text-[clamp(40px,6vw,104px)] leading-none" data-reveal>
          {t.road.closing}
        </p>
      </div>
    </section>
  );
}
