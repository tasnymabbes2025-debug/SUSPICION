import React from 'react';
import { LANG_META, LANG_ORDER, Lang } from '../game/i18n';
import { useI18n } from '../game/i18nContext';
import { playSound } from '../game/sound';

export const LanguageSelector: React.FC<{
  compact?: boolean;
  className?: string;
}> = ({ compact = false, className = '' }) => {
  const { lang, setLang } = useI18n();

  const handleSelect = (next: Lang) => {
    playSound('clic');
    setLang(next);
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 ${className}`}
      role="group"
      aria-label="Language selector"
    >
      {LANG_ORDER.map((code) => {
        const meta = LANG_META[code];
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => handleSelect(code)}
            aria-pressed={active}
            dir={meta.dir}
            className={`${
              compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'
            } font-ui border transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap`}
            style={{
              borderColor: active ? '#e8c87a' : 'rgba(201,162,78,0.28)',
              background: active ? 'rgba(201,162,78,0.18)' : 'rgba(11,10,14,0.82)',
              color: active ? '#e8c87a' : '#b8b0a6',
              boxShadow: active ? '0 0 12px rgba(201,162,78,0.2)' : 'none',
            }}
          >
            <span aria-hidden="true">{meta.flag}</span>
            <span>{compact ? meta.short : meta.label}</span>
          </button>
        );
      })}
    </div>
  );
};
