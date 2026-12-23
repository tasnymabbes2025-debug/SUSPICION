import React, { useEffect, useState } from 'react';
import {
  AnimatedBackground,
  GameNavBar,
  HudPanel,
  MatchHudStrip,
  OrnateButton,
  OrnateFrame,
  ProgressBar,
  ScreenTitle,
  Separator,
} from '../components/ThemeUI';
import { ClueIcon, couleurSuspicion, RoomIcon, SuspectPortrait } from '../components/Art';
import { deriveRobotState, MnemosyneRobot } from '../components/MnemosyneCore';
import {
  Analyse,
  Difficulte,
  Game,
  NB_INDICES_PARTIE,
  NB_QUESTIONS,
  NB_REGLES,
  OrigineFait,
  Piece,
  Profil,
  Screen,
} from '../game/types';
import {
  aiChainageArriere,
  indiceDisponible,
  nbIndicesDecouverts,
} from '../game/gameEngine';
import {
  Lang,
  locClueDesc,
  locClueName,
  locPersonality,
  locQuestion,
  locRoomDesc,
  locRoomName,
  locSuspectName,
  locSuspectRole,
} from '../game/i18n';
import { useI18n } from '../game/i18nContext';
import { locLoreDossier } from '../game/i18nData/loreI18n';
import {
  locBackwardVerificationText,
  locConclusionText,
  locContradictionText,
  locFactText,
  REGLES_TEXTE_I18N,
} from '../game/i18nData/gameplayI18n';
import { profilNiveau } from '../game/profil';
import { playSound } from '../game/sound';

const PROFILE_META: Record<
  Lang,
  {
    alibiLabel: string;
    unrevealed: string;
    evidenceLabel: string;
    noEvidence: string;
    occupationLabel: string;
    personalityLabel: string;
  }
> = {
  fr: {
    alibiLabel: 'Alibi déclaré',
    unrevealed: 'Non encore révélé (interroger)',
    evidenceLabel: 'Indices découverts liés',
    noEvidence: 'Aucun indice lié découvert',
    occupationLabel: 'Lien & rôle',
    personalityLabel: 'Tempérament',
  },
  en: {
    alibiLabel: 'Declared alibi',
    unrevealed: 'Not yet revealed (interrogate)',
    evidenceLabel: 'Linked clues found',
    noEvidence: 'No linked clues discovered',
    occupationLabel: 'Relationship & role',
    personalityLabel: 'Personality',
  },
  ar: {
    alibiLabel: 'الادعاء / مكان التواجد',
    unrevealed: 'غير مكشوف بعد (استجواب)',
    evidenceLabel: 'أدلة مكتشفة مرتبطة',
    noEvidence: 'لا توجد أدلة مرتبطة مكتشفة',
    occupationLabel: 'العلاقة والدور',
    personalityLabel: 'الشخصية',
  },
  tn: {
    alibiLabel: 'الأليبي المصرّح بيه',
    unrevealed: 'مازال ما قالوش (استنطقو)',
    evidenceLabel: 'أدلة لقيتهم مربوطين بيه',
    noEvidence: 'ما فمّاش أدلة مربوطة بيه توّا',
    occupationLabel: 'العلاقة والدور',
    personalityLabel: 'الطبع',
  },
};

// ==================== CARTE DU MANOIR ====================
export const CarteScreen: React.FC<{
  game: Game;
  pieceOuverte: number;
  onSelectPiece: (p: Piece) => void;
  onCollectClue: (id: number) => void;
  onNavigate: (s: Screen) => void;
  onPause: () => void;
  onOpenSettings?: () => void;
}> = ({ game, pieceOuverte, onSelectPiece, onCollectClue, onNavigate, onPause, onOpenSettings }) => {
  const { lang, t } = useI18n();
  const ordre: Array<Piece | -1> = [
    Piece.BIBLIOTHEQUE,
    Piece.SALON,
    Piece.CHAMBRE,
    Piece.CUISINE,
    -1,
    Piece.JARDIN,
  ];

  const available =
    pieceOuverte >= 0
      ? game.indices.filter((e) => indiceDisponible({ ...game, pieceCourante: pieceOuverte as Piece }, e.id))
      : [];
  const foundHere =
    pieceOuverte >= 0
      ? game.indices.filter((e) => e.decouvert && e.piece === pieceOuverte)
      : [];

  return (
    <AnimatedBackground styleMode="manoir">
      <MatchHudStrip game={game} />
      <ScreenTitle title={t.mapTitle} />
      <div className="flex-1 min-h-0 px-4 sm:px-8 py-3 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-5 max-w-[1260px] w-full mx-auto overflow-y-auto gold-scroll">
        {/* Parchment map */}
        <div className="parchment-bg relative p-5 sm:p-6 flex flex-col justify-center min-h-[380px]">
          <div className="absolute top-3 left-4 flex flex-col items-center text-[#2f1f14]">
            <span className="font-titre text-xs font-bold">N</span>
            <svg viewBox="0 0 40 40" className="w-10 h-10">
              <circle cx="20" cy="20" r="16" fill="none" stroke="#2f1f14" strokeWidth="1.5" />
              <polygon points="20,2 15,20 25,20" fill="#2f1f14" />
              <polygon points="20,38 25,20 15,20" fill="#2f1f14" opacity="0.4" />
            </svg>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-8">
            {ordre.map((p, idx) => {
              if (p === -1) {
                return (
                  <div
                    key={idx}
                    className="aspect-square flex items-center justify-center relative"
                    style={{ background: '#263a29', border: '1.5px solid #2f1f14' }}
                  >
                    {[
                      [18, 18], [50, 18], [82, 18],
                      [18, 82], [50, 82], [82, 82],
                    ].map(([lx, ly], i) => (
                      <span
                        key={i}
                        className="absolute w-5 h-5 rounded-full bg-[#1b4a2b]"
                        style={{ left: `${lx}%`, top: `${ly}%`, transform: 'translate(-50%,-50%)' }}
                      />
                    ))}
                    <div className="w-14 h-14 rounded-full bg-[#3e5868] border-2 border-[#2f1f14] flex items-center justify-center z-10">
                      <div className="w-3.5 h-3.5 rounded-full bg-[#8eabb9]" />
                    </div>
                  </div>
                );
              }
              const sel = pieceOuverte === p;
              const found = game.indices.filter((e) => e.decouvert && e.piece === p).length;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    playSound('clic');
                    onSelectPiece(p);
                  }}
                  className="aspect-square p-2 flex flex-col items-center justify-between cursor-pointer transition-transform hover:-translate-y-0.5 shadow-md"
                  style={{
                    background: sel ? '#e3c78d' : '#c6a774',
                    border: sel ? '2.5px solid #78222e' : '1.5px solid #3c2618',
                  }}
                >
                  <span className="font-titre text-xs sm:text-sm md:text-base text-[#2f1f14] font-semibold">
                    {locRoomName(lang, p).toUpperCase()}
                  </span>
                  <RoomIcon piece={p} color="#2b1b11" className="w-10 h-10 sm:w-14 sm:h-14" />
                  <span
                    className="font-ui-m text-xs sm:text-sm"
                    style={{ color: found > 0 ? '#78222e' : '#5e4935' }}
                  >
                    {found > 0 ? t.clueFoundCount(found) : t.toExplore}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Parchment detail panel */}
        <div className="parchment-bg p-6 flex flex-col min-h-[320px] text-[#2f1f14]">
          {pieceOuverte < 0 ? (
            <>
              <h2 className="font-titre text-3xl mb-2">{t.investigateHeading}</h2>
              <Separator color="#3c2618" className="mb-4" />
              <p className="font-lecture text-2xl leading-relaxed whitespace-pre-line">
                {t.investigateIntro}
              </p>
            </>
          ) : (
            <>
              <h2 className="font-titre text-3xl mb-2 uppercase">
                {locRoomName(lang, pieceOuverte as Piece)}
              </h2>
              <Separator color="#3c2618" className="mb-3" />
              <p className="font-lecture text-xl text-[#4e3322] leading-snug mb-5">
                {locRoomDesc(lang, pieceOuverte as Piece)}
              </p>

              {game.difficulte !== Difficulte.EASY && (
                <div className="mb-5">
                  <h3 className="font-ui text-lg font-bold mb-2">{t.objectsToExamine}</h3>
                  {available.length === 0 ? (
                    <p className="font-lecture text-lg text-[#5e4935]">{t.nothingLeftHere}</p>
                  ) : (
                    <div className="space-y-2">
                      {available.map((e) => (
                        <OrnateButton
                          key={e.id}
                          onClick={() => onCollectClue(e.id)}
                          className="w-full"
                        >
                          {t.examineBtn} : {locClueName(lang, e.categorie)}
                        </OrnateButton>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div>
                <h3 className="font-ui text-lg font-bold mb-2">{t.alreadyFoundHere}</h3>
                {foundHere.length === 0 ? (
                  <p className="font-lecture text-lg text-[#5e4935]">{t.nothing}</p>
                ) : (
                  <div className="space-y-2">
                    {foundHere.map((e) => (
                      <div key={e.id} className="flex items-center gap-3">
                        <ClueIcon category={e.categorie} color="#2f1f14" className="w-7 h-7" />
                        <span className="font-lecture text-xl font-semibold">
                          {locClueName(lang, e.categorie)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
          {/* Compact MNÉMOSYNE surveillance footer */}
          <div className="mt-auto pt-4 border-t border-[#4c321c]/35 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <MnemosyneRobot
                posture={game.aiPosture}
                state={deriveRobotState({
                  posture: game.aiPosture,
                  aiScore: game.mnemosyneScore,
                  playerScore: game.playerScore,
                })}
                size="xs"
                cropMode="head"
              />
              <div className="text-xs sm:text-sm leading-tight min-w-0">
                <div className="font-hud text-[10px] text-[#2f1f14]">{t.mnemoWatch}</div>
                <div className="font-ui-m text-xs text-[#5a3b24] mt-0.5 truncate">
                  {t.mnemosyneLabel} · {game.mnemosyneScore} vs {game.playerScore}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound('clic');
                onNavigate(Screen.ADVERSAIRE);
              }}
              className="px-3 py-1.5 text-xs font-ui border border-[#2f1f14] bg-[#211510] text-[#e8c87a] hover:brightness-125 cursor-pointer shrink-0 whitespace-nowrap"
            >
              {t.navAdversary}
            </button>
          </div>
        </div>
      </div>
      <GameNavBar screen={Screen.CARTE} game={game} onNavigate={onNavigate} onPause={onPause} onOpenSettings={onOpenSettings} />
    </AnimatedBackground>
  );
};

// ==================== INDICES ====================
export const IndicesScreen: React.FC<{
  game: Game;
  indiceSel: number;
  onSelectIndice: (id: number) => void;
  onNavigate: (s: Screen) => void;
  onPause: () => void;
  onOpenSettings?: () => void;
}> = ({ game, indiceSel, onSelectIndice, onNavigate, onPause, onOpenSettings }) => {
  const { lang, t } = useI18n();
  const selected = indiceSel >= 0 ? game.indices[indiceSel] : null;

  return (
    <AnimatedBackground styleMode="sombre">
      <MatchHudStrip game={game} />
      <ScreenTitle title={t.cluesTitle} />
      <div className="flex-1 min-h-0 px-4 sm:px-8 py-4 grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6 max-w-[1260px] w-full mx-auto overflow-y-auto gold-scroll">
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {game.indices.map((e) => {
              const sel = indiceSel === e.id;
              return (
                <button
                  key={e.id}
                  type="button"
                  disabled={!e.decouvert}
                  onClick={() => {
                    if (e.decouvert) {
                      playSound('clic');
                      onSelectIndice(e.id);
                    }
                  }}
                  className={`aspect-[6/7] p-3 flex flex-col items-center justify-center gap-2 transition-all ${
                    e.decouvert ? 'cursor-pointer hover:brightness-120' : 'cursor-default opacity-70'
                  }`}
                  style={{
                    background: 'linear-gradient(180deg, #17141d 0%, #0b0a0e 100%)',
                    border: `1.5px solid ${sel ? '#e8c87a' : e.decouvert ? '#a98740' : '#35313a'}`,
                    boxShadow: sel ? '0 0 18px rgba(232,200,122,0.22)' : 'none',
                  }}
                >
                  {e.decouvert ? (
                    <>
                      <ClueIcon
                        category={e.categorie}
                        color={sel ? '#e8c87a' : '#c9a24e'}
                        className="w-14 h-14"
                      />
                      <span className="font-ui text-base text-[#ece6db]">
                        {locClueName(lang, e.categorie)}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-titre text-4xl text-[#46404a]">?</span>
                      <span className="font-ui-m text-xs text-[#6c6662]">{t.undiscovered}</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
          <p className="font-ui text-lg text-[#a69e94] mt-4">
            {t.cluesFoundTotal(nbIndicesDecouverts(game), NB_INDICES_PARTIE)}
          </p>
        </div>

        <HudPanel title={t.detailTitle} accent="#c9a24e" className="p-6 flex flex-col justify-between min-h-[280px]">
          {!selected || !selected.decouvert ? (
            <p className="font-lecture text-2xl text-[#ece6db] leading-relaxed">
              {t.selectCluePrompt}
            </p>
          ) : (
            <div>
              <div className="flex items-center gap-4 mb-4">
                <ClueIcon category={selected.categorie} color="#c9a24e" className="w-14 h-14" />
                <div>
                  <h2 className="font-titre text-3xl text-[#e8c87a]">
                    {locClueName(lang, selected.categorie)}
                  </h2>
                  <p className="font-ui-m text-base text-[#a69e94]">
                    {t.foundIn} {locRoomName(lang, selected.piece)}
                  </p>
                </div>
              </div>
              <Separator className="mb-4" />
              <p className="font-lecture text-2xl text-[#ece6db] leading-relaxed">
                {locClueDesc(lang, selected)}
              </p>
            </div>
          )}
          {selected && selected.decouvert && (
            <OrnateButton onClick={() => onNavigate(Screen.SUSPECTS)} className="w-full mt-6">
              {t.presentToSuspect}
            </OrnateButton>
          )}
        </HudPanel>
      </div>
      <GameNavBar screen={Screen.INDICES} game={game} onNavigate={onNavigate} onPause={onPause} onOpenSettings={onOpenSettings} />
    </AnimatedBackground>
  );
};

// ==================== SUSPECTS (ENRICHED PUBLIC PROFILES) ====================
export const SuspectsScreen: React.FC<{
  game: Game;
  profil: Profil;
  suspectSel: number;
  onSelectSuspect: (s: number) => void;
  onInterro: () => void;
  onNavigate: (s: Screen) => void;
  onPause: () => void;
  onOpenSettings?: () => void;
}> = ({ game, profil, suspectSel, onSelectSuspect, onInterro, onNavigate, onPause, onOpenSettings }) => {
  const { lang, t } = useI18n();
  const pm = PROFILE_META[lang];
  const niv = profilNiveau(profil);
  const dossier = suspectSel >= 0 ? locLoreDossier(lang, suspectSel) : null;
  const posees =
    suspectSel >= 0 ? game.historique[suspectSel].filter(Boolean).length : 0;
  const tension =
    suspectSel >= 0
      ? Math.min(1, game.suspects[suspectSel].pression / (game.params.seuilPression + 1))
      : 0;
  const declaredAlibi = suspectSel >= 0 ? game.alibiDeclare[suspectSel] : -1;
  const linkedClues =
    suspectSel >= 0
      ? game.indices.filter((e) => e.decouvert && e.suspectAssocie === suspectSel)
      : [];

  return (
    <AnimatedBackground styleMode="sombre">
      <MatchHudStrip game={game} />
      <ScreenTitle title={t.suspectsTitle} />
      <div className="flex-1 min-h-0 px-4 sm:px-8 py-3 flex flex-col gap-4 max-w-[1260px] w-full mx-auto overflow-y-auto gold-scroll">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {game.suspects.map((s) => {
            const sel = suspectSel === s.id;
            const stress = Math.min(1, s.pression / (game.params.seuilPression + 1));
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  playSound('clic');
                  onSelectSuspect(s.id);
                }}
                className="flex flex-col cursor-pointer transition-transform hover:-translate-y-1 text-center"
              >
                <SuspectPortrait suspect={s.id} stress={stress} selected={sel} className="w-full aspect-[3/4]" />
                <OrnateFrame border={sel ? '#e8c87a' : '#634d28'} className="py-1.5 px-2 mt-1">
                  <div className="font-titre text-lg" style={{ color: sel ? '#e8c87a' : '#ece6db' }}>
                    {locSuspectName(lang, s.id)}
                  </div>
                  <div className="font-ui-m text-xs text-[#a69e94]">
                    {locPersonality(lang, s.personnalite)}
                  </div>
                </OrnateFrame>
              </button>
            );
          })}
        </div>

        <HudPanel title={dossier ? t.dossierTitle : undefined} accent="#c9a24e" className="p-5 flex-1 min-h-[210px]">
          {!dossier ? (
            <div className="h-full flex items-center justify-center font-lecture text-2xl text-[#a69e94] py-8">
              {t.selectSuspectPrompt}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_220px] gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="font-titre text-2xl text-[#e8c87a]">{locSuspectName(lang, suspectSel)}</h2>
                    <p className="font-ui-m text-sm text-[#a69e94]">
                      {pm.occupationLabel} : {locSuspectRole(lang, suspectSel)} · {pm.personalityLabel} :{' '}
                      {locPersonality(lang, game.suspects[suspectSel].personnalite)}
                    </p>
                  </div>
                </div>

                {/* Structured progressive public evidence & alibi */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-2.5 border border-[#c9a24e]/35 bg-[#121017]">
                    <div className="font-hud text-[10px] text-[#e8c87a] mb-0.5">{pm.alibiLabel}</div>
                    <div className="font-ui text-sm text-[#ece6db]">
                      {declaredAlibi >= 0 ? locRoomName(lang, declaredAlibi) : pm.unrevealed}
                    </div>
                  </div>
                  <div className="p-2.5 border border-[#7d9cb3]/35 bg-[#121017]">
                    <div className="font-hud text-[10px] text-[#9db6c8] mb-0.5">{pm.evidenceLabel}</div>
                    <div className="font-ui text-sm text-[#ece6db]">
                      {linkedClues.length > 0
                        ? linkedClues.map((c) => locClueName(lang, c.categorie)).join(' · ')
                        : pm.noEvidence}
                    </div>
                  </div>
                </div>

                {/* Clearance-gated dossier notes */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { label: t.publicTier, req: 0, text: dossier.publique },
                    { label: t.confTier, req: 2, text: dossier.confidentiel },
                    { label: t.secretTier, req: 4, text: dossier.secret },
                  ].map((tier) => (
                    <div key={tier.label} className="p-2.5 border border-[#634d28]/45 bg-[#0f0d13]">
                      <div
                        className="font-hud text-[10px] mb-1"
                        style={{
                          color:
                            tier.req === 0
                              ? '#a69e94'
                              : niv >= tier.req
                              ? '#9db6c8'
                              : '#6c6662',
                        }}
                      >
                        {tier.label}
                      </div>
                      {niv >= tier.req ? (
                        <p className="font-ui-m text-xs sm:text-sm text-[#ece6db] leading-snug">
                          {tier.text}
                        </p>
                      ) : (
                        <div className="py-3 text-center font-ui-m text-xs text-[#6c6662]">
                          {t.clearanceReq(tier.req)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-center gap-3">
                <OrnateButton onClick={onInterro} className="h-14">
                  {t.interrogateBtn}
                </OrnateButton>
                <p className="font-ui-m text-sm text-center text-[#a69e94]">
                  {t.questionsAsked} <span className="font-mono">{posees} / {NB_QUESTIONS}</span>
                </p>
                <div>
                  <div className="font-hud text-[10px] text-center text-[#a69e94] mb-1">
                    {t.tension}
                  </div>
                  <ProgressBar value={tension} color={couleurSuspicion(Math.round(tension * 100))} className="h-2.5" />
                </div>
              </div>
            </div>
          )}
        </HudPanel>
      </div>
      <GameNavBar screen={Screen.SUSPECTS} game={game} onNavigate={onNavigate} onPause={onPause} onOpenSettings={onOpenSettings} />
    </AnimatedBackground>
  );
};

// ==================== INTERROGATOIRE ====================
export const InterrogatoireScreen: React.FC<{
  game: Game;
  suspectSel: number;
  reponse: string;
  onAskQuestion: (q: number) => void;
  onPresentClue: (id: number) => void;
  onBack: () => void;
  onNavigate: (s: Screen) => void;
  onPause: () => void;
  onOpenSettings?: () => void;
}> = ({ game, suspectSel, reponse, onAskQuestion, onPresentClue, onBack, onNavigate, onPause, onOpenSettings }) => {
  const { lang, t, isRtl } = useI18n();
  const [typedLen, setTypedLen] = useState(0);

  useEffect(() => {
    if (!reponse) {
      setTypedLen(0);
      return;
    }
    setTypedLen(0);
    const id = window.setInterval(() => {
      setTypedLen((prev) => {
        if (prev >= reponse.length) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 2;
      });
    }, 18);
    return () => window.clearInterval(id);
  }, [reponse]);

  const s = game.suspects[suspectSel];
  if (!s) return null;
  const stress = Math.min(1, s.pression / (game.params.seuilPression + 1));
  const discovered = game.indices.filter((e) => e.decouvert);

  return (
    <AnimatedBackground styleMode="sombre">
      <MatchHudStrip game={game} />
      <ScreenTitle title={t.interroTitle} />
      <div className="flex-1 min-h-0 px-4 sm:px-8 py-3 grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-5 max-w-[1260px] w-full mx-auto overflow-y-auto gold-scroll">
        <div className="flex flex-col items-center gap-2">
          <SuspectPortrait suspect={s.id} stress={stress} selected className="w-full max-w-[260px] aspect-[3/4]" />
          <OrnateFrame className="w-full max-w-[260px] py-2 px-3 text-center">
            <div className="font-titre text-2xl text-[#e8c87a] uppercase">
              {locSuspectName(lang, s.id)}
            </div>
            <div className="font-ui-m text-sm text-[#a69e94]">
              {locPersonality(lang, s.personnalite)}
            </div>
          </OrnateFrame>
          <div className="w-full max-w-[260px] mt-1">
            <div className="font-hud text-[10px] text-center text-[#a69e94] mb-1">{t.tension}</div>
            <ProgressBar value={stress} color={couleurSuspicion(Math.round(stress * 100))} className="h-2.5" />
          </div>
          <OrnateButton onClick={onBack} className="w-full max-w-[260px] mt-2 !text-sm">
            {t.backToSuspects}
          </OrnateButton>
        </div>

        <div className="flex flex-col gap-4">
          <OrnateFrame bg="linear-gradient(180deg, #16131c 0%, #0b0a0e 100%)" className="p-5 min-h-[145px]">
            <p className="font-lecture text-xl sm:text-2xl text-[#ece6db] leading-relaxed">
              {reponse ? reponse.slice(0, typedLen) : t.interroPrompt}
            </p>
          </OrnateFrame>

          <div className="grid grid-cols-1 xl:grid-cols-[1.25fr_1fr] gap-4">
            <div>
              <h3 className="font-titre text-lg text-[#c9a24e] mb-2 uppercase">{t.questionsHeading}</h3>
              <div className="flex flex-col gap-2">
                {game.questions.map((q) => {
                  const deja = game.historique[s.id][q.id];
                  return (
                    <OrnateButton
                      key={q.id}
                      wrap
                      variant={deja ? 'neon' : 'or'}
                      onClick={() => onAskQuestion(q.id)}
                      className={`w-full !text-sm sm:!text-base !justify-start ${isRtl ? 'text-right' : 'text-left'}`}
                    >
                      {deja ? '✓ ' : ''}
                      {locQuestion(lang, q.id)}
                    </OrnateButton>
                  );
                })}
              </div>
            </div>

            <HudPanel title={t.presentClueTitle} accent="#7d9cb3" className="p-4">
              {discovered.length === 0 ? (
                <p className="font-ui-m text-base text-[#a69e94] py-6">{t.noCluesYet}</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {discovered.map((e) => {
                    const deja = game.preuvesPresentees[s.id][e.id];
                    return (
                      <button
                        key={e.id}
                        type="button"
                        disabled={deja}
                        onClick={() => {
                          if (!deja) {
                            playSound('clic');
                            onPresentClue(e.id);
                          }
                        }}
                        className={`p-2 flex flex-col items-center gap-1 border transition-colors ${
                          deja
                            ? 'opacity-45 cursor-default border-[#5a5458]'
                            : 'cursor-pointer border-[#7d9cb3]/65 hover:border-[#e8c87a] hover:bg-[#c9a24e]/10'
                        }`}
                        style={{ background: '#111016' }}
                      >
                        <ClueIcon
                          category={e.categorie}
                          color={deja ? '#6c6662' : '#c9a24e'}
                          className="w-9 h-9"
                        />
                        <span className="font-ui-m text-xs text-[#ece6db] truncate w-full text-center">
                          {locClueName(lang, e.categorie)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </HudPanel>
          </div>
        </div>
      </div>
      <GameNavBar screen={Screen.INTERRO} game={game} onNavigate={onNavigate} onPause={onPause} onOpenSettings={onOpenSettings} />
    </AnimatedBackground>
  );
};

// ==================== ANALYSE IA ====================
export const AnalyseScreen: React.FC<{
  game: Game;
  profil: Profil;
  analyse: Analyse;
  suspectSel: number;
  onSelectSuspect: (s: number) => void;
  onConsultChaining: () => void;
  onNavigate: (s: Screen) => void;
  onPause: () => void;
  onOpenSettings?: () => void;
}> = ({
  game,
  profil,
  analyse,
  suspectSel,
  onSelectSuspect,
  onConsultChaining,
  onNavigate,
  onPause,
  onOpenSettings,
}) => {
  const { lang, t, isRtl } = useI18n();
  const [tab, setTab] = useState(0);
  const niv = profilNiveau(profil);
  const tabs = [t.tabContradictions, t.tabReasoning, t.tabFacts];

  useEffect(() => {
    if (tab === 1) onConsultChaining();
  }, [tab, onConsultChaining]);

  const top = analyse.rang[0];
  const biasWarning =
    game.params.scoreVisible &&
    niv >= 2 &&
    game.suspects[top].personnalite === 0 &&
    analyse.scores[top] > 0;

  return (
    <AnimatedBackground styleMode="neural">
      <MatchHudStrip game={game} />
      <ScreenTitle title={t.analyseTitle} />
      <div className="flex-1 min-h-0 px-4 sm:px-8 py-3 flex flex-col gap-3 max-w-[1260px] w-full mx-auto overflow-hidden">
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[370px_1fr] gap-4 overflow-hidden">
          <HudPanel title={t.suspicionScores} accent="#7d9cb3" className="p-3 overflow-y-auto gold-scroll">
            <div className="flex flex-col gap-2">
              {analyse.rang.map((sId) => {
                const sel = suspectSel === sId;
                const sc = analyse.scores[sId];
                return (
                  <button
                    key={sId}
                    type="button"
                    onClick={() => {
                      playSound('clic');
                      onSelectSuspect(sId);
                    }}
                    className={`p-2 flex items-center gap-3 ${isRtl ? 'text-right' : 'text-left'} cursor-pointer border transition-colors ${
                      sel
                        ? 'bg-[#c9a24e]/12 border-[#c9a24e]'
                        : 'border-transparent hover:bg-[#ffffff]/5'
                    }`}
                  >
                    <SuspectPortrait suspect={sId} className="w-12 h-14 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-ui text-lg text-[#ece6db] leading-tight">
                        {locSuspectName(lang, sId)}
                      </div>
                      {game.params.scoreVisible ? (
                        <div className="flex items-center gap-2 mt-1">
                          <ProgressBar value={sc / 100} color={couleurSuspicion(sc)} className="h-3 flex-1" />
                          <span
                            dir="ltr"
                            className="font-mono text-sm w-12 text-right tabular-nums"
                            style={{ color: couleurSuspicion(sc) }}
                          >
                            {sc}%
                          </span>
                        </div>
                      ) : (
                        <div className="font-ui-m text-xs text-[#6c6662] mt-1">{t.hiddenScore}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </HudPanel>

          <HudPanel accent="#7d9cb3" className="flex flex-col min-h-0 overflow-hidden">
            <div className="flex border-b border-[#7d9cb3]/25 shrink-0">
              {tabs.map((lbl, i) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => {
                    playSound('clic');
                    setTab(i);
                  }}
                  className={`flex-1 py-2.5 px-2 font-ui text-sm sm:text-base cursor-pointer transition-colors border-b-2 ${
                    tab === i
                      ? 'bg-[#c9a24e]/14 border-[#c9a24e] text-[#e8c87a]'
                      : 'border-transparent text-[#a69e94] hover:text-[#ece6db]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto gold-scroll p-4 space-y-3">
              {tab === 0 && (
                <>
                  {analyse.contradictions.length === 0 ? (
                    <p className="font-ui-m text-lg text-[#a69e94] leading-relaxed">
                      {t.noContradictions}
                    </p>
                  ) : (
                    Array.from(new Map(analyse.contradictions.map((c) => [c.texte, c])).values()).map(
                      (c) => (
                        <div
                          key={c.texte}
                          className="flex items-center gap-3 p-3 border"
                          style={{
                            borderColor: c.grave ? '#a62639' : '#c98f3b',
                            background: 'rgba(18,14,18,0.85)',
                          }}
                        >
                          <span
                            className="w-7 h-7 flex items-center justify-center font-bold text-[#0b0a0e] shrink-0"
                            style={{ background: c.grave ? '#c83d50' : '#c98f3b' }}
                          >
                            !
                          </span>
                          <span className="font-ui-m text-base text-[#ece6db]">
                            {locContradictionText(lang, game, c)}
                          </span>
                        </div>
                      )
                    )
                  )}
                </>
              )}

              {tab === 1 && (
                <>
                  <h3 className="font-titre text-base text-[#9db6c8] uppercase">
                    {t.inferenceEngine}
                  </h3>
                  <div className="space-y-2">
                    {Array.from({ length: NB_REGLES }, (_, i) => {
                      const cnt = game.base.faits.filter(
                        (f) => f.regle === i + 1 && (suspectSel < 0 || f.suspect === suspectSel)
                      ).length;
                      return (
                        <div key={i} className="flex items-start gap-2.5">
                          <span
                            className="font-mono text-xs px-2 py-0.5 rounded shrink-0 mt-0.5"
                            style={{
                              background: cnt > 0 ? 'rgba(201,162,78,0.22)' : '#1a1820',
                              color: cnt > 0 ? '#e8c87a' : '#6c6662',
                            }}
                          >
                            x{cnt}
                          </span>
                          <span
                            className="font-ui-m text-sm sm:text-base"
                            style={{ color: cnt > 0 ? '#ece6db' : '#6c6662' }}
                          >
                            {REGLES_TEXTE_I18N[lang][i]}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <Separator color="#7d9cb3" className="opacity-35 my-3" />
                  {suspectSel >= 0 ? (
                    <div>
                      <p className="font-ui text-base text-[#e07d8b] mb-2">
                        {t.backwardChaining(locSuspectName(lang, suspectSel))}
                      </p>
                      <ul className="space-y-1.5 font-ui-m text-sm sm:text-base text-[#ece6db]">
                        {aiChainageArriere(game, suspectSel).length === 0 ? (
                          <li className="text-[#a69e94]">{t.allVerified}</li>
                        ) : (
                          aiChainageArriere(game, suspectSel).map((v, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-[#c83d50]">◆</span>
                              <span>{locBackwardVerificationText(lang, game, v)}</span>
                            </li>
                          ))
                        )}
                      </ul>
                    </div>
                  ) : (
                    <p className="font-ui-m text-sm text-[#a69e94]">{t.selectSuspectChaining}</p>
                  )}
                </>
              )}

              {tab === 2 && (
                <>
                  {game.base.faits.filter((f) => suspectSel < 0 || f.suspect === suspectSel).length === 0 ? (
                    <p className="font-ui-m text-lg text-[#a69e94]">{t.factsEmpty}</p>
                  ) : (
                    <div className="space-y-1 font-ui-m text-xs sm:text-sm">
                      {game.base.faits
                        .filter((f) => suspectSel < 0 || f.suspect === suspectSel)
                        .map((f, idx) => (
                          <div
                            key={idx}
                            style={{
                              color: f.origine === OrigineFait.DEDUIT ? '#e07d8b' : '#ece6db',
                            }}
                          >
                            {suspectSel < 0 ? `${locSuspectName(lang, f.suspect)} : ` : ''}
                            {locFactText(lang, game, f)}
                          </div>
                        ))}
                    </div>
                  )}
                  <p className="font-ui-m text-xs text-[#6c6662] pt-2">{t.factsLegend}</p>
                </>
              )}
            </div>
          </HudPanel>
        </div>

        <OrnateFrame className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div>
            <div className="font-titre text-xs text-[#c9a24e] uppercase">{t.conclusion}</div>
            <div className="font-ui text-lg sm:text-xl text-[#e8c87a]">
              {locConclusionText(lang, game, top, analyse.scores[top])}
            </div>
          </div>
          {biasWarning && (
            <div className="p-2 border border-[#c98f3b] bg-[#24160d] font-ui-m text-xs text-[#e8c87a] max-w-[380px]">
              {t.biasAlert}
            </div>
          )}
        </OrnateFrame>
      </div>
      <GameNavBar screen={Screen.ANALYSE} game={game} onNavigate={onNavigate} onPause={onPause} onOpenSettings={onOpenSettings} />
    </AnimatedBackground>
  );
};

// ==================== ACCUSATION FINALE ====================
export const AccusationScreen: React.FC<{
  game: Game;
  suspectSel: number;
  shake: boolean;
  onSelectSuspect: (s: number) => void;
  onConfirmAccuse: (s: number) => void;
  onNavigate: (s: Screen) => void;
  onPause: () => void;
  onOpenSettings?: () => void;
}> = ({ game, suspectSel, shake, onSelectSuspect, onConfirmAccuse, onNavigate, onPause, onOpenSettings }) => {
  const { lang, t, isRtl } = useI18n();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <AnimatedBackground styleMode="sombre">
      <MatchHudStrip game={game} />
      <ScreenTitle title={t.accusationTitle} />
      <div className="flex-1 min-h-0 px-4 sm:px-8 py-3 flex flex-col items-center justify-center max-w-[1260px] w-full mx-auto overflow-y-auto gold-scroll">
        <div className="flex items-center justify-center gap-4 mb-4">
          <MnemosyneRobot posture="finale" state="final_accusation" size="xs" cropMode="bust" showStateLabel />
          <div className={isRtl ? 'text-right' : 'text-left'}>
            <h2 className="font-titre text-xl sm:text-3xl text-[#e8c87a]">
              {t.accusationQuestion}
            </h2>
            <p className="font-ui-m text-sm text-[#a69e94]">{t.accusationWatch}</p>
          </div>
        </div>
        <div
          className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 w-full ${
            shake ? 'animate-shake' : ''
          }`}
        >
          {game.suspects.map((s) => {
            const sel = suspectSel === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  playSound('clic');
                  onSelectSuspect(s.id);
                }}
                className="flex flex-col cursor-pointer transition-transform hover:-translate-y-1 text-center"
              >
                <SuspectPortrait suspect={s.id} selected={sel} className="w-full aspect-[3/4]" />
                <OrnateFrame border={sel ? '#e8c87a' : '#634d28'} className="py-2 px-2 mt-1">
                  <div className="font-titre text-lg" style={{ color: sel ? '#e8c87a' : '#ece6db' }}>
                    {locSuspectName(lang, s.id)}
                  </div>
                  <div className="font-ui-m text-xs text-[#a69e94]">
                    {locPersonality(lang, s.personnalite)}
                  </div>
                </OrnateFrame>
              </button>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:gap-4 tabular-nums">
          <div
            className="px-4 py-2 border border-[#634d28]/70 bg-[#121017] text-center"
            style={{ color: game.accusationsRestantes <= 1 ? '#e8c87a' : '#ece6db' }}
          >
            <div className="font-hud text-[10px] text-[#a69e94] uppercase">{t.accusationsRemaining}</div>
            <div className="font-mono font-titre text-2xl">{game.accusationsRestantes}</div>
          </div>
        </div>
        {game.playerScore <= game.mnemosyneScore && (
          <p className="mt-2 px-4 py-2 border border-[#a62639]/70 bg-[#1d0e14] font-ui-m text-sm sm:text-base text-[#f09ca7] text-center max-w-[600px]">
            {t.scoreWarning}
          </p>
        )}
        <OrnateButton
          variant="danger"
          disabled={suspectSel < 0}
          onClick={() => setConfirmOpen(true)}
          className="mt-4 w-[220px] h-14 !text-xl"
        >
          {t.navAccuse}
        </OrnateButton>
      </div>

      {confirmOpen && suspectSel >= 0 && (
        <div className="fixed inset-0 z-50 bg-black/82 flex items-center justify-center p-4">
          <OrnateFrame border="#a62639" bg="#160c10" className="max-w-[460px] w-full p-6 text-center">
            <h3 className="font-titre text-3xl text-[#e8c87a] mb-3">
              {t.confirmAccuseTitle(locSuspectName(lang, suspectSel))}
            </h3>
            <p className="font-ui-m text-lg text-[#ece6db] mb-6 leading-relaxed">
              {t.confirmAccuseDesc}
            </p>
            <div className="flex gap-4">
              <OrnateButton onClick={() => setConfirmOpen(false)} className="flex-1">
                {t.cancel}
              </OrnateButton>
              <OrnateButton
                variant="danger"
                onClick={() => {
                  setConfirmOpen(false);
                  onConfirmAccuse(suspectSel);
                }}
                className="flex-1"
              >
                {t.confirmAccuseBtn}
              </OrnateButton>
            </div>
          </OrnateFrame>
        </div>
      )}

      <GameNavBar screen={Screen.ACCUSATION} game={game} onNavigate={onNavigate} onPause={onPause} onOpenSettings={onOpenSettings} />
    </AnimatedBackground>
  );
};
