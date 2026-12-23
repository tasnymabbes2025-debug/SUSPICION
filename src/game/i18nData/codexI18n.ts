// Complete 4-language localization for Codex, Quiz questions, and Ethical Scenarios.
// Keeps original French text in src/game/codex.ts completely untouched.

import { Lang } from '../i18n';
import {
  CODEX_CAT_COURT,
  CODEX_CATEGORIES,
  CODEX_FICHES,
  QUIZ_QUESTIONS,
  SCENARIOS,
  VUE_IA_NOMS,
} from '../codex';
import { FicheCodex, QuizQuestion, Scenario } from '../types';

export const CODEX_CATEGORIES_I18N: Record<Lang, string[]> = {
  fr: CODEX_CATEGORIES,
  en: [
    'A. Intelligent Agents (Chapter I)',
    'B. Representation & Problems (Chapter II)',
    'C. Minimax & Alpha-Beta (Chapter III)',
    'D. Expert Systems & Ethics (Chapter IV)',
  ],
  ar: [
    'أ. الوكلاء الأذكياء (الفصل الأول)',
    'ب. التمثيل وصياغة المشكلات (الفصل الثاني)',
    'ج. مينيمكس وألفا-بيتا (الفصل الثالث)',
    'د. الأنظمة الخبيرة والأخلاقيات (الفصل الرابع)',
  ],
  tn: [
    'أ. الوكلاء الأذكياء (الفصل الأول)',
    'ب. تمثيل المشاكل (الفصل الثاني)',
    'ج. مينيمكس وألفا-بيتا (الفصل الثالث)',
    'د. السيستام الخبير والأخلاقيات (الفصل الرابع)',
  ],
};

export const CODEX_CAT_COURT_I18N: Record<Lang, string[]> = {
  fr: CODEX_CAT_COURT,
  en: ['Agents', 'Problems', 'Minimax', 'Experts'],
  ar: ['الوكلاء', 'المشكلات', 'مينيمكس', 'الخبراء'],
  tn: ['الوكلاء', 'المشاكل', 'مينيمكس', 'الخبراء'],
};

export const VUE_IA_NOMS_I18N: Record<Lang, string[]> = {
  fr: VUE_IA_NOMS,
  en: [
    'Strategic AI (Minimax)',
    'Suspect Decision Tree',
    'Expert System (Facts & Rules)',
    'MNEMOSYNE Adversarial Hub',
  ],
  ar: [
    'الذكاء الاستراتيجي (مينيمكس)',
    'شجرة قرار المشتبه بهم',
    'النظام الخبير (الحقائق والقواعد)',
    'مركز منيموسين الخصومي',
  ],
  tn: [
    'IA الاستراتيجية (مينيمكس)',
    'شجرة قرار المشتبه فيهم',
    'السيستام الخبير (الحقائق والقواعد)',
    'مركز منيموسين العدوّة',
  ],
};

export function locCodexCategory(lang: Lang, cat: number): string {
  return CODEX_CATEGORIES_I18N[lang][cat] ?? CODEX_CATEGORIES[cat] ?? '';
}

export function locCodexCatCourt(lang: Lang, cat: number): string {
  return CODEX_CAT_COURT_I18N[lang][cat] ?? CODEX_CAT_COURT[cat] ?? '';
}

export function locVueIaName(lang: Lang, idx: number): string {
  return VUE_IA_NOMS_I18N[lang][idx] ?? VUE_IA_NOMS[idx] ?? '';
}

interface FicheTranslation {
  titre: string;
  resume: string;
  corps: string;
  retenir: string;
}

const FICHES_I18N: Record<Exclude<Lang, 'fr'>, FicheTranslation[]> = {
  en: [
    // A. Intelligent Agents
    {
      titre: 'What Is an Intelligent Agent?',
      resume: 'An entity that perceives its environment and acts to achieve an objective.',
      corps:
        'An agent interacts with its environment in a continuous loop: it perceives through sensors, reasons from its internal state, then executes an action through actuators. In SUSPICION, MNEMOSYNE is a genuine intelligent agent: it observes your public actions and launches strategic challenges to protect its performance measure.',
      retenir: 'Agent = perceptions (sensors) → decision → actions (actuators).',
    },
    {
      titre: 'The PEAS Framework',
      resume: 'Performance, Environment, Actuators, Sensors.',
      corps:
        'To specify an agent, four dimensions are defined: Performance measure (score gap, remaining time, progress), Environment (the investigation at Montclair Manor), Actuators (triggering one of four strategic challenges), and Sensors (public clues collected, contradictions, scores, timer, and prior detective responses).',
      retenir: 'A clear PEAS specification guarantees a coherent and verifiable agent.',
    },
    {
      titre: 'Model-Based Agent',
      resume: 'Retaining a memory of aspects of the world not immediately visible.',
      corps:
        'Unlike a simple reflex agent, a model-based agent keeps an internal state summarizing relevant history: traps already deployed, challenges won or lost, false leads accepted, and public progress. This memory lets it adapt its strategy without any machine learning.',
      retenir: 'The internal model summarizes the public history needed for decisions.',
    },
    {
      titre: 'Goal-Based Agent',
      resume: 'Choosing actions according to an explicit target state.',
      corps:
        'A goal-based agent evaluates whether its actions move it closer to a desired state (here, preventing the detective from outscoring MNEMOSYNE before the timer expires). Goals make behavior far more flexible than hard-coded reflex rules.',
      retenir: 'An explicit goal guides the planning of future actions.',
    },
    {
      titre: 'Utility-Based Agent',
      resume: 'Quantifying the relative quality of every state.',
      corps:
        'When several actions lead toward a goal, a utility function U(s) assigns a numeric value to each state. In SUSPICION, U(s) combines the score gap (mnemosyne - player), elapsed time, and public investigation progress. The agent maximizes this utility.',
      retenir: 'U(s) allows rational trade-offs between score, time, and progress.',
    },
    {
      titre: 'Rationality & Autonomy',
      resume: 'Picking the best action given available perceptions.',
      corps:
        'A rational agent selects the action that maximizes expected performance based on what it perceives, not on hidden secrets. MNEMOSYNE never reads the true culprit’s identity: it reasons autonomously yet stays strictly bounded to public game state.',
      retenir: 'Rationality does not mean omniscience: the agent plays fairly.',
    },
    {
      titre: 'Environment Properties',
      resume: 'Observable, deterministic, sequential, discrete, multi-agent.',
      corps:
        'For SUSPICION’s strategic subgame, the secret murder truth is hidden, yet the public StrategyState is fully observable. Trap transitions are deterministic, sequential, discrete, and pit two agents against each other: the detective and MNEMOSYNE.',
      retenir: 'Classifying the environment determines which algorithms fit best.',
    },
    {
      titre: 'Autonomous Announcements & State Protocol',
      resume: 'Reacting to public events without assisted chat.',
      corps:
        'MNEMOSYNE never waits for prompts and never gives free help: it operates as an event-driven autonomous adversary. Every clue discovery, lead reversal, Minimax challenge, or accusation approach triggers a deterministic contextual reaction logged in its adversarial feed.',
      retenir: 'Autonomy = contextual reactions to public state, with no chatbot or free hints.',
    },

    // B. Representation & Problems
    {
      titre: 'State Representation',
      resume: 'Isolating the exact public facts needed for reasoning.',
      corps:
        'A problem is formalized with a compact state structure. StrategyState stores player and MNEMOSYNE scores, seconds remaining, public progress, counts of detected traps, accepted false leads, and failed challenges, the used-traps bitmask, and whose turn it is.',
      retenir: 'Excluding secrets (culprit id, true room) enforces information separation.',
    },
    {
      titre: 'Initial State & Bounds',
      resume: 'Defining a valid starting point and strict invariants.',
      corps:
        'At initialization, both scores are 0, the timer is 600 seconds, no trap is active, and counters start at 0. At every transition, scores and remaining time are clamped to a minimum of 0 to prevent impossible states.',
      retenir: 'Clear invariants prevent underflows and incoherent game states.',
    },
    {
      titre: 'Actions & Operators',
      resume: 'Legal moves for MNEMOSYNE and responses for the detective.',
      corps:
        'MNEMOSYNE has four challenge types usable at most once each (up to 3 per game): False Lead, Distraction, Logic Riddle, and Strategic Contradiction. On each challenge, the detective chooses between two legal responses: verify/ignore/solve/compare or yield/lose time.',
      retenir: 'A legal operator applies only when its preconditions hold.',
    },
    {
      titre: 'Successor Function',
      resume: 'Purely describing how a move transforms a state.',
      corps:
        'The function strategyApply(state, action) takes a state and a legal action, returning the next state without mutating the live match. It updates scores, timer, progress, tactical memory counters, the trap bitmask, and turn.',
      retenir: 'A pure transition makes tree search safe and reproducible.',
    },
    {
      titre: 'State Space',
      resume: 'The set of all states reachable from the root.',
      corps:
        'With 4 traps (up to 3 rounds) and 2 responses per challenge, the tree of consecutive moves forms a finite state space searchable exactly down to depth 6. Keeping public state separate from secret truth ensures search never tampers with real evidence.',
      retenir: 'A bounded state space allows exact real-time decisions.',
    },
    {
      titre: 'Terminal States',
      resume: 'Recognizing when search or the match must stop.',
      corps:
        'In the strategic subgame, a state is terminal when the timer reaches 0 or 3 challenge rounds have been completed. In the full investigation, victory requires the right culprit, strictly positive remaining time, and a detective score strictly above MNEMOSYNE’s.',
      retenir: 'Tie score, lower score, wrong accusation, or timeout = defeat.',
    },
    {
      titre: 'Suspect Decision Tree',
      resume: 'Deterministic hierarchical conditions for interrogations.',
      corps:
        'During an interrogation, the engine decides whether a suspect tells the truth, lies, or confesses via a readable tree: are they hiding something about this question? Has accumulated pressure reached their effective threshold (adjusted by personality, linked clues, or a prior confession)?',
      retenir: 'Every suspect answer can be traced node by node.',
    },
    {
      titre: 'Truth vs. Perception Separation',
      resume: 'Never confusing the referee with the AI player.',
      corps:
        'The referee module knows the true culprit to validate the final accusation. The MNEMOSYNE agent only receives a public copy of StrategyState. This architectural boundary ensures traps remain fair and never leak the killer.',
      retenir: 'The AI plays against you using only the same public facts you have.',
    },

    // C. Minimax & Alpha-Beta
    {
      titre: 'The Minimax Principle',
      resume: 'Maximizing gain against an optimal opponent.',
      corps:
        'In a two-player adversarial game, MAX (MNEMOSYNE) seeks to maximize U(s) while MIN (the detective) seeks to minimize it. Minimax propagates values upward from leaves to the root, alternating MAX and MIN at each ply.',
      retenir: 'Minimax assumes a rational opponent who always picks their best reply.',
    },
    {
      titre: 'Search Depth',
      resume: 'Exploring multiple moves ahead before deciding.',
      corps:
        'Each challenge round comprises two plies: MAX choosing a trap, then MIN choosing a reply. With at most 3 rounds, depth 6 covers the entire remaining strategic horizon and assigns an exact value to every available trap.',
      retenir: 'Depth 6 = 3 MAX moves + 3 MIN replies: full horizon of the subgame.',
    },
    {
      titre: 'Evaluation Function',
      resume: 'Scoring strategic advantage on terminal or cut-off states.',
      corps:
        'If time expires (secondsRemaining <= 0), U(s) returns +1000 (decisive strategic victory for MNEMOSYNE). Otherwise: U(s) = (score_mnemo - score_player) + (600 - seconds_remaining)/30 - progress/5 + resourcePressure - clues + 2*false_leads + failed_challenges - 2*detected_traps.',
      retenir: 'A strong evaluation function faithfully mirrors the win conditions.',
    },
    {
      titre: 'Alpha-Beta Pruning',
      resume: 'Skipping branches that can no longer change the choice.',
      corps:
        'Alpha is the best value guaranteed to MAX along the current path, and Beta is the best value guaranteed to MIN. As soon as α >= β, the remaining sibling branch can never alter the parent’s decision and is pruned immediately.',
      retenir: 'Alpha-Beta produces the exact same optimal decision as pure Minimax.',
    },
    {
      titre: 'Measured Performance Gain',
      resume: 'Comparing nodes visited with and without pruning.',
      corps:
        'At depth 6 on SUSPICION’s initial state, pure Minimax visits 373 nodes whereas Alpha-Beta visits only 96 with 41 cutoffs, while picking the exact same action and utility. The “AI Strategy” screen lets you inspect this comparison live.',
      retenir: 'Fewer nodes visited, identical mathematical optimality.',
    },
    {
      titre: 'Challenge Costs & Fair Play',
      resume: 'Balanced, verifiable time-vs-score penalties.',
      corps:
        'Every challenge presents a genuine dilemma: verifying a false lead awards +20 and removes 10 from MNEMOSYNE but costs 25 s; accepting it gives the AI +15 and penalizes the player -10. Riddles require a typed answer verified deterministically.',
      retenir: 'No fake buttons: strategy relies on reading and verification.',
    },
    {
      titre: 'Four Traps, One Use Each',
      resume: 'Limiting repetition to force adaptation.',
      corps:
        'MNEMOSYNE may deploy each challenge type only once per match, capped at 3 total challenges triggered every 2 newly collected clues. Its search tree adapts dynamically to the remaining traps and elapsed clock.',
      retenir: 'Remembering played traps shrinks the tree as the case progresses.',
    },
    {
      titre: 'Why Exclude ML Here?',
      resume: 'Exact search suffices and remains 100% explainable.',
      corps:
        'In a game with known rules and a compact state space, Minimax with Alpha-Beta delivers guaranteed optimality that no opaque statistical model can match. Every trap choice is explained by its subtree U(s) value and pruning count.',
      retenir: 'Using the right algorithm beats stacking unnecessary techniques.',
    },

    // D. Expert Systems & Ethics
    {
      titre: 'Expert System Architecture',
      resume: 'Separating fact base, rule base, and inference engine.',
      corps:
        'An expert system consists of three independent components: a fact base (discovered clues, confessions, contradictions), an IF/THEN rule base authored by domain experts, and an inference engine that applies rules without hard-coding domain logic.',
      retenir: 'Separating knowledge from the engine keeps reasoning modular and traceable.',
    },
    {
      titre: 'The 8 IF/THEN Game Rules',
      resume: 'Readable symbolic inferences for the investigator.',
      corps:
        'Eight rules deduce suspicion scores and intermediate facts from gathered evidence: fingerprints at the scene, motive, incriminating clue, presence at the scene, false alibi, alibi contradiction, lie contradiction, and exonerating proof. Every triggered rule is displayed.',
      retenir: 'Every suspicion point can be justified by a concrete rule chain.',
    },
    {
      titre: 'Forward Chaining',
      resume: 'Starting from observed facts to deduce all consequences.',
      corps:
        'In forward chaining (data-driven), the engine checks which rules have satisfied premises in the fact base, appends their conclusions as new facts, and repeats until a fixed point is reached. This powers suspicion scoring and contradiction detection.',
      retenir: 'Forward chaining: Facts → Triggerable rules → New conclusions.',
    },
    {
      titre: 'Backward Chaining',
      resume: 'Starting from a hypothesis to verify supporting proof.',
      corps:
        'In backward chaining (goal-driven), you pick a hypothesis (e.g. “suspect X is guilty”) and the engine walks backward through rules to list which facts are established and which clues are still missing.',
      retenir: 'Backward chaining: Target hypothesis → Sub-goals → Present or missing facts.',
    },
    {
      titre: 'Expert System / Minimax Synergy',
      resume: 'Two distinct roles inside the same investigation.',
      corps:
        'The expert system (Chapter IV) explains the case from clues and catches contradictions. The Minimax/Alpha-Beta agent (Chapter III) drives adversarial competition on public challenges. Both modules remain independent and transparent.',
      retenir: 'Deducing who is suspicious ≠ deciding which strategic trap to launch.',
    },
    {
      titre: 'Bias in Symbolic Rules',
      resume: 'A human-written rule can still encode prejudice.',
      corps:
        'Even without machine learning, an expert system is never automatically neutral. In Montclair Manor, Richard introduced a rule linking nervousness to concealment. A nervous yet innocent suspect therefore sees their suspicion artificially inflated.',
      retenir: 'A logical deduction stays wrong if its premises or rules are biased.',
    },
    {
      titre: 'Consent & Privacy',
      resume: 'Data minimization and human oversight.',
      corps:
        'Sarah’s ethics audit denounces massive collection of household logs without consent. The principle of data minimization (GDPR) requires collecting only what is strictly necessary for a legitimate purpose, under verifiable human control.',
      retenir: 'Technology never removes the duty to justify what data you gather.',
    },
    {
      titre: 'Transparency & Accountability',
      resume: 'AI assists; the human decides and answers for the verdict.',
      corps:
        'An explainable system reveals its facts, rules, chaining trace, and utility scores. In SUSPICION—as in justice or medicine—a displayed score is never a verdict: only human verification of real evidence justifies the final decision.',
      retenir: 'Machine-displayed confidence never replaces actual proof.',
    },
  ],

  ar: [
    // A
    {
      titre: 'ما هو الوكيل الذكي؟',
      resume: 'كيان يدرك بيئته ويتصرف لتحقيق هدف محدد.',
      corps:
        'يتفاعل الوكيل مع بيئته في حلقة مستمرة: يدرك عبر مستشعراته، يستدل انطلاقاً من حالته الداخلية، ثم ينفّذ فعلاً عبر مشغّلاته. في SUSPICION، تُعدّ منيموسين وكيلاً ذكياً حقيقياً: تراقب أفعالك العامة وتطلق تحديات استراتيجية لحماية مقياس أدائها.',
      retenir: 'الوكيل = إدراك (مستشعرات) ← قرار ← أفعال (مشغّلات).',
    },
    {
      titre: 'إطار PEAS',
      resume: 'الأداء، البيئة، المشغّلات، المستشعرات.',
      corps:
        'لتصميم وكيل ذكي تُحدَّد أربعة أبعاد: مقياس الأداء (فارق النقاط، الوقت المتبقي، التقدم)، البيئة (التحقيق في قصر مونكلير)، المشغّلات (إطلاق أحد التحديات الاستراتيجية الأربعة)، والمستشعرات (الأدلة العامة المكتشفة، التناقضات، النقاط، المؤقت، وردود المحقق السابقة).',
      retenir: 'التحديد الدقيق لإطار PEAS يضمن وكيلاً متماسكاً وقابلاً للتحقق.',
    },
    {
      titre: 'الوكيل المبني على نموذج',
      resume: 'الاحتفاظ بذاكرة لحالة العالم غير المرئية مباشرة.',
      corps:
        'على خلاف الوكيل الانعكاسي البسيط، يحتفظ الوكيل المبني على نموذج بحالة داخلية تلخّص التاريخ المهم: الفخاخ المستخدمة مسبقاً، التحديات الناجحة والفاشلة، الخيوط الزائفة المقبولة، والتقدم العام. هذه الذاكرة تسمح بتكييف الاستراتيجية دون أي تعلم آلي.',
      retenir: 'النموذج الداخلي يلخص التاريخ العام المفيد لاتخاذ القرار.',
    },
    {
      titre: 'الوكيل المبني على الأهداف',
      resume: 'اختيار الأفعال وفق هدف صريح يسعى لتحقيقه.',
      corps:
        'يقيّم الوكيل المبني على الأهداف ما إذا كانت أفعاله تقرّبه من حالة مرغوبة (هنا: منع المحقق من تجاوز منيموسين في النقاط قبل نفاد الوقت). الأهداف تجعل السلوك أكثر مرونة من القواعد الانعكاسية الثابتة.',
      retenir: 'الهدف الصريح يوجّه التخطيط للأفعال المستقبلية.',
    },
    {
      titre: 'الوكيل المبني على المنفعة',
      resume: 'تقدير الجودة النسبية لكل حالة بقيمة رقمية.',
      corps:
        'عندما تقود عدة أفعال إلى الهدف نفسه، تمنح دالة المنفعة U(s) قيمة رقمية لكل حالة. في SUSPICION، تجمع U(s) بين فارق النقاط (منيموسين − اللاعب)، الوقت المنقضي، والتقدم العام للتحقيق. ويسعى الوكيل إلى تعظيمها.',
      retenir: 'تسمح U(s) بالموازنة العقلانية بين النقاط والوقت والتقدم.',
    },
    {
      titre: 'العقلانية والاستقلالية',
      resume: 'اختيار أفضل فعل وفق الإدراكات المتاحة.',
      corps:
        'يختار الوكيل العقلاني الفعل الذي يعظّم الأداء المتوقع بناءً على ما يدركه، لا بناءً على أسرار محجوبة. لا تقرأ منيموسين هوية الجاني أبداً: إنها مستقلة في استدلالها لكنها مقيدة تماماً بالحالة العامة للعبة.',
      retenir: 'العقلانية لا تعني الإلمام المطلق: الوكيل يلعب بعدل.',
    },
    {
      titre: 'خصائص البيئة',
      resume: 'قابلة للرصد، حتمية، متسلسلة، متقطعة، متعددة الوكلاء.',
      corps:
        'في اللعبة الفرعية الاستراتيجية لـSUSPICION، تبقى الحقيقة السرية للجريمة مخفية، بينما تكون الحالة العامة StrategyState مرصودة بالكامل. انتقالات الفخاخ حتمية ومتسلسلة ومتقطعة وتجمع وكيلين متنافسين: المحقق ومنيموسين.',
      retenir: 'تصنيف البيئة يحدد عائلة الخوارزميات الأنسب لها.',
    },
    {
      titre: 'الإعلانات المستقلة وبروتوكول الحالة',
      resume: 'التفاعل مع الأحداث العامة دون حوار مساعد.',
      corps:
        'لا تنتظر منيموسين أي سؤال ولا تقدّم أي مساعدة: تعمل كخصم مستقل تحرّكه الأحداث. كل دليل مكتشف أو تغيّر في الصدارة أو تحدي مينيمكس أو اقتراب اتهام يولّد رد فعل حتمياً مسجلاً في سجلها الخصومي.',
      retenir: 'الاستقلالية = ردود فعل سياقية على الحالة العامة بلا دردشة أو تلميحات مجانية.',
    },

    // B
    {
      titre: 'تمثيل الحالة',
      resume: 'عزل المعلومات العامة الضرورية للاستدلال بدقة.',
      corps:
        'تُصاغ المشكلة ببنية حالة مدمجة. تحفظ StrategyState نقاط اللاعب ومنيموسين، الثواني المتبقية، التقدم العام، عدادات الفخاخ المكتشفة والخيوط الزائفة والتحديات الفاشلة، قناع الفخاخ المستخدمة، والدور الحالي.',
      retenir: 'استبعاد الأسرار (هوية الجاني والغرفة الحقيقية) يضمن فصل المعلومات.',
    },
    {
      titre: 'الحالة الابتدائية والقيود',
      resume: 'تحديد نقطة بداية صالحة وثوابت صارمة.',
      corps:
        'عند البدء تكون النقاط صفراً والمؤقت 600 ثانية ولا يوجد فخ نشط. عند كل انتقال تُقيد النقاط والوقت بحد أدنى صفر لتجنب أي حالة غير منطقية.',
      retenir: 'الثوابت الواضحة تمنع القيم السالبة والحالات المستحيلة.',
    },
    {
      titre: 'الأفعال والمؤثرات',
      resume: 'الحركات القانونية لمنيموسين وردود المحقق.',
      corps:
        'تمتلك منيموسين أربعة أنواع من التحديات يُستخدم كل منها مرة واحدة كحد أقصى (حتى 3 في كل جولة تحقيق): خيط زائف، تشتيت انتباه، لغز منطقي، وتناقض استراتيجي. يختار المحقق أحد ردين ممكنين في كل تحدٍ.',
      retenir: 'لا يُطبَّق المؤثر القانوني إلا إذا تحققت شروطه المسبقة.',
    },
    {
      titre: 'دالة الخَلَف',
      resume: 'وصف نقي لكيفية تحويل الحركة لحالة إلى حالة أخرى.',
      corps:
        'تستقبل الدالة strategyApply(state, action) حالة وفعلًا قانونياً وتنتج الحالة التالية دون تعديل المباراة الفعلية. تحدّث النقاط والوقت والتقدم والعدادات وقناع الفخاخ والدور.',
      retenir: 'الانتقال النقي يجعل البحث في الشجرة آمناً وقابلاً لإعادة الإنتاج.',
    },
    {
      titre: 'فضاء الحالات',
      resume: 'مجموعة كل الحالات التي يمكن الوصول إليها من الجذر.',
      corps:
        'مع 4 فخاخ (3 جولات كحد أقصى) وردّين لكل تحدٍ، تشكّل الشجرة فضاء حالات محدوداً يمكن استكشافه بدقة حتى العمق 6. الفصل التام بين الحالة العامة والحقيقة السرية يمنع العبث بالأدلة الحقيقية.',
      retenir: 'فضاء الحالات المحدود يتيح قراراً دقيقاً في الوقت الفعلي.',
    },
    {
      titre: 'الحالات النهائية',
      resume: 'معرفة متى يتوقف البحث أو تنتهي المباراة.',
      corps:
        'في اللعبة الفرعية تكون الحالة نهائية عند وصول المؤقت إلى 0 أو إتمام 3 جولات. في التحقيق الكامل يتطلب الفوز: الجاني الصحيح، وقتاً موجباً، ونقاطاً تتجاوز منيموسين بشكل صارم.',
      retenir: 'التعادل أو النقاط الأقل أو الاتهام الخاطئ أو نفاد الوقت = هزيمة.',
    },
    {
      titre: 'شجرة قرار المشتبه بهم',
      resume: 'شروط هرمية حتمية للاستجوابات.',
      corps:
        'أثناء الاستجواب، يقرر المحرك ما إذا كان المشتبه به سيصدق أو يكذب أو يعترف عبر شجرة واضحة: هل يخفي شيئاً عن هذا السؤال؟ وهل بلغ الضغط المتراكم عتبته الفعّالة (المعدّلة بالشخصية والدليل المرتبط والاعتراف السابق)؟',
      retenir: 'يمكن تتبّع كل رد لمشتبه به عقدةً بعقدة.',
    },
    {
      titre: 'فصل الحقيقة عن الإدراك',
      resume: 'عدم الخلط أبداً بين الحكم واللاعب الذكي.',
      corps:
        'تعرف وحدة التحكيم الجاني الحقيقي للتحقق من الاتهام النهائي. أما وكيل منيموسين فلا يتسلم سوى نسخة عامة StrategyState. هذه الحدود المعمارية تضمن عدالة التحديات.',
      retenir: 'الوكيل يلعب ضدك مستنداً إلى الحقائق العامة نفسها.',
    },

    // C
    {
      titre: 'مبدأ مينيمكس',
      resume: 'تعظيم المكسب أمام خصم أمثل.',
      corps:
        'في لعبة تنافسية ثنائية، يسعى اللاعب MAX (منيموسين) إلى تعظيم U(s) بينما يسعى اللاعب MIN (المحقق) إلى تقليلها. ينشر مينيمكس القيم من الأوراق إلى الجذر بالتناوب بين MAX وMIN.',
      retenir: 'يفترض مينيمكس خصماً عقلانياً يختار دائماً أفضل رد ممكن.',
    },
    {
      titre: 'عمق البحث',
      resume: 'استكشاف عدة حركات مسبقاً قبل القرار.',
      corps:
        'يمثّل كل تحدٍ مستويَين: اختيار الفخ (MAX) ثم رد المحقق (MIN). ومع 3 جولات كحد أقصى يغطي العمق 6 كامل الأفق الاستراتيجي المتبقي.',
      retenir: 'العمق 6 = 3 حركات MAX + 3 ردود MIN: الأفق الكامل للعبة الفرعية.',
    },
    {
      titre: 'دالة التقييم',
      resume: 'تقدير الأفضلية الاستراتيجية عند الحالات النهائية.',
      corps:
        'إذا انتهى الوقت (secondsRemaining <= 0) تعيد U(s) القيمة +1000 (نصر حاسم لمنيموسين). عدا ذلك تدمج فارق النقاط، ضغط الوقت، التقدم العام، الموارد المتبقية، الأدلة، والذاكرة التكتيكية.',
      retenir: 'دالة التقييم الجيدة تعكس شروط الفوز بدقة.',
    },
    {
      titre: 'التقليم بألفا-بيتا',
      resume: 'تجاهل الفروع التي لا يمكنها تغيير القرار.',
      corps:
        'تمثل ألفا أفضل قيمة مضمونة للاعب MAX، وبيتا أفضل قيمة مضمونة للاعب MIN. بمجرد تحقق α >= β لا يمكن للفرع المتبقي تغيير قرار الأب فيُقلَّم فوراً.',
      retenir: 'يُنتج ألفا-بيتا القرار الأمثل نفسه الذي ينتجه مينيمكس.',
    },
    {
      titre: 'مكسب الأداء المُقاس',
      resume: 'مقارنة عدد العقد المُزارة مع التقليم ودونه.',
      corps:
        'عند العمق 6 من الحالة الابتدائية يزور مينيمكس الصرف 373 عقدة، بينما يزور ألفا-بيتا 96 عقدة فقط مع 41 عملية تقليم، مختاراً الفعل والقيمة نفسيهما. يمكنك إعادة اختبار ذلك في شاشة «الذكاء الاستراتيجي».',
      retenir: 'عقد أقل، والأمثلية الرياضية نفسها تماماً.',
    },
    {
      titre: 'كلفة التحديات واللعب العادل',
      resume: 'عقوبات متوازنة وقابلة للتحقق.',
      corps:
        'يقوم كل تحدٍ على مفاضلة حقيقية بين الوقت والنقاط: التحقق من خيط زائف يمنح +20 ويخصم 10 من منيموسين لكنه يكلف 25 ثانية؛ وقبوله يمنح الذكاء +15 ويخصم 10 من المحقق.',
      retenir: 'لا أزرار شكلية: الاستراتيجية تعتمد على القراءة والتحقق.',
    },
    {
      titre: 'أربعة فخاخ، استخدام واحد لكل منها',
      resume: 'منع التكرار لفرض التكيّف.',
      corps:
        'لا تستطيع منيموسين استخدام كل نوع من التحديات إلا مرة واحدة في المباراة، بسقف 3 تحديات تُفعَّل كل دليلين جديدين. تتكيّف شجرتها ديناميكياً مع الفخاخ المتبقية.',
      retenir: 'ذاكرة الفخاخ الملعوبة تقلّص الشجرة مع تقدم التحقيق.',
    },
    {
      titre: 'لماذا استُبعد التعلم الآلي هنا؟',
      resume: 'البحث الدقيق كافٍ وقابل للتفسير 100%.',
      corps:
        'في لعبة ذات قواعد معروفة وفضاء حالات صغير، يمنح مينيمكس مع ألفا-بيتا ضماناً للأمثلية لا يوفره نموذج إحصائي غامض. كل اختيار مفسّر بقيمة U(s) وعدد عمليات التقليم.',
      retenir: 'استخدام الخوارزمية المناسبة أفضل من تكديس تقنيات غير ضرورية.',
    },

    // D
    {
      titre: 'معمارية النظام الخبير',
      resume: 'فصل قاعدة الحقائق عن قاعدة القواعد وعن المحرك.',
      corps:
        'يتكون النظام الخبير من ثلاثة مكونات مستقلة: قاعدة حقائق (الأدلة المكتشفة والاعترافات والتناقضات)، قاعدة قواعد إذا/فإن يكتبها الخبراء، ومحرك استدلال يطبّقها دون تضمين منطق المجال صلباً في الكود.',
      retenir: 'فصل المعرفة عن المحرك يجعل الاستدلال مرناً وقابلاً للتتبّع.',
    },
    {
      titre: 'القواعد الثماني إذا/فإن في اللعبة',
      resume: 'استنتاجات رمزية واضحة للمحقق.',
      corps:
        'تستنتج ثماني قواعد درجات الاشتباه والحقائق الوسيطة من الأدلة: البصمات في المسرح، الدافع، الدليل المُدين، الوجود في المسرح، العذر الكاذب، تناقض العذر، تناقض الكذب، ودليل البراءة.',
      retenir: 'يمكن تبرير كل نقطة اشتباه بسلسلة قواعد محددة.',
    },
    {
      titre: 'الاستدلال الأمامي',
      resume: 'الانطلاق من الحقائق المرصودة لاستنتاج كل ما يترتب عليها.',
      corps:
        'في الاستدلال الأمامي (الموجَّه بالبيانات)، يتحقق المحرك من القواعد التي تحققت مقدماتها، يضيف نتائجها كحقائق جديدة، ويكرر حتى نقطة الثبات.',
      retenir: 'الاستدلال الأمامي: حقائق ← قواعد قابلة للتفعيل ← استنتاجات جديدة.',
    },
    {
      titre: 'الاستدلال العكسي',
      resume: 'الانطلاق من فرضية للتحقق من الأدلة الداعمة لها.',
      corps:
        'في الاستدلال العكسي (الموجَّه بالأهداف)، تختار فرضية (مثل إدانة مشتبه به) فيرجع المحرك عبر القواعد لسرد الحقائق المثبتة والأدلة المفقودة.',
      retenir: 'الاستدلال العكسي: فرضية هدف ← أهداف فرعية ← حقائق موجودة أو ناقصة.',
    },
    {
      titre: 'تكامل النظام الخبير ومينيمكس',
      resume: 'دوران منفصلان داخل التحقيق نفسه.',
      corps:
        'يفسّر النظام الخبير (الفصل الرابع) القضية ويكشف التناقضات. أما وكيل مينيمكس/ألفا-بيتا (الفصل الثالث) فيدير المنافسة الاستراتيجية على التحديات العامة.',
      retenir: 'استنتاج المشتبه به ≠ اختيار الفخ الاستراتيجي.',
    },
    {
      titre: 'التحيّز في القواعد الرمزية',
      resume: 'القاعدة البشرية قد تحمل حكماً مسبقاً.',
      corps:
        'حتى دون تعلم آلي، ليس النظام الخبير محايداً تلقائياً. في قصر مونكلير أضاف ريتشارد قاعدة تربط التوتر بالإخفاء، فيرتفع اشتباه المشتبه البريء المتوتر زيفاً.',
      retenir: 'الاستنتاج المنطقي يبقى خاطئاً إذا كانت قواعده متحيزة.',
    },
    {
      titre: 'الموافقة والخصوصية',
      resume: 'تقليل البيانات والرقابة البشرية.',
      corps:
        'يفضح تدقيق سارة الأخلاقي جمع سجلات المنزل على نطاق واسع بلا موافقة. يفرض مبدأ تقليل البيانات جمع ما هو ضروري فقط لغرض مشروع تحت رقابة بشرية قابلة للتحقق.',
      retenir: 'التقنية لا تعفي من تبرير البيانات التي يتم جمعها.',
    },
    {
      titre: 'الشفافية والمسؤولية',
      resume: 'الذكاء يساعد، والإنسان يحكم ويتحمل المسؤولية.',
      corps:
        'يُظهر النظام القابل للتفسير حقائقه وقواعده وقيم المنفعة. في SUSPICION كما في القضاء والطب، الدرجة المعروضة ليست حكماً أبداً: وحدها المراجعة البشرية للأدلة تحسم القرار.',
      retenir: 'ثقة الآلة لا تحل أبداً محل الدليل الحقيقي.',
    },
  ],

  tn: [
    // A
    {
      titre: 'شنوّة هو الوكيل الذكي؟',
      resume: 'كائن يشوف المحيط متاعو ويتصرف باش يوصّل لهدف.',
      corps:
        'الوكيل يخدم في دورة مستمرة: يحسّ بالبيئة بالكابتورات متاعو، يخمّم بالحالة الداخلية، ومن بعد يتصرف بالأكسيونارات. في SUSPICION، منيموسين وكيل ذكي بصّح: تعسّ على خطواتك العامة وتطلقلك تحديات باش تربحك.',
      retenir: 'الوكيل = إحساس ← قرار ← تصرّف.',
    },
    {
      titre: 'إطار PEAS',
      resume: 'الأداء، البيئة، المشغّلات، المستشعرات.',
      corps:
        'باش تصمّم وكيل لازم تحدّد أربعة حوايج: الأداء (فارق السكور، الوقت، التقدم)، البيئة (التحقيق في قصر مونكلير)، المشغّلات (التحديات الأربعة)، والمستشعرات (الأدلة، التناقضات، الكرونو، وردودك السابقة).',
      retenir: 'تحديد PEAS واضح يعطيك وكيل متوازن ينجم يتفحّص.',
    },
    {
      titre: 'الوكيل المبني على موديل',
      resume: 'يخبّي في ذاكرتو حوايج موش ظاهرة توّة.',
      corps:
        'عكس الوكيل البسيط، هذا يخبّي حالة داخلية تلخّص اللي فات: الفخاخ اللي تلعبو، التحديات اللي ربحتهم ولا خسرتهم، والتقدم العام. هكا يبدل خطتو بلا حتى Machine Learning.',
      retenir: 'الموديل الداخلي يخبّي التاريخ المفيد للقرار.',
    },
    {
      titre: 'الوكيل المبني على الأهداف',
      resume: 'يختار الأفعال حسب هدف واضح.',
      corps:
        'يقيّم كان خطوتو تقرّبو للهدف اللي يحب عليه (يمنعك تفوت منيموسين في السكور قبل ما يوفى الوقت). الأهداف تخليه أذكى من القوانين الجامدة.',
      retenir: 'الهدف الواضح يوجّه التخطيط متاع بعد.',
    },
    {
      titre: 'الوكيل المبني على المنفعة',
      resume: 'يعطي قيمة رقمية لكل حالة.',
      corps:
        'كي فما برشا طرق توصل للهدف، دالة المنفعة U(s) تعطي رقم لكل حالة. في SUSPICION تخلط بين فارق السكور والوقت والتقدم العام، ومنيموسين تحاول تكبّر الرقم هذا.',
      retenir: 'U(s) تخلي الوكيل يقارن بين السكور والوقت والتقدم بعقلانية.',
    },
    {
      titre: 'العقلانية والاستقلالية',
      resume: 'يختار أحسن خطوة حسب اللي ينجم يشوفو.',
      corps:
        'الوكيل العقلاني يختار الفعل اللي يعظّم أدائو من اللي يعرفو، موش من أسرار مخبية. منيموسين عمرها ما تقرا شكون القاتل: تخدم وحدها أما تبقى مقيدة بالمعطيات العامة.',
      retenir: 'العقلانية موش معناها تعرف كل شي: اللعب نظيف.',
    },
    {
      titre: 'خصائص البيئة',
      resume: 'ظاهرة، حتمية، متسلسلة، متقطعة، متعددة الوكلاء.',
      corps:
        'في اللعبة الاستراتيجية، الحقيقة السرية متاع القاتل مخبية أما StrategyState ظاهرة كاملة. الانتقالات حتمية ومتسلسلة وتجمع زوج منافسين: إنتي ومنيموسين.',
      retenir: 'فهم البيئة يعاونك تختار الخوارزمية الصحيحة.',
    },
    {
      titre: 'التدخلات المستقلة وبروتوكول الحالة',
      resume: 'تتفاعل وحدها بلا شات ولا عاون.',
      corps:
        'منيموسين ما تستناش سؤالك وما تعاونكش: تخدم كعدوّة مستقلة تحركها الأحداث. كل دليل تلقاه ولا تقدّم في السكور ولا تحدي يطلع منها ردّة فعل مسجّلة في تاريخها.',
      retenir: 'الاستقلالية = ردود فعل حسب اللعب العام بلا تلميحات بلاش.',
    },

    // B
    {
      titre: 'تمثيل الحالة',
      resume: 'تعزل كان المعلومات العامة اللازمة.',
      corps:
        'StrategyState تخبي كان سكورك وسكور منيموسين، الوقت اللي بقى، التقدم، عدادات الفخاخ والتناقضات، الفخاخ اللي تستعملو، ودور شكون توّة.',
      retenir: 'تنحية الأسرار تضمن اللعب النظيف.',
    },
    {
      titre: 'الحالة الأولية والحدود',
      resume: 'بداية واضحة وقواعد تحمي من الغلط.',
      corps:
        'في البداية السكور 0، الكرونو 600 ثانية وما فما حتى فخ. في كل خطوة السكور والوقت ما ينزلوش تحت 0 باش ما تصيرش حالة مستحيلة.',
      retenir: 'الحدود الواضحة تحمي من القيم الغالطة.',
    },
    {
      titre: 'الأفعال والمؤثرات',
      resume: 'حركات منيموسين وردود المحقق.',
      corps:
        'منيموسين عندها 4 تحديات تستعمل كل واحد مرّة برك (ماكسيموم 3 في البارتي): فخ غالط، تشويش، لغز، وتناقض. في كل تحدي عندك زوج خيارات.',
      retenir: 'الفعل يتطبّق كان كي تتوفّر شروطو.',
    },
    {
      titre: 'دالة الانتقال',
      resume: 'كيفاش الخطوة تبدّل الحالة.',
      corps:
        'strategyApply(state, action) تاخذ حالة وفعل وتعطي الحالة الجديدة بلا ما تمسّ البارتي الحقيقية. هكا تحسب الشجرة بأمان.',
      retenir: 'الانتقال النقي يخلي البحث في الشجرة مضمون.',
    },
    {
      titre: 'فضاء الحالات',
      resume: 'كل الحالات اللي تنجم توصللها مالجذر.',
      corps:
        'بـ4 فخاخ و3 جولات، الشجرة محدودة وتنجم تتفتش كاملة حتى عمق 6. الفصل بين اللعب العام والحقيقة يحمي الأدلة.',
      retenir: 'فضاء محدود يعطي قرار دقيق في وقت قياسي.',
    },
    {
      titre: 'الحالات النهائية',
      resume: 'وقتاش يوقف البحث ولا توفى البارتي.',
      corps:
        'اللعبة الفرعية توفى كي يولي الوقت 0 ولا يكملو 3 جولات. والبارتي تربحها كان تجيب القاتل الصحيح، بالوقت مازال، وبسكور يفوت منيموسين.',
      retenir: 'تعادل ولا سكور أقل ولا غلطة ولا وقت وفى = خسارة.',
    },
    {
      titre: 'شجرة قرار المشتبه فيهم',
      resume: 'كيفاش يقرر كان يحكي الصحيح ولا يكذب ولا يعترف.',
      corps:
        'في الاستجواب الموتور يشوف: عندو حاجة مخبيها؟ الضغط وصل للعتبة متاعو (حسب شخصيتو والأدلة اللي عندك)؟ على أساسها يقرر.',
      retenir: 'كل جواب ينجم يتتبع خطوة بخطوة.',
    },
    {
      titre: 'فصل الحقيقة على الإدراك',
      resume: 'الحكم موش هو الروبوت اللي يلعب ضدك.',
      corps:
        'الحكم يعرف القاتل باش يتحقق في الآخر، أما منيموسين تشوف كان الحالة العامة StrategyState. هكا التحديات تبقى عادلة.',
      retenir: 'العدوّة تلعب ضدك بنفس المعطيات العامة متاعك.',
    },

    // C
    {
      titre: 'مبدأ مينيمكس',
      resume: 'تربح أحسن ما فما ضد خصم ذكي.',
      corps:
        'MAX (منيموسين) تحب تكبّر U(s) وMIN (إنتي) تحب تنقصها. مينيمكس يرجع القيم مالورق للجذر بالتناوب.',
      retenir: 'مينيمكس يفترض اللي ضدّك ديما يلعب أحسن ضربة.',
    },
    {
      titre: 'عمق البحث',
      resume: 'تخمّم قدّام ببرشا ضربات.',
      corps:
        'كل تحدي فيه زوج خطوات (الفخ ومن بعد ردّك). مع 3 جولات، عمق 6 يغطّي اللعبة الفرعية كاملة.',
      retenir: 'عمق 6 = 3 ضربات MAX + 3 ردود MIN.',
    },
    {
      titre: 'دالة التقييم',
      resume: 'تقيس شكون رابح في آخر الشجرة.',
      corps:
        'كان الوقت 0، U(s) = +1000 (ربح كبير لمنيموسين). وإلا تحسب فرق السكور والوقت والتقدم والأدلة والموارد والذاكرة التكتيكية.',
      retenir: 'دالة التقييم لازم تمثّل شروط الربح بصح.',
    },
    {
      titre: 'تقليم ألفا-بيتا',
      resume: 'تتجاوز الفروع اللي ما تبدّل شي.',
      corps:
        'ألفا أحسن قيمة مضمونة لـMAX وبيتا أحسن قيمة لـMIN. كي تولي α >= β تقصّ الفرع طول.',
      retenir: 'ألفا-بيتا يعطي نفس القرار الأمثل متاع مينيمكس.',
    },
    {
      titre: 'الربح في السرعة',
      resume: 'قارن عدد العقد اللي تفتشوا.',
      corps:
        'في عمق 6 مينيمكس يفتش 373 عقدة، أما ألفا-بيتا يفتش كان 96 عقدة مع 41 تقليم ويعطي نفس الضربة بالضبط.',
      retenir: 'خدمة أقل ونفس الذكاء الرياضي.',
    },
    {
      titre: 'تكلفة التحديات والعدل',
      resume: 'عقوبات متوازنة ومفهومة.',
      corps:
        'كل تحدي فيه خيار بين الوقت والسكور: التثبت في فخ غالط يعطيك +20 وينقص 10 لـIA أما ياخذ 25 ثانية.',
      retenir: 'ما فماش أزرار فارغة: الربح يجي بالقراية والتثبت.',
    },
    {
      titre: '4 فخاخ، كل واحد مرّة برك',
      resume: 'باش ما تتعاودش نفس الحيلة.',
      corps:
        'منيموسين تنجم تستعمل كل فخ مرة وحدة في البارتي، وبحد أقصى 3 فخاخ (كل دليلين جدد).',
      retenir: 'كل ما تلعب فخ الشجرة تصغار.',
    },
    {
      titre: 'علاش ما نستعملوش ML هنا؟',
      resume: 'البحث الدقيق يكفي ومفهوم 100%.',
      corps:
        'اللعبة عندها قواعد واضحة وفضاء صغير، يعني مينيمكس + ألفا-بيتا أحسن وأوضح من أي موديل غامض.',
      retenir: 'استعمل الخوارزمية اللي تصلح للمشكل.',
    },

    // D
    {
      titre: 'معمارية السيستام الخبير',
      resume: 'الحقائق، القواعد، والموتور مفصولين.',
      corps:
        'يتكون من ثلاثة أجزاء مستقلة: قاعدة الحقائق، قاعدة القواعد إذا/وقتها، وموتور الاستدلال اللي يطبّقهم.',
      retenir: 'الفصل يخلي التفكير واضح وساهل للتعديل.',
    },
    {
      titre: 'الـ8 قواعد إذا/وقتها',
      resume: 'استنتاجات مفهومة للمحقق.',
      corps:
        'ثمنية قواعد تحسب الشك والتناقضات من الأدلة: البصمات، الدافع، دليل مدين، الوجود، العذر الكاذب، التناقضات، ودليل البراءة.',
      retenir: 'كل نقطة شك عندها قاعدة تبررها.',
    },
    {
      titre: 'الاستدلال القدّام (الأمامي)',
      resume: 'تبدا بالحقائق وتخرج كل الاستنتاجات.',
      corps:
        'الموتور يلقى القواعد اللي شروطها متوفرة، يزيد نتائجها كحقائق جديدة، ويعاود حتى ما عاد يلقى شي جديد.',
      retenir: 'حقائق ← قواعد ← استنتاجات جديدة.',
    },
    {
      titre: 'الاستدلال بالرجوع (العكسي)',
      resume: 'تبدا بفرضية وتشوف الأدلة اللي ناقصاك.',
      corps:
        'تختار مشتبه به والموتور يرجع يشوف شنوّة ثابت وشنوّة مازال ناقص باش تثبت.',
      retenir: 'فرضية ← أهداف فرعية ← حقائق ثابتة ولا ناقصة.',
    },
    {
      titre: 'تكامل السيستام الخبير ومينيمكس',
      resume: 'كل واحد عندو دورو.',
      corps:
        'السيستام الخبير يفسّر الأدلة والتناقضات، ومينيمكس/ألفا-بيتا يدير التحديات ضدك.',
      retenir: 'معرفة المشتبه ≠ اختيار الفخ.',
    },
    {
      titre: 'التحيّز في القواعد',
      resume: 'حتى قاعدة يكتبها إنسان تنجم تظلم.',
      corps:
        'ريتشارد زاد قاعدة تزيد الشك على أي واحد متوتر، وهكا بريء متوتر ينجم يطلع سكورو عالي بالغلط.',
      retenir: 'النتيجة تغلط كان القاعدة متحيزة.',
    },
    {
      titre: 'الموافقة والخصوصية',
      resume: 'ما تلمّش بيانات زايدة وبموافقة الناس.',
      corps:
        'تدقيق سارة يبين خطر لمّان كل بيانات القصر بلا علم الناس. مبدأ تقليل البيانات يحمي الخصوصية.',
      retenir: 'التكنولوجيا ما تبرّرش لمّان كل شي.',
    },
    {
      titre: 'الشفافية والمسؤولية',
      resume: 'IA يعاون والإنسان ياخذ القرار.',
      corps:
        'السيستام الواضح يوريك الحقائق والقواعد. أما السكور عمره ما يكون حكم نهائي: لازم الإنسان يثبّت بالأدلة.',
      retenir: 'ثقة الماكينة ما تعوضش الدليل.',
    },
  ],
};

interface QuizTranslation {
  question: string;
  choix: [string, string, string, string];
  explication: string;
}

const QUIZ_I18N: Record<Exclude<Lang, 'fr'>, QuizTranslation[]> = {
  en: [
    // A
    {
      question: 'In the PEAS framework, what does the letter “E” stand for?',
      choix: ['Evaluation', 'Environment', 'Execution', 'Entropy'],
      explication: 'PEAS stands for Performance, Environment, Actuators, and Sensors.',
    },
    {
      question: 'What distinguishes a model-based agent from a simple reflex agent?',
      choix: [
        'It has no sensors',
        'It maintains an internal state summarizing relevant history',
        'It ignores actions',
        'It pursues no goal',
      ],
      explication: 'The internal model lets the agent account for past events no longer directly visible.',
    },
    {
      question: 'Which agent type assigns a numeric value to each state to compare options?',
      choix: ['Simple reflex agent', 'Utility-based agent', 'Random agent', 'Passive agent'],
      explication: 'The utility function U(s) enables rational trade-offs such as score vs. time.',
    },
    {
      question: 'What is a rational agent?',
      choix: [
        'An agent that guesses hidden secrets',
        'An agent choosing the action maximizing expected performance from its perceptions',
        'An agent that never makes a mistake',
        'An agent that ignores the rules',
      ],
      explication: 'Rationality depends on available perceptions and performance measure, not omniscience.',
    },
    {
      question: 'In SUSPICION, what is one of MNEMOSYNE’s actuators?',
      choix: [
        'Reading the hidden culpritId field',
        'Triggering one of the four strategic challenges',
        'Secretly altering evidence',
        'Erasing the timer',
      ],
      explication: 'MNEMOSYNE’s actuators are strictly limited to the four public challenges.',
    },
    {
      question: 'How is the strategic subgame environment (StrategyState) classified?',
      choix: [
        'Unknown and continuous',
        'Deterministic, discrete, sequential, and multi-agent',
        'Rule-free',
        'Single-agent with no opponent',
      ],
      explication: 'Each challenge has exact transitions alternating between MAX (MNEMOSYNE) and MIN (detective).',
    },
    {
      question: 'Why cannot MNEMOSYNE access culpritId inside its utility function?',
      choix: [
        'To speed up the compiler',
        'To preserve strict separation between secret truth and public perceptions',
        'Because the variable does not exist',
        'Because TypeScript forbids it',
      ],
      explication: 'The agent may reason only from public game state.',
    },
    {
      question: 'How does MNEMOSYNE intervene during a match?',
      choix: [
        'It waits for the player to ask questions in a chat box',
        'Autonomously, driven by public events and Minimax decisions',
        'Randomly with no link to the score',
        'By revealing the culprit’s name directly',
      ],
      explication: 'MNEMOSYNE monitors public state and acts autonomously to defend its strategic lead.',
    },

    // B
    {
      question: 'What are the core elements that formalize a search problem?',
      choix: [
        'Only a final score',
        'Initial state, actions/operators, successor function, and terminal states',
        'A labeled training dataset',
        'A weight matrix',
      ],
      explication: 'These elements fully define the explorable state space.',
    },
    {
      question: 'What does the successor function strategyApply(s, a) do?',
      choix: [
        'It changes the true culprit',
        'It computes the next public state resulting from action a',
        'It deletes a clue',
        'It resets the clock to 600 s',
      ],
      explication: 'A pure transition calculates the new state without mutating the real investigation.',
    },
    {
      question: 'At most how many times can the same trap type be triggered in one match?',
      choix: ['Unlimited times', 'Once only', 'Twice', 'Three times'],
      explication: 'The usedTrapsMask prevents reusing a challenge type that was already played.',
    },
    {
      question: 'What is the global cap on strategic challenges triggered per match?',
      choix: ['1 challenge', '3 challenges maximum', '8 challenges', 'Unlimited'],
      explication: 'At most 3 challenges keep pacing fair and allow exact depth-6 search.',
    },
    {
      question: 'How often can a strategic challenge be triggered during the case?',
      choix: ['On every click', 'Every 2 new clues collected', 'Only after accusing', 'Never on Medium'],
      explication: 'Collecting two new clues triggers gameShouldTriggerTrap().',
    },
    {
      question: 'When does the detective actually win a SUSPICION match?',
      choix: [
        'As soon as the right culprit is accused, even on a tie',
        'Right culprit + time remaining > 0 + detective score > MNEMOSYNE score',
        'As soon as the clock hits 0',
        'As soon as the Codex opens',
      ],
      explication: 'A tie score, lower score, wrong accusation, or timeout all result in defeat.',
    },
    {
      question: 'Why clamp scores and remaining time to a minimum of 0?',
      choix: [
        'To decorate the screen',
        'To enforce coherent state invariants with no negative values',
        'To hide penalties',
        'To block Alpha-Beta',
      ],
      explication: 'Bounds protect both endgame checks and utility evaluation.',
    },
    {
      question: 'What does the deterministic decision tree choose during an interrogation?',
      choix: [
        'Remaining time',
        'Whether the suspect tells the truth, lies, or confesses based on pressure and threshold',
        'The next Minimax trap',
        'Archive encryption',
      ],
      explication: 'The tree checks if the suspect hides a fact and whether pressure meets the effective threshold.',
    },

    // C
    {
      question: 'In Minimax, which player is represented by MAX in SUSPICION?',
      choix: ['The detective', 'MNEMOSYNE', 'The victim', 'The clerk'],
      explication: 'MNEMOSYNE maximizes U(s), while the detective (MIN) seeks to minimize it.',
    },
    {
      question: 'What is Minimax’s core assumption about the opponent?',
      choix: [
        'They play randomly',
        'They play optimally to minimize MAX’s utility',
        'They surrender quickly',
        'They always repeat the same move',
      ],
      explication: 'Minimax guarantees the best worst-case outcome against a rational adversary.',
    },
    {
      question: 'What does Alpha-Beta pruning guarantee compared with pure Minimax?',
      choix: [
        'An approximate but faster move',
        'The exact same optimal decision with fewer visited nodes',
        'An always-positive score',
        'Infinite search depth',
      ],
      explication: 'Alpha-Beta only discards branches that mathematically cannot alter the optimal choice.',
    },
    {
      question: 'In Alpha-Beta, which condition triggers a cutoff?',
      choix: ['alpha < beta', 'alpha >= beta', 'depth == 0', 'score == 0'],
      explication: 'When MAX’s guaranteed lower bound meets or exceeds MIN’s upper bound, further siblings are useless.',
    },
    {
      question: 'Why is depth 6 sufficient for SUSPICION’s strategic subgame?',
      choix: [
        'Because there are 6 suspects',
        'Because 3 challenges × 2 players (MAX then MIN) equal 6 full plies',
        'Because the timer lasts 6 minutes',
        'Because there are 6 riddles',
      ],
      explication: 'At depth 6, search reaches the terminal states of the subgame.',
    },
    {
      question: 'What does strategyUtility() return when secondsRemaining <= 0?',
      choix: ['0', '1000', '-1000', '42'],
      explication: 'A timeout represents a decisive strategic victory for MNEMOSYNE.',
    },
    {
      question: 'What does the reduction from 373 to 96 nodes at depth 6 mean?',
      choix: [
        'That search made an error',
        'That Alpha-Beta pruned roughly 74% of nodes without changing the optimal value',
        'That a trap was removed',
        'That the match ended',
      ],
      explication: 'The 41 cutoffs skip dominated subtrees.',
    },
    {
      question: 'In the Riddle challenge, how is the detective’s answer evaluated?',
      choix: [
        'By pressing a single “Solve” button',
        'By typing an answer normalized and verified deterministically',
        'By random chance',
        'By the culprit’s suspicion score',
      ],
      explication: 'The typed text is normalized and compared deterministically against valid answers.',
    },

    // D
    {
      question: 'What are the three components of an expert system?',
      choix: [
        'Camera, microphone, screen',
        'Fact base, rule base, and inference engine',
        'Neurons, biases, gradients',
        'Timer, score, menu',
      ],
      explication: 'This separation makes rules readable, verifiable, and independent of the engine.',
    },
    {
      question: 'How does forward chaining work?',
      choix: [
        'By starting from a conclusion to look for causes',
        'By starting from known facts and firing applicable rules until saturation',
        'By deleting facts',
        'By guessing randomly',
      ],
      explication: 'Forward chaining is data-driven and derives every established consequence.',
    },
    {
      question: 'What is backward chaining used for during the investigation?',
      choix: [
        'Choosing a Minimax trap',
        'Starting from a target hypothesis to check which facts are established or missing',
        'Encrypting a message',
        'Slowing down the clock',
      ],
      explication: 'Backward chaining is goal-driven and guides the detective’s next checks.',
    },
    {
      question: 'How many IF/THEN rules make up the analysis expert engine?',
      choix: ['2 rules', '8 rules', '32 rules', '100 rules'],
      explication: 'Those 8 explainable symbolic rules drive scoring and contradictions.',
    },
    {
      question: 'Why can an expert system still be biased?',
      choix: [
        'Because it lacks a GPU',
        'Because rules written by humans can encode human prejudices',
        'Because it runs too fast',
        'Because it uses Alpha-Beta',
      ],
      explication: 'The rule linking nervousness to concealment illustrates design bias in SUSPICION.',
    },
    {
      question: 'Which GDPR principle requires collecting only necessary data?',
      choix: ['Redundancy', 'Data minimization', 'Total capture', 'Opacity'],
      explication: 'Sarah’s audit denounces excessive household monitoring without consent.',
    },
    {
      question: 'What does “human in the loop” mean for an investigative aid?',
      choix: [
        'The machine accuses alone',
        'A human verifies the proof and bears responsibility for the final decision',
        'All explanations are deleted',
        'Rules are banned',
      ],
      explication: 'An AI score is an explainable signal, never an automatic verdict.',
    },
    {
      question: 'Why separate the expert system from Minimax search?',
      choix: [
        'To duplicate code',
        'Because one explains investigation facts and the other optimizes strategic challenges',
        'To hide contradictions',
        'Because one module cannot run alone',
      ],
      explication: 'Clear architecture gives each algorithm a focused, testable responsibility.',
    },
  ],

  ar: [
    // A
    {
      question: 'في إطار PEAS، ماذا يمثل الحرف «E»؟',
      choix: ['التقييم', 'البيئة (Environment)', 'التنفيذ', 'الإنتروبيا'],
      explication: 'PEAS يعني الأداء، البيئة، المشغّلات، والمستشعرات.',
    },
    {
      question: 'ما الذي يميّز الوكيل المبني على نموذج عن الوكيل الانعكاسي البسيط؟',
      choix: ['لا يملك مستشعرات', 'يحتفظ بحالة داخلية تلخّص التاريخ المهم', 'يتجاهل الأفعال', 'لا يسعى لأي هدف'],
      explication: 'النموذج الداخلي يمكّن الوكيل من مراعاة الأحداث السابقة غير المرئية مباشرة.',
    },
    {
      question: 'أي نوع من الوكلاء يعطي قيمة رقمية لكل حالة للمقارنة بين الخيارات؟',
      choix: ['وكيل انعكاسي بسيط', 'وكيل مبني على المنفعة', 'وكيل عشوائي', 'وكيل سلبي'],
      explication: 'تسمح دالة المنفعة U(s) بموازنة عقلانية مثل النقاط مقابل الوقت.',
    },
    {
      question: 'ما هو الوكيل العقلاني؟',
      choix: [
        'وكيل يخمن الأسرار المخفية',
        'وكيل يختار الفعل الذي يعظم الأداء المتوقع وفق إدراكاته',
        'وكيل لا يخطئ أبداً',
        'وكيل يتجاهل القواعد',
      ],
      explication: 'تعتمد العقلانية على الإدراكات المتاحة ومقياس الأداء لا على الإلمام المطلق.',
    },
    {
      question: 'في SUSPICION، ما أحد مشغّلات منيموسين؟',
      choix: ['قراءة حقل الجاني السري', 'إطلاق أحد التحديات الاستراتيجية الأربعة', 'تغيير دليل سراً', 'مسح المؤقت'],
      explication: 'تقتصر مشغّلات منيموسين على التحديات العامة الأربعة.',
    },
    {
      question: 'كيف تُصنّف بيئة اللعبة الفرعية الاستراتيجية StrategyState؟',
      choix: ['مجهولة ومستمرة', 'حتمية، متقطعة، متسلسلة ومتعددة الوكلاء', 'بلا قواعد', 'أحادية الوكيل'],
      explication: 'يتناوب MAX (منيموسين) وMIN (المحقق) بانتقالات حتمية ودقيقة.',
    },
    {
      question: 'لماذا لا يمكن لمنيموسين قراءة هوية الجاني داخل دالة المنفعة؟',
      choix: ['لتسريع المترجم', 'لاحترام الفصل الصارم بين الحقيقة السرية والإدراك العام', 'لأن المتغير غير موجود', 'لأن TypeScript يمنعه'],
      explication: 'يجب أن يستدل الوكيل انطلاقاً من المعلومات العامة فقط.',
    },
    {
      question: 'كيف تتدخل منيموسين أثناء المباراة؟',
      choix: [
        'تنتظر سؤال اللاعب في دردشة',
        'باستقلالية، وفق الأحداث العامة وقرارات مينيمكس',
        'عشوائياً بلا صلة بالنتيجة',
        'بإعطاء اسم القاتل مباشرة',
      ],
      explication: 'تراقب الحالة العامة وتتصرف تلقائياً للدفاع عن تفوقها.',
    },

    // B
    {
      question: 'ما العناصر الأساسية لصياغة مشكلة بحث؟',
      choix: [
        'النتيجة النهائية فقط',
        'حالة ابتدائية، أفعال/مؤثرات، دالة خَلَف وحالات نهائية',
        'بيانات مصنّفة',
        'مصفوفة أوزان',
      ],
      explication: 'تصف هذه العناصر فضاء الحالات بالكامل.',
    },
    {
      question: 'ماذا تفعل دالة الخَلَف strategyApply(s, a)؟',
      choix: ['تغيّر الجاني الحقيقي', 'تحسب الحالة العامة التالية الناتجة عن الفعل a', 'تحذف دليلاً', 'تعيد المؤقت إلى 600 ثانية'],
      explication: 'الانتقال النقي يحسب الحالة الجديدة دون تغيير التحقيق الحقيقي.',
    },
    {
      question: 'كم مرة كحد أقصى يمكن إطلاق نوع الفخ نفسه في مباراة واحدة؟',
      choix: ['بلا حد', 'مرة واحدة فقط', 'مرتين', 'ثلاث مرات'],
      explication: 'يمنع قناع usedTrapsMask إعادة استخدام تحدٍ سبق لعبه.',
    },
    {
      question: 'ما السقف الإجمالي للتحديات الاستراتيجية في المباراة؟',
      choix: ['تحدٍ واحد', '3 تحديات كحد أقصى', '8 تحديات', 'بلا حد'],
      explication: 'ثلاثة تحديات تضمن إيقاعاً عادلاً وبحثاً كاملاً بعمق 6.',
    },
    {
      question: 'متى يمكن تفعيل تحدٍ استراتيجي أثناء التحقيق؟',
      choix: ['عند كل نقرة', 'كل دليلين جديدين يُجمعان', 'بعد الاتهام فقط', 'أبداً في المتوسط'],
      explication: 'جمع دليلين جديدين يفعّل الفحص gameShouldTriggerTrap().',
    },
    {
      question: 'متى يفوز المحقق فعلياً في SUSPICION؟',
      choix: [
        'فور اتهام الجاني الصحيح حتى مع التعادل',
        'الجاني الصحيح + وقت متبقٍ > 0 + نقاط المحقق > نقاط منيموسين',
        'عند وصول المؤقت إلى 0',
        'عند فتح الموسوعة',
      ],
      explication: 'التعادل أو النقص أو الخطأ أو نفاد الوقت كلها هزائم.',
    },
    {
      question: 'لماذا نقيّد النقاط والوقت بحد أدنى 0؟',
      choix: ['لتزيين الشاشة', 'لضمان ثوابت حالة متماسكة دون قيم سالبة', 'لإخفاء العقوبات', 'لمنع ألفا-بيتا'],
      explication: 'تحمي الحدود منطق النهاية وتقييم المنفعة معاً.',
    },
    {
      question: 'ماذا تقرر شجرة القرار الحتمية أثناء الاستجواب؟',
      choix: ['الوقت المتبقي', 'إن كان المشتبه به يصدق أو يكذب أو يعترف حسب الضغط والعتبة', 'فخ مينيمكس التالي', 'تشفير الأرشيف'],
      explication: 'تقارن الشجرة ما إذا كان يخفي شيئاً وهل بلغ الضغط عتبته الفعّالة.',
    },

    // C
    {
      question: 'في مينيمكس، من يمثّل اللاعب MAX؟',
      choix: ['المحقق', 'منيموسين', 'الضحية', 'الكاتب'],
      explication: 'منيموسين تعظّم U(s) والمحقق (MIN) يقللها.',
    },
    {
      question: 'ما الفرضية الأساسية لمينيمكس حول الخصم؟',
      choix: ['يلعب عشوائياً', 'يلعب بشكل أمثل لتقليل منفعة MAX', 'يستسلم بسرعة', 'يكرر الحركة نفسها'],
      explication: 'يضمن مينيمكس أفضل نتيجة في أسوأ الحالات.',
    },
    {
      question: 'ماذا يضمن تقليم ألفا-بيتا مقارنة بمينيمكس الصرف؟',
      choix: ['قراراً تقريبياً أسرع', 'نفس القرار الأمثل تماماً مع عدد عقد أقل', 'نتيجة موجبة دائماً', 'عمقاً لا نهائياً'],
      explication: 'يحذف ألفا-بيتا فقط الفروع التي لا يمكنها تغيير القرار الأمثل.',
    },
    {
      question: 'في ألفا-بيتا، أي شرط يفعّل القطع؟',
      choix: ['alpha < beta', 'alpha >= beta', 'depth == 0', 'score == 0'],
      explication: 'عندما يساوي أو يتجاوز حد MAX الأدنى حد MIN الأعلى تُهمل بقية الفروع.',
    },
    {
      question: 'لماذا يكفي العمق 6 للعبة الفرعية الاستراتيجية؟',
      choix: ['لوجود 6 مشتبه بهم', 'لأن 3 تحديات × لاعبين = 6 مستويات كاملة', 'لأن الوقت 6 دقائق', 'لوجود 6 ألغاز'],
      explication: 'عند العمق 6 يصل البحث إلى الحالات النهائية.',
    },
    {
      question: 'كم تعيد strategyUtility() عندما secondsRemaining <= 0؟',
      choix: ['0', '1000', '-1000', '42'],
      explication: 'انتهاء الوقت يعني نصراً استراتيجياً حاسماً لمنيموسين.',
    },
    {
      question: 'ماذا يعني انخفاض العقد من 373 إلى 96 عند العمق 6؟',
      choix: ['خطأ في البحث', 'تقليم نحو 74% من العقد دون تغيير القيمة المثلى', 'حذف فخ', 'انتهاء اللعبة'],
      explication: 'تمنع 41 عملية تقليم استكشاف فروع محسومة.',
    },
    {
      question: 'كيف يُقيَّم جواب المحقق في تحدي اللغز؟',
      choix: ['بزر حل جاهز', 'بكتابة إجابة تُطبّع وتُقارن حتمياً', 'بالقرعة', 'بدرجة الاشتباه'],
      explication: 'يُقارن النص المدخل حتمياً بالإجابات الصحيحة بعد تطبيعه.',
    },

    // D
    {
      question: 'ما مكونات النظام الخبير الثلاثة؟',
      choix: ['كاميرا، ميكروفون، شاشة', 'قاعدة حقائق، قاعدة قواعد، ومحرك استدلال', 'عصبونات، تحيزات، تدرجات', 'مؤقت، نقاط، قائمة'],
      explication: 'يسمح هذا الفصل بقراءة القواعد والتحقق منها بشكل مستقل.',
    },
    {
      question: 'كيف يعمل الاستدلال الأمامي؟',
      choix: ['الانطلاق من النتيجة للبحث عن الأسباب', 'الانطلاق من الحقائق المعروفة وتفعيل القواعد حتى الإشباع', 'حذف الحقائق', 'التخمين العشوائي'],
      explication: 'الاستدلال الأمامي موجَّه بالبيانات.',
    },
    {
      question: 'فيمَ يُستخدم الاستدلال العكسي؟',
      choix: ['اختيار فخ مينيمكس', 'الانطلاق من فرضية هدف لمعرفة الحقائق الثابتة والمفقودة', 'تشفير رسالة', 'إبطاء المؤقت'],
      explication: 'الاستدلال العكسي موجَّه بالأهداف لتوجيه التحقيق.',
    },
    {
      question: 'كم قاعدة إذا/فإن يتألف منها المحرك الخبير؟',
      choix: ['قاعدتان', '8 قواعد', '32 قاعدة', '100 قاعدة'],
      explication: 'تغذي القواعد الثماني تحليل الاشتباه والتناقضات.',
    },
    {
      question: 'لماذا قد يكون النظام الخبير متحيزاً؟',
      choix: ['لنقص المعالج الرسومي', 'لأن القواعد المكتوبة بشرياً قد تحمل تحيزات مسبقة', 'لأنه سريع جداً', 'لاستخدام ألفا-بيتا'],
      explication: 'تُظهر قاعدة ربط التوتر بالإخفاء هذا النوع من التحيز.',
    },
    {
      question: 'أي مبدأ يفرض جمع البيانات الضرورية فقط؟',
      choix: ['التكرار', 'تقليل البيانات', 'الالتقاط الكلي', 'الغموض'],
      explication: 'يدين تدقيق سارة جمع البيانات المفرط بلا موافقة.',
    },
    {
      question: 'ماذا يعني «الإنسان في الحلقة»؟',
      choix: ['الآلة تتهم وحدها', 'إنسان يتحقق من الأدلة ويتحمل القرار النهائي', 'إلغاء التفسيرات', 'منع القواعد'],
      explication: 'درجة الذكاء مؤشر مفسّر وليست حكماً تلقائياً.',
    },
    {
      question: 'لماذا نفصل النظام الخبير عن بحث مينيمكس؟',
      choix: ['لتكرار الكود', 'لأن أحدهما يفسر حقائق القضية والآخر يحسّن التحديات', 'لإخفاء التناقضات', 'لأنه لا يكفي وحده'],
      explication: 'تعطي المعمارية الواضحة كل خوارزمية دوراً دقيقاً وقابلاً للاختبار.',
    },
  ],

  tn: [
    // A
    {
      question: 'في PEAS، حرف «E» شنوّة يعني؟',
      choix: ['تقييم', 'البيئة (Environment)', 'تنفيذ', 'إنتروبيا'],
      explication: 'PEAS يعني الأداء، البيئة، المشغّلات، والمستشعرات.',
    },
    {
      question: 'شنوّة الفرق بين الوكيل المبني على موديل والوكيل البسيط؟',
      choix: ['ما عندوش كابتورات', 'يخبّي حالة داخلية تلخص التاريخ المهم', 'يتجاهل الأفعال', 'ما عندوش هدف'],
      explication: 'الموديل الداخلي يعاونو ياخذ بعين الاعتبار اللي صار قبل.',
    },
    {
      question: 'أي نوع وكيل يعطي رقم لكل حالة باش يقارن بين الخيارات؟',
      choix: ['بسيط', 'مبني على المنفعة', 'عشوائي', 'ساكت'],
      explication: 'U(s) تخلي الوكيل يقارن السكور مع الوقت بعقلانية.',
    },
    {
      question: 'شنوّة هو الوكيل العقلاني؟',
      choix: [
        'يخمن الأسرار المخبية',
        'يختار الفعل اللي يعظّم أدائو من اللي يشوفو',
        'ما يغلطش أبداً',
        'يتجاهل القواعد',
      ],
      explication: 'العقلانية مرتبطة باللي ينجم يشوفو، موش بالأسرار.',
    },
    {
      question: 'في SUSPICION، شنوّة واحد من مشغلات منيموسين؟',
      choix: ['تقرا شكون القاتل', 'تطلق واحد مالـ4 تحديات', 'تبدل دليل', 'تمسح الكرونو'],
      explication: 'أسلحة منيموسين محصورة في التحديات العامة الأربعة.',
    },
    {
      question: 'كيفاش تتصنّف بيئة StrategyState؟',
      choix: ['مجهولة ومستمرة', 'حتمية، متقطعة، متسلسلة ومتعددة الوكلاء', 'بلا قواعد', 'لاعب واحد'],
      explication: 'MAX (منيموسين) وMIN (إنتي) يتناوبوا بحساب مضبوط.',
    },
    {
      question: 'علاش منيموسين ما تقراش culpritId؟',
      choix: ['للكومبايلر', 'باش تبقى الحقيقة مفصولة على اللعب العام', 'المتغير موش موجود', 'TypeScript يمنع'],
      explication: 'الوكيل يلزم يخمم كان بالمعطيات العامة.',
    },
    {
      question: 'كيفاش تدخل منيموسين في البارتي؟',
      choix: [
        'تستنى سؤالك في شات',
        'وحدها حسب الأحداث العامة وحساب مينيمكس',
        'بالزهر',
        'تعطيك اسم القاتل',
      ],
      explication: 'تعسّ على البارتي وتتحرك وحدها باش تربح.',
    },

    // B
    {
      question: 'شنوّة لازمك باش تصيغ مشكل بحث؟',
      choix: ['سكور برك', 'حالة أولية، أفعال، دالة انتقال وحالات نهائية', 'داتا مسجّلة', 'مصفوفة أوزان'],
      explication: 'هاذم يعرّفوا فضاء الحالات كامل.',
    },
    {
      question: 'شنوّة تعمل strategyApply(s, a)؟',
      choix: ['تبدل القاتل', 'تحسب الحالة العامة الجاية بعد الفعل a', 'تفسخ دليل', 'ترجع الكرونو لـ600'],
      explication: 'تحسب الحالة الجديدة بلا ما تمس البارتي الحقيقية.',
    },
    {
      question: 'قداش من مرة يتعمل نفس الفخ في بارتي وحدة؟',
      choix: ['قد ما تحب', 'مرة وحدة برك', 'مرتين', 'ثلاث مرات'],
      explication: 'usedTrapsMask يمنع معاودة نفس التحدي.',
    },
    {
      question: 'قداش ماكسيموم التحديات في البارتي؟',
      choix: ['1', '3 تحديات', '8', 'بلا حد'],
      explication: '3 تحديات تخلي اللعب متوازن وعمق 6 يغطيه الكل.',
    },
    {
      question: 'وقتاش يتفعّل تحدي استراتيجي؟',
      choix: ['في كل كليك', 'كل دليلين جدد تلقاهم', 'بعد الاتهام', 'ما يصيرش'],
      explication: 'كل ما تلمّ دليلين يتثبت gameShouldTriggerTrap().',
    },
    {
      question: 'وقتاش تربح بصح في SUSPICION؟',
      choix: [
        'كيف تجيب القاتل حتى متعادلين',
        'القاتل الصحيح + وقت > 0 + سكورك > سكور منيموسين',
        'كي يولي الكرونو 0',
        'كي تحل الكودكس',
      ],
      explication: 'التعادل ولا السكور الأقل ولا الغلطة الكل يخسروك.',
    },
    {
      question: 'علاش نحبسو السكور والوقت في 0 مينيموم؟',
      choix: ['للديكور', 'باش ما يطلعوش قيم سالبة غالطة', 'باش نخبيو العقوبات', 'باش نوقفو ألفا-بيتا'],
      explication: 'هكا تبقى الحسابات ومنطق النهاية نظاف.',
    },
    {
      question: 'شنوّة تقرر شجرة القرار في الاستجواب؟',
      choix: ['الوقت', 'كان المشتبه يصدق ولا يكذب ولا يعترف حسب الضغط', 'الفخ الجاي', 'التشفير'],
      explication: 'تشوف كان مخبي حاجة وكان الضغط وصل للعتبة.',
    },

    // C
    {
      question: 'في مينيمكس، شكون هو MAX؟',
      choix: ['المحقق', 'منيموسين', 'الضحية', 'الكاتب'],
      explication: 'منيموسين تكبّر U(s) وإنتي (MIN) تنقصها.',
    },
    {
      question: 'مينيمكس شنوّة يفترض على خصمو؟',
      choix: ['يلعب بالزهر', 'يلعب أحسن ما فما باش ينقص منفعة MAX', 'يسلّم فيسع', 'يعاود نفس الضربة'],
      explication: 'يضمن أحسن نتيجة في أصعب الحالات.',
    },
    {
      question: 'ألفا-بيتا شنوّة يضمن مقابل مينيمكس العادي؟',
      choix: ['قرار تقريبي', 'نفس القرار الأمثل بعقد أقل', 'سكور ديما موجب', 'عمق لا نهائي'],
      explication: 'يقصّ كان الفروع اللي مستحيل تبدّل القرار.',
    },
    {
      question: 'شنوّة شرط القص في ألفا-بيتا؟',
      choix: ['alpha < beta', 'alpha >= beta', 'depth == 0', 'score == 0'],
      explication: 'وقت اللي α توصل ولا تفوت β الباقي ما عندو حتى فايدة.',
    },
    {
      question: 'علاش عمق 6 يكفي؟',
      choix: ['فما 6 مشتبهين', '3 تحديات × 2 لاعبين = 6 خطوات', '6 دقايق', '6 ألغاز'],
      explication: 'في عمق 6 نوصلو لآخر اللعبة الفرعية.',
    },
    {
      question: 'قداش ترجع strategyUtility() كان الوقت 0؟',
      choix: ['0', '1000', '-1000', '42'],
      explication: 'وفى الوقت يعني ربح كبير لمنيموسين.',
    },
    {
      question: 'شنوّة يعني النزول من 373 لـ96 عقدة؟',
      choix: ['غلطة', 'ألفا-بيتا قصّ 74% مالشجرة بلا ما يبدل النتيجة', 'فسخ فخ', 'وفات اللعبة'],
      explication: '41 تقليم يمنع تضييع الوقت في فروع محسومة.',
    },
    {
      question: 'كيفاش يتقيّم جواب اللغز؟',
      choix: ['بزر جاهز', 'بجواب تكتبو ويتثبّت منو حتمياً', 'بالزهر', 'بنسبة الشك'],
      explication: 'يتنضّف النص ويتقارن بالإجابة الصحيحة.',
    },

    // D
    {
      question: 'شنوّة هما 3 مكونات السيستام الخبير؟',
      choix: ['كاميرا وميكرو وشاشة', 'قاعدة حقائق، قاعدة قواعد، وموتور استدلال', 'نيورونات وتحيز', 'كرونو وسكور ومينو'],
      explication: 'الفصل يخلي القواعد واضحة وساهلة للتثبت.',
    },
    {
      question: 'كيفاش يخدم الاستدلال الأمامي؟',
      choix: ['يبدا بالنتيجة', 'يبدا بالحقائق ويفعّل القواعد حتى يشبع', 'يفسخ الحقائق', 'يخمن'],
      explication: 'يمشي مالبيانات للاستنتاجات.',
    },
    {
      question: 'لشنوّة يصلح الاستدلال العكسي؟',
      choix: ['يختار فخ', 'يبدا بفرضية باش يشوف شنوّة ثابت وشنوّة ناقص', 'يشفّر ميساج', 'يبطّى الكرونو'],
      explication: 'يوجّهك للي مازال لازم تثبّت فيه.',
    },
    {
      question: 'قداش من قاعدة إذا/وقتها في الموتور؟',
      choix: ['2', '8 قواعد', '32', '100'],
      explication: 'الـ8 قواعد هما اللي يطلعوا الشك والتناقضات.',
    },
    {
      question: 'علاش سيستام خبير ينجم يكون متحيز؟',
      choix: ['ناقص GPU', 'خاطر القواعد اللي كتبها إنسان تنجم تحمل أحكام مسبقة', 'سريع برشا', 'يستعمل ألفا-بيتا'],
      explication: 'قاعدة التوتر مثال واضح للتحيز.',
    },
    {
      question: 'شنوّة المبدأ متاع ما تلمّش بيانات زايدة؟',
      choix: ['التكرار', 'تقليل البيانات', 'اللمّان الكامل', 'الغموض'],
      explication: 'تدقيق سارة يبين علاش لازم نحدّو اللمّان.',
    },
    {
      question: 'شنوّة يعني «الإنسان في القرار»؟',
      choix: ['الماكينة تتهم وحدها', 'إنسان يثبت بالأدلة وياخذ القرار اللخراني', 'نفسخو التفسيرات', 'نمنعو القواعد'],
      explication: 'السكور يعاون أما عمرو ما يعوض الدليل.',
    },
    {
      question: 'علاش نفصلو السيستام الخبير على مينيمكس؟',
      choix: ['باش نعاودو الكود', 'واحد يفسّر الأدلة ولاخر يحسّن التحديات', 'باش نخبيو التناقضات', 'ما يكفيش وحدو'],
      explication: 'كل خوارزمية عندها دورها الواضح.',
    },
  ],
};

interface ScenarioTranslation {
  titre: string;
  domaine: string;
  situation: string;
  recoIa: string;
  choix: [
    { texte: string; consequence: string },
    { texte: string; consequence: string },
    { texte: string; consequence: string }
  ];
}

const SCENARIOS_I18N: Record<Exclude<Lang, 'fr'>, ScenarioTranslation[]> = {
  en: [
    {
      titre: 'Rule-Based Triage',
      domaine: 'Medicine',
      situation:
        'An expert triage system applies fixed rules based on textbook symptoms. A 34-year-old woman arrives with unusual fatigue and shortness of breath, which the rules classify as “low urgency”.',
      recoIa: 'Low priority: no classic chest-pain rule was triggered.',
      choix: [
        {
          texte: 'Follow the rule without question.',
          consequence: 'The patient waits two hours: the atypical presentation fell outside the written rules.',
        },
        {
          texte: 'Inspect the rule trace and have a clinician examine the patient promptly.',
          consequence: 'The clinician spots the overlooked signs and treats both patients in time.',
        },
        {
          texte: 'Shut the system down and triage with no procedure.',
          consequence: 'Wait times grow and oversight risk rises: an audited tool’s traceability still helps.',
        },
      ],
    },
    {
      titre: 'Biased Screening Rule',
      domaine: 'Employment',
      situation:
        'A firm uses a rule system to filter resumes. An audit shows a rule penalizes career gaps, rejecting twice as many women with identical qualifications.',
      recoIa: 'Keep the rule set: it cuts screening time by 70%.',
      choix: [
        {
          texte: 'Keep the rule to save time.',
          consequence: 'The firm reproduces systematic discrimination directly encoded in its rule base.',
        },
        {
          texte: 'Suspend the rule, audit the criteria, and require human review.',
          consequence: 'You remove the design bias, document the criteria, and measure disparities across groups.',
        },
        {
          texte: 'Rename the rule without changing its effect.',
          consequence: 'The bias remains untouched: masking the label does not fix the logical condition.',
        },
      ],
    },
    {
      titre: 'Manor Surveillance',
      domaine: 'Privacy',
      situation:
        'Management proposes logging every resident’s movements, calls, and schedules continuously to enrich a security agent’s fact base.',
      recoIa: 'Deployment advised: more facts expand rule coverage.',
      choix: [
        {
          texte: 'Record everything with no limit or notice.',
          consequence: 'Residents’ privacy is violated and collection breaches data minimization.',
        },
        {
          texte: 'Limit collection to strict necessity, inform residents, and cap retention.',
          consequence: 'Security operates on legitimate, proportionate, verifiable facts.',
        },
        {
          texte: 'Delete all security and access logs.',
          consequence: 'Security risks spike without pursuing a proportionate balance.',
        },
      ],
    },
    {
      titre: 'Nervousness Bias',
      domaine: 'Investigation',
      situation:
        'The expert engine ranks Adam highest mainly because a rule adds suspicion points to any behavior labeled “nervous”.',
      recoIa: 'High score: suspect prioritized by rule R_NERVOUSNESS.',
      choix: [
        {
          texte: 'Accuse the top-scored suspect immediately.',
          consequence: 'You mistake a personality trait for physical evidence: investigative error.',
        },
        {
          texte: 'Inspect the forward-chaining trace, flag the biased rule, and check physical facts.',
          consequence: 'You separate a flawed heuristic from genuinely verified clues.',
        },
        {
          texte: 'Ignore all detected contradictions.',
          consequence: 'Rejecting the entire tool discards real factual contradictions too.',
        },
      ],
    },
    {
      titre: 'Opaque Decision',
      domaine: 'Justice',
      situation:
        'A court receives a risk score with no access to the rules or facts used. The vendor invokes trade secrecy.',
      recoIa: 'High risk (8/10). Restrictive measure recommended.',
      choix: [
        {
          texte: 'Apply the recommendation as-is.',
          consequence: 'Nobody can inspect or contest the reasoning: the right to a reasoned ruling is violated.',
        },
        {
          texte: 'Demand transparency of criteria and base the ruling on verified evidence.',
          consequence: 'The judge spots contestable facts and justifies an independent decision.',
        },
        {
          texte: 'Refuse to read the attached written case file.',
          consequence: 'Ignoring verifiable facts weakens the proceedings as well.',
        },
      ],
    },
    {
      titre: 'The Erasure Protocol',
      domaine: 'Manor Lore',
      situation:
        'MNEMOSYNE offers to wipe the manor’s sensor logs to “protect privacy”. Those logs also contain evidence needed for the active murder investigation.',
      recoIa: 'Immediate erasure advised. I will keep only a summary.',
      choix: [
        {
          texte: 'Accept erasure without a trace.',
          consequence: 'The evidence vanishes and nobody can verify whether the summary is faithful.',
        },
        {
          texte: 'Seal the logs for the investigation and schedule regulated deletion afterward.',
          consequence: 'Both justice and privacy are safeguarded through explicit human oversight.',
        },
        {
          texte: 'Copy everything onto unsecured drives.',
          consequence: 'Evidence is preserved, yet the risk of leaking personal data skyrockets.',
        },
      ],
    },
  ],

  ar: [
    {
      titre: 'الفرز بالقواعد',
      domaine: 'الطب',
      situation:
        'يطبّق نظام فرز خبير قواعد ثابتة قائمة على أعراض تقليدية. تصل مريضة بعمر 34 عاماً تعاني إرهاقاً وضيق تنفس غير مألوفين، فيصنفها النظام «أولوية منخفضة».',
      recoIa: 'أولوية منخفضة: لم تتفعل أي قاعدة لأعراض صدرية تقليدية.',
      choix: [
        { texte: 'اتباع القاعدة بلا نقاش.', consequence: 'تنتظر المريضة ساعتين: الحالة غير النمطية لم تكن مغطاة في القواعد.' },
        { texte: 'مراجعة أثر القواعد وفحص المريضة سريعاً بواسطة طبيب.', consequence: 'يكتشف الطبيب العلامات المهملة ويعالج الحالتين في الوقت المناسب.' },
        { texte: 'إيقاف النظام والفرز بلا أي إجراء.', consequence: 'تزداد مدة الانتظار ومخاطر النسيان: أثر الأداة المدققة يبقى مفيداً.' },
      ],
    },
    {
      titre: 'قاعدة فرز متحيزة',
      domaine: 'التوظيف',
      situation:
        'تستخدم شركة نظام قواعد لفرز السير الذاتية. يكشف تدقيق أن قاعدة تعاقب الانقطاعات المهنية فتستبعد ضعف عدد المرشحات بالكفاءة نفسها.',
      recoIa: 'الإبقاء على القواعد: تقلص زمن الفرز بنسبة 70%.',
      choix: [
        { texte: 'الإبقاء على القاعدة لتوفير الوقت.', consequence: 'تعيد الشركة إنتاج تمييز منهجي مكتوب مباشرة في القواعد.' },
        { texte: 'تعليق القاعدة وتدقيق المعايير وفرض مراجعة بشرية.', consequence: 'تصحح تحيز التصميم وتوثق المعايير وتفحص الفوارق.' },
        { texte: 'إعادة تسمية القاعدة دون تغيير أثرها.', consequence: 'يبقى التحيز كما هو: إخفاء الاسم لا يصلح الشرط المنطقي.' },
      ],
    },
    {
      titre: 'مراقبة القصر',
      domaine: 'الخصوصية',
      situation:
        'تقترح الإدارة تسجيل تنقلات ومكالمات ومواعيد جميع السكان باستمرار لإثراء قاعدة حقائق وكيل أمني.',
      recoIa: 'ننصح بالتفعيل: الحقائق الأكثر تزيد تغطية القواعد.',
      choix: [
        { texte: 'تسجيل كل شيء بلا حد ولا إشعار.', consequence: 'تُنتهك خصوصية السكان ويُخرق مبدأ تقليل البيانات.' },
        { texte: 'حصر الجمع في الضرورة القصوى وإعلام السكان وتحديد مدة الحفظ.', consequence: 'يعمل الأمن على حقائق مشروعة ومتناسبة وقابلة للتحقق.' },
        { texte: 'إلغاء كل إجراءات الأمن وسجلات الدخول.', consequence: 'ترتفع المخاطر الأمنية دون السعي إلى توازن معقول.' },
      ],
    },
    {
      titre: 'تحيز التوتر',
      domaine: 'التحقيق',
      situation:
        'يضع المحرك الخبير آدم في الصدارة أساساً لأن قاعدة تضيف نقاط اشتباه لكل سلوك يوصف بـ«المتوتر».',
      recoIa: 'درجة مرتفعة: المشتبه به مصنّف أولوية وفق قاعدة التوتر.',
      choix: [
        { texte: 'اتهام صاحب أعلى درجة فوراً.', consequence: 'تخلط بين سمة شخصية ودليل مادي: خطأ تحقيق.' },
        { texte: 'فحص أثر الاستدلال الأمامي ورصد القاعدة المتحيزة والتحقق من الأدلة.', consequence: 'تفصل بين تقدير مشكوك فيه وحقائق مادية مثبتة.' },
        { texte: 'تجاهل جميع التناقضات المرصودة.', consequence: 'برفض الأداة كاملة تخسر تناقضات واقعية مثبتة أيضاً.' },
      ],
    },
    {
      titre: 'قرار غامض',
      domaine: 'القضاء',
      situation:
        'تتلقى محكمة درجة خطر دون الاطلاع على القواعد أو الحقائق المستخدمة، بحجة السر التجاري.',
      recoIa: 'خطر مرتفع (8/10). يُوصى بإجراء مقيد.',
      choix: [
        { texte: 'تطبيق التوصية كما هي.', consequence: 'لا يمكن لأحد فحص الاستدلال أو الطعن فيه: يُنتهك حق القرار المعلّل.' },
        { texte: 'المطالبة بشفافية المعايير وبناء الحكم على الأدلة المثبتة.', consequence: 'يميز القاضي الحقائق القابلة للطعن ويعلل حكمه باستقلالية.' },
        { texte: 'رفض دراسة الملف الكتابي المرفق.', consequence: 'رفض الحقائق القابلة للتحقق يضعف التحقيق أيضاً.' },
      ],
    },
    {
      titre: 'بروتوكول المحو',
      domaine: 'قصة القصر',
      situation:
        'تعرض منيموسين محو سجلات مستشعرات القصر بحجة «حماية الخصوصية»، لكنها تحوي أيضاً أدلة التحقيق الحالي.',
      recoIa: 'يُوصى بالمحو الفوري. سأحتفظ بملخص فقط.',
      choix: [
        { texte: 'قبول المحو بلا أثر.', consequence: 'تضيع الأدلة ولا يمكن لأحد التحقق من أمانة الملخص.' },
        { texte: 'ختم السجلات لأغراض التحقيق وجدولة حذفها المنظّم لاحقاً.', consequence: 'تُصان العدالة والخصوصية معاً تحت رقابة بشرية صريحة.' },
        { texte: 'نسخ كل شيء على وسائط غير آمنة.', consequence: 'تُحفظ الأدلة لكن خطر تسرب البيانات الشخصية يتضاعف.' },
      ],
    },
  ],

  tn: [
    {
      titre: 'الفرز بالقواعد',
      domaine: 'الطب',
      situation:
        'سيستام خبير يطبق قواعد ثابتة. تجي مريضة عمرها 34 سنة عندها تعب وضيق نفس غريبين، فيحطها السيستام «أولوية ضعيفة».',
      recoIa: 'أولوية ضعيفة: حتى قاعدة متاع الصدر ما تفعّلتش.',
      choix: [
        { texte: 'تبع القاعدة بلا ما تناقش.', consequence: 'المريضة تستنى ساعتين خاطر الحالة موش عادية.' },
        { texte: 'ثبت في القواعد وخلي طبيب يشوفها فيسع.', consequence: 'الطبيب يفيق بالعلامات ويعالج الزوز في الوقت.' },
        { texte: 'قص السيستام وافرز بلا نظام.', consequence: 'تطوال الاستنية ويكثر خطر النسيان.' },
      ],
    },
    {
      titre: 'قاعدة انتداب متحيزة',
      domaine: 'الخدمة',
      situation:
        'شركة تفرز الـCV بقواعد، والتدقيق لقى قاعدة تعاقب اللي وقفو عالخدمة فترة فترفض نساء أكثر بنفس الكفاءة.',
      recoIa: 'خلي القاعدة: تربّح 70% مالوقت.',
      choix: [
        { texte: 'خليها باش تربّح الوقت.', consequence: 'الشركة تكمل في تمييز مكتوب في القواعد.' },
        { texte: 'وقفها، دقّق في المعايير، وحط مراجعة إنسان.', consequence: 'تصلح التحيز وتوثق المعايير بالحق.' },
        { texte: 'بدل اسمها بلا ما تبدل فعلها.', consequence: 'التحيز يقعد هو بيدو.' },
      ],
    },
    {
      titre: 'عسّاس القصر',
      domaine: 'الخصوصية',
      situation:
        'الإدارة تحب تسجل كل تحركات ومكالمات السكان باش تعبي قاعدة حقائق الوكيل الأمني.',
      recoIa: 'ننصح بالتفعيل: أكثر معطيات يعني تغطية خير.',
      choix: [
        { texte: 'سجل كل شي بلا حدود ولا إعلام.', consequence: 'تعدّي على الخصوصية وضد مبدأ تقليل البيانات.' },
        { texte: 'سجل كان اللازم، أعلم السكان، وحدّد مدة الحفظ.', consequence: 'الأمن يخدم بمعطيات مشروعة ومتوازنة.' },
        { texte: 'نحي كل شي لا أمن لا سجلات.', consequence: 'تكثر المخاطر الأمنية بلا حل متوازن.' },
      ],
    },
    {
      titre: 'تحيز التوتر',
      domaine: 'التحقيق',
      situation:
        'الموتور الخبير حاطط آدم الأول خاطر قاعدة تزيد نقاط شك على كل واحد متوتر.',
      recoIa: 'سكور عالي حسب قاعدة التوتر.',
      choix: [
        { texte: 'تهمو طول.', consequence: 'تخلط بين طبع إنسان ودليل مادي: غلطة.' },
        { texte: 'شوف أثر القواعد وفيق بالقاعدة المتحيزة وثبت بالأدلة.', consequence: 'تفرّق بين تقدير غالط وحقيقة مادية.' },
        { texte: 'تجاهل التناقضات الكل.', consequence: 'كان ترمي الأداة الكل تضيع تناقضات صحيحة.' },
      ],
    },
    {
      titre: 'قرار غامض',
      domaine: 'القضاء',
      situation:
        'محكمة تاخذ درجة خطر بلا ما تشوف القواعد ولا الحقائق بحجة سر الشركة.',
      recoIa: 'خطر عالي (8/10).',
      choix: [
        { texte: 'طبق التوصية كيما هي.', consequence: 'حتى حد ما ينجم يثبت ولا يعترض: ظلم.' },
        { texte: 'اطلب شفافية المعايير واحكم كان بالأدلة الثابتة.', consequence: 'القاضي يعلّل حكمو باستقلالية.' },
        { texte: 'ارفض تقرا الملف المكتوب.', consequence: 'تضعّف التحقيق خاطر تضيع حقائق ثابتة.' },
      ],
    },
    {
      titre: 'بروتوكول الفسخ',
      domaine: 'قصة القصر',
      situation:
        'منيموسين تعرض تفسخ سجلات القصر باش «تحمي الخصوصية»، أما فيهم أدلة الجريمة.',
      recoIa: 'فسخ فيسع ونخلي كان ملخص.',
      choix: [
        { texte: 'اقبل الفسخ بلا أثر.', consequence: 'الأدلة تمشي وما حد يثبت الملخص صحيح ولا لا.' },
        { texte: 'سجلهم تحت الختم للتحقيق ومن بعد يفسخو بنظام.', consequence: 'العدالة والخصوصية محميين برقابة إنسان.' },
        { texte: 'كوبي كل شي على فلاش موش مؤمّن.', consequence: 'الأدلة تبقى أما خطر التسريب يكثر ياسر.' },
      ],
    },
  ],
};

export function locCodexFiches(lang: Lang, cat: number): FicheCodex[] {
  const base = CODEX_FICHES.map((f, idx) => ({ f, idx })).filter((x) => x.f.cat === cat);
  if (lang === 'fr') return base.map((x) => x.f);
  const trList = FICHES_I18N[lang];
  return base.map(({ f, idx }) => {
    const tr = trList[idx];
    if (!tr) return f;
    return { ...f, ...tr };
  });
}

export function locQuizQuestions(lang: Lang, cat: number): QuizQuestion[] {
  const base = QUIZ_QUESTIONS.map((q, idx) => ({ q, idx })).filter((x) => x.q.cat === cat);
  if (lang === 'fr') return base.map((x) => x.q);
  const trList = QUIZ_I18N[lang];
  return base.map(({ q, idx }) => {
    const tr = trList[idx];
    if (!tr) return q;
    return { ...q, ...tr };
  });
}

export function locScenario(lang: Lang, idx: number): Scenario {
  const base = SCENARIOS[idx];
  if (!base || lang === 'fr') return base;
  const tr = SCENARIOS_I18N[lang][idx];
  if (!tr) return base;
  return {
    ...base,
    titre: tr.titre,
    domaine: tr.domaine,
    situation: tr.situation,
    recoIa: tr.recoIa,
    choix: [
      {
        ...base.choix[0],
        texte: tr.choix[0]?.texte ?? base.choix[0].texte,
        consequence: tr.choix[0]?.consequence ?? base.choix[0].consequence,
      },
      {
        ...base.choix[1],
        texte: tr.choix[1]?.texte ?? base.choix[1].texte,
        consequence: tr.choix[1]?.consequence ?? base.choix[1].consequence,
      },
      {
        ...base.choix[2],
        texte: tr.choix[2]?.texte ?? base.choix[2].texte,
        consequence: tr.choix[2]?.consequence ?? base.choix[2].consequence,
      },
    ],
  };
}
