// Complete 4-language localization for expert rules, strategy traps, riddles,
// interrogation dialogue, deductions, and runtime toasts/notifications.
// Original French gameEngine.ts and strategyGame.ts remain completely untouched.

import {
  Lang,
  locClueName,
  locQuestion,
  locRoomName,
  locSuspectName,
  locTrapName,
} from '../i18n';
import { REGLES_TEXTE } from '../gameEngine';
import {
  RIDDLES,
  strategyCheckRiddleAnswer,
  strategyResponseName,
  strategyTrapChoiceLabel,
  strategyTrapObjective,
  strategyTrapPrompt,
} from '../strategyGame';
import { textNormaliser } from '../textUtils';
import {
  Contradiction,
  Declaration,
  Fait,
  Game,
  NiveauAide,
  OrigineFait,
  Personnalite,
  Piece,
  StrategyResponse,
  StrategyTrap,
  TypeFait,
  TypeIndice,
  Verification,
} from '../types';

// ==================== 8 EXPERT RULES ====================

export const REGLES_TEXTE_I18N: Record<Lang, string[]> = {
  fr: REGLES_TEXTE,
  en: [
    'R1: IF Fingerprints clue is incriminating THEN fingerprints at the crime scene (+40)',
    'R2: IF tension confession OR incriminating threat letter THEN motive (+20)',
    'R3: IF any other incriminating clue THEN damning evidence (+15)',
    'R4: IF suspect claims to be in the library THEN presence at the scene (+15)',
    'R5: IF alibi declared AND clue attests another room THEN false alibi (+30)',
    'R6: IF false alibi THEN contradiction (+20 if major)',
    'R7: IF lie AND clue linked to the question THEN contradiction (+20 if major)',
    'R8: IF exonerating clue THEN proof of innocence (-50)',
  ],
  ar: [
    'ق1: إذا كان دليل البصمات مُديناً فإن البصمات في مسرح الجريمة (+40)',
    'ق2: إذا وُجد اعتراف بتوتر أو رسالة تهديد مُدينة فإن الدافع ثابت (+20)',
    'ق3: إذا وُجد دليل مُدين آخر فإن الدليل قاطع (+15)',
    'ق4: إذا صرّح بوجوده في المكتبة فإن الوجود في مسرح الجريمة ثابت (+15)',
    'ق5: إذا صرّح بعذر ودلّ الدليل على غرفة أخرى فإن العذر كاذب (+30)',
    'ق6: إذا كان العذر كاذباً فإن التناقض ثابت (+20 إن كان خطيراً)',
    'ق7: إذا وُجد كذب ودليل مرتبط بالسؤال فإن التناقض ثابت (+20 إن كان خطيراً)',
    'ق8: إذا كان الدليل مبرّئاً فإن البراءة مرجّحة (-50)',
  ],
  tn: [
    'ق1: إذا البصمات تدين وقتها بصمات في مسرح الجريمة (+40)',
    'ق2: إذا اعترف بمشاكل ولا جواب تهديد يدين وقتها دافع (+20)',
    'ق3: إذا دليل آخر يدين وقتها دليل قوي (+15)',
    'ق4: إذا قال كان في المكتبة وقتها موجود في المسرح (+15)',
    'ق5: إذا عطى عذر والدليل يقول كان في بيت أخرى وقتها عذر كاذب (+30)',
    'ق6: إذا عذر كاذب وقتها تناقض (+20 كان خطير)',
    'ق7: إذا كذبة ودليل مربوط بالسؤال وقتها تناقض (+20 كان خطير)',
    'ق8: إذا دليل يبرّئ وقتها دليل براءة (-50)',
  ],
};

// ==================== RIDDLES ====================

interface RiddleTranslation {
  titre: string;
  question: string;
  indice: string;
  explication: string;
  extraAnswers: string[];
}

export const RIDDLES_I18N: Record<Exclude<Lang, 'fr'>, RiddleTranslation[]> = {
  en: [
    {
      titre: 'Search Protocol',
      question:
        'In Alpha-Beta pruning, which mathematical condition between alpha and beta triggers an immediate cutoff? (e.g. a>=b)',
      indice: 'MAX’s guaranteed lower bound meets or exceeds MIN’s upper bound.',
      explication:
        'When α ≥ β, no remaining move in that subtree can improve the parent’s choice.',
      extraAnswers: ['alpha>=beta', 'beta<=alpha', 'a>=b'],
    },
    {
      titre: 'Symbolic Reasoning',
      question:
        'What is the name of the expert-system reasoning method that starts from known facts to deduce new conclusions?',
      indice: 'Two words: forward … (data-driven).',
      explication:
        'Forward chaining starts from the fact base and fires IF/THEN rules until a fixed point.',
      extraAnswers: ['forward chaining', 'forward', 'data driven'],
    },
    {
      titre: 'Agent Architecture',
      question:
        'In the PEAS model, which word names the components through which an agent perceives its environment?',
      indice: 'One English word (singular or plural).',
      explication: 'PEAS: Performance, Environment, Actuators, and Sensors.',
      extraAnswers: ['sensor', 'sensors', 'capteur', 'capteurs'],
    },
    {
      titre: 'Goal-Driven Reasoning',
      question:
        'Which inference mode starts from a target hypothesis to check which facts are missing from the base?',
      indice: 'Two words: backward … (goal-driven).',
      explication: 'Backward chaining traces from conclusions back to their required premises.',
      extraAnswers: ['backward chaining', 'backward', 'goal driven'],
    },
  ],
  ar: [
    {
      titre: 'بروتوكول البحث',
      question:
        'في تقليم ألفا-بيتا، ما الشرط الرياضي بين alpha وbeta الذي يفعّل القطع الفوري؟ (مثال: a>=b)',
      indice: 'الحد الأدنى المضمون للاعب MAX يساوي أو يتجاوز حد MIN.',
      explication: 'عندما α ≥ β لا يمكن لأي حركة متبقية تحسين قرار الأب.',
      extraAnswers: ['alpha>=beta', 'beta<=alpha', 'a>=b', 'ألفا>=بيتا'],
    },
    {
      titre: 'الاستدلال الرمزي',
      question:
        'ما اسم أسلوب الاستدلال في النظام الخبير الذي ينطلق من الحقائق المعروفة لاستنتاج نتائج جديدة؟',
      indice: 'كلمتان: الاستدلال … (الموجَّه بالبيانات).',
      explication: 'ينطلق الاستدلال الأمامي من قاعدة الحقائق ويفعّل القواعد حتى نقطة الثبات.',
      extraAnswers: ['الاستدلال الامامي', 'استدلال امامي', 'التسلسل الامامي', 'forward chaining', 'forward'],
    },
    {
      titre: 'معمارية الوكيل',
      question:
        'في نموذج PEAS، ما الكلمة التي تصف العناصر التي يدرك عبرها الوكيل بيئته؟',
      indice: 'كلمة واحدة (مفرد أو جمع).',
      explication: 'PEAS: الأداء، البيئة، المشغّلات، والمستشعرات.',
      extraAnswers: ['مستشعرات', 'مستشعر', 'المستشعرات', 'حساسات', 'sensors', 'sensor'],
    },
    {
      titre: 'الاستدلال بالأهداف',
      question:
        'أي نمط استدلال ينطلق من فرضية هدف للتحقق من الحقائق الناقصة في القاعدة؟',
      indice: 'كلمتان: الاستدلال … (الموجَّه بالأهداف).',
      explication: 'يرجع الاستدلال العكسي من النتائج إلى المقدمات المطلوبة.',
      extraAnswers: ['الاستدلال العكسي', 'استدلال عكسي', 'الخلفي', 'التسلسل الخلفي', 'backward chaining', 'backward'],
    },
  ],
  tn: [
    {
      titre: 'بروتوكول البحث',
      question:
        'في تقليم ألفا-بيتا، شنوّة الشرط الرياضي بين alpha وbeta اللي يقصّ الفرع؟ (مثال: a>=b)',
      indice: 'الحد متاع MAX يساوي ولا يفوت حد MIN.',
      explication: 'كي تولي α ≥ β ما فما حتى خطوة باقية تبدّل قرار الأب.',
      extraAnswers: ['alpha>=beta', 'beta<=alpha', 'a>=b'],
    },
    {
      titre: 'الاستدلال الرمزي',
      question:
        'شنوّة اسم طريقة التفكير في السيستام الخبير اللي تبدا بالحقائق باش تخرج استنتاجات جديدة؟',
      indice: 'كلمتين: الاستدلال … (الأمامي).',
      explication: 'الاستدلال الأمامي يبدا بالحقائق ويفعّل القواعد حتى ما عاد يخرج شي جديد.',
      extraAnswers: ['الاستدلال الامامي', 'امامي', 'قدام', 'forward chaining', 'forward'],
    },
    {
      titre: 'هيكلة الوكيل',
      question:
        'في PEAS، شنوّة الكلمة متاع الحوايج اللي يحسّ بيها الوكيل في محيطو؟',
      indice: 'كلمة وحدة (كابتورات / مستشعرات / sensors).',
      explication: 'PEAS: الأداء، البيئة، المشغّلات، والمستشعرات.',
      extraAnswers: ['كابتورات', 'كابتور', 'مستشعرات', 'مستشعر', 'sensors', 'sensor'],
    },
    {
      titre: 'الاستدلال بالأهداف',
      question:
        'شنوّة نوع الاستدلال اللي يبدا بفرضية باش يشوف شنوّة الحقائق اللي ناقصة؟',
      indice: 'كلمتين: الاستدلال … (العكسي).',
      explication: 'الاستدلال العكسي يرجع مالنتيجة للمقدمات المطلوبة.',
      extraAnswers: ['الاستدلال العكسي', 'عكسي', 'خلفي', 'backward chaining', 'backward'],
    },
  ],
};

export function locRiddle(lang: Lang, id: number) {
  const base = RIDDLES[id] ?? RIDDLES[0];
  if (lang === 'fr') return base;
  const tr = RIDDLES_I18N[lang][id] ?? RIDDLES_I18N[lang][0];
  return { ...base, ...tr };
}

function encodeRiddleOps(src: string): string {
  return src
    .replace(/>=/g, ' opge ')
    .replace(/<=/g, ' ople ')
    .replace(/≥/g, ' opge ')
    .replace(/≤/g, ' ople ')
    .replace(/>/g, ' opgt ')
    .replace(/</g, ' oplt ')
    .replace(/=/g, ' opeq ');
}

function normUnicodeRiddle(src: string): { clean: string; noSpace: string } {
  const op = encodeRiddleOps(src)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064b-\u065f]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N} ]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return { clean: op, noSpace: op.replace(/ /g, '') };
}

/**
 * Checks original French answers via strategyCheckRiddleAnswer AND accepts
 * localized English/Arabic/Tunisian answers without touching strategyGame.ts.
 */
export function checkLocalizedRiddleAnswer(riddleId: number, typedAnswer: string, _lang: Lang): boolean {
  if (strategyCheckRiddleAnswer(riddleId, typedAnswer)) return true;
  if (!typedAnswer) return false;
  const typed = normUnicodeRiddle(typedAnswer);
  if (!typed.clean) return false;

  const extraPool: string[] = [];
  for (const k of ['en', 'ar', 'tn'] as const) {
    const entry = RIDDLES_I18N[k][riddleId];
    if (entry) extraPool.push(...entry.extraAnswers);
  }
  return extraPool.some((ref) => {
    const n = normUnicodeRiddle(ref);
    const ascii = textNormaliser(encodeRiddleOps(ref));
    return (
      typed.clean === n.clean ||
      typed.noSpace === n.noSpace ||
      (ascii && typed.clean === ascii)
    );
  });
}

// ==================== STRATEGY TRAPS ====================

export function locStrategyTrapObjective(lang: Lang, trap: StrategyTrap): string {
  if (lang === 'fr') return strategyTrapObjective(trap);
  const map: Record<Exclude<Lang, 'fr'>, Record<number, string>> = {
    en: {
      [StrategyTrap.FALSE_LEAD]: 'Assess whether this lead is backed by your physical evidence without being sidetracked.',
      [StrategyTrap.DISTRACTION]: 'Decide whether this secondary incident warrants spending your investigation time.',
      [StrategyTrap.RIDDLE]: 'Solve the exact algorithmic question to lift the strategic lock.',
      [StrategyTrap.CONTRADICTION]: 'Judge an alleged inconsistency in your public notes.',
    },
    ar: {
      [StrategyTrap.FALSE_LEAD]: 'تقييم ما إذا كان هذا الخيط مدعوماً بأدلتك المادية دون الانجرار وراء التضليل.',
      [StrategyTrap.DISTRACTION]: 'قرار ما إذا كان هذا الحادث الثانوي يستحق استهلاك وقت التحقيق.',
      [StrategyTrap.RIDDLE]: 'حلّ المسألة الخوارزمية بدقة لفكّ القفل الاستراتيجي.',
      [StrategyTrap.CONTRADICTION]: 'الحسم أمام تناقض مزعوم في ملاحظاتك العامة.',
    },
    tn: {
      [StrategyTrap.FALSE_LEAD]: 'ثبت كان ها الخيط عندو دليل مادي يساندو بلا ما تضيع.',
      [StrategyTrap.DISTRACTION]: 'قرر كان ها الحكاية الثانوية تستاهل تضيع عليها وقتك.',
      [StrategyTrap.RIDDLE]: 'حل اللغز بالضبط باش تفك القفل الاستراتيجي.',
      [StrategyTrap.CONTRADICTION]: 'افصل في التناقض اللي قالت عليه في أوراقك العامة.',
    },
  };
  return map[lang][trap] ?? strategyTrapObjective(trap);
}

export function locStrategyTrapPrompt(lang: Lang, trap: StrategyTrap): string {
  if (lang === 'fr') return strategyTrapPrompt(trap);
  const map: Record<Exclude<Lang, 'fr'>, Record<number, string>> = {
    en: {
      [StrategyTrap.FALSE_LEAD]:
        'MNEMOSYNE reports suspicious movement in the service corridor leading to the north wing, uncorroborated by any clue you hold. It urges you to redirect your search immediately.',
      [StrategyTrap.DISTRACTION]:
        'A secondary alarm sounds in the kitchen wing: the service clock just stopped. No established link to the library, yet the event demands your attention.',
      [StrategyTrap.RIDDLE]:
        'MNEMOSYNE temporarily locks its strategic round behind a riddle about its own decision algorithms. Enter your exact answer to break the lock.',
      [StrategyTrap.CONTRADICTION]:
        'MNEMOSYNE places two readings of the public evidence side by side and implies your case notes contradict each other. You must choose how to respond.',
    },
    ar: {
      [StrategyTrap.FALSE_LEAD]:
        'تبلّغ منيموسين عن حركة مريبة في الممر التقني المؤدي إلى الجناح الشمالي دون أي إثبات مادي في أدلتك، وتحثّك على تحويل بحثك فوراً.',
      [StrategyTrap.DISTRACTION]:
        'ينطلق إنذار ثانوي في جناح المطبخ: ساعة الخدمة توقفت للتو. لا رابط مثبتاً بالمكتبة لكن الحدث يلفت انتباهك.',
      [StrategyTrap.RIDDLE]:
        'تقفل منيموسين جولتها الاستراتيجية مؤقتاً بلغز حول خوارزميات قرارها. أدخل إجابتك الدقيقة لفكّ القفل.',
      [StrategyTrap.CONTRADICTION]:
        'تضع منيموسين قراءتين للأدلة العامة جنباً إلى جنب وتلمّح إلى أن ملاحظاتك متناقضة. عليك حسم موقفك.',
    },
    tn: {
      [StrategyTrap.FALSE_LEAD]:
        'منيموسين تقول اللي شافت حركة غريبة في الممر متاع الجناح الشمالي بلا حتى دليل مادي، وتنصحك تمشي طول غادي.',
      [StrategyTrap.DISTRACTION]:
        'صارت إنذار ثانوي في الكوجينة: المنقالة متاع الخدمة وقفت. ما فما حتى رابط بالمكتبة أما الحكاية تشدّ الانتباه.',
      [StrategyTrap.RIDDLE]:
        'منيموسين سكرت الجولة بلُغز على الخوارزميات متاعها. أكتب الجواب الصحيح باش تحلّ القفل.',
      [StrategyTrap.CONTRADICTION]:
        'منيموسين تحطلك قرايتين متعارضين وتقولك ملاحظاتك فيها تناقض. لازم تختار موقفك.',
    },
  };
  return map[lang][trap] ?? strategyTrapPrompt(trap);
}

// FAIRNESS: Labels NEVER reveal score deltas, time costs, or optimal choice!
export function locStrategyTrapChoiceLabel(
  lang: Lang,
  trap: StrategyTrap,
  choiceIndex: 0 | 1
): string {
  if (lang === 'fr') return strategyTrapChoiceLabel(trap, choiceIndex);
  const map: Record<Exclude<Lang, 'fr'>, Record<number, [string, string]>> = {
    en: {
      [StrategyTrap.FALSE_LEAD]: [
        'Cross-check this lead against collected evidence',
        'Immediately redirect the search to the north corridor',
      ],
      [StrategyTrap.DISTRACTION]: [
        'Stay focused on the library dossier',
        'Go inspect the clock in the kitchens',
      ],
      [StrategyTrap.RIDDLE]: ['Submit my answer', 'Forfeit this riddle'],
      [StrategyTrap.CONTRADICTION]: [
        'Cross-check public facts and statements',
        'Set this lead aside and review my notes',
      ],
    },
    ar: {
      [StrategyTrap.FALSE_LEAD]: [
        'مقارنة هذا الخيط بالأدلة التي جُمعت مسبقاً',
        'تحويل التحقيق فوراً نحو الممر الشمالي',
      ],
      [StrategyTrap.DISTRACTION]: [
        'التركيز على ملف المكتبة',
        'الذهاب لتفقد الساعة في المطبخ',
      ],
      [StrategyTrap.RIDDLE]: ['إرسال إجابتي', 'التخلي عن هذا اللغز'],
      [StrategyTrap.CONTRADICTION]: [
        'مطابقة الحقائق العامة مع التصريحات',
        'استبعاد هذا الخيط مؤقتاً ومراجعة ملاحظاتي',
      ],
    },
    tn: {
      [StrategyTrap.FALSE_LEAD]: [
        'ثبت ها الخيط مع الأدلة اللي عندك',
        'بدل التحقيق طول للممر الشمالي',
      ],
      [StrategyTrap.DISTRACTION]: [
        'ابقى مركز على دوسي المكتبة',
        'امشي شوف المنقالة في الكوجينة',
      ],
      [StrategyTrap.RIDDLE]: ['ابعث جوابي', 'سلّم في ها اللغز'],
      [StrategyTrap.CONTRADICTION]: [
        'قارن الحقائق العامة بكلامهم',
        'نحي ها الخيط مؤقتاً وعاود شوف ملاحظاتك',
      ],
    },
  };
  return map[lang][trap]?.[choiceIndex] ?? strategyTrapChoiceLabel(trap, choiceIndex);
}

export function locStrategyResponseName(lang: Lang, resp: StrategyResponse): string {
  if (lang === 'fr') return strategyResponseName(resp);
  const map: Record<Exclude<Lang, 'fr'>, string[]> = {
    en: [
      'Evidence cross-check',
      'Unverified lead followed',
      'Distraction ignored',
      'Secondary incident inspected',
      'Riddle solved',
      'Riddle failed',
      'Facts confronted',
      'Doubt accepted',
    ],
    ar: [
      'تحقق مادي من الأدلة',
      'اتباع خيط غير موثّق',
      'تجاهل التشتيت',
      'تفقد حادث ثانوي',
      'تم حل اللغز',
      'فشل اللغز',
      'مواجهة الحقائق',
      'قبول الشك',
    ],
    tn: [
      'تثبت مادي في الأدلة',
      'تبعت خيط موش ثابت',
      'طنشت التشويش',
      'مشيت تشوف حكاية ثانوية',
      'حليت اللغز',
      'ما حليتش اللغز',
      'واجهت الحقائق',
      'قبلت الشك',
    ],
  };
  return map[lang][resp] ?? strategyResponseName(resp);
}

export function locTrapFeedback(
  lang: Lang,
  trap: StrategyTrap,
  response: StrategyResponse,
  dp: number,
  dm: number,
  dt: number
): string {
  const fmt = (n: number) => (n >= 0 ? `+${n}` : `${n}`);
  const t = locTrapName(lang, trap);
  const r = locStrategyResponseName(lang, response);
  if (lang === 'en') {
    return `${t} — ${r} (Detective ${fmt(dp)} pts, MNEMOSYNE ${fmt(dm)} pts, Time ${fmt(dt)}s).`;
  }
  if (lang === 'ar') {
    return `${t} — ${r} (المحقق ${fmt(dp)} ن، منيموسين ${fmt(dm)} ن، الوقت ${fmt(dt)} ث).`;
  }
  if (lang === 'tn') {
    return `${t} — ${r} (المحقق ${fmt(dp)} ن، منيموسين ${fmt(dm)} ن، الوقت ${fmt(dt)} ث).`;
  }
  return `${t} — ${r} (Détective ${fmt(dp)} pts, MNÉMOSYNE ${fmt(dm)} pts, Temps ${fmt(dt)}s).`;
}

// ==================== EXPERT SYSTEM & DEDUCTIONS ====================

export function locFactText(lang: Lang, g: Game, f: Fait): string {
  const orig =
    lang === 'en'
      ? f.origine === OrigineFait.DEDUIT
        ? `inferred R${f.regle}`
        : 'observed'
      : lang === 'ar'
      ? f.origine === OrigineFait.DEDUIT
        ? `مستنتج ق${f.regle}`
        : 'مرصود'
      : lang === 'tn'
      ? f.origine === OrigineFait.DEDUIT
        ? `مستنتج ق${f.regle}`
        : 'مرصود'
      : f.origine === OrigineFait.DEDUIT
      ? `déduit R${f.regle}`
      : 'observé';

  const clue = g.indices[f.arg] ? locClueName(lang, g.indices[f.arg].categorie) : '?';
  const room = locRoomName(lang, f.arg as Piece);

  if (lang === 'fr') {
    switch (f.type) {
      case TypeFait.INDICE_DECOUVERT: return `Indice découvert : ${clue}  [${orig}]`;
      case TypeFait.ALIBI_DECLARE: return `Alibi déclaré : ${room}  [${orig}]`;
      case TypeFait.DECLARATION: {
        const D = ['-', 'vérité', 'mensonge', 'aveu'];
        return `Question ${f.arg + 1} : ${D[f.valeur & 3]}  [${orig}]`;
      }
      case TypeFait.EMPREINTES_LIEU: return `Empreintes sur le lieu du crime  [${orig}]`;
      case TypeFait.MOBILE: return `Mobile identifié  [${orig}]`;
      case TypeFait.INDICE_ACCABLANT: return `Indice accablant  [${orig}]`;
      case TypeFait.PRESENCE_LIEU: return `Présence sur les lieux  [${orig}]`;
      case TypeFait.FAUX_ALIBI: return `Faux alibi (un indice le place ailleurs)  [${orig}]`;
      case TypeFait.CONTRADICTION_ALIBI: return `Contradiction d’alibi  [${orig}]`;
      case TypeFait.CONTRADICTION_MENSONGE: return `Mensonge contredit par l’indice « ${clue} »  [${orig}]`;
      case TypeFait.INNOCENCE: return `Preuve d’innocence  [${orig}]`;
      default: return `Fait  [${orig}]`;
    }
  }
  if (lang === 'en') {
    switch (f.type) {
      case TypeFait.INDICE_DECOUVERT: return `Clue discovered: ${clue}  [${orig}]`;
      case TypeFait.ALIBI_DECLARE: return `Declared alibi: ${room}  [${orig}]`;
      case TypeFait.DECLARATION: {
        const D = ['-', 'truth', 'lie', 'confession'];
        return `Question ${f.arg + 1}: ${D[f.valeur & 3]}  [${orig}]`;
      }
      case TypeFait.EMPREINTES_LIEU: return `Fingerprints at the crime scene  [${orig}]`;
      case TypeFait.MOBILE: return `Motive identified  [${orig}]`;
      case TypeFait.INDICE_ACCABLANT: return `Damning clue  [${orig}]`;
      case TypeFait.PRESENCE_LIEU: return `Presence at the scene  [${orig}]`;
      case TypeFait.FAUX_ALIBI: return `False alibi (a clue places them elsewhere)  [${orig}]`;
      case TypeFait.CONTRADICTION_ALIBI: return `Alibi contradiction  [${orig}]`;
      case TypeFait.CONTRADICTION_MENSONGE: return `Lie contradicted by clue “${clue}”  [${orig}]`;
      case TypeFait.INNOCENCE: return `Exonerating proof  [${orig}]`;
      default: return `Fact  [${orig}]`;
    }
  }
  if (lang === 'ar') {
    switch (f.type) {
      case TypeFait.INDICE_DECOUVERT: return `دليل مكتشف: ${clue}  [${orig}]`;
      case TypeFait.ALIBI_DECLARE: return `عذر مصرّح به: ${room}  [${orig}]`;
      case TypeFait.DECLARATION: {
        const D = ['-', 'صدق', 'كذب', 'اعتراف'];
        return `السؤال ${f.arg + 1}: ${D[f.valeur & 3]}  [${orig}]`;
      }
      case TypeFait.EMPREINTES_LIEU: return `بصمات في مسرح الجريمة  [${orig}]`;
      case TypeFait.MOBILE: return `دافع محدّد  [${orig}]`;
      case TypeFait.INDICE_ACCABLANT: return `دليل مُدين  [${orig}]`;
      case TypeFait.PRESENCE_LIEU: return `وجود في مسرح الجريمة  [${orig}]`;
      case TypeFait.FAUX_ALIBI: return `عذر كاذب (دليل يثبت وجوده بمكان آخر)  [${orig}]`;
      case TypeFait.CONTRADICTION_ALIBI: return `تناقض في العذر  [${orig}]`;
      case TypeFait.CONTRADICTION_MENSONGE: return `كذب يناقضه الدليل «${clue}»  [${orig}]`;
      case TypeFait.INNOCENCE: return `دليل براءة  [${orig}]`;
      default: return `حقيقة  [${orig}]`;
    }
  }
  // tn
  switch (f.type) {
    case TypeFait.INDICE_DECOUVERT: return `دليل تلقى: ${clue}  [${orig}]`;
    case TypeFait.ALIBI_DECLARE: return `عذر مصرّح: ${room}  [${orig}]`;
    case TypeFait.DECLARATION: {
      const D = ['-', 'صحيح', 'كذب', 'اعتراف'];
      return `سؤال ${f.arg + 1}: ${D[f.valeur & 3]}  [${orig}]`;
    }
    case TypeFait.EMPREINTES_LIEU: return `بصمات في المسرح  [${orig}]`;
    case TypeFait.MOBILE: return `دافع باين  [${orig}]`;
    case TypeFait.INDICE_ACCABLANT: return `دليل قوي يدين  [${orig}]`;
    case TypeFait.PRESENCE_LIEU: return `موجود في المسرح  [${orig}]`;
    case TypeFait.FAUX_ALIBI: return `عذر كاذب (دليل يثبت كان في بلاصة أخرى)  [${orig}]`;
    case TypeFait.CONTRADICTION_ALIBI: return `تناقض في العذر  [${orig}]`;
    case TypeFait.CONTRADICTION_MENSONGE: return `كذبة كشفها الدليل «${clue}»  [${orig}]`;
    case TypeFait.INNOCENCE: return `دليل براءة  [${orig}]`;
    default: return `حقيقة  [${orig}]`;
  }
}

export function locContradictionText(lang: Lang, g: Game, c: Contradiction): string {
  const nom = locSuspectName(lang, c.suspect);
  if (lang === 'fr') return c.texte;
  if (c.type === TypeFait.CONTRADICTION_ALIBI) {
    if (lang === 'en') return c.grave ? `${nom}: False alibi detected` : `${nom}: Dubious alibi`;
    if (lang === 'ar') return c.grave ? `${nom}: تم رصد عذر كاذب` : `${nom}: عذر مشكوك فيه`;
    return c.grave ? `${nom}: عذر كاذب` : `${nom}: عذر مشكوك فيه`;
  }
  const matchClue = g.base.faits.find(
    (f) => f.type === TypeFait.CONTRADICTION_MENSONGE && f.suspect === c.suspect
  );
  const clueLabel =
    matchClue && g.indices[matchClue.arg]
      ? locClueName(lang, g.indices[matchClue.arg].categorie)
      : '—';
  if (lang === 'en') return `${nom}: Lie detected (clue: ${clueLabel})`;
  if (lang === 'ar') return `${nom}: تم رصد كذب (الدليل: ${clueLabel})`;
  return `${nom}: كذبة مكشوفة (الدليل: ${clueLabel})`;
}

export function locBackwardVerificationText(lang: Lang, g: Game, v: Verification): string {
  if (lang === 'fr') return v.texte;
  const nom = locSuspectName(lang, v.suspect);
  if (v.type === 'question') {
    const qText = locQuestion(lang, v.arg);
    const isMotive = v.arg === 1;
    if (lang === 'en') {
      return isMotive ? `Motive for ${nom}: ask “${qText}”` : `Alibi for ${nom}: ask “${qText}”`;
    }
    if (lang === 'ar') {
      return isMotive ? `دافع ${nom}: اسأله «${qText}»` : `عذر ${nom}: اسأله «${qText}»`;
    }
    return isMotive ? `دافع ${nom}: إسألو «${qText}»` : `عذر ${nom}: إسألو «${qText}»`;
  }
  if (v.type === 'preuve') {
    const ev = g.indices[v.arg];
    const clue = ev ? locClueName(lang, ev.categorie) : '?';
    if (lang === 'en') return `Present clue “${clue}” to ${nom} to test their reaction.`;
    if (lang === 'ar') return `قدّم الدليل «${clue}» إلى ${nom} لاختبار رد فعله.`;
    return `ورّي الدليل «${clue}» لـ${nom} باش تشوف ردّة فعلو.`;
  }
  // type === 'indice'
  const t = v.texte.toLowerCase();
  if (t.includes('mobile')) {
    if (lang === 'en') return `Motive for ${nom}: may be hidden. Look for a letter, photo, or jewel.`;
    if (lang === 'ar') return `دافع ${nom}: قد يكون مخفياً. ابحث عن رسالة أو صورة أو مجوهرات.`;
    return `دافع ${nom}: ينجم يكون مخبي. لوّج على جواب ولا تصويرة ولا بيجو.`;
  }
  if (t.includes('alibi')) {
    if (lang === 'en') return `Alibi for ${nom}: find a clue proving where they really were.`;
    if (lang === 'ar') return `عذر ${nom}: اعثر على دليل يثبت مكانه الحقيقي.`;
    return `عذر ${nom}: إلقى دليل يثبت وين كان بالحق.`;
  }
  if (t.includes('aucun indice')) {
    if (lang === 'en') return `No physical clue places ${nom} at the crime scene.`;
    if (lang === 'ar') return `لا يوجد دليل مادي يضع ${nom} في مسرح الجريمة.`;
    return `ما فما حتى دليل مادي يحطّ ${nom} في مسرح الجريمة.`;
  }
  if (v.arg >= 0 && g.indices[v.arg] && g.params.aideIa === NiveauAide.FORTE) {
    const room = locRoomName(lang, g.indices[v.arg].piece);
    if (lang === 'en') return `Presence of ${nom} at scene: clues remain to be found (hint: ${room}).`;
    if (lang === 'ar') return `وجود ${nom} في المسرح: لا تزال هناك أدلة للبحث عنها (تلميح: ${room}).`;
    return `وجود ${nom} في المسرح: مازالت أدلة تتلقى (تلميح: ${room}).`;
  }
  if (lang === 'en') return `Presence of ${nom} at scene: clues remain to be found.`;
  if (lang === 'ar') return `وجود ${nom} في المسرح: لا تزال هناك أدلة للبحث عنها.`;
  return `وجود ${nom} في المسرح: مازالت أدلة تتلقى.`;
}

export function locConclusionText(lang: Lang, g: Game, top: number, topScore: number): string {
  if (topScore <= 0) {
    if (lang === 'en') return 'Insufficient factual elements to establish a correlation.';
    if (lang === 'ar') return 'المعطيات الواقعية غير كافية لاستخلاص ارتباط واضح.';
    if (lang === 'tn') return 'المعطيات موش كافية باش تخرج نتيجة واضحة.';
    return 'Éléments factuels insuffisants pour dégager une corrélation.';
  }
  const nom = locSuspectName(lang, top);
  if (lang === 'en') {
    return `Highest correlation index: ${nom} (${topScore}%) — unproved hypothesis.`;
  }
  if (lang === 'ar') {
    return `أعلى مؤشر ارتباط: ${nom} (${topScore}%) — فرضية غير مثبتة بعد.`;
  }
  if (lang === 'tn') {
    return `أعلى نسبة شك: ${nom} (${topScore}%) — مازالت فرضية موش ثابتة.`;
  }
  return `Indice de corrélation le plus élevé : ${nom} (${topScore} %) — hypothèse non prouvée.`;
}

// ==================== INTERROGATION LOCALIZED DISPLAY ====================

function locPlacePhrase(lang: Lang, p: Piece): string {
  if (lang === 'en') {
    return ['in the library', 'in the kitchen', 'in the bedroom', 'in the garden', 'in the drawing room'][p] ?? 'elsewhere';
  }
  if (lang === 'ar') {
    return ['في المكتبة', 'في المطبخ', 'في غرفة النوم', 'في الحديقة', 'في الصالون'][p] ?? 'في مكان آخر';
  }
  if (lang === 'tn') {
    return ['في المكتبة', 'في الكوجينة', 'في بيت النوم', 'في الجردة', 'في الصالون'][p] ?? 'في بلاصة أخرى';
  }
  return ['à la bibliothèque', 'à la cuisine', 'dans la chambre', 'au jardin', 'au salon'][p] ?? 'ailleurs';
}

const INTERRO_REPLIES_I18N: Record<Exclude<Lang, 'fr'>, string[][]> = {
  en: [
    [
      'I was %s at the time of the crime.',
      'I was %s, I assure you.',
      'All right… truth is, I was %s.',
    ],
    [
      'We got along well. I had no reason to hold a grudge against him.',
      'He was a respectable man. There was nothing unusual between us.',
      'There were tensions between us, I won’t deny it. He stood in my way.',
    ],
    [
      'I heard a dull thud toward the library, but I didn’t move.',
      'No, nothing at all. I was far too away to hear anything.',
      'Yes… I heard an argument, then a shout. I was afraid to speak up.',
    ],
    [
      'That threatening letter? I know nothing about it, never read it.',
      'I have never seen that letter in my life.',
      'I saw it… I didn’t want to get dragged into this mess.',
    ],
    [
      'I did not go into the library that evening.',
      'My fingerprints? Impossible, I never set foot in there.',
      'I did stop by the library that night… but I did nothing.',
    ],
  ],
  ar: [
    ['كنت %s لحظة وقوع الجريمة.', 'كنت %s، أؤكد لك ذلك.', 'حسناً… في الحقيقة كنت %s.'],
    [
      'كانت علاقتنا جيدة ولم يكن لدي أي سبب لحقد عليه.',
      'كان رجلاً محترماً ولم يكن بيننا أي خلاف يُذكر.',
      'كانت هناك توترات بيننا، لن أنكر ذلك. كان يعترض طريقي.',
    ],
    [
      'سمعت صوتاً مكتوماً قرب المكتبة لكنني لم أتحرك.',
      'لا، لم أسمع شيئاً. كنت بعيداً جداً.',
      'نعم… سمعت شجاراً ثم صراخاً. خفت أن أتحدث.',
    ],
    [
      'رسالة التهديد؟ لا أعرف عنها شيئاً ولم أقرأها أبداً.',
      'لم أرَ هذه الرسالة في حياتي.',
      'رأيتها… ولم أرد التورط في هذه القصة.',
    ],
    [
      'لم أدخل المكتبة تلك الليلة.',
      'بصماتي؟ مستحيل، لم أطأ قدمي ذلك المكان.',
      'مررت بالمكتبة تلك الليلة… لكنني لم أفعل شيئاً.',
    ],
  ],
  tn: [
    ['كنت %s وقت الجريمة.', 'كنت %s، نحلفلك.', 'باهي… بالحق كنت %s.'],
    [
      'كنا متفاهمين وما عندي حتى سبب نكرهو.',
      'كان راجل محترم وما فما شي بيناتنا.',
      'إيه كانت فما مشاكل بيناتنا، كان مقلّقني.',
    ],
    [
      'سمعت حسّ جهة المكتبة أما ما تحركتش.',
      'لا، ما سمعت شي. كنت بعيد برشا.',
      'إيه… سمعت عركة ومن بعد عيطة. خفت نحكي.',
    ],
    [
      'جواب التهديد؟ ما نعرف عليه شي وما قريتوش.',
      'عمري ما شفت ها الجواب في حياتي.',
      'شفتو… أما ما حبيتش ندخل في الحكاية.',
    ],
    [
      'ما دخلتش للمكتبة هاك الليلة.',
      'بصماتي؟ مستحيل، ما حطيتش ساقي غادي.',
      'تعدّيت على المكتبة هاك الليلة… أما ما عملت شي.',
    ],
  ],
};

function locPrefix(lang: Exclude<Lang, 'fr'>, p: Personnalite, d: Declaration): string {
  if (d === Declaration.AVEU) {
    return lang === 'en' ? '(lowers eyes) ' : lang === 'ar' ? '(يخفض نظره) ' : '(يهبط عينيه) ';
  }
  if (lang === 'en') {
    if (p === Personnalite.NERVEUX) return d === Declaration.MENSONGE ? '(bites lip) Uh… ' : '(hesitates) ';
    if (p === Personnalite.CALME) return '(calmly) ';
    if (p === Personnalite.MENTEUR) return '(smiles) ';
    if (p === Personnalite.HONNETE) return '(looks straight at you) ';
    return '(thinks for a moment) ';
  }
  if (lang === 'ar') {
    if (p === Personnalite.NERVEUX) return d === Declaration.MENSONGE ? '(يرتبك) إمم… ' : '(يتردد) ';
    if (p === Personnalite.CALME) return '(بهدوء) ';
    if (p === Personnalite.MENTEUR) return '(يبتسم) ';
    if (p === Personnalite.HONNETE) return '(ينظر في عينيك مباشرة) ';
    return '(يفكر لحظة) ';
  }
  if (p === Personnalite.NERVEUX) return d === Declaration.MENSONGE ? '(متوتر) آآه… ' : '(يتردّد) ';
  if (p === Personnalite.CALME) return '(بهدوء) ';
  if (p === Personnalite.MENTEUR) return '(يضحك) ';
  if (p === Personnalite.HONNETE) return '(يغزرلك طول) ';
  return '(يخمّم شوية) ';
}

export function locInterroReply(lang: Lang, g: Game, s: number, q: number): string {
  if (lang === 'fr') return g.reponseHist[s][q] || '';
  const d = g.declaration[s][q];
  if (!d) return g.reponseHist[s][q] || '';
  const nom = locSuspectName(lang, s);
  const p = g.suspects[s].personnalite;
  const lieu = g.alibiDeclare[s] >= 0 ? g.alibiDeclare[s] : g.lieuReel[s];
  const body = (INTERRO_REPLIES_I18N[lang][q]?.[d - 1] ?? '').replace(
    '%s',
    locPlacePhrase(lang, lieu as Piece)
  );
  const extra =
    d === Declaration.MENSONGE && p === Personnalite.INTELLIGENT
      ? lang === 'en'
        ? ' And if a clue says otherwise, there is surely an explanation.'
        : lang === 'ar'
        ? ' وإذا قال دليلٌ خلاف ذلك، فلا بدّ أن هناك تفسيراً.'
        : ' وكان دليل يقول العكس، أكيد فما تفسير.'
      : '';
  return `${nom}: ${locPrefix(lang, p, d)}"${body}"${extra}`;
}

export function locEvidenceReaction(
  lang: Lang,
  g: Game,
  s: number,
  i: number,
  kind: 'unrelated' | 'confess' | 'incriminant' | 'innocent' | 'neutral',
  rawFr: string
): string {
  if (lang === 'fr') return rawFr;
  const nom = locSuspectName(lang, s);
  const e = g.indices[i];
  const clue = e ? locClueName(lang, e.categorie) : '?';
  const p = g.suspects[s].personnalite;

  if (kind === 'unrelated') {
    if (lang === 'en') return `${nom}: "This clue (${clue})? I don’t see how it relates to me."`;
    if (lang === 'ar') return `${nom}: "هذا الدليل (${clue})؟ لا أرى أي صلة له بي."`;
    return `${nom}: "ها الدليل (${clue})؟ ما نشوفش حتى علاقة بيا."`;
  }
  if (kind === 'confess') {
    const line =
      lang === 'en'
        ? p === Personnalite.NERVEUX
          ? '(pale) I… all right, I lied.'
          : p === Personnalite.CALME
          ? '(pauses) You’re right. I held something back.'
          : p === Personnalite.MENTEUR
          ? '(grimaces) Fine… you caught me.'
          : p === Personnalite.INTELLIGENT
          ? '(tight smile) Well played. I’ll be candid.'
          : '(sighs) Yes, I left something out.'
        : lang === 'ar'
        ? p === Personnalite.NERVEUX
          ? '(شاحب) أنا… حسناً، كذبت.'
          : p === Personnalite.CALME
          ? '(صمت قصير) أنت محق. لم أقل الحقيقة كاملة.'
          : p === Personnalite.MENTEUR
          ? '(بضيق) حسناً… أوقعت بي.'
          : p === Personnalite.INTELLIGENT
          ? '(ابتسامة مشدودة) أحسنت. سأكون صريحاً.'
          : '(يتنهد) نعم، أغفلت أمراً.'
        : p === Personnalite.NERVEUX
        ? '(تبدّل لونو) باهي… كذبت.'
        : p === Personnalite.CALME
        ? '(يسكت شوية) عندك حق، ما قلتش كل شي.'
        : p === Personnalite.MENTEUR
        ? '(يتقلّق) باهي… طيّحتني.'
        : p === Personnalite.INTELLIGENT
        ? '(يبتسم بالسيف) برافو، باش نحكي بالحق.'
        : '(يتنهّد) إيه، خبّيت حاجة.';
    const tag =
      lang === 'en' ? '>> Contradiction! They confess.' : lang === 'ar' ? '>> تناقض! لقد اعترف.' : '>> تناقض! اعترف.';
    return `${nom}: "${line}"  ${tag}`;
  }
  if (kind === 'incriminant') {
    const def =
      lang === 'en'
        ? p === Personnalite.NERVEUX
          ? '(sweating) That… that proves nothing!'
          : p === Personnalite.INTELLIGENT
          ? 'A coincidence. Anyone could have done that.'
          : p === Personnalite.MENTEUR
          ? 'That? Someone clearly set me up.'
          : 'That proves nothing.'
        : lang === 'ar'
        ? p === Personnalite.NERVEUX
          ? '(يتعرق) هذا… لا يثبت شيئاً!'
          : p === Personnalite.INTELLIGENT
          ? 'مجرد صدفة. أي شخص يمكنه فعل ذلك.'
          : p === Personnalite.MENTEUR
          ? 'هذا؟ لا بد أن أحدهم نصب لي فخاً.'
          : 'هذا لا يثبت شيئاً.'
        : p === Personnalite.NERVEUX
        ? '(يعرق) هذا… ما يثبت حتى شي!'
        : p === Personnalite.INTELLIGENT
        ? 'صدفة. أي واحد ينجم يعملها.'
        : p === Personnalite.MENTEUR
        ? 'أكيد واحد نصّبلي فخ.'
        : 'ما يثبت حتى شي.';
    return `${nom}: "${def}"`;
  }
  if (kind === 'innocent' || e?.type === TypeIndice.INNOCENTANT) {
    if (lang === 'en') return `${nom}: "That proves my good faith, doesn’t it?"`;
    if (lang === 'ar') return `${nom}: "هذا يثبت حسن نيتي، أليس كذلك؟"`;
    return `${nom}: "ها هو اللي يثبت براءتي، موش هكا؟"`;
  }
  if (lang === 'en') return `${nom}: "Yes, it’s mine. So what?"`;
  if (lang === 'ar') return `${nom}: "نعم، هذا لي. وماذا في ذلك؟"`;
  return `${nom}: "إيه، متاعي. وشنوّة يعني؟"`;
}

// ==================== RUNTIME TOASTS & NOTIFICATIONS ====================

export interface RuntimeToasts {
  rankUp: (rank: string) => string;
  challengeUnlocked: (count: number) => string;
  trapDefeated: (pts: number) => string;
  contradictionDetected: (pts: number) => string;
  timeUp: string;
  caseSolved: string;
  caseClosed: string;
  strategicContradictionCountered: (pts: number) => string;
  riddleSolved: (pts: number) => string;
  expertChainingConsulted: (pts: number) => string;
  docArchived: (pts: number) => string;
  cipherSolved: (pts: number) => string;
  quizSaved: (score: number, total: number, pts: number) => string;
  scenarioSaved: (pts: number) => string;
  contradictionLine: (suspectName: string, pts: number) => string;
  riddlePromptError: string;
  confirmNewGame?: string;
}

export const RUNTIME_TOASTS: Record<Lang, RuntimeToasts> = {
  fr: {
    rankUp: (rank) => `Nouveau rang atteint : ${rank} !`,
    challengeUnlocked: (n) => `${n} nouveau(x) défi(s) débloqué(s) !`,
    trapDefeated: (pts) => `Piège déjoué (+${pts} fragments)`,
    contradictionDetected: (pts) => `Contradiction détectée (+${pts} pts)`,
    timeUp: 'Temps écoulé : défaite.',
    caseSolved: 'Enquête résolue !',
    caseClosed: 'Enquête terminée.',
    strategicContradictionCountered: (pts) => `Contradiction stratégique contrée (+${pts} fragments)`,
    riddleSolved: (pts) => `Énigme résolue (+${pts} fragments)`,
    expertChainingConsulted: (pts) => `Chaînage expert consulté (+${pts} fragments)`,
    docArchived: (pts) => `Document archivé (+${pts} fragments)`,
    cipherSolved: (pts) => `Message déchiffré ! (+${pts} fragments)`,
    quizSaved: (s, t, pts) => `Score quiz : ${s}/${t} (+${pts} fragments)`,
    scenarioSaved: (pts) => `Scénario terminé (+${pts} fragments)`,
    contradictionLine: (name, pts) => `Contradiction détectée chez ${name} (+${pts} pts)`,
    riddlePromptError: 'Veuillez saisir une réponse avant de soumettre.',
  },
  en: {
    rankUp: (rank) => `New clearance rank reached: ${rank}!`,
    challengeUnlocked: (n) => `${n} new challenge(s) unlocked!`,
    trapDefeated: (pts) => `Trap countered (+${pts} fragments)`,
    contradictionDetected: (pts) => `Contradiction detected (+${pts} pts)`,
    timeUp: 'Time expired: defeat.',
    caseSolved: 'Case solved!',
    caseClosed: 'Case closed.',
    strategicContradictionCountered: (pts) => `Strategic contradiction countered (+${pts} fragments)`,
    riddleSolved: (pts) => `Riddle solved (+${pts} fragments)`,
    expertChainingConsulted: (pts) => `Expert chaining consulted (+${pts} fragments)`,
    docArchived: (pts) => `Document archived (+${pts} fragments)`,
    cipherSolved: (pts) => `Message decrypted! (+${pts} fragments)`,
    quizSaved: (s, t, pts) => `Quiz score: ${s}/${t} (+${pts} fragments)`,
    scenarioSaved: (pts) => `Scenario completed (+${pts} fragments)`,
    contradictionLine: (name, pts) => `Contradiction detected for ${name} (+${pts} pts)`,
    riddlePromptError: 'Please enter an answer before submitting.',
  },
  ar: {
    rankUp: (rank) => `وصلت إلى رتبة جديدة: ${rank}!`,
    challengeUnlocked: (n) => `تم فتح ${n} تحدٍ جديد!`,
    trapDefeated: (pts) => `تم إفشال الفخ (+${pts} نقطة صلاحية)`,
    contradictionDetected: (pts) => `تم رصد تناقض (+${pts} نقطة)`,
    timeUp: 'انتهى الوقت: هزيمة.',
    caseSolved: 'تم حل القضية!',
    caseClosed: 'أُغلقت القضية.',
    strategicContradictionCountered: (pts) => `تم إحباط تناقض استراتيجي (+${pts} نقطة صلاحية)`,
    riddleSolved: (pts) => `تم حل اللغز (+${pts} نقطة صلاحية)`,
    expertChainingConsulted: (pts) => `تمت مراجعة الاستدلال الخبير (+${pts} نقطة صلاحية)`,
    docArchived: (pts) => `تم حفظ الوثيقة (+${pts} نقطة صلاحية)`,
    cipherSolved: (pts) => `تم فك الشيفرة! (+${pts} نقطة صلاحية)`,
    quizSaved: (s, t, pts) => `نتيجة الاختبار: ${s}/${t} (+${pts} نقطة صلاحية)`,
    scenarioSaved: (pts) => `اكتمل السيناريو (+${pts} نقطة صلاحية)`,
    contradictionLine: (name, pts) => `تم رصد تناقض عند ${name} (+${pts} نقطة)`,
    riddlePromptError: 'يرجى كتابة إجابة قبل الإرسال.',
  },
  tn: {
    rankUp: (rank) => `طلعت لرتبة جديدة: ${rank}!`,
    challengeUnlocked: (n) => `تحلّو ${n} تحديات جدد!`,
    trapDefeated: (pts) => `فلتّ مالفخ (+${pts} نقاط صلاحية)`,
    contradictionDetected: (pts) => `لقيت تناقض (+${pts} نقطة)`,
    timeUp: 'وفى الوقت: خسارة.',
    caseSolved: 'تحلّت القضية!',
    caseClosed: 'تسكّرت القضية.',
    strategicContradictionCountered: (pts) => `ردّيت تناقض استراتيجي (+${pts} نقاط صلاحية)`,
    riddleSolved: (pts) => `حليت اللغز (+${pts} نقاط صلاحية)`,
    expertChainingConsulted: (pts) => `شفت الاستدلال الخبير (+${pts} نقاط صلاحية)`,
    docArchived: (pts) => `تسجّلت الوثيقة (+${pts} نقاط صلاحية)`,
    cipherSolved: (pts) => `فكّيت الشيفرة! (+${pts} نقاط صلاحية)`,
    quizSaved: (s, t, pts) => `نتيجة الكويز: ${s}/${t} (+${pts} نقاط صلاحية)`,
    scenarioSaved: (pts) => `كمل السيناريو (+${pts} نقاط صلاحية)`,
    contradictionLine: (name, pts) => `لقيت تناقض عند ${name} (+${pts} نقطة)`,
    riddlePromptError: 'أكتب جواب قبل ما تبعث.',
  },
};
