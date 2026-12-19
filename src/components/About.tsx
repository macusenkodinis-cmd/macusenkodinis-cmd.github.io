import about from '../content/about.json';
import { isPlaceholder, useI18n, type Loc } from '../lib/i18n';
import { asset } from '../lib/motion';
import { Eyebrow, SplitHeading, T } from './ui';

function PhotoFrame({ src, caption, n, className = '' }: { src: string; caption: Loc; n: string; className?: string }) {
  const { t, loc } = useI18n();
  return (
    <figure className={className} data-reveal>
      <div className="group relative aspect-[3/4] overflow-hidden bg-light" data-parallax>
        {src ? (
          <img src={asset(src)} alt={loc(caption)} loading="lazy" className="h-[112%] w-full object-cover grayscale transition-[filter] duration-700 group-hover:grayscale-0" />
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <div className="absolute inset-6 border border-dashed border-ink/25" />
            <span className="mono text-graphite/70">
              {t.about.photo} {n}
            </span>
          </div>
        )}
      </div>
      <figcaption className="mono mt-3 flex justify-between gap-4 text-graphite/80">
        <span>({n})</span>
        <T v={caption} />
      </figcaption>
    </figure>
  );
}

export default function About() {
  const { t, loc } = useI18n();
  const quote = loc(about.quote);
  return (
    <section id="about" data-theme="paper" className="relative py-[clamp(96px,14vw,200px)]">
      <div className="wrap">
        <div className="mb-[clamp(56px,8vw,120px)] grid gap-8 lg:grid-cols-12">
          <Eyebrow n="02" className="lg:col-span-4">
            {t.about.eyebrow}
          </Eyebrow>
          <SplitHeading text={t.about.title} className="display text-[clamp(64px,11vw,190px)] lg:col-span-8" />
        </div>

        <div className="grid gap-x-8 gap-y-16 lg:grid-cols-12">
          {/* left column: sticky portrait */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <PhotoFrame src={about.photos[0]?.src ?? ''} caption={about.photos[0]?.caption ?? { en: '' }} n="01" />
            </div>
          </div>

          {/* right column: lead + interview */}
          <div className="lg:col-span-7 lg:col-start-6">
            <T v={about.lead} as="p" className="block text-[clamp(22px,2.4vw,36px)] font-medium leading-[1.3] tracking-[-0.01em]" />

            <ol className="mt-[clamp(48px,6vw,96px)] border-t hairline">
              {about.interview.map((qa, i) => (
                <li key={i} className="grid gap-4 border-b hairline py-9 md:grid-cols-[120px_1fr]" data-reveal>
                  <span className="mono pt-2 text-graphite/80">Q.{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <T v={qa.q} as="h3" className="display block text-[clamp(32px,3.6vw,56px)]" />
                    <T v={qa.a} as="p" className="mt-4 block max-w-[60ch] text-[17px] text-graphite" />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* approach: pull quote + two short paragraphs */}
        <div className="my-[clamp(80px,12vw,180px)]">
          <Eyebrow className="mb-8">{t.about.approach}</Eyebrow>
          <blockquote className="grid gap-6 lg:grid-cols-12" data-reveal>
            <span className="display text-[clamp(120px,16vw,260px)] leading-[0.6] text-silver lg:col-span-2" aria-hidden>
              “
            </span>
            <p className={`display text-[clamp(48px,7vw,124px)] lg:col-span-10 ${isPlaceholder(quote) ? 'ph' : ''}`}>{quote}</p>
          </blockquote>
          <div className="mt-12 grid gap-8 md:grid-cols-2 lg:ml-[calc(100%/6)]">
            {about.approach.map((p, i) => (
              <T key={i} v={p} as="p" className="block max-w-[48ch] text-[17px] text-graphite" />
            ))}
          </div>
        </div>

        {/* principles + second photo */}
        <div className="grid gap-x-8 gap-y-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Eyebrow className="mb-10">{t.about.principles}</Eyebrow>
            <div className="grid gap-px bg-[var(--line)] sm:grid-cols-2">
              {about.principles.map((p, i) => (
                <div key={i} className="bg-[var(--bg)] pb-8 pr-6 pt-6" data-reveal>
                  <span className="display block text-[64px] text-silver">{String(i + 1).padStart(2, '0')}</span>
                  <T v={p.title} as="h4" className="mt-4 block text-lg font-semibold" />
                  <T v={p.text} as="p" className="mt-2 block text-[15px] text-graphite" />
                </div>
              ))}
            </div>
          </div>
          <PhotoFrame src={about.photos[1]?.src ?? ''} caption={about.photos[1]?.caption ?? { en: '' }} n="02" className="lg:col-span-4 lg:col-start-9 lg:-mt-24" />
        </div>
      </div>
    </section>
  );
}
