// Exact TypeScript port of code/systems/profil.c using localStorage

import {
  AudioPreferences,
  DefiId,
  EtatPartie,
  Game,
  NB_DEFIS,
  NB_NIVEAUX,
  NB_SCENARIOS_MAX,
  NB_SUSPECTS,
  Profil,
  XP_CHIFFRE,
  XP_DEFI,
  XP_DOC,
  XP_QUIZ_PT,
  XP_SCENARIO,
} from './types';
import { LORE_SEUILS_XP } from './lore';

const PROFIL_KEY = 'suspicion_profil_v1';
const PARTIE_KEY = 'suspicion_partie_v1';

export function profilInit(): Profil {
  return {
    xp: 0,
    defis: 0,
    docsLus: 0,
    chiffres: 0,
    quizBest: [0, 0, 0, 0],
    scenarios: 0,
    scenPts: new Array(NB_SCENARIOS_MAX).fill(0),
    partiesJouees: 0,
    partiesGagnees: 0,
    victoiresDiff: 0,
    finsVues: 0,
    son: true,
    audio: {
      masterVolume: 0.8,
      musicVolume: 0.42,
      sfxVolume: 0.72,
      voiceVolume: 0.78,
      muted: false,
      voiceEnabled: true,
      reducedMotion: false,
    },
  };
}

export function profilNiveauXp(xp: number): number {
  let n = 0;
  for (let i = 1; i < NB_NIVEAUX; i++) {
    if (xp >= LORE_SEUILS_XP[i]) n = i;
  }
  return n;
}

export function profilNiveau(p: Profil): number {
  return profilNiveauXp(p.xp);
}

export function profilGagner(p: Profil, xp: number): { profil: Profil; levelUp: boolean } {
  const avant = profilNiveau(p);
  const next = { ...p, xp: xp > 0 ? p.xp + xp : p.xp };
  return { profil: next, levelUp: profilNiveau(next) > avant };
}

export function profilValiderDefi(
  p: Profil,
  d: DefiId
): { profil: Profil; gain: number; levelUp: boolean } {
  if (d < 0 || d >= NB_DEFIS || (p.defis & (1 << d)) !== 0) {
    return { profil: p, gain: 0, levelUp: false };
  }
  const base = { ...p, defis: p.defis | (1 << d) };
  const res = profilGagner(base, XP_DEFI);
  return { profil: res.profil, gain: XP_DEFI, levelUp: res.levelUp };
}

export function profilLireDoc(
  p: Profil,
  d: number
): { profil: Profil; gain: number; levelUp: boolean } {
  if (d < 0 || d >= 32 || (p.docsLus & (1 << d)) !== 0) {
    return { profil: p, gain: 0, levelUp: false };
  }
  const base = { ...p, docsLus: p.docsLus | (1 << d) };
  const res = profilGagner(base, XP_DOC);
  return { profil: res.profil, gain: XP_DOC, levelUp: res.levelUp };
}

export function profilValiderChiffre(
  p: Profil,
  d: number
): { profil: Profil; gain: number; levelUp: boolean } {
  if (d < 0 || d >= 32 || (p.chiffres & (1 << d)) !== 0) {
    return { profil: p, gain: 0, levelUp: false };
  }
  const base = { ...p, chiffres: p.chiffres | (1 << d) };
  const res = profilGagner(base, XP_CHIFFRE);
  return { profil: res.profil, gain: XP_CHIFFRE, levelUp: res.levelUp };
}

export function profilEnregistrerQuiz(
  p: Profil,
  section: number,
  bonnes: number
): { profil: Profil; gain: number; levelUp: boolean } {
  if (section < 0 || section > 3 || bonnes <= p.quizBest[section]) {
    return { profil: p, gain: 0, levelUp: false };
  }
  const gain = (bonnes - p.quizBest[section]) * XP_QUIZ_PT;
  const quizBest = [...p.quizBest] as [number, number, number, number];
  quizBest[section] = bonnes;
  const res = profilGagner({ ...p, quizBest }, gain);
  return { profil: res.profil, gain, levelUp: res.levelUp };
}

export function profilEnregistrerScenario(
  p: Profil,
  sc: number,
  points: number
): { profil: Profil; gain: number; levelUp: boolean } {
  if (sc < 0 || sc >= NB_SCENARIOS_MAX) {
    return { profil: p, gain: 0, levelUp: false };
  }
  let gain = 0;
  let scenarios = p.scenarios;
  if ((scenarios & (1 << sc)) === 0) {
    scenarios |= 1 << sc;
    gain = XP_SCENARIO;
  }
  const scenPts = [...p.scenPts];
  if (points > scenPts[sc]) scenPts[sc] = points;
  const res = profilGagner({ ...p, scenarios, scenPts }, gain);
  return { profil: res.profil, gain, levelUp: res.levelUp };
}

export function profilFinPartie(
  p: Profil,
  diff: number,
  victoire: boolean,
  coupable: number
): { profil: Profil; gain: number; levelUp: boolean } {
  let gain = 0;
  let victoiresDiff = p.victoiresDiff;
  let partiesGagnees = p.partiesGagnees;
  if (victoire) {
    partiesGagnees++;
    if ((victoiresDiff & (1 << diff)) === 0) {
      victoiresDiff |= 1 << diff;
      gain = 50 + 20 * diff;
    } else {
      gain = 8;
    }
  } else {
    gain = 10;
  }
  const finsVues =
    coupable >= 0 && coupable < NB_SUSPECTS ? p.finsVues | (1 << coupable) : p.finsVues;
  const base: Profil = {
    ...p,
    partiesJouees: p.partiesJouees + 1,
    partiesGagnees,
    victoiresDiff,
    finsVues,
  };
  const res = profilGagner(base, gain);
  return { profil: res.profil, gain, levelUp: res.levelUp };
}

export function profilCharger(): Profil {
  try {
    const raw = localStorage.getItem(PROFIL_KEY);
    if (!raw) return profilInit();
    const parsed = JSON.parse(raw) as Partial<Profil>;
    const defaults = profilInit();
    const audio: AudioPreferences = {
      ...defaults.audio!,
      ...(parsed.audio ?? {}),
      muted: parsed.audio?.muted ?? (parsed.son === undefined ? false : !parsed.son),
    };
    return {
      ...defaults,
      ...parsed,
      son: !audio.muted,
      audio,
      quizBest: (parsed.quizBest ?? [0, 0, 0, 0]) as [number, number, number, number],
      scenPts: Array.isArray(parsed.scenPts)
        ? parsed.scenPts.slice(0, NB_SCENARIOS_MAX)
        : new Array(NB_SCENARIOS_MAX).fill(0),
    };
  } catch {
    return profilInit();
  }
}

export function profilSauver(p: Profil): void {
  try {
    localStorage.setItem(PROFIL_KEY, JSON.stringify(p));
  } catch {
    // ignore storage errors
  }
}

export function partieCharger(): Game | null {
  try {
    const raw = localStorage.getItem(PARTIE_KEY);
    if (!raw) return null;
    const g = JSON.parse(raw) as Game;
    if (
      !g ||
      g.coupableId < 0 ||
      g.coupableId >= NB_SUSPECTS ||
      g.etat !== EtatPartie.EN_COURS ||
      !Array.isArray(g.suspects)
    ) {
      return null;
    }
    if (!Array.isArray(g.aiFeed)) g.aiFeed = [];
    if (typeof g.aiNextEventId !== 'number') g.aiNextEventId = g.aiFeed.length + 1;
    if (!g.aiPosture) g.aiPosture = 'adaptee';
    if (!g.aiLastLead) g.aiLastLead = 'tied';
    if (typeof g.aiTimeWarned !== 'boolean') g.aiTimeWarned = false;
    if (typeof g.aiAccusationWarned !== 'boolean') g.aiAccusationWarned = false;
    if (g.strategy) {
      if (typeof g.strategy.questionsRemaining !== 'number') {
        g.strategy.questionsRemaining = g.questionsRestantes ?? 0;
      }
      if (typeof g.strategy.accusationsRemaining !== 'number') {
        g.strategy.accusationsRemaining = g.accusationsRestantes ?? 1;
      }
      if (typeof g.strategy.cluesDiscovered !== 'number') {
        g.strategy.cluesDiscovered = Array.isArray(g.indices)
          ? g.indices.filter((e) => e.decouvert).length
          : 0;
      }
    }
    return g;
  } catch {
    return null;
  }
}

export function partieSauver(g: Game): void {
  try {
    if (g.etat === EtatPartie.EN_COURS) {
      localStorage.setItem(PARTIE_KEY, JSON.stringify(g));
    } else {
      localStorage.removeItem(PARTIE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function partieSupprimer(): void {
  try {
    localStorage.removeItem(PARTIE_KEY);
  } catch {
    // ignore
  }
}
