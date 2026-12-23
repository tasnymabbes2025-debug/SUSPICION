import React, { useState } from 'react';
import {
  AnimatedBackground,
  HabBadge,
  HudPanel,
  OrnateButton,
  OrnateFrame,
  ScreenTitle,
  Separator,
} from '../components/ThemeUI';
import { ManorSilhouette, SceneIllustration, SuspectPortrait } from '../components/Art';
import { deriveRobotState, MnemosyneRobot } from '../components/MnemosyneCore';
import { LanguageSelector } from '../components/LanguageSelector';
import { INTRO_COPY } from '../components/CinematicIntro';
import {
  Difficulte,
  EtatPartie,
  Game,
  NB_INDICES_PARTIE,
  Profil,
  Screen,
} from '../game/types';
import {
  Lang,
  locAnnouncement,
  locDifficulty,
  locPersonality,
  locSuspectName,
  locSuspectRole,
  LORE_BRIEFING_I18N,
  parseRichSegments,
} from '../game/i18n';
import { useI18n } from '../game/i18nContext';
import { nbIndicesDecouverts } from '../game/gameEngine';
import { playSound } from '../game/sound';

const SCORE_RULES_I18N: Record<Lang, string[]> = {
  fr: [
    '+10 Dét. : indice découvert',
    '+5  Dét. : indice présenté',
    '+10 Dét. : contradiction détectée',
    '+20 Dét. / -10 IA : piège contré',
    '+15 Dét. : énigme résolue',
    '-10 Dét. / +15 IA : fausse piste suivie',
    '+5  IA   : distraction / énigme échouée',
  ],
  en: [
    '+10 Det. : clue discovered',
    '+5  Det. : clue presented',
    '+10 Det. : contradiction detected',
    '+20 Det. / -10 AI : trap countered',
    '+15 Det. : riddle solved',
    '-10 Det. / +15 AI : false lead followed',
    '+5  AI   : distraction / failed riddle',
  ],
  ar: [
    '+10 للمحقق : اكتشاف دليل',
    '+5  للمحقق : عرض دليل',
    '+10 للمحقق : كشف تناقض',
    '+20 للمحقق / -10 للذكاء : إحباط فخ',
    '+15 للمحقق : حلّ لغز',
    '-10 للمحقق / +15 للذكاء : اتباع أثر كاذب',
    '+5  للذكاء : تشتيت / فشل في اللغز',
  ],
  tn: [
    '+10 للمحقّق : لقيت دليل',
    '+5  للمحقّق : قدّمت دليل',
    '+10 للمحقّق : كشفت تناقض',
    '+20 للمحقّق / -10 لمنيموسين : صدّيت فخ',
    '+15 للمحقّق : حلّيت لغز',
    '-10 للمحقّق / +15 لمنيموسين : تبعت خيط غالط',
    '+5  لمنيموسين : إلهاء / غلط في اللغز',
  ],
};

const TIME_ELAPSED_LABEL: Record<Lang, string> = {
  fr: 'Temps écoulé',
  en: 'Time elapsed',
  ar: 'الوقت المستغرق',
  tn: 'الوقت اللي تعدّى',
};

// Render **bold** and *italic* story text safely as React elements (zero raw HTML)
const RichStoryParagraph: React.FC<{ text: string }> = ({ text }) => (
  <>
    {parseRichSegments(text).map((seg, idx) => {
      if (seg.kind === 'bold') {
        return (
          <strong key={idx} className="font-bold text-[#e8c87a]">
            {seg.value}
          </strong>
        );
      }
      if (seg.kind === 'italic') {
        return (
          <em key={idx} className="italic text-[#d9c3a2]">
            {seg.value}
          </em>
        );
      }
      return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
    })}
  </>
);

// ==================== MENU PRINCIPAL ====================
export const MenuScreen: React.FC<{
  profil: Profil;
  hasSave: boolean;
  onNewGame: () => void;
  onContinue: () => void;
  onStory: () => void;
  onExplorer: () => void;
  onQuit: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onReplayIntro: () => void;
}> = ({
  profil,
  hasSave,
  onNewGame,
  onContinue,
  onStory,
  onExplorer,
  onQuit,
  onToggleSound,
  onOpenSettings,
  onReplayIntro,
}) => {
  const { t, lang, isRtl } = useI18n();
  const [ctaFocused, setCtaFocused] = useState(false);

  return (
    <AnimatedBackground styleMode="manoir">
      <div className="relative w-full h-full flex items-center overflow-hidden">
        {/* Atmospheric gothic manor silhouette with subtle living camera drift */}
        <div
          className={`hidden md:block absolute ${isRtl ? 'right-0 scale-x-[-1]' : 'left-0'} inset-y-0 w-[62%] pointer-events-none`}
        >
          <ManorSilhouette breathing />
        </div>

        {/* Top corner language switcher */}
        <div className={`absolute top-4 ${isRtl ? 'left-4' : 'right-4'} z-30 hidden sm:block`}>
          <LanguageSelector compact />
        </div>

        {/* Primary menu column */}
        <div
          className={`relative z-10 w-full md:w-[54%] ${
            isRtl ? 'md:mr-auto' : 'md:ml-auto'
          } px-6 sm:px-10 flex flex-col items-center justify-center py-4 overflow-y-auto gold-scroll max-h-full`}
        >
          <div className="sm:hidden mb-3">
            <LanguageSelector compact />
          </div>

          <div className="mb-5 flex items-center gap-4 sm:gap-6 animate-card-in">
            <MnemosyneRobot
              posture={ctaFocused ? 'dominante' : 'adaptee'}
              state={ctaFocused ? 'ai_advantage' : 'idle'}
              size="sm"
              cropMode="bust"
              showStateLabel
            />
            <div className={isRtl ? 'text-right' : 'text-left'}>
              <p className="font-titre text-[10px] sm:text-[11px] text-[#e5b97d]/80 tracking-[0.22em] uppercase mb-1">
                {INTRO_COPY[lang].whisper}
              </p>
              <h1
                className="font-logo text-4xl sm:text-6xl xl:text-7xl text-[#e8c87a] tracking-[0.08em] leading-none"
                style={{
                  textShadow: '0 0 38px rgba(201,162,78,0.36), 0 5px 16px rgba(0,0,0,0.92)',
                }}
              >
                SUSPICION
              </h1>
              <Separator color="#c9a24e" className="w-full max-w-[380px] my-2.5" />
              <p className="font-lecture text-lg sm:text-2xl text-[#ece6db]">{t.tagline}</p>
              <p className="font-hud text-[9px] sm:text-[11px] text-[#d85b6c] tracking-[0.16em] mt-1">
                {t.vsLine}
              </p>
            </div>
          </div>

          <div
            className="flex flex-col gap-2.5 w-full max-w-[360px] mt-3 animate-card-in"
            style={{ animationDelay: '90ms' }}
            onMouseEnter={() => setCtaFocused(true)}
            onMouseLeave={() => setCtaFocused(false)}
          >
            <OrnateButton active onClick={onNewGame} className="h-13 !text-lg sm:!text-xl">
              {t.newGame}
            </OrnateButton>
            {hasSave && (
              <OrnateButton onClick={onContinue} className="h-13 !text-lg sm:!text-xl">
                {t.continueGame}
              </OrnateButton>
            )}
            <OrnateButton variant="or" onClick={onStory} className="h-12 !text-lg">
              {t.story}
            </OrnateButton>
            <OrnateButton variant="neon" onClick={onExplorer} className="h-12 !text-lg">
              {t.explorer}
            </OrnateButton>
            <OrnateButton variant="danger" onClick={onQuit} className="h-11 !text-base">
              {t.quit}
            </OrnateButton>
          </div>

          {/* Audio & intro replay utility controls */}
          <div
            className="mt-6 flex flex-wrap items-center justify-center gap-3.5 animate-card-in"
            style={{ animationDelay: '160ms' }}
          >
            <button
              type="button"
              onClick={() => {
                if (profil.son) playSound('clic');
                onToggleSound();
                if (!profil.son) setTimeout(() => playSound('clic'), 0);
              }}
              className="flex items-center gap-2.5 cursor-pointer text-[#a69e94] hover:text-[#ece6db] transition-colors"
            >
              <span
                dir="ltr"
                className="relative w-11 h-6 rounded-full border transition-colors shrink-0"
                style={{
                  background: profil.son ? 'rgba(201,162,78,0.22)' : '#1a1820',
                  borderColor: profil.son ? '#c9a24e' : '#6c6662',
                }}
              >
                <span
                  className="absolute top-0.5 w-4 h-4 rounded-full transition-all duration-200"
                  style={{
                    left: profil.son ? '23px' : '3px',
                    background: profil.son ? '#e8c87a' : '#6c6662',
                  }}
                />
              </span>
              <span className="font-ui text-base">{profil.son ? t.soundOn : t.soundOff}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('clic');
                onOpenSettings();
              }}
              className="px-3.5 py-1.5 font-ui text-sm sm:text-base border border-[#7d9cb3]/55 text-[#b5c9d8] hover:border-[#c9a24e] hover:text-[#e8c87a] cursor-pointer transition-colors"
            >
              {t.audioSettings}
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('clic');
                onReplayIntro();
              }}
              className="px-3 py-1.5 font-ui text-xs sm:text-sm border border-[#c9a24e]/35 text-[#a69e94] hover:border-[#c9a24e] hover:text-[#e8c87a] cursor-pointer transition-colors"
              aria-label={INTRO_COPY[lang].replay}
            >
              {INTRO_COPY[lang].replay}
            </button>
          </div>
        </div>

        {/* Bottom corner clearance badge */}
        <div className={`hidden sm:block absolute ${isRtl ? 'right-5' : 'left-5'} bottom-5 z-20`}>
          <HabBadge profil={profil} />
        </div>
      </div>
    </AnimatedBackground>
  );
};

// ==================== DIFFICULTÉ ====================
export const DifficultyScreen: React.FC<{
  onStart: (d: Difficulte) => void;
  onBack: () => void;
}> = ({ onStart, onBack }) => {
  const { t, lang } = useI18n();
  const cards = [
    { d: Difficulte.EASY, accent: '#4f9e73', items: t.easyItems },
    { d: Difficulte.MEDIUM, accent: '#c9a24e', items: t.medItems },
    { d: Difficulte.HARD, accent: '#a62639', items: t.hardItems },
  ];

  return (
    <AnimatedBackground styleMode="manoir">
      <ScreenTitle title={t.diffTitle} />
      <p className="text-center font-lecture text-xl text-[#a69e94] mt-1 mb-6 px-4">
        {t.diffSubtitle}
      </p>
      <div className="flex-1 flex items-center justify-center px-4 sm:px-8 pb-4 overflow-y-auto gold-scroll">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[1040px] w-full">
          {cards.map((c, idx) => {
            const label = locDifficulty(lang, c.d);
            return (
              <div
                key={c.d}
                className="animate-card-in"
                style={{ animationDelay: `${idx * 75}ms` }}
              >
                <HudPanel
                  accent={c.accent}
                  title={label.toUpperCase()}
                  className="p-6 flex flex-col justify-between min-h-[270px] h-full transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <h2 className="font-titre text-2xl text-[#e8c87a] mb-3">{label}</h2>
                    <Separator color={c.accent} className="mb-4" />
                    <ul className="space-y-2.5 font-ui-m text-base text-[#ece6db]">
                      {c.items.map((it) => (
                        <li key={it} className="flex items-start gap-2">
                          <span style={{ color: c.accent }}>◆</span>
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <OrnateButton
                    variant={c.d === Difficulte.HARD ? 'danger' : 'or'}
                    onClick={() => onStart(c.d)}
                    className="mt-6 w-full"
                  >
                    {t.launch} ({label})
                  </OrnateButton>
                </HudPanel>
              </div>
            );
          })}
        </div>
      </div>
      <div className="px-6 pb-5">
        <OrnateButton onClick={onBack} className="w-[200px]">
          {t.back}
        </OrnateButton>
      </div>
    </AnimatedBackground>
  );
};

// ==================== EXPLORER ====================
export const ExplorerScreen: React.FC<{
  profil: Profil;
  onOpen: (s: Screen) => void;
  onBack: () => void;
}> = ({ profil, onOpen, onBack }) => {
  const { t, lang, isRtl } = useI18n();
  const cartes = [
    {
      titre: lang === 'en' ? 'Montclair Story' : lang === 'ar' ? 'قصة مونكلير' : lang === 'tn' ? 'قصة مونكلير' : 'Dossier Montclair',
      desc: lang === 'en' ? 'Read the three official chapters of the murder.' : lang === 'ar' ? 'اقرأ الفصول الثلاثة الرسمية للجريمة.' : lang === 'tn' ? 'إقرا الفصول الثلاثة الرسمية متاع الجريمة.' : 'Découvrir les trois chapitres officiels du meurtre.',
      etiquette: t.story,
      action: lang === 'en' ? 'Open story' : lang === 'ar' ? 'افتح القصة' : lang === 'tn' ? 'حلّ القصة' : 'Ouvrir l’histoire',
      accent: '#c9a24e',
      variant: 'or' as const,
      target: Screen.HISTOIRE,
    },
    {
      titre: t.instructionsTitle,
      desc: lang === 'en' ? 'Learn rules, scoring, and AI mechanisms.' : lang === 'ar' ? 'تعلّم قواعد اللعب وآليات الذكاء الاصطناعي.' : lang === 'tn' ? 'تعلّم القوانين وكيفاش تخدم IA.' : 'Apprendre les règles du jeu et comprendre l’IA.',
      etiquette: lang === 'en' ? 'GUIDE' : lang === 'ar' ? 'الدليل' : lang === 'tn' ? 'الدليل' : 'GUIDE',
      action: lang === 'en' ? 'Read rules' : lang === 'ar' ? 'اقرأ القواعد' : lang === 'tn' ? 'إقرا القوانين' : 'Lire les règles',
      accent: '#c9a24e',
      variant: 'or' as const,
      target: Screen.INSTRUCTIONS,
    },
    {
      titre: lang === 'en' ? 'AI Codex' : lang === 'ar' ? 'موسوعة الذكاء' : lang === 'tn' ? 'كودكس IA' : 'Codex de l’IA',
      desc: lang === 'en' ? 'Explore symbolic reasoning and Minimax concepts.' : lang === 'ar' ? 'استكشف الاستدلال الرمزي وخوارزمية مينيمكس.' : lang === 'tn' ? 'اكتشف القواعد ومينيمكس.' : 'Explorer les concepts et modules de l’IA.',
      etiquette: 'CODEX',
      action: lang === 'en' ? 'Open codex' : lang === 'ar' ? 'افتح الموسوعة' : lang === 'tn' ? 'حلّ الكودكس' : 'Ouvrir le codex',
      accent: '#7d9cb3',
      variant: 'neon' as const,
      target: Screen.CODEX,
    },
    {
      titre: lang === 'en' ? 'Challenges & Quizzes' : lang === 'ar' ? 'التحديات والاختبارات' : lang === 'tn' ? 'التحديات والكويز' : 'Défis, Quiz & Scénarios',
      desc: lang === 'en' ? 'Test your knowledge and decision scenarios.' : lang === 'ar' ? 'اختبر معارفك وسيناريوهات القرار.' : lang === 'tn' ? 'جرّب روحك في الأسئلة والسيناريوهات.' : 'Tester ses connaissances et les scénarios.',
      etiquette: 'QUIZ',
      action: lang === 'en' ? 'Open challenges' : lang === 'ar' ? 'التحديات' : lang === 'tn' ? 'شوف التحديات' : 'Accéder aux défis',
      accent: '#a62639',
      variant: 'neon' as const,
      target: Screen.DEFIS,
    },
    {
      titre: lang === 'en' ? 'Archives & MNEMOSYNE' : lang === 'ar' ? 'الأرشيف ومنيموسين' : lang === 'tn' ? 'الأرشيف ومنيموسين' : 'Archives & MNÉMOSYNE',
      desc: lang === 'en' ? 'Classified files and the autonomous AI adversary hub.' : lang === 'ar' ? 'الملفات السرية ومركز الخصم الذكي.' : lang === 'tn' ? 'الدوسيات السرية وبروفيل منيموسين.' : 'Consulter les archives classifiées et MNÉMOSYNE.',
      etiquette: lang === 'en' ? 'ARCHIVES' : lang === 'ar' ? 'الأرشيف' : lang === 'tn' ? 'الأرشيف' : 'ARCHIVES',
      action: lang === 'en' ? 'Open archives' : lang === 'ar' ? 'افتح الأرشيف' : lang === 'tn' ? 'حلّ الأرشيف' : 'Ouvrir les archives',
      accent: '#7d9cb3',
      variant: 'neon' as const,
      target: Screen.ARCHIVES,
    },
  ];

  return (
    <AnimatedBackground styleMode="neural">
      <div className="relative flex flex-col h-full">
        <div className={`absolute ${isRtl ? 'left-4' : 'right-4'} top-4 z-20 hidden sm:block`}>
          <HabBadge profil={profil} />
        </div>
        <ScreenTitle title={t.explorer.toUpperCase()} />
        <p className="text-center font-lecture text-lg sm:text-xl text-[#a69e94] mb-4 px-4">
          {t.explorerSubtitle}
        </p>

        <div className="flex-1 overflow-y-auto gold-scroll px-6 pb-4">
          <div className="max-w-[1160px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cartes.map((c, idx) => (
              <div
                key={c.titre}
                className="animate-card-in"
                style={{ animationDelay: `${idx * 55}ms` }}
              >
                <HudPanel
                  accent={c.accent}
                  title={c.etiquette}
                  className="p-5 flex flex-col justify-between min-h-[200px] h-full hover:brightness-110 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  <div onClick={() => { playSound('clic'); onOpen(c.target); }}>
                    <h2 className="font-titre text-xl text-[#ece6db] leading-tight mb-2">{c.titre}</h2>
                    <Separator color={c.accent} className="mb-3 opacity-60" />
                    <p className="font-ui-m text-base text-[#a69e94] leading-snug">{c.desc}</p>
                  </div>
                  <OrnateButton
                    variant={c.variant}
                    onClick={() => onOpen(c.target)}
                    className="w-full mt-4 !text-base"
                  >
                    {c.action}
                  </OrnateButton>
                </HudPanel>
              </div>
            ))}
          </div>
        </div>

        <div className="px-6 pb-5 pt-2 shrink-0">
          <OrnateButton onClick={onBack} className="w-[220px]">
            {t.backToMenu}
          </OrnateButton>
        </div>
      </div>
    </AnimatedBackground>
  );
};

// ==================== HISTOIRE — OFFICIAL 3-CHAPTER CINEMATIC EXPERIENCE ====================
export const HistoireScreen: React.FC<{
  onBackToMenu: () => void;
  onStartGame?: () => void;
}> = ({ onBackToMenu, onStartGame }) => {
  const { lang, t } = useI18n();
  const chapters = LORE_BRIEFING_I18N[lang];
  const [page, setPage] = useState(0);
  const p = chapters[page] ?? chapters[0];

  const goToPage = (nextPage: number) => {
    playSound('chapter_turn');
    setPage(nextPage);
  };

  return (
    <AnimatedBackground styleMode="manoir">
      <ScreenTitle title={t.storyTitle} />
      <div className="flex-1 min-h-0 flex items-center justify-center px-4 sm:px-6 py-3 overflow-y-auto gold-scroll">
        <OrnateFrame
          key={`${lang}-${page}`}
          className="max-w-[1140px] w-full p-5 sm:p-7 grid grid-cols-1 md:grid-cols-[1.08fr_1fr] gap-6 min-h-[420px] animate-chapter-in"
        >
          <div className="min-h-[250px] md:min-h-[380px] flex flex-col">
            <SceneIllustration scene={p.scene} />
          </div>
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="font-hud text-xs text-[#9db6c8]">
                  {t.chapterLabel} {page + 1} / {chapters.length}
                </p>
                <span className="font-hud text-[10px] text-[#e8c87a]/90 border border-[#c9a24e]/45 px-2 py-0.5">
                  {t.officialCase}
                </span>
              </div>
              <h2 className="font-titre text-2xl sm:text-3xl text-[#e8c87a] mb-3">{p.titre}</h2>
              <Separator className="mb-4" />
              <p className="font-lecture text-lg sm:text-2xl text-[#ece6db] leading-relaxed">
                <RichStoryParagraph text={p.texte} />
              </p>
            </div>
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-center gap-2.5">
                {chapters.map((item, idx) => (
                  <button
                    key={item.titre}
                    type="button"
                    onClick={() => goToPage(idx)}
                    aria-label={`${t.chapterLabel} ${idx + 1}`}
                    className="h-2 transition-all cursor-pointer"
                    style={{
                      width: idx === page ? '32px' : '12px',
                      background: idx === page ? '#e8c87a' : '#4a4344',
                    }}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between gap-3">
                <OrnateButton
                  disabled={page === 0}
                  onClick={() => goToPage(Math.max(0, page - 1))}
                  className="flex-1"
                >
                  {t.prev}
                </OrnateButton>
                {page < chapters.length - 1 ? (
                  <OrnateButton
                    onClick={() => goToPage(Math.min(chapters.length - 1, page + 1))}
                    className="flex-1"
                  >
                    {t.next}
                  </OrnateButton>
                ) : onStartGame ? (
                  <OrnateButton variant="neon" onClick={onStartGame} className="flex-1">
                    {t.startAfterStory}
                  </OrnateButton>
                ) : (
                  <OrnateButton onClick={onBackToMenu} className="flex-1">
                    {t.backToMenu}
                  </OrnateButton>
                )}
              </div>
            </div>
          </div>
        </OrnateFrame>
      </div>
      <div className="px-6 pb-5 flex items-center justify-between gap-3 shrink-0">
        <OrnateButton onClick={onBackToMenu} className="min-w-[200px]">
          {t.backToMenu}
        </OrnateButton>
      </div>
    </AnimatedBackground>
  );
};

// ==================== INSTRUCTIONS ====================
export const InstructionsScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { t, lang } = useI18n();
  const scoreLines = SCORE_RULES_I18N[lang];
  return (
    <AnimatedBackground styleMode="sombre">
      <ScreenTitle title={t.instructionsTitle} />
      <div className="flex-1 overflow-y-auto gold-scroll px-6 py-3">
        <div className="max-w-[1040px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
          <HudPanel title={t.instructionsGoal} accent="#c9a24e" className="p-5">
            <p className="font-lecture text-lg text-[#ece6db] leading-relaxed">
              {lang === 'en'
                ? 'Richard Montclair was murdered inside his manor. One of the five suspects is guilty, randomized each game. To win:'
                : lang === 'ar'
                ? 'قُتل ريتشارد مونكلير داخل قصره. أحد المشتبه بهم الخمسة هو الجاني الحقيقي عشوائياً في كل جولة. للفوز:'
                : lang === 'tn'
                ? 'ريتشارد مونكلير تقتل في قصرو. واحد من الخمسة هو القاتل في كل بارتي. باش تربح:'
                : 'Richard Montclair a été assassiné dans son manoir. Un seul des cinq suspects est coupable, tiré au sort à chaque partie. Pour gagner :'}
            </p>
            <ul className="mt-3 space-y-1.5 font-ui-m text-base text-[#ece6db]">
              <li>◆ {t.reasonAccusations}</li>
              <li>◆ 10:00 (600 s)</li>
              <li>◆ {t.detectiveLabel} &gt; {t.mnemosyneLabel}</li>
            </ul>
          </HudPanel>

          <HudPanel title={t.instructionsScore} accent="#7d9cb3" className="p-5">
            <ul className="space-y-1.5 font-mono text-sm text-[#ece6db]">
              {scoreLines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </HudPanel>

          <HudPanel title={t.instructionsAi} accent="#a62639" className="p-5">
            <ul className="space-y-2 font-ui-m text-base text-[#ece6db]">
              <li>◆ {t.inferenceEngine}</li>
              <li>◆ Minimax / Alpha-Beta</li>
              <li>◆ {t.feedOneWay}</li>
            </ul>
          </HudPanel>

          <HudPanel title={t.instructionsShortcuts} accent="#c9a24e" className="p-5">
            <ul className="space-y-2 font-ui-m text-base text-[#ece6db]">
              <li>◆ Esc : {t.pause} / {t.back}</li>
              <li>◆ Enter : {t.confirm}</li>
            </ul>
          </HudPanel>
        </div>
      </div>
      <div className="px-6 pb-5 pt-2">
        <OrnateButton onClick={onBack} className="w-[200px]">
          {t.back}
        </OrnateButton>
      </div>
    </AnimatedBackground>
  );
};

// ==================== RÉSULTAT ====================
export const ResultatScreen: React.FC<{
  game: Game;
  iaTop: number;
  iaTopScore: number;
  xpGain: number;
  onReplay: () => void;
  onMenu: () => void;
  onEpilogue: () => void;
  onStrategie: () => void;
}> = ({ game, iaTop, iaTopScore, xpGain, onReplay, onMenu, onEpilogue, onStrategie }) => {
  const { lang, t } = useI18n();
  const win = game.etat === EtatPartie.VICTOIRE;
  const coupable = game.suspects[game.coupableId];
  const lastAnn = game.aiFeed[0] ? locAnnouncement(lang, game.aiFeed[0]) : null;
  const elapsed = Math.max(0, 600 - game.secondsRemaining);
  const elapsedFmt = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;

  const reason = win
    ? t.reasonWin
    : game.timeoutDefeat
    ? t.reasonTimeout
    : game.scoreDefeat
    ? t.reasonScore
    : t.reasonAccusations;

  return (
    <AnimatedBackground styleMode="sombre">
      <ScreenTitle title={t.resultTitle} />
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-3 overflow-y-auto gold-scroll">
        <h2
          className="font-logo text-4xl sm:text-5xl mb-1 animate-card-in"
          style={{
            color: win ? '#e8c87a' : '#c83d50',
            textShadow: `0 0 26px ${win ? 'rgba(201,162,78,0.34)' : 'rgba(166,38,57,0.42)'}`,
          }}
        >
          {win ? t.victoryTitle : t.defeatTitle}
        </h2>
        <p
          className="font-lecture text-xl text-[#ece6db] mb-5 text-center animate-card-in"
          style={{ animationDelay: '60ms' }}
        >
          {reason}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr_1fr] gap-5 max-w-[1040px] w-full items-stretch">
          <div className="animate-card-in flex" style={{ animationDelay: '100ms' }}>
            <SuspectPortrait
              suspect={game.coupableId}
              selected={win}
              className="w-full max-w-[200px] mx-auto aspect-[3/4]"
            />
          </div>
          <div className="animate-card-in flex" style={{ animationDelay: '160ms' }}>
            <OrnateFrame className="p-5 flex flex-col justify-between w-full">
              <div>
                <h3 className="font-titre text-2xl text-[#e8c87a] uppercase">
                  {t.culpritLabel} {locSuspectName(lang, game.coupableId)}
                </h3>
                <p className="font-ui-m text-sm text-[#a69e94] mb-4">
                  {locSuspectRole(lang, game.coupableId)} ({locPersonality(lang, coupable.personnalite)})
                </p>
                <div className="grid grid-cols-2 gap-2.5 my-3 text-center font-mono tabular-nums">
                  <div className="p-2.5 border border-[#c9a24e]/75 bg-[#17120c]">
                    <div className="font-hud text-[9px] text-[#e8c87a]/85 uppercase">{t.detectiveLabel}</div>
                    <div className="font-titre text-2xl text-[#e8c87a]">{game.playerScore}</div>
                  </div>
                  <div className="p-2.5 border border-[#a62639]/75 bg-[#1a0d12]">
                    <div className="font-hud text-[9px] text-[#e07d8b] uppercase">{t.mnemosyneLabel}</div>
                    <div className="font-titre text-2xl text-[#f09ca7]">{game.mnemosyneScore}</div>
                  </div>
                </div>
                <div className="space-y-1.5 font-ui text-base text-[#ece6db]">
                  <p>
                    {t.difficultyLabel} {locDifficulty(lang, game.difficulte)}
                  </p>
                  <p>
                    {TIME_ELAPSED_LABEL[lang]} : <span className="font-mono">{elapsedFmt}</span>
                  </p>
                  <p>
                    {t.questionsAsked} {game.questionsPosees} / {game.params.maxQuestions}
                  </p>
                  <p>
                    {t.cluesLabel} {nbIndicesDecouverts(game)} / {NB_INDICES_PARTIE}
                  </p>
                </div>
              </div>
              <p className="font-ui text-base text-[#9db6c8] mt-4">{t.xpGain(xpGain)}</p>
            </OrnateFrame>
          </div>

          <div className="animate-card-in flex" style={{ animationDelay: '220ms' }}>
            <HudPanel
              title={t.mnemoReaction}
              accent={win ? '#7d9cb3' : '#a62639'}
              className="p-5 flex flex-col justify-between gap-3 w-full"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3.5">
                  <MnemosyneRobot
                    posture="finale"
                    state={deriveRobotState({ isResult: true, playerWon: win })}
                    size="sm"
                    cropMode="bust"
                    showStateLabel
                  />
                  <div>
                    <div className="font-hud text-[10px] text-[#e07d8b]">
                      {lastAnn?.title ?? t.mnemoReaction}
                    </div>
                    <div className="font-ui-m text-xs text-[#a69e94] mt-0.5">
                      {locSuspectName(lang, iaTop)} ({iaTopScore} %)
                    </div>
                  </div>
                </div>
                <p className="font-lecture text-lg text-[#ece6db] leading-snug">
                  {lastAnn?.text ?? (win ? t.reasonWin : t.reasonScore)}
                </p>
              </div>
              <OrnateButton variant="neon" onClick={onEpilogue} className="w-full !text-base">
                {t.readClosedFile}
              </OrnateButton>
            </HudPanel>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mt-6">
          <OrnateButton onClick={onReplay} className="w-[180px]">
            {t.replay}
          </OrnateButton>
          <OrnateButton onClick={onMenu} className="w-[180px]">
            {t.backToMenu}
          </OrnateButton>
          <OrnateButton variant="neon" onClick={onStrategie} className="w-[180px]">
            {t.aiStrategyBtn}
          </OrnateButton>
        </div>
      </div>
    </AnimatedBackground>
  );
};
