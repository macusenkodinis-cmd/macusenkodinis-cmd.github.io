import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import data from '../content/projects.json';
import { useI18n, type Loc } from '../lib/i18n';
import { asset, finePointer, gsap, reducedMotion, scrollToTarget } from '../lib/motion';
import { Arrow, Eyebrow, Magnetic, SplitHeading, T } from './ui';

type Shot = { src: string; alt: Loc };
type Project = (typeof data.projects)[number] & { before?: { src: string; after: string; label: Loc } };
const projects = data.projects as Project[];
const num = (i: number) => String(i + 1).padStart(2, '0');

/* ------------------------------------------------------------------ */
/* Index list with a floating preview that follows the cursor          */
/* ------------------------------------------------------------------ */
function ProjectIndex() {
  const { t, loc } = useI18n();
  const preview = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = preview.current;
    if (!el || !finePointer()) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3' });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };
    addEventListener('pointermove', move);
    return () => removeEventListener('pointermove', move);
  }, []);

  useEffect(() => {
    if (!preview.current || reducedMotion()) return;
    gsap.to(preview.current, { scale: hover === null ? 0 : 1, opacity: hover === null ? 0 : 1, duration: 0.6, ease: 'expo.out' });
  }, [hover]);

  return (
    <div className="relative" onPointerLeave={() => setHover(null)}>
      <ul className="border-t hairline">
        {projects.map((p, i) => (
          <li key={p.id} data-reveal>
            <a
              href={`#case-${p.id}`}
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget(`#case-${p.id}`);
              }}
              onPointerEnter={() => setHover(i)}
              data-cursor={t.works.view}
              className={`group grid grid-cols-[48px_1fr_auto] items-center gap-4 border-b hairline py-6 transition-opacity duration-500 md:grid-cols-[80px_1.2fr_1fr_160px_40px] md:py-8 ${hover !== null && hover !== i ? 'opacity-35' : ''}`}
            >
              <span className="mono">{num(i)}</span>
              <span className="display text-[clamp(44px,7vw,112px)] transition-transform duration-700 ease-[var(--ease-expo)] group-hover:translate-x-4">{p.name}</span>
              <span className="mono hidden text-[var(--mute)] md:block">{loc(p.category)}</span>
              <span className="mono hidden md:block">{t.works.statuses[p.status as keyof typeof t.works.statuses]}</span>
              <Arrow className="h-6 w-6 transition-transform duration-500 group-hover:-rotate-45" />
            </a>
          </li>
        ))}
      </ul>
      <div
        ref={preview}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-50 hidden aspect-[16/10] w-[340px] overflow-hidden md:block"
        style={{ marginLeft: -170, marginTop: -106, opacity: 0, transform: 'scale(0)' }}
      >
        {projects.map((p, i) => (
          <img key={p.id} src={asset(p.shots.desktop[0].src)} alt="" className={`shot ${hover === i ? 'opacity-100' : 'opacity-0'}`} loading="lazy" />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Laptop + phone mockups with screen switching                        */
/* ------------------------------------------------------------------ */
function useAutoplay(count: number, ref: React.RefObject<HTMLElement | null>, ms = 4200) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (count < 2 || reducedMotion()) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.35 });
    if (ref.current) io.observe(ref.current);
    const id = setInterval(() => visible && !paused && setI((v) => (v + 1) % count), ms);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [count, paused, ms, ref]);
  return { i, setI, setPaused };
}

/** Smartphone mockup: metal frame, side buttons, Dynamic Island, status bar, home indicator, glass glare. */
function Phone({ children, tone }: { children: React.ReactNode; tone: 'light' | 'dark' }) {
  return (
    <div className="phone-cq">
    <div className="phone" data-tone={tone}>
      <span className="phone__btn phone__btn--action" aria-hidden />
      <span className="phone__btn phone__btn--vol-up" aria-hidden />
      <span className="phone__btn phone__btn--vol-down" aria-hidden />
      <span className="phone__btn phone__btn--power" aria-hidden />
      <div className="phone__bezel">
        <div className="phone__screen">
          <div className="phone__status" aria-hidden>
            <span className="phone__time">9:41</span>
            <span className="phone__icons">
              <svg viewBox="0 0 18 12" fill="currentColor">
                <rect x="0" y="8" width="3" height="4" rx="0.8" />
                <rect x="5" y="5.5" width="3" height="6.5" rx="0.8" />
                <rect x="10" y="3" width="3" height="9" rx="0.8" />
                <rect x="15" y="0" width="3" height="12" rx="0.8" />
              </svg>
              <svg viewBox="0 0 16 12" fill="currentColor">
                <path d="M8 2.2c2.6 0 5 1 6.8 2.7l1.2-1.3C13.8 1.4 11 .2 8 .2S2.2 1.4 0 3.6l1.2 1.3C3 3.2 5.4 2.2 8 2.2Z" />
                <path d="M8 5.6c1.7 0 3.2.6 4.4 1.7l1.2-1.3C12.1 4.6 10.1 3.7 8 3.7S3.9 4.6 2.4 6l1.2 1.3C4.8 6.2 6.3 5.6 8 5.6Z" />
                <path d="M8 9c.8 0 1.5.3 2 .8L8 12 6 9.8c.5-.5 1.2-.8 2-.8Z" />
              </svg>
              <svg viewBox="0 0 27 12" fill="none">
                <rect x="0.5" y="0.5" width="23" height="11" rx="3.2" stroke="currentColor" opacity="0.4" />
                <rect x="2" y="2" width="20" height="8" rx="2" fill="currentColor" />
                <path d="M25 4v4c.8-.3 1.3-1.1 1.3-2S25.8 4.3 25 4Z" fill="currentColor" opacity="0.4" />
              </svg>
            </span>
          </div>
          <div className="phone__view">{children}</div>
          <span className="phone__island" aria-hidden />
          <span className="phone__home" aria-hidden />
          <span className="phone__glare" aria-hidden />
        </div>
      </div>
    </div>
    </div>
  );
}

function Devices({ p }: { p: Project }) {
  const { t, loc } = useI18n();
  const stage = useRef<HTMLDivElement>(null);
  const d = useAutoplay(p.shots.desktop.length, stage);
  const m = useAutoplay(p.shots.mobile.length, stage, 3600);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el || reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.laptop', { y: 80, rotateX: 14, opacity: 0 }, { y: 0, rotateX: 0, opacity: 1, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
      gsap.fromTo('.phone-wrap', { yPercent: 30 }, { yPercent: -12, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    }, el);
    return () => ctx.revert();
  }, []);

  const shotList = (list: Shot[], active: number) =>
    list.map((s, k) => (
      <img
        key={s.src}
        src={asset(s.src)}
        alt={loc(s.alt)}
        loading="lazy"
        decoding="async"
        className={`shot ${k === active ? 'opacity-100' : 'scale-[1.03] opacity-0'} group-hover:[object-position:bottom_center] [transition:opacity_.8s,transform_.8s,object-position_6s_linear]`}
        aria-hidden={k !== active}
      />
    ));

  return (
    <div ref={stage} className="relative mx-auto max-w-[1320px] [perspective:1600px]" onPointerEnter={() => d.setPaused(true)} onPointerLeave={() => d.setPaused(false)}>
      <div className="relative">
      <div className="laptop mx-auto w-[88%] md:w-[80%]">
        <div className="laptop__lid">
          <div className="laptop__screen group" data-cursor={t.works.view}>
            {shotList(p.shots.desktop, d.i)}
          </div>
        </div>
        <div className="laptop__base" />
      </div>

      {p.shots.mobile.length > 0 && (
        <div className="phone-wrap absolute bottom-[2%] right-[2%] w-[24%] min-w-[110px] max-w-[260px] md:right-[4%] md:w-[19%]">
          <Phone tone={p.theme === 'dark' ? 'dark' : 'light'}>{shotList(p.shots.mobile, m.i)}</Phone>
        </div>
      )}
      </div>

      {/* screen switcher */}
      <div className="mt-20 flex flex-wrap items-center gap-x-8 gap-y-4 md:mt-28">
        <span className="mono text-[var(--mute)]">{t.works.desktop}</span>
        <div className="flex gap-1" role="tablist" aria-label={t.works.desktop}>
          {p.shots.desktop.map((s, k) => (
            <button
              key={s.src}
              role="tab"
              aria-selected={d.i === k}
              aria-label={loc(s.alt)}
              onClick={() => d.setI(k)}
              className="mono group/tab flex w-14 flex-col gap-2 py-2 text-left"
            >
              <span className={d.i === k ? '' : 'opacity-45'}>{num(k)}</span>
              <span className="relative block h-px w-full bg-[var(--line)]">
                <span className={`absolute inset-0 origin-left bg-current transition-transform duration-700 ${d.i === k ? 'scale-x-100' : 'scale-x-0'}`} />
              </span>
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          <button className="grid h-11 w-11 place-items-center border hairline" aria-label={t.works.prev} onClick={() => d.setI((d.i - 1 + p.shots.desktop.length) % p.shots.desktop.length)}>
            <Arrow className="h-4 w-4" dir="left" />
          </button>
          <button className="grid h-11 w-11 place-items-center border hairline" aria-label={t.works.next} onClick={() => d.setI((d.i + 1) % p.shots.desktop.length)}>
            <Arrow className="h-4 w-4" />
          </button>
        </div>
        <p className="mono w-full text-[var(--mute)] md:w-auto" aria-live="polite">
          {loc(p.shots.desktop[d.i].alt)}
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Before / after slider (keyboard accessible range input)             */
/* ------------------------------------------------------------------ */
function BeforeAfter({ before, after, label }: { before: string; after: string; label: Loc }) {
  const { t, loc } = useI18n();
  const [pos, setPos] = useState(50);
  return (
    <figure className="mt-[clamp(64px,8vw,120px)]" data-reveal>
      <div className="mb-6 flex items-end justify-between gap-4">
        <Eyebrow>{loc(label)}</Eyebrow>
        <span className="mono text-[var(--mute)]">{t.works.drag}</span>
      </div>
      <div className="relative aspect-[16/10] select-none overflow-hidden bg-light" data-cursor="↔">
        <img src={asset(after)} alt={`${t.works.after}: ${loc(label)}`} className="shot" loading="lazy" />
        <img src={asset(before)} alt={`${t.works.before}: ${loc(label)}`} className="shot" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)`, transition: 'none' }} loading="lazy" />
        <div className="pointer-events-none absolute inset-y-0 w-px bg-paper mix-blend-difference" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-paper bg-ink/60 text-paper backdrop-blur">
            <span className="mono">↔</span>
          </span>
        </div>
        <span className="mono absolute left-4 top-4 bg-ink px-2 py-1 text-paper">{t.works.before}</span>
        <span className="mono absolute right-4 top-4 bg-paper px-2 py-1 text-ink">{t.works.after}</span>
        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(+e.target.value)}
          aria-label={t.works.drag}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* One case study                                                      */
/* ------------------------------------------------------------------ */
function ProjectCase({ p, i }: { p: Project; i: number }) {
  const { t, loc } = useI18n();
  const status = t.works.statuses[p.status as keyof typeof t.works.statuses];
  return (
    <article id={`case-${p.id}`} data-theme={p.theme === 'dark' ? 'dark' : i % 2 ? 'silver' : 'paper'} className="relative py-[clamp(96px,12vw,180px)]" aria-labelledby={`t-${p.id}`}>
      <div className="wrap">
        <header className="mb-[clamp(48px,7vw,110px)] grid items-end gap-6 lg:grid-cols-12">
          <span className="display outline-text text-[clamp(120px,22vw,360px)] leading-[0.75] lg:col-span-4" aria-hidden data-reveal>
            {num(i)}
          </span>
          <div className="lg:col-span-8">
            <p className="mono mb-4 flex flex-wrap gap-x-6 gap-y-1 text-[var(--mute)]" data-reveal>
              <span>{loc(p.category)}</span>
              <span>{loc(p.sector)}</span>
            </p>
            <SplitHeading text={p.fullName} as="h3" className="display text-[clamp(56px,9vw,160px)]" />
          </div>
        </header>

        <Devices p={p} />

        <div className="mt-[clamp(64px,8vw,120px)] grid gap-x-8 gap-y-12 border-t hairline pt-12 lg:grid-cols-12">
          <T v={p.summary} as="p" className="block text-[clamp(20px,1.9vw,28px)] font-medium leading-[1.35] lg:col-span-5" />

          <dl className="grid gap-10 lg:col-span-6 lg:col-start-7">
            <div data-reveal>
              <dt className="mono mb-3 text-[var(--mute)]">{t.works.task}</dt>
              <T v={p.task} as="dd" className="block text-[17px]" />
            </div>
            <div data-reveal>
              <dt className="mono mb-3 text-[var(--mute)]">{t.works.solution}</dt>
              <dd>
                <ol className="border-t hairline">
                  {p.solutions.map((s, k) => (
                    <li key={k} className="grid grid-cols-[44px_1fr] border-b hairline py-3 text-[16px]">
                      <span className="mono pt-1 text-[var(--mute)]">{num(k)}</span>
                      <T v={s} />
                    </li>
                  ))}
                </ol>
              </dd>
            </div>
            <div data-reveal>
              <dt className="mono mb-3 text-[var(--mute)]">{t.works.tech}</dt>
              <dd className="flex flex-wrap gap-2">
                {p.tech.map((x) => (
                  <span key={x} className="mono border hairline px-3 py-2">
                    {x}
                  </span>
                ))}
              </dd>
            </div>
            <div className="grid gap-8 sm:grid-cols-2" data-reveal>
              <div>
                <dt className="mono mb-3 text-[var(--mute)]">{t.works.status}</dt>
                <dd className="flex items-center gap-3">
                  <span className={`block h-2 w-2 ${p.status === 'live' ? 'bg-current' : 'border border-current'}`} aria-hidden />
                  {status}
                </dd>
              </div>
              <div>
                <dt className="mono mb-3 text-[var(--mute)]">{t.works.link}</dt>
                <dd>
                  {p.url ? (
                    <Magnetic strength={0.25}>
                      <a href={p.url} target="_blank" rel="noopener" className="btn">
                        <span>{p.urlLabel || t.works.visit}</span>
                        <Arrow className="h-4 w-4" dir="ne" />
                      </a>
                    </Magnetic>
                  ) : (
                    <span className="text-[var(--mute)]">{t.works.noLink}</span>
                  )}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        {p.before && <BeforeAfter before={p.before.src} after={p.before.after} label={p.before.label} />}
      </div>
    </article>
  );
}

export default function Works() {
  const { t } = useI18n();
  return (
    <div id="work">
      <section data-theme="dark" className="relative py-[clamp(96px,12vw,180px)]">
        <div className="wrap">
          <div className="mb-[clamp(48px,6vw,96px)] grid gap-8 lg:grid-cols-12">
            <Eyebrow n="03" className="lg:col-span-4">
              {t.works.eyebrow}
            </Eyebrow>
            <div className="lg:col-span-8">
              <SplitHeading text={t.works.title} className="display text-[clamp(72px,14vw,240px)]" />
              <p className="mt-6 max-w-[44ch] text-[18px] text-[var(--mute)]" data-reveal>
                {t.works.intro}
              </p>
            </div>
          </div>
          <ProjectIndex />
        </div>
      </section>
      {projects.map((p, i) => (
        <ProjectCase key={p.id} p={p} i={i} />
      ))}
    </div>
  );
}
