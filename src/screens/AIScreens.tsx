import React, { useMemo, useState } from 'react';
import {
  AnimatedBackground,
  GameNavBar,
  HabBadge,
  HudPanel,
  MatchHudStrip,
  OrnateButton,
  ProgressBar,
  ScreenTitle,
  Separator,
} from '../components/ThemeUI';
import { deriveRobotState, MnemosyneRobot } from '../components/MnemosyneCore';
import {
  Declaration,
  Difficulte,
  Game,
  MINIMAX_DEFAULT_DEPTH,
  Personnalite,
  Profil,
  Screen,
  STRATEGY_MAX_ROUNDS,
  StrategyResponse,
  StrategyTrap,
  StrategyTurn,
} from '../game/types';
import {
  aiCacheQuelqueChose,
  aiDeciderDeclaration,
  aiQuestionLiee,
  aiRepondre,
  aiSeuilEffectif,
  initGame,
  nbIndicesDecouverts,
} from '../game/gameEngine';
import {
  minimaxChooseAction,
  strategyInit,
  strategyIsTerminal,
  strategyResponseIsSuccess,
  strategyTrapResponseForChoice,
  strategyUtilityBreakdown,
} from '../game/strategyGame';
import {
  checkLocalizedRiddleAnswer,
  locInterroReply,
  locRiddle,
  locStrategyTrapChoiceLabel,
  locStrategyTrapObjective,
  locStrategyTrapPrompt,
  locTrapFeedback,
} from '../game/i18nData/gameplayI18n';
import { computeAiLead } from '../game/mnemosyne';
import {
  Lang,
  locAnnouncement,
  locClueName,
  locPostureDesc,
  locPostureLabel,
  locQuestion,
  locRoomName,
  locSuspectName,
  locTrapName,
} from '../game/i18n';
import { useI18n } from '../game/i18nContext';
import { playSound } from '../game/sound';

function formatChrono(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

const STRAT_I18N: Record<
  Lang,
  {
    cutoffs: string;
    publicState: string;
    detScore: string;
    aiScore: string;
    timeLeft: string;
    progress: string;
    clues: string;
    questionsLeft: string;
    accLeft: string;
    trapsCountered: string;
    falseLeads: string;
    failedChallenges: string;
    roundsPlayed: string;
    currentUtility: string;
    scoreDiff: string;
    timePressure: string;
    progressPenalty: string;
    resourcePressure: string;
    cluePressure: string;
    tacticalMemory: string;
    secretExcluded: string;
    depthLabel: string;
    compareTitle: string;
    engineDesc: (depth: number) => string;
    cycleDone: string;
    pureMinimax: string;
    alphaBeta: string;
    nodeReduction: string;
    sameDecision: string;
    yes: string;
    no: string;
    legalActions: string;
    simTitle: string;
    suspectLabel: string;
    pressureLabel: string;
    clueLinked: string;
    alreadyConfessed: string;
    flowTitle: string;
    hidingQuestion: string;
    truthBranch: string;
    thresholdBranch: (p: number, s: number) => string;
    confessLabel: string;
    lieLabel: string;
    verdictLabel: string;
    verdictNames: string[];
    simReply: string;
  }
> = {
  fr: {
    cutoffs: 'coupures',
    publicState: 'ÉTAT PUBLIC OBSERVÉ PAR MAX',
    detScore: 'Score Détective (MIN)',
    aiScore: 'Score MNÉMOSYNE (MAX)',
    timeLeft: 'Temps restant',
    progress: 'Progression publique',
    clues: 'Indices découverts',
    questionsLeft: 'Questions restantes',
    accLeft: 'Accusations restantes',
    trapsCountered: 'Défis contrés',
    falseLeads: 'Pièges subis',
    failedChallenges: 'Défis échoués',
    roundsPlayed: 'Manches jouées',
    currentUtility: 'Utilité courante U(s)',
    scoreDiff: 'Écart score (IA - Dét.)',
    timePressure: 'Pression temps',
    progressPenalty: 'Frein progression',
    resourcePressure: 'Rareté des ressources',
    cluePressure: 'Poids des indices',
    tacticalMemory: 'Mémoire tactique',
    secretExcluded: 'Données secrètes exclues : coupable, localisation réelle, nature cachée des preuves.',
    depthLabel: 'Profondeur de recherche',
    compareTitle: 'MINIMAX PUR vs ALPHA-BÊTA',
    engineDesc: (d) => `Moteur stratégique actif à profondeur ${d} — évaluation purement publique (MAX = MNÉMOSYNE, MIN = Détective).`,
    cycleDone: 'Le cycle stratégique est terminé (3 manches jouées ou temps écoulé).',
    pureMinimax: 'MINIMAX PUR',
    alphaBeta: 'ALPHA-BÊTA',
    nodeReduction: 'Réduction de nœuds par Alpha-Bêta',
    sameDecision: 'décision identique',
    yes: 'OUI',
    no: 'NON',
    legalActions: 'ACTIONS LÉGALES (1 USAGE PAR TYPE, 3 MANCHES MAX)',
    simTitle: 'SIMULATEUR D’INTERROGATOIRE',
    suspectLabel: 'Suspect',
    pressureLabel: 'Pression accumulée',
    clueLinked: 'Indice lié déjà découvert',
    alreadyConfessed: 'A déjà avoué sur une autre question',
    flowTitle: 'FLUX DE DÉCISION (DÉTERMINISTE)',
    hidingQuestion: 'Le suspect a-t-il quelque chose à cacher ?',
    truthBranch: 'Il dit la vérité (et admet son mobile s’il en a un).',
    thresholdBranch: (p, s) => `Pression (${p}) >= seuil (${s}) ?`,
    confessLabel: 'OUI : Avoue',
    lieLabel: 'NON : Ment',
    verdictLabel: 'Déclaration retenue',
    verdictNames: ['?', 'VÉRITÉ', 'MENSONGE', 'AVEU'],
    simReply: 'RÉPONSE SIMULÉE',
  },
  en: {
    cutoffs: 'cutoffs',
    publicState: 'PUBLIC STATE OBSERVED BY MAX',
    detScore: 'Detective Score (MIN)',
    aiScore: 'MNEMOSYNE Score (MAX)',
    timeLeft: 'Time remaining',
    progress: 'Public progress',
    clues: 'Clues discovered',
    questionsLeft: 'Questions left',
    accLeft: 'Accusations left',
    trapsCountered: 'Challenges countered',
    falseLeads: 'False leads taken',
    failedChallenges: 'Challenges failed',
    roundsPlayed: 'Rounds played',
    currentUtility: 'Current Utility U(s)',
    scoreDiff: 'Score gap (AI - Det.)',
    timePressure: 'Time pressure',
    progressPenalty: 'Progress drag',
    resourcePressure: 'Resource scarcity',
    cluePressure: 'Clue weight',
    tacticalMemory: 'Tactical memory',
    secretExcluded: 'Secret data excluded: culprit identity, true room, hidden clue nature.',
    depthLabel: 'Search depth',
    compareTitle: 'PURE MINIMAX vs ALPHA-BETA',
    engineDesc: (d) => `Strategic search running at depth ${d} — strictly public evaluation (MAX = MNEMOSYNE, MIN = Detective).`,
    cycleDone: 'The strategic cycle has concluded (3 rounds completed or time expired).',
    pureMinimax: 'PURE MINIMAX',
    alphaBeta: 'ALPHA-BETA',
    nodeReduction: 'Node reduction by Alpha-Beta',
    sameDecision: 'identical decision',
    yes: 'YES',
    no: 'NO',
    legalActions: 'LEGAL ACTIONS (1 USE PER TYPE, 3 ROUNDS MAX)',
    simTitle: 'INTERROGATION SIMULATOR',
    suspectLabel: 'Suspect',
    pressureLabel: 'Accumulated pressure',
    clueLinked: 'Linked clue already discovered',
    alreadyConfessed: 'Already confessed on another question',
    flowTitle: 'DECISION FLOW (DETERMINISTIC)',
    hidingQuestion: 'Does the suspect have something to hide?',
    truthBranch: 'Tells the truth (and admits motive if present).',
    thresholdBranch: (p, s) => `Pressure (${p}) >= threshold (${s})?`,
    confessLabel: 'YES: Confesses',
    lieLabel: 'NO: Lies',
    verdictLabel: 'Selected statement',
    verdictNames: ['?', 'TRUTH', 'LIE', 'CONFESSION'],
    simReply: 'SIMULATED REPLY',
  },
  ar: {
    cutoffs: 'تقطيع',
    publicState: 'الحالة العامة المرصودة من MAX',
    detScore: 'نقاط المحقق (MIN)',
    aiScore: 'نقاط منيموسين (MAX)',
    timeLeft: 'الوقت المتبقي',
    progress: 'التقدم العام',
    clues: 'الأدلة المكتشفة',
    questionsLeft: 'الأسئلة المتبقية',
    accLeft: 'الاتهامات المتبقية',
    trapsCountered: 'تحديات أُحبطت',
    falseLeads: 'مسارات كاذبة',
    failedChallenges: 'تحديات فاشلة',
    roundsPlayed: 'الجولات الملعوبة',
    currentUtility: 'المنفعة الحالية U(s)',
    scoreDiff: 'فارق النقاط (IA - Dét.)',
    timePressure: 'ضغط الوقت',
    progressPenalty: 'تأثير التقدم',
    resourcePressure: 'ندرة الموارد',
    cluePressure: 'وزن الأدلة',
    tacticalMemory: 'الذاكرة التكتيكية',
    secretExcluded: 'بيانات سرية مستبعدة: هوية الجاني، الموقع الحقيقي، الطبيعة المخفية للأدلة.',
    depthLabel: 'عمق البحث',
    compareTitle: 'مينيمكس الكامل مقابل ألفا-بيتا',
    engineDesc: (d) => `محرك البحث الاستراتيجي عند العمق ${d} — تقييم عام فقط (MAX = منيموسين، MIN = المحقق).`,
    cycleDone: 'انتهت الدورة الاستراتيجية (3 جولات أو انتهاء الوقت).',
    pureMinimax: 'مينيمكس كامل',
    alphaBeta: 'ألفا-بيتا',
    nodeReduction: 'تقليص العقد عبر ألفا-بيتا',
    sameDecision: 'نفس القرار',
    yes: 'نعم',
    no: 'لا',
    legalActions: 'الأفعال المتاحة (استخدام واحد لكل نوع، 3 جولات كحد أقصى)',
    simTitle: 'محاكي الاستجواب',
    suspectLabel: 'المشتبه به',
    pressureLabel: 'الضغط المتراكم',
    clueLinked: 'تم اكتشاف دليل مرتبط',
    alreadyConfessed: 'اعترف سابقاً في سؤال آخر',
    flowTitle: 'تدفق القرار (حتمي)',
    hidingQuestion: 'هل يخفي المشتبه به شيئاً؟',
    truthBranch: 'يقول الحقيقة (ويعترف بدافعه إن وجد).',
    thresholdBranch: (p, s) => `الضغط (${p}) >= العتبة (${s})؟`,
    confessLabel: 'نعم: يعترف',
    lieLabel: 'لا: يكذب',
    verdictLabel: 'التصريح المعتمد',
    verdictNames: ['?', 'حقيقة', 'كذب', 'اعتراف'],
    simReply: 'ردّ محاكى',
  },
  tn: {
    cutoffs: 'قصّة',
    publicState: 'الوضعية العمومية اللي تشوفها MAX',
    detScore: 'سكور المحقّق (MIN)',
    aiScore: 'سكور منيموسين (MAX)',
    timeLeft: 'الوقت الباقي',
    progress: 'التقدّم',
    clues: 'الأدلة اللي لقيتهم',
    questionsLeft: 'الأسئلة الباقية',
    accLeft: 'الاتهامات الباقية',
    trapsCountered: 'تحديات صدّيتهم',
    falseLeads: 'فخاخ طحت فيهم',
    failedChallenges: 'تحديات خسرتهم',
    roundsPlayed: 'الجولات اللي تلعبو',
    currentUtility: 'القيمة U(s)',
    scoreDiff: 'الفرق (IA - Dét.)',
    timePressure: 'ضغط الوقت',
    progressPenalty: 'تأثير التقدّم',
    resourcePressure: 'قلّة الموارد',
    cluePressure: 'وزن الأدلة',
    tacticalMemory: 'الذاكرة التكتيكية',
    secretExcluded: 'المعطيات السرية مستبعدة: شكون القاتل، البلاصة الحقيقية، وسرّ الأدلة.',
    depthLabel: 'عمق البحث',
    compareTitle: 'MINIMAX كامل ضد ALPHA-BETA',
    engineDesc: (d) => `محرّك البحث يخدم بعمق ${d} — يحسب كان بالمعطيات العمومية (MAX = منيموسين، MIN = المحقّق).`,
    cycleDone: 'الدورة الاستراتيجية وفات (3 جولات أو الوقت وفى).',
    pureMinimax: 'MINIMAX كامل',
    alphaBeta: 'ALPHA-BETA',
    nodeReduction: 'نقص العقد مع Alpha-Beta',
    sameDecision: 'نفس القرار',
    yes: 'إي',
    no: 'لا',
    legalActions: 'الحركات الممكنة (مرّة واحدة لكل نوع، 3 جولات ماكس)',
    simTitle: 'محاكي الاستنطاق',
    suspectLabel: 'المشبوه',
    pressureLabel: 'الضغط المتراكم',
    clueLinked: 'دليل مربوط بيه تلقى',
    alreadyConfessed: 'اعترف قبل في سؤال آخر',
    flowTitle: 'مسار القرار (ثابت)',
    hidingQuestion: 'المشبوه عندو حاجة يخبيها؟',
    truthBranch: 'يقول الحقيقة (ويقرّ بالدافع متاعو كان فمّا).',
    thresholdBranch: (p, s) => `الضغط (${p}) >= الحدّ (${s})؟`,
    confessLabel: 'إي: يعترف',
    lieLabel: 'لا: يكذب',
    verdictLabel: 'التصريح المعتمد',
    verdictNames: ['?', 'حقيقة', 'كذب', 'اعتراف'],
    simReply: 'ردّ تجريبي',
  },
};

// ==================== DÉFI STRATÉGIQUE (ALPHA-BÊTA) ====================
export const DefiStratScreen: React.FC<{
  game: Game;
  resolved: boolean;
  speaking?: boolean;
  onResolve: (resp: StrategyResponse) => void;
  onResume: () => void;
}> = ({ game, resolved, speaking = false, onResolve, onResume }) => {
  const { lang, t } = useI18n();
  const s = STRAT_I18N[lang];
  const [answer, setAnswer] = useState('');
  const trapId = resolved ? game.lastMinimaxAction.id : game.strategy.pendingTrap;
  const trap = (trapId >= 0 ? trapId : 0) as StrategyTrap;
  const publicClues = game.indices.filter((e) => e.decouvert).slice(0, 3);
  const publicAlibis = game.suspects
    .map((su) => ({ id: su.id, nom: locSuspectName(lang, su.id), alibi: game.alibiDeclare[su.id] }))
    .filter((item) => item.alibi >= 0)
    .slice(0, 3);
  const riddle = locRiddle(lang, game.pendingRiddleId);
  const lastResp = game.lastTrapResponse as StrategyResponse;
  const wasSuccess = resolved && strategyResponseIsSuccess(lastResp);
  const latestAnn = game.aiFeed[0] ? locAnnouncement(lang, game.aiFeed[0]) : null;

  const localizedFeedback = useMemo(() => {
    if (!resolved || !game.lastTrapFeedback) return game.lastTrapFeedback;
    if (lang === 'fr') return game.lastTrapFeedback;
    const m = game.lastTrapFeedback.match(/Détective ([+-]?\d+) pts, MNÉMOSYNE ([+-]?\d+) pts, Temps ([+-]?\d+)s/);
    if (!m) return game.lastTrapFeedback;
    return locTrapFeedback(lang, trap, lastResp, Number(m[1]), Number(m[2]), Number(m[3]));
  }, [resolved, game.lastTrapFeedback, lang, trap, lastResp]);

  const handleRiddleSubmit = () => {
    if (!answer.trim()) return;
    const ok = checkLocalizedRiddleAnswer(game.pendingRiddleId, answer, lang);
    onResolve(ok ? StrategyResponse.SOLVE : StrategyResponse.FAIL);
  };

  return (
    <AnimatedBackground styleMode="neural">
      <MatchHudStrip game={game} />
      <ScreenTitle title={t.challengeTitle} />
      <div className="flex-1 min-h-0 px-4 sm:px-8 py-3 flex flex-col gap-4 max-w-[1120px] w-full mx-auto overflow-y-auto gold-scroll">
        <HudPanel
          title={t.challengeBanner}
          accent="#a62639"
          className="p-4 flex flex-col sm:flex-row sm:items-center gap-4"
        >
          <MnemosyneRobot
            posture={game.aiPosture}
            state={deriveRobotState({
              posture: game.aiPosture,
              challengeActive: true,
              challengeResolved: resolved,
              challengeSuccess: wasSuccess,
            })}
            size="sm"
            cropMode="bust"
            speaking={speaking}
            showStateLabel
          />
          <div className="flex-1 min-w-0 text-xs sm:text-sm text-[#e8c87a] space-y-1">
            <div>
              {t.roundLabel(game.defisStratDeclenches, STRATEGY_MAX_ROUNDS)} · {locTrapName(lang, trap)}
            </div>
            <div className="font-mono text-[#a69e94]">
              Alpha-Bêta · U = {game.lastMinimaxValue} · {game.lastMinimaxStats.nodesVisited} /{' '}
              {game.lastPlainStats.nodesVisited} ({game.lastMinimaxStats.cutoffs} {s.cutoffs})
            </div>
          </div>
          <div className="font-mono text-sm text-[#e8c87a] shrink-0">
            ⏸ {formatChrono(game.secondsRemaining)}
          </div>
        </HudPanel>

        <HudPanel title={locTrapName(lang, trap).toUpperCase()} accent="#c9a24e" className="p-5 sm:p-6 space-y-5">
          <div>
            <div className="font-hud text-[10px] text-[#9db6c8] mb-1">{t.objectiveLabel}</div>
            <p className="font-ui text-base sm:text-lg text-[#a69e94]">
              {locStrategyTrapObjective(lang, trap)}
            </p>
          </div>

          <p className="font-lecture text-xl sm:text-2xl text-[#ece6db] leading-relaxed">
            {locStrategyTrapPrompt(lang, trap)}
          </p>

          {resolved ? (
            <div className="space-y-5">
              <div
                className="p-4 border"
                style={{
                  borderColor: wasSuccess ? '#4f9e73' : '#a62639',
                  background: wasSuccess ? 'rgba(79,158,115,0.1)' : 'rgba(166,38,57,0.12)',
                }}
              >
                <div
                  className="font-hud text-[11px] mb-1"
                  style={{ color: wasSuccess ? '#71bd93' : '#f09ca7' }}
                >
                  {wasSuccess ? t.roundWonDet : t.roundWonAi}
                </div>
                <p className="font-ui text-base sm:text-lg text-[#ece6db]">{localizedFeedback}</p>
                {trap === StrategyTrap.RIDDLE && (
                  <p className="font-ui-m text-base text-[#e8c87a] mt-2">{riddle.explication}</p>
                )}
              </div>
              {latestAnn && (
                <div className="p-3.5 border border-[#a62639]/55 bg-[#160d12] flex items-center gap-3.5">
                  <MnemosyneRobot
                    posture={game.aiPosture}
                    state={wasSuccess ? 'player_success' : 'player_failure'}
                    size="xs"
                    cropMode="bust"
                    speaking={speaking}
                  />
                  <div>
                    <div className="font-hud text-[10px] text-[#e07d8b]">
                      {t.mnemosyneLabel} · {latestAnn.title}
                    </div>
                    <p className="font-lecture text-lg text-[#ece6db] leading-snug">
                      {latestAnn.text}
                    </p>
                  </div>
                </div>
              )}
              <div className="flex justify-center">
                <OrnateButton onClick={onResume} className="w-[260px] h-12">
                  {t.resumeInvestigation}
                </OrnateButton>
              </div>
            </div>
          ) : (
            <>
              {(trap === StrategyTrap.FALSE_LEAD || trap === StrategyTrap.CONTRADICTION) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-4 border border-[#634d28] bg-[#16120c]">
                    <div className="font-hud text-[10px] text-[#e8c87a] mb-2">{t.publicClues}</div>
                    {publicClues.length === 0 ? (
                      <p className="font-ui-m text-sm text-[#6c6662]">{t.noPublicClues}</p>
                    ) : (
                      <ul className="space-y-1 font-ui text-base text-[#ece6db]">
                        {publicClues.map((ev) => (
                          <li key={ev.id}>
                            • {locClueName(lang, ev.categorie)} — {locRoomName(lang, ev.piece)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="p-4 border border-[#7d9cb3]/40 bg-[#11151b]">
                    <div className="font-hud text-[10px] text-[#9db6c8] mb-2">{t.publicAlibis}</div>
                    {publicAlibis.length === 0 ? (
                      <p className="font-ui-m text-sm text-[#6c6662]">{t.noPublicAlibis}</p>
                    ) : (
                      <ul className="space-y-1 font-ui text-base text-[#ece6db]">
                        {publicAlibis.map((it) => (
                          <li key={it.id}>
                            • {it.nom} : {locRoomName(lang, it.alibi)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {trap === StrategyTrap.RIDDLE ? (
                <div className="space-y-3">
                  <h3 className="font-titre text-2xl text-[#e8c87a]">{riddle.titre}</h3>
                  <p className="font-ui text-lg sm:text-xl text-[#9db6c8]">{riddle.question}</p>
                  <p className="font-ui-m text-sm sm:text-base text-[#a69e94]">{riddle.indice}</p>
                  <input
                    type="text"
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRiddleSubmit();
                    }}
                    placeholder={t.riddlePlaceholder}
                    className="w-full px-4 py-3 font-ui text-base sm:text-lg text-[#ece6db] bg-[#0b0a0e] border border-[#c9a24e] outline-none"
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    <OrnateButton wrap disabled={!answer.trim()} onClick={handleRiddleSubmit} className="min-h-12">
                      {locStrategyTrapChoiceLabel(lang, trap, 0)}
                    </OrnateButton>
                    <OrnateButton wrap onClick={() => onResolve(StrategyResponse.FAIL)} className="min-h-12">
                      {locStrategyTrapChoiceLabel(lang, trap, 1)}
                    </OrnateButton>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  <OrnateButton
                    wrap
                    onClick={() => onResolve(strategyTrapResponseForChoice(trap, 0))}
                    className="w-full min-h-[56px] !text-base sm:!text-lg"
                  >
                    {locStrategyTrapChoiceLabel(lang, trap, 0)}
                  </OrnateButton>
                  <OrnateButton
                    wrap
                    onClick={() => onResolve(strategyTrapResponseForChoice(trap, 1))}
                    className="w-full min-h-[56px] !text-base sm:!text-lg"
                  >
                    {locStrategyTrapChoiceLabel(lang, trap, 1)}
                  </OrnateButton>
                </div>
              )}
            </>
          )}
        </HudPanel>
      </div>
    </AnimatedBackground>
  );
};

// ==================== IA STRATÉGIQUE (MINIMAX + ARBRE) ====================
export const StrategieScreen: React.FC<{
  game: Game | null;
  onBack: () => void;
  onNavigate?: (s: Screen) => void;
  onPause?: () => void;
  onOpenSettings?: () => void;
}> = ({ game, onBack, onNavigate, onPause, onOpenSettings }) => {
  const { lang, t, isRtl } = useI18n();
  const st = STRAT_I18N[lang];
  const [tab, setTab] = useState(0);
  const [depth, setDepth] = useState(MINIMAX_DEFAULT_DEPTH);

  const [simS, setSimS] = useState(0);
  const [simQ, setSimQ] = useState(0);
  const [simPression, setSimPression] = useState(1);
  const [simLie, setSimLie] = useState(false);
  const [simAveu, setSimAveu] = useState(false);

  const pubState = useMemo(() => {
    if (game) return { ...game.strategy };
    return strategyInit(0, 0, 600, 0, 14, 2, 0);
  }, [game]);

  const breakdown = useMemo(() => strategyUtilityBreakdown(pubState), [pubState]);

  const mmRes = useMemo(() => {
    if (strategyIsTerminal(pubState) || pubState.turn !== StrategyTurn.MNEMOSYNE) return null;
    return {
      plain: minimaxChooseAction(pubState, depth, false),
      ab: minimaxChooseAction(pubState, depth, true),
    };
  }, [pubState, depth]);

  const treeDemo = useMemo(() => {
    const demo = initGame(Difficulte.MEDIUM, 42);
    demo.suspects[simS].pression = simPression;
    if (simAveu) demo.declaration[simS][(simQ + 1) % 5] = Declaration.AVEU;
    let cat = 0;
    for (let c = 0; c < 8; c++) {
      if (aiQuestionLiee(c) === simQ) {
        cat = c;
        break;
      }
    }
    demo.indices[0].categorie = cat;
    demo.indices[0].suspectAssocie = simS;
    demo.indices[0].decouvert = simLie;
    const cache = aiCacheQuelqueChose(demo, simS, simQ);
    const seuil = aiSeuilEffectif(demo, simS, simQ);
    const decl = aiDeciderDeclaration(demo, simS, simQ);
    const simGame = {
      ...demo,
      declaration: demo.declaration.map((r) => [...r]),
      alibiDeclare: [...demo.alibiDeclare],
      reponseHist: demo.reponseHist.map((r) => [...r]),
    };
    const repFr = aiRepondre(simGame, simS, simQ);
    simGame.reponseHist[simS][simQ] = repFr;
    const rep = locInterroReply(lang, simGame, simS, simQ) || repFr;
    return { demo, cache, seuil, decl, rep };
  }, [simS, simQ, simPression, simLie, simAveu, lang]);

  const reduction =
    mmRes?.plain && mmRes.ab && mmRes.plain.stats.nodesVisited > 0
      ? (100 * (mmRes.plain.stats.nodesVisited - mmRes.ab.stats.nodesVisited)) /
        mmRes.plain.stats.nodesVisited
      : 0;

  return (
    <AnimatedBackground styleMode="neural">
      {game && <MatchHudStrip game={game} />}
      <ScreenTitle title={t.strategyTitle} />
      <div className="flex-1 min-h-0 px-4 sm:px-8 py-2 flex flex-col gap-4 max-w-[1260px] w-full mx-auto overflow-hidden">
        <div className="flex gap-2 max-w-[680px] shrink-0">
          {[t.tabMinimax, t.tabTree].map((lbl, i) => (
            <button
              key={lbl}
              type="button"
              onClick={() => {
                playSound('clic');
                setTab(i);
              }}
              className={`flex-1 py-2 px-3 sm:px-4 font-ui text-sm sm:text-base cursor-pointer border-b-2 transition-colors ${
                tab === i
                  ? 'bg-[#c9a24e]/14 border-[#c9a24e] text-[#e8c87a]'
                  : 'bg-[#141219]/60 border-[#c9a24e]/25 text-[#a69e94]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto gold-scroll pb-2">
          {tab === 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-[410px_1fr] gap-5">
              <HudPanel title={st.publicState} accent="#7d9cb3" className="p-5 space-y-2 font-mono text-xs sm:text-sm">
                <p>{st.detScore} : {pubState.playerScore}</p>
                <p className="text-[#f09ca7]">{st.aiScore} : {pubState.mnemosyneScore}</p>
                <p className="text-[#e8c87a]">{st.timeLeft} : {pubState.secondsRemaining} s</p>
                <p>{st.progress} : {pubState.investigationProgress} %</p>
                <p>{st.clues} : {pubState.cluesDiscovered} / 8</p>
                <p>{st.questionsLeft} : {pubState.questionsRemaining}</p>
                <p>{st.accLeft} : {pubState.accusationsRemaining}</p>
                <p className="text-[#71bd93]">{st.trapsCountered} : {pubState.detectedTraps}</p>
                <p className="text-[#e5b97d]">{st.falseLeads} : {pubState.acceptedFalseLeads}</p>
                <p className="text-[#e07d8b]">{st.failedChallenges} : {pubState.failedChallenges}</p>
                <p>{st.roundsPlayed} : {pubState.roundsCompleted} / {STRATEGY_MAX_ROUNDS}</p>
                <Separator color="#7d9cb3" className="my-3" />
                <div className="font-titre text-lg sm:text-xl text-[#9db6c8]">
                  {st.currentUtility} = {breakdown.total}
                </div>
                {!breakdown.isTimeout && (
                  <div className="text-xs text-[#a69e94] space-y-0.5 pt-1">
                    <div>{st.scoreDiff} : {breakdown.scoreDiff >= 0 ? `+${breakdown.scoreDiff}` : breakdown.scoreDiff}</div>
                    <div>{st.timePressure} : +{breakdown.timePressure}</div>
                    <div>{st.progressPenalty} : {breakdown.progressPenalty}</div>
                    <div>{st.resourcePressure} : +{breakdown.resourcePressure}</div>
                    <div>{st.cluePressure} : {breakdown.cluePressure}</div>
                    <div>{st.tacticalMemory} : {breakdown.tacticalMemory >= 0 ? `+${breakdown.tacticalMemory}` : breakdown.tacticalMemory}</div>
                  </div>
                )}
                <p className="font-ui-m text-xs text-[#a69e94] pt-2">{st.secretExcluded}</p>
                <div className="pt-3">
                  <div className="flex justify-between font-ui text-sm mb-1">
                    <span className="text-[#a69e94]">{st.depthLabel}</span>
                    <span className="text-[#e8c87a]">{depth}</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={6}
                    value={depth}
                    onChange={(e) => setDepth(Number(e.target.value))}
                    className="w-full accent-[#c9a24e]"
                  />
                </div>
              </HudPanel>

              <HudPanel title={st.compareTitle} accent="#a62639" className="p-5 flex flex-col gap-5">
                <div className="flex items-center gap-4 pb-2 border-b border-[#a62639]/30">
                  <MnemosyneRobot
                    posture={game?.aiPosture ?? 'adaptee'}
                    state="thinking"
                    size="xs"
                    cropMode="bust"
                  />
                  <div className="text-sm font-ui-m text-[#a69e94]">{st.engineDesc(depth)}</div>
                </div>
                {!mmRes?.plain || !mmRes.ab ? (
                  <p className="font-lecture text-2xl text-[#a69e94] py-8">{st.cycleDone}</p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <HudPanel title={st.pureMinimax} accent="#c9a24e" className="p-4 space-y-1.5 font-mono text-sm sm:text-base">
                        <div className="font-ui text-lg text-[#e8c87a] mb-2">
                          {locTrapName(lang, mmRes.plain.action.id as StrategyTrap)}
                        </div>
                        <p>U : {mmRes.plain.value}</p>
                        <p>N : {mmRes.plain.stats.nodesVisited}</p>
                        <p>L : {mmRes.plain.stats.leavesEvaluated}</p>
                        <p className="text-[#6c6662]">αβ : 0</p>
                      </HudPanel>
                      <HudPanel title={st.alphaBeta} accent="#7d9cb3" className="p-4 space-y-1.5 font-mono text-sm sm:text-base">
                        <div className="font-ui text-lg text-[#9db6c8] mb-2">
                          {locTrapName(lang, mmRes.ab.action.id as StrategyTrap)}
                        </div>
                        <p>U : {mmRes.ab.value}</p>
                        <p className="text-[#71bd93]">N : {mmRes.ab.stats.nodesVisited}</p>
                        <p>L : {mmRes.ab.stats.leavesEvaluated}</p>
                        <p className="text-[#9db6c8]">αβ : {mmRes.ab.stats.cutoffs}</p>
                      </HudPanel>
                    </div>

                    <div>
                      <p className="font-ui text-base sm:text-lg text-[#71bd93] mb-2">
                        {st.nodeReduction} : {reduction.toFixed(1)} % ({st.sameDecision} :{' '}
                        {mmRes.plain.value === mmRes.ab.value && mmRes.plain.action.id === mmRes.ab.action.id
                          ? st.yes
                          : st.no}
                        )
                      </p>
                      <ProgressBar
                        value={mmRes.ab.stats.nodesVisited / Math.max(1, mmRes.plain.stats.nodesVisited)}
                        color="#7d9cb3"
                        className="h-3.5"
                      />
                    </div>

                    <div>
                      <div className="font-hud text-[11px] text-[#c9a24e] mb-2">{st.legalActions}</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[0, 1, 2, 3].map((tId) => {
                          const used = (pubState.usedTrapsMask & (1 << tId)) !== 0;
                          const picked = !used && mmRes.ab?.action.id === tId;
                          return (
                            <div
                              key={tId}
                              className="p-3 flex items-center justify-between border"
                              style={{
                                borderColor: picked ? '#7d9cb3' : used ? '#4e484a' : '#634d28',
                                background: picked ? 'rgba(125,156,179,0.14)' : '#121017',
                              }}
                            >
                              <span
                                className="font-ui text-base"
                                style={{ color: used ? '#6c6662' : picked ? '#b5c9d8' : '#ece6db' }}
                              >
                                {locTrapName(lang, tId as StrategyTrap)}
                              </span>
                              <span
                                className="font-hud text-[10px]"
                                style={{ color: used ? '#6c6662' : picked ? '#9db6c8' : '#c9a24e' }}
                              >
                                {used ? t.deployed : picked ? 'MAX' : t.armed}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </HudPanel>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-5">
              <HudPanel title={st.simTitle} accent="#c9a24e" className="p-5 space-y-4">
                <div>
                  <div className="font-ui text-sm text-[#a69e94] mb-1.5">{st.suspectLabel}</div>
                  <div className="grid grid-cols-5 gap-1">
                    {treeDemo.demo.suspects.map((su) => (
                      <button
                        key={su.id}
                        type="button"
                        onClick={() => setSimS(su.id)}
                        className="py-1 text-xs font-ui border cursor-pointer"
                        style={{
                          borderColor: simS === su.id ? '#e8c87a' : '#c9a24e44',
                          background: simS === su.id ? '#362714' : '#111016',
                          color: simS === su.id ? '#e8c87a' : '#ece6db',
                        }}
                      >
                        {locSuspectName(lang, su.id)}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="font-ui text-sm text-[#a69e94] mb-1.5">{t.questionsHeading}</div>
                  <div className="space-y-1">
                    {treeDemo.demo.questions.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setSimQ(q.id)}
                        className={`w-full py-1.5 px-2 ${isRtl ? 'text-right' : 'text-left'} text-xs sm:text-sm font-ui border cursor-pointer truncate`}
                        style={{
                          borderColor: simQ === q.id ? '#e8c87a' : '#7d9cb344',
                          background: simQ === q.id ? '#362714' : '#111016',
                          color: simQ === q.id ? '#e8c87a' : '#ece6db',
                        }}
                      >
                        {locQuestion(lang, q.id)}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex justify-between font-ui text-sm mb-1">
                    <span className="text-[#a69e94]">{st.pressureLabel}</span>
                    <span className="text-[#e5b97d]">{simPression}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={6}
                    value={simPression}
                    onChange={(e) => setSimPression(Number(e.target.value))}
                    className="w-full accent-[#c9a24e]"
                  />
                </div>
                <label className="flex items-center gap-2 font-ui text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simLie}
                    onChange={(e) => setSimLie(e.target.checked)}
                    className="accent-[#c9a24e]"
                  />
                  {st.clueLinked}
                </label>
                <label className="flex items-center gap-2 font-ui text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simAveu}
                    onChange={(e) => setSimAveu(e.target.checked)}
                    className="accent-[#c9a24e]"
                  />
                  {st.alreadyConfessed}
                </label>
              </HudPanel>

              <HudPanel title={st.flowTitle} accent="#7d9cb3" className="p-5 flex flex-col justify-between gap-4">
                <div className="space-y-4">
                  <div className="max-w-[340px] mx-auto p-3 text-center border border-[#7d9cb3]/65 bg-[#12161c] font-ui text-base">
                    {st.hidingQuestion}
                    <div
                      className="font-bold mt-1"
                      style={{ color: treeDemo.cache ? '#e5b97d' : '#71bd93' }}
                    >
                      {treeDemo.cache ? st.yes : st.no}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                      className="p-3 border text-center font-ui-m text-sm"
                      style={{
                        borderColor: !treeDemo.cache ? '#4f9e73' : '#3a363c',
                        background: !treeDemo.cache ? 'rgba(79,158,115,0.16)' : '#100f14',
                        color: !treeDemo.cache ? '#ece6db' : '#6c6662',
                      }}
                    >
                      {st.truthBranch}
                    </div>
                    <div
                      className="p-3 border text-center font-ui-m text-sm"
                      style={{
                        borderColor: treeDemo.cache ? '#c98f3b' : '#3a363c',
                        background: treeDemo.cache ? 'rgba(201,143,59,0.16)' : '#100f14',
                        color: treeDemo.cache ? '#ece6db' : '#6c6662',
                      }}
                    >
                      {st.thresholdBranch(simPression, treeDemo.seuil)}
                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                        <span
                          className="p-1 border"
                          style={{
                            borderColor:
                              treeDemo.cache && simPression >= treeDemo.seuil ? '#a62639' : '#3a363c',
                            color:
                              treeDemo.cache && simPression >= treeDemo.seuil ? '#e8c87a' : '#6c6662',
                          }}
                        >
                          {st.confessLabel}
                        </span>
                        <span
                          className="p-1 border"
                          style={{
                            borderColor:
                              treeDemo.cache && simPression < treeDemo.seuil ? '#a62639' : '#3a363c',
                            color:
                              treeDemo.cache && simPression < treeDemo.seuil ? '#e8c87a' : '#6c6662',
                          }}
                        >
                          {st.lieLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="font-mono text-xs sm:text-sm text-[#a69e94]">
                    {treeDemo.demo.params.seuilPression}{' '}
                    {treeDemo.demo.suspects[simS].personnalite === Personnalite.NERVEUX
                      ? '- 1'
                      : treeDemo.demo.suspects[simS].personnalite === Personnalite.INTELLIGENT
                      ? '+ 1'
                      : '+ 0'}{' '}
                    {simLie ? '- 1' : '+ 0'} {simAveu ? '- 1' : '+ 0'} = {treeDemo.seuil}
                  </p>
                  <div
                    className="font-titre text-xl"
                    style={{
                      color:
                        treeDemo.decl === Declaration.VERITE
                          ? '#71bd93'
                          : treeDemo.decl === Declaration.AVEU
                          ? '#e5b97d'
                          : '#e07d8b',
                    }}
                  >
                    {st.verdictLabel} : {st.verdictNames[treeDemo.decl]}
                  </div>
                </div>

                <div className="p-3 bg-[#0b0a0e] border border-[#7d9cb3]/45">
                  <div className="font-hud text-[10px] text-[#9db6c8] mb-1">{st.simReply}</div>
                  <p className="font-lecture text-xl text-[#ece6db]">{treeDemo.rep}</p>
                </div>
              </HudPanel>
            </div>
          )}
        </div>
      </div>
      {game && onNavigate && onPause ? (
        <GameNavBar
          screen={Screen.STRATEGIE}
          game={game}
          onNavigate={onNavigate}
          onPause={onPause}
          onOpenSettings={onOpenSettings}
        />
      ) : (
        <div className="px-6 pb-4 shrink-0">
          <OrnateButton onClick={onBack} className="w-[180px]">
            {t.back}
          </OrnateButton>
        </div>
      )}
    </AnimatedBackground>
  );
};

// ==================== CENTRE ADVERSARIAL MNÉMOSYNE ====================
export const MnemoAdversaryScreen: React.FC<{
  profil: Profil;
  game: Game | null;
  speaking?: boolean;
  onOpenStrategie: () => void;
  onBack: () => void;
  onNavigate?: (s: Screen) => void;
  onPause?: () => void;
  onOpenSettings?: () => void;
}> = ({ profil, game, speaking = false, onOpenStrategie, onBack, onNavigate, onPause, onOpenSettings }) => {
  const { lang, t, isRtl } = useI18n();
  const posture = game ? game.aiPosture : 'adaptee';
  const lead = game ? computeAiLead(game) : 'tied';
  const totalScore = game ? Math.max(1, game.playerScore + game.mnemosyneScore) : 2;
  const playerRatio = game ? game.playerScore / totalScore : 0.5;
  const cluesFound = game ? nbIndicesDecouverts(game) : 0;
  const robotState = deriveRobotState({
    posture,
    aiScore: game?.mnemosyneScore,
    playerScore: game?.playerScore,
  });

  return (
    <AnimatedBackground styleMode="archives">
      {game && <MatchHudStrip game={game} />}
      <div className="relative flex flex-col flex-1 min-h-0">
        <div className={`absolute ${isRtl ? 'left-4' : 'right-4'} top-3 z-20 hidden sm:block`}>
          <HabBadge profil={profil} />
        </div>
        <ScreenTitle title={t.advTitle} />

        <div className="flex-1 min-h-0 px-4 sm:px-8 py-3 grid grid-cols-1 lg:grid-cols-[1.08fr_1.32fr] gap-5 max-w-[1260px] w-full mx-auto overflow-hidden">
          <div className="flex flex-col gap-4 overflow-y-auto gold-scroll pe-1">
            <HudPanel title={t.advRobotTitle} accent="#a62639" className="p-5 flex flex-col sm:flex-row items-center gap-5">
              <MnemosyneRobot
                posture={posture}
                state={robotState}
                size="lg"
                cropMode="bust"
                speaking={speaking}
                showStateLabel
              />
              <div className={`flex-1 min-w-0 text-center ${isRtl ? 'sm:text-right' : 'sm:text-left'} space-y-2`}>
                <div className="font-titre text-2xl sm:text-3xl text-[#e8c87a]">{t.mnemosyneLabel}</div>
                <div className="font-hud text-xs text-[#9db6c8]">
                  {t.statusLabel} : {locPostureLabel(lang, posture)}
                </div>
                <p className="font-ui-m text-sm sm:text-base text-[#ece6db] leading-snug">
                  {locPostureDesc(lang, posture)}
                </p>
              </div>
            </HudPanel>

            {game ? (
              <>
                <HudPanel title={t.duelTitle} accent="#7d9cb3" className="p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div
                      key={`adv-det-${game.playerScore}`}
                      className="p-3 border border-[#c9a24e]/70 bg-[#17120c] animate-score-pop"
                    >
                      <div className="font-hud text-[10px] text-[#e8c87a]">{t.detectiveLabel}</div>
                      <div className="font-mono font-titre text-3xl text-[#e8c87a] tabular-nums mt-1">
                        {game.playerScore}
                      </div>
                      <div className="font-mono text-xs text-[#a69e94] mt-1">
                        {cluesFound}/8 · Q {game.questionsRestantes} · A {game.accusationsRestantes}
                      </div>
                    </div>
                    <div
                      key={`adv-ia-${game.mnemosyneScore}`}
                      className="p-3 border border-[#a62639]/75 bg-[#1a0d12] animate-score-pop"
                    >
                      <div className="font-hud text-[10px] text-[#e07d8b]">{t.mnemosyneLabel}</div>
                      <div className="font-mono font-titre text-3xl text-[#f09ca7] tabular-nums mt-1">
                        {game.mnemosyneScore}
                      </div>
                      <div className="font-mono text-xs text-[#a69e94] mt-1">
                        {game.defisStratDeclenches}/{STRATEGY_MAX_ROUNDS} · {formatChrono(game.secondsRemaining)}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-hud text-[10px] mb-1">
                      <span className="text-[#e8c87a]">{t.detectiveLabel}</span>
                      <span
                        style={{
                          color:
                            lead === 'ai' ? '#d85b6c' : lead === 'player' ? '#71bd93' : '#e8c87a',
                        }}
                      >
                        {lead === 'ai' ? t.leadAi : lead === 'player' ? t.leadDet : t.leadTie}
                      </span>
                      <span className="text-[#f09ca7]">{t.mnemosyneLabel}</span>
                    </div>
                    <div className="w-full h-3 bg-[#a62639]/55 overflow-hidden border border-[#c9a24e]/35">
                      <div
                        className="h-full bg-[#c9a24e] transition-all duration-300"
                        style={{ width: `${Math.round(playerRatio * 100)}%` }}
                      />
                    </div>
                  </div>
                </HudPanel>

                <HudPanel title={t.arsenalTitle} accent="#c9a24e" className="p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[0, 1, 2, 3].map((tId) => {
                      const used = (game.strategy.usedTrapsMask & (1 << tId)) !== 0;
                      return (
                        <div
                          key={tId}
                          className="p-2.5 border flex items-center justify-between gap-2"
                          style={{
                            borderColor: used ? '#7d9cb366' : '#634d28',
                            background: used ? 'rgba(125,156,179,0.08)' : '#121017',
                          }}
                        >
                          <span className="font-ui text-sm text-[#ece6db]">
                            {locTrapName(lang, tId as StrategyTrap)}
                          </span>
                          <span
                            className="font-hud text-[9px] shrink-0"
                            style={{ color: used ? '#9db6c8' : '#c9a24e' }}
                          >
                            {used ? t.deployed : t.armed}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </HudPanel>
              </>
            ) : (
              <HudPanel title={t.noActiveGame} accent="#7d9cb3" className="p-5">
                <p className="font-lecture text-xl text-[#a69e94] leading-relaxed">
                  {t.noActiveGameDesc}
                </p>
              </HudPanel>
            )}
          </div>

          <HudPanel
            title={t.feedTitle}
            accent="#7d9cb3"
            className="flex flex-col min-h-0 p-4 overflow-hidden"
          >
            <div className="font-ui-m text-xs text-[#a69e94] pb-2 mb-2 border-b border-[#7d9cb3]/25 shrink-0">
              {t.feedOneWay}
            </div>
            <div className="flex-1 overflow-y-auto gold-scroll space-y-3 pe-1">
              {!game || game.aiFeed.length === 0 ? (
                <div className="py-12 text-center font-lecture text-xl text-[#6c6662]">
                  {t.feedEmpty}
                </div>
              ) : (
                game.aiFeed.map((entry) => {
                  const locEntry = locAnnouncement(lang, entry);
                  const color =
                    entry.tone === 'provoc'
                      ? '#d85b6c'
                      : entry.tone === 'alerte'
                      ? '#f09ca7'
                      : entry.tone === 'victoire'
                      ? '#71bd93'
                      : entry.tone === 'defaite'
                      ? '#c83d50'
                      : '#e8c87a';
                  return (
                    <div
                      key={entry.id}
                      className="p-3.5 border bg-[#0f0d13]/92"
                      style={{ borderColor: `${color}70` }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-hud text-[10px] tracking-wider" style={{ color }}>
                          {locEntry.title}
                        </span>
                        <span className="font-mono text-[11px] text-[#6c6662]">
                          T-{formatChrono(entry.timestampSec)}
                        </span>
                      </div>
                      <p className="font-lecture text-lg sm:text-xl text-[#ece6db] leading-snug">
                        {locEntry.text}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </HudPanel>
        </div>

        {game && onNavigate && onPause ? (
          <GameNavBar
            screen={Screen.ADVERSAIRE}
            game={game}
            onNavigate={onNavigate}
            onPause={onPause}
            onOpenSettings={onOpenSettings}
          />
        ) : (
          <div className="px-4 sm:px-6 pb-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <OrnateButton onClick={onBack} className="w-[170px]">
              {t.back}
            </OrnateButton>
            <OrnateButton variant="neon" onClick={onOpenStrategie} className="w-[230px]">
              {t.inspectMinimax}
            </OrnateButton>
          </div>
        )}
      </div>
    </AnimatedBackground>
  );
};
