import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '../game/i18nContext';
import { Lang } from '../game/i18n';
import { playSound, setMusicPhase, triggerDramaticSilence, unlockAudio } from '../game/sound';
import { MnemosyneRobot } from './MnemosyneCore';
import valmorinManorImg from '../assets/images/valmorin_manor_1798049811431.jpg';
import nightLibraryImg from '../assets/images/night_library_crime_1798049814859.jpg';

export type IntroMode = 'full' | 'short';

export const INTRO_SEEN_KEY = 'suspicion_intro_seen_v1';

export const INTRO_COPY: Record<
  Lang,
  {
    whisper: string;
    subtitle: string;
    adversaryKicker: string;
    adversaryLine: string;
    skip: string;
    enter: string;
    enableAudio: string;
    audioReady: string;
    replay: string;
    replayDesc: string;
    replayBtn: string;
  }
> = {
  fr: {
    whisper: 'Manoir Montclair · 1965 — 2025',
    subtitle: 'Un meurtre. Dix minutes. Aucun droit à l’erreur.',
    adversaryKicker: 'ADVERSAIRE AUTONOME',
    adversaryLine: 'Elle observe chaque pièce. Elle anticipe chaque erreur.',
    skip: 'Passer l’intro',
    enter: 'Entrer',
    enableAudio: 'Activer le son',
    audioReady: 'Son activé',
    replay: 'Revoir l’introduction',
    replayDesc: 'Relance la séquence cinématique d’ouverture du manoir Montclair.',
    replayBtn: 'Rejouer',
  },
  en: {
    whisper: 'Montclair Manor · 1965 — 2025',
    subtitle: 'One murder. Ten minutes. Zero room for error.',
    adversaryKicker: 'AUTONOMOUS ADVERSARY',
    adversaryLine: 'She watches every room. She anticipates every mistake.',
    skip: 'Skip Intro',
    enter: 'Enter',
    enableAudio: 'Enable Audio',
    audioReady: 'Audio On',
    replay: 'Replay Introduction',
    replayDesc: 'Watch the cinematic Montclair Manor opening sequence again.',
    replayBtn: 'Replay',
  },
  ar: {
    whisper: 'قصر مونكلير · 1965 — 2025',
    subtitle: 'جريمة واحدة. عشر دقائق. لا مجال للخطأ.',
    adversaryKicker: 'خصم ذكي مستقل',
    adversaryLine: 'تراقب كل غرفة. وتستبق كل خطأ ترتكبه.',
    skip: 'تخطّي المقدمة',
    enter: 'دخول',
    enableAudio: 'تفعيل الصوت',
    audioReady: 'الصوت مفعّل',
    replay: 'إعادة عرض المقدمة',
    replayDesc: 'أعد مشاهدة المشهد السينمائي الافتتاحي لقصر مونكلير.',
    replayBtn: 'إعادة العرض',
  },
  tn: {
    whisper: 'قصر مونكلير · 1965 — 2025',
    subtitle: 'جريمة وحدة. عشرة دقايق. ما فمّاش بلاصة للغلط.',
    adversaryKicker: 'خصم ذكي وحدو',
    adversaryLine: 'تعسّ على كل بيت. وتتوقّع كل غلطة قبل ما تعملها.',
    skip: 'تعدّى المقدمة',
    enter: 'ادخل',
    enableAudio: 'شغّل الصوت',
    audioReady: 'الصوت خدام',
    replay: 'عاود المقدمة',
    replayDesc: 'عاود تفرّج في افتتاحية قصر مونكلير السينمائية.',
    replayBtn: 'عاود',
  },
};

export const CinematicIntro: React.FC<{
  mode: IntroMode;
  muted: boolean;
  reducedMotion?: boolean;
  onEnableAudio: () => void;
  onComplete: () => void;
}> = ({ mode, muted, reducedMotion = false, onEnableAudio, onComplete }) => {
  const { lang, t, isRtl } = useI18n();
  const copy = INTRO_COPY[lang];

  const [act, setAct] = useState<0 | 1 | 2 | 3>(mode === 'short' ? 1 : 0);
  const [exiting, setExiting] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [manorErr, setManorErr] = useState(false);
  const [libraryErr, setLibraryErr] = useState(false);
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(false);

  const systemReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const effectiveReduced = reducedMotion || Boolean(systemReduced);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setExiting(true);
    const wait = effectiveReduced ? 80 : 620;
    window.setTimeout(() => {
      onComplete();
    }, wait);
  }, [effectiveReduced, onComplete]);

  const handleEnableAudio = () => {
    unlockAudio();
    setAudioUnlocked(true);
    if (muted) onEnableAudio();
    setMusicPhase('story');
    playSound('porte_lourde', { volumeScale: 0.7 });
  };

  // Keyboard shortcuts: Escape skips immediately, Enter skips/enters
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish]);

  // Choreographed act timeline
  useEffect(() => {
    const timers: number[] = [];

    if (mode === 'short') {
      const total = effectiveReduced ? 900 : 2500;
      setAct(1);
      setProgress(100);
      timers.push(window.setTimeout(finish, total));
      return () => timers.forEach((id) => window.clearTimeout(id));
    }

    if (effectiveReduced) {
      // Crisp, calm static reveal when reduced motion is active
      setAct(2);
      setProgress(100);
      return;
    }

    const totalMs = 10400;
    const startedAt = performance.now();
    const rafHolder = { id: 0 };

    const tick = () => {
      const elapsed = performance.now() - startedAt;
      setProgress(Math.min(100, (elapsed / totalMs) * 100));
      if (elapsed < totalMs && !doneRef.current) {
        rafHolder.id = requestAnimationFrame(tick);
      }
    };
    rafHolder.id = requestAnimationFrame(tick);

    // Act I -> Act II (Manor + SUSPICION Title)
    timers.push(
      window.setTimeout(() => {
        setAct(1);
        if (!muted) playSound('impact_cine', { volumeScale: 0.52 });
      }, 2100)
    );

    // Act II -> Act III (MNÉMOSYNE emerges from the shadows)
    timers.push(
      window.setTimeout(() => {
        if (!muted) {
          triggerDramaticSilence(320);
          window.setTimeout(() => playSound('robot_actif', { volumeScale: 0.65 }), 180);
        }
        setAct(2);
      }, 5400)
    );

    // Act III peak posture shift -> challenge gaze
    timers.push(
      window.setTimeout(() => {
        setAct(3);
      }, 7600)
    );

    // Graceful curtain fade-out into the main menu
    timers.push(window.setTimeout(finish, totalMs));

    return () => {
      cancelAnimationFrame(rafHolder.id);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [mode, effectiveReduced, finish, muted]);

  const showManor = mode === 'full' && act >= 1;
  const showLibrary = mode === 'full' && act >= 2;
  const showTitle = mode === 'short' || act === 1;
  const showMnemo = mode === 'full' && act >= 2;

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#040306] overflow-hidden flex flex-col items-center justify-center select-none"
      style={{
        opacity: exiting ? 0 : 1,
        transition: effectiveReduced ? 'opacity 80ms linear' : 'opacity 620ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      role="region"
      aria-label="SUSPICION Opening"
    >
      {/* Layer 1: Obsidian manor backdrop with subtle Ken Burns camera drift */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          opacity: showManor ? (showLibrary ? 0.24 : 0.62) : 0,
          transition: 'opacity 1400ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {!manorErr && (
          <img
            src={valmorinManorImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setManorErr(true)}
            className={`w-full h-full object-cover object-center ${
              effectiveReduced ? '' : 'animate-intro-zoom'
            }`}
            draggable={false}
          />
        )}
      </div>

      {/* Layer 2: Library / shadows bleed when introducing MNÉMOSYNE */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          opacity: showLibrary ? 0.36 : 0,
          transition: 'opacity 1200ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {!libraryErr && (
          <img
            src={nightLibraryImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setLibraryErr(true)}
            className="w-full h-full object-cover object-center scale-105"
            draggable={false}
          />
        )}
      </div>

      {/* Layer 3: Warm candlelight breathing glow emerging from near-blackness */}
      <div
        className={`pointer-events-none absolute inset-0 flex items-center justify-center ${
          effectiveReduced ? '' : 'animate-candle-halo'
        }`}
      >
        <div
          className="w-[62vw] h-[62vw] max-w-[760px] max-h-[760px] rounded-full blur-3xl"
          style={{
            background: showMnemo
              ? 'radial-gradient(circle, rgba(166,38,57,0.22) 0%, rgba(201,162,78,0.12) 45%, transparent 72%)'
              : 'radial-gradient(circle, rgba(229,185,125,0.18) 0%, rgba(201,162,78,0.08) 42%, transparent 72%)',
            transition: 'background 1000ms ease',
          }}
        />
      </div>

      {/* Layer 4: Drifting warm candle-dust motes */}
      {!effectiveReduced && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              className="absolute rounded-full"
              style={{
                width: (i % 2) + 1.5,
                height: (i % 2) + 1.5,
                left: `${(i * 19 + 11) % 96}%`,
                top: `${(i * 29 + 17) % 92}%`,
                background: i % 4 === 0 && showMnemo ? '#c83d50' : '#e5b97d',
                opacity: 0.25,
                animation: `floatMote ${6 + (i % 4) * 2.2}s ease-in-out infinite`,
                animationDelay: `${-(i * 0.9)}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Layer 5: Deep obsidian cinematic vignette + subtle hairline letterbox bars */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 22%, rgba(4,3,6,0.88) 78%, rgba(4,3,6,0.98) 100%)',
        }}
      />
      <div className="pointer-events-none absolute top-0 inset-x-0 h-[7vh] bg-gradient-to-b from-[#040306] to-transparent" />
      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-[12vh] bg-gradient-to-t from-[#040306] via-[#040306]/80 to-transparent" />

      {/* CENTER STAGE */}
      <div className="relative z-10 w-full max-w-[920px] px-6 flex flex-col items-center text-center">
        {/* Act I: Case-file whisper */}
        {mode === 'full' && act === 0 && (
          <div className="animate-intro-title space-y-4">
            <div className="w-16 h-px mx-auto bg-gradient-to-r from-transparent via-[#c9a24e]/85 to-transparent animate-intro-hairline" />
            <p className="font-titre text-sm sm:text-base text-[#e8c87a]/90 tracking-[0.22em] uppercase">
              {copy.whisper}
            </p>
            <p className="font-lecture text-lg sm:text-xl text-[#a69e94]">
              {copy.subtitle}
            </p>
          </div>
        )}

        {/* Act II & Short Startup: Monumental SUSPICION Title Reveal */}
        {showTitle && (
          <div className="space-y-4 max-w-[680px]">
            <p
              className={`font-titre text-[11px] sm:text-xs text-[#e5b97d]/80 tracking-[0.24em] uppercase ${
                effectiveReduced ? '' : 'animate-intro-title'
              }`}
              style={{ animationDelay: mode === 'short' ? '0ms' : '120ms' }}
            >
              {copy.whisper}
            </p>
            <h1
              className={`font-logo text-5xl sm:text-7xl lg:text-8xl text-[#e8c87a] leading-none ${
                effectiveReduced ? '' : 'animate-intro-title'
              }`}
              style={{
                textShadow:
                  '0 0 42px rgba(201,162,78,0.38), 0 8px 26px rgba(0,0,0,0.95)',
              }}
            >
              SUSPICION
            </h1>
            <div
              className={`flex items-center justify-center gap-3 w-full max-w-[360px] mx-auto ${
                effectiveReduced ? '' : 'animate-intro-hairline'
              }`}
              style={{ animationDelay: mode === 'short' ? '120ms' : '320ms' }}
            >
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[#c9a24e]" />
              <span className="w-2 h-2 rotate-45 bg-[#e8c87a]" />
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[#c9a24e]" />
            </div>
            <p
              className={`font-lecture text-xl sm:text-2xl text-[#ece6db] ${
                effectiveReduced ? '' : 'animate-intro-title'
              }`}
              style={{ animationDelay: mode === 'short' ? '180ms' : '500ms' }}
            >
              {t.tagline}
            </p>
          </div>
        )}

        {/* Act III: MNÉMOSYNE Emergence */}
        {showMnemo && (
          <div className="flex flex-col items-center gap-5 max-w-[600px]">
            <div className={effectiveReduced ? '' : 'animate-intro-mnemo'}>
              <MnemosyneRobot
                posture={act === 3 ? 'offensive' : 'dominante'}
                state={act === 3 ? 'challenge' : 'thinking'}
                size="lg"
                cropMode="bust"
              />
            </div>

            <div
              className={`space-y-2 ${effectiveReduced ? '' : 'animate-intro-title'}`}
              style={{ animationDelay: '220ms' }}
            >
              <p className="font-hud text-[10px] sm:text-xs text-[#d85b6c] tracking-[0.22em]">
                {copy.adversaryKicker}
              </p>
              <h2
                className="font-titre text-2xl sm:text-4xl text-[#e8c87a]"
                style={{ textShadow: '0 0 28px rgba(166,38,57,0.45), 0 4px 16px rgba(0,0,0,0.95)' }}
              >
                {t.mnemosyneLabel}
              </h2>
              <p className="font-lecture text-lg sm:text-xl text-[#ece6db]/92 leading-relaxed">
                {copy.adversaryLine}
              </p>
            </div>

            {effectiveReduced && (
              <button
                type="button"
                onClick={finish}
                className="mt-2 px-7 py-2.5 min-h-[44px] font-ui text-base border border-[#c9a24e] bg-[#1a1510]/90 text-[#e8c87a] hover:bg-[#2a2117] transition-colors cursor-pointer"
              >
                {copy.enter}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bottom controls: Audio unlock (autoplay-compliant) & Always-available Skip Intro */}
      <div
        className={`absolute bottom-5 inset-x-5 z-20 flex items-center justify-between gap-3 ${
          isRtl ? 'flex-row-reverse' : 'flex-row'
        }`}
      >
        <button
          type="button"
          onClick={handleEnableAudio}
          className="px-4 py-2 min-h-[42px] font-ui text-xs sm:text-sm border border-[#7d9cb3]/55 bg-[#0b0a0e]/85 text-[#c8d8e4] hover:border-[#c9a24e] hover:text-[#e8c87a] transition-colors duration-150 cursor-pointer whitespace-nowrap"
        >
          {audioUnlocked && !muted ? copy.audioReady : copy.enableAudio}
        </button>

        <button
          type="button"
          onClick={finish}
          className="px-5 py-2 min-h-[42px] font-ui text-xs sm:text-sm border border-[#c9a24e]/75 bg-[#0b0a0e]/85 text-[#e8c87a] hover:bg-[#221a11] hover:border-[#e8c87a] transition-colors duration-150 cursor-pointer whitespace-nowrap"
        >
          {effectiveReduced && mode === 'full' ? copy.enter : copy.skip}
        </button>
      </div>

      {/* Ultra-fine antique gold progress hairline */}
      <div className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px] bg-[#1d1814]">
        <div
          className="h-full origin-left bg-gradient-to-r from-[#8e733b] via-[#e8c87a] to-[#a62639]"
          style={{
            transform: `scaleX(${Math.max(0.02, Math.min(1, progress / 100))})`,
            transformOrigin: isRtl ? 'right center' : 'left center',
            transition: effectiveReduced ? 'none' : 'transform 180ms linear',
          }}
        />
      </div>
    </div>
  );
};
