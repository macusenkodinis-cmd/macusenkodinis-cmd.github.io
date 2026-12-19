import { useLayoutEffect, useRef, useState } from 'react';
import profile from '../content/profile.json';
import { useI18n } from '../lib/i18n';
import { asset, gsap, reducedMotion, scrollToTarget } from '../lib/motion';
import { Magnetic } from './ui';

/** Placeholder figure shown until public/images/hero-portrait.webp exists. */
function Silhouette({ note }: { note: string }) {
  return (
    <div className="relative h-full" aria-hidden>
      <svg viewBox="0 0 220 640" className="h-full w-auto" fill="none">
        <defs>
          <linearGradient id="sil" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#3a3a3a" />
            <stop offset="0.55" stopColor="#303030" />
            <stop offset="1" stopColor="#161616" />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="58" rx="30" ry="37" fill="url(#sil)" />
        <path d="M98 92h24l3 22H95z" fill="url(#sil)" />
        <path
          d="M60 120c18-10 34-12 50-12s32 2 50 12l14 6 12 150c1 12-4 22-9 30l-8-4-9-118-6 112-6 268h-30l-6-240h-4l-6 240H70L64 296 58 184l-9 118-8 4c-5-8-10-18-9-30l12-150z"
          fill="url(#sil)"
        />
      </svg>
      <span className="mono absolute left-1/2 top-[44%] w-max -translate-x-1/2 bg-ink px-3 py-2 text-[10px] text-light">{note}</span>
    </div>
  );
}

export default function Hero({ ready }: { ready: boolean }) {
  const { t, loc } = useI18n();
  const root = useRef<HTMLElement>(null);
  const [missing, setMissing] = useState(false);
  const word = profile.heroWord;

  // fit the surname to the full width of the screen
  useLayoutEffect(() => {
    const el = root.current!;
    const probe = el.querySelector<HTMLElement>('.word-probe')!;
    const fit = () => {
      const pad = parseFloat(getComputedStyle(el).getPropertyValue('--pad')) || 24;
      const avail = el.clientWidth - pad * 2;
      probe.style.fontSize = '100px';
      const w = probe.getBoundingClientRect().width || 1;
      el.style.setProperty('--word', `${(avail / w) * 100}px`);
    };
    fit();
    document.fonts?.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [word]);

  // entrance + scroll parallax
  useLayoutEffect(() => {
    if (!ready) return;
    const el = root.current!;
    if (reducedMotion()) {
      gsap.set(el.querySelectorAll('.h-in'), { opacity: 1 });
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.fromTo('.w-back .ch', { yPercent: 105 }, { yPercent: 0, duration: 1.6, stagger: 0.045 }, 0.05)
        .fromTo(
          '.portrait',
          { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.12, yPercent: 6 },
          { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, yPercent: 0, duration: 2, ease: 'expo.inOut' },
          0.25,
        )
        .fromTo('.w-front', { opacity: 0 }, { opacity: 1, duration: 1.4 }, 1.2)
        .fromTo('.shadow-floor', { opacity: 0, scaleX: 0.4 }, { opacity: 1, scaleX: 1, duration: 1.6 }, 1)
        .fromTo('.h-in', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.07 }, 1.1);

      gsap
        .timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
        .to('.w-wrap', { yPercent: 38, ease: 'none' }, 0)
        .to('.figure', { yPercent: -6, scale: 1.04, ease: 'none' }, 0)
        .to('.h-in', { opacity: 0, ease: 'none', duration: 0.4 }, 0)
        .to('.hero-studio', { yPercent: 12, ease: 'none' }, 0);
    }, el);
    return () => ctx.revert();
  }, [ready]);

  const letters = [...word];
  const wordCls = 'display hero-word block text-center leading-[0.8] [font-size:var(--word)] [transform:scaleY(1.22)]';

  return (
    <section ref={root} id="top" data-theme="silver" className="relative h-[100svh] min-h-[620px] overflow-hidden text-ink" aria-label={profile.firstName + ' ' + profile.lastName}>
      <div className="hero-studio absolute inset-[-6%_0_0_0]" aria-hidden />
      <div className="hero-floor-shine absolute inset-x-0 bottom-0 h-[26%]" aria-hidden />

      {/* invisible probe used to measure the word at 100px */}
      <span className="word-probe display pointer-events-none invisible absolute whitespace-nowrap" aria-hidden>
        {word}
      </span>

      <h1 className="sr-only">
        {profile.firstName} {profile.lastName} — {t.hero.role}
      </h1>

      {/* back layer: solid letters */}
      <div className="w-wrap absolute inset-x-0 top-[max(30%,150px)] z-[1] sm:top-[max(26%,168px)]" aria-hidden>
        <div className="w-back wrap">
          <span className={wordCls}>
            {letters.map((c, i) => (
              <span key={i} className="line-mask inline-block">
                <span className="ch inline-block">{c}</span>
              </span>
            ))}
          </span>
        </div>
      </div>

      {/* the person, overlapping the letters */}
      <div className="figure absolute bottom-[13%] left-1/2 z-[2] h-[62%] -translate-x-1/2 sm:h-[72%] lg:bottom-[11%] lg:h-[80%]">
        <div className="shadow-floor absolute -bottom-[2.5%] left-1/2 h-[5%] w-[120%] -translate-x-1/2 rounded-[50%] bg-ink/35 blur-xl" aria-hidden />
        <div className="portrait relative h-full">
          {missing ? (
            <Silhouette note={t.hero.photoNote} />
          ) : (
            <img
              src={asset(profile.portrait)}
              alt={loc(profile.portraitAlt)}
              className="h-full w-auto max-w-none select-none"
              onError={() => setMissing(true)}
              fetchPriority="high"
              draggable={false}
            />
          )}
        </div>
        {/* soft floor reflection */}
        <div className="reflection pointer-events-none absolute left-0 top-full h-full w-full opacity-60" aria-hidden>
          {missing ? <Silhouette note="" /> : <img src={asset(profile.portrait)} alt="" className="h-full w-auto max-w-none" onError={() => setMissing(true)} />}
        </div>
      </div>

      {/* front layer: hairline letters drawn over the person for depth */}
      <div className="w-wrap pointer-events-none absolute inset-x-0 top-[max(30%,150px)] z-[3] sm:top-[max(26%,168px)]" aria-hidden>
        <div className="w-front wrap" style={{ ['--stroke' as string]: 'rgba(17,17,17,0.34)' }}>
          <span className={`${wordCls} outline-text`}>{word}</span>
        </div>
      </div>

      {/* editorial corner labels */}
      <div className="wrap pointer-events-none absolute inset-0 z-[4] [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
        <div className="absolute left-[var(--pad)] right-[var(--pad)] top-[88px] flex items-start justify-between gap-4">
          <p className="h-in mono max-w-[16ch]">
            <span className="block text-graphite/70">(N° 01)</span>
            {t.hero.role}
          </p>
          <p className="h-in mono text-right">
            {t.hero.edition}
            <span className="block text-graphite/70">{t.hero.issue}</span>
          </p>
        </div>

        <div className="h-in absolute bottom-28 left-[var(--pad)] hidden max-w-[24ch] lg:block">
          <p className="text-[15px] font-medium leading-snug">{t.hero.tagline}</p>
          <span className="my-3 block h-px w-10 bg-current" />
          <p className="mono max-w-[22ch]">{t.hero.discipline}</p>
        </div>

        <p className="h-in mono absolute right-3 top-1/2 hidden origin-center translate-x-[40%] -rotate-90 text-graphite/70 md:block">
          {profile.firstName} {profile.lastName} — {t.hero.edition}
        </p>

        <div className="absolute bottom-6 left-[var(--pad)] right-[var(--pad)] flex items-end justify-between gap-4 sm:bottom-8">
          <div>
            {/* light backing keeps the text readable when it overlaps the dark clothes */}
            <div className="h-in mb-4 max-w-[28ch] bg-light/85 px-3 py-2.5 text-ink backdrop-blur-sm lg:hidden">
              <p className="text-[14px] font-medium leading-snug">{t.hero.tagline}</p>
              <p className="mono mt-2">{t.hero.discipline}</p>
            </div>
            <Magnetic className="h-in">
              <a href="https://t.me/Machushenko" target="_blank" rel="noopener" className="btn btn--solid" style={{ ['--btn-hover-fg' as string]: '#111' }}>
                <span>{t.hero.cta}</span>
              </a>
            </Magnetic>
          </div>

          <button type="button" onClick={() => scrollToTarget('#about')} className="h-in mono absolute bottom-0 left-1/2 z-[5] hidden -translate-x-1/2 flex-col items-center gap-3 text-paper mix-blend-difference md:flex">
            <span>{t.hero.scroll}</span>
            <span className="relative block h-12 w-px overflow-hidden bg-paper/25">
              <span className="scroll-line absolute inset-0 bg-paper" />
            </span>
          </button>

          <p className="h-in mono text-right">
            {t.hero.based}
            <span className="block">{t.hero.available}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
