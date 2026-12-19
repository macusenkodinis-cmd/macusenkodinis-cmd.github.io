import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import en from '../i18n/en.json';
import uk from '../i18n/uk.json';
import pl from '../i18n/pl.json';
import ru from '../i18n/ru.json';

export const LANGS = [
  { code: 'en', label: 'EN', name: 'English', html: 'en' },
  { code: 'uk', label: 'UA', name: 'Українська', html: 'uk' },
  { code: 'ru', label: 'RU', name: 'Русский', html: 'ru' },
  { code: 'pl', label: 'PL', name: 'Polski', html: 'pl' },
] as const;

export type Lang = (typeof LANGS)[number]['code'];
export type Dict = typeof en;
/** A string written in several languages; English is required and used as fallback. */
export type Loc = { en: string; uk?: string; pl?: string; ru?: string };

const DICTS: Record<Lang, Dict> = { en, uk: uk as Dict, pl: pl as Dict, ru: ru as Dict };
const STORAGE_KEY = 'dm_lang';

function initialLang(): Lang {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  const saved = localStorage.getItem(STORAGE_KEY);
  const pick = (v: string | null) => LANGS.find((l) => l.code === v)?.code;
  return pick(fromUrl) ?? pick(saved) ?? 'en';
}

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void; loc: (v?: Loc | string) => string };
const I18nCtx = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(STORAGE_KEY, l);
  }, []);

  useEffect(() => {
    const t = DICTS[lang];
    document.documentElement.lang = LANGS.find((l) => l.code === lang)!.html;
    document.title = t.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description);
  }, [lang]);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      t: DICTS[lang],
      setLang,
      loc: (v) => (v == null ? '' : typeof v === 'string' ? v : (v[lang] ?? v.en)),
    }),
    [lang, setLang],
  );
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n() {
  const c = useContext(I18nCtx);
  if (!c) throw new Error('useI18n outside provider');
  return c;
}

/** Placeholder texts are written in [square brackets] in the content files. */
export const isPlaceholder = (s: string) => /^\s*\[.*\]\s*$/s.test(s);
