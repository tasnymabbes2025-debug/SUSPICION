import React, { useState } from 'react';
import { MnAnnouncement, MnPosture } from '../game/types';
import { Lang, locAnnouncement } from '../game/i18n';
import { useI18n } from '../game/i18nContext';
import mnemosyneRobotImg from '../assets/images/mnemosyne_robot_1798049810073.jpg';

export type RobotState =
  | 'idle'
  | 'thinking'
  | 'challenge'
  | 'intervention'
  | 'player_success'
  | 'player_failure'
  | 'ai_advantage'
  | 'final_accusation'
  | 'victory'
  | 'defeat';

export function deriveRobotState(opts: {
  posture?: MnPosture;
  announcement?: MnAnnouncement | null;
  challengeActive?: boolean;
  challengeResolved?: boolean;
  challengeSuccess?: boolean;
  isAccusation?: boolean;
  isResult?: boolean;
  playerWon?: boolean;
  aiScore?: number;
  playerScore?: number;
  thinking?: boolean;
}): RobotState {
  if (opts.isResult) {
    return opts.playerWon ? 'defeat' : 'victory';
  }
  if (opts.challengeActive) {
    if (opts.challengeResolved) {
      return opts.challengeSuccess ? 'player_success' : 'player_failure';
    }
    return 'challenge';
  }
  if (opts.isAccusation) return 'final_accusation';
  if (opts.thinking) return 'thinking';
  if (opts.announcement) {
    if (opts.announcement.kind === 'challenge_win') return 'player_success';
    if (opts.announcement.kind === 'challenge_loss' || opts.announcement.kind === 'wrong_accusation') {
      return 'player_failure';
    }
    if (opts.announcement.kind === 'victory') return 'defeat';
    if (
      opts.announcement.kind === 'defeat_timeout' ||
      opts.announcement.kind === 'defeat_score' ||
      opts.announcement.kind === 'defeat_accusations'
    ) {
      return 'victory';
    }
    if (opts.announcement.kind === 'challenge_start') return 'challenge';
    return 'intervention';
  }
  if (
    opts.posture === 'dominante' ||
    (opts.aiScore !== undefined && opts.playerScore !== undefined && opts.aiScore > opts.playerScore)
  ) {
    return 'ai_advantage';
  }
  if (opts.posture === 'finale') return 'final_accusation';
  if (opts.posture === 'offensive') return 'challenge';
  return 'idle';
}

const ROBOT_STATE_LABELS: Record<Lang, Record<RobotState, string>> = {
  fr: {
    idle: 'EN VEILLE ACTIVE',
    thinking: 'CALCUL EN COURS',
    challenge: 'DÉFI ACTIF',
    intervention: 'INTERVENTION',
    player_success: 'DÉFI CONTRÉ',
    player_failure: 'AVANTAGE PRIS',
    ai_advantage: 'DOMINANCE IA',
    final_accusation: 'VERDICT IMMINENT',
    victory: 'SUPRÉMATIE IA',
    defeat: 'SYSTÈME BATTU',
  },
  en: {
    idle: 'ACTIVE STANDBY',
    thinking: 'CALCULATING',
    challenge: 'ACTIVE CHALLENGE',
    intervention: 'INTERVENTION',
    player_success: 'CHALLENGE COUNTERED',
    player_failure: 'ADVANTAGE TAKEN',
    ai_advantage: 'AI DOMINANCE',
    final_accusation: 'VERDICT IMMINENT',
    victory: 'AI SUPREMACY',
    defeat: 'SYSTEM DEFEATED',
  },
  ar: {
    idle: 'وضع الاستعداد',
    thinking: 'جارٍ الحساب',
    challenge: 'تحدٍّ نشط',
    intervention: 'تدخّل',
    player_success: 'تمّ صدّ التحدّي',
    player_failure: 'تفوّق الذكاء',
    ai_advantage: 'هيمنة الذكاء',
    final_accusation: 'الحكم وشيك',
    victory: 'تفوّق منيموسين',
    defeat: 'هُزم النظام',
  },
  tn: {
    idle: 'مستنّية',
    thinking: 'قاعدة تحسب',
    challenge: 'تحدّي شاعل',
    intervention: 'تدخّل',
    player_success: 'صدّيت التحدّي',
    player_failure: 'ربحت نقطة عليك',
    ai_advantage: 'منيموسين غالبة',
    final_accusation: 'الحكم قريب',
    victory: 'منيموسين ربحت',
    defeat: 'النظام طاح',
  },
};

export function robotStateLabel(state: RobotState, lang: Lang = 'fr'): string {
  return ROBOT_STATE_LABELS[lang]?.[state] ?? ROBOT_STATE_LABELS.fr[state];
}

function paletteForVisual(posture: MnPosture, state?: RobotState) {
  if (state === 'intervention') {
    return { primary: '#c83d50', secondary: '#e8c87a', glow: 'rgba(166,38,57,0.52)' };
  }
  if (state === 'player_success') {
    return { primary: '#4f9e73', secondary: '#e8c87a', glow: 'rgba(79,158,115,0.4)' };
  }
  if (state === 'defeat') {
    return { primary: '#4e5b68', secondary: '#7d9cb3', glow: 'rgba(78,91,104,0.22)' };
  }
  if (state === 'victory') {
    return { primary: '#c83d50', secondary: '#e8c87a', glow: 'rgba(200,61,80,0.62)' };
  }
  if (state === 'player_failure') {
    return { primary: '#b53a4e', secondary: '#8e733b', glow: 'rgba(181,58,78,0.48)' };
  }
  if (state === 'challenge' || posture === 'offensive') {
    return { primary: '#c83d50', secondary: '#e5b97d', glow: 'rgba(200,61,80,0.48)' };
  }
  if (state === 'final_accusation' || posture === 'finale') {
    return { primary: '#e8c87a', secondary: '#c83d50', glow: 'rgba(232,200,122,0.46)' };
  }
  if (state === 'ai_advantage' || posture === 'dominante') {
    return { primary: '#b53a4e', secondary: '#c9a24e', glow: 'rgba(181,58,78,0.44)' };
  }
  if (posture === 'defense') {
    return { primary: '#7d9cb3', secondary: '#c9a24e', glow: 'rgba(125,156,179,0.36)' };
  }
  return { primary: '#9ab3c5', secondary: '#c9a24e', glow: 'rgba(154,179,197,0.34)' };
}

// Preserved animated geometric AI energy core (integrated inside the robot's chest & used as micro-emblem)
export const MnemosyneCore: React.FC<{
  posture?: MnPosture;
  state?: RobotState;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'fill';
  spinSpeed?: 'normal' | 'fast' | 'slow';
  className?: string;
}> = ({ posture = 'adaptee', state, size = 'md', spinSpeed = 'normal', className = '' }) => {
  const palette = paletteForVisual(posture, state);
  const dim =
    size === 'fill'
      ? 'w-full h-full'
      : size === 'xs'
      ? 'w-8 h-8'
      : size === 'sm'
      ? 'w-11 h-11'
      : size === 'lg'
      ? 'w-32 h-32 sm:w-40 sm:h-40'
      : 'w-20 h-20';

  const outerDur = spinSpeed === 'fast' ? '6s' : spinSpeed === 'slow' ? '28s' : '16s';
  const innerDur = spinSpeed === 'fast' ? '4s' : spinSpeed === 'slow' ? '20s' : '11s';
  const pulseDur = spinSpeed === 'fast' ? '1.2s' : spinSpeed === 'slow' ? '4s' : '2.6s';

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 ${dim} ${className}`}
      style={{ filter: `drop-shadow(0 0 10px ${palette.glow})` }}
      aria-label="MNÉMOSYNE"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full block">
        <g style={{ transformOrigin: '60px 60px', animation: `spinSlow ${outerDur} linear infinite` }}>
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke={palette.primary}
            strokeWidth="2.1"
            strokeDasharray="18 8 6 8"
            opacity="0.88"
          />
          <circle cx="60" cy="8" r="2.8" fill={palette.secondary} />
          <circle cx="60" cy="112" r="2.8" fill={palette.primary} />
        </g>

        <g style={{ transformOrigin: '60px 60px', animation: `spinReverse ${innerDur} linear infinite` }}>
          <circle
            cx="60"
            cy="60"
            r="39"
            fill="none"
            stroke={palette.secondary}
            strokeWidth="1.6"
            strokeDasharray="10 10"
            opacity="0.9"
          />
          <polygon points="60,18 65,24 60,30 55,24" fill={palette.secondary} opacity="0.95" />
          <polygon points="60,90 65,96 60,102 55,96" fill={palette.primary} opacity="0.95" />
        </g>

        <polygon
          points="60,34 83,47 83,73 60,86 37,73 37,47"
          fill="rgba(11,10,14,0.88)"
          stroke={palette.primary}
          strokeWidth="2.2"
        />

        <g style={{ transformOrigin: '60px 60px', animation: `corePulse ${pulseDur} ease-in-out infinite` }}>
          <circle cx="60" cy="60" r="17" fill={palette.primary} opacity="0.32" />
          <circle cx="60" cy="60" r="10" fill={palette.secondary} opacity="0.72" />
          <circle cx="60" cy="60" r="4.8" fill="#ece6db" />
        </g>

        <line x1="60" y1="26" x2="60" y2="34" stroke={palette.primary} strokeWidth="1.6" />
        <line x1="60" y1="86" x2="60" y2="94" stroke={palette.primary} strokeWidth="1.6" />
        <line x1="26" y1="60" x2="34" y2="60" stroke={palette.primary} strokeWidth="1.6" />
        <line x1="86" y1="60" x2="94" y2="60" stroke={palette.primary} strokeWidth="1.6" />
      </svg>
    </div>
  );
};

// Primary futuristic humanoid robot avatar for MNÉMOSYNE integrating the live animated chest core
export const MnemosyneRobot: React.FC<{
  posture?: MnPosture;
  state?: RobotState;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  cropMode?: 'bust' | 'head';
  speaking?: boolean;
  showStateLabel?: boolean;
  className?: string;
}> = ({
  posture = 'adaptee',
  state = 'idle',
  size = 'md',
  cropMode = 'bust',
  speaking = false,
  showStateLabel = false,
  className = '',
}) => {
  const { lang } = useI18n();
  const [imgFailed, setImgFailed] = useState(false);
  const palette = paletteForVisual(posture, state);

  const dims =
    size === 'xs'
      ? cropMode === 'head'
        ? 'w-12 h-12'
        : 'w-12 h-16'
      : size === 'sm'
      ? cropMode === 'head'
        ? 'w-16 h-16'
        : 'w-20 h-26'
      : size === 'lg'
      ? 'w-44 h-56 sm:w-52 sm:h-68'
      : size === 'xl'
      ? 'w-56 h-72 sm:w-64 sm:h-84'
      : 'w-32 h-42 sm:w-36 sm:h-48';

  const bodyAnim =
    state === 'thinking'
      ? 'robotThinking 1.8s ease-in-out infinite'
      : state === 'challenge'
      ? 'robotChallenge 1.4s ease-in-out infinite'
      : state === 'intervention'
      ? 'robotIntervention 1.15s ease-in-out infinite'
      : state === 'player_failure'
      ? 'robotFailure 1.9s ease-in-out infinite'
      : state === 'player_success'
      ? 'robotSuccessAck 0.75s ease-out 1'
      : state === 'ai_advantage'
      ? 'robotDominant 2.4s ease-in-out infinite'
      : state === 'final_accusation'
      ? 'robotAccusation 1.7s ease-in-out infinite'
      : state === 'victory'
      ? 'robotVictory 2.0s ease-in-out infinite'
      : state === 'defeat'
      ? 'robotDefeat 3.2s steps(2, end) infinite'
      : 'robotFloat 4.8s ease-in-out infinite';

  const spinSpeed =
    state === 'thinking' ||
    state === 'challenge' ||
    state === 'intervention' ||
    state === 'victory' ||
    state === 'final_accusation'
      ? 'fast'
      : state === 'defeat'
      ? 'slow'
      : 'normal';

  const labelText = robotStateLabel(state, lang);

  return (
    <div className={`relative flex flex-col items-center shrink-0 ${className}`}>
      <div
        className={`relative overflow-hidden mnemo-state-shell ${dims}`}
        style={{
          border: `1.5px solid ${palette.primary}aa`,
          background: 'radial-gradient(circle at 50% 35%, #19161e 0%, #070609 85%)',
          boxShadow: `0 0 ${
            state === 'challenge' || state === 'victory' || state === 'ai_advantage' ? '26px' : '16px'
          } ${palette.glow}`,
        }}
        role="img"
        aria-label={`MNÉMOSYNE — ${labelText}`}
      >
        <div
          className="relative w-full h-full mnemo-state-body"
          style={{
            animation: bodyAnim,
            filter: state === 'defeat' ? 'saturate(0.45) brightness(0.75)' : undefined,
          }}
        >
          {!imgFailed ? (
            <img
              src={mnemosyneRobotImg}
              alt="MNÉMOSYNE"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={`w-full h-full object-cover select-none pointer-events-none ${
                cropMode === 'head' ? 'object-[50%_18%] scale-[1.85]' : 'object-[50%_24%]'
              }`}
              draggable={false}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#121017]">
              <MnemosyneCore posture={posture} state={state} size="md" spinSpeed={spinSpeed} />
            </div>
          )}

          {/* Subtle state-tinted rim glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 30%, ${palette.primary}20 0%, transparent 55%), radial-gradient(circle at 50% 74%, ${palette.secondary}26 0%, transparent 45%)`,
              mixBlendMode: 'screen',
            }}
          />

          {/* Crimson warning edge pulse during intervention / challenge */}
          {(state === 'intervention' || state === 'challenge') && (
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                boxShadow: `inset 0 0 24px ${palette.primary}`,
                animation: 'warningPulse 0.9s ease-in-out infinite',
              }}
            />
          )}

          {/* Live animated visor eye glow */}
          {!imgFailed && cropMode === 'bust' && (
            <div
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full"
              style={{
                top: '28.5%',
                width: '28%',
                height: '4.6%',
                background: `radial-gradient(ellipse at center, ${palette.primary}aa 0%, ${palette.secondary}66 55%, transparent 100%)`,
                boxShadow: `0 0 12px ${palette.primary}`,
                mixBlendMode: 'screen',
                opacity: state === 'defeat' ? 0.25 : 0.85,
              }}
            >
              {(state === 'thinking' ||
                state === 'challenge' ||
                state === 'intervention' ||
                state === 'final_accusation') && (
                <div
                  className="absolute inset-y-0 w-1/2"
                  style={{
                    background: 'linear-gradient(90deg, transparent, #ece6dbdd, transparent)',
                    animation: 'visorSweep 1.15s ease-in-out infinite',
                  }}
                />
              )}
            </div>
          )}

          {/* Animated geometric core mounted inside the chest cavity */}
          {!imgFailed && cropMode === 'bust' && (
            <div
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                top: '74%',
                width: '24%',
                aspectRatio: '1 / 1',
                mixBlendMode: 'screen',
                opacity: state === 'defeat' ? 0.35 : 0.96,
              }}
            >
              <MnemosyneCore posture={posture} state={state} size="fill" spinSpeed={spinSpeed} />
            </div>
          )}

          {/* Equalizer speaking bars — ONLY animated while MNÉMOSYNE is actively speaking */}
          {speaking && (
            <div className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-end gap-0.5 h-3.5 px-1.5 py-0.5 bg-[#070609]/80">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="w-1 h-full origin-bottom"
                  style={{
                    background: i % 2 === 0 ? palette.primary : palette.secondary,
                    animation: `voiceBar ${0.42 + (i % 3) * 0.14}s ease-in-out infinite`,
                    animationDelay: `${i * 0.08}s`,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Fine antique corner ticks */}
        <span className="pointer-events-none absolute top-1 left-1 w-2 h-2 border-t border-l" style={{ borderColor: palette.primary }} />
        <span className="pointer-events-none absolute top-1 right-1 w-2 h-2 border-t border-r" style={{ borderColor: palette.primary }} />
        <span className="pointer-events-none absolute bottom-1 left-1 w-2 h-2 border-b border-l" style={{ borderColor: palette.primary }} />
        <span className="pointer-events-none absolute bottom-1 right-1 w-2 h-2 border-b border-r" style={{ borderColor: palette.primary }} />

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8"
          style={{ background: 'linear-gradient(to top, rgba(7,6,9,0.72), transparent)' }}
        />
      </div>

      {showStateLabel && (
        <div
          className="mt-1.5 font-hud text-[9px] sm:text-[10px] tracking-[0.12em] text-center whitespace-nowrap"
          style={{ color: palette.primary }}
        >
          {labelText}
        </div>
      )}
    </div>
  );
};

// Non-blocking autonomous adversarial broadcast banner (RTL-aware)
export const MnBroadcastBanner: React.FC<{
  announcement: MnAnnouncement;
  posture: MnPosture;
  speaking?: boolean;
  onDismiss: () => void;
}> = ({ announcement, posture, speaking = false, onDismiss }) => {
  const { lang, dir, t } = useI18n();
  const localized = locAnnouncement(lang, announcement);
  const accent =
    announcement.tone === 'provoc'
      ? '#c83d50'
      : announcement.tone === 'alerte'
      ? '#e07d8b'
      : announcement.tone === 'victoire'
      ? '#4f9e73'
      : announcement.tone === 'defaite'
      ? '#a62639'
      : '#e8c87a';

  const rState = deriveRobotState({ posture, announcement });
  const posClass = dir === 'rtl' ? 'left-4 right-4 sm:right-auto' : 'right-4 left-4 sm:left-auto';

  return (
    <div
      className={`fixed top-4 ${posClass} sm:max-w-[460px] z-50 p-3 flex items-center gap-3 shadow-2xl hud-scanlines animate-banner-in`}
      style={{
        background: 'rgba(11,10,14,0.97)',
        border: `1.5px solid ${accent}cc`,
        boxShadow: `0 10px 30px rgba(0,0,0,0.65), 0 0 20px ${accent}28`,
      }}
      role="status"
      aria-live="polite"
    >
      <MnemosyneRobot posture={posture} state={rState} size="xs" cropMode="bust" speaking={speaking} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span className="font-hud text-[10px] tracking-wider uppercase truncate" style={{ color: accent }}>
            {t.mnemosyneLabel} · {localized.title}
          </span>
          <button
            type="button"
            onClick={onDismiss}
            className="text-[#a69e94] hover:text-[#ece6db] text-xs px-1.5 py-0.5 cursor-pointer shrink-0"
            aria-label={t.close}
          >
            ✕
          </button>
        </div>
        <p className="font-lecture text-base sm:text-lg text-[#ece6db] leading-snug">
          {localized.text}
        </p>
      </div>
    </div>
  );
};
