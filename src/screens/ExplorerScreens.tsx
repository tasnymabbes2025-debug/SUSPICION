import React, { useMemo, useState } from 'react';
import {
  AnimatedBackground,
  HabBadge,
  HudPanel,
  OrnateButton,
  OrnateFrame,
  ScreenTitle,
  Separator,
} from '../components/ThemeUI';
import { RichardPortrait, SuspectPortrait } from '../components/Art';
import { MnemosyneRobot } from '../components/MnemosyneCore';
import { DefiId, Profil, TypeChiffre, VueIa } from '../game/types';
import { Lang, locSuspectName, locSuspectRole } from '../game/i18n';
import { useI18n } from '../game/i18nContext';
import { LORE_CHRONO, LORE_DOCS, LORE_DOSSIERS, LORE_EPILOGUE_TITRES } from '../game/lore';
import {
  locLoreChrono,
  locLoreDoc,
  locLoreDossier,
  locLoreEpilogue,
  locLoreEpilogueTitle,
} from '../game/i18nData/loreI18n';
import {
  locCodexCatCourt,
  locCodexCategory,
  locCodexFiches,
  locQuizQuestions,
  locScenario,
  locVueIaName,
} from '../game/i18nData/codexI18n';
import { CODEX_CAT_COURT, SCENARIOS } from '../game/codex';
import {
  cryptoCesar,
  cryptoRailChiffrer,
  cryptoRailDechiffrer,
  cryptoVigenere,
} from '../game/crypto';
import { profilNiveau } from '../game/profil';
import { playSound } from '../game/sound';

const EXPLORER_I18N: Record<
  Lang,
  {
    archivesTitle: string;
    archTabs: string[];
    index: string;
    reading: string;
    decrypted: string;
    encrypted: string;
    restrictedTitle: string;
    restrictedDesc: (lvl: number) => string;
    intercepted: string;
    cesarShift: string;
    railCount: string;
    vigKey: string;
    vigPlaceholder: string;
    decryptResult: string;
    validateDecrypt: string;
    cipherSourceNote: string;
    translatedReading: string;
    chronoTitle: string;
    classifiedEvent: string;
    confLabel: string;
    secretLabel: string;
    vaultTitle: string;
    epilogueTitle: string;
    endPrefix: string;
    revealed: string;
    locked: string;
    epilogueLockedDesc: string;
    mnemoWatchBtn: string;
    codexTitle: string;
    fiche: string;
    takeaway: string;
    experimentBtn: string;
    defisTitle: string;
    defisTabs: string[];
    best: string;
    scoreLabel: string;
    restart: string;
    questionPrefix: string;
    finish: string;
    nextQ: string;
    scenariosTitle: string;
    aiReco: string;
    reflexGood: string;
    reflexOk: string;
    reflexRisk: string;
    statusDone: string;
    statusActive: string;
    aiStratBtn: string;
    defisMeta: Array<{ id: DefiId; label: string; desc: string }>;
  }
> = {
  fr: {
    archivesTitle: 'Archives Classifiées',
    archTabs: ['Documents', 'Chronologie', 'Personnes', 'Dossiers clos'],
    index: 'INDEX',
    reading: 'LECTURE',
    decrypted: 'DÉCHIFFRÉ',
    encrypted: 'CRYPTÉ',
    restrictedTitle: 'ACCÈS RESTREINT',
    restrictedDesc: (n) => `Habilitation ${n} requise pour consulter ce document.`,
    intercepted: 'MESSAGE CHIFFRÉ INTERCEPTÉ',
    cesarShift: 'Décalage appliqué pour déchiffrer',
    railCount: 'Nombre de rails (clôture)',
    vigKey: 'Clé de déchiffrement (nom de code)',
    vigPlaceholder: 'Entrez la clé…',
    decryptResult: 'RÉSULTAT DU DÉCHIFFREMENT',
    validateDecrypt: 'Valider le déchiffrement',
    cipherSourceNote: '',
    translatedReading: 'LECTURE TRADUITE',
    chronoTitle: 'CHRONOLOGIE DU MANOIR',
    classifiedEvent: 'Événement classifié',
    confLabel: 'CONFIDENTIEL : HAB. 2',
    secretLabel: 'SECRET : HAB. 4',
    vaultTitle: 'COFFRE SPHINX',
    epilogueTitle: 'ÉPILOGUE',
    endPrefix: 'FIN',
    revealed: 'RÉVÉLÉ',
    locked: 'VERROUILLÉ',
    epilogueLockedDesc: 'Terminez une enquête où ce suspect est le coupable pour ouvrir ce dossier du coffre Sphinx.',
    mnemoWatchBtn: 'Surveillance MNÉMOSYNE',
    codexTitle: 'Codex de l’IA',
    fiche: 'FICHE',
    takeaway: 'À RETENIR',
    experimentBtn: 'Expérimenter',
    defisTitle: 'Défis, Quiz & Scénarios',
    defisTabs: ['Quiz (32)', 'Scénarios (6)', 'Défis (6)'],
    best: 'record',
    scoreLabel: 'Score',
    restart: 'Recommencer',
    questionPrefix: 'QUESTION',
    finish: 'Terminer',
    nextQ: 'Suivante',
    scenariosTitle: 'SCÉNARIOS',
    aiReco: 'Recommandation IA',
    reflexGood: 'TRÈS BON RÉFLEXE (+2)',
    reflexOk: 'ACCEPTABLE (+1)',
    reflexRisk: 'RISQUÉ (0)',
    statusDone: 'VALIDÉ',
    statusActive: 'EN COURS',
    aiStratBtn: 'IA Stratégique',
    defisMeta: [
      { id: DefiId.PIEGE_EVITE, label: 'Piège déjoué', desc: 'Déjouer une fausse piste ou contradiction stratégique.' },
      { id: DefiId.ENIGME, label: 'Énigme logique', desc: 'Résoudre une énigme de MNÉMOSYNE au clavier.' },
      { id: DefiId.CONTRADICTION, label: 'Contradiction', desc: 'Détecter une contradiction factuelle ou contrer le défi associé.' },
      { id: DefiId.VICTOIRE_COMPET, label: 'Victoire compétitive', desc: 'Gagner en battant MNÉMOSYNE au score.' },
      { id: DefiId.EXPERT_CHAINAGE, label: 'Chaînage expert', desc: 'Consulter les 8 règles SI/ALORS et le chaînage arrière.' },
      { id: DefiId.CHIFFREMENT, label: 'Déchiffrement', desc: 'Décoder un message classifié dans les Archives.' },
    ],
  },
  en: {
    archivesTitle: 'Classified Archives',
    archTabs: ['Documents', 'Timeline', 'Persons', 'Closed Files'],
    index: 'INDEX',
    reading: 'FILE VIEWER',
    decrypted: 'DECRYPTED',
    encrypted: 'ENCRYPTED',
    restrictedTitle: 'RESTRICTED ACCESS',
    restrictedDesc: (n) => `Clearance level ${n} required to view this record.`,
    intercepted: 'INTERCEPTED CIPHERTEXT',
    cesarShift: 'Shift applied to decrypt',
    railCount: 'Number of rails (rail fence)',
    vigKey: 'Decryption key (codename)',
    vigPlaceholder: 'Enter key…',
    decryptResult: 'DECRYPTION OUTPUT',
    validateDecrypt: 'Confirm Decryption',
    cipherSourceNote: 'Original cipher uses French ASCII letters so decryption stays mathematically exact. The translated reading unlocks once solved.',
    translatedReading: 'TRANSLATED READING',
    chronoTitle: 'MANOR TIMELINE',
    classifiedEvent: 'Classified event',
    confLabel: 'CONFIDENTIAL: CLR. 2',
    secretLabel: 'SECRET: CLR. 4',
    vaultTitle: 'SPHINX VAULT',
    epilogueTitle: 'EPILOGUE',
    endPrefix: 'END',
    revealed: 'REVEALED',
    locked: 'LOCKED',
    epilogueLockedDesc: 'Complete an investigation where this suspect is guilty to unlock this Sphinx vault file.',
    mnemoWatchBtn: 'MNEMOSYNE Hub',
    codexTitle: 'AI Codex',
    fiche: 'ENTRY',
    takeaway: 'KEY TAKEAWAY',
    experimentBtn: 'Experiment',
    defisTitle: 'Challenges, Quizzes & Scenarios',
    defisTabs: ['Quiz (32)', 'Scenarios (6)', 'Challenges (6)'],
    best: 'best',
    scoreLabel: 'Score',
    restart: 'Restart',
    questionPrefix: 'QUESTION',
    finish: 'Finish',
    nextQ: 'Next',
    scenariosTitle: 'SCENARIOS',
    aiReco: 'AI Recommendation',
    reflexGood: 'EXCELLENT JUDGMENT (+2)',
    reflexOk: 'ACCEPTABLE (+1)',
    reflexRisk: 'RISKY (0)',
    statusDone: 'COMPLETED',
    statusActive: 'IN PROGRESS',
    aiStratBtn: 'Strategic AI',
    defisMeta: [
      { id: DefiId.PIEGE_EVITE, label: 'Trap Avoided', desc: 'Counter a false lead or strategic contradiction.' },
      { id: DefiId.ENIGME, label: 'Logic Riddle', desc: 'Solve one of MNEMOSYNE’s riddles by typing the answer.' },
      { id: DefiId.CONTRADICTION, label: 'Contradiction', desc: 'Detect a factual contradiction or counter its challenge.' },
      { id: DefiId.VICTOIRE_COMPET, label: 'Competitive Win', desc: 'Win while outscoring MNEMOSYNE.' },
      { id: DefiId.EXPERT_CHAINAGE, label: 'Expert Chaining', desc: 'Inspect the 8 IF/THEN rules and backward chaining.' },
      { id: DefiId.CHIFFREMENT, label: 'Codebreaker', desc: 'Decode a classified message in the Archives.' },
    ],
  },
  ar: {
    archivesTitle: 'الأرشيف السري',
    archTabs: ['الوثائق', 'الخط الزمني', 'الشخصيات', 'الملفات المغلقة'],
    index: 'الفهرس',
    reading: 'قراءة الوثيقة',
    decrypted: 'مفكوك التشفير',
    encrypted: 'مشفّر',
    restrictedTitle: 'دخول مقيّد',
    restrictedDesc: (n) => `يتطلب مستوى صلاحية ${n} لعرض هذه الوثيقة.`,
    intercepted: 'رسالة مشفّرة مُعترضة',
    cesarShift: 'مقدار الإزاحة لفك التشفير',
    railCount: 'عدد المسارات (السياج)',
    vigKey: 'مفتاح فك التشفير (الاسم الرمزي)',
    vigPlaceholder: 'أدخل المفتاح…',
    decryptResult: 'نتيجة فك التشفير',
    validateDecrypt: 'تأكيد فك التشفير',
    cipherSourceNote: 'النص المشفّر الأصلي بحروف فرنسية (ASCII) لضمان دقة فك التشفير. تظهر الترجمة العربية فور الحل.',
    translatedReading: 'الترجمة بعد فك التشفير',
    chronoTitle: 'تسلسل أحداث القصر',
    classifiedEvent: 'حدث مصنّف سري',
    confLabel: 'سري: رتبة 2',
    secretLabel: 'سري للغاية: رتبة 4',
    vaultTitle: 'خزينة أبو الهول',
    epilogueTitle: 'الخاتمة',
    endPrefix: 'نهاية',
    revealed: 'مكشوف',
    locked: 'مغلق',
    epilogueLockedDesc: 'أنهِ تحقيقاً يكون فيه هذا المشتبه به هو الجاني لفتح هذا الملف.',
    mnemoWatchBtn: 'مركز منيموسين',
    codexTitle: 'موسوعة الذكاء',
    fiche: 'بطاقة',
    takeaway: 'الخلاصة',
    experimentBtn: 'جرّب',
    defisTitle: 'التحديات والاختبارات والسيناريوهات',
    defisTabs: ['اختبار (32)', 'سيناريوهات (6)', 'تحديات (6)'],
    best: 'أفضل',
    scoreLabel: 'النتيجة',
    restart: 'إعادة المحاولة',
    questionPrefix: 'سؤال',
    finish: 'إنهاء',
    nextQ: 'التالي',
    scenariosTitle: 'سيناريوهات',
    aiReco: 'توصية الذكاء',
    reflexGood: 'قرار ممتاز (+2)',
    reflexOk: 'مقبول (+1)',
    reflexRisk: 'محفوف بالمخاطر (0)',
    statusDone: 'مكتمل',
    statusActive: 'قيد التقدم',
    aiStratBtn: 'الذكاء الاستراتيجي',
    defisMeta: [
      { id: DefiId.PIEGE_EVITE, label: 'تفادي الفخ', desc: 'إحباط مسار كاذب أو تناقض استراتيجي.' },
      { id: DefiId.ENIGME, label: 'لغز منطقي', desc: 'حل لغز من ألغاز منيموسين.' },
      { id: DefiId.CONTRADICTION, label: 'كشف التناقض', desc: 'رصد تناقض في الوقائع أو صد التحدي المرتبط.' },
      { id: DefiId.VICTOIRE_COMPET, label: 'فوز تنافسي', desc: 'الفوز مع التفوق على منيموسين في النقاط.' },
      { id: DefiId.EXPERT_CHAINAGE, label: 'التسلسل الخبير', desc: 'استكشاف القواعد الثماني والاستدلال العكسي.' },
      { id: DefiId.CHIFFREMENT, label: 'فك التشفير', desc: 'فك شيفرة رسالة سرية في الأرشيف.' },
    ],
  },
  tn: {
    archivesTitle: 'الأرشيف السرّي',
    archTabs: ['الوثائق', 'الزمن', 'الشخصيات', 'الدوسيات المسكّرة'],
    index: 'الفهرس',
    reading: 'القراية',
    decrypted: 'تحلّ التشفير',
    encrypted: 'مشفّر',
    restrictedTitle: 'ممنوع الدخول',
    restrictedDesc: (n) => `يلزمك رتبة ${n} باش تحلّ الوثيقة هاذي.`,
    intercepted: 'ميساج مشفّر مقبوض',
    cesarShift: 'العدد متاع الديكالاج',
    railCount: 'عدد السطور',
    vigKey: 'مفتاح الحلّان (الاسم السرّي)',
    vigPlaceholder: 'اكتب المفتاح…',
    decryptResult: 'نتيجة فكّ التشفير',
    validateDecrypt: 'أكّد الحلّان',
    cipherSourceNote: 'النص المشفّر الأصلي بحروف فرنسية (ASCII) باش يبقى الحلّان مضبوط. الترجمة تبانلك بعد ما تحلّو.',
    translatedReading: 'الترجمة بعد الحلّان',
    chronoTitle: 'تاريخ القصر',
    classifiedEvent: 'حدث سرّي',
    confLabel: 'سرّي: رتبة 2',
    secretLabel: 'سرّي برشا: رتبة 4',
    vaultTitle: 'خزنة سفينكس',
    epilogueTitle: 'النهاية',
    endPrefix: 'نهاية',
    revealed: 'محلولة',
    locked: 'مسكّرة',
    epilogueLockedDesc: 'كمّل تحقيق يكون فيه المشبوه هذا هو القاتل باش تتحلّلك الحكاية.',
    mnemoWatchBtn: 'مركز منيموسين',
    codexTitle: 'كودكس IA',
    fiche: 'ورقة',
    takeaway: 'المفيد',
    experimentBtn: 'جرّب',
    defisTitle: 'التحديات والكويز والسيناريوهات',
    defisTabs: ['كويز (32)', 'سيناريوهات (6)', 'تحديات (6)'],
    best: 'أحسن',
    scoreLabel: 'السكور',
    restart: 'عاود',
    questionPrefix: 'سؤال',
    finish: 'كمّل',
    nextQ: 'اللي بعدو',
    scenariosTitle: 'سيناريوهات',
    aiReco: 'نصيحة IA',
    reflexGood: 'تصرّف هايل (+2)',
    reflexOk: 'مقبول (+1)',
    reflexRisk: 'فيه ريسك (0)',
    statusDone: 'كمّلتو',
    statusActive: 'مازال',
    aiStratBtn: 'IA الاستراتيجية',
    defisMeta: [
      { id: DefiId.PIEGE_EVITE, label: 'تجنّبت فخ', desc: 'تفادى خيط غالط أو تناقض.' },
      { id: DefiId.ENIGME, label: 'لغز منطقي', desc: 'حلّ لغز من ألغاز منيموسين.' },
      { id: DefiId.CONTRADICTION, label: 'تناقض', desc: 'القط تناقض في كلام المشبوهين.' },
      { id: DefiId.VICTOIRE_COMPET, label: 'ربح ضدّ IA', desc: 'اربح بأكثر سكور من منيموسين.' },
      { id: DefiId.EXPERT_CHAINAGE, label: 'قواعد الخبير', desc: 'طلّ على القواعد الثمانية.' },
      { id: DefiId.CHIFFREMENT, label: 'حلّان الشيفرة', desc: 'فكّ ميساج مشفّر في الأرشيف.' },
    ],
  },
};

// ==================== ARCHIVES CLASSIFIÉES ====================
export const ArchivesScreen: React.FC<{
  profil: Profil;
  initialTab?: number;
  onReadDoc: (idx: number) => void;
  onSolveCipher: (idx: number) => void;
  onOpenMnemo: () => void;
  onBack: () => void;
}> = ({ profil, initialTab = 0, onReadDoc, onSolveCipher, onOpenMnemo, onBack }) => {
  const { lang, t, isRtl } = useI18n();
  const ex = EXPLORER_I18N[lang];
  const [tab, setTab] = useState(initialTab);
  const [docSel, setDocSel] = useState(0);
  const [cesarShift, setCesarShift] = useState(0);
  const [railCount, setRailCount] = useState(2);
  const [vigKey, setVigKey] = useState('');
  const [epSel, setEpSel] = useState(0);

  const niv = profilNiveau(profil);
  const doc = LORE_DOCS[docSel];
  const docView = locLoreDoc(lang, docSel);
  const unlocked = niv >= doc.niveau;
  const cipherSolved = (profil.chiffres & (1 << docSel)) !== 0;

  const encryptedText = useMemo(() => {
    if (doc.chiffre === TypeChiffre.CESAR) return cryptoCesar(doc.texte, doc.parametre);
    if (doc.chiffre === TypeChiffre.RAIL) return cryptoRailChiffrer(doc.texte, doc.parametre);
    if (doc.chiffre === TypeChiffre.VIGENERE) return cryptoVigenere(doc.texte, doc.cle ?? 'A', 1);
    return doc.texte;
  }, [doc]);

  const decryptedAttempt = useMemo(() => {
    if (doc.chiffre === TypeChiffre.CESAR) return cryptoCesar(encryptedText, -cesarShift);
    if (doc.chiffre === TypeChiffre.RAIL) return cryptoRailDechiffrer(encryptedText, railCount);
    if (doc.chiffre === TypeChiffre.VIGENERE) {
      return vigKey.trim() ? cryptoVigenere(encryptedText, vigKey, -1) : encryptedText;
    }
    return doc.texte;
  }, [doc, encryptedText, cesarShift, railCount, vigKey]);

  const isCorrectDecryption =
    doc.chiffre !== TypeChiffre.AUCUN && decryptedAttempt === doc.texte;

  return (
    <AnimatedBackground styleMode="archives">
      <div className="relative flex flex-col h-full">
        <div className={`absolute ${isRtl ? 'left-4' : 'right-4'} top-4 z-20 hidden sm:block`}>
          <HabBadge profil={profil} />
        </div>
        <ScreenTitle title={ex.archivesTitle} />

        <div className="flex-1 min-h-0 px-4 sm:px-8 py-2 flex flex-col gap-3 max-w-[1260px] w-full mx-auto overflow-hidden">
          <div className="flex border-b border-[#c9a24e]/25 shrink-0 max-w-[780px]">
            {ex.archTabs.map((lbl, i) => (
              <button
                key={lbl}
                type="button"
                onClick={() => {
                  playSound('clic');
                  setTab(i);
                }}
                className={`flex-1 py-2 px-2 font-ui text-sm sm:text-base cursor-pointer border-b-2 transition-colors ${
                  tab === i
                    ? 'bg-[#c9a24e]/14 border-[#c9a24e] text-[#e8c87a]'
                    : 'border-transparent text-[#a69e94]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {tab === 0 && (
            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5 overflow-hidden">
              <HudPanel title={ex.index} accent="#7d9cb3" className="p-2 overflow-y-auto gold-scroll">
                <div className="space-y-1">
                  {LORE_DOCS.map((d, idx) => {
                    const locked = niv < d.niveau;
                    const sel = docSel === idx;
                    const isEnc = d.chiffre !== TypeChiffre.AUCUN;
                    const solved = (profil.chiffres & (1 << idx)) !== 0;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          playSound('clic');
                          setDocSel(idx);
                          setCesarShift(0);
                          setRailCount(2);
                          setVigKey('');
                          if (!locked && d.chiffre === TypeChiffre.AUCUN) onReadDoc(idx);
                        }}
                        className={`w-full ${isRtl ? 'text-right' : 'text-left'} p-2.5 border transition-colors cursor-pointer ${
                          sel
                            ? 'bg-[#c9a24e]/14 border-[#c9a24e]'
                            : 'border-transparent hover:bg-[#ffffff]/5'
                        }`}
                      >
                        <div className="flex justify-between items-center text-[10px] font-hud">
                          <span className="text-[#9db6c8]">{d.id}</span>
                          {locked ? (
                            <span className="text-[#6c6662]">LVL {d.niveau}</span>
                          ) : isEnc ? (
                            <span className="text-[#e07d8b]">
                              {solved ? ex.decrypted : ex.encrypted}
                            </span>
                          ) : null}
                        </div>
                        <div
                          className="font-ui text-base truncate"
                          style={{ color: locked ? '#6c6662' : '#ece6db' }}
                        >
                          {locLoreDoc(lang, idx).titre}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </HudPanel>

              <HudPanel title={ex.reading} accent="#7d9cb3" className="p-6 overflow-y-auto gold-scroll">
                <h2 className="font-titre text-2xl sm:text-3xl text-[#e8c87a] uppercase">
                  {docView.titre}
                </h2>
                <p className="font-ui-m text-sm text-[#9db6c8] mt-1">
                  {docView.type} · {docView.date} · {docView.auteur}
                </p>
                <Separator color="#7d9cb3" className="my-4" />

                {!unlocked ? (
                  <div className="py-12 text-center space-y-2">
                    <p className="font-titre text-2xl text-[#6c6662]">{ex.restrictedTitle}</p>
                    <p className="font-ui-m text-base text-[#a69e94]">
                      {ex.restrictedDesc(doc.niveau)}
                    </p>
                  </div>
                ) : doc.chiffre !== TypeChiffre.AUCUN && !cipherSolved ? (
                  <div className="space-y-4">
                    <div>
                      <div className="font-hud text-[10px] text-[#e07d8b] mb-1">{ex.intercepted}</div>
                      <div dir="ltr" className="p-3 bg-[#0f0d13] border border-[#a62639] font-mono text-sm sm:text-base text-[#f09ca7] leading-relaxed break-words text-left">
                        {encryptedText}
                      </div>
                      {ex.cipherSourceNote && (
                        <p className="font-ui-m text-xs text-[#a69e94] mt-1.5">{ex.cipherSourceNote}</p>
                      )}
                    </div>

                    {doc.chiffre === TypeChiffre.CESAR && (
                      <div>
                        <div className="flex justify-between font-ui text-base mb-1">
                          <span className="text-[#a69e94]">{ex.cesarShift}</span>
                          <span className="text-[#e8c87a] font-bold">{cesarShift}</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={25}
                          value={cesarShift}
                          onChange={(e) => setCesarShift(Number(e.target.value))}
                          className="w-full accent-[#c9a24e]"
                        />
                      </div>
                    )}

                    {doc.chiffre === TypeChiffre.RAIL && (
                      <div>
                        <div className="flex justify-between font-ui text-base mb-1">
                          <span className="text-[#a69e94]">{ex.railCount}</span>
                          <span className="text-[#e8c87a] font-bold">{railCount}</span>
                        </div>
                        <input
                          type="range"
                          min={2}
                          max={7}
                          value={railCount}
                          onChange={(e) => setRailCount(Number(e.target.value))}
                          className="w-full accent-[#c9a24e]"
                        />
                      </div>
                    )}

                    {doc.chiffre === TypeChiffre.VIGENERE && (
                      <div>
                        <div className="font-ui text-base text-[#a69e94] mb-1">{ex.vigKey}</div>
                        <input
                          type="text"
                          dir="ltr"
                          value={vigKey}
                          onChange={(e) => setVigKey(e.target.value.toUpperCase())}
                          placeholder={ex.vigPlaceholder}
                          className="w-full max-w-[320px] px-3 py-2 bg-[#0b0a0e] border border-[#c9a24e] font-mono text-base text-[#ece6db] outline-none"
                        />
                      </div>
                    )}

                    <div>
                      <div className="font-hud text-[10px] text-[#9db6c8] mb-1">{ex.decryptResult}</div>
                      <div
                        dir="ltr"
                        className="p-3 bg-[#0f0d13] border font-mono text-sm sm:text-base leading-relaxed break-words text-left"
                        style={{
                          borderColor: isCorrectDecryption ? '#4f9e73' : '#7d9cb3',
                          color: isCorrectDecryption ? '#71bd93' : '#ece6db',
                        }}
                      >
                        {decryptedAttempt}
                      </div>
                    </div>

                    {docView.indice && (
                      <p className="font-ui-m text-sm text-[#e8c87a]">{docView.indice}</p>
                    )}

                    {isCorrectDecryption && (
                      <OrnateButton
                        onClick={() => {
                          if (!cipherSolved) onSolveCipher(docSel);
                        }}
                        className="w-[260px]"
                      >
                        {ex.validateDecrypt}
                      </OrnateButton>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p
                      dir={doc.chiffre !== TypeChiffre.AUCUN ? 'ltr' : undefined}
                      className={`font-lecture text-xl sm:text-2xl text-[#ece6db] leading-relaxed ${
                        doc.chiffre !== TypeChiffre.AUCUN && isRtl ? 'text-left' : ''
                      }`}
                    >
                      {docView.texte}
                    </p>
                    {doc.chiffre !== TypeChiffre.AUCUN && docView.cipherDecodedText && (
                      <OrnateFrame border="#4f9e73" bg="#0f1512" className="p-4 space-y-1.5">
                        <div className="font-hud text-[10px] text-[#71bd93]">{ex.translatedReading}</div>
                        <p className="font-lecture text-xl text-[#ece6db] leading-relaxed">
                          {docView.cipherDecodedText}
                        </p>
                      </OrnateFrame>
                    )}
                  </div>
                )}
              </HudPanel>
            </div>
          )}

          {tab === 1 && (
            <HudPanel title={ex.chronoTitle} accent="#7d9cb3" className="flex-1 p-5 overflow-y-auto gold-scroll">
              <div className="divide-y divide-[#c9a24e]/15">
                {LORE_CHRONO.map((ev, i) => {
                  const locked = niv < ev.niveau;
                  const evLoc = locLoreChrono(lang, i);
                  return (
                    <div key={i} className="flex items-start gap-4 py-3.5">
                      <span className="mt-2 w-2 h-2 rotate-45 bg-[#c9a24e] shrink-0" />
                      <span className="font-hud text-xs text-[#e8c87a] w-24 shrink-0 pt-0.5">
                        {evLoc.date}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-titre text-lg text-[#ece6db]">
                          {locked ? ex.classifiedEvent : evLoc.titre}
                        </h3>
                        <p className="font-lecture text-lg text-[#a69e94]">
                          {locked ? ex.restrictedDesc(ev.niveau) : evLoc.texte}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </HudPanel>
          )}

          {tab === 2 && (
            <div className="flex-1 overflow-y-auto gold-scroll grid grid-cols-1 md:grid-cols-2 gap-4">
              {LORE_DOSSIERS.map((d, idx) => {
                const dLoc = locLoreDossier(lang, idx);
                return (
                  <HudPanel key={d.nom} accent={idx >= 5 ? '#7d9cb3' : '#c9a24e'} className="p-4 flex gap-4">
                    {idx < 5 && <SuspectPortrait suspect={idx} className="w-20 h-26 shrink-0" />}
                    {idx === 5 && <RichardPortrait className="w-20 h-26 shrink-0" />}
                    {idx === 6 && <MnemosyneRobot posture="dominante" state="idle" size="sm" cropMode="bust" />}
                    <div className="space-y-1.5 min-w-0">
                      <h3 className="font-titre text-xl text-[#e8c87a]">
                        {idx < 5 ? locSuspectName(lang, idx) : dLoc.nom}
                      </h3>
                      <p className="font-ui-m text-xs text-[#9db6c8]">
                        {idx < 5 ? locSuspectRole(lang, idx) : dLoc.role}
                      </p>
                      <p className="font-ui-m text-sm text-[#ece6db]">{dLoc.publique}</p>
                      {niv >= 2 ? (
                        <p className="font-ui-m text-xs text-[#a69e94]">{dLoc.confidentiel}</p>
                      ) : (
                        <p className="font-hud text-[10px] text-[#6c6662]">{ex.confLabel}</p>
                      )}
                      {niv >= 4 ? (
                        <p className="font-ui-m text-xs text-[#e07d8b]">{dLoc.secret}</p>
                      ) : (
                        <p className="font-hud text-[10px] text-[#6c6662]">{ex.secretLabel}</p>
                      )}
                    </div>
                  </HudPanel>
                );
              })}
            </div>
          )}

          {tab === 3 && (
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-5 min-h-0 overflow-hidden">
              <HudPanel title={ex.vaultTitle} accent="#c9a24e" className="p-3 overflow-y-auto gold-scroll space-y-2">
                {LORE_EPILOGUE_TITRES.map((title, idx) => {
                  const seen = (profil.finsVues & (1 << idx)) !== 0;
                  return (
                    <button
                      key={title}
                      type="button"
                      onClick={() => {
                        playSound('clic');
                        setEpSel(idx);
                      }}
                      className={`w-full ${isRtl ? 'text-right' : 'text-left'} p-3 border cursor-pointer ${
                        epSel === idx
                          ? 'border-[#e8c87a] bg-[#c9a24e]/16'
                          : 'border-[#634d28]/45 hover:bg-[#c9a24e]/8'
                      }`}
                    >
                      <div className="font-hud text-[10px] text-[#c9a24e]">
                        {ex.endPrefix} #{idx + 1} · {seen ? ex.revealed : ex.locked}
                      </div>
                      <div className="font-ui text-base text-[#ece6db]">
                        {locLoreEpilogueTitle(lang, idx)}
                      </div>
                    </button>
                  );
                })}
              </HudPanel>
              <HudPanel title={ex.epilogueTitle} accent="#c9a24e" className="p-6 overflow-y-auto gold-scroll">
                <h2 className="font-titre text-3xl text-[#e8c87a] mb-3">
                  {locLoreEpilogueTitle(lang, epSel)}
                </h2>
                <Separator className="mb-4" />
                {(profil.finsVues & (1 << epSel)) !== 0 ? (
                  <p className="font-lecture text-2xl text-[#ece6db] leading-relaxed">
                    {locLoreEpilogue(lang, epSel)}
                  </p>
                ) : (
                  <p className="font-ui-m text-lg text-[#6c6662] py-8">
                    {ex.epilogueLockedDesc}
                  </p>
                )}
              </HudPanel>
            </div>
          )}
        </div>

        <div className="px-6 pb-4 flex items-center justify-between gap-3 shrink-0">
          <OrnateButton onClick={onBack} className="w-[180px]">
            {t.back}
          </OrnateButton>
          <OrnateButton variant="neon" onClick={onOpenMnemo} className="w-[240px]">
            {ex.mnemoWatchBtn}
          </OrnateButton>
        </div>
      </div>
    </AnimatedBackground>
  );
};

// ==================== CODEX DE L'IA ====================
export const CodexScreen: React.FC<{
  profil: Profil;
  onOpenVueIa: (v: VueIa) => void;
  onBack: () => void;
}> = ({ profil, onOpenVueIa, onBack }) => {
  const { lang, t, isRtl } = useI18n();
  const ex = EXPLORER_I18N[lang];
  const [cat, setCat] = useState(0);
  const [ficheIdx, setFicheIdx] = useState(0);

  const fiches = locCodexFiches(lang, cat);
  const active = fiches[ficheIdx] ?? fiches[0];

  return (
    <AnimatedBackground styleMode="neural">
      <div className="relative flex flex-col h-full">
        <div className={`absolute ${isRtl ? 'left-4' : 'right-4'} top-4 z-20 hidden sm:block`}>
          <HabBadge profil={profil} />
        </div>
        <ScreenTitle title={ex.codexTitle} />
        <div className="flex-1 min-h-0 px-4 sm:px-8 py-2 flex flex-col gap-3 max-w-[1260px] w-full mx-auto overflow-hidden">
          <div className="flex border-b border-[#7d9cb3]/25 shrink-0">
            {CODEX_CAT_COURT.map((c, i) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  playSound('clic');
                  setCat(i);
                  setFicheIdx(0);
                }}
                className={`flex-1 py-2 px-2 font-ui text-sm sm:text-base cursor-pointer border-b-2 transition-colors ${
                  cat === i
                    ? 'bg-[#c9a24e]/14 border-[#c9a24e] text-[#e8c87a]'
                    : 'border-transparent text-[#a69e94]'
                }`}
              >
                {locCodexCatCourt(lang, i)}
              </button>
            ))}
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5 overflow-hidden">
            <HudPanel title={locCodexCategory(lang, cat)} accent="#7d9cb3" className="p-2 overflow-y-auto gold-scroll">
              <div className="space-y-1">
                {fiches.map((f, i) => (
                  <button
                    key={`${cat}-${i}`}
                    type="button"
                    onClick={() => {
                      playSound('clic');
                      setFicheIdx(i);
                    }}
                    className={`w-full ${isRtl ? 'text-right' : 'text-left'} px-3 py-2.5 flex items-center justify-between border cursor-pointer ${
                      i === ficheIdx
                        ? 'bg-[#c9a24e]/14 border-[#c9a24e] text-[#e8c87a]'
                        : 'border-transparent text-[#a69e94] hover:bg-[#ffffff]/5'
                    }`}
                  >
                    <span className="font-ui text-base truncate">{f.titre}</span>
                    <span className="text-[#c9a24e] text-xs mx-2">▸</span>
                  </button>
                ))}
              </div>
            </HudPanel>

            <HudPanel title={ex.fiche} accent="#7d9cb3" className="p-6 flex flex-col justify-between overflow-y-auto gold-scroll">
              <div>
                <h2 className="font-titre text-2xl sm:text-3xl text-[#e8c87a] uppercase">
                  {active.titre}
                </h2>
                <p className="font-ui text-lg text-[#9db6c8] mt-2">{active.resume}</p>
                <Separator color="#7d9cb3" className="my-4" />
                <p className="font-lecture text-xl sm:text-2xl text-[#ece6db] leading-relaxed">
                  {active.corps}
                </p>
                <OrnateFrame border="#634d28" bg="#14100b" className="p-4 mt-6">
                  <div className="font-hud text-[10px] text-[#c9a24e] mb-1">{ex.takeaway}</div>
                  <p className="font-ui text-lg text-[#e8c87a]">{active.retenir}</p>
                </OrnateFrame>
              </div>
              <OrnateButton
                variant="neon"
                wrap
                onClick={() => onOpenVueIa(active.vueIa)}
                className="w-full mt-6"
              >
                {ex.experimentBtn} : {locVueIaName(lang, active.vueIa)}
              </OrnateButton>
            </HudPanel>
          </div>
        </div>
        <div className="px-6 pb-4 shrink-0">
          <OrnateButton onClick={onBack} className="w-[180px]">
            {t.back}
          </OrnateButton>
        </div>
      </div>
    </AnimatedBackground>
  );
};

// ==================== DÉFIS, QUIZ & SCÉNARIOS ====================
export const DefisScreen: React.FC<{
  profil: Profil;
  onSaveQuiz: (cat: number, score: number) => void;
  onSaveScenario: (idx: number, pts: number) => void;
  onOpenStrategie: () => void;
  onBack: () => void;
}> = ({ profil, onSaveQuiz, onSaveScenario, onOpenStrategie, onBack }) => {
  const { lang, t, isRtl } = useI18n();
  const ex = EXPLORER_I18N[lang];
  const [tab, setTab] = useState(0);
  const [quizCat, setQuizCat] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const [scIdx, setScIdx] = useState(0);
  const [scChoice, setScChoice] = useState<number | null>(null);

  const catQuestions = locQuizQuestions(lang, quizCat);
  const currentQ = catQuestions[qIdx];
  const scenario = locScenario(lang, scIdx);

  const restartQuiz = (cat: number) => {
    setQuizCat(cat);
    setQIdx(0);
    setSelectedChoice(null);
    setScore(0);
    setQuizDone(false);
  };

  const handleAnswer = (choiceIdx: number) => {
    if (selectedChoice !== null) return;
    setSelectedChoice(choiceIdx);
    const ok = choiceIdx === currentQ.bonne;
    if (ok) {
      playSound('ok');
      setScore((sc) => sc + 1);
    } else {
      playSound('erreur');
    }
  };

  const handleNextQ = () => {
    if (qIdx + 1 >= catQuestions.length) {
      setQuizDone(true);
      onSaveQuiz(quizCat, score);
    } else {
      setQIdx((v) => v + 1);
      setSelectedChoice(null);
    }
  };

  return (
    <AnimatedBackground styleMode="neural">
      <div className="relative flex flex-col h-full">
        <div className={`absolute ${isRtl ? 'left-4' : 'right-4'} top-4 z-20 hidden sm:block`}>
          <HabBadge profil={profil} />
        </div>
        <ScreenTitle title={ex.defisTitle} />
        <div className="flex-1 min-h-0 px-4 sm:px-8 py-2 flex flex-col gap-3 max-w-[1260px] w-full mx-auto overflow-hidden">
          <div className="flex border-b border-[#a62639]/30 shrink-0 max-w-[680px]">
            {ex.defisTabs.map((lbl, i) => (
              <button
                key={lbl}
                type="button"
                onClick={() => {
                  playSound('clic');
                  setTab(i);
                }}
                className={`flex-1 py-2 px-3 font-ui text-sm sm:text-base cursor-pointer border-b-2 transition-colors ${
                  tab === i
                    ? 'bg-[#a62639]/18 border-[#c83d50] text-[#ece6db]'
                    : 'border-transparent text-[#a69e94]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto gold-scroll pb-2">
            {tab === 0 && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {CODEX_CAT_COURT.map((c, i) => (
                    <OrnateButton
                      key={c}
                      variant="neon"
                      active={quizCat === i}
                      onClick={() => restartQuiz(i)}
                      className="!py-1.5 !px-3 !text-sm"
                    >
                      {locCodexCatCourt(lang, i)} ({ex.best} {profil.quizBest[i]}/8)
                    </OrnateButton>
                  ))}
                </div>
                <HudPanel title={locCodexCategory(lang, quizCat)} accent="#7d9cb3" className="p-6">
                  {quizDone ? (
                    <div className="text-center py-6 space-y-4">
                      <h2 className="font-titre text-3xl text-[#e8c87a]">
                        {ex.scoreLabel} : {score} / {catQuestions.length}
                      </h2>
                      <OrnateButton onClick={() => restartQuiz(quizCat)} className="w-[220px]">
                        {ex.restart}
                      </OrnateButton>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="font-hud text-xs text-[#9db6c8]">
                        {ex.questionPrefix} {qIdx + 1} / {catQuestions.length}
                      </div>
                      <p className="font-lecture text-2xl text-[#ece6db]">{currentQ.question}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {currentQ.choix.map((ch, idx) => {
                          const isPicked = selectedChoice === idx;
                          const isCorrect = idx === currentQ.bonne;
                          const bg =
                            selectedChoice === null
                              ? '#121017'
                              : isCorrect
                              ? 'rgba(79,158,115,0.2)'
                              : isPicked
                              ? 'rgba(166,38,57,0.22)'
                              : '#0e0d12';
                          const bc =
                            selectedChoice === null
                              ? '#7d9cb377'
                              : isCorrect
                              ? '#4f9e73'
                              : isPicked
                              ? '#a62639'
                              : '#3a363c';
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleAnswer(idx)}
                              className={`p-3.5 ${isRtl ? 'text-right' : 'text-left'} font-ui text-base sm:text-lg border cursor-pointer transition-colors`}
                              style={{ background: bg, borderColor: bc, color: '#ece6db' }}
                            >
                              {ch}
                            </button>
                          );
                        })}
                      </div>
                      {selectedChoice !== null && (
                        <div className="p-4 border border-[#c9a24e] bg-[#1a140c] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <p className="font-ui-m text-base text-[#e8c87a]">
                            {currentQ.explication}
                          </p>
                          <OrnateButton onClick={handleNextQ} className="shrink-0">
                            {qIdx + 1 >= catQuestions.length ? ex.finish : ex.nextQ}
                          </OrnateButton>
                        </div>
                      )}
                    </div>
                  )}
                </HudPanel>
              </div>
            )}

            {tab === 1 && (
              <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-5">
                <HudPanel title={ex.scenariosTitle} accent="#a62639" className="p-2 space-y-1">
                  {SCENARIOS.map((sc, i) => {
                    const scLoc = locScenario(lang, i);
                    return (
                      <button
                        key={sc.titre}
                        type="button"
                        onClick={() => {
                          playSound('clic');
                          setScIdx(i);
                          setScChoice(null);
                        }}
                        className={`w-full ${isRtl ? 'text-right' : 'text-left'} p-2.5 border cursor-pointer ${
                          scIdx === i
                            ? 'bg-[#a62639]/18 border-[#c83d50]'
                            : 'border-transparent hover:bg-[#ffffff]/5'
                        }`}
                      >
                        <div className="font-hud text-[10px] text-[#e07d8b]">{scLoc.domaine}</div>
                        <div className="font-ui text-base text-[#ece6db]">{scLoc.titre}</div>
                      </button>
                    );
                  })}
                </HudPanel>
                <HudPanel title={scenario.titre.toUpperCase()} accent="#a62639" className="p-6 space-y-4">
                  <p className="font-lecture text-2xl text-[#ece6db] leading-relaxed">
                    {scenario.situation}
                  </p>
                  <div className="p-3 border border-[#c98f3b]/65 bg-[#1a130b] font-ui-m text-base text-[#e8c87a]">
                    {ex.aiReco} (<span dir="ltr">{scenario.confiance}%</span>) : {scenario.recoIa}
                  </div>
                  <div className="space-y-2.5">
                    {scenario.choix.map((ch, idx) => (
                      <OrnateButton
                        key={idx}
                        wrap
                        variant={scChoice === idx ? 'neon' : 'or'}
                        onClick={() => {
                          setScChoice(idx);
                          onSaveScenario(scIdx, ch.points);
                        }}
                        className={`w-full !justify-start ${isRtl ? 'text-right' : 'text-left'} !text-base`}
                      >
                        {ch.texte}
                      </OrnateButton>
                    ))}
                  </div>
                  {scChoice !== null && (
                    <div
                      className="p-4 border"
                      style={{
                        borderColor:
                          scenario.choix[scChoice].points === 2
                            ? '#4f9e73'
                            : scenario.choix[scChoice].points === 1
                            ? '#c98f3b'
                            : '#a62639',
                        background: 'rgba(14,12,18,0.92)',
                      }}
                    >
                      <div className="font-hud text-[11px] mb-1 text-[#e8c87a]">
                        {scenario.choix[scChoice].points === 2
                          ? ex.reflexGood
                          : scenario.choix[scChoice].points === 1
                          ? ex.reflexOk
                          : ex.reflexRisk}
                      </div>
                      <p className="font-ui-m text-base text-[#ece6db]">
                        {scenario.choix[scChoice].consequence}
                      </p>
                    </div>
                  )}
                </HudPanel>
              </div>
            )}

            {tab === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ex.defisMeta.map((d) => {
                  const done = (profil.defis & (1 << d.id)) !== 0;
                  return (
                    <HudPanel
                      key={d.id}
                      accent={done ? '#4f9e73' : '#c9a24e'}
                      title={done ? ex.statusDone : ex.statusActive}
                      className="p-5"
                    >
                      <h3 className="font-titre text-xl text-[#e8c87a] mb-2">{d.label}</h3>
                      <p className="font-ui-m text-base text-[#a69e94]">{d.desc}</p>
                    </HudPanel>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="px-6 pb-4 flex items-center justify-between gap-3 shrink-0">
          <OrnateButton onClick={onBack} className="w-[180px]">
            {t.back}
          </OrnateButton>
          <OrnateButton variant="neon" onClick={onOpenStrategie} className="w-[220px]">
            {ex.aiStratBtn}
          </OrnateButton>
        </div>
      </div>
    </AnimatedBackground>
  );
};
