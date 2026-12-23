import React, { useState } from 'react';
import { Piece } from '../game/types';
import { MnemosyneRobot } from './MnemosyneCore';
import valmorinManorImg from '../assets/images/valmorin_manor_1798049811431.jpg';
import nightLibraryImg from '../assets/images/night_library_crime_1798049814859.jpg';
import richardMontclairImg from '../assets/images/richard_montclair_1798049812211.jpg';
import storyCh2SecretsImg from '../assets/images/story_ch2_secrets_1798052365945.jpg';
import detectiveDeskImg from '../assets/images/detective_mission_desk_1798049812389.jpg';
import suspectAdamImg from '../assets/images/suspect_adam_noir_1798052364864.jpg';
import suspectSarahImg from '../assets/images/suspect_sarah_noir_1798052364663.jpg';
import suspectYoussefImg from '../assets/images/suspect_youssef_noir_1798052364063.jpg';
import suspectLinaImg from '../assets/images/suspect_lina_noir_1798052365744.jpg';
import suspectDanielImg from '../assets/images/suspect_daniel_noir_1798052365505.jpg';

const SUSPECT_PORTRAITS: Array<{ src: string; name: string; initials: string }> = [
  { src: suspectAdamImg, name: 'Adam', initials: 'AD' },
  { src: suspectSarahImg, name: 'Sarah', initials: 'SA' },
  { src: suspectYoussefImg, name: 'Youssef', initials: 'YO' },
  { src: suspectLinaImg, name: 'Lina', initials: 'LI' },
  { src: suspectDanielImg, name: 'Daniel', initials: 'DA' },
];

export function couleurSuspicion(score: number): string {
  if (score >= 70) return '#c83d50';
  if (score >= 35) return '#c98f3b';
  return '#4f9e73';
}

// Photorealistic gothic-noir portraits for all 5 suspects (Adam, Sarah, Youssef, Lina, Daniel)
export const SuspectPortrait: React.FC<{
  suspect: number;
  stress?: number;
  selected?: boolean;
  className?: string;
}> = ({ suspect, stress = 0, selected = false, className = '' }) => {
  const [failed, setFailed] = useState(false);
  const meta = SUSPECT_PORTRAITS[suspect] ?? { src: '', name: 'Suspect', initials: '??' };
  const clampedStress = Math.min(1, Math.max(0, stress));
  const border = selected ? '#e8c87a' : clampedStress > 0.7 ? '#a62639' : '#8e733b';

  return (
    <div
      className={`relative overflow-hidden transition-all duration-200 bg-[#0b0a0e] ${className}`}
      style={{
        border: `1.5px solid ${border}`,
        boxShadow: selected
          ? '0 0 22px rgba(232,200,122,0.28), inset 0 0 14px rgba(0,0,0,0.45)'
          : 'inset 0 0 14px rgba(0,0,0,0.6)',
      }}
    >
      {!failed && meta.src ? (
        <img
          src={meta.src}
          alt={meta.name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top transition-transform duration-300"
          style={{
            filter:
              clampedStress > 0.7
                ? 'contrast(1.08) saturate(0.92)'
                : selected
                ? 'brightness(1.04) contrast(1.03)'
                : 'brightness(0.95)',
          }}
          draggable={false}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1b1822] to-[#0b0a0e] font-titre text-2xl text-[#e8c87a]">
          {meta.initials}
        </div>
      )}

      {/* Subtle crimson rim tint under high tension/suspicion */}
      {clampedStress > 0.5 && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            boxShadow: `inset 0 0 24px rgba(166,38,57,${Math.min(0.65, clampedStress * 0.65)})`,
          }}
        />
      )}

      {/* Soft gothic vignette & bottom scrim */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 35%, transparent 48%, rgba(7,6,9,0.58) 100%), linear-gradient(to top, rgba(7,6,9,0.72) 0%, transparent 32%)',
        }}
      />

      {/* Selection antique gold corner ticks */}
      {selected && (
        <>
          <span className="pointer-events-none absolute top-1 left-1 w-2.5 h-2.5 border-t border-l border-[#e8c87a]" />
          <span className="pointer-events-none absolute top-1 right-1 w-2.5 h-2.5 border-t border-r border-[#e8c87a]" />
          <span className="pointer-events-none absolute bottom-1 left-1 w-2.5 h-2.5 border-b border-l border-[#e8c87a]" />
          <span className="pointer-events-none absolute bottom-1 right-1 w-2.5 h-2.5 border-b border-r border-[#e8c87a]" />
        </>
      )}
    </div>
  );
};

// Photorealistic noir portrait for Richard Montclair (Archives dossier & lore)
export const RichardPortrait: React.FC<{ className?: string }> = ({ className = '' }) => {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: 'radial-gradient(circle at 50% 35%, #221c22, #0b0a0e 88%)',
        border: '1.5px solid #c9a24e',
      }}
    >
      {!failed ? (
        <img
          src={richardMontclairImg}
          alt="Richard Montclair"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top"
          draggable={false}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center font-titre text-2xl text-[#e8c87a]">
          RM
        </div>
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'linear-gradient(to top, rgba(7,6,9,0.55) 0%, transparent 32%)',
        }}
      />
    </div>
  );
};

export const RoomIcon: React.FC<{ piece: Piece; color?: string; className?: string }> = ({
  piece,
  color = '#2f1f14',
  className = 'w-16 h-16',
}) => {
  switch (piece) {
    case Piece.BIBLIOTHEQUE:
      return (
        <svg viewBox="0 0 64 48" className={className} fill={color}>
          <rect x="8" y="16" width="8" height="26" />
          <rect x="18" y="8" width="9" height="34" />
          <rect x="29" y="13" width="8" height="29" />
          <rect x="39" y="10" width="8" height="32" />
          <rect x="49" y="18" width="7" height="24" />
        </svg>
      );
    case Piece.SALON:
      return (
        <svg viewBox="0 0 64 48" className={className} fill={color}>
          <rect x="10" y="18" width="44" height="18" rx="4" />
          <rect x="6" y="24" width="8" height="14" rx="2" />
          <rect x="50" y="24" width="8" height="14" rx="2" />
          <rect x="12" y="36" width="4" height="6" />
          <rect x="48" y="36" width="4" height="6" />
        </svg>
      );
    case Piece.CHAMBRE:
      return (
        <svg viewBox="0 0 64 48" className={className} fill={color}>
          <rect x="8" y="14" width="6" height="28" />
          <rect x="8" y="26" width="48" height="12" />
          <rect x="52" y="24" width="4" height="18" />
          <rect x="16" y="20" width="12" height="7" rx="2" opacity="0.65" />
        </svg>
      );
    case Piece.CUISINE:
      return (
        <svg viewBox="0 0 64 48" className={className} fill={color}>
          <rect x="14" y="18" width="36" height="22" rx="4" />
          <rect x="11" y="15" width="42" height="4" rx="1" />
          <circle cx="10" cy="24" r="3.5" fill="none" stroke={color} strokeWidth="2.5" />
          <circle cx="54" cy="24" r="3.5" fill="none" stroke={color} strokeWidth="2.5" />
        </svg>
      );
    case Piece.JARDIN:
      return (
        <svg viewBox="0 0 64 48" className={className} fill={color}>
          <rect x="29" y="28" width="6" height="15" />
          <circle cx="24" cy="22" r="10" />
          <circle cx="40" cy="22" r="10" />
          <circle cx="32" cy="14" r="10" />
        </svg>
      );
    default:
      return null;
  }
};

export const ClueIcon: React.FC<{ category: number; color?: string; className?: string }> = ({
  category,
  color = '#c9a24e',
  className = 'w-12 h-12',
}) => {
  switch (category) {
    case 0:
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" stroke={color} strokeWidth="2">
          <path d="M12 24a12 12 0 0 1 24 0" />
          <path d="M15 24a9 9 0 0 1 18 0" />
          <path d="M18 24a6 6 0 0 1 12 0" />
          <path d="M12 29c4 5 20 5 24 0" />
          <path d="M15 33c4 4 14 4 18 0" />
          <path d="M19 37c3 2 7 2 10 0" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" stroke={color} strokeWidth="2.2">
          <rect x="6" y="12" width="36" height="24" rx="2" />
          <polyline points="6,13 24,27 42,13" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 48 48" className={className} fill={color}>
          <polygon points="14,34 38,8 30,26 19,36" />
          <rect x="8" y="34" width="12" height="5" transform="rotate(-45 14 36)" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" stroke={color} strokeWidth="2.2">
          <path d="M6 24s7-11 18-11 18 11 18 11-7 11-18 11S6 24 6 24z" />
          <circle cx="24" cy="24" r="5" fill={color} />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" stroke={color} strokeWidth="2.4">
          <circle cx="24" cy="27" r="11" />
          <polygon points="24,8 29,14 24,18 19,14" fill={color} stroke="none" />
        </svg>
      );
    case 5:
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" stroke={color} strokeWidth="2.2">
          <rect x="7" y="11" width="34" height="26" rx="2" />
          <circle cx="16" cy="19" r="3" fill={color} />
          <polyline points="9,33 20,23 28,30 34,25 40,33" />
        </svg>
      );
    case 6:
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" stroke={color} strokeWidth="2.2">
          <rect x="14" y="6" width="20" height="36" rx="3" />
          <line x1="14" y1="34" x2="34" y2="34" />
          <circle cx="24" cy="38" r="1.5" fill={color} />
        </svg>
      );
    case 7:
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} fill={color}>
          <polygon points="18,10 30,10 36,38 12,38" />
          <rect x="18" y="18" width="12" height="3" fill="#0b0a0e" />
        </svg>
      );
  }
};

export const ManorSilhouette: React.FC<{ breathing?: boolean }> = ({ breathing = false }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="w-full h-full bg-gradient-to-t from-[#070609] via-[#120f16] to-[#1a1520]" />
    );
  }
  return (
    <div className="relative w-full h-full overflow-hidden">
      <img
        src={valmorinManorImg}
        alt="Manoir Montclair"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover object-left opacity-82 ${
          breathing ? 'animate-manor-breathe' : ''
        }`}
        draggable={false}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(7,6,9,0.12) 0%, rgba(7,6,9,0.42) 55%, rgba(7,6,9,0.97) 96%), linear-gradient(180deg, rgba(7,6,9,0.62) 0%, transparent 28%, transparent 70%, rgba(7,6,9,0.95) 100%)',
        }}
      />
    </div>
  );
};

// 3 unique cinematic illustrations for the 3 official HISTOIRE chapters (zero duplicates!)
export const SceneIllustration: React.FC<{ scene: number }> = ({ scene }) => {
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const markFailed = (idx: number) => setFailed((p) => ({ ...p, [idx]: true }));

  const imgBox = (src: string, alt: string, imgClass = 'object-cover', overlay?: React.ReactNode) => (
    <div className="relative w-full h-full overflow-hidden border border-[#c9a24e]/55 bg-[#0b0a0e] animate-chapter-in">
      {!failed[scene] ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => markFailed(scene)}
          className={`w-full h-full ${imgClass} transition-transform duration-700 ease-out`}
          draggable={false}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1b161e] to-[#0b0a0e] p-6 text-center font-titre text-xl text-[#e8c87a]">
          {alt}
        </div>
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 46%, rgba(7,6,9,0.68) 100%)',
        }}
      />
      {overlay}
    </div>
  );

  switch (scene) {
    case 0:
      return imgBox(nightLibraryImg, 'Bibliothèque du manoir Montclair', 'object-cover object-center');
    case 1:
      return imgBox(
        valmorinManorImg,
        'Le manoir Montclair sous la pluie nocturne',
        'object-cover object-center'
      );
    case 2:
      return imgBox(
        richardMontclairImg,
        'Richard Montclair',
        'object-cover object-top',
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 px-4 py-3 text-center"
          style={{ background: 'linear-gradient(to top, rgba(7,6,9,0.88), transparent)' }}
        >
          <span className="font-titre text-sm tracking-widest text-[#e8c87a]">
            Richard Montclair · 1965 — 2025
          </span>
        </div>
      );
    case 3:
      return imgBox(
        storyCh2SecretsImg,
        'Les secrets du manoir Montclair',
        'object-cover object-center',
        <div className="pointer-events-none absolute bottom-3 right-3 flex items-end gap-2">
          <MnemosyneRobot state="thinking" size="xs" cropMode="bust" />
        </div>
      );
    case 4:
      return (
        <div
          className="w-full h-full flex flex-col justify-center p-4 sm:p-5 border border-[#c9a24e]/55"
          style={{
            background: 'radial-gradient(circle at 50% 40%, #1d161b 0%, #0b0a0e 88%)',
          }}
        >
          <div className="grid grid-cols-5 gap-2 sm:gap-2.5 w-full">
            {SUSPECT_PORTRAITS.map((s, id) => (
              <div key={s.name} className="flex flex-col items-center gap-1.5">
                <SuspectPortrait suspect={id} className="w-full aspect-[3/4]" />
                <span className="font-titre text-[10px] sm:text-xs text-[#e8c87a]">{s.name}</span>
              </div>
            ))}
          </div>
        </div>
      );
    default:
      return imgBox(
        detectiveDeskImg,
        'Le bureau d’enquête du détective',
        'object-cover object-[22%_65%] scale-[1.05]',
        <div className="pointer-events-none absolute bottom-3 right-3">
          <MnemosyneRobot state="challenge" size="xs" cropMode="bust" />
        </div>
      );
  }
};
