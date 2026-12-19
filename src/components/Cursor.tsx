import { useEffect, useRef, useState } from 'react';
import { finePointer, gsap, reducedMotion } from '../lib/motion';

/**
 * Desktop-only cursor: a dot plus a ring that grows over links.
 * Elements with data-cursor="Label" turn the ring into a filled label.
 */
export default function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [enabled] = useState(() => finePointer() && !reducedMotion());

  useEffect(() => {
    if (!enabled) return;
    const el = root.current!;
    document.documentElement.classList.add('has-cursor');
    const dot = el.querySelector('.cursor__dot')!;
    const ring = el.querySelector('.cursor__ring')!;
    gsap.set([dot, ring], { x: -100, y: -100 });
    const dx = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
    const dy = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3' });

    const move = (e: PointerEvent) => {
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const target = e.target as HTMLElement;
      const lab = target.closest<HTMLElement>('[data-cursor]');
      const link = target.closest('a,button,[role="slider"],label');
      el.classList.toggle('is-label', !!lab);
      el.classList.toggle('is-link', !lab && !!link);
      setLabel(lab?.dataset.cursor ?? '');
    };
    const hide = () => gsap.to(el, { opacity: 0, duration: 0.3 });
    const show = () => gsap.to(el, { opacity: 1, duration: 0.3 });
    window.addEventListener('pointermove', move);
    document.addEventListener('pointerleave', hide);
    document.addEventListener('pointerenter', show);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', hide);
      document.removeEventListener('pointerenter', show);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={root} className="cursor" aria-hidden>
      <div className="cursor__ring">
        <span className="cursor__label">{label}</span>
      </div>
      <div className="cursor__dot" />
    </div>
  );
}
