import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LANGS, useI18n } from '../lib/i18n';
import { gsap, lockScroll, reducedMotion, scrollToTarget } from '../lib/motion';
import { Logo, Magnetic } from './ui';

export const NAV = [
  { id: 'work', key: 'work' },
  { id: 'about', key: 'about' },
  { id: 'services', key: 'services' },
  { id: 'journey', key: 'journey' },
  { id: 'goals', key: 'goals' },
  { id: 'road', key: 'road' },
  { id: 'contact', key: 'contact' },
] as const;

export function LangSwitch({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t.lang.label} className={`mono flex items-center gap-1 ${className}`}>
      {LANGS.map((l, i) => (
        <span key={l.code} className="flex items-center gap-1">
          {i > 0 && <span className="opacity-40">/</span>}
          <button
            type="button"
            onClick={() => setLang(l.code)}
            aria-pressed={lang === l.code}
            title={l.name}
            className={`px-1 py-2 transition-opacity ${lang === l.code ? 'opacity-100' : 'opacity-45 hover:opacity-100'}`}
          >
            {l.label}
          </button>
        </span>
      ))}
    </div>
  );
}

export default function Header({ ready }: { ready: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  // header slides in after the preloader, hides on scroll down, returns on scroll up
  useLayoutEffect(() => {
    if (!ready || !bar.current) return;
    if (!reducedMotion()) gsap.fromTo(bar.current, { yPercent: -120 }, { yPercent: 0, duration: 1.2, ease: 'expo.out', delay: 0.9 });
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY;
      const hide = y > last && y > innerHeight * 0.8;
      bar.current?.classList.toggle('-translate-y-full', hide && !open);
      last = y;
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, [ready, open]);

  useEffect(() => {
    lockScroll(open);
    const el = menu.current;
    if (!el) return;
    if (open) {
      gsap.set(el, { display: 'flex' });
      gsap.fromTo(el, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'expo.inOut' });
      gsap.fromTo(el.querySelectorAll('.m-item'), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.05, delay: 0.35 });
      el.querySelector<HTMLElement>('a')?.focus();
    } else if (el.style.display === 'flex') {
      gsap.to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.7, ease: 'expo.inOut', onComplete: () => void gsap.set(el, { display: 'none' }) });
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    addEventListener('keydown', esc);
    return () => removeEventListener('keydown', esc);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    setTimeout(() => scrollToTarget('#' + id), open ? 450 : 0);
  };

  return (
    <>
      <a href="#main" className="mono sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[400] focus:bg-paper focus:p-3 focus:text-ink">
        {t.nav.skip}
      </a>
      <header
        ref={bar}
        className="wrap fixed inset-x-0 top-0 z-[100] flex h-20 items-center justify-between gap-6 text-paper mix-blend-difference transition-transform duration-700 ease-[var(--ease-expo)]"
      >
        <a href="#top" onClick={go('top')} aria-label="Denys Machushenko — home" className="flex items-center gap-3">
          <Logo className="h-7 w-auto" />
        </a>
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} className="mono link-line py-2">
              {t.nav[n.key]}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-5">
          <LangSwitch className="hidden sm:flex" />
          <button
            type="button"
            className="mono flex items-center gap-3 py-3 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span>{open ? t.nav.close : t.nav.menu}</span>
            <span className="relative block h-2.5 w-6" aria-hidden>
              <span className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ${open ? 'translate-y-[5px] rotate-45' : ''}`} />
              <span className={`absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-500 ${open ? '-translate-y-[4px] -rotate-45' : ''}`} />
            </span>
          </button>
        </div>
      </header>

      <div
        ref={menu}
        id="mobile-menu"
        className="wrap fixed inset-0 z-[90] hidden flex-col justify-between bg-ink pb-8 pt-28 text-paper"
        aria-hidden={!open}
      >
        <nav aria-label="Mobile" className="flex flex-col">
          {NAV.map((n, i) => (
            <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} className="line-mask flex items-baseline gap-4 border-b border-graphite py-1" tabIndex={open ? 0 : -1}>
              <span className="m-item mono text-silver">{String(i + 1).padStart(2, '0')}</span>
              <span className="m-item display text-[clamp(44px,12vw,88px)]">{t.nav[n.key]}</span>
            </a>
          ))}
        </nav>
        <div className="flex items-center justify-between">
          <LangSwitch />
          <Magnetic>
            <a className="btn" href="https://t.me/Machushenko" target="_blank" rel="noopener">
              <span>{t.hero.cta}</span>
            </a>
          </Magnetic>
        </div>
      </div>
    </>
  );
}
