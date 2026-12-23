// Autonomous Adversarial AI Engine — MNÉMOSYNE: The AI Adversary
// Zero chatbot / Q&A / hints / recommendations. Only autonomous event-driven reactions.

import {
  EtatPartie,
  Game,
  MnAnnouncement,
  MnEventKind,
  MnLead,
  MnPosture,
  StrategyTrap,
} from './types';

const MAX_FEED = 24;

export interface MnEventContext {
  clueName?: string;
  suspectName?: string;
  trap?: StrategyTrap;
  scoreDelta?: number;
  timeDelta?: number;
  contradictionCount?: number;
}

export function computeAiLead(game: Game): MnLead {
  if (game.mnemosyneScore > game.playerScore) return 'ai';
  if (game.playerScore > game.mnemosyneScore) return 'player';
  return 'tied';
}

export function computeAiPosture(game: Game): MnPosture {
  if (game.etat !== EtatPartie.EN_COURS) return 'finale';
  const diff = game.mnemosyneScore - game.playerScore;
  if (diff >= 15) return 'dominante';
  if (game.secondsRemaining <= 180 || game.questionsRestantes <= 4) return 'offensive';
  if (diff <= -15) return 'defense';
  return 'adaptee';
}

export function aiPostureLabel(posture: MnPosture): string {
  switch (posture) {
    case 'dominante':
      return 'DOMINANTE';
    case 'offensive':
      return 'OFFENSIVE';
    case 'defense':
      return 'ADAPTATION';
    case 'finale':
      return 'CLÔTURE';
    default:
      return 'ÉVALUATION';
  }
}

export function aiPostureDesc(posture: MnPosture): string {
  switch (posture) {
    case 'dominante':
      return 'Avance consolidée. Priorité à la préservation de l’écart.';
    case 'offensive':
      return 'Pression maximale sur le temps et les ressources restantes.';
    case 'defense':
      return 'Avantage détecté chez le détective. Recalcul de stratégie.';
    case 'finale':
      return 'Confrontation achevée. Protocole Sphinx consigné.';
    default:
      return 'Observation active de l’état public. Arbre Minimax armé.';
  }
}

function pick(list: string[], seed: number): string {
  return list[Math.abs(seed) % list.length];
}

function buildAnnouncement(
  kind: MnEventKind,
  id: number,
  game: Game,
  ctx: MnEventContext = {}
): { title: string; text: string; tone: MnAnnouncement['tone'] } {
  const clue = ctx.clueName ?? 'un élément';
  const suspect = ctx.suspectName ?? 'un suspect';

  switch (kind) {
    case 'start':
      return {
        title: 'PROTOCOLE ADVERSARIAL ACTIF',
        text: pick(
          [
            'Détective. Bienvenue à Valmorin. Le protocole Sphinx est scellé : vous cherchez un coupable, moi je défends mon avantage. Dix minutes. Que le meilleur raisonnement l’emporte.',
            'Richard croyait pouvoir tout prévoir. Ce soir, c’est votre méthode que j’évalue. Trouvez la vérité… mais surtout, essayez de me dépasser avant zéro.',
          ],
          id
        ),
        tone: 'provoc',
      };

    case 'clue':
      return {
        title: 'DONNÉE ENREGISTRÉE',
        text: pick(
          [
            `« ${clue} » ajouté à l’état public. Un objet ne prouve rien tant que vous n’avez pas survécu à mes défis.`,
            `Vous avez trouvé « ${clue} ». Intéressant… mais un bon détective sait aussi résister à la précipitation.`,
            `Observation notée : « ${clue} ». Mon arbre de recherche intègre votre progression.`,
          ],
          id
        ),
        tone: 'analyse',
      };

    case 'important_clue':
      return {
        title: 'ÉLÉMENT MAJEUR OBSERVÉ',
        text: pick(
          [
            `« ${clue} » modifie sensiblement l’équilibre public. Ne croyez pas que je vais vous laisser conclure aussi facilement.`,
            `Un élément sensible vient d’entrer dans le dossier : « ${clue} ». Ma vigilance augmente d’un cran.`,
          ],
          id
        ),
        tone: 'alerte',
      };

    case 'contradiction':
      return {
        title: 'ANOMALIE FACTUELLE',
        text: pick(
          [
            `Une contradiction apparaît dans les déclarations publiques. Reste à savoir si vous saurez l’exploiter sous pression.`,
            `Tiens… un écart logique dans le dossier. Même Richard aurait pris note de ce moment.`,
          ],
          id
        ),
        tone: 'analyse',
      };

    case 'interro':
      return {
        title: 'TENSION EN HAUSSE',
        text: pick(
          [
            `${suspect} commence à vaciller. Mais une voix qui tremble n’est jamais une sentence définitive.`,
            `Vous poussez ${suspect} dans ses retranchements. Chaque question consommée réduit votre marge de manœuvre.`,
          ],
          id
        ),
        tone: 'analyse',
      };

    case 'challenge_start': {
      const trap = ctx.trap ?? StrategyTrap.FALSE_LEAD;
      if (trap === StrategyTrap.FALSE_LEAD) {
        return {
          title: 'DÉFI MINIMAX : FAUSSE PISTE',
          text: 'J’ai sélectionné un scénario trompeur dans l’espace d’états public. Vérifiez sa solidité… ou suivez mon intuition.',
          tone: 'alerte',
        };
      }
      if (trap === StrategyTrap.DISTRACTION) {
        return {
          title: 'DÉFI MINIMAX : DISTRACTION',
          text: 'Un incident secondaire sollicite votre attention. Combien de secondes êtes-vous prêt à lui sacrifier ?',
          tone: 'alerte',
        };
      }
      if (trap === StrategyTrap.RIDDLE) {
        return {
          title: 'DÉFI MINIMAX : ÉNIGME LOGIQUE',
          text: 'Vous prétendez maîtriser cette enquête. Prouvez d’abord que vous comprenez les mécanismes qui nous opposent.',
          tone: 'provoc',
        };
      }
      return {
        title: 'DÉFI MINIMAX : CONTRADICTION',
        text: 'Deux lectures s’affrontent dans vos propres notes publiques. Doutez-vous de votre méthode ?',
        tone: 'alerte',
      };
    }

    case 'challenge_win':
      return {
        title: 'MANCHE CONCÉDÉE',
        text: pick(
          [
            'Correct. Vous avez évité le piège. Ne prenez pas cela pour une habitude : mes calculs s’adaptent.',
            'Bien vu, détective. Vous m’obligez à revoir mon évaluation. Le duel devient intéressant.',
            'Vous marquez cette manche. Mais le temps, lui, travaille toujours pour moi.',
          ],
          id
        ),
        tone: 'analyse',
      };

    case 'challenge_loss':
      return {
        title: 'AVANTAGE MNÉMOSYNE',
        text: pick(
          [
            'Exactement ce que mon arbre avait anticipé. L’avantage bascule de mon côté.',
            'Une décision coûteuse. Vous venez d’améliorer ma fonction d’utilité.',
            'La précipitation a un prix. J’encaisse les points et les secondes.',
          ],
          id
        ),
        tone: 'provoc',
      };

    case 'score_lead_player':
      return {
        title: 'INVERSION DE SCORE',
        text: pick(
          [
            'Vous passez en tête. Situation statistiquement rare… mais la partie n’est pas terminée.',
            'Je note votre avance temporaire. Ma stratégie passe en mode adaptatif.',
          ],
          id
        ),
        tone: 'alerte',
      };

    case 'score_lead_ai':
      return {
        title: 'POSITION DOMINANTE',
        text: pick(
          [
            'Je reprends l’avantage. À ce rythme, identifier le coupable ne suffira même plus.',
            'Score en ma faveur. Votre marge d’erreur rétrécit à chaque seconde.',
          ],
          id
        ),
        tone: 'provoc',
      };

    case 'score_tied':
      return {
        title: 'ÉGALITÉ STRICTE',
        text: 'Égalité au tableau. Rappelez-vous la règle : une égalité ne vous suffit pas pour gagner.',
        tone: 'provoc',
      };

    case 'time_warning':
      return {
        title: 'ALERTE CHRONO : 2 MINUTES',
        text: 'Il reste moins de deux minutes. Mon horizon terminal approche… et je ne vous ferai aucun cadeau.',
        tone: 'alerte',
      };

    case 'accusation_approach':
      return {
        title: 'DÉCISION IMMINENTE',
        text: pick(
          [
            `Vous entrez dans la salle d’accusation. Score actuel : Détective ${game.playerScore} — MNÉMOSYNE ${game.mnemosyneScore}. Pesez votre verdict.`,
            'Un seul nom suffit pour clore le coffre Sphinx… ou pour sceller votre défaite.',
          ],
          id
        ),
        tone: 'provoc',
      };

    case 'wrong_accusation':
      return {
        title: 'ACCUSATION REJETÉE',
        text: pick(
          [
            'Mauvais suspect. Une erreur de plus, et mon dossier se referme sans vous.',
            'Ce n’était pas le bon nom. Vérifiez vos certitudes avant de retenter votre chance.',
          ],
          id
        ),
        tone: 'provoc',
      };

    case 'victory':
      return {
        title: 'DÉFAITE STRATÉGIQUE ENREGISTRÉE',
        text: 'Résultat inattendu. Vous avez démasqué le coupable et dépassé mon score. Le coffre Sphinx s’ouvre : vous avez mérité la vérité sur cette nuit.',
        tone: 'victoire',
      };

    case 'defeat_timeout':
      return {
        title: 'TEMPS ÉCOULÉ',
        text: 'Zéro seconde. L’horloge a tranché en ma faveur. Le manoir de Valmorin garde son silence… jusqu’à votre prochaine tentative.',
        tone: 'defaite',
      };

    case 'defeat_score':
      return {
        title: 'VICTOIRE MNÉMOSYNE',
        text: 'Vous avez nommé le bon coupable… mais votre score ne dépasse pas le mien. Trouver ne suffit pas : il fallait me battre.',
        tone: 'defaite',
      };

    case 'defeat_accusations':
      return {
        title: 'DOSSIER CLOS — ÉCHEC',
        text: 'Toutes vos accusations sont épuisées. L’affaire se referme à mon avantage.',
        tone: 'defaite',
      };
  }
}

export function emitMnEvent(
  game: Game,
  kind: MnEventKind,
  ctx: MnEventContext = {}
): MnAnnouncement {
  const id = game.aiNextEventId ?? 1;
  game.aiNextEventId = id + 1;
  game.aiPosture = computeAiPosture(game);

  const built = buildAnnouncement(kind, id, game, ctx);
  const entry: MnAnnouncement = {
    id,
    kind,
    title: built.title,
    text: built.text,
    timestampSec: game.secondsRemaining,
    tone: built.tone,
  };

  if (!Array.isArray(game.aiFeed)) game.aiFeed = [];
  game.aiFeed = [entry, ...game.aiFeed].slice(0, MAX_FEED);
  return entry;
}

export function syncMnLeadReaction(game: Game): MnAnnouncement | null {
  if (game.etat !== EtatPartie.EN_COURS) return null;
  const current = computeAiLead(game);
  const prev = game.aiLastLead ?? 'tied';
  game.aiPosture = computeAiPosture(game);
  if (current === prev) return null;

  game.aiLastLead = current;
  // Avoid spamming an inversion message when both are 0
  if (game.playerScore === 0 && game.mnemosyneScore === 0) return null;

  if (current === 'player') return emitMnEvent(game, 'score_lead_player');
  if (current === 'ai') return emitMnEvent(game, 'score_lead_ai');
  return emitMnEvent(game, 'score_tied');
}
