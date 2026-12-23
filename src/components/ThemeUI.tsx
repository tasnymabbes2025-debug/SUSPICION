import React from 'react';
import { playSound } from '../game/sound';
import { useI18n } from '../game/i18nContext';
import { Lang } from '../game/i18n';
import { LORE_SEUILS_XP } from '../game/lore';
import { profilNiveau } from '../game/profil';
import { Game, Profil, Screen } from '../game/types';

export type ButtonStyle = 'or' | 'neon' | 'danger';

const HAB_LEVEL_LABELS: Record<Lang, string[]> = {
  fr: [
    'Initié',
    'Enquêteur',
    'Analyste',
    'Stratège',
    'Expert Alpha-Bêta',
    'Maître de la Logique',
    'Némésis de MNÉMOSYNE',
  ],
  en: [
    'Initiate',
    'Investigator',
    'Analyst',
    'Strategist',
    'Alpha-Beta Expert',
    'Master of Logic',
    'Nemesis of MNÉMOSYNE',
  ],
  ar: [
    'مبتدئ',
    'محقق',
    'محلل',
    'استراتيجي',
    'خبير ألفا-بيتا',
    'سيد المنطق',
    'ندّ منيموسين',
  ],
  tn: [
    'بادي',
    'محقّق',
    'محلّل',
    'استراتيجي',
    'خبير ألفا-بيتا',
    'معلّم المنطق',
    'عدوّ منيموسين',
  ],
};

const HAB_PREFIX: Record<Lang, string> = {
  fr: 'HAB.',
  en: 'CLR.',
  ar: 'رتبة',
  tn: 'رتبة',
};

const CornerOrnaments: React.FC<{ color: string }> = ({ color }) => (
  <>
    <span
      className="pointer-events-none absolute top-1 left-1 w-2.5 h-2.5 border-t border-l"
      style={{ borderColor: color }}
    />
    <span
      className="pointer-events-none absolute top-1 right-1 w-2.5 h-2.5 border-t border-r"
      style={{ borderColor: color }}
    />
    <span
      className="pointer-events-none absolute bottom-1 left-1 w-2.5 h-2.5 border-b border-l"
      style={{ borderColor: color }}
    />
    <span
      className="pointer-events-none absolute bottom-1 right-1 w-2.5 h-2.5 border-b border-r"
      style={{ borderColor: color }}
    />
  </>
);

export const OrnateButton: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: ButtonStyle;
  className?: string;
  active?: boolean;
  wrap?: boolean;
}> = ({ children, onClick, disabled = false, variant = 'or', className = '', active = false, wrap = false }) => {
  const border = disabled
    ? '#3a363c'
    : variant === 'neon'
    ? '#6c8aa0'
    : variant === 'danger'
    ? '#a62639'
    : '#c9a24e';
  const bg = disabled
    ? '#100f14'
    : variant === 'neon'
    ? active
      ? 'linear-gradient(180deg, #1f2b36 0%, #0f141a 100%)'
      : 'linear-gradient(180deg, #141820 0%, #0b0c10 100%)'
    : variant === 'danger'
    ? 'linear-gradient(180deg, #2b0f15 0%, #120609 100%)'
    : active
    ? 'linear-gradient(180deg, #3c2d17 0%, #181209 100%)'
    : 'linear-gradient(180deg, #1b171f 0%, #0e0c12 100%)';

  return (
    <button
      type="button"
      disabled={disabled}
      onMouseEnter={() => {
        if (!disabled) playSound('survol');
      }}
      onClick={() => {
        if (!disabled && onClick) {
          playSound('clic');
          onClick();
        }
      }}
      className={`relative ornate-btn-sheen font-ui text-base sm:text-lg px-4 py-2 transition-all duration-150 ease-out ${
        disabled
          ? 'cursor-not-allowed text-[#625c62]'
          : 'cursor-pointer text-[#ece6db] hover:brightness-125 hover:-translate-y-px active:translate-y-0 active:brightness-105'
      } ${className}`}
      style={{
        background: bg,
        border: `1.5px solid ${border}`,
        boxShadow:
          !disabled && active
            ? `0 0 18px ${border}38, inset 0 0 0 1px ${border}48, 0 4px 12px rgba(0,0,0,0.45)`
            : `inset 0 0 0 1px ${border}24, 0 2px 8px rgba(0,0,0,0.32)`,
      }}
    >
      <CornerOrnaments color={disabled ? '#444048' : border} />
      <span
        className={`relative z-10 flex items-center justify-center gap-2 ${
          wrap ? 'whitespace-normal text-center leading-snug break-words' : 'truncate'
        }`}
      >
        {children}
      </span>
    </button>
  );
};

export const OrnateFrame: React.FC<{
  children: React.ReactNode;
  border?: string;
  bg?: string;
  className?: string;
}> = ({
  children,
  border = '#c9a24e',
  bg = 'linear-gradient(180deg, rgba(20,18,25,0.96) 0%, rgba(11,10,14,0.98) 100%)',
  className = '',
}) => (
  <div
    className={`relative ${className}`}
    style={{
      background: bg,
      border: `1.5px solid ${border}cc`,
      boxShadow: `inset 0 0 0 1px ${border}28, 0 10px 28px rgba(0,0,0,0.55)`,
    }}
  >
    <CornerOrnaments color={border} />
    {children}
  </div>
);

export const HudPanel: React.FC<{
  title?: string;
  accent?: string;
  children: React.ReactNode;
  className?: string;
}> = ({ title, accent = '#7d9cb3', children, className = '' }) => (
  <div
    className={`relative hud-scanlines ${className}`}
    style={{
      background: 'linear-gradient(180deg, rgba(18,16,23,0.94) 0%, rgba(11,10,14,0.97) 100%)',
      border: `1px solid ${accent}88`,
      boxShadow: `0 6px 24px rgba(0,0,0,0.45)`,
    }}
  >
    <span
      className="pointer-events-none absolute top-0 left-3 w-5 h-[1.5px]"
      style={{ background: accent }}
    />
    <span
      className="pointer-events-none absolute bottom-0 right-3 w-5 h-[1.5px]"
      style={{ background: accent }}
    />
    {title && (
      <div
        className="font-hud text-[10px] sm:text-[11px] uppercase px-2.5 py-0.5 inline-block absolute -top-2.5 start-4 tracking-wider"
        style={{
          background: '#0b0a0e',
          border: `1px solid ${accent}88`,
          color: accent,
        }}
      >
        {title}
      </div>
    )}
    {children}
  </div>
);

export const Separator: React.FC<{ color?: string; className?: string }> = ({
  color = '#c9a24e',
  className = '',
}) => (
  <div className={`flex items-center gap-2 ${className}`}>
    <div className="flex-1 h-px" style={{ background: `${color}55` }} />
    <span className="w-1 h-1 rounded-full" style={{ background: `${color}cc` }} />
    <span className="w-2 h-2 rotate-45" style={{ background: color }} />
    <span className="w-1 h-1 rounded-full" style={{ background: `${color}cc` }} />
    <div className="flex-1 h-px" style={{ background: `${color}55` }} />
  </div>
);

export const ScreenTitle: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex items-center justify-center gap-4 pt-3 pb-2 shrink-0 px-4">
    <div className="hidden sm:flex items-center gap-2 flex-1 max-w-[120px]">
      <span className="w-1.5 h-1.5 rotate-45 bg-[#c9a24e]" />
      <div className="h-px flex-1 bg-[#c9a24e]/45" />
    </div>
    <OrnateFrame className="px-7 sm:px-12 py-1.5 min-w-[240px] sm:min-w-[360px] text-center">
      <h1 className="font-titre text-lg sm:text-2xl lg:text-3xl text-[#e8c87a] tracking-wider uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
        {title}
      </h1>
    </OrnateFrame>
    <div className="hidden sm:flex items-center gap-2 flex-1 max-w-[120px]">
      <div className="h-px flex-1 bg-[#c9a24e]/45" />
      <span className="w-1.5 h-1.5 rotate-45 bg-[#c9a24e]" />
    </div>
  </div>
);

export const ProgressBar: React.FC<{ value: number; color: string; className?: string }> = ({
  value,
  color,
  className = 'h-2.5',
}) => {
  const pct = Math.max(0, Math.min(100, value * 100));
  return (
    <div
      className={`w-full overflow-hidden ${className}`}
      style={{ background: '#16141d', border: `1px solid ${color}55` }}
    >
      <div
        className="h-full transition-all duration-300"
        style={{
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${color}80 0%, ${color} 100%)`,
        }}
      />
    </div>
  );
};

export const HabBadge: React.FC<{ profil: Profil; className?: string }> = ({
  profil,
  className = '',
}) => {
  const { lang } = useI18n();
  const niv = profilNiveau(profil);
  const minXp = LORE_SEUILS_XP[niv];
  const nextXp = niv + 1 < LORE_SEUILS_XP.length ? LORE_SEUILS_XP[niv + 1] : minXp;
  const ratio = nextXp > minXp ? (profil.xp - minXp) / (nextXp - minXp) : 1;
  const label = HAB_LEVEL_LABELS[lang][niv] ?? HAB_LEVEL_LABELS.fr[niv];

  return (
    <div
      className={`hud-scanlines px-3 py-1.5 w-[196px] ${className}`}
      style={{
        background: 'rgba(14,12,18,0.92)',
        border: '1px solid rgba(201,162,78,0.6)',
      }}
    >
      <div className="flex items-center justify-between gap-2 text-[11px] leading-tight">
        <span className="font-hud text-[#e8c87a] whitespace-nowrap">
          {HAB_PREFIX[lang]} {niv}
        </span>
        <span className="font-ui-m text-[#ece6db] truncate">{label}</span>
      </div>
      <ProgressBar value={ratio} color="#c9a24e" className="h-1.5 mt-1" />
    </div>
  );
};

export const AnimatedBackground: React.FC<{
  styleMode?: 'manoir' | 'neural' | 'archives' | 'sombre';
  children: React.ReactNode;
}> = ({ styleMode = 'manoir', children }) => {
  const bg =
    styleMode === 'neural'
      ? 'linear-gradient(180deg, #100c14 0%, #070609 100%)'
      : styleMode === 'archives'
      ? 'linear-gradient(180deg, #0d0e14 0%, #070609 100%)'
      : styleMode === 'sombre'
      ? 'linear-gradient(180deg, #120e12 0%, #070609 100%)'
      : 'linear-gradient(180deg, #110e15 0%, #070609 100%)';

  const glowColor =
    styleMode === 'neural'
      ? 'rgba(158,42,59,0.14)'
      : styleMode === 'archives'
      ? 'rgba(125,156,179,0.1)'
      : 'rgba(120,82,36,0.13)';

  return (
    <div
      className={`relative w-screen h-screen overflow-hidden flex flex-col ${
        styleMode === 'archives' ? 'archive-scanlines' : ''
      }`}
      style={{ background: bg }}
    >
      {/* Subtle candlelight / burgundy radial halos */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full blur-3xl animate-candle-halo"
        style={{ background: glowColor }}
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-24 w-[520px] h-[520px] rounded-full blur-3xl animate-candle-halo"
        style={{
          animationDelay: '-3.4s',
          background:
            styleMode === 'neural' ? 'rgba(110,82,40,0.1)' : 'rgba(128,32,46,0.11)',
        }}
      />
      {/* Sparse candle-dust motes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 14 }, (_, i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              width: (i % 2) + 1.5,
              height: (i % 2) + 1.5,
              left: `${(i * 23 + 9) % 97}%`,
              top: `${(i * 31 + 11) % 94}%`,
              background: styleMode === 'archives' ? '#9cb2c2' : '#e5b97d',
              opacity: 0.2,
              animation: `floatMote ${7 + (i % 5) * 2}s ease-in-out infinite`,
              animationDelay: `${-(i * 1.2)}s`,
            }}
          />
        ))}
      </div>
      {/* Deep gothic vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,0.78) 100%)',
        }}
      />
      <div className="relative z-10 w-full h-full flex flex-col overflow-hidden animate-screen-enter">
        {children}
      </div>
    </div>
  );
};

// Persistent compact match scoreboard & 10-minute timer strip for every active gameplay screen
export const MatchHudStrip: React.FC<{
  game: Game;
  className?: string;
}> = ({ game, className = '' }) => {
  const { t } = useI18n();
  const mins = Math.floor(game.secondsRemaining / 60);
  const secs = game.secondsRemaining % 60;
  const chrono = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const urgent = game.secondsRemaining <= 90;

  const leadColor =
    game.mnemosyneScore > game.playerScore
      ? '#c83d50'
      : game.playerScore > game.mnemosyneScore
      ? '#4f9e73'
      : '#e8c87a';
  const leadSymbol =
    game.mnemosyneScore > game.playerScore
      ? t.leadAi
      : game.playerScore > game.mnemosyneScore
      ? t.leadDet
      : t.leadTie;

  return (
    <div
      className={`shrink-0 w-full px-3 sm:px-6 py-1.5 border-b border-[#c9a24e]/25 bg-[#0b0a0e]/92 flex flex-wrap items-center justify-center gap-2 sm:gap-4 ${className}`}
    >
      {/* Detective Score Card */}
      <div
        key={`hud-det-${game.playerScore}`}
        className="flex items-center gap-2 px-3 py-1 border border-[#c9a24e]/65 bg-[#17120c] animate-score-pop"
      >
        <span className="font-hud text-[9px] sm:text-[10px] text-[#e8c87a]/85 uppercase tracking-wider">
          {t.detectiveLabel}
        </span>
        <span className="font-mono text-sm sm:text-base font-bold text-[#e8c87a] tabular-nums">
          {game.playerScore}
        </span>
      </div>

      {/* Central 10-Minute Countdown Timer */}
      <div
        className={`flex items-center gap-2 px-3.5 py-1 border bg-[#121017] ${
          urgent ? 'border-[#c83d50] animate-timer-urgent' : 'border-[#7d9cb3]/55'
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${urgent ? 'bg-[#c83d50]' : 'bg-[#e5b97d]'}`}
        />
        <span
          className={`font-mono text-sm sm:text-base font-bold tracking-wider tabular-nums ${
            urgent ? 'text-[#ff7887]' : 'text-[#ece6db]'
          }`}
        >
          {chrono}
        </span>
      </div>

      {/* MNÉMOSYNE Score Card */}
      <div
        key={`hud-ia-${game.mnemosyneScore}`}
        className="flex items-center gap-2 px-3 py-1 border border-[#a62639]/70 bg-[#1a0d12] animate-score-pop"
      >
        <span className="font-hud text-[9px] sm:text-[10px] text-[#e07d8b] uppercase tracking-wider">
          {t.mnemosyneLabel}
        </span>
        <span className="font-mono text-sm sm:text-base font-bold text-[#f09ca7] tabular-nums">
          {game.mnemosyneScore}
        </span>
      </div>

      <span
        className="hidden sm:inline-block font-hud text-[10px] tracking-wider whitespace-nowrap"
        style={{ color: leadColor }}
      >
        {leadSymbol}
      </span>
    </div>
  );
};

export const GameNavBar: React.FC<{
  screen: Screen;
  game: Game;
  onNavigate: (s: Screen) => void;
  onPause: () => void;
  onOpenSettings?: () => void;
}> = ({ screen, game, onNavigate, onPause, onOpenSettings }) => {
  const { t } = useI18n();
  const mins = Math.floor(game.secondsRemaining / 60);
  const secs = game.secondsRemaining % 60;
  const chrono = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const urgent = game.secondsRemaining <= 90;

  const items: Array<{ label: string; target: Screen; variant: ButtonStyle }> = [
    { label: t.navMap, target: Screen.CARTE, variant: 'or' },
    { label: t.navClues, target: Screen.INDICES, variant: 'or' },
    { label: t.navSuspects, target: Screen.SUSPECTS, variant: 'or' },
    { label: t.navAnalysis, target: Screen.ANALYSE, variant: 'neon' },
    { label: t.navStrategy, target: Screen.STRATEGIE, variant: 'neon' },
    { label: t.navAdversary, target: Screen.ADVERSAIRE, variant: 'neon' },
    { label: t.navAccuse, target: Screen.ACCUSATION, variant: 'danger' },
  ];

  const leadColor =
    game.mnemosyneScore > game.playerScore
      ? '#d85b6c'
      : game.playerScore > game.mnemosyneScore
      ? '#4f9e73'
      : '#e8c87a';
  const leadSymbol =
    game.mnemosyneScore > game.playerScore
      ? t.leadAi
      : game.playerScore > game.mnemosyneScore
      ? t.leadDet
      : t.leadTie;

  return (
    <div
      className="shrink-0 w-full px-2.5 sm:px-5 py-2 flex flex-col xl:flex-row xl:items-center justify-between gap-2 border-t border-[#c9a24e]/30"
      style={{ background: 'rgba(10,9,13,0.98)' }}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {items.map((it) => (
          <OrnateButton
            key={it.target}
            variant={it.variant}
            disabled={screen === it.target}
            active={screen === it.target}
            onClick={() => onNavigate(it.target)}
            className="!px-2.5 sm:!px-3 !py-1 !text-xs sm:!text-sm"
          >
            {it.label}
          </OrnateButton>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-x-2.5 gap-y-1.5 text-xs sm:text-sm font-mono tabular-nums">
        <div className="flex items-center gap-1.5" aria-label="Scores">
          <div
            key={`nav-det-${game.playerScore}`}
            className="flex items-center gap-1.5 px-2 py-0.5 border border-[#c9a24e]/70 bg-[#17120c] animate-score-pop"
          >
            <span className="font-hud text-[9px] text-[#e8c87a]/85 uppercase">{t.detectiveLabel}</span>
            <span className="font-bold text-[#e8c87a]">{game.playerScore}</span>
          </div>
          <div
            key={`nav-ia-${game.mnemosyneScore}`}
            className="flex items-center gap-1.5 px-2 py-0.5 border border-[#a62639]/75 bg-[#1a0d12] animate-score-pop"
          >
            <span className="font-hud text-[9px] text-[#e07d8b] uppercase">{t.mnemosyneLabel}</span>
            <span className="font-bold text-[#f09ca7]">{game.mnemosyneScore}</span>
          </div>
          <span className="text-[10px] font-hud whitespace-nowrap px-1" style={{ color: leadColor }}>
            {leadSymbol}
          </span>
        </div>
        <span
          className={`whitespace-nowrap px-2 py-0.5 border ${
            urgent
              ? 'border-[#c83d50] text-[#ff7887] font-bold animate-timer-urgent'
              : 'border-[#7d9cb3]/45 text-[#ece6db]'
          }`}
        >
          {chrono}
        </span>
        <span className="text-[#ece6db] whitespace-nowrap">
          Q {game.questionsRestantes}/{game.params.maxQuestions}
        </span>
        <span className="text-[#c9a24e] whitespace-nowrap">Acc. {game.accusationsRestantes}</span>
        {onOpenSettings && (
          <button
            type="button"
            onClick={() => {
              playSound('clic');
              onOpenSettings();
            }}
            className="px-2 py-0.5 border border-[#7d9cb3]/50 text-[#9db6c8] hover:text-[#ece6db] hover:border-[#c9a24e] cursor-pointer text-xs font-ui whitespace-nowrap"
            aria-label={t.audioSettings}
          >
            {t.audio}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            playSound('clic');
            onPause();
          }}
          className="px-2 py-0.5 border border-[#6c6662] text-[#a69e94] hover:text-[#ece6db] hover:border-[#c9a24e] cursor-pointer text-xs font-ui whitespace-nowrap"
        >
          {t.pause}
        </button>
      </div>
    </div>
  );
};

export const ToastBanner: React.FC<{ message: string; color: string }> = ({ message, color }) => (
  <div
    className="fixed bottom-16 left-1/2 z-50 px-6 py-2.5 font-ui text-base sm:text-lg text-[#ece6db] shadow-2xl pointer-events-none animate-toast-in"
    style={{
      background: 'rgba(11,10,14,0.97)',
      border: `1.5px solid ${color}`,
      boxShadow: `0 8px 28px rgba(0,0,0,0.65), 0 0 18px ${color}33`,
    }}
  >
    {message}
  </div>
);
