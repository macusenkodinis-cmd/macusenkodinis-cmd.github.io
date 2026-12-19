import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import About from './components/About';
import Contact from './components/Contact';
import Cursor from './components/Cursor';
import Goals from './components/Goals';
import Header from './components/Header';
import Hero from './components/Hero';
import Journey from './components/Journey';
import Preloader from './components/Preloader';
import RoadTo10k from './components/RoadTo10k';
import Services from './components/Services';
import Works from './components/Works';
import { gsap, reducedMotion, ScrollTrigger, startSmoothScroll } from './lib/motion';

/** Colours each section asks for; the page background cross-fades between them. */
const THEMES: Record<string, Record<string, string>> = {
  silver: { '--bg': '#e4e5e9', '--fg': '#111111', '--mute': '#303030', '--line': 'rgba(17,17,17,0.16)' },
  paper: { '--bg': '#ffffff', '--fg': '#111111', '--mute': '#303030', '--line': 'rgba(17,17,17,0.14)' },
  dark: { '--bg': '#111111', '--fg': '#ffffff', '--mute': '#a4a6aa', '--line': 'rgba(228,229,233,0.16)' },
};

function useThemeController(ready: boolean) {
  useLayoutEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    const apply = (name: string) => {
      const vars = THEMES[name] ?? THEMES.silver;
      root.dataset.theme = name;
      if (reducedMotion()) Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
      else gsap.to(root, { ...vars, duration: 0.9, ease: 'power2.out', overwrite: 'auto' });
    };
    const triggers = gsap.utils.toArray<HTMLElement>('[data-theme]').map((el) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 55%',
        onEnter: () => apply(el.dataset.theme!),
        onEnterBack: () => apply(el.dataset.theme!),
      }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, [ready]);
}

/** Generic helpers driven by data-attributes: fade-up reveal and light parallax. */
function useGlobalMotion(ready: boolean) {
  useLayoutEffect(() => {
    if (!ready || reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.fromTo(el, { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
      });
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        const k = parseFloat(el.dataset.parallax || '0.15');
        gsap.fromTo(el, { yPercent: k * 50 }, { yPercent: -k * 50, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });
    const refresh = () => ScrollTrigger.refresh();
    addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      removeEventListener('load', refresh);
      ctx.revert();
    };
  }, [ready]);
}

export default function App() {
  const [ready, setReady] = useState(false);
  const done = useCallback(() => setReady(true), []);

  useEffect(() => {
    if (ready) startSmoothScroll();
  }, [ready]);

  useThemeController(ready);
  useGlobalMotion(ready);

  return (
    <>
      {!ready && <Preloader onDone={done} />}
      <Cursor />
      <Header ready={ready} />
      <main id="main">
        <Hero ready={ready} />
        <About />
        <Works />
        <Services />
        <Journey />
        <Goals />
        <RoadTo10k />
        <Contact />
      </main>
    </>
  );
}
