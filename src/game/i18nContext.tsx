import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  applyDocumentLanguage,
  isRtlLang,
  Lang,
  LANG_META,
  loadSavedLang,
  saveLang,
  UI_STRINGS,
  UiStrings,
} from './i18n';
import { setVoiceLanguage } from './sound';

interface I18nContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
  t: UiStrings;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'fr',
  setLang: () => {},
  dir: 'ltr',
  isRtl: false,
  t: UI_STRINGS.fr,
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => loadSavedLang());

  useEffect(() => {
    applyDocumentLanguage(lang);
    setVoiceLanguage(LANG_META[lang].voiceLang);
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    saveLang(next);
    applyDocumentLanguage(next);
    setVoiceLanguage(LANG_META[next].voiceLang);
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      setLang,
      dir: LANG_META[lang].dir,
      isRtl: isRtlLang(lang),
      t: UI_STRINGS[lang],
    }),
    [lang, setLang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
