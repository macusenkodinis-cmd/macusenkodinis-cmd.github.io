import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export const EASE = 'expo.out';

let lenis: Lenis | null = null;

/** Smooth scrolling (skipped for reduced motion). Kept in sync with ScrollTrigger. */
export function startSmoothScroll() {
  if (reducedMotion() || lenis) return lenis;
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function scrollToTarget(target: string | number) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : null;
  if (lenis) {
    lenis.scrollTo(el ?? (target as number), { offset: 0, duration: 1.6 });
  } else if (el) {
    el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target });
  }
}

export const lockScroll = (lock: boolean) => {
  if (lenis) lock ? lenis.stop() : lenis.start();
  document.documentElement.style.overflow = lock ? 'hidden' : '';
};

/** Path relative to the site root that works on GitHub Pages sub-folders. */
export const asset = (p: string) => (p ? import.meta.env.BASE_URL + p.replace(/^\//, '') : '');
