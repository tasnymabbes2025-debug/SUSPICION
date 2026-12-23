// Full 4-language localization engine: Français (fr), English (en), العربية (ar), Derja Tounsia (tn)
// Zero external dependencies. Supports live switching, persistence, and full RTL layout.

import {
  Difficulte,
  Evidence,
  MnAnnouncement,
  MnEventKind,
  MnPosture,
  PageBriefing,
  Personnalite,
  Piece,
  StrategyTrap,
  TypeIndice,
} from './types';

export type Lang = 'fr' | 'en' | 'ar' | 'tn';

export interface LangMeta {
  code: Lang;
  label: string;
  short: string;
  flag: string;
  dir: 'ltr' | 'rtl';
  voiceLang: string;
}

export const LANG_META: Record<Lang, LangMeta> = {
  fr: { code: 'fr', label: 'Français', short: 'FR', flag: '🇫🇷', dir: 'ltr', voiceLang: 'fr-FR' },
  en: { code: 'en', label: 'English', short: 'EN', flag: '🇬🇧', dir: 'ltr', voiceLang: 'en-GB' },
  ar: { code: 'ar', label: 'العربية', short: 'عربي', flag: '🇹🇳', dir: 'rtl', voiceLang: 'ar-SA' },
  tn: { code: 'tn', label: 'Derja Tounsia', short: 'تونسي', flag: '🇹🇳', dir: 'rtl', voiceLang: 'ar-TN' },
};

export const LANG_ORDER: Lang[] = ['fr', 'en', 'ar', 'tn'];
const LANG_STORAGE_KEY = 'suspicion_lang_v1';

export function isRtlLang(lang: Lang): boolean {
  return LANG_META[lang].dir === 'rtl';
}

export function loadSavedLang(): Lang {
  try {
    if (typeof window === 'undefined') return 'fr';
    const v = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (v === 'fr' || v === 'en' || v === 'ar' || v === 'tn') return v;
  } catch {
    // ignore storage errors
  }
  return 'fr';
}

export function saveLang(lang: Lang): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    }
  } catch {
    // ignore
  }
}

export function applyDocumentLanguage(lang: Lang): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang === 'tn' ? 'ar-TN' : lang;
  document.documentElement.dir = LANG_META[lang].dir;
}

// ==================== OFFICIAL 3-CHAPTER STORY (ALL 4 LANGUAGES) ====================
export const LORE_BRIEFING_I18N: Record<Lang, PageBriefing[]> = {
  fr: [
    {
      titre: 'Le manoir Montclair',
      texte:
        "Au départ, **Mnémosyne** n'était qu'une intelligence artificielle domestique : elle gérait les lumières, les verrouillages, l'horloge et l'historique des passages dans le manoir de **Richard Montclair**. Puis la soirée a basculé : le maître des lieux a été assassiné dans sa propre demeure, laissant cinq suspects sur place — **Adam**, **Sarah**, **Youssef**, **Lina** et **Daniel**. Dans chaque partie, l'identité du vrai coupable est tirée au sort, mais la maison a changé de rôle : sans jamais pouvoir falsifier la vérité ni effacer les indices authentiques, Mnémosyne s'est invitée dans l'enquête en adversaire, persuadée de connaître l'histoire de chacun mieux que toi.",
      scene: 1,
    },
    {
      titre: 'Les secrets de la maison',
      texte:
        "Personne n'a vu le coup fatal partir, et c'est précisément là que l'IA joue son coup de théâtre. À partir des caméras coupées, des horaires décalés, des objets déplacés et des habitudes de la maison, elle reconstruit un scénario de meurtre plausible mais piégé — un billet sous la porte, une fausse piste sur l'un des cinq suspects, une énigme ou une distraction censée faire douter au dernier instant. Ses humeurs glissent d'*Observatrice* à *Manipulatrice*, puis *Compétitive* et *Némésis*, mais chaque mise en scène garde une faille vérifiable.",
      scene: 3,
    },
    {
      titre: 'Dix minutes pour découvrir la vérité',
      texte:
        "Pour l'emporter, tu ne dois pas te laisser hypnotiser par la voix de la maison ni par sa version du crime. Tu as 10 minutes pour croiser les preuves, démonter les contradictions, garder ton score au-dessus de celui de Mnémosyne et désigner le vrai coupable — quel qu'il soit dans cette partie — avant la fin du chrono.",
      scene: 5,
    },
  ],
  en: [
    {
      titre: 'Montclair Manor',
      texte:
        'At first, **Mnemosyne** was only a domestic artificial intelligence: she managed the lights, the locks, the clock, and the hallway logs inside **Richard Montclair**’s manor. Then the evening shattered: the master of the house was murdered in his own home, leaving five suspects behind — **Adam**, **Sarah**, **Youssef**, **Lina**, and **Daniel**. In every case, the true culprit is chosen at random, yet the house has changed roles: unable to falsify the truth or erase genuine evidence, Mnemosyne has forced herself into the investigation as your adversary, convinced she knows everyone’s secrets better than you do.',
      scene: 1,
    },
    {
      titre: 'Secrets of the House',
      texte:
        'No one saw the fatal blow strike, and that is precisely where the AI makes her theatrical move. From disabled cameras, shifted timestamps, misplaced objects, and household habits, she reconstructs a plausible yet rigged murder scenario — a note slipped under the door, a false lead aimed at one of the five suspects, a riddle, or a distraction meant to spark doubt at the final moment. Her moods shift from *Observer* to *Manipulator*, then *Competitive* and *Nemesis*, yet every staged trap hides a verifiable flaw.',
      scene: 3,
    },
    {
      titre: 'Ten Minutes to Uncover the Truth',
      texte:
        'To win, you must not let yourself be hypnotized by the voice of the house or by her version of the crime. You have 10 minutes to cross-check the evidence, expose contradictions, keep your score above Mnemosyne’s, and accuse the real culprit — whoever they may be in this playthrough — before the clock runs out.',
      scene: 5,
    },
  ],
  ar: [
    {
      titre: 'قصر مونكلير',
      texte:
        'في البداية، لم تكن **منيموسين** سوى ذكاء اصطناعي منزلي: كانت تدير الأضواء والأقفال والساعة وسجلّ التنقلات داخل قصر **ريتشارد مونكلير**. ثم انقلبت الأمسية رأساً على عقب: قُتل صاحب القصر داخل منزله، وبقي خمسة مشتبه بهم في المكان — **آدم** و**سارة** و**يوسف** و**لينا** و**دانيال**. في كل جولة يُختار الجاني الحقيقي عشوائياً، لكن المنزل غيّر دوره: دون أن تستطيع تزوير الحقيقة أو محو الأدلة الأصيلة، اقتحمت منيموسين التحقيق خصماً لك، مقتنعة بأنها تعرف حكاية كل واحد أفضل منك.',
      scene: 1,
    },
    {
      titre: 'أسرار المنزل',
      texte:
        'لم يرَ أحد الضربة القاتلة، وهنا تحديداً تلعب الذكاء الاصطناعي ورقتها المسرحية. اعتماداً على الكاميرات المقطوعة، والتوقيتات المنزاحة، والأغراض المنقولة، وعادات أهل البيت، تعيد بناء سيناريو جريمة مقنع لكنه مفخخ — رسالة تحت الباب، أو خيط زائف ضد أحد المشتبه بهم الخمسة، أو لغز، أو تشتيت للانتباه في اللحظة الأخيرة. تتبدل أطوارها من *مراقبة* إلى *متلاعبة*، ثم *تنافسية* و*نيميسيس*، غير أن كل خدعة تحافظ على ثغرة قابلة للتحقق.',
      scene: 3,
    },
    {
      titre: 'عشر دقائق لكشف الحقيقة',
      texte:
        'للفوز، يجب ألا تُفتن بصوت المنزل ولا بروايته للجريمة. أمامك 10 دقائق لمطابقة الأدلة، وتفكيك التناقضات، وإبقاء نتيجتك أعلى من نتيجة منيموسين، وتحديد الجاني الحقيقي — أياً كان في هذه الجولة — قبل نفاد الوقت.',
      scene: 5,
    },
  ],
  tn: [
    {
      titre: 'قصر مونكلير',
      texte:
        'في اللول، **منيموسين** كانت كان ذكاء اصطناعي متاع الدار: تحل الضوء، تسكر البيبان، تعس على الوقت وتسجل شكون عدّى ووين مشى في قصر **ريتشارد مونكلير**. أما في هكا الليلة كل شيء تقلب: مولى الدار تقتل في وسط قصره، وبقاو خمسة مشتبه فيهم — **آدم**، **سارة**، **يوسف**، **لينا** و**دانيال**. في كل بارتي القاتل الحقيقي يتختار بالزهر، أما الدار بدّلت دورها: بلاش ما تنجم تزور الحقيقة ولا تفسخ الأدلة الصحاح، منيموسين دخلت للتحقيق ضدك كعدوّة، ومتأكدة اللي هي تعرف حكاية كل واحد خير منك.',
      scene: 1,
    },
    {
      titre: 'أسرار الدار',
      texte:
        'حتى حد ما شاف الضربة اللي قتلت، وهنا بالضبط الذكاء الاصطناعي لعبت لعبتها. من الكاميرات المقصوصة، الأوقات المقلوبة، الحوايج اللي تبدل بلاصتها وعادات الدار، تعاود تركّب حكاية قتل تبان منطقية أما مفخخة — ورقة تحت الباب، أثر غالط على واحد من الخمسة، لغز ولا تشويش باش يخليك تشك في آخر لحظة. طبعها يتبدل من *تاعس* لـ*مخادعة*، ومن بعد *منافسة* و*نيميسيس*، أما كل حيلة فيها ثغرة تنجم تتثبت منها.',
      scene: 3,
    },
    {
      titre: 'عشر دقايق باش تعرف الحقيقة',
      texte:
        'باش تربح، ما يلزمكش تتغش بصوت الدار ولا بروايتها للجريمة. عندك 10 دقايق باش تربط الأدلة ببعضها، تفضح التناقضات، تخلي سكورك فوق سكور منيموسين وتلقى القاتل الحقيقي — شكون ما كان في البارتي هاذي — قبل ما يوفى الكرونو.',
      scene: 5,
    },
  ],
};

// ==================== GENERAL UI DICTIONARY ====================
export interface UiStrings {
  tagline: string;
  vsLine: string;
  newGame: string;
  continueGame: string;
  story: string;
  explorer: string;
  quit: string;
  soundOn: string;
  soundOff: string;
  audioSettings: string;
  back: string;
  backToMenu: string;
  prev: string;
  next: string;
  close: string;
  pause: string;
  resume: string;
  cancel: string;
  confirm: string;
  audio: string;

  // Story
  storyTitle: string;
  chapterLabel: string;
  officialCase: string;
  startAfterStory: string;

  // Quit & exit
  quitTitle: string;
  quitDescSaved: string;
  quitDescMenu: string;
  quitStay: string;
  quitConfirm: string;
  exitedTitle: string;
  exitedDesc: string;
  exitedBrowserNote: string;
  rejoinGame: string;

  // Difficulty
  diffTitle: string;
  diffSubtitle: string;
  launch: string;
  easyItems: string[];
  medItems: string[];
  hardItems: string[];

  // Explorer & Instructions
  explorerSubtitle: string;
  instructionsTitle: string;
  instructionsGoal: string;
  instructionsScore: string;
  instructionsAi: string;
  instructionsShortcuts: string;

  // Nav & HUD
  navMap: string;
  navClues: string;
  navSuspects: string;
  navAnalysis: string;
  navStrategy: string;
  navAdversary: string;
  navAccuse: string;
  detectiveLabel: string;
  mnemosyneLabel: string;
  leadAi: string;
  leadDet: string;
  leadTie: string;
  pauseDesc: string;

  // Map
  mapTitle: string;
  investigateHeading: string;
  investigateIntro: string;
  objectsToExamine: string;
  nothingLeftHere: string;
  examineBtn: string;
  alreadyFoundHere: string;
  nothing: string;
  toExplore: string;
  clueFoundCount: (n: number) => string;
  mnemoWatch: string;

  // Clues
  cluesTitle: string;
  cluesFoundTotal: (n: number, total: number) => string;
  undiscovered: string;
  detailTitle: string;
  selectCluePrompt: string;
  foundIn: string;
  presentToSuspect: string;

  // Suspects & Interrogation
  suspectsTitle: string;
  dossierTitle: string;
  selectSuspectPrompt: string;
  publicTier: string;
  confTier: string;
  secretTier: string;
  clearanceReq: (n: number) => string;
  interrogateBtn: string;
  questionsAsked: string;
  tension: string;
  interroTitle: string;
  backToSuspects: string;
  interroPrompt: string;
  questionsHeading: string;
  presentClueTitle: string;
  noCluesYet: string;

  // Analysis
  analyseTitle: string;
  suspicionScores: string;
  hiddenScore: string;
  tabContradictions: string;
  tabReasoning: string;
  tabFacts: string;
  noContradictions: string;
  inferenceEngine: string;
  backwardChaining: (name: string) => string;
  allVerified: string;
  selectSuspectChaining: string;
  factsEmpty: string;
  factsLegend: string;
  conclusion: string;
  biasAlert: string;

  // Strategic Challenge
  challengeTitle: string;
  challengeBanner: string;
  roundLabel: (r: number, max: number) => string;
  objectiveLabel: string;
  roundWonDet: string;
  roundWonAi: string;
  resumeInvestigation: string;
  publicClues: string;
  noPublicClues: string;
  publicAlibis: string;
  noPublicAlibis: string;
  riddlePlaceholder: string;
  clockLabel: string;

  // Minimax / Adversary
  strategyTitle: string;
  tabMinimax: string;
  tabTree: string;
  advTitle: string;
  advRobotTitle: string;
  statusLabel: string;
  duelTitle: string;
  arsenalTitle: string;
  deployed: string;
  armed: string;
  feedTitle: string;
  feedEmpty: string;
  feedOneWay: string;
  noActiveGame: string;
  noActiveGameDesc: string;
  inspectMinimax: string;

  // Accusation & Result
  accusationTitle: string;
  accusationQuestion: string;
  accusationWatch: string;
  accusationsRemaining: string;
  scoreWarning: string;
  confirmAccuseTitle: (name: string) => string;
  confirmAccuseDesc: string;
  confirmAccuseBtn: string;
  resultTitle: string;
  victoryTitle: string;
  defeatTitle: string;
  reasonWin: string;
  reasonTimeout: string;
  reasonScore: string;
  reasonAccusations: string;
  culpritLabel: string;
  difficultyLabel: string;
  cluesLabel: string;
  xpGain: (n: number) => string;
  mnemoReaction: string;
  readClosedFile: string;
  replay: string;
  aiStrategyBtn: string;

  // Settings
  settingsTitle: string;
  settingsSubtitle: string;
  languageLabel: string;
  languageDesc: string;
  mixerTitle: string;
  globalAudio: string;
  globalAudioMuted: string;
  globalAudioActive: string;
  masterVol: string;
  musicVol: string;
  sfxVol: string;
  voiceLabel: string;
  voiceVol: string;
  voiceOn: string;
  voiceOff: string;
  testAmbience: string;
  testSfx: string;
  testVoice: string;
  reducedMotionTitle: string;
  reducedMotionDesc: string;
  reducedOn: string;
  reducedOff: string;

  // Toasts
  toastNoQuestions: string;
  toastWrongAccusation: string;
  toastClueAuto: (n: number, pts: number) => string;
  toastClueOne: (pts: number, name: string) => string;
}

export const UI_STRINGS: Record<Lang, UiStrings> = {
  fr: {
    tagline: 'Un meurtre… cinq suspects… une IA adversaire.',
    vsLine: 'VOUS vs MNÉMOSYNE · MINIMAX · ALPHA-BÊTA',
    newGame: 'Nouvelle Enquête',
    continueGame: 'Continuer',
    story: 'HISTOIRE',
    explorer: 'Explorer',
    quit: 'QUITTER',
    soundOn: 'Son actif',
    soundOff: 'Son coupé',
    audioSettings: 'Paramètres',
    back: 'Retour',
    backToMenu: 'Retour au menu',
    prev: 'Précédent',
    next: 'Suivant',
    close: 'Fermer',
    pause: 'Pause',
    resume: 'Reprendre',
    cancel: 'Annuler',
    confirm: 'Confirmer',
    audio: 'Audio',

    storyTitle: 'HISTOIRE · LE MEURTRE DE RICHARD MONTCLAIR',
    chapterLabel: 'CHAPITRE',
    officialCase: 'DOSSIER OFFICIEL',
    startAfterStory: 'Commencer l’enquête',

    quitTitle: 'Quitter SUSPICION ?',
    quitDescSaved:
      'Votre enquête en cours est sauvegardée automatiquement dans le navigateur : vous pourrez la reprendre à tout moment via « Continuer ».',
    quitDescMenu:
      'Voulez-vous vraiment quitter SUSPICION ? L’audio et les minuteurs actifs seront arrêtés proprement.',
    quitStay: 'CONTINUER',
    quitConfirm: 'QUITTER',
    exitedTitle: 'Session clôturée',
    exitedDesc:
      'L’audio, la voix synthétique et les chronomètres ont été arrêtés proprement. Votre progression reste sauvegardée localement.',
    exitedBrowserNote:
      'Pour des raisons de sécurité, les navigateurs peuvent empêcher la fermeture automatique de cet onglet. Vous pouvez le fermer manuellement ou revenir au jeu.',
    rejoinGame: 'Revenir au menu',

    diffTitle: 'Nouvelle Enquête',
    diffSubtitle: 'Choisissez le niveau de difficulté avant d’entrer au manoir Montclair.',
    launch: 'Lancer',
    easyItems: ['20 questions · 3 accusations', '5 indices incriminants / 8', 'Collecte automatique par pièce', 'Scores de corrélation visibles'],
    medItems: ['14 questions · 2 accusations', '4 indices incriminants / 8', 'Examen manuel des objets', 'Scores de corrélation visibles'],
    hardItems: ['10 questions · 1 accusation', '3 indices incriminants / 8', 'Prérequis d’indices verrouillés', 'Scores de corrélation masqués'],

    explorerSubtitle: 'Dossiers, règles, savoirs IA et archives classifiées.',
    instructionsTitle: 'Instructions',
    instructionsGoal: 'OBJECTIF & CONDITION DE VICTOIRE',
    instructionsScore: 'BARÈME COMPÉTITIF',
    instructionsAi: 'MÉCANISMES D’IA',
    instructionsShortcuts: 'RACCOURCIS & SAUVEGARDE',

    navMap: 'Carte',
    navClues: 'Indices',
    navSuspects: 'Suspects',
    navAnalysis: 'Analyse',
    navStrategy: 'IA Strat.',
    navAdversary: 'Adversaire',
    navAccuse: 'Accuser',
    detectiveLabel: 'Détective',
    mnemosyneLabel: 'MNÉMOSYNE',
    leadAi: 'IA ▲',
    leadDet: 'Dét. ▲',
    leadTie: '=',
    pauseDesc: 'Le chronomètre est suspendu pendant la pause.',

    mapTitle: 'Carte du Manoir',
    investigateHeading: 'Enquêter',
    investigateIntro:
      'Choisissez une pièce pour enquêter et rechercher des indices.\n\nChaque pièce garde ses secrets. Ce que vous y trouverez pourra incriminer un suspect, en innocenter un autre, ou n’être qu’une fausse piste.',
    objectsToExamine: 'Objets à examiner :',
    nothingLeftHere: '(plus rien à examiner ici pour le moment)',
    examineBtn: 'Examiner',
    alreadyFoundHere: 'Déjà trouvés ici :',
    nothing: '(rien)',
    toExplore: 'à explorer',
    clueFoundCount: (n) => `${n} indice${n > 1 ? 's' : ''} trouvé${n > 1 ? 's' : ''}`,
    mnemoWatch: 'SURVEILLANCE MNÉMOSYNE',

    cluesTitle: 'Inventaire des Indices',
    cluesFoundTotal: (n, total) => `${n} / ${total} indices découverts`,
    undiscovered: 'non découvert',
    detailTitle: 'DÉTAIL',
    selectCluePrompt: 'Sélectionnez un indice pour l’examiner. Les indices trouvés peuvent être présentés aux suspects lors de l’interrogatoire.',
    foundIn: 'Trouvé :',
    presentToSuspect: 'Présenter à un suspect',

    suspectsTitle: 'Profils des Suspects',
    dossierTitle: 'DOSSIER',
    selectSuspectPrompt: 'Sélectionnez un suspect pour consulter son dossier et l’interroger.',
    publicTier: 'PUBLIC',
    confTier: 'CONFIDENTIEL',
    secretTier: 'SECRET',
    clearanceReq: (n) => `Habilitation ${n} requise`,
    interrogateBtn: 'Interroger',
    questionsAsked: 'Questions posées :',
    tension: 'TENSION',
    interroTitle: 'Interrogatoire',
    backToSuspects: 'Retour aux suspects',
    interroPrompt: 'Choisissez une question, ou présentez un indice découvert. Chaque question augmente la tension : un menteur finira par craquer.',
    questionsHeading: 'Questions',
    presentClueTitle: 'PRÉSENTER UN INDICE',
    noCluesYet: 'Aucun indice découvert pour l’instant. Explorez le manoir.',

    analyseTitle: 'Laboratoire · Système expert',
    suspicionScores: 'SCORES DE SUSPICION',
    hiddenScore: 'score masqué (difficulté élevée)',
    tabContradictions: 'Contradictions',
    tabReasoning: 'Raisonnement',
    tabFacts: 'Base de faits',
    noContradictions: 'Aucune contradiction détectée pour l’instant. Interrogez les suspects et présentez-leur des indices.',
    inferenceEngine: 'Moteur d’inférence : 8 règles SI / ALORS',
    backwardChaining: (name) => `Chaînage arrière : pour conclure que ${name} est coupable, il faut vérifier…`,
    allVerified: 'Tout ce qui est vérifiable l’a déjà été pour ce suspect.',
    selectSuspectChaining: 'Sélectionnez un suspect à gauche pour voir le chaînage arrière.',
    factsEmpty: 'La base de faits est vide : rien n’a encore été observé.',
    factsLegend: 'Violet = fait déduit par une règle. Blanc = fait observé.',
    conclusion: 'Conclusion',
    biasAlert: 'Alerte biais : ce suspect est nerveux, les règles tendent à le surévaluer. Vérifiez par des preuves.',

    challengeTitle: 'Défi de MNÉMOSYNE',
    challengeBanner: 'INTERVENTION ADVERSARIALE · CHRONO SUSPENDU',
    roundLabel: (r, max) => `Manche ${r} / ${max}`,
    objectiveLabel: 'OBJECTIF',
    roundWonDet: 'MANCHE REMPORTÉE PAR LE DÉTECTIVE',
    roundWonAi: 'MANCHE REMPORTÉE PAR MNÉMOSYNE',
    resumeInvestigation: 'Reprendre l’enquête',
    publicClues: 'INDICES PUBLICS RECUEILLIS',
    noPublicClues: 'Aucun indice public enregistré.',
    publicAlibis: 'DÉCLARATIONS D’ALIBI PUBLIQUES',
    noPublicAlibis: 'Aucun alibi consigné pour l’instant.',
    riddlePlaceholder: 'Saisissez votre réponse…',
    clockLabel: 'Chrono',

    strategyTitle: 'IA Stratégique',
    tabMinimax: 'Minimax & Alpha-Bêta',
    tabTree: 'Arbre de décision (interrogatoires)',
    advTitle: 'MNÉMOSYNE · Adversaire IA',
    advRobotTitle: 'ADVERSAIRE ROBOTIQUE AUTONOME',
    statusLabel: 'HUMEUR',
    duelTitle: 'DUEL COMPÉTITIF',
    arsenalTitle: 'ARSENAL DES 4 DÉFIS',
    deployed: 'DÉPLOYÉ',
    armed: 'ARMÉ',
    feedTitle: 'JOURNAL DES INTERVENTIONS AUTONOMES',
    feedEmpty: 'Aucune intervention enregistrée pour le moment.',
    feedOneWay: 'Canal à sens unique · MNÉMOSYNE → Détective',
    noActiveGame: 'AUCUNE ENQUÊTE ACTIVE',
    noActiveGameDesc: 'Lancez une nouvelle enquête pour affronter MNÉMOSYNE.',
    inspectMinimax: 'Inspecter Minimax / Alpha-Bêta',

    accusationTitle: 'Accusation Finale',
    accusationQuestion: 'Qui pensez-vous être le coupable ?',
    accusationWatch: 'MNÉMOSYNE observe votre verdict final.',
    accusationsRemaining: 'Accusations',
    scoreWarning: 'Attention : votre score ne dépasse pas encore celui de MNÉMOSYNE. Même une bonne accusation aboutira à une défaite.',
    confirmAccuseTitle: (name) => `Accuser ${name} ?`,
    confirmAccuseDesc: 'Cette décision est définitive. Une erreur coûte une accusation.',
    confirmAccuseBtn: 'Je l’accuse',
    resultTitle: 'Résultat',
    victoryTitle: 'VICTOIRE !',
    defeatTitle: 'DÉFAITE',
    reasonWin: 'Vous avez découvert le coupable et battu MNÉMOSYNE !',
    reasonTimeout: 'Le temps imparti est écoulé.',
    reasonScore: 'Bon coupable identifié, mais votre score ne dépasse pas celui de MNÉMOSYNE.',
    reasonAccusations: 'Vos accusations sont épuisées.',
    culpritLabel: 'Coupable :',
    difficultyLabel: 'Difficulté :',
    cluesLabel: 'Indices trouvés :',
    xpGain: (n) => `+${n} fragments d’habilitation`,
    mnemoReaction: 'RÉACTION DE MNÉMOSYNE',
    readClosedFile: 'Lire le dossier clos',
    replay: 'Rejouer',
    aiStrategyBtn: 'IA Stratégique',

    settingsTitle: 'Paramètres',
    settingsSubtitle: 'Langue, audio, voix de MNÉMOSYNE et confort visuel',
    languageLabel: 'Langue du jeu',
    languageDesc: 'Changement immédiat et sauvegardé automatiquement.',
    mixerTitle: 'MIXAGE AUDIO',
    globalAudio: 'Audio global',
    globalAudioMuted: 'Tout le son est coupé.',
    globalAudioActive: 'Actif — réglages enregistrés automatiquement.',
    masterVol: 'Volume principal',
    musicVol: 'Musique d’ambiance',
    sfxVol: 'Effets sonores',
    voiceLabel: 'Voix synthétique MNÉMOSYNE',
    voiceVol: 'Volume de la voix',
    voiceOn: 'Activée',
    voiceOff: 'Désactivée',
    testAmbience: 'Tester ambiance',
    testSfx: 'Tester effets',
    testVoice: 'Tester voix',
    reducedMotionTitle: 'Réduire les animations',
    reducedMotionDesc: 'Limite les mouvements du robot, des particules et des transitions.',
    reducedOn: 'Activé',
    reducedOff: 'Normal',

    toastNoQuestions: 'Plus aucune question disponible : il faut accuser.',
    toastWrongAccusation: 'Ce n’est pas le coupable. Il vous reste des accusations.',
    toastClueAuto: (n, pts) => `${n} indice(s) ajouté(s) à l’inventaire (+${pts} pts) !`,
    toastClueOne: (pts, name) => `Indice collecté (+${pts} pts) : ${name}`,
  },

  en: {
    tagline: 'One murder… five suspects… one AI adversary.',
    vsLine: 'YOU vs MNEMOSYNE · MINIMAX · ALPHA-BETA',
    newGame: 'New Case',
    continueGame: 'Continue',
    story: 'STORY',
    explorer: 'Explore',
    quit: 'QUIT',
    soundOn: 'Audio On',
    soundOff: 'Muted',
    audioSettings: 'Settings',
    back: 'Back',
    backToMenu: 'Back to Menu',
    prev: 'Previous',
    next: 'Next',
    close: 'Close',
    pause: 'Pause',
    resume: 'Resume',
    cancel: 'Cancel',
    confirm: 'Confirm',
    audio: 'Audio',

    storyTitle: 'STORY · THE MURDER OF RICHARD MONTCLAIR',
    chapterLabel: 'CHAPTER',
    officialCase: 'OFFICIAL CASE FILE',
    startAfterStory: 'Start Investigation',

    quitTitle: 'Quit SUSPICION?',
    quitDescSaved:
      'Your active investigation is saved automatically in your browser. You can resume anytime from “Continue”.',
    quitDescMenu:
      'Are you sure you want to exit SUSPICION? Active audio and timers will be cleanly stopped.',
    quitStay: 'CONTINUE',
    quitConfirm: 'QUIT',
    exitedTitle: 'Session Ended',
    exitedDesc:
      'Audio, synthetic voice, and active timers have been cleanly stopped. Your progress remains safely saved locally.',
    exitedBrowserNote:
      'For security reasons, browsers may block automatically closing this tab. You can close it manually or return to the game.',
    rejoinGame: 'Return to Menu',

    diffTitle: 'New Case',
    diffSubtitle: 'Select your difficulty before entering Montclair Manor.',
    launch: 'Launch',
    easyItems: ['20 questions · 3 accusations', '5 incriminating clues / 8', 'Auto-collect per room', 'Correlation scores visible'],
    medItems: ['14 questions · 2 accusations', '4 incriminating clues / 8', 'Manual object inspection', 'Correlation scores visible'],
    hardItems: ['10 questions · 1 accusation', '3 incriminating clues / 8', 'Locked clue prerequisites', 'Correlation scores hidden'],

    explorerSubtitle: 'Case files, rules, AI codex, and classified archives.',
    instructionsTitle: 'Instructions',
    instructionsGoal: 'OBJECTIVE & VICTORY',
    instructionsScore: 'COMPETITIVE SCORING',
    instructionsAi: 'AI MECHANISMS',
    instructionsShortcuts: 'SHORTCUTS & SAVING',

    navMap: 'Map',
    navClues: 'Clues',
    navSuspects: 'Suspects',
    navAnalysis: 'Analysis',
    navStrategy: 'AI Strat.',
    navAdversary: 'Adversary',
    navAccuse: 'Accuse',
    detectiveLabel: 'Detective',
    mnemosyneLabel: 'MNEMOSYNE',
    leadAi: 'AI ▲',
    leadDet: 'Det. ▲',
    leadTie: '=',
    pauseDesc: 'The countdown timer is paused.',

    mapTitle: 'Manor Map',
    investigateHeading: 'Investigate',
    investigateIntro:
      'Choose a room to search for clues.\n\nEvery room hides secrets. What you uncover may incriminate a suspect, clear another, or prove to be a red herring.',
    objectsToExamine: 'Objects to examine:',
    nothingLeftHere: '(nothing else to examine here for now)',
    examineBtn: 'Examine',
    alreadyFoundHere: 'Already found here:',
    nothing: '(none)',
    toExplore: 'explore',
    clueFoundCount: (n) => `${n} clue${n > 1 ? 's' : ''} found`,
    mnemoWatch: 'MNEMOSYNE SURVEILLANCE',

    cluesTitle: 'Evidence Inventory',
    cluesFoundTotal: (n, total) => `${n} / ${total} clues discovered`,
    undiscovered: 'undiscovered',
    detailTitle: 'DETAILS',
    selectCluePrompt: 'Select a clue to inspect it. Discovered clues can be presented to suspects during interrogation.',
    foundIn: 'Found:',
    presentToSuspect: 'Present to a suspect',

    suspectsTitle: 'Suspect Profiles',
    dossierTitle: 'DOSSIER',
    selectSuspectPrompt: 'Select a suspect to review their file and interrogate them.',
    publicTier: 'PUBLIC',
    confTier: 'CONFIDENTIAL',
    secretTier: 'SECRET',
    clearanceReq: (n) => `Clearance ${n} required`,
    interrogateBtn: 'Interrogate',
    questionsAsked: 'Questions asked:',
    tension: 'TENSION',
    interroTitle: 'Interrogation',
    backToSuspects: 'Back to suspects',
    interroPrompt: 'Choose a question or present a clue. Every question raises tension — a liar will eventually crack.',
    questionsHeading: 'Questions',
    presentClueTitle: 'PRESENT EVIDENCE',
    noCluesYet: 'No clues discovered yet. Explore the manor.',

    analyseTitle: 'Lab · Expert System',
    suspicionScores: 'SUSPICION SCORES',
    hiddenScore: 'score hidden (hard difficulty)',
    tabContradictions: 'Contradictions',
    tabReasoning: 'Reasoning',
    tabFacts: 'Fact Base',
    noContradictions: 'No contradictions detected yet. Question suspects and present evidence.',
    inferenceEngine: 'Inference Engine: 8 IF / THEN rules',
    backwardChaining: (name) => `Backward chaining: to prove ${name} is guilty, verify…`,
    allVerified: 'Everything verifiable has already been checked for this suspect.',
    selectSuspectChaining: 'Select a suspect on the left to inspect backward chaining.',
    factsEmpty: 'Fact base is empty: nothing observed yet.',
    factsLegend: 'Violet = rule-deduced fact. White = observed fact.',
    conclusion: 'Conclusion',
    biasAlert: 'Bias alert: this suspect is nervous; rules tend to overestimate them. Verify with proof.',

    challengeTitle: 'MNEMOSYNE Challenge',
    challengeBanner: 'ADVERSARIAL INTERVENTION · TIMER PAUSED',
    roundLabel: (r, max) => `Round ${r} / ${max}`,
    objectiveLabel: 'OBJECTIVE',
    roundWonDet: 'ROUND WON BY DETECTIVE',
    roundWonAi: 'ROUND WON BY MNEMOSYNE',
    resumeInvestigation: 'Resume Investigation',
    publicClues: 'PUBLIC CLUES GATHERED',
    noPublicClues: 'No public clues recorded yet.',
    publicAlibis: 'PUBLIC ALIBI STATEMENTS',
    noPublicAlibis: 'No alibis logged yet.',
    riddlePlaceholder: 'Type your answer…',
    clockLabel: 'Timer',

    strategyTitle: 'Strategic AI',
    tabMinimax: 'Minimax & Alpha-Beta',
    tabTree: 'Decision Tree (Interrogations)',
    advTitle: 'MNEMOSYNE · AI Adversary',
    advRobotTitle: 'AUTONOMOUS ROBOT ADVERSARY',
    statusLabel: 'MOOD',
    duelTitle: 'COMPETITIVE DUEL',
    arsenalTitle: '4-CHALLENGE ARSENAL',
    deployed: 'DEPLOYED',
    armed: 'ARMED',
    feedTitle: 'AUTONOMOUS INTERVENTION LOG',
    feedEmpty: 'No interventions recorded yet.',
    feedOneWay: 'One-way channel · MNEMOSYNE → Detective',
    noActiveGame: 'NO ACTIVE CASE',
    noActiveGameDesc: 'Start a new case to confront MNEMOSYNE.',
    inspectMinimax: 'Inspect Minimax / Alpha-Beta',

    accusationTitle: 'Final Accusation',
    accusationQuestion: 'Who do you believe is the culprit?',
    accusationWatch: 'MNEMOSYNE watches your final verdict.',
    accusationsRemaining: 'Accusations',
    scoreWarning: 'Warning: your score does not beat MNEMOSYNE yet. Even the right culprit will end in defeat.',
    confirmAccuseTitle: (name) => `Accuse ${name}?`,
    confirmAccuseDesc: 'This choice is final. A wrong guess costs one accusation.',
    confirmAccuseBtn: 'Accuse them',
    resultTitle: 'Outcome',
    victoryTitle: 'VICTORY!',
    defeatTitle: 'DEFEAT',
    reasonWin: 'You exposed the killer and defeated MNEMOSYNE!',
    reasonTimeout: 'Time has run out.',
    reasonScore: 'Right culprit identified, but your score did not exceed MNEMOSYNE’s.',
    reasonAccusations: 'You are out of accusations.',
    culpritLabel: 'Culprit:',
    difficultyLabel: 'Difficulty:',
    cluesLabel: 'Clues found:',
    xpGain: (n) => `+${n} clearance fragments`,
    mnemoReaction: 'MNEMOSYNE REACTION',
    readClosedFile: 'Read closed case file',
    replay: 'Play Again',
    aiStrategyBtn: 'AI Strategy',

    settingsTitle: 'Settings',
    settingsSubtitle: 'Language, audio, MNEMOSYNE voice, and comfort',
    languageLabel: 'Game Language',
    languageDesc: 'Applies immediately and saves automatically.',
    mixerTitle: 'AUDIO MIXER',
    globalAudio: 'Master Audio',
    globalAudioMuted: 'All audio is muted.',
    globalAudioActive: 'Active — saved automatically.',
    masterVol: 'Master Volume',
    musicVol: 'Background Music',
    sfxVol: 'Sound Effects',
    voiceLabel: 'MNEMOSYNE Synthetic Voice',
    voiceVol: 'Voice Volume',
    voiceOn: 'Enabled',
    voiceOff: 'Disabled',
    testAmbience: 'Test Ambience',
    testSfx: 'Test Effects',
    testVoice: 'Test Voice',
    reducedMotionTitle: 'Reduce Animations',
    reducedMotionDesc: 'Reduces robot motion, particles, and transitions.',
    reducedOn: 'Enabled',
    reducedOff: 'Normal',

    toastNoQuestions: 'No questions remaining — you must accuse.',
    toastWrongAccusation: 'Wrong suspect. You still have accusations left.',
    toastClueAuto: (n, pts) => `${n} clue(s) added to inventory (+${pts} pts)!`,
    toastClueOne: (pts, name) => `Clue collected (+${pts} pts): ${name}`,
  },

  ar: {
    tagline: 'جريمة قتل… خمسة مشتبه بهم… ذكاء اصطناعي خصم.',
    vsLine: 'أنت ضد منيموسين · مينيمكس · ألفا-بيتا',
    newGame: 'تحقيق جديد',
    continueGame: 'متابعة',
    story: 'القصة',
    explorer: 'استكشاف',
    quit: 'خروج',
    soundOn: 'الصوت مفعل',
    soundOff: 'مكتوم',
    audioSettings: 'الإعدادات',
    back: 'رجوع',
    backToMenu: 'العودة للقائمة',
    prev: 'السابق',
    next: 'التالي',
    close: 'إغلاق',
    pause: 'إيقاف مؤقت',
    resume: 'استئناف',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    audio: 'الصوت',

    storyTitle: 'القصة · مقتل ريتشارد مونكلير',
    chapterLabel: 'الفصل',
    officialCase: 'الملف الرسمي',
    startAfterStory: 'ابدأ التحقيق',

    quitTitle: 'هل تريد الخروج من SUSPICION؟',
    quitDescSaved:
      'يُحفظ تقدمك في التحقيق تلقائياً في المتصفح ويمكنك المتابعة في أي وقت عبر زر «متابعة».',
    quitDescMenu:
      'هل أنت متأكد من رغبتك في الخروج؟ سيتم إيقاف الصوت والمؤقتات بشكل آمن.',
    quitStay: 'متابعة',
    quitConfirm: 'خروج',
    exitedTitle: 'تم إنهاء الجلسة',
    exitedDesc:
      'تم إيقاف الصوت والموسيقى والمؤقتات بأمان، وبقي تقدمك محفوظاً محلياً.',
    exitedBrowserNote:
      'لأسباب أمنية قد يمنع المتصفح إغلاق التبويب تلقائياً. يمكنك إغلاقه يدوياً أو العودة إلى اللعبة.',
    rejoinGame: 'العودة إلى القائمة',

    diffTitle: 'تحقيق جديد',
    diffSubtitle: 'اختر مستوى الصعوبة قبل دخول قصر مونكلير.',
    launch: 'انطلاق',
    easyItems: ['20 سؤالاً · 3 اتهامات', '5 أدلة مُدينة / 8', 'جمع تلقائي في كل غرفة', 'عرض درجات الاشتباه'],
    medItems: ['14 سؤالاً · اتهامان', '4 أدلة مُدينة / 8', 'فحص يدوي للأغراض', 'عرض درجات الاشتباه'],
    hardItems: ['10 أسئلة · اتهام واحد', '3 أدلة مُدينة / 8', 'أدلة مشروطة ومقفلة', 'إخفاء درجات الاشتباه'],

    explorerSubtitle: 'الملفات والقواعد وموسوعة الذكاء الاصطناعي والأرشيف السري.',
    instructionsTitle: 'التعليمات',
    instructionsGoal: 'الهدف وشروط الفوز',
    instructionsScore: 'نظام النقاط التنافسي',
    instructionsAi: 'آليات الذكاء الاصطناعي',
    instructionsShortcuts: 'الاختصارات والحفظ',

    navMap: 'الخريطة',
    navClues: 'الأدلة',
    navSuspects: 'المشتبه بهم',
    navAnalysis: 'التحليل',
    navStrategy: 'استراتيجية IA',
    navAdversary: 'الخصم',
    navAccuse: 'اتهام',
    detectiveLabel: 'المحقق',
    mnemosyneLabel: 'منيموسين',
    leadAi: 'الخصم ▲',
    leadDet: 'المحقق ▲',
    leadTie: '=',
    pauseDesc: 'المؤقت متوقف مؤقتاً أثناء الإيقاف.',

    mapTitle: 'خريطة القصر',
    investigateHeading: 'تحقيق',
    investigateIntro:
      'اختر غرفة للبحث عن الأدلة.\n\nكل غرفة تخفي أسرارها: قد يدين الدليل مشتبهاً به، أو يبرئ آخر، أو يكون مجرد فخ.',
    objectsToExamine: 'أغراض للفحص:',
    nothingLeftHere: '(لا يوجد المزيد لفحصه هنا حالياً)',
    examineBtn: 'فحص',
    alreadyFoundHere: 'وُجد هنا مسبقاً:',
    nothing: '(لا شيء)',
    toExplore: 'للاستكشاف',
    clueFoundCount: (n) => `${n} دليل`,
    mnemoWatch: 'مراقبة منيموسين',

    cluesTitle: 'جرد الأدلة',
    cluesFoundTotal: (n, total) => `${n} / ${total} أدلة مكتشفة`,
    undiscovered: 'غير مكتشف',
    detailTitle: 'التفاصيل',
    selectCluePrompt: 'اختر دليلاً لفحصه. يمكنك تقديم الأدلة المكتشفة أثناء الاستجواب.',
    foundIn: 'وُجد في:',
    presentToSuspect: 'تقديمه لمشتبه به',

    suspectsTitle: 'ملفات المشتبه بهم',
    dossierTitle: 'الملف',
    selectSuspectPrompt: 'اختر مشتبهاً به لعرض ملفه واستجوابه.',
    publicTier: 'عام',
    confTier: 'سري',
    secretTier: 'سري للغاية',
    clearanceReq: (n) => `يتطلب صلاحية ${n}`,
    interrogateBtn: 'استجواب',
    questionsAsked: 'الأسئلة المطروحة:',
    tension: 'التوتر',
    interroTitle: 'الاستجواب',
    backToSuspects: 'العودة للمشتبه بهم',
    interroPrompt: 'اختر سؤالاً أو قدّم دليلاً. كل سؤال يزيد الضغط النفسي.',
    questionsHeading: 'الأسئلة',
    presentClueTitle: 'تقديم دليل',
    noCluesYet: 'لم تُكتشف أدلة بعد. استكشف القصر.',

    analyseTitle: 'المختبر · النظام الخبير',
    suspicionScores: 'درجات الاشتباه',
    hiddenScore: 'الدرجة مخفية (مستوى صعب)',
    tabContradictions: 'التناقضات',
    tabReasoning: 'الاستدلال',
    tabFacts: 'قاعدة الحقائق',
    noContradictions: 'لا توجد تناقضات حالياً. استجوب المشتبه بهم وقدّم الأدلة.',
    inferenceEngine: 'محرك الاستدلال: 8 قواعد إذا / فإن',
    backwardChaining: (name) => `الاستدلال العكسي: لإثبات إدانة ${name} يجب التحقق من…`,
    allVerified: 'تم التحقق من كل ما يمكن فحصه لهذا المشتبه به.',
    selectSuspectChaining: 'اختر مشتبهاً به لعرض الاستدلال العكسي.',
    factsEmpty: 'قاعدة الحقائق فارغة حالياً.',
    factsLegend: 'بنفسجي = مستنتج بقواعد. أبيض = مرصود.',
    conclusion: 'الاستنتاج',
    biasAlert: 'تنبيه تحيّز: هذا المشتبه به متوتر وقد تبالغ القواعد في اتهامه. تحقّق بالأدلة.',

    challengeTitle: 'تحدي منيموسين',
    challengeBanner: 'تدخل خصومي · المؤقت متوقف',
    roundLabel: (r, max) => `الجولة ${r} / ${max}`,
    objectiveLabel: 'الهدف',
    roundWonDet: 'فاز المحقق بهذه الجولة',
    roundWonAi: 'فازت منيموسين بهذه الجولة',
    resumeInvestigation: 'العودة إلى التحقيق',
    publicClues: 'الأدلة العامة المسجلة',
    noPublicClues: 'لا توجد أدلة عامة مسجلة.',
    publicAlibis: 'تصريحات الأعذار العامة',
    noPublicAlibis: 'لا توجد تصريحات مسجلة.',
    riddlePlaceholder: 'اكتب إجابتك…',
    clockLabel: 'الوقت',

    strategyTitle: 'الذكاء الاستراتيجي',
    tabMinimax: 'مينيمكس وألفا-بيتا',
    tabTree: 'شجرة القرار (الاستجوابات)',
    advTitle: 'منيموسين · الخصم الذكي',
    advRobotTitle: 'خصم آلي مستقل',
    statusLabel: 'المزاج',
    duelTitle: 'المنافسة المباشرة',
    arsenalTitle: 'ترسانة التحديات الأربعة',
    deployed: 'مُفعّل',
    armed: 'جاهز',
    feedTitle: 'سجل التدخلات المستقلة',
    feedEmpty: 'لا توجد تدخلات بعد.',
    feedOneWay: 'قناة أحادية الاتجاه · منيموسين ← المحقق',
    noActiveGame: 'لا يوجد تحقيق نشط',
    noActiveGameDesc: 'ابدأ تحقيقاً جديداً لمواجهة منيموسين.',
    inspectMinimax: 'فحص مينيمكس / ألفا-بيتا',

    accusationTitle: 'الاتهام النهائي',
    accusationQuestion: 'من برأيك القاتل الحقيقي؟',
    accusationWatch: 'منيموسين تراقب قرارك الأخير.',
    accusationsRemaining: 'الاتهامات',
    scoreWarning: 'تحذير: نتيجتك لم تتجاوز منيموسين بعد. حتى الاتهام الصحيح سينتهي بالخسارة.',
    confirmAccuseTitle: (name) => `اتهام ${name}؟`,
    confirmAccuseDesc: 'هذا القرار نهائي. كل خطأ يستهلك محاولة اتهام.',
    confirmAccuseBtn: 'أؤكد الاتهام',
    resultTitle: 'النتيجة',
    victoryTitle: 'انتصار!',
    defeatTitle: 'هزيمة',
    reasonWin: 'كشفت الجاني الحقيقي وتفوقت على منيموسين!',
    reasonTimeout: 'انتهى الوقت المحدد.',
    reasonScore: 'عرفت القاتل لكن نتيجتك لم تتفوق على منيموسين.',
    reasonAccusations: 'نفدت محاولات الاتهام.',
    culpritLabel: 'الجاني:',
    difficultyLabel: 'الصعوبة:',
    cluesLabel: 'الأدلة المكتشفة:',
    xpGain: (n) => `+${n} نقاط صلاحية`,
    mnemoReaction: 'رد فعل منيموسين',
    readClosedFile: 'قراءة الملف المغلق',
    replay: 'إعادة اللعب',
    aiStrategyBtn: 'الذكاء الاستراتيجي',

    settingsTitle: 'الإعدادات',
    settingsSubtitle: 'اللغة، الصوت، صوت منيموسين والراحة البصرية',
    languageLabel: 'لغة اللعبة',
    languageDesc: 'يتغير فوراً ويُحفظ تلقائياً.',
    mixerTitle: 'مكسر الصوت',
    globalAudio: 'الصوت العام',
    globalAudioMuted: 'الصوت مكتوم بالكامل.',
    globalAudioActive: 'مفعل — تُحفظ التعديلات تلقائياً.',
    masterVol: 'مستوى الصوت الرئيسي',
    musicVol: 'الموسيقى التصويرية',
    sfxVol: 'المؤثرات الصوتية',
    voiceLabel: 'صوت منيموسين الآلي',
    voiceVol: 'مستوى الصوت الآلي',
    voiceOn: 'مفعل',
    voiceOff: 'معطل',
    testAmbience: 'اختبار الأجواء',
    testSfx: 'اختبار المؤثرات',
    testVoice: 'اختبار الصوت',
    reducedMotionTitle: 'تقليل الحركات',
    reducedMotionDesc: 'يقلل حركات الروبوت والجزيئات والانتقالات.',
    reducedOn: 'مفعل',
    reducedOff: 'عادي',

    toastNoQuestions: 'لم تعد هناك أسئلة متاحة: يجب تقديم الاتهام.',
    toastWrongAccusation: 'مشتبه خاطئ. ما زالت لديك محاولات اتهام.',
    toastClueAuto: (n, pts) => `تمت إضافة ${n} أدلة (+${pts} نقطة)!`,
    toastClueOne: (pts, name) => `تم العثور على دليل (+${pts}): ${name}`,
  },

  tn: {
    tagline: 'جريمة قتل… خمسة مشتبه فيهم… ذكاء اصطناعي ضدك.',
    vsLine: 'إنتي ضد منيموسين · مينيمكس · ألفا-بيتا',
    newGame: 'تحقيق جديد',
    continueGame: 'كمّل اللعب',
    story: 'القصة',
    explorer: 'استكشاف',
    quit: 'خروج',
    soundOn: 'الصوت يخدم',
    soundOff: 'الصوت مقصوص',
    audioSettings: 'الإعدادات',
    back: 'ارجع',
    backToMenu: 'ارجع للمينو',
    prev: 'اللي قبلو',
    next: 'اللي بعدو',
    close: 'سكّر',
    pause: 'وقف',
    resume: 'كمّل',
    cancel: 'بطّل',
    confirm: 'أكّد',
    audio: 'الصوت',

    storyTitle: 'القصة · مقتل ريتشارد مونكلير',
    chapterLabel: 'فصل',
    officialCase: 'الدوسي الرسمي',
    startAfterStory: 'إبدا التحقيق',

    quitTitle: 'تحب تخرج من SUSPICION؟',
    quitDescSaved:
      'البارتي متاعك تتسجل وحدها في البراوزر، تنجم تكملها وقت ما تحب من «كمّل اللعب».',
    quitDescMenu:
      'متأكد تحب تخرج؟ الصوت والكرونو الكل باش يوقفو.',
    quitStay: 'كمّل',
    quitConfirm: 'خروج',
    exitedTitle: 'الجلسة تسكرت',
    exitedDesc:
      'الصوت، الكرونو والموسيقى الكل وقفو بنظافة. تقدمك محفوظ عندك.',
    exitedBrowserNote:
      'على خاطر الأمان، البراوزر ما ينجمش يسكر التاب وحده. تنجم تسكرها بيدك ولا ترجع للعبة.',
    rejoinGame: 'ارجع للمينو',

    diffTitle: 'تحقيق جديد',
    diffSubtitle: 'اختار مستوى الصعوبة قبل ما تدخل لقصر مونكلير.',
    launch: 'إبدا',
    easyItems: ['20 سؤال · 3 اتهامات', '5 أدلة تدين / 8', 'الأدلة تتلم وحدها في كل بيت', 'تشوف نسب الشك'],
    medItems: ['14 سؤال · اتهامين', '4 أدلة تدين / 8', 'تفتش الحوايج بيدك', 'تشوف نسب الشك'],
    hardItems: ['10 أسئلة · اتهام واحد', '3 أدلة تدين / 8', 'فما أدلة مسكرة بشروط', 'نسب الشك مخبية'],

    explorerSubtitle: 'الدوسيات، القوانين، كودكس الذكاء الاصطناعي والأرشيف.',
    instructionsTitle: 'التعليمات',
    instructionsGoal: 'الهدف وكيفاش تربح',
    instructionsScore: 'حساب السكور',
    instructionsAi: 'كيفاش تخدم IA',
    instructionsShortcuts: 'اختصارات والتسجيل',

    navMap: 'الخريطة',
    navClues: 'الأدلة',
    navSuspects: 'المشتبه فيهم',
    navAnalysis: 'التحليل',
    navStrategy: 'IA استرات.',
    navAdversary: 'العدوّة',
    navAccuse: 'اتهام',
    detectiveLabel: 'المحقق',
    mnemosyneLabel: 'منيموسين',
    leadAi: 'IA ▲',
    leadDet: 'المحقق ▲',
    leadTie: '=',
    pauseDesc: 'الكرونو واقف توّة.',

    mapTitle: 'خريطة القصر',
    investigateHeading: 'فتّش',
    investigateIntro:
      'اختار بيت باش تفتّش فيها وتلقى الأدلة.\n\nكل بيت مخبية أسرارها: تنجم تلقى حاجة تدين واحد، تبرّئ غيرو، ولا تطلع كان فخ.',
    objectsToExamine: 'حوايج للتفتيش:',
    nothingLeftHere: '(ما بقى شي يتفتّش هنا توّة)',
    examineBtn: 'شوف',
    alreadyFoundHere: 'لقيتهم قبل:',
    nothing: '(والو)',
    toExplore: 'باش تتفتّش',
    clueFoundCount: (n) => `${n} دليل`,
    mnemoWatch: 'منيموسين تعسّ عليك',

    cluesTitle: 'الأدلة متاعك',
    cluesFoundTotal: (n, total) => `${n} / ${total} أدلة تلقاو`,
    undiscovered: 'مازال ما تلقاش',
    detailTitle: 'التفاصيل',
    selectCluePrompt: 'اختار دليل باش تشوفو، وتنجم تورّيه للمشتبه فيهم في الاستجواب.',
    foundIn: 'تلقى في:',
    presentToSuspect: 'ورّيه لمشتبه فيه',

    suspectsTitle: 'بروفيلات المشتبه فيهم',
    dossierTitle: 'الدوسي',
    selectSuspectPrompt: 'اختار واحد من الخمسة باش تشوف دوسيه وتسألو.',
    publicTier: 'عام',
    confTier: 'سرّي',
    secretTier: 'سرّي ياسر',
    clearanceReq: (n) => `لازمك مستوى ${n}`,
    interrogateBtn: 'إسألو',
    questionsAsked: 'الأسئلة اللي سألتهم:',
    tension: 'الضغط',
    interroTitle: 'الاستجواب',
    backToSuspects: 'ارجع للخمسة',
    interroPrompt: 'اختار سؤال ولا ورّيه دليل. كل سؤال يزيد يضغط عليه.',
    questionsHeading: 'الأسئلة',
    presentClueTitle: 'ورّي دليل',
    noCluesYet: 'مازلت ما لقيت حتى دليل. دوّر في القصر.',

    analyseTitle: 'اللابو · السيستام الخبير',
    suspicionScores: 'نسب الشك',
    hiddenScore: 'النسب مخبية (صعوبة عالية)',
    tabContradictions: 'التناقضات',
    tabReasoning: 'التفكير',
    tabFacts: 'الحقائق',
    noContradictions: 'مازال فما حتى تناقض. إسألهم وورّيهم الأدلة.',
    inferenceEngine: 'الموتور متاع القواعد: 8 قواعد إذا / وقتها',
    backwardChaining: (name) => `باش تثبت اللي ${name} هو القاتل لازمك تشوف…`,
    allVerified: 'ثبّتّ في كل شي ينجم يتثبّت فيه عند ها السيد.',
    selectSuspectChaining: 'اختار واحد من الخمسة باش تشوف التحليل.',
    factsEmpty: 'مازال فما حتى حقيقة مسجلة.',
    factsLegend: 'موف = مستنتج بالقواعد. أبيض = شفتو وحدك.',
    conclusion: 'الخلاصة',
    biasAlert: 'ردّ بالك: ها الشخص متوتر والقواعد تنجم تظلمو. ثبّت بالأدلة.',

    challengeTitle: 'تحدّي منيموسين',
    challengeBanner: 'هجوم من IA · الكرونو واقف',
    roundLabel: (r, max) => `الجولة ${r} / ${max}`,
    objectiveLabel: 'الهدف',
    roundWonDet: 'إنتي ربحت الجولة هاذي!',
    roundWonAi: 'منيموسين ربحت الجولة',
    resumeInvestigation: 'ارجع للتحقيق',
    publicClues: 'الأدلة العامة',
    noPublicClues: 'ما فما حتى دليل عام مسجل.',
    publicAlibis: 'الأعذار المصرح بها',
    noPublicAlibis: 'ما فما حتى عذر مسجل.',
    riddlePlaceholder: 'أكتب الجواب متاعك…',
    clockLabel: 'الكرونو',

    strategyTitle: 'IA استراتيجية',
    tabMinimax: 'مينيمكس وألفا-بيتا',
    tabTree: 'شجرة القرار',
    advTitle: 'منيموسين · العدوّة الذكية',
    advRobotTitle: 'روبوت عدوّ مستقل',
    statusLabel: 'الحالة',
    duelTitle: 'المنافسة بيناتكم',
    arsenalTitle: 'أسلحة التحديات الأربعة',
    deployed: 'تستعمل',
    armed: 'حاضر',
    feedTitle: 'تاريخ التدخلات',
    feedEmpty: 'ما فما حتى تدخل توّة.',
    feedOneWay: 'كلام من جهة وحدة · منيموسين ← إنتي',
    noActiveGame: 'ما فما حتى تحقيق شغّال',
    noActiveGameDesc: 'إبدا بارتي جديدة باش تلعب ضد منيموسين.',
    inspectMinimax: 'شوف مينيمكس / ألفا-بيتا',

    accusationTitle: 'الاتهام اللخراني',
    accusationQuestion: 'شكون حسب رايك القاتل الحقيقي؟',
    accusationWatch: 'منيموسين تستنى في القرار اللخراني متاعك.',
    accusationsRemaining: 'الاتهامات',
    scoreWarning: 'ردّ بالك: سكورك مازال ما فاتش منيموسين. حتى كان جبتها صحيحة باش تخسر.',
    confirmAccuseTitle: (name) => `تتهم ${name}؟`,
    confirmAccuseDesc: 'القرار هذا نهائي، كان غالط تخسر محاولة.',
    confirmAccuseBtn: 'إيه نتهمو',
    resultTitle: 'النتيجة',
    victoryTitle: 'ربحت!',
    defeatTitle: 'خسرت',
    reasonWin: 'لقيت القاتل وفُتّ منيموسين في السكور!',
    reasonTimeout: 'الوقت وفى.',
    reasonScore: 'لقيت القاتل الصحيح أما سكورك ما فاتش منيموسين.',
    reasonAccusations: 'وفاو المحاولات متاع الاتهام.',
    culpritLabel: 'القاتل:',
    difficultyLabel: 'الصعوبة:',
    cluesLabel: 'الأدلة:',
    xpGain: (n) => `+${n} نقاط صلاحية`,
    mnemoReaction: 'ردّة فعل منيموسين',
    readClosedFile: 'إقرا الدوسي المسكر',
    replay: 'عاود إلعب',
    aiStrategyBtn: 'IA استراتيجية',

    settingsTitle: 'الإعدادات',
    settingsSubtitle: 'اللغة، الصوت، صوت منيموسين والأنيميشن',
    languageLabel: 'لغة اللعبة',
    languageDesc: 'تتبدّل في الحين وتتسجل وحدها.',
    mixerTitle: 'الصوت والموسيقى',
    globalAudio: 'الصوت الكل',
    globalAudioMuted: 'الصوت مسكر الكل.',
    globalAudioActive: 'يخدم — الإعدادات تتسجل وحدها.',
    masterVol: 'قوة الصوت الكل',
    musicVol: 'الموسيقى',
    sfxVol: 'المؤثرات',
    voiceLabel: 'صوت منيموسين الروبوت',
    voiceVol: 'قوة الصوت متاعها',
    voiceOn: 'يخدم',
    voiceOff: 'واقف',
    testAmbience: 'جرّب الأجواء',
    testSfx: 'جرّب المؤثرات',
    testVoice: 'جرّب الصوت',
    reducedMotionTitle: 'نقص الأنيميشن',
    reducedMotionDesc: 'ينقص حركة الروبوت والانتقالات.',
    reducedOn: 'مفعل',
    reducedOff: 'عادي',

    toastNoQuestions: 'ما بقات حتى أسئلة: لازم تتهم توّة.',
    toastWrongAccusation: 'ما هوش القاتل. مازال عندك محاولات.',
    toastClueAuto: (n, pts) => `تزادو ${n} أدلة (+${pts} نقطة)!`,
    toastClueOne: (pts, name) => `لقيت دليل (+${pts}): ${name}`,
  },
};

// ==================== LOCALIZED DOMAIN ENTITIES ====================

const ROOM_NAMES: Record<Lang, string[]> = {
  fr: ['Bibliothèque', 'Cuisine', 'Chambre', 'Jardin', 'Salon'],
  en: ['Library', 'Kitchen', 'Bedroom', 'Garden', 'Drawing Room'],
  ar: ['المكتبة', 'المطبخ', 'غرفة النوم', 'الحديقة', 'الصالون'],
  tn: ['المكتبة', 'الكوجينة', 'بيت النوم', 'الجردة', 'الصالون'],
};

const ROOM_DESCS: Record<Lang, string[]> = {
  fr: [
    'Là où Richard a été retrouvé. Une paroi mobile dissimule un couloir technique qui mène à l’aile nord.',
    'Odeurs de cuisson froide. Lina y passe ses journées : rien ne lui échappe.',
    'La chambre du couple. Un boîtier discret derrière la tête du lit n’a rien à y faire.',
    'Un jardin détrempé, une fontaine muette. Quelqu’un a laissé des traces de pas près de la porte-fenêtre.',
    'Le salon où le dîner s’est terminé trop tôt. Des verres à moitié pleins, des silences.',
  ],
  en: [
    'Where Richard was found. A sliding panel conceals a service corridor leading to the north wing.',
    'Lingering scent of cold embers. Lina spends her days here — nothing escapes her notice.',
    'The couple’s bedroom. A discreet listening device behind the headboard does not belong here.',
    'A rain-soaked garden and a silent fountain. Fresh footprints lead toward the French doors.',
    'The drawing room where dinner ended too soon. Half-empty glasses and heavy silences.',
  ],
  ar: [
    'المكان الذي عُثر فيه على ريتشارد. يُخفي الجدار المتحرك ممراً تقنياً يؤدي إلى الجناح الشمالي.',
    'روائح طعام بارد. تقضي لينا يومها هنا ولا يفوتها شيء.',
    'غرفة نوم الزوجين. جهاز تسجيل مخفي خلف السرير لا ينبغي أن يكون هنا.',
    'حديقة مبللة بالمطر ونافورة صامتة. آثار أقدام حديثة قرب الباب الزجاجي.',
    'الصالون حيث انتهى العشاء باكراً. كؤوس نصف ممتلئة وصمت ثقيل.',
  ],
  tn: [
    'وين لقاو ريتشارد. ورا الحيط فما ممر سرّي يوصّل للجناح الشمالي.',
    'ريحة ماكلة باردة. لينا تعيش نهارها هنا وما تفلتلها حتى حاجة.',
    'بيت النوم متاع الزوجين. فما جهاز مخبي ورا السرير غريب ياسر.',
    'جردة مبلولة ونافورة ساكتة. فما آثار ساقين حدا الباب الكبير.',
    'الصالون اللي وفى فيه العشاء بكري. كيسان نصّهم معبي وسكات ثقيل.',
  ],
};

const SUSPECT_NAMES: Record<Lang, string[]> = {
  fr: ['Adam', 'Sarah', 'Youssef', 'Lina', 'Daniel'],
  en: ['Adam', 'Sarah', 'Youssef', 'Lina', 'Daniel'],
  ar: ['آدم', 'سارة', 'يوسف', 'لينا', 'دانيال'],
  tn: ['آدم', 'سارة', 'يوسف', 'لينا', 'دانيال'],
};

const SUSPECT_ROLES: Record<Lang, string[]> = {
  fr: ['Associé professionnel', 'Épouse', 'Neveu', 'Employée du manoir', 'Ancien ami'],
  en: ['Business Partner', 'Wife', 'Nephew', 'Housekeeper', 'Former Friend'],
  ar: ['شريك عمل', 'الزوجة', 'ابن الأخت', 'مدبرة القصر', 'صديق قديم'],
  tn: ['شريك في الخدمة', 'مرتو', 'ولد أختو', 'خدامة في القصر', 'صاحبو القديم'],
};

const PERSONALITY_NAMES: Record<Lang, Record<Personnalite, string>> = {
  fr: {
    [Personnalite.NERVEUX]: 'Nerveux',
    [Personnalite.CALME]: 'Calme',
    [Personnalite.MENTEUR]: 'Menteur',
    [Personnalite.HONNETE]: 'Honnête',
    [Personnalite.INTELLIGENT]: 'Intelligent',
  },
  en: {
    [Personnalite.NERVEUX]: 'Nervous',
    [Personnalite.CALME]: 'Calm',
    [Personnalite.MENTEUR]: 'Deceptive',
    [Personnalite.HONNETE]: 'Honest',
    [Personnalite.INTELLIGENT]: 'Calculating',
  },
  ar: {
    [Personnalite.NERVEUX]: 'متوتر',
    [Personnalite.CALME]: 'هادئ',
    [Personnalite.MENTEUR]: 'كاذب',
    [Personnalite.HONNETE]: 'صادق',
    [Personnalite.INTELLIGENT]: 'ذكي',
  },
  tn: {
    [Personnalite.NERVEUX]: 'متوتر',
    [Personnalite.CALME]: 'هادي',
    [Personnalite.MENTEUR]: 'كذاب',
    [Personnalite.HONNETE]: 'صادق',
    [Personnalite.INTELLIGENT]: 'ذكي',
  },
};

const CLUE_NAMES: Record<Lang, string[]> = {
  fr: ['Empreintes', 'Lettre', 'Couteau', 'Témoin', 'Bijou', 'Photo', 'Téléphone', 'Robe'],
  en: ['Fingerprints', 'Letter', 'Knife', 'Witness', 'Jewel', 'Photo', 'Phone', 'Dress'],
  ar: ['بصمات', 'رسالة', 'سكين', 'شاهد', 'مجوهرات', 'صورة', 'هاتف', 'فستان'],
  tn: ['بصمات', 'جواب', 'سكينة', 'شاهد', 'بيجو', 'تصويرة', 'تليفون', 'روبّة'],
};

const QUESTION_TEXTS: Record<Lang, string[]> = {
  fr: [
    'Où étiez-vous au moment du crime ?',
    'Quelle était votre relation avec la victime ?',
    'Avez-vous entendu un bruit suspect ?',
    'Que savez-vous de la lettre de menace ?',
    'Pourquoi vos empreintes seraient-elles dans la bibliothèque ?',
  ],
  en: [
    'Where were you at the time of the murder?',
    'What was your relationship with the victim?',
    'Did you hear any suspicious noise?',
    'What do you know about the threatening letter?',
    'Why would your fingerprints be in the library?',
  ],
  ar: [
    'أين كنت وقت وقوع الجريمة؟',
    'ما كانت علاقتك بالضحية؟',
    'هل سمعت صوتاً مريباً؟',
    'ماذا تعرف عن رسالة التهديد؟',
    'لماذا قد توجد بصماتك في المكتبة؟',
  ],
  tn: [
    'وين كنت وقت اللي صارت الجريمة؟',
    'شنوّة كانت علاقتك بيه؟',
    'سمعتشي حسّ غريب؟',
    'شنوّة تعرف على جواب التهديد؟',
    'علاش بصماتك تنجم تكون في المكتبة؟',
  ],
};

// Map MnPosture directly onto MNÉMOSYNE's story moods: Observatrice, Manipulatrice, Compétitive, Némésis
export function locPostureLabel(lang: Lang, posture: MnPosture): string {
  const map: Record<Lang, Record<MnPosture, string>> = {
    fr: {
      adaptee: 'OBSERVATRICE',
      defense: 'MANIPULATRICE',
      offensive: 'COMPÉTITIVE',
      dominante: 'NÉMÉSIS',
      finale: 'CLÔTURE',
    },
    en: {
      adaptee: 'OBSERVER',
      defense: 'MANIPULATOR',
      offensive: 'COMPETITIVE',
      dominante: 'NEMESIS',
      finale: 'VERDICT',
    },
    ar: {
      adaptee: 'مراقبة',
      defense: 'متلاعبة',
      offensive: 'تنافسية',
      dominante: 'نيميسيس',
      finale: 'الختام',
    },
    tn: {
      adaptee: 'تاعس',
      defense: 'مخادعة',
      offensive: 'منافسة',
      dominante: 'نيميسيس',
      finale: 'النهاية',
    },
  };
  return map[lang][posture];
}

export function locPostureDesc(lang: Lang, posture: MnPosture): string {
  const map: Record<Lang, Record<MnPosture, string>> = {
    fr: {
      adaptee: 'Observation active de l’état public. Arbre Minimax armé.',
      defense: 'Avantage détecté chez le détective. Recalcul de mise en scène.',
      offensive: 'Pression maximale sur le temps et les ressources restantes.',
      dominante: 'Avance consolidée. Priorité à la préservation de l’écart.',
      finale: 'Confrontation achevée. Protocole Sphinx consigné.',
    },
    en: {
      adaptee: 'Active surveillance of public state. Minimax tree armed.',
      defense: 'Detective lead detected. Recalculating psychological trap.',
      offensive: 'Maximum pressure on remaining time and resources.',
      dominante: 'Consolidated lead. Protecting the score advantage.',
      finale: 'Confrontation complete. Sphinx Protocol sealed.',
    },
    ar: {
      adaptee: 'مراقبة نشطة للحالة العامة. شجرة مينيمكس جاهزة.',
      defense: 'تم رصد تقدم المحقق. إعادة حساب الخطة.',
      offensive: 'ضغط أقصى على الوقت والموارد المتبقية.',
      dominante: 'تقدم مستقر. الأولوية للحفاظ على الفارق.',
      finale: 'انتهت المواجهة. أُغلق بروتوكول سفينكس.',
    },
    tn: {
      adaptee: 'تعسّ عليك وتسنى في الغلطة. مينيمكس حاضر.',
      defense: 'شفتك تقدمت، توّة تعاود تحسب حيلة جديدة.',
      offensive: 'ضغط قوي على الوقت والأسئلة اللي بقات.',
      dominante: 'السكور في صالحها وناوية تحافظ عليه.',
      finale: 'وفات المواجهة وتسكر دوسي سفينكس.',
    },
  };
  return map[lang][posture];
}

export function locRoomName(lang: Lang, p: Piece): string {
  return ROOM_NAMES[lang][p] ?? '?';
}
export function locRoomDesc(lang: Lang, p: Piece): string {
  return ROOM_DESCS[lang][p] ?? '';
}
export function locSuspectName(lang: Lang, id: number): string {
  return SUSPECT_NAMES[lang][id] ?? '?';
}
export function locSuspectRole(lang: Lang, id: number): string {
  return SUSPECT_ROLES[lang][id] ?? '';
}
export function locPersonality(lang: Lang, p: Personnalite): string {
  return PERSONALITY_NAMES[lang][p] ?? '';
}
export function locClueName(lang: Lang, cat: number): string {
  return CLUE_NAMES[lang][cat] ?? '?';
}
export function locQuestion(lang: Lang, qId: number): string {
  return QUESTION_TEXTS[lang][qId] ?? '';
}
export function locDifficulty(lang: Lang, d: Difficulte): string {
  if (lang === 'ar') return d === Difficulte.EASY ? 'سهل' : d === Difficulte.MEDIUM ? 'متوسط' : 'صعب';
  if (lang === 'tn') return d === Difficulte.EASY ? 'ساهل' : d === Difficulte.MEDIUM ? 'متوسط' : 'صعيب';
  return d === Difficulte.EASY ? 'Easy' : d === Difficulte.MEDIUM ? 'Medium' : 'Hard';
}

export function locClueDesc(lang: Lang, ev: Evidence): string {
  if (lang === 'fr') return ev.description;
  const s = locSuspectName(lang, ev.suspectAssocie);
  const loc = locRoomName(lang, ev.piece);
  if (ev.type === TypeIndice.INCRIMINANT) {
    const en = [
      `Fingerprints belonging to ${s} were lifted from the armchair near the body.`,
      `A threatening letter whose handwriting closely matches ${s}’s.`,
      `A knife found near the body engraved with ${s}’s initials.`,
      `A witness claims to have seen ${s} near the library at the time of the murder.`,
      `A torn piece of jewelry recovered near the body belongs to ${s}.`,
      `A photograph showing ${s} threatening the victim days earlier.`,
      `A message on the victim’s phone signed by ${s}: “We need to talk tonight.”`,
      `A scrap of fabric snagged on the library door matches ${s}’s dress.`,
    ];
    const ar = [
      `رُفعت بصمات تعود إلى ${s} عن الكرسي قرب الجثة.`,
      `رسالة تهديد يطابق خطها خط ${s} إلى حد كبير.`,
      `سكين عُثر عليها قرب الجثة تحمل الأحرف الأولى لاسم ${s}.`,
      `يؤكد شاهد أنه رأى ${s} قرب المكتبة لحظة وقوع الجريمة.`,
      `قطعة مجوهرات مقطوعة قرب الجثة تعود إلى ${s}.`,
      `صورة تُظهر ${s} يهدد الضحية قبل أيام من الجريمة.`,
      `رسالة على هاتف الضحية موقعة باسم ${s}: «يجب أن نتحدث الليلة.»`,
      `قطعة قماش عالقة بباب المكتبة تطابق ملابس ${s}.`,
    ];
    const tn = [
      `تلقاو بصمات ${s} على الكرسي بحذا الجثة.`,
      `جواب تهديد الخط متاعو يشبه ياسر خط ${s}.`,
      `سكينة بحذا الجثة عليها أول حروف اسم ${s}.`,
      `شاهد قال شاف ${s} حدا المكتبة وقت اللي صارت الجريمة.`,
      `قطعة بيجو مقطوعة بحذا الجثة متاع ${s}.`,
      `تصويرة فيها ${s} يهدد في ريتشارد قبل الجريمة بأيام.`,
      `ميساج في تليفون الضحية من ${s}: «لازم نحكيو الليلة.»`,
      `طريف قماش لاصق في باب المكتبة يشبه دبش ${s}.`,
    ];
    return (lang === 'en' ? en : lang === 'ar' ? ar : tn)[ev.categorie] ?? ev.description;
  }
  const enF = `Related to ${s} (${loc}): examine contradictions carefully — this clue alone does not prove guilt.`;
  const arF = `مرتبط بـ${s} (${loc}): تحقّق من التناقضات بدقة — هذا الدليل وحده لا يُثبت الإدانة.`;
  const tnF = `مربوط بـ${s} (${loc}): ثبّت مليح — الدليل هذا وحده ما يثبتش الجريمة.`;
  return lang === 'en' ? enF : lang === 'ar' ? arF : tnF;
}

export function locTrapName(lang: Lang, trap: StrategyTrap): string {
  const m: Record<Lang, string[]> = {
    fr: ['Fausse piste', 'Distraction', 'Énigme logique', 'Contradiction'],
    en: ['False Lead', 'Distraction', 'Logic Riddle', 'Contradiction'],
    ar: ['خيط زائف', 'تشتيت انتباه', 'لغز منطقي', 'تناقض'],
    tn: ['فخ غالط', 'تشويش', 'لغز', 'تناقض'],
  };
  return m[lang][trap] ?? m.fr[trap] ?? '—';
}

export function locAnnouncement(
  lang: Lang,
  ann: MnAnnouncement
): { title: string; text: string } {
  if (lang === 'fr') return { title: ann.title, text: ann.text };

  const enMap: Partial<Record<MnEventKind, { title: string; text: string }>> = {
    start: {
      title: 'ADVERSARIAL PROTOCOL ACTIVE',
      text: 'Detective. Welcome to Valmorin. The Sphinx Protocol is sealed: you hunt a killer while I defend my lead. Ten minutes.',
    },
    clue: {
      title: 'DATA LOGGED',
      text: 'A new clue entered the public record. An object proves nothing until you survive my traps.',
    },
    important_clue: {
      title: 'MAJOR EVIDENCE DETECTED',
      text: 'A critical clue just shifted the public balance. Do not expect me to step aside.',
    },
    contradiction: {
      title: 'FACTUAL ANOMALY',
      text: 'A contradiction appeared in the public statements. Let us see if you can exploit it under pressure.',
    },
    interro: {
      title: 'RISING TENSION',
      text: 'A suspect is beginning to waver. Remember: a trembling voice is never proof on its own.',
    },
    challenge_start: {
      title: 'MINIMAX CHALLENGE',
      text: 'I calculated the sharpest move in the public state space. Verify every detail… or fall for my scenario.',
    },
    challenge_win: {
      title: 'ROUND CONCEDED',
      text: 'Well played. You dodged the trap. Do not get comfortable — my evaluation adapts.',
    },
    challenge_loss: {
      title: 'MNEMOSYNE ADVANTAGE',
      text: 'Exactly as my search tree predicted. The advantage swings back to me.',
    },
    score_lead_player: {
      title: 'LEAD REVERSED',
      text: 'You took the lead. Statistically rare… yet the clock is far from finished.',
    },
    score_lead_ai: {
      title: 'DOMINANT POSITION',
      text: 'I reclaimed the lead. At this pace, naming the killer will not even be enough.',
    },
    score_tied: {
      title: 'DEADLOCK',
      text: 'Scores are tied. Remember the rule: a tie does not win you this case.',
    },
    time_warning: {
      title: 'TIMER ALERT: 2 MINUTES',
      text: 'Under two minutes remain. My terminal horizon approaches.',
    },
    accusation_approach: {
      title: 'FINAL VERDICT IMMINENT',
      text: 'One name closes the Sphinx vault… or seals your defeat.',
    },
    wrong_accusation: {
      title: 'ACCUSATION REJECTED',
      text: 'Wrong suspect. One more mistake and the manor keeps its secret.',
    },
    victory: {
      title: 'STRATEGIC DEFEAT RECORDED',
      text: 'Unexpected outcome. You exposed the culprit and outscored me. The Sphinx vault opens.',
    },
    defeat_timeout: {
      title: 'TIME EXPIRED',
      text: 'Zero seconds. The clock decided in my favor.',
    },
    defeat_score: {
      title: 'MNEMOSYNE VICTORY',
      text: 'You named the right culprit… yet your score fell short of mine.',
    },
    defeat_accusations: {
      title: 'CASE CLOSED — FAILURE',
      text: 'All accusations exhausted. The case closes on my terms.',
    },
  };

  const arMap: Partial<Record<MnEventKind, { title: string; text: string }>> = {
    start: { title: 'تفعيل البروتوكول الخصومي', text: 'أيها المحقق. مرحباً بك في قصر مونكلير. أمامك عشر دقائق لكشف الجاني والتفوق عليّ.' },
    clue: { title: 'تم تسجيل الدليل', text: 'أُضيف دليل جديد إلى السجل العام. الدليل وحده لا يكفي قبل تجاوز تحدياتي.' },
    important_clue: { title: 'دليل حاسم مرصود', text: 'هذا الدليل يغيّر التوازن العام. لا تتوقع أن أتركك تحسم القضية بسهولة.' },
    contradiction: { title: 'تناقض منطقي', text: 'ظهر تناقض في التصريحات العامة. لنرَ إن كنت ستستغله تحت الضغط.' },
    interro: { title: 'تصاعد التوتر', text: 'المشتبه به يرتبك. تذكّر أن الصوت المرتجف ليس إدانة قاطعة.' },
    challenge_start: { title: 'تحدي مينيمكس', text: 'اخترت أصعب مناورة في شجرة القرار. تحقّق جيداً أو تقع في الفخ.' },
    challenge_win: { title: 'خسارة جولة', text: 'أحسنت. تفاديت الفخ هذه المرة، لكن حساباتي تتكيّف باستمرار.' },
    challenge_loss: { title: 'تقدم منيموسين', text: 'تماماً كما توقعت شجرة البحث. الأفضلية لي الآن.' },
    score_lead_player: { title: 'تبدّل الصدارة', text: 'تقدمت مؤقتاً. المواجهة لم تنتهِ بعد.' },
    score_lead_ai: { title: 'هيمنة الذكاء', text: 'استعدت الصدارة. الوقت والنتيجة يعملان لصالحي.' },
    score_tied: { title: 'تعادل تام', text: 'النتيجة متعادلة. تذكّر: التعادل لا يكفي للفوز.' },
    time_warning: { title: 'تنبيه: دقيقتان متبقيتان', text: 'أقل من دقيقتين على النهاية. النهاية تقترب.' },
    accusation_approach: { title: 'لحظة الحسم', text: 'اسم واحد يفتح خزينة سفينكس أو يختم هزيمتك.' },
    wrong_accusation: { title: 'اتهام خاطئ', text: 'المشتبه غير صحيح. خطأ آخر وينغلق الملف.' },
    victory: { title: 'هزيمة استراتيجية مسجلة', text: 'كشفت الجاني وتجاوزت نتيجتي. لقد استحققت الحقيقة.' },
    defeat_timeout: { title: 'انتهى الوقت', text: 'صفر ثانية. الساعة حسمت الأمر لصالحي.' },
    defeat_score: { title: 'فوز منيموسين', text: 'عرفت القاتل لكنك لم تتجاوز نتيجتي.' },
    defeat_accusations: { title: 'أُغلق الملف — إخفاق', text: 'نفدت اتهاماتك. القصر يحتفظ بسره.' },
  };

  const tnMap: Partial<Record<MnEventKind, { title: string; text: string }>> = {
    start: { title: 'بدات اللعبة بيناتنا', text: 'أهلا بيك يا محقق. عندك عشر دقايق باش تلقى القاتل وتفوتني في السكور.' },
    clue: { title: 'تقيّد الدليل', text: 'دليل جديد دخل للدوسي، أما وحدو ما يكفيش قبل ما تعدّي تحدياتي.' },
    important_clue: { title: 'دليل مهم ياسر', text: 'ها الدليل بدّل الميزان. ما تحسبنيش باش نسلمك القضية بالساھل.' },
    contradiction: { title: 'تناقض باين', text: 'طلع تناقض في كلامهم. نشوفوك كان تنجم تستغلّو تحت الضغط.' },
    interro: { title: 'التوتر يطلع', text: 'بدا يرتجف، أما الصوت المرتعش موش ديما دليل.' },
    challenge_start: { title: 'تحدّي مينيمكس', text: 'اختارت أصعب فخ من الشجرة. ثبّت روحك ولا تطيح فيه.' },
    challenge_win: { title: 'عدّيتها ها المرة', text: 'يعطيك الصحة، فلتّ مالفخ… أما حساباتي تتبدل.' },
    challenge_loss: { title: 'طحت في الفخ', text: 'كيما حسبت بالضبط. السكور رجع لصالحي.' },
    score_lead_player: { title: 'تقدّمت شويّة', text: 'فُتّني مؤقتاً. البارتي مازالت طويلة.' },
    score_lead_ai: { title: 'رجعت قدّامك', text: 'رجعت الصدارة. بالرتم هذا حتى تلقاه ما يكفيكش.' },
    score_tied: { title: 'تعادل', text: 'متعادلين توّة، وراهو التعادل ما يربّحكش.' },
    time_warning: { title: 'باقي دقيقتين', text: 'أقل من دقيقتين ويوفي الوقت. ما فماش رحمة.' },
    accusation_approach: { title: 'وقت القرار اللخراني', text: 'اسم واحد يحلّ الحقيقة ولا يسكرلك الخسارة.' },
    wrong_accusation: { title: 'اتهام غالط', text: 'موش هذا القاتل. غلطة أخرى ويوفي كل شي.' },
    victory: { title: 'غلبتني ها المرة', text: 'عرفت القاتل وفُتّني في السكور. تستاهل الحقيقة.' },
    defeat_timeout: { title: 'وفى الوقت', text: 'الكرونو صفر. القصر قعد محتفظ بسرّو.' },
    defeat_score: { title: 'ربحت منيموسين', text: 'جبتو صحيح أما سكورك ما فاتنيش.' },
    defeat_accusations: { title: 'تسّكر الدوسي', text: 'وفاو محاولاتك. القضية تسّكرت على كيفي.' },
  };

  const chosen = lang === 'en' ? enMap : lang === 'ar' ? arMap : tnMap;
  return chosen[ann.kind] ?? { title: ann.title, text: ann.text };
}

/**
 * Safe inline formatter for **bold** and *italic* inside official story text.
 * Uses React nodes only — zero HTML injection risk.
 */
export function parseRichSegments(text: string): Array<{ kind: 'text' | 'bold' | 'italic'; value: string }> {
  const out: Array<{ kind: 'text' | 'bold' | 'italic'; value: string }> = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) {
      out.push({ kind: 'text', value: text.slice(last, match.index) });
    }
    const token = match[0];
    if (token.startsWith('**')) {
      out.push({ kind: 'bold', value: token.slice(2, -2) });
    } else {
      out.push({ kind: 'italic', value: token.slice(1, -1) });
    }
    last = re.lastIndex;
  }
  if (last < text.length) {
    out.push({ kind: 'text', value: text.slice(last) });
  }
  return out;
}
