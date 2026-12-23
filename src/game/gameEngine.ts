// Exact TypeScript port of code/core/game.c, evidence.c, interrogation.c,
// code/ai/ai.c, and code/investigation/investigation.c

import {
  ARG_QUELCONQUE,
  AUCUN,
  Analyse,
  BaseFaits,
  Contradiction,
  Declaration,
  Difficulte,
  EtatPartie,
  Evidence,
  Fait,
  Game,
  MAX_CONTRADICTIONS,
  MAX_FAITS,
  MINIMAX_DEFAULT_DEPTH,
  NB_CATEGORIES,
  NB_INDICES_PARTIE,
  NB_PIECES,
  NB_QUESTIONS,
  NB_REGLES,
  NB_SCENARIOS,
  NB_SUSPECTS,
  NiveauAide,
  OrigineFait,
  PTS_ACCABLANT,
  PTS_CONTRADICTION,
  PTS_EMPREINTES,
  PTS_FAUX_ALIBI,
  PTS_INNOCENCE,
  PTS_MOBILE,
  PTS_PRESENCE,
  ParamsDifficulte,
  Personnalite,
  Piece,
  SCORE_CLUE_ANALYZED,
  SCORE_CLUE_DISCOVERED,
  SCORE_CONTRADICTION_DETECTED,
  STRATEGY_INITIAL_SECONDS,
  STRATEGY_MAX_ROUNDS,
  StrategyActionKind,
  StrategyResponse,
  StrategyTrap,
  Suggestion,
  TypeFait,
  TypeIndice,
  TypeQuestion,
  Verification,
} from './types';
import {
  minimaxChooseAction,
  RIDDLES,
  strategyApply,
  strategyInit,
  strategyIsTerminal,
  strategyResponseName,
  strategyTrapName,
} from './strategyGame';
import { emitMnEvent } from './mnemosyne';

export const NOMS = ['Adam', 'Sarah', 'Youssef', 'Lina', 'Daniel'];
export const ROLES = [
  'Associé professionnel',
  'Épouse',
  'Neveu',
  'Employée du manoir',
  'Ancien ami',
];
export const PERSOS: Personnalite[] = [
  Personnalite.NERVEUX,
  Personnalite.CALME,
  Personnalite.MENTEUR,
  Personnalite.HONNETE,
  Personnalite.INTELLIGENT,
];

export const NOMS_INDICES = [
  'Empreintes',
  'Lettre',
  'Couteau',
  'Témoin',
  'Bijou',
  'Photo',
  'Téléphone',
  'Robe',
];

const DESC_VRAI = [
  'Des empreintes de %s sont relevées sur le fauteuil, près du corps.',
  'Une lettre de menace, écriture très proche de celle de %s.',
  'Un couteau retrouvé près du corps porte les initiales de %s.',
  'Un témoin affirme avoir vu %s près de la bibliothèque au moment du crime.',
  'Un bijou arraché, retrouvé près du corps, appartient à %s.',
  'Une photo montre %s menaçant la victime quelques jours avant.',
  'Un message sur le téléphone de la victime est signé de %s : « Il faut qu’on parle ce soir. »',
  'Un morceau de tissu accroché à la porte de la bibliothèque vient de la robe de %s.',
];

const DESC_FAUX = [
  'Des empreintes de %s ont été relevées %s : il y était au moment du crime.',
  'Un brouillon de lettre chez %s : simple jeu d’écriture, sans lien avec le crime.',
  'Un couteau propre, rangé par %s : il se trouvait %s au moment du crime.',
  'Un témoin a croisé %s dans le jardin plus tard, sans lien avec le crime.',
  'Un bijou de %s retrouvé %s : preuve qu’il y était au moment du crime.',
  'Une photo de famille où %s apparaît, sans lien avec le crime.',
  'Le téléphone de %s a borné %s au moment du crime.',
  'Une robe tachée de vin appartient à %s : tache du dîner, sans lien avec le crime.',
];

export const TEXTES_QUESTIONS = [
  'Où étiez-vous au moment du crime ?',
  'Quelle était votre relation avec la victime ?',
  'Avez-vous entendu un bruit suspect ?',
  'Que savez-vous de la lettre de menace ?',
  'Pourquoi vos empreintes seraient-elles dans la bibliothèque ?',
];

export const DESCRIPTION_PIECES: string[] = [
  'Là où Richard a été retrouvé. Une paroi mobile dissimule un couloir technique qui mène à l’aile nord.',
  'Odeurs de cuisson froide. Lina y passe ses journées : rien ne lui échappe.',
  'La chambre du couple. Un boîtier discret derrière la tête du lit n’a rien à y faire.',
  'Un jardin détrempé, une fontaine muette. Quelqu’un a laissé des traces de pas près de la porte-fenêtre.',
  'Le salon où le dîner s’est terminé trop tôt. Des verres à moitié pleins, des silences.',
];

export const CAT_VERS_QUESTION = [
  TypeQuestion.Q_EMPREINTES,
  TypeQuestion.Q_LETTRE,
  TypeQuestion.Q_BRUIT,
  TypeQuestion.Q_BRUIT,
  TypeQuestion.Q_RELATION,
  TypeQuestion.Q_RELATION,
  TypeQuestion.Q_LETTRE,
  TypeQuestion.Q_EMPREINTES,
];

export const REGLES_TEXTE = [
  'R1 : SI indice Empreintes incriminant ALORS empreintes sur le lieu du crime (+40)',
  'R2 : SI aveu de tension OU lettre de menace incriminante ALORS mobile (+20)',
  'R3 : SI autre indice incriminant ALORS indice accablant (+15)',
  'R4 : SI déclare être à la bibliothèque ALORS présence sur le lieu (+15)',
  'R5 : SI alibi déclaré ET indice atteste un autre lieu ALORS faux alibi (+30)',
  'R6 : SI faux alibi ALORS contradiction (+20 si importante)',
  'R7 : SI mensonge ET indice lié à la question ALORS contradiction (+20 si importante)',
  'R8 : SI indice innocentant ALORS preuve d’innocence (-50)',
];

export function nomDifficulte(d: Difficulte): string {
  return d === Difficulte.EASY ? 'Easy' : d === Difficulte.MEDIUM ? 'Medium' : 'Hard';
}

export function nomPersonnalite(p: Personnalite): string {
  switch (p) {
    case Personnalite.NERVEUX:
      return 'Nerveux';
    case Personnalite.CALME:
      return 'Calme';
    case Personnalite.MENTEUR:
      return 'Menteur';
    case Personnalite.HONNETE:
      return 'Honnête';
    default:
      return 'Intelligent';
  }
}

export function nomPiece(p: Piece): string {
  const noms = ['Bibliothèque', 'Cuisine', 'Chambre', 'Jardin', 'Salon'];
  return noms[p] ?? '?';
}

export function lieuPhrase(p: Piece): string {
  const phrases = [
    'à la bibliothèque',
    'à la cuisine',
    'dans la chambre',
    'au jardin',
    'au salon',
  ];
  return phrases[p] ?? 'ailleurs';
}

export function paramsDifficulte(d: Difficulte): ParamsDifficulte {
  switch (d) {
    case Difficulte.EASY:
      return {
        maxQuestions: 20,
        maxAccusations: 3,
        seuilPression: 2,
        aideIa: NiveauAide.FORTE,
        scoreVisible: true,
      };
    case Difficulte.MEDIUM:
      return {
        maxQuestions: 14,
        maxAccusations: 2,
        seuilPression: 3,
        aideIa: NiveauAide.MOYENNE,
        scoreVisible: true,
      };
    default:
      return {
        maxQuestions: 10,
        maxAccusations: 1,
        seuilPression: 4,
        aideIa: NiveauAide.FAIBLE,
        scoreVisible: false,
      };
  }
}

function makeRng(seed?: number): () => number {
  let s = (seed && seed !== 0 ? seed : Date.now()) >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function formatDesc(tpl: string, name: string, place?: string): string {
  let res = tpl.replace('%s', name);
  if (place !== undefined) res = res.replace('%s', place);
  return res;
}

export function cloneGame(g: Game): Game {
  return {
    ...g,
    params: { ...g.params },
    suspects: g.suspects.map((s) => ({ ...s })),
    questions: g.questions.map((q) => ({ ...q })),
    indices: g.indices.map((e) => ({ ...e })),
    lieuReel: [...g.lieuReel],
    alibiDeclare: [...g.alibiDeclare],
    historique: g.historique.map((row) => [...row]),
    declaration: g.declaration.map((row) => [...row]),
    preuvesPresentees: g.preuvesPresentees.map((row) => [...row]),
    reponseHist: g.reponseHist.map((row) => [...row]),
    base: { faits: g.base.faits.map((f) => ({ ...f })) },
    strategy: { ...g.strategy },
    lastMinimaxAction: { ...g.lastMinimaxAction },
    lastMinimaxStats: { ...g.lastMinimaxStats },
    lastPlainStats: { ...g.lastPlainStats },
    aiFeed: Array.isArray(g.aiFeed) ? g.aiFeed.map((a) => ({ ...a })) : [],
  };
}

export function initGame(d: Difficulte, seed?: number): Game {
  const rng = makeRng(seed);
  const randInt = (n: number) => Math.floor(rng() * n);
  const params = paramsDifficulte(d);
  const scenario = randInt(NB_SCENARIOS);
  const coupableId = scenario;

  const lieuReel: number[] = [];
  const suspects = Array.from({ length: NB_SUSPECTS }, (_, i) => {
    lieuReel.push(i === coupableId ? Piece.BIBLIOTHEQUE : 1 + ((i + scenario) % 4));
    return {
      id: i,
      nom: NOMS[i],
      personnalite: PERSOS[i],
      role: ROLES[i],
      aUnMobile: i === coupableId || d === Difficulte.HARD || (i + scenario) % 2 === 0,
      fauxAlibi: i === coupableId || i === (coupableId + 1) % NB_SUSPECTS,
      coupable: i === coupableId,
      pression: 0,
      scoreSuspicion: 0,
    };
  });

  const questions = Array.from({ length: NB_QUESTIONS }, (_, q) => ({
    id: q,
    type: q as TypeQuestion,
    texte: TEXTES_QUESTIONS[q],
  }));

  // Build pool of 16
  const pool: Evidence[] = [];
  for (let k = 0; k < NB_CATEGORIES; k++) {
    const autre = (coupableId + 1 + Math.floor(k / 2)) % NB_SUSPECTS;
    for (let v = 0; v < 2; v++) {
      const piece = ((k + 2 * v + scenario) % NB_PIECES) as Piece;
      if (v === 0) {
        pool.push({
          id: 2 * k,
          categorie: k,
          nom: NOMS_INDICES[k],
          description: formatDesc(DESC_VRAI[k], NOMS[coupableId]),
          piece,
          type: TypeIndice.INCRIMINANT,
          suspectAssocie: coupableId,
          decouvert: false,
          prerequis: AUCUN,
        });
      } else {
        pool.push({
          id: 2 * k + 1,
          categorie: k,
          nom: NOMS_INDICES[k],
          description: formatDesc(DESC_FAUX[k], NOMS[autre], lieuPhrase(lieuReel[autre] as Piece)),
          piece,
          type: k % 2 === 0 ? TypeIndice.INNOCENTANT : TypeIndice.NEUTRE,
          suspectAssocie: autre,
          decouvert: false,
          prerequis: AUCUN,
        });
      }
    }
  }

  const variante = new Array<number>(NB_CATEGORIES).fill(0);
  const nbVrais = d === Difficulte.EASY ? 5 : d === Difficulte.MEDIUM ? 4 : 3;
  let nbFaux = NB_CATEGORIES - nbVrais;
  variante[2 * randInt(4)] = 1; // guaranteed innocenting clue
  nbFaux--;
  while (nbFaux > 0) {
    const k = randInt(NB_CATEGORIES);
    if (variante[k] === 0) {
      variante[k] = 1;
      nbFaux--;
    }
  }

  const ordre = Array.from({ length: NB_INDICES_PARTIE }, (_, i) => i);
  for (let i = ordre.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    const tmp = ordre[i];
    ordre[i] = ordre[j];
    ordre[j] = tmp;
  }

  const indices: Evidence[] = ordre.map((k, i) => ({
    ...pool[2 * k + variante[k]],
    id: i,
  }));

  if (d === Difficulte.HARD) {
    indices[1].prerequis = 0;
    indices[3].prerequis = 2;
    indices[5].prerequis = 4;
  }

  const game: Game = {
    difficulte: d,
    params,
    scenario,
    coupableId,
    suspects,
    questions,
    indices,
    lieuReel,
    alibiDeclare: new Array(NB_SUSPECTS).fill(AUCUN),
    pieceCourante: Piece.BIBLIOTHEQUE,
    questionsPosees: 0,
    questionsRestantes: params.maxQuestions,
    accusationsRestantes: params.maxAccusations,
    historique: Array.from({ length: NB_SUSPECTS }, () => new Array(NB_QUESTIONS).fill(false)),
    declaration: Array.from({ length: NB_SUSPECTS }, () =>
      new Array(NB_QUESTIONS).fill(Declaration.AUCUNE)
    ),
    preuvesPresentees: Array.from({ length: NB_SUSPECTS }, () =>
      new Array(NB_INDICES_PARTIE).fill(false)
    ),
    reponseHist: Array.from({ length: NB_SUSPECTS }, () => new Array(NB_QUESTIONS).fill('')),
    base: { faits: [] },
    playerScore: 0,
    mnemosyneScore: 0,
    secondsRemaining: STRATEGY_INITIAL_SECONDS,
    cluesSinceEvent: 0,
    analyzedIndicesMask: 0,
    contradictionsScored: 0,
    defisStratDeclenches: 0,
    strategy: strategyInit(
      0,
      0,
      STRATEGY_INITIAL_SECONDS,
      0,
      params.maxQuestions,
      params.maxAccusations,
      0
    ),
    lastMinimaxAction: { kind: StrategyActionKind.TRAP, id: 0 },
    lastMinimaxValue: 0,
    lastMinimaxStats: { nodesVisited: 0, leavesEvaluated: 0, cutoffs: 0 },
    lastPlainStats: { nodesVisited: 0, leavesEvaluated: 0, cutoffs: 0 },
    lastTrapResponse: -1,
    lastTrapFeedback: '',
    pendingRiddleId: 0,
    timeoutDefeat: false,
    scoreDefeat: false,
    wrongAccusationDefeat: false,
    aiFeed: [],
    aiNextEventId: 1,
    aiPosture: 'adaptee',
    aiLastLead: 'tied',
    aiTimeWarned: false,
    aiAccusationWarned: false,
    etat: EtatPartie.EN_COURS,
  };
  emitMnEvent(game, 'start');
  return game;
}

// ---------- EVIDENCE ----------
export function nbIndicesDecouverts(g: Game): number {
  return g.indices.reduce((acc, e) => acc + (e.decouvert ? 1 : 0), 0);
}

export function indiceDisponible(g: Game, id: number): boolean {
  const e = g.indices[id];
  if (!e || e.decouvert || e.piece !== g.pieceCourante) return false;
  if (e.prerequis !== AUCUN && !g.indices[e.prerequis]?.decouvert) return false;
  return true;
}

export function gamePublicProgress(g: Game): number {
  const dec = nbIndicesDecouverts(g);
  const qTot = g.params.maxQuestions > 0 ? g.params.maxQuestions : 1;
  const p = Math.floor((dec * 60) / NB_INDICES_PARTIE) + Math.floor((g.questionsPosees * 40) / qTot);
  return Math.max(0, Math.min(100, p));
}

export function gameSyncStrategy(g: Game): void {
  g.strategy.playerScore = Math.max(0, g.playerScore);
  g.strategy.mnemosyneScore = Math.max(0, g.mnemosyneScore);
  g.secondsRemaining = Math.max(0, Math.min(STRATEGY_INITIAL_SECONDS, g.secondsRemaining));
  g.strategy.secondsRemaining = g.secondsRemaining;
  g.strategy.investigationProgress = gamePublicProgress(g);
  g.strategy.questionsRemaining = Math.max(0, g.questionsRestantes);
  g.strategy.accusationsRemaining = Math.max(0, g.accusationsRestantes);
  g.strategy.cluesDiscovered = nbIndicesDecouverts(g);
}

export function visiterPiece(g: Game, p: Piece): number {
  let n = 0;
  g.pieceCourante = p;
  if (g.difficulte === Difficulte.EASY) {
    for (let i = 0; i < NB_INDICES_PARTIE; i++) {
      if (indiceDisponible(g, i)) {
        g.indices[i].decouvert = true;
        g.playerScore += SCORE_CLUE_DISCOVERED;
        g.cluesSinceEvent++;
        n++;
      }
    }
    if (n > 0) gameSyncStrategy(g);
  }
  return n;
}

export function collecterIndice(g: Game, id: number): boolean {
  const e = g.indices[id];
  if (!e || e.decouvert || e.piece !== g.pieceCourante) return false;
  if (e.prerequis !== AUCUN && !g.indices[e.prerequis]?.decouvert) return false;
  e.decouvert = true;
  g.playerScore += SCORE_CLUE_DISCOVERED;
  g.cluesSinceEvent++;
  gameSyncStrategy(g);
  return true;
}

function applyTimeoutIfNeeded(g: Game): boolean {
  if (g.secondsRemaining <= 0) {
    g.secondsRemaining = 0;
    if (g.etat === EtatPartie.EN_COURS) {
      g.etat = EtatPartie.DEFAITE;
      g.timeoutDefeat = true;
      return true;
    }
  }
  return false;
}

export function gameConsumeSeconds(g: Game, seconds: number): boolean {
  if (g.etat !== EtatPartie.EN_COURS || seconds <= 0) return false;
  g.secondsRemaining = Math.max(0, g.secondsRemaining - seconds);
  g.strategy.secondsRemaining = g.secondsRemaining;
  return applyTimeoutIfNeeded(g);
}

export function gameMarkClueAnalyzed(g: Game, indiceId: number): number {
  if (indiceId < 0 || indiceId >= NB_INDICES_PARTIE) return 0;
  if (!g.indices[indiceId].decouvert) return 0;
  const bit = 1 << indiceId;
  if (g.analyzedIndicesMask & bit) return 0;
  g.analyzedIndicesMask |= bit;
  g.playerScore += SCORE_CLUE_ANALYZED;
  gameSyncStrategy(g);
  return SCORE_CLUE_ANALYZED;
}

export function gameScoreNewContradiction(g: Game, typeFait: TypeFait, suspectId: number): number {
  if (suspectId < 0 || suspectId >= NB_SUSPECTS) return 0;
  let offset = -1;
  if (typeFait === TypeFait.CONTRADICTION_ALIBI) offset = 0;
  else if (typeFait === TypeFait.CONTRADICTION_MENSONGE) offset = NB_SUSPECTS;
  else return 0;
  const bit = 1 << (offset + suspectId);
  if (g.contradictionsScored & bit) return 0;
  g.contradictionsScored |= bit;
  g.playerScore += SCORE_CONTRADICTION_DETECTED;
  gameSyncStrategy(g);
  return SCORE_CONTRADICTION_DETECTED;
}

export function gameShouldTriggerTrap(g: Game): boolean {
  if (g.etat !== EtatPartie.EN_COURS) return false;
  if (g.secondsRemaining <= 0) return false;
  if (g.strategy.pendingTrap >= 0) return false;
  if (g.defisStratDeclenches >= STRATEGY_MAX_ROUNDS) return false;
  if (g.cluesSinceEvent < 2) return false;
  if (strategyIsTerminal(g.strategy)) return false;
  return true;
}

export function gameTriggerTrap(g: Game): boolean {
  if (g.etat !== EtatPartie.EN_COURS || g.strategy.pendingTrap >= 0) return false;
  if (g.defisStratDeclenches >= STRATEGY_MAX_ROUNDS || g.secondsRemaining <= 0) return false;
  gameSyncStrategy(g);

  const ab = minimaxChooseAction(g.strategy, MINIMAX_DEFAULT_DEPTH, true);
  if (!ab) return false;
  const pl = minimaxChooseAction(g.strategy, MINIMAX_DEFAULT_DEPTH, false);
  const next = strategyApply(g.strategy, ab.action);
  if (!next) return false;

  g.strategy = next;
  g.lastMinimaxAction = ab.action;
  g.lastMinimaxValue = ab.value;
  g.lastMinimaxStats = ab.stats;
  g.lastPlainStats = pl?.stats ?? { nodesVisited: 0, leavesEvaluated: 0, cutoffs: 0 };
  g.defisStratDeclenches++;
  g.cluesSinceEvent = 0;
  g.lastTrapResponse = -1;
  g.lastTrapFeedback = '';

  if (ab.action.id === StrategyTrap.RIDDLE && RIDDLES.length > 0) {
    g.pendingRiddleId = (g.defisStratDeclenches - 1) % RIDDLES.length;
  }
  return true;
}

export function gameResolveTrap(g: Game, response: StrategyResponse): string | null {
  if (g.etat !== EtatPartie.EN_COURS || g.strategy.pendingTrap < 0) return null;
  const trap = g.strategy.pendingTrap as StrategyTrap;
  const prevP = g.playerScore;
  const prevM = g.mnemosyneScore;
  const prevT = g.secondsRemaining;

  const next = strategyApply(g.strategy, {
    kind: StrategyActionKind.RESPONSE,
    id: response,
  });
  if (!next) return null;

  g.strategy = next;
  g.playerScore = next.playerScore;
  g.mnemosyneScore = next.mnemosyneScore;
  g.secondsRemaining = next.secondsRemaining;
  g.lastTrapResponse = response;

  const fmt = (n: number) => (n >= 0 ? `+${n}` : `${n}`);
  const msg = `${strategyTrapName(trap)} — ${strategyResponseName(response)} (Détective ${fmt(
    g.playerScore - prevP
  )} pts, MNÉMOSYNE ${fmt(g.mnemosyneScore - prevM)} pts, Temps ${fmt(
    g.secondsRemaining - prevT
  )}s).`;
  g.lastTrapFeedback = msg;
  gameSyncStrategy(g);
  applyTimeoutIfNeeded(g);
  return msg;
}

export function accuser(g: Game, s: number): -1 | 0 | 1 {
  if (s < 0 || s >= NB_SUSPECTS || g.etat !== EtatPartie.EN_COURS) return -1;
  if (g.secondsRemaining <= 0) {
    g.secondsRemaining = 0;
    g.etat = EtatPartie.DEFAITE;
    g.timeoutDefeat = true;
    return -1;
  }
  if (s === g.coupableId) {
    if (g.playerScore > g.mnemosyneScore) {
      g.etat = EtatPartie.VICTOIRE;
      return 1;
    }
    g.etat = EtatPartie.DEFAITE;
    g.scoreDefeat = true;
    return 0;
  }
  g.accusationsRestantes--;
  if (g.accusationsRestantes <= 0) {
    g.etat = EtatPartie.DEFAITE;
    g.wrongAccusationDefeat = true;
  }
  return 0;
}

// ---------- EXPERT SYSTEM (code/ai/ai.c) ----------
export function aiQuestionLiee(categorie: number): TypeQuestion {
  return CAT_VERS_QUESTION[categorie] ?? TypeQuestion.Q_LIEU;
}

function aiAjouterFait(
  b: BaseFaits,
  type: TypeFait,
  suspect: number,
  arg: number,
  valeur: number,
  origine: OrigineFait,
  regle: number
): number {
  const exists = b.faits.some(
    (f) => f.type === type && f.suspect === suspect && f.arg === arg && f.valeur === valeur
  );
  if (exists || b.faits.length >= MAX_FAITS) return 0;
  b.faits.push({ type, suspect, arg, valeur, origine, regle });
  return 1;
}

export function aiFaitExiste(b: BaseFaits, type: TypeFait, suspect: number, arg: number): boolean {
  return b.faits.some(
    (f) => f.type === type && f.suspect === suspect && (arg === ARG_QUELCONQUE || f.arg === arg)
  );
}

export function aiSynchroniserFaits(g: Game): void {
  const b = g.base;
  for (let i = 0; i < NB_INDICES_PARTIE; i++) {
    const e = g.indices[i];
    if (e.decouvert && e.suspectAssocie !== AUCUN) {
      aiAjouterFait(b, TypeFait.INDICE_DECOUVERT, e.suspectAssocie, i, 0, OrigineFait.OBSERVE, 0);
    }
  }
  for (let s = 0; s < NB_SUSPECTS; s++) {
    if (g.alibiDeclare[s] !== AUCUN) {
      aiAjouterFait(b, TypeFait.ALIBI_DECLARE, s, g.alibiDeclare[s], 0, OrigineFait.OBSERVE, 0);
    }
    for (let q = 0; q < NB_QUESTIONS; q++) {
      if (g.declaration[s][q] !== Declaration.AUCUNE) {
        aiAjouterFait(b, TypeFait.DECLARATION, s, q, g.declaration[s][q], OrigineFait.OBSERVE, 0);
      }
    }
  }
}

function lieuAtteste(g: Game, e: Evidence, s: number): number {
  if (e.type === TypeIndice.INCRIMINANT) return Piece.BIBLIOTHEQUE;
  if (e.type === TypeIndice.INNOCENTANT) return g.lieuReel[s];
  return AUCUN;
}

const REGLES_FN: Array<(g: Game) => number> = [
  // R1
  (g) => {
    let n = 0;
    for (const f of [...g.base.faits]) {
      if (f.type !== TypeFait.INDICE_DECOUVERT) continue;
      const e = g.indices[f.arg];
      if (e.categorie === 0 && e.type === TypeIndice.INCRIMINANT) {
        n += aiAjouterFait(g.base, TypeFait.EMPREINTES_LIEU, f.suspect, f.arg, 0, OrigineFait.DEDUIT, 1);
      }
    }
    return n;
  },
  // R2
  (g) => {
    let n = 0;
    for (const f of [...g.base.faits]) {
      if (f.type === TypeFait.DECLARATION && f.arg === TypeQuestion.Q_RELATION && f.valeur === Declaration.AVEU) {
        n += aiAjouterFait(g.base, TypeFait.MOBILE, f.suspect, 0, 0, OrigineFait.DEDUIT, 2);
      }
      if (f.type === TypeFait.INDICE_DECOUVERT) {
        const e = g.indices[f.arg];
        if (e.categorie === 1 && e.type === TypeIndice.INCRIMINANT) {
          n += aiAjouterFait(g.base, TypeFait.MOBILE, f.suspect, 0, 0, OrigineFait.DEDUIT, 2);
        }
      }
    }
    return n;
  },
  // R3
  (g) => {
    let n = 0;
    for (const f of [...g.base.faits]) {
      if (f.type !== TypeFait.INDICE_DECOUVERT) continue;
      const e = g.indices[f.arg];
      if (e.type === TypeIndice.INCRIMINANT && e.categorie !== 0 && e.categorie !== 1) {
        n += aiAjouterFait(g.base, TypeFait.INDICE_ACCABLANT, f.suspect, f.arg, 0, OrigineFait.DEDUIT, 3);
      }
    }
    return n;
  },
  // R4
  (g) => {
    let n = 0;
    for (const f of [...g.base.faits]) {
      if (f.type === TypeFait.ALIBI_DECLARE && f.arg === Piece.BIBLIOTHEQUE) {
        n += aiAjouterFait(g.base, TypeFait.PRESENCE_LIEU, f.suspect, 0, 0, OrigineFait.DEDUIT, 4);
      }
    }
    return n;
  },
  // R5
  (g) => {
    let n = 0;
    const snap = [...g.base.faits];
    for (const fa of snap) {
      if (fa.type !== TypeFait.ALIBI_DECLARE) continue;
      for (const fc of snap) {
        if (fc.type !== TypeFait.INDICE_DECOUVERT || fc.suspect !== fa.suspect) continue;
        const lieu = lieuAtteste(g, g.indices[fc.arg], fa.suspect);
        if (lieu !== AUCUN && lieu !== fa.arg) {
          n += aiAjouterFait(g.base, TypeFait.FAUX_ALIBI, fa.suspect, fc.arg, lieu, OrigineFait.DEDUIT, 5);
        }
      }
    }
    return n;
  },
  // R6
  (g) => {
    let n = 0;
    for (const f of [...g.base.faits]) {
      if (f.type === TypeFait.FAUX_ALIBI) {
        n += aiAjouterFait(
          g.base,
          TypeFait.CONTRADICTION_ALIBI,
          f.suspect,
          f.arg,
          f.valeur === Piece.BIBLIOTHEQUE ? 1 : 0,
          OrigineFait.DEDUIT,
          6
        );
      }
    }
    return n;
  },
  // R7
  (g) => {
    let n = 0;
    const snap = [...g.base.faits];
    for (const fd of snap) {
      if (fd.type !== TypeFait.DECLARATION || fd.valeur !== Declaration.MENSONGE) continue;
      for (const fc of snap) {
        if (fc.type !== TypeFait.INDICE_DECOUVERT || fc.suspect !== fd.suspect) continue;
        const e = g.indices[fc.arg];
        if (aiQuestionLiee(e.categorie) === fd.arg) {
          n += aiAjouterFait(
            g.base,
            TypeFait.CONTRADICTION_MENSONGE,
            fd.suspect,
            fc.arg,
            e.type === TypeIndice.INCRIMINANT ? 1 : 0,
            OrigineFait.DEDUIT,
            7
          );
        }
      }
    }
    return n;
  },
  // R8
  (g) => {
    let n = 0;
    for (const f of [...g.base.faits]) {
      if (f.type !== TypeFait.INDICE_DECOUVERT) continue;
      if (g.indices[f.arg].type === TypeIndice.INNOCENTANT) {
        n += aiAjouterFait(g.base, TypeFait.INNOCENCE, f.suspect, f.arg, 0, OrigineFait.DEDUIT, 8);
      }
    }
    return n;
  },
];

export function aiInferer(g: Game): number {
  let total = 0;
  let nouveaux = 0;
  do {
    nouveaux = 0;
    for (let r = 0; r < NB_REGLES; r++) {
      nouveaux += REGLES_FN[r](g);
    }
    total += nouveaux;
  } while (nouveaux > 0);
  return total;
}

// ---------- DECISION TREE (SUSPECT RESPONSES) ----------
function aUnIndiceLie(g: Game, s: number, q: number): boolean {
  return g.indices.some(
    (e) => e.decouvert && e.suspectAssocie === s && aiQuestionLiee(e.categorie) === q
  );
}

export function aiCacheQuelqueChose(g: Game, s: number, q: number): boolean {
  const p = g.suspects[s];
  if (q === TypeQuestion.Q_LIEU) return p.fauxAlibi;
  if (q === TypeQuestion.Q_RELATION) {
    return p.aUnMobile && (p.coupable || p.personnalite === Personnalite.MENTEUR);
  }
  return p.coupable || p.personnalite === Personnalite.MENTEUR;
}

export function aiSeuilEffectif(g: Game, s: number, q: number): number {
  let t = g.params.seuilPression;
  if (g.suspects[s].personnalite === Personnalite.NERVEUX) t -= 1;
  if (g.suspects[s].personnalite === Personnalite.INTELLIGENT) t += 1;
  if (aUnIndiceLie(g, s, q)) t -= 1;
  if (g.declaration[s].some((d) => d === Declaration.AVEU)) t -= 1;
  return Math.max(1, t);
}

export function aiDeciderDeclaration(g: Game, s: number, q: number): Declaration {
  if (!aiCacheQuelqueChose(g, s, q)) {
    if (q === TypeQuestion.Q_RELATION && g.suspects[s].aUnMobile) return Declaration.AVEU;
    return Declaration.VERITE;
  }
  if (g.suspects[s].pression >= aiSeuilEffectif(g, s, q)) return Declaration.AVEU;
  return Declaration.MENSONGE;
}

const REPONSES: string[][] = [
  [
    'J’étais %s au moment du crime.',
    'J’étais %s, je vous l’assure.',
    'Bon… en réalité, j’étais %s.',
  ],
  [
    'Nous nous entendions bien. Je n’avais aucune raison de lui en vouloir.',
    'C’était un homme respectable. Il n’y avait rien de spécial entre nous.',
    'Il y avait des tensions entre nous, je ne vais pas le nier. Il me gênait.',
  ],
  [
    'J’ai entendu un bruit sourd vers la bibliothèque, mais je n’ai pas bougé.',
    'Non, rien du tout. J’étais bien trop loin pour entendre quoi que ce soit.',
    'Si… j’ai entendu une dispute, puis un cri. J’ai eu peur d’en parler.',
  ],
  [
    'Cette lettre de menace ? Je n’en sais rien, je ne l’ai jamais lue.',
    'Je n’ai jamais vu cette lettre de ma vie.',
    'Je l’ai vue… Je ne voulais pas être mêlé à cette histoire.',
  ],
  [
    'Je ne suis pas allé dans la bibliothèque ce soir-là.',
    'Mes empreintes ? Impossible, je n’y ai pas mis les pieds.',
    'Je suis passé à la bibliothèque ce soir-là… mais je n’ai rien fait.',
  ],
];

function prefixe(p: Personnalite, d: Declaration): string {
  if (d === Declaration.AVEU) return '(baisse les yeux) ';
  switch (p) {
    case Personnalite.NERVEUX:
      return d === Declaration.MENSONGE ? '(se mordille la lèvre) Euh… ' : '(hésite) ';
    case Personnalite.CALME:
      return '(d’une voix posée) ';
    case Personnalite.MENTEUR:
      return '(sourit) ';
    case Personnalite.HONNETE:
      return '(regarde droit dans les yeux) ';
    default:
      return '(réfléchit un instant) ';
  }
}

export function aiRepondre(g: Game, s: number, q: number): string {
  const d = aiDeciderDeclaration(g, s, q);
  let lieu = g.lieuReel[s];
  g.declaration[s][q] = d;
  if (q === TypeQuestion.Q_LIEU) {
    if (d === Declaration.MENSONGE) lieu = (g.lieuReel[s] % 4) + 1;
    g.alibiDeclare[s] = lieu;
  }
  const corps = REPONSES[q][d - 1].replace('%s', lieuPhrase(lieu as Piece));
  const suite =
    d === Declaration.MENSONGE && g.suspects[s].personnalite === Personnalite.INTELLIGENT
      ? ' Et si un indice dit le contraire, il y a forcément une explication.'
      : '';
  return `${g.suspects[s].nom} : ${prefixe(g.suspects[s].personnalite, d)}"${corps}"${suite}`;
}

export function aiReagirPreuve(g: Game, s: number, i: number): string {
  const e = g.indices[i];
  const nom = g.suspects[s].nom;
  const p = g.suspects[s].personnalite;
  const q = aiQuestionLiee(e.categorie);

  if (e.suspectAssocie !== s) {
    return `${nom} : "Cet indice (${e.nom}) ? Je ne vois pas le rapport avec moi."`;
  }
  if (g.declaration[s][q] === Declaration.MENSONGE) {
    g.declaration[s][q] = Declaration.AVEU;
    const aveu =
      p === Personnalite.NERVEUX
        ? '(pâle) Je… d’accord, j’ai menti.'
        : p === Personnalite.CALME
        ? '(un temps) Vous avez raison. Je n’ai pas tout dit.'
        : p === Personnalite.MENTEUR
        ? '(grimace) Bon… vous m’avez eu.'
        : p === Personnalite.INTELLIGENT
        ? '(sourire crispé) Bien joué. Je vais être franc.'
        : '(soupire) Oui, j’ai omis quelque chose.';
    return `${nom} : "${aveu}"  >> Contradiction ! Il avoue.`;
  }
  if (e.type === TypeIndice.INCRIMINANT) {
    const defense =
      p === Personnalite.NERVEUX
        ? '(transpire) Ça… ça ne prouve rien du tout !'
        : p === Personnalite.INTELLIGENT
        ? 'Une coïncidence. N’importe qui aurait pu faire ça.'
        : p === Personnalite.MENTEUR
        ? 'Ça ? On m’a certainement tendu un piège.'
        : 'Ça ne prouve rien.';
    return `${nom} : "${defense}"`;
  }
  if (e.type === TypeIndice.INNOCENTANT) {
    return `${nom} : "Voilà qui prouve ma bonne foi, non ?"`;
  }
  return `${nom} : "Oui, c’est à moi. Et alors ?"`;
}

export function interroger(g: Game, s: number, q: number): { code: 0 | -1 | -2 | -3; reply: string } {
  if (s < 0 || s >= NB_SUSPECTS || q < 0 || q >= NB_QUESTIONS) return { code: -1, reply: '' };
  if (g.historique[s][q]) {
    return { code: -3, reply: g.reponseHist[s][q] || '(question déjà posée)' };
  }
  if (g.questionsRestantes <= 0) return { code: -2, reply: '' };
  g.historique[s][q] = true;
  g.questionsRestantes--;
  g.questionsPosees++;
  g.suspects[s].pression += 1;
  const reply = aiRepondre(g, s, q);
  g.reponseHist[s][q] = reply;
  return { code: 0, reply };
}

export function presenterPreuve(
  g: Game,
  s: number,
  i: number
): { code: 0 | -1 | -2 | -3 | -4; reply: string } {
  if (s < 0 || s >= NB_SUSPECTS || i < 0 || i >= NB_INDICES_PARTIE) return { code: -1, reply: '' };
  if (!g.indices[i].decouvert) return { code: -4, reply: '' };
  if (g.questionsRestantes <= 0) return { code: -2, reply: '' };
  if (g.preuvesPresentees[s][i]) return { code: -3, reply: '' };
  g.preuvesPresentees[s][i] = true;
  g.questionsRestantes--;
  g.questionsPosees++;
  g.suspects[s].pression += 1;
  gameMarkClueAnalyzed(g, i);
  const reply = aiReagirPreuve(g, s, i);
  return { code: 0, reply };
}

export function aiChainageArriere(g: Game, s: number): Verification[] {
  const b = g.base;
  const nom = g.suspects[s].nom;
  const out: Verification[] = [];

  if (!aiFaitExiste(b, TypeFait.MOBILE, s, ARG_QUELCONQUE)) {
    if (!g.historique[s][TypeQuestion.Q_RELATION]) {
      out.push({
        type: 'question',
        suspect: s,
        arg: TypeQuestion.Q_RELATION,
        texte: `Mobile de ${nom} : lui demander « ${g.questions[TypeQuestion.Q_RELATION].texte} »`,
      });
    } else {
      out.push({
        type: 'indice',
        suspect: s,
        arg: AUCUN,
        texte: `Mobile de ${nom} : il le cache peut-être. Cherchez une lettre, une photo ou un bijou.`,
      });
    }
  }

  if (
    !aiFaitExiste(b, TypeFait.EMPREINTES_LIEU, s, ARG_QUELCONQUE) &&
    !aiFaitExiste(b, TypeFait.INDICE_ACCABLANT, s, ARG_QUELCONQUE) &&
    !aiFaitExiste(b, TypeFait.PRESENCE_LIEU, s, ARG_QUELCONQUE)
  ) {
    const u = g.indices.findIndex((e) => !e.decouvert);
    if (u !== -1) {
      out.push({
        type: 'indice',
        suspect: s,
        arg: u,
        texte:
          g.params.aideIa === NiveauAide.FORTE
            ? `Présence de ${nom} sur les lieux : il reste des indices à trouver (piste : ${nomPiece(
                g.indices[u].piece
              )}).`
            : `Présence de ${nom} sur les lieux : il reste des indices à trouver.`,
      });
    } else {
      out.push({
        type: 'indice',
        suspect: s,
        arg: AUCUN,
        texte: `Aucun indice matériel ne place ${nom} sur les lieux.`,
      });
    }
  }

  if (
    !aiFaitExiste(b, TypeFait.FAUX_ALIBI, s, ARG_QUELCONQUE) &&
    !aiFaitExiste(b, TypeFait.PRESENCE_LIEU, s, ARG_QUELCONQUE)
  ) {
    if (!g.historique[s][TypeQuestion.Q_LIEU]) {
      out.push({
        type: 'question',
        suspect: s,
        arg: TypeQuestion.Q_LIEU,
        texte: `Alibi de ${nom} : lui demander « ${g.questions[TypeQuestion.Q_LIEU].texte} »`,
      });
    } else {
      out.push({
        type: 'indice',
        suspect: s,
        arg: AUCUN,
        texte: `Alibi de ${nom} : trouver un indice qui atteste où il était vraiment.`,
      });
    }
    for (let i = 0; i < NB_INDICES_PARTIE; i++) {
      const e = g.indices[i];
      if (e.decouvert && e.suspectAssocie === s && !g.preuvesPresentees[s][i]) {
        out.push({
          type: 'preuve',
          suspect: s,
          arg: i,
          texte: `Présenter l’indice « ${e.nom} » à ${nom} pour tester sa réaction.`,
        });
      }
    }
  }

  return out;
}

export function aiSuggerer(g: Game, scores: number[], max: number): Suggestion[] {
  if (g.questionsRestantes <= 0) return [];
  const tmp: Suggestion[] = [];

  for (let s = 0; s < NB_SUSPECTS; s++) {
    for (let q = 0; q < NB_QUESTIONS; q++) {
      if (g.historique[s][q]) continue;
      let sc = 20 + Math.floor(scores[s] / 4);
      if (q === TypeQuestion.Q_LIEU && g.alibiDeclare[s] === AUCUN) sc += 30;
      if (q === TypeQuestion.Q_RELATION && !aiFaitExiste(g.base, TypeFait.MOBILE, s, ARG_QUELCONQUE)) {
        sc += 20;
      }
      if (aUnIndiceLie(g, s, q)) sc += 25;
      if (g.suspects[s].pression + 1 >= g.params.seuilPression) sc += 10;
      tmp.push({
        estPreuve: false,
        suspect: s,
        arg: q,
        score: sc,
        texte: `Demander à ${g.suspects[s].nom} : ${g.questions[q].texte}`,
      });
    }
  }

  for (let i = 0; i < NB_INDICES_PARTIE; i++) {
    const e = g.indices[i];
    const s = e.suspectAssocie;
    if (!e.decouvert || s === AUCUN || g.preuvesPresentees[s][i]) continue;
    let sc = 40 + Math.floor(scores[s] / 4);
    if (g.declaration[s][aiQuestionLiee(e.categorie)] === Declaration.MENSONGE) sc += 35;
    tmp.push({
      estPreuve: true,
      suspect: s,
      arg: i,
      score: sc,
      texte: `Présenter « ${e.nom} » à ${g.suspects[s].nom}`,
    });
  }

  tmp.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.suspect !== b.suspect) return a.suspect - b.suspect;
    return a.arg - b.arg;
  });
  return tmp.slice(0, max);
}

// ---------- INVESTIGATION ANALYSIS (code/investigation/investigation.c) ----------
function contradictionGrave(b: BaseFaits, s: number): boolean {
  return b.faits.some(
    (f) =>
      (f.type === TypeFait.CONTRADICTION_ALIBI || f.type === TypeFait.CONTRADICTION_MENSONGE) &&
      f.suspect === s &&
      f.valeur === 1
  );
}

export function calculerScore(g: Game, s: number): number {
  const b = g.base;
  let v = 0;
  if (aiFaitExiste(b, TypeFait.EMPREINTES_LIEU, s, ARG_QUELCONQUE)) v += PTS_EMPREINTES;
  if (aiFaitExiste(b, TypeFait.MOBILE, s, ARG_QUELCONQUE)) v += PTS_MOBILE;
  if (aiFaitExiste(b, TypeFait.FAUX_ALIBI, s, ARG_QUELCONQUE)) v += PTS_FAUX_ALIBI;
  if (contradictionGrave(b, s)) v += PTS_CONTRADICTION;
  if (aiFaitExiste(b, TypeFait.INDICE_ACCABLANT, s, ARG_QUELCONQUE)) v += PTS_ACCABLANT;
  if (aiFaitExiste(b, TypeFait.PRESENCE_LIEU, s, ARG_QUELCONQUE)) v += PTS_PRESENCE;
  if (aiFaitExiste(b, TypeFait.INNOCENCE, s, ARG_QUELCONQUE)) v += PTS_INNOCENCE;
  return Math.max(0, Math.min(100, v));
}

export function investigationAnalyser(g: Game): Analyse {
  aiSynchroniserFaits(g);
  aiInferer(g);

  const contradictions: Contradiction[] = [];
  for (const f of g.base.faits) {
    if (contradictions.length >= MAX_CONTRADICTIONS) break;
    if (f.type !== TypeFait.CONTRADICTION_ALIBI && f.type !== TypeFait.CONTRADICTION_MENSONGE) {
      continue;
    }
    const nom = g.suspects[f.suspect].nom;
    contradictions.push({
      suspect: f.suspect,
      grave: f.valeur,
      type: f.type,
      texte:
        f.type === TypeFait.CONTRADICTION_ALIBI
          ? f.valeur
            ? `${nom} : Faux alibi détecté`
            : `${nom} : Alibi douteux`
          : `${nom} : Mensonge détecté (indice : ${g.indices[f.arg].nom})`,
    });
  }

  for (const c of contradictions) {
    gameScoreNewContradiction(g, c.type, c.suspect);
  }

  const scores = Array.from({ length: NB_SUSPECTS }, (_, s) => {
    const sc = calculerScore(g, s);
    g.suspects[s].scoreSuspicion = sc;
    return sc;
  });

  const rang = Array.from({ length: NB_SUSPECTS }, (_, s) => s).sort((a, b) => {
    if (scores[b] !== scores[a]) return scores[b] - scores[a];
    return a - b;
  });

  const maxS =
    g.params.aideIa === NiveauAide.FORTE
      ? 5
      : g.params.aideIa === NiveauAide.MOYENNE
      ? 3
      : 1;
  const suggestions = aiSuggerer(g, scores, maxS);
  const top = rang[0];
  const conclusion =
    scores[top] <= 0
      ? 'Éléments factuels insuffisants pour dégager une corrélation.'
      : `Indice de corrélation le plus élevé : ${g.suspects[top].nom} (${scores[top]} %) — hypothèse non prouvée.`;

  return { scores, rang, contradictions, suggestions, conclusion };
}

export function faitTexte(g: Game, f: Fait): string {
  const orig = f.origine === OrigineFait.DEDUIT ? `déduit R${f.regle}` : 'observé';
  switch (f.type) {
    case TypeFait.INDICE_DECOUVERT:
      return `Indice découvert : ${g.indices[f.arg]?.nom ?? '?'}  [${orig}]`;
    case TypeFait.ALIBI_DECLARE:
      return `Alibi déclaré : ${nomPiece(f.arg as Piece)}  [${orig}]`;
    case TypeFait.DECLARATION: {
      const D = ['-', 'vérité', 'mensonge', 'aveu'];
      return `Question ${f.arg + 1} : ${D[f.valeur & 3]}  [${orig}]`;
    }
    case TypeFait.EMPREINTES_LIEU:
      return `Empreintes sur le lieu du crime  [${orig}]`;
    case TypeFait.MOBILE:
      return `Mobile identifié  [${orig}]`;
    case TypeFait.INDICE_ACCABLANT:
      return `Indice accablant  [${orig}]`;
    case TypeFait.PRESENCE_LIEU:
      return `Présence sur les lieux  [${orig}]`;
    case TypeFait.FAUX_ALIBI:
      return `Faux alibi (un indice le place ailleurs)  [${orig}]`;
    case TypeFait.CONTRADICTION_ALIBI:
      return `Contradiction d’alibi  [${orig}]`;
    case TypeFait.CONTRADICTION_MENSONGE:
      return `Mensonge contredit par l’indice « ${g.indices[f.arg]?.nom ?? '?'} »  [${orig}]`;
    case TypeFait.INNOCENCE:
      return `Preuve d’innocence  [${orig}]`;
    default:
      return `Fait  [${orig}]`;
  }
}
