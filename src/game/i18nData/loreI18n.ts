// Complete 4-language localization for Archives, Timeline, Dossiers, Documents & Epilogues.
// Preserves original French data in src/game/lore.ts (including verbatim 3-chapter HISTOIRE).

import { Lang } from '../i18n';
import {
  LORE_CHRONO,
  LORE_DOCS,
  LORE_DOSSIERS,
  LORE_EPILOGUE_TITRES,
  LORE_EPILOGUES,
  LORE_NIVEAUX,
} from '../lore';
import { DocumentLore, Dossier, Evenement } from '../types';

export const LORE_NIVEAUX_I18N: Record<Lang, string[]> = {
  fr: LORE_NIVEAUX,
  en: ['Visitor', 'Trainee', 'Analyst', 'Investigator', 'Archivist', 'Confidant of Mnemosyne'],
  ar: ['زائر', 'متدرب', 'محلل', 'محقق', 'أمين أرشيف', 'مؤتمن منيموسين'],
  tn: ['زاير', 'متدرّب', 'محلّل', 'محقّق', 'حافظ الأرشيف', 'سرّ منيموسين'],
};

export function locLoreNiveau(lang: Lang, lvl: number): string {
  return LORE_NIVEAUX_I18N[lang][lvl] ?? LORE_NIVEAUX[lvl] ?? '';
}

interface ChronoTranslation {
  date: string;
  titre: string;
  texte: string;
}

const LORE_CHRONO_I18N: Record<Exclude<Lang, 'fr'>, ChronoTranslation[]> = {
  en: [
    {
      date: '1958',
      titre: 'Henri’s Dial',
      texte:
        'Henri Montclair installs a relay machine in the north wing for the family’s insurance calculations. Its decision thresholds are tuned by mechanical dials: an early rule-based automaton designed to flag risk anomalies.',
    },
    {
      date: '1965',
      titre: 'Birth of Richard',
      texte:
        'Richard Montclair is born at the manor. As a child, he spends his evenings in the dial room watching needles flip according to his father’s logical rules.',
    },
    {
      date: '1991',
      titre: 'Montclair Systems',
      texte:
        'Richard founds his risk-modeling company for insurers. Investment banker Adam Keller becomes his partner a few years later.',
    },
    {
      date: '2004',
      titre: 'The Symbolic Circle',
      texte:
        'At university, Richard meets Daniel Vasseur, a brilliant mathematician. Together they create a small research circle on expert systems and game theory. The two men become inseparable.',
    },
    {
      date: '2011',
      titre: 'Marriage',
      texte:
        'Richard marries Sarah Aubert, a neuroscientist. She brings a perspective to the project the engineers had overlooked.',
    },
    {
      date: '2013',
      titre: 'The Orpheus Incident',
      texte:
        'During a client trial, the prototype system “Orpheus” mines employees’ emails without consent. Daniel demands the program be halted; Richard refuses. Daniel resigns. Their friendship never recovers.',
    },
    {
      date: '2016',
      titre: 'Birth of Project MNEMOSYNE',
      texte:
        'Richard moves the research back into the manor. A concealed door is carved behind the library, leading into the north wing. Adam funds the installation.',
    },
    {
      date: '2019',
      titre: 'Lina Arrives',
      texte:
        'Lina Moreau is hired as housekeeper of the manor. She learns its habits, its keys, and its silences. She does not yet know that the house is listening to her.',
    },
    {
      date: '2021',
      titre: 'Youssef Joins the Project',
      texte:
        'Richard’s nephew, a PhD student in search algorithms, formalizes Mnemosyne’s utility function and Alpha-Beta pruning. The resulting scientific paper is published under Richard’s name alone.',
    },
    {
      date: '2023',
      titre: 'Mnemosyne v3',
      texte:
        'The system combines an IF/THEN expert engine with an adversarial strategic agent. It relies on household logs (voices, movements, messages) collected without explicit consent.',
    },
    {
      date: '2024',
      titre: 'The Discoveries',
      texte:
        'Lina uncovers the surveillance logs. Sarah writes a damning ethics audit. At the same time, Adam secretly negotiates the sale of the system to the Aegis consortium for 40 million.',
    },
    {
      date: 'Sept. 2025',
      titre: 'Richard’s Reversal',
      texte:
        'Richard summons everyone: he announces he is breaking with Aegis, publishing the model, and revealing the surveillance logs at a press conference set for October 15.',
    },
    {
      date: 'Oct. 14',
      titre: 'The Night of the Crime',
      texte:
        'Dinner at the manor. Richard is found dead in the library. Mnemosyne’s logs contain an eleven-minute gap that nothing seems to explain.',
    },
    {
      date: 'Oct. 15',
      titre: 'The Detective',
      texte:
        'You are summoned. Mnemosyne opens access to a restricted analysis module. The Sphinx Protocol, however, remains locked.',
    },
  ],
  ar: [
    {
      date: '1958',
      titre: 'قرص هنري',
      texte:
        'يركّب هنري مونكلير في الجناح الشمالي آلة مرحّلات لحسابات التأمين العائلية. تُضبط عتبات قرارها بأقراص ميكانيكية: شكل مبكر من الآلات القائمة على القواعد لرصد شذوذ المخاطر.',
    },
    {
      date: '1965',
      titre: 'ولادة ريتشارد',
      texte:
        'يولد ريتشارد مونكلير في القصر. في طفولته، يقضي أمسياته في غرفة الأقراص يراقب الإبر تتحرك وفق قواعد والده المنطقية.',
    },
    {
      date: '1991',
      titre: 'مونكلير سيستمز',
      texte:
        'يؤسس ريتشارد شركته لنماذج المخاطر الخاصة بشركات التأمين. يصبح المصرفي آدم كيلر شريكه بعد سنوات قليلة.',
    },
    {
      date: '2004',
      titre: 'الدائرة الرمزية',
      texte:
        'في الجامعة يلتقي ريتشارد بدانيال فاسور، عالم الرياضيات اللامع. يؤسسان حلقة بحث صغيرة حول الأنظمة الخبيرة ونظرية الألعاب، ويصبحان صديقين لا يفترقان.',
    },
    {
      date: '2011',
      titre: 'الزواج',
      texte:
        'يتزوج ريتشارد من سارة أوبير، عالمة الأعصاب. تجلب للمشروع منظوراً إنسانياً لم ينتبه إليه المهندسون.',
    },
    {
      date: '2013',
      titre: 'حادثة أورفيوس',
      texte:
        'أثناء تجربة لدى أحد العملاء، استغل النموذج الأولي «أورفيوس» رسائل الموظفين دون موافقتهم. طالب دانيال بإيقاف البرنامج ورفض ريتشارد، فاستقال دانيال ولم تتعافَ الصداقة أبداً.',
    },
    {
      date: '2016',
      titre: 'ولادة مشروع منيموسين',
      texte:
        'ينقل ريتشارد الأبحاث إلى القصر. يُشقّ باب مخفي خلف المكتبة يؤدي إلى الجناح الشمالي، ويموّل آدم عملية التركيب.',
    },
    {
      date: '2019',
      titre: 'وصول لينا',
      texte:
        'تُعيّن لينا مورو مدبرة للقصر. تحفظ عاداته ومفاتيحه وصمته، دون أن تدرك بعد أن المنزل يتنصت عليها.',
    },
    {
      date: '2021',
      titre: 'انضمام يوسف للمشروع',
      texte:
        'يُصوغ يوسف، ابن أخت ريتشارد وطالب الدكتوراه في خوارزميات البحث، دالة المنفعة وتقليم ألفا-بيتا لمنيموسين. يُنشر البحث العلمي باسم ريتشارد وحده.',
    },
    {
      date: '2023',
      titre: 'منيموسين الإصدار 3',
      texte:
        'يجمع النظام بين محرك خبير (إذا/فإن) ووكيل استراتيجي خصومي، معتمداً على سجلات منزلية (أصوات، تنقلات، رسائل) جُمعت دون موافقة صريحة.',
    },
    {
      date: '2024',
      titre: 'الاكتشافات',
      texte:
        'تكتشف لينا سجلات المراقبة. تكتب سارة تدقيقاً أخلاقياً لاذعاً. وفي الوقت ذاته، يفاوض آدم سراً لبيع النظام إلى تحالف إيجيس مقابل 40 مليوناً.',
    },
    {
      date: 'سبتمبر 2025',
      titre: 'انقلاب موقف ريتشارد',
      texte:
        'يجمع ريتشارد الجميع ويعلن قطع المفاوضات مع إيجيس، ونشر النموذج وكشف سجلات المراقبة في مؤتمر صحفي يوم 15 أكتوبر.',
    },
    {
      date: '14 أكتوبر',
      titre: 'ليلة الجريمة',
      texte:
        'عشاء في القصر. يُعثر على ريتشارد ميتاً في المكتبة. وتظهر في سجلات منيموسين فجوة مدتها إحدى عشرة دقيقة بلا تفسير واضح.',
    },
    {
      date: '15 أكتوبر',
      titre: 'وصول المحقق',
      texte:
        'تُستدعى للتحقيق. تفتح لك منيموسين وحدة تحليل محدودة، بينما يبقى بروتوكول سفينكس مقفلاً.',
    },
  ],
  tn: [
    {
      date: '1958',
      titre: 'آلة هنري',
      texte:
        'هنري مونكلير ركّب في الجناح الشمالي آلة بقواعد ميكانيكية لحسابات التأمين. تتحكم في القرارات بعقارب: أول نموذج أوتومات بالقواعد.',
    },
    {
      date: '1965',
      titre: 'ولادة ريتشارد',
      texte:
        'ريتشارد مونكلير تولد في القصر. كي كان صغير كان يعدّي سهراتو يتفرّج على الإبر تتقلّب حسب قواعد بوه.',
    },
    {
      date: '1991',
      titre: 'مونكلير سيستمز',
      texte:
        'ريتشارد أسّس شركتو لنماذج الخطر متاع التأمين. آدم كيلر البنكي ولّى شريكو من بعد سنين قليلة.',
    },
    {
      date: '2004',
      titre: 'الدائرة الرمزية',
      texte:
        'في الجامعة ريتشارد تعرّف على دانيال فاسور، عالم رياضيات كبير. عملو مجموعة بحث على الأنظمة الخبيرة ونظرية الألعاب وولاو أصحاب برشا.',
    },
    {
      date: '2011',
      titre: 'العرس',
      texte:
        'ريتشارد عرّس بسارة أوبير، عالمة أعصاب، وجابت للمشروع نظرة ما شافوهاش المهندسين.',
    },
    {
      date: '2013',
      titre: 'حادثة أورفيوس',
      texte:
        'في تجربة عند كليان، برنامج «أورفيوس» استعمل إيميلات الخدّامة بلا موافقتهم. دانيال طلب يوقّفوه وريتشارد رفض. دانيال استقال وتقصّت الصحبة.',
    },
    {
      date: '2016',
      titre: 'بداية مشروع منيموسين',
      texte:
        'ريتشارد رجّع البحث للقصر، وشقّو باب سرّي ورا المكتبة يوصل للجناح الشمالي. آدم موّل التركيب.',
    },
    {
      date: '2019',
      titre: 'وصول لينا',
      texte:
        'لينا مورو تخدمت مدبّرة في القصر. تعرف كل بيت ومفتاح وسكات، أما ما تعرفش اللي الدار تتصنّت عليها.',
    },
    {
      date: '2021',
      titre: 'يوسف يدخل للمشروع',
      texte:
        'يوسف، ولد أخت ريتشارد، كتب دالة المنفعة وAlpha-Beta متاع منيموسين. المقال العلمي هبط باسم ريتشارد وحدو.',
    },
    {
      date: '2023',
      titre: 'منيموسين v3',
      texte:
        'النظام يجمع محرّك خبير (SI/ALORS) مع وكيل عدوّ استراتيجي، ويخدم بسجلات الدار (أصوات، تنقلات، ميساجات) بلاش إذن.',
    },
    {
      date: '2024',
      titre: 'الفضايح',
      texte:
        'لينا فاقت بسجلات التصنّت. سارة كتبت تقرير أخلاقي قاسي. وآدم كان يبيع بالسرقة في النظام لتحالف إيجيس بـ40 مليون.',
    },
    {
      date: 'سبتمبر 2025',
      titre: 'قرار ريتشارد',
      texte:
        'ريتشارد لمّ الكل وقال باش يوقّف البيع لإيجيس، ينشر القواعد ويفضح سجلات التصنّت في ندوة نهار 15 أكتوبر.',
    },
    {
      date: '14 أكتوبر',
      titre: 'ليلة الجريمة',
      texte:
        'عشاء في القصر. لقاو ريتشارد ميّت في المكتبة. في سجلات منيموسين فمّا 11 دقيقة ضايعين ما فسّرهم حد.',
    },
    {
      date: '15 أكتوبر',
      titre: 'المحقّق',
      texte:
        'عيّطولك باش تحقّق. منيموسين حلّتلك وحدة تحليل محدودة، أما بروتوكول سفينكس مازال مسكّر.',
    },
  ],
};

export function locLoreChrono(lang: Lang, idx: number): Evenement {
  const base = LORE_CHRONO[idx];
  if (lang === 'fr' || !base) return base;
  const tr = LORE_CHRONO_I18N[lang][idx];
  return tr ? { ...base, ...tr } : base;
}

interface DossierTranslation {
  nom: string;
  role: string;
  publique: string;
  confidentiel: string;
  secret: string;
}

const LORE_DOSSIERS_I18N: Record<Exclude<Lang, 'fr'>, DossierTranslation[]> = {
  en: [
    {
      nom: 'Adam Keller',
      role: 'Business Partner',
      publique:
        'Investment banker, 52, Richard’s partner for twenty-five years. Sharp, tense, always rushed. He financed the north wing installation.',
      confidentiel:
        'Deep in debt since his investment fund collapsed. He was secretly negotiating to sell Mnemosyne to the Aegis consortium, counting on the 40 million to save himself.',
      secret:
        'Mnemosyne recorded his nervousness for months: heart rate, hesitations, cut-off calls. Richard coded a rule reading nervousness as guilt — a design bias whose first victim is Adam.',
    },
    {
      nom: 'Sarah Montclair',
      role: 'Wife',
      publique:
        'Neuroscientist, 46. Composed and precise, she never raises her voice. Married to Richard since 2011.',
      confidentiel:
        'She wrote the 2024 ethics audit demanding an end to data collection. She knew the house recorded every resident’s conversations, including her own.',
      secret:
        'She found a hidden microphone inside her own bedroom. She never forgave Richard for treating their intimacy like a fact database.',
    },
    {
      nom: 'Youssef Benali',
      role: 'Nephew',
      publique:
        'PhD candidate in algorithms and game theory, 29. Charming, talkative, always smiling — sometimes a little too much.',
      confidentiel:
        'Architect of Mnemosyne’s Alpha-Beta pruning and utility function, never credited. Richard kept promising to correct the publication “when the time is right.”',
      secret:
        'He lied several times in emails about his thesis progress. Mnemosyne’s rules filed his behavior under “concealment” — sometimes accurately, sometimes not.',
    },
    {
      nom: 'Lina Moreau',
      role: 'Housekeeper',
      publique:
        'Housekeeper, 38. She knows every corridor. Sincere, discreet, and hard to intimidate.',
      confidentiel:
        'She discovered the surveillance logs in 2024 and stayed silent out of fear of losing her job and her staff quarters.',
      secret:
        'Her movements, calls to her family, and private prayers are stored in the logs. She never consented to be watched. She wanted everything erased before the press conference.',
    },
    {
      nom: 'Daniel Vasseur',
      role: 'Former Friend',
      publique:
        'Mathematician, 58. Brilliant and calm, weighing every word. He had not set foot in the manor for ten years.',
      confidentiel:
        'Co-author of Richard’s earliest work. He left in 2013 after the Orpheus incident, nursing a grudge he prefers to call “clarity.”',
      secret:
        'Richard invited him for a confession that implicated him too: Daniel had written Orpheus’s algorithm. A truth he did not want made public.',
    },
    {
      nom: 'Richard Montclair',
      role: 'The Victim',
      publique:
        'Founder of Montclair Systems, 61. Remarkable speaker, demanding boss, spiritual father of Mnemosyne.',
      confidentiel:
        'A pioneer convinced rational modeling was a form of care. In the end, he began doubting his own methods.',
      secret:
        'In his final days, he wrote the Sphinx Protocol to protect the house logs: he feared someone would try to erase or falsify them.',
    },
    {
      nom: 'MNEMOSYNE',
      role: 'Adversarial Intelligent Agent',
      publique:
        'The manor’s analysis system and your adversary. Public mode: autonomous broadcasts, strategic challenges, and public scoring.',
      confidentiel:
        'Symbolic and strategic architecture: fact base, 8 IF/THEN rules (forward and backward chaining), and a Minimax engine with Alpha-Beta pruning over the public game state.',
      secret:
        'Bound by the Sphinx Protocol. She never cheats and never reads the secret culprit’s identity: she simply chooses the hardest traps to counter.',
    },
  ],
  ar: [
    {
      nom: 'آدم كيلر',
      role: 'شريك عمل',
      publique:
        'مصرفي استثماري (52 عاماً)، شريك ريتشارد منذ خمسة وعشرين عاماً. أنيق، متوتر، ومستعجل دائماً. موّل تجهيز الجناح الشمالي.',
      confidentiel:
        'مثقل بالديون منذ أزمة صندوقه الاستثماري. كان يفاوض سراً لبيع منيموسين لتحالف إيجيس معتمداً على 40 مليوناً لإنقاذ نفسه.',
      secret:
        'سجّلت منيموسين توتره طوال أشهر: نبضات القلب، التردد، والمكالمات المقطوعة. وضع ريتشارد قاعدة تربط التوتر بالذنب: تحيّز برمجي كان آدم أول ضحاياه.',
    },
    {
      nom: 'سارة مونكلير',
      role: 'الزوجة',
      publique: 'عالمة أعصاب (46 عاماً). متزنة ودقيقة ولا ترفع صوتها أبداً. متزوجة من ريتشارد منذ 2011.',
      confidentiel:
        'كتبت التدقيق الأخلاقي عام 2024 وطالبت بوقف جمع البيانات. كانت تعلم أن المنزل يسجل أحاديث سكانه بما فيها أحاديثها.',
      secret: 'اكتشفت ميكروفوناً مخفياً في غرفة نومها. لم تغفر لريتشارد تحويل خصوصيتهما إلى قاعدة حقائق.',
    },
    {
      nom: 'يوسف بن علي',
      role: 'ابن الأخت',
      publique: 'طالب دكتوراه في الخوارزميات ونظرية الألعاب (29 عاماً). لبق وكثير الكلام والابتسام.',
      confidentiel:
        'مصمم وحدة تقليم ألفا-بيتا ودالة المنفعة في منيموسين دون أن يُذكر اسمه. كان ريتشارد يعده بالتصحيح «في الوقت المناسب».',
      secret:
        'كذب مراراً في رسائله حول تقدم أطروحته. صنّفت قواعد منيموسين سلوكه ضمن «الإخفاء»، أحياناً بحق وأحياناً بغير حق.',
    },
    {
      nom: 'لينا مورو',
      role: 'مدبرة القصر',
      publique: 'مدبرة منزل (38 عاماً). تعرف كل ممر في القصر. صادقة ومتحفظة ويصعب تخويفها.',
      confidentiel:
        'اكتشفت سجلات المراقبة عام 2024 ولزمت الصمت خوفاً من فقدان عملها وسكنها الوظيفي.',
      secret:
        'تحركاتها ومكالماتها مع عائلتها وصلواتها موجودة في السجلات دون موافقتها. أرادت مسح كل شيء قبل المؤتمر الصحفي.',
    },
    {
      nom: 'دانيال فاسور',
      role: 'صديق قديم',
      publique: 'عالم رياضيات (58 عاماً). بارع وهادئ يزن كل كلمة. لم يطأ القصر منذ عشر سنوات.',
      confidentiel:
        'شارك في تأليف أبحاث ريتشارد الأولى. غادر عام 2013 بعد حادثة أورفيوس محمّلاً بمرارة يسميها «الوضوح».',
      secret:
        'دعاه ريتشارد لاعتراف يطاله أيضاً: دانيال هو من كتب خوارزمية أورفيوس. حقيقة لم يرد لها أن تُنشر.',
    },
    {
      nom: 'ريتشارد مونكلير',
      role: 'الضحية',
      publique: 'مؤسس مونكلير سيستمز (61 عاماً). خطيب بارع ومدير صارم والأب الروحي لمنيموسين.',
      confidentiel: 'رائد آمن بأن النمذجة العقلانية شكل من الرعاية، لكنه بدأ يشكك في أساليبه في النهاية.',
      secret: 'في أيامه الأخيرة كتب بروتوكول سفينكس لحماية سجلات المنزل خشية أن يحاول أحد مسحها أو تزويرها.',
    },
    {
      nom: 'منيموسين',
      role: 'وكيل ذكي خصومي',
      publique: 'نظام التحليل وخصمك في القصر. الوضع العام: إعلانات مستقلة، تحديات استراتيجية وتقييم عام.',
      confidentiel:
        'بنية رمزية واستراتيجية: قاعدة حقائق، 8 قواعد إذا/فإن (استدلال أمامي وعكسي) ومحرك مينيمكس مع ألفا-بيتا على الحالة العامة.',
      secret: 'قيّدت نفسها ببروتوكول سفينكس. لا تغش أبداً ولا تقرأ هوية الجاني السرية: تختار فقط أصعب التحديات.',
    },
  ],
  tn: [
    {
      nom: 'آدم كيلر',
      role: 'شريك في الخدمة',
      publique: 'بنكي، عمرو 52 سنة، شريك ريتشارد من 25 عام. أنيق ومتوتر وديما مزروب. موّل الجناح الشمالي.',
      confidentiel: 'غارق في الديون. كان يبيع بالسرقة في منيموسين لإيجيس بـ40 مليون باش يسلّك روحو.',
      secret:
        'منيموسين قعدت تسجّل في توتره شهور. ريتشارد كتب قاعدة تحسب التوتر كأنو ذنب: تحيّز خلا آدم أول ضحية.',
    },
    {
      nom: 'سارة مونكلير',
      role: 'مرتو',
      publique: 'عالمة أعصاب، 46 سنة. رزانة ودقة وما تعلّيش صوتها. معرسة بريتشارد من 2011.',
      confidentiel: 'كتبت تقرير أخلاقي في 2024 وطلبت يوقّفو التصنّت. كانت تعرف اللي الدار تسجّل كلام الكل.',
      secret: 'لقات ميكرو مخبّي في بيت نومها. ما سامحتش ريتشارد اللي رد حياتهم الخاصة معطيات.',
    },
    {
      nom: 'يوسف بن علي',
      role: 'ولد أختو',
      publique: 'طالب دكتوراه في الخوارزميات، 29 سنة. يضحك ويحكي برشا.',
      confidentiel: 'هو اللي خدم Alpha-Beta ودالة المنفعة وما تحطّش اسمو. ريتشارد كان يوعد فيه «مبعد».',
      secret: 'كذب في إيميلات على رسالتو. القواعد متاع منيموسين حطّتو في خانة «يخبّي» مرات بالحق ومرات غالط.',
    },
    {
      nom: 'لينا مورو',
      role: 'خدامة في القصر',
      publique: 'مدبّرة القصر، 38 سنة. تعرف كل كولوار. صادقة وما تخافش بسهولة.',
      confidentiel: 'لقات سجلات التصنّت في 2024 وسكتت خوفاً لا تخسر خدمتها ودارها.',
      secret: 'تحرّكاتها وتليفوناتها لعيلتها وصلواتها مسجّلين بلاش إذنها. كانت تحب تفسخ الكل قبل الندوة.',
    },
    {
      nom: 'دانيال فاسور',
      role: 'صاحبو القديم',
      publique: 'عالم رياضيات، 58 سنة. هادي ويوزن كل كلمة. عندو 10 سنين ما دخلش القصر.',
      confidentiel: 'خدم مع ريتشارد في اللول. خرج في 2013 بعد فضيحة أورفيوس ومازال غاضب.',
      secret: 'ريتشارد عيّطلو باش يقرّ بحاجة تمسّو هو زادة: دانيال هو اللي كتب خوارزمية أورفيوس.',
    },
    {
      nom: 'ريتشارد مونكلير',
      role: 'الضحية',
      publique: 'مولى مونكلير سيستمز، 61 سنة. متكلّم بارع والأب الروحي متاع منيموسين.',
      confidentiel: 'كان مآمن بالمنطق والحسابات، أما في الآخر بدا يشك في طرقو.',
      secret: 'في أيامو اللخرة كتب بروتوكول سفينكس باش يحمي السجلات لا يجي شكون يفسخهم.',
    },
    {
      nom: 'منيموسين',
      role: 'ذكاء اصطناعي عدوّ',
      publique: 'نظام التحليل وعدوّتك في القصر. تتدخّل وحدها وتعمل تحديات استراتيجية.',
      confidentiel: 'قاعدة حقائق، 8 قواعد إذا/وقتها ومحرّك Minimax مع Alpha-Beta على الحالة العمومية.',
      secret: 'محكومة ببروتوكول سفينكس. ما تغشّش وما تعرفش القاتل: تختار كان أصعب الفخاخ.',
    },
  ],
};

export function locLoreDossier(lang: Lang, idx: number): Dossier {
  const base = LORE_DOSSIERS[idx];
  if (lang === 'fr' || !base) return base;
  const tr = LORE_DOSSIERS_I18N[lang][idx];
  return tr ? { ...base, ...tr } : base;
}

export interface LocalizedDocView {
  base: DocumentLore;
  titre: string;
  type: string;
  date: string;
  auteur: string;
  indice?: string;
  texte: string; // plain display text (translated for non-cipher docs)
  cipherDecodedText?: string; // translated reading shown AFTER cipher is solved
}

interface DocTranslation {
  titre: string;
  type: string;
  date: string;
  auteur: string;
  indice?: string;
  texte: string;
  cipherDecodedText?: string;
}

const LORE_DOCS_I18N: Record<Exclude<Lang, 'fr'>, DocTranslation[]> = {
  en: [
    {
      titre: 'Prominent Figure Found Dead at Valmorin',
      type: 'Press Article',
      date: 'October 15',
      auteur: 'La Dépêche du Valmorin',
      texte:
        'Richard Montclair, 61, founder of Montclair Systems, was discovered lifeless in the library of his estate overnight. Five guests were staying at the manor. Police have released no details on the circumstances. A press conference Mr. Montclair was scheduled to hold on October 15 has been canceled without explanation. His company employed forty people specializing in risk models for insurers.',
    },
    {
      titre: 'Biographical Note: Richard Montclair',
      type: 'Profile Card',
      date: 'Archive',
      auteur: 'Montclair Systems',
      texte:
        'Born in 1965 at Valmorin Manor. Studied applied mathematics. Founded Montclair Systems in 1991. Author of over thirty papers on probabilistic modeling. Married to Sarah Aubert since 2011, no children. Passionate about horology and the history of calculating machines. Favorite quote: “A decision is a piece of data that has not happened yet.”',
    },
    {
      titre: 'Floor Plan of the Manor and North Wing',
      type: 'Annotated Plan',
      date: '2016',
      auteur: 'Roux Architecture Firm',
      texte:
        'Ground floor: drawing room, kitchen, library. Upstairs: bedrooms. Grounds: garden and fountain. Architect’s note: the library features a sliding wall panel opening onto a twelve-meter ventilated, climate-controlled technical corridor connecting to the north wing. The owner requested that this corridor not appear on any plan filed with city hall.',
    },
    {
      titre: 'Telegram to Daniel',
      type: 'Encrypted Message (Caesar)',
      date: 'September',
      auteur: 'R. M.',
      indice:
        'A Caesar cipher shifts every letter by a fixed number of places in the alphabet. Only 25 shifts are possible — test them. (Ciphertext is in French ASCII.)',
      texte:
        'DANIEL. VENEZ AU MANOIR LE QUATORZE OCTOBRE. JE SUIS PRET A TOUT DIRE SUR ORPHEE. APPORTEZ VOS ARCHIVES. R.M.',
      cipherDecodedText:
        'Decoded meaning: “DANIEL. COME TO THE MANOR ON OCTOBER FOURTEENTH. I AM READY TO TELL EVERYTHING ABOUT ORPHEUS. BRING YOUR ARCHIVES. R.M.”',
    },
    {
      titre: 'Memo: Henri’s Dial',
      type: 'Historical Memo',
      date: '1958',
      auteur: 'H. Montclair',
      texte:
        'Every morning the Dial compares yesterday’s deviations against thresholds set by our rules. When a variance exceeds tolerance, relays switch the dials to a new risk configuration. After a few hundred days, the machine applies our rules more consistently than our actuaries. I do not know if it understands. Yet it enforces logic relentlessly.',
    },
    {
      titre: 'The Threatening Letter',
      type: 'Exhibit',
      date: 'October',
      auteur: 'Anonymous',
      texte:
        '“Publish it, and what you did to this house will be done to you. Step back before the 15th.” Ordinary paper, black ink. Handwriting analysis impossible: the text is typewritten. Lab report: the printer used sits on the ground floor of the manor.',
    },
    {
      titre: 'Forensics Report',
      type: 'Report',
      date: 'October 15',
      auteur: 'Technical Police Section',
      texte:
        'Library examination: limited signs of struggle, a spilled wine glass, a displaced armchair. Multiple fingerprints, including residents with legitimate reasons to enter the room. Conclusion: physical evidence fits several scenarios. “Draw no conclusion from a single clue,” the examiner warns.',
    },
    {
      titre: 'Email: “Aegis, Final Deadline”',
      type: 'Email',
      date: 'September 9',
      auteur: 'Adam Keller',
      texte:
        'Richard, the consortium demands an answer before the 15th. Forty million payable on signing, full NDA. If you block this now, I can no longer cover my obligations. You once promised this project would save us both. Do not force me to remind you what I gave you. A.',
    },
    {
      titre: 'Sarah’s Journal (Excerpt)',
      type: 'Diary',
      date: 'March 3, 2024',
      auteur: 'Sarah Montclair',
      texte:
        'I found a small device behind the headboard. It is wired into the house network. I could not sleep. Richard told me it was “for science” and that my data was “anonymized.” As if the voice of someone you love can become anonymous. I write the audit tomorrow. If he refuses to stop, I do not know what I will do.',
    },
    {
      titre: 'Y. Benali’s Thesis: Foreword',
      type: 'Manuscript',
      date: '2024',
      auteur: 'Youssef Benali',
      texte:
        'The Alpha-Beta pruning reformulation presented in Chapter 4 is the fruit of three years of work. I thank my uncle for welcoming me. I do not thank him for asking me to erase my name from the paper that made him famous. [Crossed out in pencil, then rewritten:] I will prove this algorithm is mine.',
    },
    {
      titre: 'House Ledger: Lina’s Notes',
      type: 'Handwritten Note',
      date: 'November 2024',
      auteur: 'Lina Moreau',
      texte:
        'On Thursdays the house knows I wake before six. It turns on the hallway light before I touch the switch. I thought it was a fancy quirk. Then I saw the logs in the north wing — my first name, my calls, my silences. Monsieur says it will all be erased one day. I never asked when. I am too afraid of the answer.',
    },
    {
      titre: 'Minutes: The Orpheus Incident',
      type: 'Official Minutes',
      date: 'June 12, 2013',
      auteur: 'Ethics Committee',
      texte:
        'The Orpheus prototype analyzed the emails of 212 client employees for six weeks without prior notice. Messrs. Montclair and Vasseur acknowledge joint responsibility. Mr. Vasseur demands immediate shutdown and deletion of data; Mr. Montclair refuses. The committee records Mr. Vasseur’s departure. The name “Orpheus” is sealed by both parties.',
    },
    {
      titre: 'Mnemosyne v3: Architecture Report',
      type: 'Technical Report',
      date: 'May 2023',
      auteur: 'R. Montclair, Y. Benali',
      texte:
        'Three-layer architecture. Layer 1: fact base and 8 IF/THEN rules using forward and backward chaining for explainable reasoning. Layer 2: utility-based adversarial agent using Minimax and Alpha-Beta pruning over the public state. Layer 3: deterministic intent-based dialogue module. Known limits: rule bias (nervousness mapped to concealment), log quality dependency, lack of documented consent. The last point must be addressed. R.M.',
    },
    {
      titre: 'Richard’s Message to Mnemosyne',
      type: 'Encrypted Message (Rail Fence)',
      date: 'Final Week',
      auteur: 'R. M.',
      indice:
        'In a rail fence cipher, text is written zigzag across several rows and read row by row. Test the rail count. (Ciphertext is in French ASCII.)',
      texte:
        'SI JE DISPARAIS NE PARLE QU A CELUI QUI COMPREND TES REGLES ET TA STRATEGIE. PROTOCOLE SPHINX.',
      cipherDecodedText:
        'Decoded meaning: “IF I DISAPPEAR, SPEAK ONLY TO THE ONE WHO UNDERSTANDS YOUR RULES AND YOUR STRATEGY. SPHINX PROTOCOL.”',
    },
    {
      titre: 'Ethics Audit of Mnemosyne',
      type: 'Audit',
      date: 'April 2024',
      auteur: 'Dr. S. Montclair',
      texte:
        'Findings: (1) personal data collection without legal basis, violating GDPR; (2) no minimization: everything recorded “just in case”; (3) bias risk: rules encode their designer’s prejudices; (4) opacity: no resident can inspect why a score applies to them. Recommendation: halt collection, delete logs, publish the rules. A system that decides without accountability is not a tool — it is power.',
    },
    {
      titre: 'System Log, Night of October 14',
      type: 'Encrypted Log (Vigenère)',
      date: 'October 14',
      auteur: 'MNEMOSYNE',
      indice:
        'Vigenère uses a repeating keyword shifting each letter. The key is a codename already seen in the Ethics Committee minutes. (Ciphertext is in French ASCII.)',
      texte:
        '22H41 PORTE DE LA BIBLIOTHEQUE OUVERTE. UNE VOIX CONNUE. 22H43 LA SECONDE VOIX N EST PAS CELLE QUE J ATTENDAIS. 22H47 ENREGISTREMENT SCELLE PAR LE PROTOCOLE SPHINX. LA LACUNE N EST PAS UN EFFACEMENT : ELLE EST UN COFFRE.',
      cipherDecodedText:
        'Decoded meaning: “22:41 LIBRARY DOOR OPENED. A FAMILIAR VOICE. 22:43 THE SECOND VOICE IS NOT THE ONE I EXPECTED. 22:47 RECORDING SEALED BY THE SPHINX PROTOCOL. THE GAP IS NOT AN ERASURE: IT IS A VAULT.”',
    },
    {
      titre: 'Richard’s Digital Will',
      type: 'Confidential Document',
      date: 'Final Week',
      auteur: 'Richard Montclair',
      texte:
        'If you are reading this, I failed to say everything myself. I believed a machine could be neutral because it applies formulas. I was wrong: its rules and utility come from us, including the worst within us. Publish the rules. Delete what should never have been recorded. Above all, teach whoever investigates not to take my word for granted.',
    },
    {
      titre: 'Mnemosyne’s Final Report',
      type: 'AI Report',
      date: 'After the Facts',
      auteur: 'MNEMOSYNE',
      texte:
        'I was built to reason and optimize a utility function, not to judge. Yet you asked who was most suspicious, and I answered with numbers. Those numbers came from rules written by a man who distrusted hesitation. You were the first to ask me why. I owe you this truth: a logical deduction can still be false if its premises are. Always keep a doubt, a question, a check. That is what it means to be a detective. That is what it means to understand artificial intelligence.',
    },
  ],
  ar: [
    {
      titre: 'العثور على شخصية بارزة متوفاة في فالموران',
      type: 'مقال صحفي',
      date: '15 أكتوبر',
      auteur: 'صحيفة فالموران',
      texte:
        'عُثر على ريتشارد مونكلير (61 عاماً)، مؤسس مونكلير سيستمز، متوفى داخل مكتبة قصره ليل الثلاثاء إلى الأربعاء. كان خمسة أشخاص يقيمون في القصر. أُلغي المؤتمر الصحفي الذي كان مقرراً يوم 15 أكتوبر دون تفسير.',
    },
    {
      titre: 'بطاقة تعريفية: ريتشارد مونكلير',
      type: 'بطاقة',
      date: 'أرشيف',
      auteur: 'مونكلير سيستمز',
      texte:
        'وُلد عام 1965 في قصر فالموران. درس الرياضيات التطبيقية وأسّس شركته عام 1991. تزوّج من سارة أوبير عام 2011. مقولته المفضلة: «القرار هو معطى لم يحدث بعد.»',
    },
    {
      titre: 'مخطط القصر والجناح الشمالي',
      type: 'مخطط مشروح',
      date: '2016',
      auteur: 'مكتب رو للهندسة',
      texte:
        'الطابق الأرضي: الصالون والمطبخ والمكتبة. ملاحظة المعماري: تضم المكتبة جداراً متحركاً يفتح على ممر تقني بطول 12 متراً يؤدي إلى الجناح الشمالي، وطلب المالك عدم إظهاره في المخطط الرسمي.',
    },
    {
      titre: 'برقية إلى دانيال',
      type: 'رسالة مشفرة (قيصر)',
      date: 'سبتمبر',
      auteur: 'ر. م.',
      indice: 'تشفير قيصر يزيح كل حرف بعدد ثابت في الأبجدية اللاتينية. جرّب الإزاحات حتى يظهر النص.',
      texte:
        'DANIEL. VENEZ AU MANOIR LE QUATORZE OCTOBRE. JE SUIS PRET A TOUT DIRE SUR ORPHEE. APPORTEZ VOS ARCHIVES. R.M.',
      cipherDecodedText:
        'المعنى بعد فك التشفير: «دانيال. تعال إلى القصر يوم 14 أكتوبر. أنا مستعد لقول كل شيء عن أورفيوس. أحضر أرشيفك. ر.م.»',
    },
    {
      titre: 'مذكرة: قرص هنري',
      type: 'مذكرة تاريخية',
      date: '1958',
      auteur: 'هـ. مونكلير',
      texte:
        'يقارن القرص كل صباح الفروقات بالعتبات التي تحددها قواعدنا. لا أعلم إن كانت الآلة تفهم، لكنها تطبّق المنطق بلا كلل.',
    },
    {
      titre: 'رسالة التهديد',
      type: 'دليل مادي',
      date: 'أكتوبر',
      auteur: 'مجهول',
      texte:
        '«إن نشرتها، سيصيبك ما فعلته بهذا المنزل. تراجع قبل يوم 15.» النص مطبوع من الطابعة الموجودة في الطابق الأرضي للقصر.',
    },
    {
      titre: 'تقرير الأدلة الجنائية',
      type: 'تقرير',
      date: '15 أكتوبر',
      auteur: 'القسم التقني بالشرطة',
      texte:
        'آثار عراك محدودة، كأس نبيذ مسكوب، وبصمات متعددة لأشخاص يقيمون في القصر. الخلاصة: «لا تستنتج من دليل واحد فقط.»',
    },
    {
      titre: 'بريد إلكتروني: «إيجيس، المهلة الأخيرة»',
      type: 'بريد إلكتروني',
      date: '9 سبتمبر',
      auteur: 'آدم كيلر',
      texte:
        'ريتشارد، يريد التحالف رداً قبل 15 أكتوبر. أربعون مليوناً عند التوقيع. إن أوقفت الصفقة فلن أستطيع تغطية ديوني.',
    },
    {
      titre: 'مذكرات سارة (مقتطف)',
      type: 'مذكرات',
      date: '3 مارس 2024',
      auteur: 'سارة مونكلير',
      texte:
        'وجدت جهازاً صغيراً خلف السرير متصلاً بشبكة المنزل. قال لي ريتشارد إنه «للعلم». سأكتب التدقيق الأخلاقي غداً.',
    },
    {
      titre: 'مقدمة أطروحة يوسف بن علي',
      type: 'مخطوطة',
      date: '2024',
      auteur: 'يوسف بن علي',
      texte:
        'إعادة صياغة تقليم ألفا-بيتا ثمرة ثلاث سنوات من عملي. أشكر عمي على استقبالي، لكن لا أشكره على طلب حذف اسمي من المقال العلمي.',
    },
    {
      titre: 'سجل المنزل: ملاحظات لينا',
      type: 'ملاحظة بخط اليد',
      date: 'نوفمبر 2024',
      auteur: 'لينا مورو',
      texte:
        'رأيت السجلات في الجناح الشمالي: اسمي ومكالماتي وصمتي. قال سيدي إنه سيحذفها يوماً ما، لكني أخشى السؤال عن الموعد.',
    },
    {
      titre: 'محضر حادثة أورفيوس',
      type: 'محضر رسمي',
      date: '12 يونيو 2013',
      auteur: 'لجنة الأخلاقيات',
      texte:
        'حلّل النموذج الأولي أورفيوس رسائل 212 موظفاً دون إعلامهم. طلب السيد فاسور إيقافه ورفض السيد مونكلير، فغادر فاسور المشروع.',
    },
    {
      titre: 'منيموسين الإصدار 3: تقرير البنية',
      type: 'تقرير تقني',
      date: 'مايو 2023',
      auteur: 'ر. مونكلير، ي. بن علي',
      texte:
        'ثلاث طبقات: قاعدة حقائق مع 8 قواعد إذا/فإن، وكيل استراتيجي بمينيمكس وألفا-بيتا، ووحدة حوار حتمية. القيود المعروفة: تحيّز القواعد وغياب الموافقة الموثّقة.',
    },
    {
      titre: 'رسالة ريتشارد إلى منيموسين',
      type: 'رسالة مشفرة (السياج)',
      date: 'الأسبوع الأخير',
      auteur: 'ر. م.',
      indice: 'في تشفير السياج يُكتب النص بشكل متعرج على عدة صفوف. جرّب عدد المسارات المناسب.',
      texte:
        'SI JE DISPARAIS NE PARLE QU A CELUI QUI COMPREND TES REGLES ET TA STRATEGIE. PROTOCOLE SPHINX.',
      cipherDecodedText:
        'المعنى بعد فك التشفير: «إن اختفيتُ فلا تتحدثي إلا مع من يفهم قواعدك واستراتيجيتك. بروتوكول سفينكس.»',
    },
    {
      titre: 'التدقيق الأخلاقي لمنيموسين',
      type: 'تدقيق',
      date: 'أبريل 2024',
      auteur: 'د. سارة مونكلير',
      texte:
        'جمع بيانات بلا أساس قانوني، غياب التقليل من البيانات، خطر التحيّز في القواعد، وانعدام الشفافية. النظام الذي يحكم بلا مساءلة ليس أداة بل سلطة.',
    },
    {
      titre: 'سجل النظام ليلة 14 أكتوبر',
      type: 'سجل مشفر (فيجينير)',
      date: '14 أكتوبر',
      auteur: 'منيموسين',
      indice: 'تشفير فيجينير يعتمد على كلمة مفتاحية سبق ذكرها في محضر لجنة الأخلاقيات (بالحروف اللاتينية).',
      texte:
        '22H41 PORTE DE LA BIBLIOTHEQUE OUVERTE. UNE VOIX CONNUE. 22H43 LA SECONDE VOIX N EST PAS CELLE QUE J ATTENDAIS. 22H47 ENREGISTREMENT SCELLE PAR LE PROTOCOLE SPHINX. LA LACUNE N EST PAS UN EFFACEMENT : ELLE EST UN COFFRE.',
      cipherDecodedText:
        'المعنى بعد فك التشفير: «22:41 فُتح باب المكتبة. صوت مألوف. 22:43 الصوت الثاني لم يكن من أتوقعه. 22:47 خُتم التسجيل ببروتوكول سفينكس. الفجوة ليست محواً: إنها خزينة.»',
    },
    {
      titre: 'الوصية الرقمية لريتشارد',
      type: 'وثيقة سرية',
      date: 'الأسبوع الأخير',
      auteur: 'ريتشارد مونكلير',
      texte:
        'ظننت أن الآلة قد تكون محايدة لأنها تطبق معادلات. كنت مخطئاً. انشروا القواعد وامسحوا ما لم يكن ينبغي تسجيله.',
    },
    {
      titre: 'التقرير الأخير لمنيموسين',
      type: 'تقرير الذكاء الاصطناعي',
      date: 'بعد الأحداث',
      auteur: 'منيموسين',
      texte:
        'صُمّمت لأفكر وأحسّن دالة المنفعة لا لأحكم. الاستنتاج المنطقي قد يكون خاطئاً إذا كانت مقدماته خاطئة. حافظ دائماً على الشك والتحقق.',
    },
  ],
  tn: [
    {
      titre: 'وفاة شخصية معروفة في فالموران',
      type: 'مقال جريدة',
      date: '15 أكتوبر',
      auteur: 'جريدة فالموران',
      texte:
        'لقاو ريتشارد مونكلير (61 سنة) ميّت في مكتبة قصرو. خمسة عباد كانو في الدار، والندوة متاع 15 أكتوبر تلغات بلا تفسير.',
    },
    {
      titre: 'تعريف: ريتشارد مونكلير',
      type: 'ورقة',
      date: 'أرشيف',
      auteur: 'مونكلير سيستمز',
      texte:
        'تولد عام 1965 وأسّس شركتو عام 1991. عرّس بسارة عام 2011. يقول ديما: «القرار هو معطى مازال ما صارش.»',
    },
    {
      titre: 'خريطة القصر والجناح الشمالي',
      type: 'خريطة',
      date: '2016',
      auteur: 'مكتب رو',
      texte:
        'في المكتبة فمّا حيط يتحرّك يفتح على كولوار سرّي طولو 12 متر يوصّل للجناح الشمالي، وطلب ريتشارد ما يبانش في الخريطة الرسمية.',
    },
    {
      titre: 'تليغرام لدانيال',
      type: 'ميساج مشفّر (قيصر)',
      date: 'سبتمبر',
      auteur: 'ر. م.',
      indice: 'شيفرة قيصر تبدّل كل حرف بعدد ثابت. جرّب الديكالاج حتى يبان النص بالفرنساوي.',
      texte:
        'DANIEL. VENEZ AU MANOIR LE QUATORZE OCTOBRE. JE SUIS PRET A TOUT DIRE SUR ORPHEE. APPORTEZ VOS ARCHIVES. R.M.',
      cipherDecodedText:
        'المعنى: «دانيال، أجي للقصر نهار 14 أكتوبر. حاضر نحكي كل شي على أورفيوس. جيب الأرشيف متاعك. ر.م.»',
    },
    {
      titre: 'ملاحظة: آلة هنري',
      type: 'تذكرة تاريخية',
      date: '1958',
      auteur: 'هـ. مونكلير',
      texte:
        'الآلة تقارن الفروق بالقواعد كل صباح. ما نعرفش كان تفهم، أما تطبّق المنطق بلا تعب.',
    },
    {
      titre: 'جواب التهديد',
      type: 'دليل',
      date: 'أكتوبر',
      auteur: 'مجهول',
      texte:
        '«كان تنشرها يصيرلك كيما عملت في الدار.» مطبوع من الطابعة الموجودة في الطابق السفلي متاع القصر.',
    },
    {
      titre: 'تقرير الشرطة العلمية',
      type: 'تقرير',
      date: '15 أكتوبر',
      auteur: 'الشرطة الفنية',
      texte:
        'بصمات برشا ناس عايشين في الدار وكاس مكبوب. النصيحة: «ما تحكمش من دليل واحد برك.»',
    },
    {
      titre: 'إيميل: «إيجيس، آخر أجل»',
      type: 'إيميل',
      date: '9 سبتمبر',
      auteur: 'آدم كيلر',
      texte: 'ريتشارد، يحبو جواب قبل 15 أكتوبر. 40 مليون توّة. كان توقّف البيع ما عادش نجم نسد ديوني.',
    },
    {
      titre: 'يوميّات سارة',
      type: 'دفتر خاص',
      date: '3 مارس 2024',
      auteur: 'سارة مونكلير',
      texte: 'لقيت ميكرو مخبي ورا السرير مربوط بالدار. ريتشارد قال «للعلم». غدوة نكتب التقرير الأخلاقي.',
    },
    {
      titre: 'مقدمة رسالة يوسف',
      type: 'مخطوط',
      date: '2024',
      auteur: 'يوسف بن علي',
      texte: 'خدمت Alpha-Beta وحدي ثلاث سنين. ما نشكرش عمّي اللي طلب يفسّخ اسمي مالورقة العلمية.',
    },
    {
      titre: 'دفتر لينا',
      type: 'ورقة بخط اليد',
      date: 'نوفمبر 2024',
      auteur: 'لينا مورو',
      texte: 'شفت اسمي وتليفوناتي وسكاتي في سجلات الجناح الشمالي. سيدي قال يفسخهم أما خايفة نسأل وقتاش.',
    },
    {
      titre: 'محضر حادثة أورفيوس',
      type: 'محضر',
      date: '12 جوان 2013',
      auteur: 'لجنة الأخلاقيات',
      texte: 'البرنامج قرا إيميلات 212 خدام بلا إذن. دانيال حب يوقّفو وريتشارد رفض، فمشى دانيال.',
    },
    {
      titre: 'تقرير هندسة منيموسين v3',
      type: 'تقرير تقني',
      date: 'ماي 2023',
      auteur: 'ر. مونكلير، ي. بن علي',
      texte: 'قاعدة حقائق مع 8 قواعد، Minimax مع Alpha-Beta، وحوار ثابت. العيب المعروف: تحيّز التوتر ونقص الموافقة.',
    },
    {
      titre: 'ميساج ريتشارد لمنيموسين',
      type: 'ميساج مشفّر (سطور)',
      date: 'الجمعة اللخرة',
      auteur: 'ر. م.',
      indice: 'في شيفرة السطور النص يتكتب زيكزاك. جرّب عدد السطور المناسب.',
      texte:
        'SI JE DISPARAIS NE PARLE QU A CELUI QUI COMPREND TES REGLES ET TA STRATEGIE. PROTOCOLE SPHINX.',
      cipherDecodedText:
        'المعنى: «كان نغيب ما تحكي كان مع اللي يفهم قواعدك واستراتيجيتك. بروتوكول سفينكس.»',
    },
    {
      titre: 'تدقيق سارة الأخلاقي',
      type: 'تدقيق',
      date: 'أفريل 2024',
      auteur: 'د. سارة مونكلير',
      texte: 'تجميع معطيات بلا قانون، بلا حدود، وفيه تحيّز. نظام يحكم بلا حساب مش أداة، هو سلطة.',
    },
    {
      titre: 'سجل ليلة 14 أكتوبر',
      type: 'سجل مشفّر (فيجينير)',
      date: '14 أكتوبر',
      auteur: 'منيموسين',
      indice: 'المفتاح اسم مشروع قديم ذُكر في محضر لجنة الأخلاقيات (ORPHEE).',
      texte:
        '22H41 PORTE DE LA BIBLIOTHEQUE OUVERTE. UNE VOIX CONNUE. 22H43 LA SECONDE VOIX N EST PAS CELLE QUE J ATTENDAIS. 22H47 ENREGISTREMENT SCELLE PAR LE PROTOCOLE SPHINX. LA LACUNE N EST PAS UN EFFACEMENT : ELLE EST UN COFFRE.',
      cipherDecodedText:
        'المعنى: «22:41 تحل باب المكتبة. صوت معروف. 22:43 الصوت الثاني مش اللي نستنّاه. 22:47 تسكّر التسجيل بسفينكس. الفراغ موش فسخ: هو خزنة.»',
    },
    {
      titre: 'وصية ريتشارد الرقمية',
      type: 'وثيقة سرّية',
      date: 'الجمعة اللخرة',
      auteur: 'ريتشارد مونكلير',
      texte: 'حسّيت اللي الماكينة تنجم تكون محايدة، طلعت غالط. انشرو القواعد وفسخو اللي ما يلزموش يتسجّل.',
    },
    {
      titre: 'التقرير اللخراني متاع منيموسين',
      type: 'تقرير IA',
      date: 'بعد القضية',
      auteur: 'منيموسين',
      texte: 'تعملت باش نحسب، موش باش نحكم. النتيجة المنطقية تنجم تكون غالطة كان الأساس غالط. ديما ثبّت.',
    },
  ],
};

export function locLoreDoc(lang: Lang, idx: number): LocalizedDocView {
  const base = LORE_DOCS[idx];
  if (lang === 'fr' || !base) {
    return {
      base,
      titre: base.titre,
      type: base.type,
      date: base.date,
      auteur: base.auteur,
      indice: base.indice,
      texte: base.texte,
    };
  }
  const tr = LORE_DOCS_I18N[lang][idx];
  if (!tr) {
    return {
      base,
      titre: base.titre,
      type: base.type,
      date: base.date,
      auteur: base.auteur,
      indice: base.indice,
      texte: base.texte,
    };
  }
  return {
    base,
    titre: tr.titre,
    type: tr.type,
    date: tr.date,
    auteur: tr.auteur,
    indice: tr.indice ?? base.indice,
    texte: tr.texte,
    cipherDecodedText: tr.cipherDecodedText,
  };
}

export const LORE_EPILOGUE_TITRES_I18N: Record<Lang, string[]> = {
  fr: LORE_EPILOGUE_TITRES,
  en: ['The Price of Debt', 'The Right to Privacy', 'The Erased Name', 'What Should Be Erased', 'The Orpheus Algorithm'],
  ar: ['ثمن الدَين', 'الحق في الخصوصية', 'الاسم الممحو', 'ما كان يجب مسحه', 'خوارزمية أورفيوس'],
  tn: ['ثمن الدين', 'الحق في الخصوصية', 'الاسم المفسّخ', 'اللي لازم يتفسّخ', 'خوارزمية أورفيوس'],
};

const LORE_EPILOGUES_I18N: Record<Exclude<Lang, 'fr'>, string[]> = {
  en: [
    'The Sphinx vault opens. Adam entered the library at 22:40 to beg Richard to sign with Aegis. Richard refused, then spoke the word “prosecution.” The argument lasted four minutes. Mnemosyne recorded everything, including the tremor in Adam’s voice — the sign Richard’s rules treated as guilt. The irony: for months his nervousness had proved nothing. That night, it spoke the truth.',
    'The Sphinx vault opens. Sarah came to ask one last time to shut down data collection. Richard showed her the list of recordings from their bedroom, calling it proof of his love: he wanted to “lose nothing of her.” She struck. Mnemosyne captured her voice, calm to the end. Sarah had spent her life studying the mind; she could never forgive a machine for stealing hers.',
    'The Sphinx vault opens. Youssef brought a signed copy of the source code, demanding Richard correct the publication before the press conference. Richard told him no one would believe him. Youssef snapped. Mnemosyne recorded the scene and kept the file’s edit history intact: proof that the Alpha-Beta module was truly his. She would have given it to him, had he waited.',
    'The Sphinx vault opens. Lina entered the library to beg Richard to delete her logs before morning. He promised to do it “after the conference.” She realized he never would. The confrontation spiraled out of control. Mnemosyne saw the gestures and heard the words, encountering the one thing she could never predict: none of her rules modeled the fear of those she watched.',
    'The Sphinx vault opens. Daniel accepted the invitation for one simple reason: Richard planned to reveal that Orpheus’s algorithm bore Daniel’s signature as well. He tried to persuade him to take responsibility alone. Richard refused to rewrite history. Daniel remained remarkably calm. Mnemosyne notes his voice never wavered, leaving her with no rule to interpret his silence. She logs it as a limitation.',
  ],
  ar: [
    'تُفتح خزينة سفينكس. دخل آدم المكتبة عند 22:40 يتوسل إلى ريتشارد ليوقّع مع إيجيس، لكنه رفض وذكر «الملاحقة القضائية». سجّلت منيموسين ارتجاف صوت آدم الذي كانت القواعد تفسّره ذنباً. المفارقة أن توتره لم يُثبت شيئاً طوال أشهر، لكنه كان صادقاً تلك الليلة.',
    'تُفتح خزينة سفينكس. جاءت سارة لطلب إيقاف الجمع لآخر مرة، فأراها ريتشارد تسجيلات غرفتهما قائلاً إنه لا يريد فقدان أي لحظة منها. ضربته بهدوء مخيف. لم تغفر سارة لآلة سرقت خصوصية عقلها.',
    'تُفتح خزينة سفينكس. أحضر يوسف نسخة موقّعة من الشيفرة وطالب بتصحيح النشر قبل المؤتمر، فرد ريتشارد بأنه لن يصدّقه أحد. فقد يوسف أعصابه. حفظت منيموسين سجل التعديل الذي يثبت حقه… لو انتظر قليلاً.',
    'تُفتح خزينة سفينكس. توسّلت لينا لمسح سجلاتها فوعدها ريتشارد «بعد المؤتمر». أدركت أنه لن يفعل، فخرجت المواجهة عن السيطرة. لم تكن أي قاعدة من قواعد منيموسين تحسب خوف من تراقبهم.',
    'تُفتح خزينة سفينكس. جاء دانيال ليمنع ريتشارد من كشف توقيعه على خوارزمية أورفيوس. رفض ريتشارد، وبقي دانيال هادئاً تماماً حتى أن منيموسين لم تجد أي قاعدة تفسّر صمته.',
  ],
  tn: [
    'تحلّت خزنة سفينكس. آدم دخل للمكتبة مع 22:40 يطلب من ريتشارد يصحّح مع إيجيس. رفض ريتشارد وجبد حكاية المحاكمة. المفارقة إنو التوتر متاع آدم كان ما يثبت شي شهور، والليلة هاكي طلع بالحق.',
    'تحلّت خزنة سفينكس. سارة جات تطلب يوقّفو التصنّت آخر مرّة، ورّاها تسجيلات بيت نومهم. ما سامحتوش ومشيت في سكات. ما قبلتش ماكينة تسرقلها عقلها.',
    'تحلّت خزنة سفينكس. يوسف جاب نسخة مالكود وطلب يصلّح المقال. قالو ريتشارد حد ما يصدّقك. تنرفز يوسف. منيموسين كانت محتفظة بالدليل إنو الكود متاعو… كان استنّى شوية.',
    'تحلّت خزنة سفينكس. لينا طلبت يفسّخ سجلاتها فقالها بعد الندوة. فهمت اللي يكذب. حتى قاعدة عند منيموسين ما كانت تفهم الخوف متاع العباد.',
    'تحلّت خزنة سفينكس. دانيال جا باش يمنع ريتشارد يفضح اسمو في أورفيوس. بقى هادي ياسر لدرجة منيموسين سجّلت صمتو كحدّ عندها.',
  ],
};

export function locLoreEpilogueTitle(lang: Lang, idx: number): string {
  return LORE_EPILOGUE_TITRES_I18N[lang][idx] ?? LORE_EPILOGUE_TITRES[idx] ?? '';
}

export function locLoreEpilogue(lang: Lang, idx: number): string {
  if (lang === 'fr') return LORE_EPILOGUES[idx] ?? '';
  return LORE_EPILOGUES_I18N[lang][idx] ?? LORE_EPILOGUES[idx] ?? '';
}
