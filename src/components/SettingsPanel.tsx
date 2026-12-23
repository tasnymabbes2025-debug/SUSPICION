import React, { useEffect, useState } from 'react';
import { AudioPreferences } from '../game/types';
import {
  getVoiceStatus,
  playSound,
  speakMnemosyne,
  subscribeSpeaking,
  unlockAudio,
  VoiceStatusInfo,
} from '../game/sound';
import { useI18n } from '../game/i18nContext';
import { Lang } from '../game/i18n';
import { LanguageSelector } from './LanguageSelector';
import { HudPanel, OrnateButton, OrnateFrame, Separator } from './ThemeUI';
import { MnemosyneRobot } from './MnemosyneCore';
import { INTRO_COPY } from './CinematicIntro';

const VOICE_MISSING_NOTE: Record<Lang, string> = {
  fr: 'Aucune voix française native détectée sur cet appareil (voix système utilisée).',
  en: 'No native English voice detected on this device (system default used).',
  ar: 'لم يُعثر على صوت عربي محلي في المتصفح (سيُستخدم الصوت الافتراضي للنظام).',
  tn: 'ما فمّاش صوت تونسي أو عربي محلي في المتصفح (باش يستعمل صوت النظام العادي).',
};

const VOICE_UNAVAILABLE_NOTE: Record<Lang, string> = {
  fr: 'Synthèse vocale indisponible dans ce navigateur.',
  en: 'Speech synthesis is unavailable in this browser.',
  ar: 'النطق الصوتي غير متاح في هذا المتصفح.',
  tn: 'النطق بالصوت مش متوفّر في المتصفح هذا.',
};

const VOICE_FALLBACK_NOTE: Record<Lang, (name: string, foundLang: string, reqLang: string) => string> = {
  fr: (name, found, req) => `Voix de repli : ${name} (${found} au lieu de ${req}).`,
  en: (name, found, req) => `Fallback voice: ${name} (${found} instead of ${req}).`,
  ar: (name, found, req) => `صوت بديل متاح: ${name} (${found} بدلاً من ${req}).`,
  tn: (name, found, req) => `ما فمّاش صوت تونسي خاص — صوت عربي بديل: ${name} (${found} بدل ${req}).`,
};

const SliderRow: React.FC<{
  label: string;
  value: number;
  disabled?: boolean;
  accent?: string;
  onChange: (val: number) => void;
}> = ({ label, value, disabled = false, accent = '#c9a24e', onChange }) => (
  <div className={disabled ? 'opacity-50' : ''}>
    <div className="flex items-center justify-between text-sm mb-1">
      <span className="font-ui text-[#ece6db]">{label}</span>
      <span className="font-mono text-xs tabular-nums" style={{ color: accent }}>
        {Math.round(value * 100)} %
      </span>
    </div>
    <input
      type="range"
      min={0}
      max={100}
      value={Math.round(value * 100)}
      disabled={disabled}
      onChange={(e) => onChange(Number(e.target.value) / 100)}
      className="w-full h-2 cursor-pointer"
      style={{ accentColor: accent }}
      aria-label={label}
    />
  </div>
);

export const SettingsModal: React.FC<{
  audio: AudioPreferences;
  onChange: (next: Partial<AudioPreferences>) => void;
  onClose: () => void;
  onReplayIntro?: () => void;
}> = ({ audio, onChange, onClose, onReplayIntro }) => {
  const { t, lang } = useI18n();
  const [voiceInfo, setVoiceInfo] = useState<VoiceStatusInfo>({
    available: false,
    voiceFoundForLang: false,
    exactLangMatch: false,
    isGenericFallback: false,
    matchedVoiceLang: null,
    voiceName: null,
    requestedLang: 'fr-FR',
    frenchVoiceName: null,
  });
  const [testingVoice, setTestingVoice] = useState(false);

  useEffect(() => {
    const refresh = () => setVoiceInfo(getVoiceStatus());
    refresh();
    const unsub = subscribeSpeaking(setTestingVoice);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
      return () => {
        unsub();
        window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
      };
    }
    return unsub;
  }, [lang]);

  const handleTestVoice = () => {
    unlockAudio();
    const sample =
      lang === 'en'
        ? 'I am Mnemosyne. Your investigation begins. And I am watching you.'
        : lang === 'ar'
        ? 'أنا منيموسين. يبدأ تحقيقك الآن. وأنا أراقبك.'
        : lang === 'tn'
        ? 'أنا منيموسين. التحقيق متاعك بدا. وأنا نعسّ عليك.'
        : 'Je suis Mnémosyne. Votre enquête commence. Et je vous observe.';
    speakMnemosyne(sample, {
      priority: 'high',
      intensity: 'dominant',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-4 animate-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.settingsTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <OrnateFrame className="max-w-[560px] w-full p-5 sm:p-6 space-y-5 max-h-[92vh] overflow-y-auto gold-scroll animate-modal-panel">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-titre text-2xl sm:text-3xl text-[#e8c87a]">{t.settingsTitle}</h2>
            <p className="font-ui-m text-sm text-[#a69e94]">{t.settingsSubtitle}</p>
          </div>
          <MnemosyneRobot
            state={testingVoice ? 'intervention' : audio.muted ? 'defeat' : 'idle'}
            size="xs"
            cropMode="bust"
            speaking={testingVoice}
          />
        </div>

        <Separator color="#c9a24e" />

        {/* Language selector */}
        <div className="p-3.5 border border-[#c9a24e]/45 bg-[#121017] space-y-2.5">
          <div>
            <div className="font-ui text-base text-[#e8c87a]">{t.languageLabel}</div>
            <div className="font-ui-m text-xs text-[#a69e94]">{t.languageDesc}</div>
          </div>
          <LanguageSelector />
        </div>

        {/* Audio channels */}
        <HudPanel title={t.mixerTitle} accent="#7d9cb3" className="p-4 space-y-4">
          <div className="flex items-center justify-between gap-3 pb-2 border-b border-[#c9a24e]/20">
            <div>
              <div className="font-ui text-base text-[#ece6db]">{t.globalAudio}</div>
              <div className="font-ui-m text-xs text-[#a69e94]">
                {audio.muted ? t.globalAudioMuted : t.globalAudioActive}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                onChange({ muted: !audio.muted });
                if (audio.muted) {
                  window.setTimeout(() => playSound('ok'), 30);
                }
              }}
              className="px-4 py-1.5 text-sm font-ui border cursor-pointer transition-colors whitespace-nowrap shrink-0"
              style={{
                borderColor: audio.muted ? '#a62639' : '#c9a24e',
                background: audio.muted ? 'rgba(166,38,57,0.18)' : 'rgba(201,162,78,0.16)',
                color: audio.muted ? '#f09ca7' : '#e8c87a',
              }}
            >
              {audio.muted ? t.soundOff : t.soundOn}
            </button>
          </div>

          <SliderRow
            label={t.masterVol}
            value={audio.masterVolume}
            disabled={audio.muted}
            accent="#e8c87a"
            onChange={(v) => {
              unlockAudio();
              onChange({ masterVolume: v });
            }}
          />
          <SliderRow
            label={t.musicVol}
            value={audio.musicVolume}
            disabled={audio.muted}
            accent="#7d9cb3"
            onChange={(v) => {
              unlockAudio();
              onChange({ musicVolume: v });
            }}
          />
          <SliderRow
            label={t.sfxVol}
            value={audio.sfxVolume}
            disabled={audio.muted}
            accent="#4f9e73"
            onChange={(v) => {
              unlockAudio();
              onChange({ sfxVolume: v });
            }}
          />

          <div className="pt-2 border-t border-[#c9a24e]/20 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-ui text-base text-[#ece6db]">{t.voiceLabel}</div>
                <div className="font-ui-m text-xs text-[#a69e94] leading-snug">
                  {!voiceInfo.available
                    ? VOICE_UNAVAILABLE_NOTE[lang]
                    : voiceInfo.exactLangMatch && voiceInfo.voiceName
                    ? `${voiceInfo.voiceName} (${voiceInfo.matchedVoiceLang ?? voiceInfo.requestedLang})`
                    : voiceInfo.isGenericFallback && voiceInfo.voiceName
                    ? VOICE_FALLBACK_NOTE[lang](
                        voiceInfo.voiceName,
                        voiceInfo.matchedVoiceLang ?? '?',
                        voiceInfo.requestedLang
                      )
                    : VOICE_MISSING_NOTE[lang]}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onChange({ voiceEnabled: !audio.voiceEnabled })}
                className="px-3 py-1 text-xs font-ui border cursor-pointer whitespace-nowrap shrink-0"
                style={{
                  borderColor: audio.voiceEnabled ? '#a62639' : '#6c6662',
                  background: audio.voiceEnabled ? 'rgba(166,38,57,0.2)' : '#141219',
                  color: audio.voiceEnabled ? '#f09ca7' : '#a69e94',
                }}
              >
                {audio.voiceEnabled ? t.voiceOn : t.voiceOff}
              </button>
            </div>
            <SliderRow
              label={t.voiceVol}
              value={audio.voiceVolume}
              disabled={audio.muted || !audio.voiceEnabled}
              accent="#c83d50"
              onChange={(v) => onChange({ voiceVolume: v })}
            />
            <div className="flex flex-wrap gap-2 pt-1">
              <OrnateButton
                variant="neon"
                disabled={audio.muted}
                onClick={() => {
                  unlockAudio();
                  playSound('porte_grince', { pan: -0.5 });
                  window.setTimeout(() => playSound('pas_lointains', { pan: 0.45 }), 480);
                }}
                className="!py-1.5 !px-3 !text-xs sm:!text-sm flex-1"
              >
                {t.testAmbience}
              </OrnateButton>
              <OrnateButton
                variant="neon"
                disabled={audio.muted}
                onClick={() => {
                  unlockAudio();
                  playSound('vibration_meca');
                  playSound('robot_actif');
                }}
                className="!py-1.5 !px-3 !text-xs sm:!text-sm flex-1"
              >
                {t.testSfx}
              </OrnateButton>
              <OrnateButton
                variant="neon"
                disabled={audio.muted || !audio.voiceEnabled}
                onClick={handleTestVoice}
                className="!py-1.5 !px-3 !text-xs sm:!text-sm flex-1"
              >
                {t.testVoice}
              </OrnateButton>
            </div>
          </div>
        </HudPanel>

        {/* Accessibility */}
        <div className="flex items-center justify-between gap-4 p-3.5 border border-[#634d28]/70 bg-[#121017]">
          <div>
            <div className="font-ui text-base text-[#ece6db]">{t.reducedMotionTitle}</div>
            <div className="font-ui-m text-xs text-[#a69e94]">{t.reducedMotionDesc}</div>
          </div>
          <button
            type="button"
            onClick={() => onChange({ reducedMotion: !audio.reducedMotion })}
            className="px-4 py-1.5 text-sm font-ui border cursor-pointer whitespace-nowrap shrink-0"
            style={{
              borderColor: audio.reducedMotion ? '#e8c87a' : '#6c6662',
              background: audio.reducedMotion ? 'rgba(232,200,122,0.16)' : '#141219',
              color: audio.reducedMotion ? '#e8c87a' : '#a69e94',
            }}
          >
            {audio.reducedMotion ? t.reducedOn : t.reducedOff}
          </button>
        </div>

        {onReplayIntro && (
          <div className="flex items-center justify-between gap-4 p-3.5 border border-[#c9a24e]/35 bg-[#121017]">
            <div className="min-w-0">
              <div className="font-ui text-base text-[#ece6db]">{INTRO_COPY[lang].replay}</div>
              <div className="font-ui-m text-xs text-[#a69e94] leading-snug">
                {INTRO_COPY[lang].replayDesc}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound('clic');
                onReplayIntro();
              }}
              className="px-4 py-1.5 text-sm font-ui border border-[#c9a24e]/75 bg-[#1c1610] text-[#e8c87a] hover:bg-[#2a2117] hover:border-[#e8c87a] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {INTRO_COPY[lang].replayBtn}
            </button>
          </div>
        )}

        <div className="flex justify-end pt-1">
          <OrnateButton onClick={onClose} className="w-[180px]">
            {t.close}
          </OrnateButton>
        </div>
      </OrnateFrame>
    </div>
  );
};
