// Exact TypeScript port of code/core/structures.h, code/ai/strategy_game.h,
// code/ai/minimax.h, code/systems/profil.h, code/systems/lore.h, code/systems/codex.h

export const NB_SUSPECTS = 5;
export const NB_PIECES = 5;
export const NB_QUESTIONS = 5;
export const NB_SCENARIOS = 5;
export const NB_INDICES_PARTIE = 8;
export const NB_CATEGORIES = 8;
export const TAILLE_POOL = 2 * NB_CATEGORIES;
export const NB_REGLES = 8;
export const MAX_FAITS = 160;
export const MAX_CONTRADICTIONS = 20;
export const AUCUN = -1;
export const ARG_QUELCONQUE = -1;

export const STRATEGY_INITIAL_SECONDS = 600;
export const STRATEGY_MAX_ROUNDS = 3;
export const STRATEGY_MAX_ACTIONS = 4;
export const MINIMAX_DEFAULT_DEPTH = 6;

export const SCORE_CLUE_DISCOVERED = 10;
export const SCORE_CLUE_ANALYZED = 5;
export const SCORE_CONTRADICTION_DETECTED = 10;
export const SCORE_TRAP_DETECTED = 20;
export const SCORE_RIDDLE_SOLVED = 15;
export const SCORE_FALSE_LEAD_PENALTY = -10;
export const SCORE_MNEMO_TRAP_COUNTERED = -10;
export const SCORE_MNEMO_FALSE_LEAD = 15;
export const SCORE_MNEMO_CHALLENGE_FAIL = 5;

export const TIME_COST_VERIFY_FALSE_LEAD = 25;
export const TIME_COST_FOLLOW_FALSE_LEAD = 40;
export const TIME_COST_IGNORE_DISTRACTION = 10;
export const TIME_COST_INVESTIGATE_DISTRACTION = 45;
export const TIME_COST_SOLVE_RIDDLE = 30;
export const TIME_COST_FAIL_RIDDLE = 60;
export const TIME_COST_COMPARE_CONTRADICTION = 25;
export const TIME_COST_DOUBT_CONTRADICTION = 30;

export const PTS_EMPREINTES = 40;
export const PTS_MOBILE = 20;
export const PTS_FAUX_ALIBI = 30;
export const PTS_CONTRADICTION = 20;
export const PTS_ACCABLANT = 15;
export const PTS_PRESENCE = 15;
export const PTS_INNOCENCE = -50;

export const NB_NIVEAUX = 6;
export const XP_DEFI = 25;
export const XP_CHIFFRE = 20;
export const XP_DOC = 2;
export const XP_SCENARIO = 10;
export const XP_QUIZ_PT = 3;
export const NB_DEFIS = 6;
export const NB_SCENARIOS_MAX = 8;

export enum Difficulte {
  EASY = 0,
  MEDIUM = 1,
  HARD = 2,
}

export enum Personnalite {
  NERVEUX = 0,
  CALME = 1,
  MENTEUR = 2,
  HONNETE = 3,
  INTELLIGENT = 4,
}

export enum Piece {
  BIBLIOTHEQUE = 0,
  CUISINE = 1,
  CHAMBRE = 2,
  JARDIN = 3,
  SALON = 4,
}

export enum TypeIndice {
  INCRIMINANT = 0,
  INNOCENTANT = 1,
  NEUTRE = 2,
}

export enum TypeQuestion {
  Q_LIEU = 0,
  Q_RELATION = 1,
  Q_BRUIT = 2,
  Q_LETTRE = 3,
  Q_EMPREINTES = 4,
}

export enum EtatPartie {
  EN_COURS = 0,
  VICTOIRE = 1,
  DEFAITE = 2,
}

export enum NiveauAide {
  FAIBLE = 0,
  MOYENNE = 1,
  FORTE = 2,
}

export enum Declaration {
  AUCUNE = 0,
  VERITE = 1,
  MENSONGE = 2,
  AVEU = 3,
}

export enum TypeFait {
  INDICE_DECOUVERT = 0,
  ALIBI_DECLARE = 1,
  DECLARATION = 2,
  EMPREINTES_LIEU = 3,
  MOBILE = 4,
  INDICE_ACCABLANT = 5,
  PRESENCE_LIEU = 6,
  FAUX_ALIBI = 7,
  CONTRADICTION_ALIBI = 8,
  CONTRADICTION_MENSONGE = 9,
  INNOCENCE = 10,
}

export enum OrigineFait {
  OBSERVE = 0,
  DEDUIT = 1,
}

export enum StrategyTurn {
  MNEMOSYNE = 0,
  DETECTIVE = 1,
}

export enum StrategyTrap {
  FALSE_LEAD = 0,
  DISTRACTION = 1,
  RIDDLE = 2,
  CONTRADICTION = 3,
  COUNT = 4,
}

export enum StrategyResponse {
  VERIFY = 0,
  FOLLOW = 1,
  IGNORE = 2,
  INVESTIGATE = 3,
  SOLVE = 4,
  FAIL = 5,
  COMPARE = 6,
  DOUBT = 7,
}

export enum StrategyActionKind {
  TRAP = 0,
  RESPONSE = 1,
}

export enum DefiId {
  PIEGE_EVITE = 0,
  ENIGME = 1,
  CONTRADICTION = 2,
  VICTOIRE_COMPET = 3,
  EXPERT_CHAINAGE = 4,
  CHIFFREMENT = 5,
}

export enum TypeChiffre {
  AUCUN = 0,
  CESAR = 1,
  RAIL = 2,
  VIGENERE = 3,
}

export enum VueIa {
  STRATEGIE = 0,
  ARBRE = 1,
  ANALYSE = 2,
  ADVERSAIRE = 3,
}

export enum Screen {
  MENU = 'menu',
  DIFF = 'diff',
  EXPLORER = 'explorer',
  HISTOIRE = 'histoire',
  INSTRUCTIONS = 'instructions',
  CARTE = 'carte',
  INDICES = 'indices',
  SUSPECTS = 'suspects',
  INTERRO = 'interro',
  ANALYSE = 'analyse',
  STRATEGIE = 'strategie',
  DEFI_STRAT = 'defi_strat',
  ADVERSAIRE = 'adversaire',
  ARCHIVES = 'archives',
  CODEX = 'codex',
  DEFIS = 'defis',
  ACCUSATION = 'accusation',
  RESULTAT = 'resultat',
}

export interface Fait {
  type: TypeFait;
  suspect: number;
  arg: number;
  valeur: number;
  origine: OrigineFait;
  regle: number;
}

export interface BaseFaits {
  faits: Fait[];
}

export interface Suspect {
  id: number;
  nom: string;
  personnalite: Personnalite;
  role: string;
  aUnMobile: boolean;
  fauxAlibi: boolean;
  coupable: boolean;
  pression: number;
  scoreSuspicion: number;
}

export interface Evidence {
  id: number;
  categorie: number;
  nom: string;
  description: string;
  piece: Piece;
  type: TypeIndice;
  suspectAssocie: number;
  decouvert: boolean;
  prerequis: number;
}

export interface Question {
  id: number;
  type: TypeQuestion;
  texte: string;
}

export interface ParamsDifficulte {
  maxQuestions: number;
  maxAccusations: number;
  seuilPression: number;
  aideIa: NiveauAide;
  scoreVisible: boolean;
}

export interface StrategyAction {
  kind: StrategyActionKind;
  id: number;
}

export interface StrategyState {
  playerScore: number;
  mnemosyneScore: number;
  secondsRemaining: number;
  investigationProgress: number;
  questionsRemaining: number;
  accusationsRemaining: number;
  cluesDiscovered: number;
  detectedTraps: number;
  acceptedFalseLeads: number;
  failedChallenges: number;
  roundsCompleted: number;
  usedTrapsMask: number;
  pendingTrap: number; // StrategyTrap or -1
  turn: StrategyTurn;
}

export interface StrategyUtilityBreakdown {
  total: number;
  isTimeout: boolean;
  scoreDiff: number;
  timePressure: number;
  progressPenalty: number;
  resourcePressure: number;
  cluePressure: number;
  tacticalMemory: number;
}

export interface MinimaxStats {
  nodesVisited: number;
  leavesEvaluated: number;
  cutoffs: number;
}

export interface StrategyRiddle {
  titre: string;
  question: string;
  indice: string;
  reponses: string[];
  explication: string;
}

export interface Game {
  difficulte: Difficulte;
  params: ParamsDifficulte;
  scenario: number;
  coupableId: number;

  suspects: Suspect[];
  questions: Question[];
  indices: Evidence[];

  lieuReel: number[];
  alibiDeclare: number[];

  pieceCourante: Piece;
  questionsPosees: number;
  questionsRestantes: number;
  accusationsRestantes: number;

  historique: boolean[][];
  declaration: Declaration[][];
  preuvesPresentees: boolean[][];
  reponseHist: string[][];

  base: BaseFaits;

  playerScore: number;
  mnemosyneScore: number;
  secondsRemaining: number;
  cluesSinceEvent: number;
  analyzedIndicesMask: number;
  contradictionsScored: number;
  defisStratDeclenches: number;
  strategy: StrategyState;
  lastMinimaxAction: StrategyAction;
  lastMinimaxValue: number;
  lastMinimaxStats: MinimaxStats;
  lastPlainStats: MinimaxStats;
  lastTrapResponse: number;
  lastTrapFeedback: string;
  pendingRiddleId: number;

  timeoutDefeat: boolean;
  scoreDefeat: boolean;
  wrongAccusationDefeat: boolean;

  aiFeed: MnAnnouncement[];
  aiNextEventId: number;
  aiPosture: MnPosture;
  aiLastLead: MnLead;
  aiTimeWarned: boolean;
  aiAccusationWarned: boolean;

  etat: EtatPartie;
}

export interface Contradiction {
  suspect: number;
  grave: number;
  type: TypeFait;
  texte: string;
}

export interface Suggestion {
  estPreuve: boolean;
  suspect: number;
  arg: number;
  score: number;
  texte: string;
}

export interface Verification {
  type: 'question' | 'indice' | 'preuve';
  suspect: number;
  arg: number;
  texte: string;
}

export interface Analyse {
  scores: number[];
  rang: number[];
  contradictions: Contradiction[];
  suggestions: Suggestion[];
  conclusion: string;
}

export interface AudioPreferences {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  voiceVolume: number;
  muted: boolean;
  voiceEnabled: boolean;
  reducedMotion: boolean;
}

export interface Profil {
  xp: number;
  defis: number;
  docsLus: number;
  chiffres: number;
  quizBest: [number, number, number, number];
  scenarios: number;
  scenPts: number[];
  partiesJouees: number;
  partiesGagnees: number;
  victoiresDiff: number;
  finsVues: number;
  son: boolean;
  audio?: AudioPreferences;
}

export type MnPosture = 'dominante' | 'adaptee' | 'defense' | 'offensive' | 'finale';
export type MnLead = 'player' | 'ai' | 'tied';

export type MnEventKind =
  | 'start'
  | 'clue'
  | 'important_clue'
  | 'contradiction'
  | 'interro'
  | 'challenge_start'
  | 'challenge_win'
  | 'challenge_loss'
  | 'score_lead_player'
  | 'score_lead_ai'
  | 'score_tied'
  | 'time_warning'
  | 'accusation_approach'
  | 'wrong_accusation'
  | 'victory'
  | 'defeat_timeout'
  | 'defeat_score'
  | 'defeat_accusations';

export interface MnAnnouncement {
  id: number;
  kind: MnEventKind;
  title: string;
  text: string;
  timestampSec: number;
  tone: 'provoc' | 'alerte' | 'analyse' | 'victoire' | 'defaite';
}

export interface DocumentLore {
  id: string;
  titre: string;
  type: string;
  date: string;
  auteur: string;
  niveau: number;
  chiffre: TypeChiffre;
  parametre: number;
  cle?: string;
  indice?: string;
  texte: string;
}

export interface Evenement {
  date: string;
  titre: string;
  texte: string;
  niveau: number;
}

export interface Dossier {
  nom: string;
  role: string;
  publique: string;
  confidentiel: string;
  secret: string;
}

export interface PageBriefing {
  titre: string;
  texte: string;
  scene: number;
}

export interface FicheCodex {
  cat: number;
  titre: string;
  resume: string;
  corps: string;
  retenir: string;
  vueIa: VueIa;
}

export interface QuizQuestion {
  cat: number;
  question: string;
  choix: [string, string, string, string];
  bonne: number;
  explication: string;
}

export interface ScenarioChoice {
  texte: string;
  consequence: string;
  points: number;
}

export interface Scenario {
  titre: string;
  domaine: string;
  situation: string;
  recoIa: string;
  confiance: number;
  choix: [ScenarioChoice, ScenarioChoice, ScenarioChoice];
}
