import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { HERO_CORRIDOR_IMAGE } from '../assets.ts';
import type { PublicCaseSummary } from '../types.ts';

interface TitleScreenProps {
  cases: PublicCaseSummary[];
  selectedCaseId: string;
  onSelectCase: (id: string) => void;
  onStart: () => void;
  starting: boolean;
  muted: boolean;
  onToggleMute: () => void;
  error: string | null;
}

export function TitleScreen({
  cases,
  selectedCaseId,
  onSelectCase,
  onStart,
  starting,
  muted,
  onToggleMute,
  error,
}: TitleScreenProps) {
  const [heroLoaded, setHeroLoaded] = useState(false);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0A0B0D] text-[#D8D2C5] flex flex-col">
      {/* Background manor corridor artwork */}
      <div className="fixed inset-0 z-0 bg-gradient-to-br from-[#121419] via-[#0A0B0D] to-[#170D0E]">
        <img
          src={HERO_CORRIDOR_IMAGE}
          alt="Rain-lashed corridor of Montclair Manor leading toward a closed door"
          referrerPolicy="no-referrer"
          onLoad={() => setHeroLoaded(true)}
          className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
            heroLoaded ? 'opacity-65' : 'opacity-0'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B0D] via-[#0A0B0D]/68 to-[#0A0B0D]/75" />
        <div className="absolute inset-0 vignette-overlay" />
        <div className="absolute inset-0 film-grain opacity-40" />
      </div>

      {/* Top Navigation Bar (clean 3-zone contract) */}
      <header className="relative z-10 flex items-center justify-between gap-8 border-b border-[#2A2E38]/70 px-6 md:px-10 py-4 bg-[#0A0B0D]/55 backdrop-blur-sm">
        <span className="font-display text-lg font-semibold tracking-[0.18em] text-[#EDE8DC] whitespace-nowrap shrink-0">
          SUSPICION
        </span>

        <nav className="hidden md:flex items-center gap-6 text-sm text-[#A6A093]">
          <a href="#cases" className="hover:text-[#EDE8DC] transition-colors whitespace-nowrap shrink-0">
            Cases
          </a>
          <a href="#rules" className="hover:text-[#EDE8DC] transition-colors whitespace-nowrap shrink-0">
            How to Play
          </a>
        </nav>

        <button
          type="button"
          onClick={onToggleMute}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-mono-data text-[#C8C2B4] hover:text-[#EDE8DC] border border-[#2A2E38] rounded hover:border-[#4A4F5E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label={muted ? 'Unmute ambient audio' : 'Mute ambient audio'}
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          <span>{muted ? 'Audio Off' : 'Audio On'}</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col justify-center max-w-6xl w-full mx-auto px-6 md:px-10 py-14 md:py-20">
        <div className="max-w-3xl">
          <p className="text-xs font-mono-data text-[#A6A093] mb-4">
            Montclair Manor · 1984 · Five suspects · Five rooms · Eight clues
          </p>
          <h1
            className="font-display text-[#F2EDE2] font-semibold tracking-[0.12em] leading-[1.08] mb-5"
            style={{ fontSize: 'clamp(2.5rem, 6vw, 4.75rem)', textWrap: 'balance' }}
          >
            SUSPICION
          </h1>
          <p className="text-xl md:text-2xl text-[#C8C2B4] leading-relaxed mb-3 max-w-2xl">
            The AI Detective
          </p>
          <p className="text-base text-[#A6A093] leading-relaxed max-w-xl mb-10">
            Mr. Black was found dead inside Montclair Manor during a midnight storm. Every new game generates a unique murderer among Adam, Sarah, Youssef, Lina, and Daniel alongside a consistent configuration of all eight physical clues.
          </p>

          {error && (
            <div className="mb-6 max-w-xl border border-[#7F1D1D] bg-[#1D0D0F]/90 px-4 py-3 text-sm text-[#FCA5A5] rounded">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStart}
              disabled={starting || cases.length === 0}
              className="px-7 py-3.5 bg-[#991B1B] hover:bg-[#B91C1C] disabled:opacity-50 text-[#F5F1E8] text-sm font-medium tracking-wide rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
            >
              {starting ? 'Opening Case File...' : 'Start Investigation'}
            </button>
            <a
              href="#cases"
              className="px-5 py-3.5 text-sm text-[#C8C2B4] hover:text-[#F2EDE2] border border-[#2A2E38] hover:border-[#4A4F5E] rounded transition-colors whitespace-nowrap shrink-0"
            >
              Select Case File
            </a>
          </div>
        </div>

        {/* Case Selection Dossiers */}
        <section id="cases" className="mt-16 pt-10 border-t border-[#2A2E38]/70">
          <div className="flex items-baseline justify-between gap-4 mb-6">
            <h2 className="font-display text-lg tracking-[0.08em] text-[#EDE8DC]">
              Active Case Files
            </h2>
            <span className="text-xs font-mono-data text-[#8C867A]">
              Select one dossier to begin
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {cases.map((c) => {
              const active = c.id === selectedCaseId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectCase(c.id)}
                  className={`text-left p-5 rounded border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${
                    active
                      ? 'bg-[#171920]/95 border-[#991B1B]'
                      : 'bg-[#111317]/80 border-[#2A2E38] hover:border-[#4A4F5E]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono-data text-[#8C867A] mb-2">
                    <span>{c.caseNumber}</span>
                    <span>{active ? 'Selected' : String(c.year)}</span>
                  </div>
                  <h3 className="font-display text-base text-[#EDE8DC] tracking-wide mb-2">
                    {c.title}
                  </h3>
                  <p className="text-xs text-[#8C867A] mb-3">{c.location}</p>
                  <p className="text-sm text-[#B8B2A6] leading-relaxed">{c.summary}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* How to Play */}
        <section id="rules" className="mt-14 pt-8 border-t border-[#2A2E38]/50 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div>
            <h3 className="font-display text-sm tracking-[0.08em] text-[#EDE8DC] mb-2">
              01. Investigate Montclair Manor
            </h3>
            <p className="text-[#A6A093] leading-relaxed">
              Interrogate Adam, Sarah, Youssef, Lina, and Daniel across the mystery spanning five rooms (Library, Kitchen, Bedroom, Garden, Living Room) and eight canonical clue categories.
            </p>
          </div>
          <div>
            <h3 className="font-display text-sm tracking-[0.08em] text-[#EDE8DC] mb-2">
              02. Confront &amp; Outsmart Mnémosyne
            </h3>
            <p className="text-[#A6A093] leading-relaxed">
              Examine clues, present exhibits to expose contradictions, and evaluate unverified notices and verification checks deployed by your autonomous rival Mnémosyne.
            </p>
          </div>
          <div>
            <h3 className="font-display text-sm tracking-[0.08em] text-[#EDE8DC] mb-2">
              03. Accuse Before 00:00
            </h3>
            <p className="text-[#A6A093] leading-relaxed">
              You have twelve questions and a strict 10-minute server countdown. To win, accuse the true murderer before time expires and finish strictly ahead of Mnémosyne on points.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
