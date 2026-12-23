import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioPreferences,
  DefiId,
  Difficulte,
  EtatPartie,
  Game,
  MnAnnouncement,
  Piece,
  Profil,
  SCORE_CLUE_DISCOVERED,
  Screen,
  StrategyResponse,
  StrategyTrap,
  TypeIndice,
  VueIa,
} from './game/types';
import {
  accuser,
  cloneGame,
  collecterIndice,
  gameConsumeSeconds,
  gameResolveTrap,
  gameShouldTriggerTrap,
  gameSyncStrategy,
  gameTriggerTrap,
  initGame,
  interroger,
  investigationAnalyser,
  presenterPreuve,
  visiterPiece,
} from './game/gameEngine';
import {
  partieCharger,
  partieSauver,
  partieSupprimer,
  profilCharger,
  profilEnregistrerQuiz,
  profilEnregistrerScenario,
  profilFinPartie,
  profilLireDoc,
  profilNiveau,
  profilSauver,
  profilValiderChiffre,
  profilValiderDefi,
} from './game/profil';
import { emitMnEvent, syncMnLeadReaction } from './game/mnemosyne';
import { strategyResponseIsSuccess } from './game/strategyGame';
import {
  DEFAULT_AUDIO_SETTINGS,
  MusicPhase,
  playSound,
  setHorrorIntensity,
  setMusicPhase,
  setRoomAmbience,
  speakMnemosyne,
  stopAllAudio,
  stopMnemosyneVoice,
  subscribeSpeaking,
  triggerDramaticSilence,
  unlockAudio,
  updateAudioSettings,
  VoiceIntensity,
} from './game/sound';
import { locAnnouncement, locClueName } from './game/i18n';
import { locLoreNiveau } from './game/i18nData/loreI18n';
import {
  locEvidenceReaction,
  locInterroReply,
  RUNTIME_TOASTS,
} from './game/i18nData/gameplayI18n';
import { useI18n } from './game/i18nContext';
import { OrnateButton, OrnateFrame, ToastBanner } from './components/ThemeUI';
import { MnBroadcastBanner } from './components/MnemosyneCore';
import { SettingsModal } from './components/SettingsPanel';
import { ExitedSessionScreen, QuitConfirmModal } from './components/QuitModal';
import { CinematicIntro, INTRO_SEEN_KEY, IntroMode } from './components/CinematicIntro';
import {
  DifficultyScreen,
  ExplorerScreen,
  HistoireScreen,
  InstructionsScreen,
  MenuScreen,
  ResultatScreen,
} from './screens/MainScreens';
import {
  AccusationScreen,
  AnalyseScreen,
  CarteScreen,
  IndicesScreen,
  InterrogatoireScreen,
  SuspectsScreen,
} from './screens/InvestigationScreens';
import {
  DefiStratScreen,
  MnemoAdversaryScreen,
  StrategieScreen,
} from './screens/AIScreens';
import { ArchivesScreen, CodexScreen, DefisScreen } from './screens/ExplorerScreens';

const GAME_SCREENS = new Set<Screen>([
  Screen.CARTE,
  Screen.INDICES,
  Screen.SUSPECTS,
  Screen.INTERRO,
  Screen.ANALYSE,
  Screen.STRATEGIE,
  Screen.DEFI_STRAT,
  Screen.ADVERSAIRE,
  Screen.ACCUSATION,
]);

// Screens where the 1-second real-time countdown ticks.
// DEFI_STRAT is excluded because every challenge response applies its own explicit deterministic time cost.
const TICKING_SCREENS = new Set<Screen>([
  Screen.CARTE,
  Screen.INDICES,
  Screen.SUSPECTS,
  Screen.INTERRO,
  Screen.ANALYSE,
  Screen.STRATEGIE,
  Screen.ADVERSAIRE,
  Screen.ACCUSATION,
]);

export default function App() {
  const { lang, t } = useI18n();
  const [profil, setProfil] = useState<Profil>(() => {
    const p = profilCharger();
    updateAudioSettings(p.audio ?? { ...DEFAULT_AUDIO_SETTINGS, muted: !p.son });
    return p;
  });
  const profilRef = useRef(profil);
  profilRef.current = profil;

  const [game, setGame] = useState<Game | null>(() => partieCharger());
  const [screen, setScreen] = useState<Screen>(Screen.MENU);
  const [returnScreen, setReturnScreen] = useState<Screen>(Screen.MENU);
  const [paused, setPaused] = useState(false);

  const [pieceOuverte, setPieceOuverte] = useState(-1);
  const [indiceSel, setIndiceSel] = useState(-1);
  const [suspectSel, setSuspectSel] = useState(-1);
  const [reponse, setReponse] = useState('');
  const [replyMeta, setReplyMeta] = useState<
    | { kind: 'q'; s: number; q: number }
    | {
        kind: 'e';
        s: number;
        i: number;
        reactKind: 'unrelated' | 'confess' | 'incriminant' | 'innocent' | 'neutral';
        rawFr: string;
      }
    | null
  >(null);
  const [shake, setShake] = useState(false);

  const [defiRetour, setDefiRetour] = useState<Screen>(Screen.CARTE);
  const [defiResolu, setDefiResolu] = useState(false);

  const [archivesTab, setArchivesTab] = useState(0);
  const [iaTop, setIaTop] = useState(0);
  const [iaTopScore, setIaTopScore] = useState(0);
  const [xpPartie, setXpPartie] = useState(0);

  const [toastMsg, setToastMsg] = useState<{ text: string; color: string } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const [broadcast, setBroadcast] = useState<MnAnnouncement | null>(null);
  const broadcastTimer = useRef<number | null>(null);
  const timeoutHandledRef = useRef(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [quitConfirmOpen, setQuitConfirmOpen] = useState(false);
  const [exited, setExited] = useState(false);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [introPhase, setIntroPhase] = useState<IntroMode | null>(() => {
    try {
      return window.localStorage.getItem(INTRO_SEEN_KEY) === '1' ? 'short' : 'full';
    } catch {
      return 'full';
    }
  });

  // Unlock Web Audio on first user interaction (browser autoplay compliance)
  useEffect(() => {
    const onFirstGesture = () => {
      unlockAudio();
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, []);

  // Track active MNÉMOSYNE speech synthesis for robot equalizer animation
  useEffect(() => subscribeSpeaking(setAiSpeaking), []);

  // Phase-specific background soundtrack
  useEffect(() => {
    if (introPhase) {
      setMusicPhase(introPhase === 'full' ? 'story' : 'menu');
      return;
    }
    let phase: MusicPhase = 'menu';
    if (screen === Screen.HISTOIRE || screen === Screen.ARCHIVES) {
      phase = 'story';
    } else if (screen === Screen.DEFI_STRAT) {
      phase = 'challenge';
    } else if (screen === Screen.STRATEGIE) {
      phase = 'minimax';
    } else if (screen === Screen.CARTE) {
      phase = 'map';
    } else if (screen === Screen.ACCUSATION) {
      phase = 'accusation';
    } else if (screen === Screen.RESULTAT) {
      phase = game?.etat === EtatPartie.VICTOIRE ? 'victory' : 'defeat';
    } else if (GAME_SCREENS.has(screen)) {
      phase = 'investigation';
    }
    setMusicPhase(phase);
  }, [screen, game?.etat, introPhase]);

  // Dynamic psychological horror intensity tied to progress, AI advantage, and urgency
  useEffect(() => {
    if (!game || game.etat !== EtatPartie.EN_COURS) {
      setHorrorIntensity({ progress: 0, aiAdvantage: false, aiLeadRatio: 0, urgent: false });
      return;
    }
    const cluesRatio = game.indices.filter((e) => e.decouvert).length / Math.max(1, game.indices.length);
    const qRatio = game.questionsPosees / Math.max(1, game.params.maxQuestions);
    const progress = Math.min(1, cluesRatio * 0.65 + qRatio * 0.35);
    const diff = game.mnemosyneScore - game.playerScore;
    const aiAdvantage = diff > 0;
    const aiLeadRatio = aiAdvantage ? Math.min(1, diff / 45) : 0;
    const urgent = game.secondsRemaining <= 120;
    setHorrorIntensity({ progress, aiAdvantage, aiLeadRatio, urgent });
  }, [game]);

  const showToast = useCallback((text: string, color = '#ffd678') => {
    setToastMsg({ text, color });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const showBroadcast = useCallback(
    (ann: MnAnnouncement | null, speak = false, overrideIntensity?: VoiceIntensity) => {
      if (!ann) return;
      setBroadcast(ann);
      if (speak) {
        const isHigh = ann.tone === 'alerte' || ann.tone === 'defaite' || overrideIntensity === 'verdict';
        const intensity: VoiceIntensity =
          overrideIntensity ??
          (ann.tone === 'alerte'
            ? 'alert'
            : ann.tone === 'defaite'
            ? 'defeat'
            : ann.tone === 'victoire'
            ? 'victory'
            : ann.tone === 'provoc'
            ? 'dominant'
            : 'calm');
        const localized = locAnnouncement(lang, ann);
        speakMnemosyne(localized.text, { priority: isHigh ? 'high' : 'normal', intensity });
      } else {
        playSound('intervention');
      }
      if (broadcastTimer.current) window.clearTimeout(broadcastTimer.current);
      broadcastTimer.current = window.setTimeout(() => setBroadcast(null), 6500);
    },
    [lang]
  );

  const commitProfil = useCallback(
    (res: { profil: Profil; gain: number; levelUp: boolean }, reason?: string) => {
      profilRef.current = res.profil;
      setProfil(res.profil);
      profilSauver(res.profil);
      if (res.levelUp) {
        const niv = profilNiveau(res.profil);
        showToast(RUNTIME_TOASTS[lang].rankUp(locLoreNiveau(lang, niv)), '#5ae1ff');
        playSound('niveau');
      } else if (res.gain > 0 && reason) {
        showToast(`+${res.gain} — ${reason}`, '#5ae1ff');
      }
    },
    [showToast, lang]
  );

  // Unlock one or more challenges safely without clobbering state
  const unlockDefis = useCallback(
    (items: Array<{ id: DefiId; reason: string }>) => {
      let cur = profilRef.current;
      let totalGain = 0;
      let levelUp = false;
      const unlockedReasons: string[] = [];
      for (const it of items) {
        const r = profilValiderDefi(cur, it.id);
        if (r.gain > 0) {
          cur = r.profil;
          totalGain += r.gain;
          levelUp = levelUp || r.levelUp;
          unlockedReasons.push(it.reason);
        }
      }
      if (totalGain > 0) {
        commitProfil(
          { profil: cur, gain: totalGain, levelUp },
          unlockedReasons.join(' · ')
        );
      }
    },
    [commitProfil]
  );

  // Sync game to localStorage
  useEffect(() => {
    if (game) partieSauver(game);
  }, [game]);

  // Finalize timeout defeat cleanly outside the setGame updater
  const finalizeDefeat = useCallback(
    (finished: Game, reasonLabel: string) => {
      const an = investigationAnalyser(finished);
      setIaTop(an.rang[0]);
      setIaTopScore(an.scores[an.rang[0]]);
      const res = profilFinPartie(profilRef.current, finished.difficulte, false, finished.coupableId);
      setXpPartie(res.gain);
      commitProfil(res, reasonLabel);
      partieSupprimer();
      playSound('defaite');
      const lastAnn = finished.aiFeed[0];
      if (lastAnn) {
        speakMnemosyne(locAnnouncement(lang, lastAnn).text, { priority: 'high', intensity: 'defeat' });
      }
      setBroadcast(null);
      setScreen(Screen.RESULTAT);
    },
    [commitProfil, lang]
  );

  useEffect(() => {
    if (!game || game.etat !== EtatPartie.DEFAITE || !game.timeoutDefeat) return;
    if (screen === Screen.RESULTAT || timeoutHandledRef.current) return;
    timeoutHandledRef.current = true;
    const copy = cloneGame(game);
    emitMnEvent(copy, 'defeat_timeout');
    setGame(copy);
    finalizeDefeat(copy, RUNTIME_TOASTS[lang].timeUp);
  }, [game, screen, finalizeDefeat, lang]);

  // Continuous 1-second timer during active investigation (paused on modal, quit dialog, exited state, menus, and DEFI_STRAT)
  useEffect(() => {
    if (!game || game.etat !== EtatPartie.EN_COURS || paused || quitConfirmOpen || exited) return;
    if (!TICKING_SCREENS.has(screen)) return;

    const id = window.setInterval(() => {
      setGame((prev) => {
        if (!prev || prev.etat !== EtatPartie.EN_COURS) return prev;
        const next = cloneGame(prev);
        gameConsumeSeconds(next, 1);
        if (next.etat === EtatPartie.EN_COURS && next.secondsRemaining <= 120 && !next.aiTimeWarned) {
          next.aiTimeWarned = true;
          const warn = emitMnEvent(next, 'time_warning');
          window.setTimeout(() => {
            playSound('timer_alerte');
            showBroadcast(warn, true);
          }, 0);
        } else if (
          next.etat === EtatPartie.EN_COURS &&
          (next.secondsRemaining <= 15 ||
            (next.secondsRemaining <= 60 && next.secondsRemaining % 2 === 0))
        ) {
          window.setTimeout(() => playSound('clock_tick', { volumeScale: 0.72 }), 0);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [game?.etat, paused, quitConfirmOpen, exited, screen, showBroadcast]);

  // Escape key handler
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (introPhase) return;
      if (quitConfirmOpen) {
        setQuitConfirmOpen(false);
        return;
      }
      if (settingsOpen) {
        setSettingsOpen(false);
        return;
      }
      if (exited) return;
      if (screen === Screen.DEFI_STRAT) return; // locked during active challenge
      if (GAME_SCREENS.has(screen)) {
        if (game && game.etat === EtatPartie.EN_COURS) {
          setPaused((p) => !p);
        } else {
          setScreen(returnScreen);
        }
      } else if (screen !== Screen.MENU && screen !== Screen.RESULTAT) {
        setScreen(screen === Screen.EXPLORER ? Screen.MENU : Screen.EXPLORER);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, game, returnScreen, settingsOpen, quitConfirmOpen, exited, introPhase]);

  const checkStrategicTrap = useCallback(
    (g: Game, ret: Screen) => {
      if (!gameShouldTriggerTrap(g)) return false;
      const triggered = gameTriggerTrap(g);
      if (triggered) {
        const trap = g.lastMinimaxAction.id as StrategyTrap;
        const ann = emitMnEvent(g, 'challenge_start', { trap });
        setBroadcast(null); // Challenge screen itself displays MNÉMOSYNE prominently
        setDefiRetour(ret);
        setDefiResolu(false);
        playSound('defi_debut');
        speakMnemosyne(locAnnouncement(lang, ann).text, { priority: 'high', intensity: 'alert' });
        setScreen(Screen.DEFI_STRAT);
        return true;
      }
      return false;
    },
    [lang]
  );

  // Trigger accusation approach announcement when navigating to Accusation
  const navigateTo = useCallback(
    (target: Screen, from: Screen) => {
      setReturnScreen(from);
      if (target === Screen.ACCUSATION && game && game.etat === EtatPartie.EN_COURS && !game.aiAccusationWarned) {
        const next = cloneGame(game);
        next.aiAccusationWarned = true;
        const ann = emitMnEvent(next, 'accusation_approach');
        setGame(next);
        triggerDramaticSilence(650);
        playSound('impact_cine');
        playSound('accusation');
        showBroadcast(ann, true, 'verdict');
      } else if (target === Screen.ACCUSATION) {
        triggerDramaticSilence(450);
        playSound('impact_cine');
        playSound('accusation');
      } else if (target === Screen.ADVERSAIRE) {
        playSound('vibration_meca');
        playSound('impact_metal');
        playSound('robot_actif');
      } else if (target === Screen.STRATEGIE) {
        playSound('vibration_meca');
        playSound('servo_robot');
        playSound('robot_calcul');
      }
      setScreen(target);
    },
    [game, showBroadcast]
  );

  const analyse = useMemo(() => {
    if (!game) return null;
    const copy = cloneGame(game);
    return investigationAnalyser(copy);
  }, [game]);

  const handleStartGame = (d: Difficulte) => {
    timeoutHandledRef.current = false;
    const fresh = initGame(d);
    setGame(fresh);
    setPieceOuverte(-1);
    setIndiceSel(-1);
    setSuspectSel(-1);
    setReponse('');
    setReplyMeta(null);
    setPaused(false);
    setDefiResolu(false);
    setScreen(Screen.CARTE);
    playSound('robot_actif');
    setRoomAmbience('default');
    if (fresh.aiFeed[0]) showBroadcast(fresh.aiFeed[0], true, 'dominant');
  };

  const handleUpdateAudio = (partial: Partial<AudioPreferences>) => {
    const merged = updateAudioSettings(partial);
    const next: Profil = { ...profilRef.current, son: !merged.muted, audio: merged };
    profilRef.current = next;
    setProfil(next);
    profilSauver(next);
  };

  const handleToggleSound = () => {
    const muted = profilRef.current.son;
    handleUpdateAudio({ muted });
  };

  const syncAnalysisAndEvents = (
    next: Game,
    prevContradictionMask: number
  ): { newContradiction: boolean; leadAnn: MnAnnouncement | null } => {
    const an = investigationAnalyser(next);
    gameSyncStrategy(next);
    const newContradiction = next.contradictionsScored !== prevContradictionMask && an.contradictions.length > 0;
    const leadAnn = syncMnLeadReaction(next);
    return { newContradiction, leadAnn };
  };

  const handleSelectPiece = (p: Piece) => {
    if (!game) return;
    const next = cloneGame(game);
    const prevMask = next.contradictionsScored;
    const prevDisc = new Set(next.indices.filter((e) => e.decouvert).map((e) => e.id));
    const n = visiterPiece(next, p);
    setPieceOuverte(p);

    // Spatialized door audio & room-specific horror ambience tied to manor layout
    const pan =
      p === Piece.BIBLIOTHEQUE || p === Piece.CUISINE
        ? -0.55
        : p === Piece.CHAMBRE || p === Piece.JARDIN
        ? 0.55
        : 0;
    const roomTone =
      p === Piece.JARDIN
        ? 'garden'
        : p === Piece.BIBLIOTHEQUE
        ? 'library'
        : p === Piece.CUISINE
        ? 'cellar'
        : 'default';
    setRoomAmbience(roomTone);
    if (p === Piece.JARDIN) {
      playSound('vent', { pan });
    } else if (p === Piece.BIBLIOTHEQUE || p === Piece.CUISINE) {
      playSound('porte_grince', { pan });
      if (Math.random() < 0.45) {
        window.setTimeout(() => playSound('batiment', { pan: -pan * 0.7 }), 900);
      }
    } else {
      playSound('porte_lourde', { pan });
    }
    window.setTimeout(() => playSound('pas_lointains', { pan: pan * 0.7 }), 420);

    if (next.difficulte === Difficulte.EASY && n > 0) {
      const { newContradiction, leadAnn } = syncAnalysisAndEvents(next, prevMask);
      const foundNow = next.indices.filter((e) => e.decouvert && !prevDisc.has(e.id));
      const hasKey = foundNow.some((e) => e.type === TypeIndice.INCRIMINANT);
      const lastFound = foundNow[foundNow.length - 1];

      playSound(hasKey ? 'indice_cle' : 'indice');
      if (newContradiction || hasKey) {
        playSound('murmure', { pan: pan * 0.5 });
      }
      showToast(t.toastClueAuto(n, n * SCORE_CLUE_DISCOVERED), '#ffd678');

      if (newContradiction) {
        unlockDefis([{ id: DefiId.CONTRADICTION, reason: RUNTIME_TOASTS[lang].contradictionDetected(0).replace(/\s*\(\+0[^)]*\)/, '') }]);
        const ann = emitMnEvent(next, 'contradiction');
        showBroadcast(ann, true, 'alert');
      } else if (leadAnn) {
        showBroadcast(leadAnn, true, next.mnemosyneScore > next.playerScore ? 'dominant' : 'calm');
      } else if (lastFound) {
        const ann = emitMnEvent(next, hasKey ? 'important_clue' : 'clue', {
          clueName: lastFound.nom,
        });
        showBroadcast(ann, hasKey, hasKey ? 'dominant' : 'calm');
      }

      checkStrategicTrap(next, Screen.CARTE);
    }
    setGame(next);
  };

  const handleCollectClue = (id: number) => {
    if (!game) return;
    const next = cloneGame(game);
    const prevMask = next.contradictionsScored;
    if (collecterIndice(next, id)) {
      const clue = next.indices[id];
      const { newContradiction, leadAnn } = syncAnalysisAndEvents(next, prevMask);
      setIndiceSel(id);
      const isKey = clue.type === TypeIndice.INCRIMINANT;
      playSound(isKey ? 'indice_cle' : 'indice');
      if (newContradiction || isKey) {
        playSound('murmure', { pan: 0 });
      }
      showToast(t.toastClueOne(SCORE_CLUE_DISCOVERED, locClueName(lang, clue.categorie)), '#ffd678');

      if (newContradiction) {
        unlockDefis([{ id: DefiId.CONTRADICTION, reason: RUNTIME_TOASTS[lang].contradictionDetected(0).replace(/\s*\(\+0[^)]*\)/, '') }]);
        showBroadcast(emitMnEvent(next, 'contradiction'), true, 'alert');
      } else if (leadAnn) {
        showBroadcast(leadAnn, true, next.mnemosyneScore > next.playerScore ? 'dominant' : 'calm');
      } else {
        showBroadcast(
          emitMnEvent(next, isKey ? 'important_clue' : 'clue', {
            clueName: clue.nom,
          }),
          isKey,
          isKey ? 'dominant' : 'calm'
        );
      }

      checkStrategicTrap(next, Screen.CARTE);
      setGame(next);
    }
  };

  const handleAskQuestion = (q: number) => {
    if (!game || suspectSel < 0) return;
    const next = cloneGame(game);
    const prevMask = next.contradictionsScored;
    const res = interroger(next, suspectSel, q);
    if (res.code === 0 || res.code === -3) {
      if (res.code === 0) {
        const { newContradiction, leadAnn } = syncAnalysisAndEvents(next, prevMask);
        playSound('frappe');
        const suspect = next.suspects[suspectSel];
        if (newContradiction) {
          unlockDefis([{ id: DefiId.CONTRADICTION, reason: RUNTIME_TOASTS[lang].contradictionDetected(0).replace(/\s*\(\+0[^)]*\)/, '') }]);
          showBroadcast(emitMnEvent(next, 'contradiction'));
        } else if (leadAnn) {
          showBroadcast(leadAnn);
        } else if (suspect.pression >= next.params.seuilPression) {
          showBroadcast(emitMnEvent(next, 'interro', { suspectName: suspect.nom }));
        }
      }
      setReplyMeta({ kind: 'q', s: suspectSel, q });
      setReponse(locInterroReply(lang, next, suspectSel, q) || res.reply);
      setGame(next);
    } else if (res.code === -2) {
      playSound('erreur');
      showToast(t.toastNoQuestions, '#ce3640');
    }
  };

  const handlePresentClue = (id: number) => {
    if (!game || suspectSel < 0) return;
    const next = cloneGame(game);
    const prevMask = next.contradictionsScored;
    const ev = next.indices[id];
    const reactKind: 'unrelated' | 'confess' | 'incriminant' | 'innocent' | 'neutral' =
      ev.suspectAssocie !== suspectSel
        ? 'unrelated'
        : next.declaration[suspectSel][
            [4, 3, 2, 2, 1, 1, 3, 4][ev.categorie] ?? 0
          ] === 2
        ? 'confess'
        : ev.type === TypeIndice.INCRIMINANT
        ? 'incriminant'
        : ev.type === TypeIndice.INNOCENTANT
        ? 'innocent'
        : 'neutral';
    const res = presenterPreuve(next, suspectSel, id);
    if (res.code === 0) {
      const { newContradiction, leadAnn } = syncAnalysisAndEvents(next, prevMask);
      playSound('frappe');
      if (newContradiction) {
        unlockDefis([{ id: DefiId.CONTRADICTION, reason: RUNTIME_TOASTS[lang].contradictionDetected(0).replace(/\s*\(\+0[^)]*\)/, '') }]);
        showBroadcast(emitMnEvent(next, 'contradiction'));
      } else if (leadAnn) {
        showBroadcast(leadAnn);
      }
      setReplyMeta({ kind: 'e', s: suspectSel, i: id, reactKind, rawFr: res.reply });
      setReponse(locEvidenceReaction(lang, next, suspectSel, id, reactKind, res.reply));
      setGame(next);
    } else if (res.code === -2) {
      playSound('erreur');
      showToast(t.toastNoQuestions, '#ce3640');
    }
  };

  const handleResolveTrap = (resp: StrategyResponse) => {
    if (!game) return;
    const next = cloneGame(game);
    const trap = next.lastMinimaxAction.id as StrategyTrap;
    const msg = gameResolveTrap(next, resp);
    if (!msg) return;

    const success = strategyResponseIsSuccess(resp);
    setDefiResolu(true);

    // Emit autonomous reaction + sync lead transition
    const reactAnn = emitMnEvent(next, success ? 'challenge_win' : 'challenge_loss', { trap });
    syncMnLeadReaction(next);

    // Safely unlock one or multiple challenges without overwriting state
    const rt = RUNTIME_TOASTS[lang];
    const stripPts = (s: string) => s.replace(/\s*\(\+\d+[^)]*\)/, '');
    const toUnlock: Array<{ id: DefiId; reason: string }> = [];
    if (resp === StrategyResponse.VERIFY) {
      toUnlock.push({ id: DefiId.PIEGE_EVITE, reason: stripPts(rt.trapDefeated(0)) });
    } else if (resp === StrategyResponse.COMPARE) {
      toUnlock.push({ id: DefiId.PIEGE_EVITE, reason: stripPts(rt.trapDefeated(0)) });
      toUnlock.push({
        id: DefiId.CONTRADICTION,
        reason: stripPts(rt.strategicContradictionCountered(0)),
      });
    } else if (resp === StrategyResponse.SOLVE) {
      toUnlock.push({ id: DefiId.ENIGME, reason: stripPts(rt.riddleSolved(0)) });
    }
    if (toUnlock.length > 0) unlockDefis(toUnlock);

    playSound(success ? 'defi_gagne' : 'defi_perdu');

    if (next.etat !== EtatPartie.EN_COURS) {
      timeoutHandledRef.current = true;
      emitMnEvent(next, 'defeat_timeout');
      setGame(next);
      finalizeDefeat(next, rt.timeUp);
      return;
    }
    speakMnemosyne(locAnnouncement(lang, reactAnn).text, {
      priority: 'normal',
      intensity: success ? 'calm' : 'dominant',
    });
    setGame(next);
  };

  const handleAccuse = (s: number) => {
    if (!game) return;
    const next = cloneGame(game);
    const ok = accuser(next, s);

    if (next.etat !== EtatPartie.EN_COURS) {
      const an = investigationAnalyser(next);
      setIaTop(an.rang[0]);
      setIaTopScore(an.scores[an.rang[0]]);
      let p = profilRef.current;

      if (next.etat === EtatPartie.VICTOIRE) {
        const endAnn = emitMnEvent(next, 'victory');
        const defiRes = profilValiderDefi(p, DefiId.VICTOIRE_COMPET);
        p = defiRes.profil;
        triggerDramaticSilence(700);
        playSound('victoire');
        speakMnemosyne(locAnnouncement(lang, endAnn).text, { priority: 'high', intensity: 'victory' });
      } else {
        const endAnn = next.timeoutDefeat
          ? emitMnEvent(next, 'defeat_timeout')
          : next.scoreDefeat
          ? emitMnEvent(next, 'defeat_score')
          : emitMnEvent(next, 'defeat_accusations');
        triggerDramaticSilence(700);
        playSound('defaite');
        speakMnemosyne(locAnnouncement(lang, endAnn).text, { priority: 'high', intensity: 'defeat' });
      }

      const finRes = profilFinPartie(
        p,
        next.difficulte,
        next.etat === EtatPartie.VICTOIRE,
        next.coupableId
      );
      setXpPartie(finRes.gain);
      commitProfil(
        finRes,
        next.etat === EtatPartie.VICTOIRE
          ? RUNTIME_TOASTS[lang].caseSolved
          : RUNTIME_TOASTS[lang].caseClosed
      );
      partieSupprimer();
      setBroadcast(null);
      setGame(next);
      setScreen(Screen.RESULTAT);
    } else if (!ok) {
      playSound('erreur');
      const ann = emitMnEvent(next, 'wrong_accusation');
      showBroadcast(ann, true);
      showToast(t.toastWrongAccusation, '#ce3640');
      setShake(true);
      window.setTimeout(() => setShake(false), 450);
      setSuspectSel(-1);
      setGame(next);
    }
  };

  const openVueIa = (v: VueIa) => {
    if (v === VueIa.ANALYSE && game && game.etat === EtatPartie.EN_COURS) {
      setScreen(Screen.ANALYSE);
    } else if (v === VueIa.ADVERSAIRE) {
      setReturnScreen(Screen.CODEX);
      setScreen(Screen.ADVERSAIRE);
    } else {
      setReturnScreen(Screen.CODEX);
      setScreen(Screen.STRATEGIE);
    }
  };

  const activeSave = game !== null && game.etat === EtatPartie.EN_COURS;

  const renderScreen = () => {
    switch (screen) {
      case Screen.MENU:
        return (
          <MenuScreen
            profil={profil}
            hasSave={activeSave}
            onNewGame={() => setScreen(Screen.DIFF)}
            onContinue={() => setScreen(Screen.CARTE)}
            onStory={() => {
              setReturnScreen(Screen.MENU);
              setScreen(Screen.HISTOIRE);
            }}
            onExplorer={() => setScreen(Screen.EXPLORER)}
            onQuit={() => setQuitConfirmOpen(true)}
            onToggleSound={handleToggleSound}
            onOpenSettings={() => setSettingsOpen(true)}
            onReplayIntro={() => setIntroPhase('full')}
          />
        );
      case Screen.DIFF:
        return (
          <DifficultyScreen
            onStart={handleStartGame}
            onBack={() => setScreen(Screen.MENU)}
          />
        );
      case Screen.EXPLORER:
        return (
          <ExplorerScreen
            profil={profil}
            onOpen={(target) => {
              setReturnScreen(Screen.EXPLORER);
              if (target === Screen.ARCHIVES) setArchivesTab(0);
              setScreen(target);
            }}
            onBack={() => setScreen(Screen.MENU)}
          />
        );
      case Screen.HISTOIRE:
        return (
          <HistoireScreen
            onBackToMenu={() => setScreen(returnScreen)}
            onStartGame={() => setScreen(Screen.DIFF)}
          />
        );
      case Screen.INSTRUCTIONS:
        return <InstructionsScreen onBack={() => setScreen(Screen.EXPLORER)} />;
      case Screen.CARTE:
        return game ? (
          <CarteScreen
            game={game}
            pieceOuverte={pieceOuverte}
            onSelectPiece={handleSelectPiece}
            onCollectClue={handleCollectClue}
            onNavigate={(s) => navigateTo(s, Screen.CARTE)}
            onPause={() => setPaused(true)}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : null;
      case Screen.INDICES:
        return game ? (
          <IndicesScreen
            game={game}
            indiceSel={indiceSel}
            onSelectIndice={setIndiceSel}
            onNavigate={(s) => navigateTo(s, Screen.INDICES)}
            onPause={() => setPaused(true)}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : null;
      case Screen.SUSPECTS:
        return game ? (
          <SuspectsScreen
            game={game}
            profil={profil}
            suspectSel={suspectSel}
            onSelectSuspect={(s) => {
              playSound('suspect');
              setSuspectSel(s);
            }}
            onInterro={() => {
              playSound('dossier');
              setReponse('');
              setReplyMeta(null);
              setScreen(Screen.INTERRO);
            }}
            onNavigate={(s) => navigateTo(s, Screen.SUSPECTS)}
            onPause={() => setPaused(true)}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : null;
      case Screen.INTERRO:
        return game ? (
          <InterrogatoireScreen
            game={game}
            suspectSel={suspectSel}
            reponse={
              replyMeta?.kind === 'q'
                ? locInterroReply(lang, game, replyMeta.s, replyMeta.q) || reponse
                : replyMeta?.kind === 'e'
                ? locEvidenceReaction(
                    lang,
                    game,
                    replyMeta.s,
                    replyMeta.i,
                    replyMeta.reactKind,
                    replyMeta.rawFr
                  )
                : reponse
            }
            onAskQuestion={handleAskQuestion}
            onPresentClue={handlePresentClue}
            onBack={() => setScreen(Screen.SUSPECTS)}
            onNavigate={(s) => navigateTo(s, Screen.INTERRO)}
            onPause={() => setPaused(true)}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : null;
      case Screen.ANALYSE:
        return game && analyse ? (
          <AnalyseScreen
            game={game}
            profil={profil}
            analyse={analyse}
            suspectSel={suspectSel}
            onSelectSuspect={(s) => {
              playSound('suspect');
              setSuspectSel(s);
            }}
            onConsultChaining={() =>
              unlockDefis([
                {
                  id: DefiId.EXPERT_CHAINAGE,
                  reason: RUNTIME_TOASTS[lang].expertChainingConsulted(0).replace(/\s*\(\+0[^)]*\)/, ''),
                },
              ])
            }
            onNavigate={(s) => navigateTo(s, Screen.ANALYSE)}
            onPause={() => setPaused(true)}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : null;
      case Screen.DEFI_STRAT:
        return game ? (
          <DefiStratScreen
            game={game}
            resolved={defiResolu}
            speaking={aiSpeaking}
            onResolve={handleResolveTrap}
            onResume={() => {
              stopMnemosyneVoice();
              setDefiResolu(false);
              setScreen(defiRetour);
            }}
          />
        ) : null;
      case Screen.STRATEGIE:
        return (
          <StrategieScreen
            game={activeSave ? game : null}
            onBack={() => setScreen(activeSave ? Screen.CARTE : returnScreen)}
            onNavigate={activeSave ? (s) => navigateTo(s, Screen.STRATEGIE) : undefined}
            onPause={activeSave ? () => setPaused(true) : undefined}
            onOpenSettings={activeSave ? () => setSettingsOpen(true) : undefined}
          />
        );
      case Screen.ADVERSAIRE:
        return (
          <MnemoAdversaryScreen
            profil={profil}
            game={game}
            speaking={aiSpeaking}
            onOpenStrategie={() => {
              setReturnScreen(Screen.ADVERSAIRE);
              setScreen(Screen.STRATEGIE);
            }}
            onBack={() => setScreen(activeSave ? Screen.CARTE : returnScreen)}
            onNavigate={activeSave ? (s) => navigateTo(s, Screen.ADVERSAIRE) : undefined}
            onPause={activeSave ? () => setPaused(true) : undefined}
            onOpenSettings={activeSave ? () => setSettingsOpen(true) : undefined}
          />
        );
      case Screen.ARCHIVES:
        return (
          <ArchivesScreen
            profil={profil}
            initialTab={archivesTab}
            onReadDoc={(idx) =>
              commitProfil(
                profilLireDoc(profil, idx),
                RUNTIME_TOASTS[lang].docArchived(0).replace(/\s*\(\+0[^)]*\)/, '')
              )
            }
            onSolveCipher={(idx) => {
              const r1 = profilValiderChiffre(profilRef.current, idx);
              const r2 = profilValiderDefi(r1.profil, DefiId.CHIFFREMENT);
              commitProfil(
                { profil: r2.profil, gain: r1.gain + r2.gain, levelUp: r1.levelUp || r2.levelUp },
                RUNTIME_TOASTS[lang].cipherSolved(0).replace(/\s*\(\+0[^)]*\)/, '')
              );
              playSound('ok');
            }}
            onOpenMnemo={() => {
              setReturnScreen(Screen.ARCHIVES);
              setScreen(Screen.ADVERSAIRE);
            }}
            onBack={() => setScreen(Screen.EXPLORER)}
          />
        );
      case Screen.CODEX:
        return (
          <CodexScreen
            profil={profil}
            onOpenVueIa={openVueIa}
            onBack={() => setScreen(Screen.EXPLORER)}
          />
        );
      case Screen.DEFIS:
        return (
          <DefisScreen
            profil={profil}
            onSaveQuiz={(cat, sc) =>
              commitProfil(
                profilEnregistrerQuiz(profilRef.current, cat, sc),
                RUNTIME_TOASTS[lang].quizSaved(sc, 8, 0).replace(/\s*\(\+0[^)]*\)/, '')
              )
            }
            onSaveScenario={(idx, pts) =>
              commitProfil(
                profilEnregistrerScenario(profilRef.current, idx, pts),
                RUNTIME_TOASTS[lang].scenarioSaved(0).replace(/\s*\(\+0[^)]*\)/, '')
              )
            }
            onOpenStrategie={() => {
              setReturnScreen(Screen.DEFIS);
              setScreen(Screen.STRATEGIE);
            }}
            onBack={() => setScreen(Screen.EXPLORER)}
          />
        );
      case Screen.ACCUSATION:
        return game ? (
          <AccusationScreen
            game={game}
            suspectSel={suspectSel}
            shake={shake}
            onSelectSuspect={(s) => {
              playSound('suspect');
              setSuspectSel(s);
            }}
            onConfirmAccuse={handleAccuse}
            onNavigate={(s) => navigateTo(s, Screen.ACCUSATION)}
            onPause={() => setPaused(true)}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        ) : null;
      case Screen.RESULTAT:
        return game ? (
          <ResultatScreen
            game={game}
            iaTop={iaTop}
            iaTopScore={iaTopScore}
            xpGain={xpPartie}
            onReplay={() => setScreen(Screen.DIFF)}
            onMenu={() => setScreen(Screen.MENU)}
            onEpilogue={() => {
              setArchivesTab(3);
              setScreen(Screen.ARCHIVES);
            }}
            onStrategie={() => {
              setReturnScreen(Screen.RESULTAT);
              setScreen(Screen.STRATEGIE);
            }}
          />
        ) : null;
      default:
        return null;
    }
  };

  const handleConfirmQuit = () => {
    setQuitConfirmOpen(false);
    setPaused(false);
    setSettingsOpen(false);
    setBroadcast(null);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    if (broadcastTimer.current) window.clearTimeout(broadcastTimer.current);
    if (game && game.etat === EtatPartie.EN_COURS) {
      partieSauver(game);
    }
    profilSauver(profilRef.current);
    stopAllAudio();
    setExited(true);
    try {
      window.close();
    } catch {
      // Browser security blocks closing tabs not opened via script
    }
  };

  const handleRejoin = () => {
    setExited(false);
    setScreen(Screen.MENU);
    unlockAudio();
    setMusicPhase('menu');
  };

  const handleCompleteIntro = useCallback(() => {
    try {
      window.localStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // Ignore storage quota / privacy mode errors
    }
    setIntroPhase(null);
    setMusicPhase('menu');
  }, []);

  const handleReplayIntro = useCallback(() => {
    if (GAME_SCREENS.has(screen) && game?.etat === EtatPartie.EN_COURS) return;
    setSettingsOpen(false);
    setPaused(false);
    setScreen(Screen.MENU);
    setIntroPhase('full');
  }, [screen, game?.etat]);

  const canReplayIntro = !(GAME_SCREENS.has(screen) && game?.etat === EtatPartie.EN_COURS);

  if (exited) {
    return <ExitedSessionScreen onRejoin={handleRejoin} />;
  }

  return (
    <>
      <div key={screen} className="w-full h-full animate-screen-enter">
        {renderScreen()}
      </div>

      {/* Pause modal overlay */}
      {paused && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-modal-backdrop">
          <OrnateFrame className="max-w-[380px] w-full p-6 text-center space-y-4 animate-modal-panel">
            <h2 className="font-titre text-3xl text-[#ffd678] uppercase">{t.pause}</h2>
            <p className="font-ui-m text-base text-[#a09cac]">
              {t.pauseDesc}
            </p>
            <div className="flex flex-col gap-3">
              <OrnateButton onClick={() => setPaused(false)}>{t.resume}</OrnateButton>
              <OrnateButton
                variant="neon"
                onClick={() => setSettingsOpen(true)}
              >
                {t.audioSettings}
              </OrnateButton>
              <OrnateButton
                variant="neon"
                onClick={() => {
                  setPaused(false);
                  setScreen(Screen.EXPLORER);
                }}
              >
                {t.explorer}
              </OrnateButton>
              <OrnateButton
                onClick={() => {
                  setPaused(false);
                  setScreen(Screen.MENU);
                }}
              >
                {t.backToMenu}
              </OrnateButton>
              <OrnateButton
                variant="danger"
                onClick={() => setQuitConfirmOpen(true)}
              >
                {t.quit}
              </OrnateButton>
            </div>
          </OrnateFrame>
        </div>
      )}

      {quitConfirmOpen && (
        <QuitConfirmModal
          hasActiveGame={activeSave}
          onStay={() => setQuitConfirmOpen(false)}
          onConfirmQuit={handleConfirmQuit}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          audio={profil.audio ?? { ...DEFAULT_AUDIO_SETTINGS, muted: !profil.son }}
          onChange={handleUpdateAudio}
          onClose={() => setSettingsOpen(false)}
          onReplayIntro={canReplayIntro ? handleReplayIntro : undefined}
        />
      )}

      {introPhase && (
        <CinematicIntro
          mode={introPhase}
          muted={Boolean(profil.audio?.muted ?? !profil.son)}
          reducedMotion={Boolean(profil.audio?.reducedMotion)}
          onEnableAudio={() => handleUpdateAudio({ muted: false })}
          onComplete={handleCompleteIntro}
        />
      )}

      {broadcast && screen !== Screen.DEFI_STRAT && screen !== Screen.ADVERSAIRE && (
        <MnBroadcastBanner
          announcement={broadcast}
          posture={game?.aiPosture ?? 'adaptee'}
          speaking={aiSpeaking}
          onDismiss={() => setBroadcast(null)}
        />
      )}

      {toastMsg && <ToastBanner message={toastMsg.text} color={toastMsg.color} />}
    </>
  );
}
