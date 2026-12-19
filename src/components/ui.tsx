import { useLayoutEffect, useRef, type ElementType, type ReactNode } from 'react';
import { gsap, reducedMotion } from '../lib/motion';
import { isPlaceholder, useI18n, type Loc } from '../lib/i18n';

/* ------------------------------------------------------------------ */
/* DM monogram                                                         */
/* ------------------------------------------------------------------ */
export function Logo({ className = '', title = 'DM' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 100 80" className={className} role="img" aria-label={title} fill="none">
      <path className="logo-path" d="M8 8V72H26C40 72 47 61 47 40C47 19 40 8 26 8H8Z" stroke="currentColor" strokeWidth="5" />
      <path className="logo-path" d="M56 72V8L74 46L92 8V72" stroke="currentColor" strokeWidth="5" strokeLinejoin="miter" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Localised text; [placeholders] get a dashed underline               */
/* ------------------------------------------------------------------ */
export function T({ v, as: Tag = 'span', className = '' }: { v?: Loc | string; as?: ElementType; className?: string }) {
  const { loc } = useI18n();
  const s = loc(v);
  return <Tag className={`${className} ${isPlaceholder(s) ? 'ph' : ''}`}>{s}</Tag>;
}

/* ------------------------------------------------------------------ */
/* Animated heading: words/chars rise out of a mask on scroll          */
/* ------------------------------------------------------------------ */
export function SplitHeading({
  text,
  as: Tag = 'h2',
  className = '',
  by = 'chars',
  delay = 0,
  stagger,
  immediate = false,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  by?: 'chars' | 'words';
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(/(\s+)/);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const parts = el.querySelectorAll('.sp');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        parts,
        { yPercent: 110, rotate: by === 'chars' ? 4 : 0 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.2,
          ease: 'expo.out',
          delay,
          stagger: stagger ?? (by === 'chars' ? 0.025 : 0.06),
          scrollTrigger: immediate ? undefined : { trigger: el, start: 'top 88%' },
        },
      );
    }, el);
    return () => ctx.revert();
  }, [text, by, delay, stagger, immediate]);

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((w, i) =>
        /^\s+$/.test(w) ? (
          ' '
        ) : (
          <span key={i} aria-hidden className="line-mask inline-block align-bottom">
            {by === 'words' ? (
              <span className="sp inline-block">{w}</span>
            ) : (
              [...w].map((c, j) => (
                <span key={j} className="sp inline-block">
                  {c}
                </span>
              ))
            )}
          </span>
        ),
      )}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* Section label: (01) — EYEBROW                                       */
/* ------------------------------------------------------------------ */
export function Eyebrow({ n, children, className = '' }: { n?: string; children: ReactNode; className?: string }) {
  return (
    <p className={`mono flex items-center gap-3 ${className}`} data-reveal>
      {n && <span>({n})</span>}
      <span className="inline-block h-px w-10 bg-current opacity-40" />
      <span>{children}</span>
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Magnetic wrapper                                                    */
/* ------------------------------------------------------------------ */
export function Magnetic({ children, strength = 0.35, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [strength]);
  return (
    <span ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </span>
  );
}

export function Arrow({ className = '', dir = 'right' }: { className?: string; dir?: 'right' | 'up' | 'down' | 'left' | 'ne' }) {
  const rot = { right: 0, down: 90, left: 180, up: -90, ne: -45 }[dir];
  return (
    <svg viewBox="0 0 24 24" className={className} style={{ transform: `rotate(${rot}deg)` }} fill="none" aria-hidden>
      <path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
