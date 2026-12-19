import profile from '../content/profile.json';
import { isPlaceholder, useI18n } from '../lib/i18n';
import { scrollToTarget } from '../lib/motion';
import { Arrow, Eyebrow, Logo, Magnetic, SplitHeading } from './ui';

export default function Contact() {
  const { t } = useI18n();
  const tg = `https://t.me/${profile.contacts.telegram}`;
  const email = profile.contacts.email;
  const emailReady = !isPlaceholder(email);
  const insta = profile.contacts.instagram;
  const instaReady = !!insta.url && !isPlaceholder(insta.url);
  const year = new Date().getFullYear();

  const lineCls = 'display text-[clamp(64px,14vw,280px)] leading-[0.84] [:lang(ru)_&]:leading-[0.98] [:lang(uk)_&]:leading-[0.98]';

  return (
    <section id="contact" data-theme="paper" className="relative pt-[clamp(96px,12vw,180px)]">
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Eyebrow n="08">{t.contact.eyebrow}</Eyebrow>
          <p className="mono flex items-center gap-3" data-reveal>
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inset-0 animate-ping bg-current opacity-40 motion-reduce:hidden" />
              <span className="relative h-2 w-2 bg-current" />
            </span>
            {t.contact.open}
          </p>
        </div>

        <h2 className="sr-only">{`${t.contact.line1} ${t.contact.line2} ${t.contact.line3}`}</h2>
        <div aria-hidden className="mt-10">
          <SplitHeading text={t.contact.line1} as="p" className={lineCls} by="words" />
          <SplitHeading text={t.contact.line2} as="p" className={`${lineCls} outline-text pl-[8vw]`} by="words" delay={0.1} />
          <SplitHeading text={t.contact.line3} as="p" className={`${lineCls} text-right`} by="words" delay={0.2} />
        </div>

        <div className="mt-[clamp(56px,7vw,110px)] grid gap-12 border-t hairline pt-12 lg:grid-cols-12">
          <div className="lg:col-span-5" data-reveal>
            <p className="max-w-[30ch] text-[clamp(20px,1.9vw,28px)] font-medium leading-[1.35]">{t.contact.lead}</p>
            <p className="mt-4 max-w-[44ch] text-[17px] text-[var(--mute)]">{t.contact.lead2}</p>
            <div className="mt-8">
              <Magnetic>
                <a href={tg} target="_blank" rel="noopener" className="btn btn--solid" data-cursor="Telegram">
                  <span>{t.contact.discuss}</span>
                  <Arrow className="h-4 w-4" dir="ne" />
                </a>
              </Magnetic>
            </div>
          </div>

          <dl className="grid content-start gap-10 sm:grid-cols-2 lg:col-span-7">
            <div data-reveal>
              <dt className="mono mb-3 text-[var(--mute)]">{t.contact.telegram}</dt>
              <dd>
                <a href={tg} target="_blank" rel="noopener" className="link-line text-xl font-semibold">
                  @{profile.contacts.telegram}
                </a>
              </dd>
            </div>
            <div data-reveal>
              <dt className="mono mb-3 text-[var(--mute)]">{t.contact.instagram}</dt>
              <dd>
                {instaReady ? (
                  <a href={insta.url} target="_blank" rel="noopener" className="link-line text-xl font-semibold">
                    {insta.handle || 'Instagram'}
                  </a>
                ) : (
                  <span className="ph text-xl font-semibold">{insta.handle || '[instagram]'}</span>
                )}
              </dd>
            </div>
            {/* shown only once a real address is set in profile.json */}
            {emailReady && (
              <div data-reveal>
                <dt className="mono mb-3 text-[var(--mute)]">{t.contact.email}</dt>
                <dd>
                  <a href={`mailto:${email}`} className="link-line break-all text-xl font-semibold">
                    {email}
                  </a>
                </dd>
              </div>
            )}
            <div data-reveal>
              <dt className="mono mb-3 text-[var(--mute)]">{t.contact.languages}</dt>
              <dd className="text-[17px] font-medium">{t.contact.languagesValue}</dd>
            </div>
          </dl>
        </div>
      </div>

      <footer className="wrap mt-[clamp(80px,10vw,160px)] flex flex-wrap items-center justify-between gap-6 border-t hairline py-8">
        <Logo className="h-8 w-auto" />
        <p className="mono">
          © {year} {profile.firstName} {profile.lastName}. {t.contact.rights}
        </p>
        <button type="button" onClick={() => scrollToTarget('#top')} className="mono flex items-center gap-3">
          {t.contact.top}
          <Arrow className="h-4 w-4" dir="up" />
        </button>
      </footer>
    </section>
  );
}
