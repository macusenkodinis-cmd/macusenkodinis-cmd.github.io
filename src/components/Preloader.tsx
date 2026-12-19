import { useLayoutEffect, useRef } from 'react';
import { gsap, reducedMotion } from '../lib/motion';
import { useI18n } from '../lib/i18n';
import { Logo } from './ui';

/** Black curtain with the DM monogram drawing itself and a 000→100 counter. */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = root.current!;
    if (reducedMotion()) {
      el.style.display = 'none';
      onDone();
      return;
    }
    document.documentElement.style.overflow = 'hidden';
    const counter = { v: 0 };
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    const ctx = gsap.context(() => {
      const paths = el.querySelectorAll<SVGPathElement>('.logo-path');
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      const tl = gsap.timeline({ paused: true });
      tl.to(paths, { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut', stagger: 0.15 }, 0)
        .to(counter, {
          v: 100,
          duration: 1.6,
          ease: 'power3.inOut',
          onUpdate: () => {
            if (num.current) num.current.textContent = String(Math.round(counter.v)).padStart(3, '0');
          },
        }, 0)
        .to(el.querySelector('.pl-bar'), { scaleX: 1, duration: 1.6, ease: 'power3.inOut' }, 0)
        .to(el.querySelectorAll('.pl-fade'), { opacity: 0, duration: 0.4 }, '+=0.15')
        .add(() => {
          document.documentElement.style.overflow = '';
          onDone();
        })
        .to(el, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '<')
        .set(el, { display: 'none' });
      // wait for fonts so the hero headline is measured with the right typeface
      Promise.race([fontsReady, new Promise((r) => setTimeout(r, 2500))]).then(() => tl.play());
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={root} className="fixed inset-0 z-[300] bg-ink text-paper" aria-hidden>
      <div className="pl-fade absolute inset-0 grid place-items-center">
        <Logo className="w-[min(28vw,150px)]" />
      </div>
      <div className="pl-fade wrap absolute inset-x-0 bottom-8 flex items-end justify-between gap-6">
        <span className="mono text-silver">{t.preloader.label}</span>
        <span ref={num} className="display text-[clamp(64px,10vw,140px)] tabular-nums">
          000
        </span>
      </div>
      <div className="pl-fade absolute inset-x-0 bottom-0 h-px bg-graphite">
        <div className="pl-bar h-full origin-left scale-x-0 bg-paper" />
      </div>
    </div>
  );
}
