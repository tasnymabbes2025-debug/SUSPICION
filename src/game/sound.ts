// Original procedural cinematic horror Web Audio engine for SUSPICION.
// Layers: convolution manor reverb, evolving detuned sub/string drones, dissonant piano,
// sparse metallic percussion, reversed swells, rhythmic pulses, dynamic AI-advantage tension,
// spatialized non-repetitive horror SFX, and deliberate deep French robotic speech queue.

export type SoundId =
  | 'clic'
  | 'survol'
  | 'ok'
  | 'erreur'
  | 'niveau'
  | 'frappe'
  | 'dossier'
  | 'indice'
  | 'indice_cle'
  | 'suspect'
  | 'defi_debut'
  | 'defi_gagne'
  | 'defi_perdu'
  | 'intervention'
  | 'robot_actif'
  | 'robot_calcul'
  | 'timer_alerte'
  | 'accusation'
  | 'victoire'
  | 'defaite'
  | 'porte_lourde'
  | 'porte_grince'
  | 'pas_lointains'
  | 'tonnerre'
  | 'vent'
  | 'impact_metal'
  | 'servo_robot'
  | 'murmure'
  | 'impact_cine'
  | 'batiment'
  | 'vibration_meca'
  | 'echo_inattendu'
  | 'chapter_turn'
  | 'clock_tick';

export type MusicPhase =
  | 'silence'
  | 'menu'
  | 'story'
  | 'investigation'
  | 'map'
  | 'challenge'
  | 'minimax'
  | 'accusation'
  | 'victory'
  | 'defeat';

export type VoiceIntensity = 'calm' | 'alert' | 'dominant' | 'verdict' | 'defeat' | 'victory';

export interface SpeakOptions {
  priority?: 'normal' | 'high';
  intensity?: VoiceIntensity;
}

export interface HorrorIntensityState {
  /** 0..1 overall investigation progression (clues / questions) */
  progress?: number;
  /** true when MNÉMOSYNE strictly leads the detective */
  aiAdvantage?: boolean;
  /** 0..1 how strongly MNÉMOSYNE leads */
  aiLeadRatio?: number;
  /** true when countdown is critically low */
  urgent?: boolean;
}

export interface AudioSettings {
  masterVolume: number; // 0..1
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  voiceVolume: number; // 0..1
  muted: boolean;
  voiceEnabled: boolean;
  reducedMotion: boolean;
}

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  masterVolume: 0.82,
  musicVolume: 0.48,
  sfxVolume: 0.76,
  voiceVolume: 0.82,
  muted: false,
  voiceEnabled: true,
  reducedMotion: false,
};

let settings: AudioSettings = { ...DEFAULT_AUDIO_SETTINGS };

// Web Audio graph nodes
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let musicBus: GainNode | null = null;
let droneBus: GainNode | null = null;
let sfxBus: GainNode | null = null;
let ambienceBus: GainNode | null = null;
let reverbNode: ConvolverNode | null = null;
let reverbSendGain: GainNode | null = null;
let masterCompressor: DynamicsCompressorNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

// Continuous evolving drone nodes
interface DroneRig {
  subOsc: OscillatorNode;
  fifthOsc: OscillatorNode;
  tensionOsc: OscillatorNode;
  lfoOsc: OscillatorNode;
  lfoGain: GainNode;
  filter: BiquadFilterNode;
  tensionGain: GainNode;
  outGain: GainNode;
}
let droneRig: DroneRig | null = null;

// Continuous environmental bed nodes
let ambienceSource: AudioBufferSourceNode | null = null;
let ambienceFilter: BiquadFilterNode | null = null;
let windLfoOsc: OscillatorNode | null = null;
let windLfoGain: GainNode | null = null;

// Scheduler & state
let currentPhase: MusicPhase = 'silence';
let currentRoomTone: 'default' | 'garden' | 'library' | 'cellar' = 'default';
let phaseEnteredAt = 0;
let musicTimer: number | null = null;
let envEventTimer: number | null = null;
let musicStep = 0;
let unlocked = false;
let lastEnvEventKind = -1;

// Dynamic tension parameters driven by real gameplay state
let tensionProgress = 0; // 0..1
let tensionAiAdvantage = false;
let tensionAiLeadRatio = 0; // 0..1
let tensionUrgent = false;
let dramaticSilenceUntil = 0;
let dramaticSilenceTimer: number | null = null;

// SFX cooldown guard preventing spam
const lastSfxTime: Partial<Record<SoundId, number>> = {};

// Centralized speaking state & serialized dramatic French robotic speech queue
interface QueuedSegment {
  text: string;
  pitch: number;
  rate: number;
  pauseAfterMs: number;
  volumeScale: number;
}
interface QueuedUtterance {
  rawText: string;
  priority: 'normal' | 'high';
  intensity: VoiceIntensity;
  segments: QueuedSegment[];
}

let speaking = false;
let speakingListeners: Array<(isSpeaking: boolean) => void> = [];
let speechQueue: QueuedUtterance[] = [];
let activeSegments: QueuedSegment[] = [];
let speechProcessing = false;
let speechResumeTimer: number | null = null;
let activeSpeakTimer: number | null = null;
let lastQueuedText = '';
let lastQueuedAt = 0;

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function notifySpeaking(val: boolean): void {
  if (speaking === val) return;
  speaking = val;
  speakingListeners.forEach((cb) => cb(val));
}

export function subscribeSpeaking(cb: (isSpeaking: boolean) => void): () => void {
  speakingListeners.push(cb);
  cb(speaking);
  return () => {
    speakingListeners = speakingListeners.filter((x) => x !== cb);
  };
}

export function isMnemosyneSpeaking(): boolean {
  return speaking;
}

export function getAudioSettings(): AudioSettings {
  return { ...settings };
}

export function isAudioUnlocked(): boolean {
  return unlocked && !!audioCtx && audioCtx.state === 'running';
}

/** Computes combined 0..1 psychological horror intensity from phase & gameplay state. */
function computeEffectiveIntensity(): number {
  const challengeRamp =
    currentPhase === 'challenge'
      ? Math.min(0.45, Math.max(0, (Date.now() - phaseEnteredAt) / 28000) * 0.45)
      : 0;
  const phaseBase =
    currentPhase === 'accusation'
      ? 0.85
      : currentPhase === 'defeat'
      ? 0.92
      : currentPhase === 'challenge'
      ? 0.56 + challengeRamp
      : currentPhase === 'minimax'
      ? 0.62
      : currentPhase === 'investigation'
      ? 0.34
      : currentPhase === 'map'
      ? 0.28
      : currentPhase === 'story'
      ? 0.22
      : currentPhase === 'menu'
      ? 0.26
      : 0;
  const aiBoost = tensionAiAdvantage ? 0.16 + tensionAiLeadRatio * 0.14 : 0;
  const progBoost = tensionProgress * 0.18;
  const urgBoost = tensionUrgent ? 0.22 : 0;
  return clamp01(phaseBase + aiBoost + progBoost + urgBoost);
}

/** Procedural impulse response simulating a vast, dark, stone-and-timber manor hall. */
function createManorImpulseResponse(ctx: AudioContext): AudioBuffer {
  const duration = 2.85;
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * duration);
  const impulse = ctx.createBuffer(2, length, rate);

  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      // Exponential tail with slight early-reflection clustering
      const early = i < rate * 0.09 ? (i % 1800 < 90 ? 1.5 : 0.7) : 1.0;
      const env = Math.pow(1 - t, 2.75) * early;
      // Darker reverb tail as time increases
      const raw = (Math.random() * 2 - 1) * env;
      const alpha = 0.25 + (1 - t) * 0.35;
      lp = lp + alpha * (raw - lp);
      data[i] = lp * 0.6;
    }
  }
  return impulse;
}

function ensureNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const sampleRate = ctx.sampleRate;
  const len = sampleRate * 4;
  const buffer = ctx.createBuffer(1, len, sampleRate);
  const data = buffer.getChannelData(0);
  // Warm pink-brown hybrid noise for wind, creaks, whispers, and distant rumble
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    data[i] = (b0 + b1 + b2 + b3 + white * 0.16) * 0.19;
  }
  noiseBuffer = buffer;
  return buffer;
}

function applyGainValues(): void {
  if (!audioCtx || !masterGain || !musicBus || !droneBus || !sfxBus || !ambienceBus) return;
  const now = audioCtx.currentTime;
  const intensity = computeEffectiveIntensity();
  const muted = settings.muted;

  const master = muted ? 0.0001 : Math.max(0.0001, settings.masterVolume);
  masterGain.gain.setTargetAtTime(master, now, 0.06);

  const inSilence = dramaticSilenceUntil > Date.now();
  const duck = inSilence ? 0.08 : 1.0;

  const musicVol = settings.musicVolume * (currentPhase === 'silence' ? 0 : 0.42 * duck);
  musicBus.gain.setTargetAtTime(Math.max(0.0001, musicVol), now, inSilence ? 0.05 : 0.22);

  const droneVol =
    currentPhase === 'silence'
      ? 0.0001
      : settings.musicVolume * (0.2 + intensity * 0.22) * (tensionAiAdvantage ? 1.22 : 1.0) * duck;
  droneBus.gain.setTargetAtTime(Math.max(0.0001, droneVol), now, inSilence ? 0.05 : 0.5);

  sfxBus.gain.setTargetAtTime(Math.max(0.0001, settings.sfxVolume), now, 0.04);

  const ambBase =
    currentPhase === 'silence' || currentPhase === 'victory'
      ? 0.0001
      : currentRoomTone === 'garden'
      ? 0.11
      : currentRoomTone === 'cellar'
      ? 0.075
      : currentRoomTone === 'library'
      ? 0.05
      : 0.062;
  ambienceBus.gain.setTargetAtTime(
    Math.max(0.0001, settings.sfxVolume * ambBase * (0.85 + intensity * 0.45)),
    now,
    0.45
  );

  // Tune continuous drone harmony dynamically by phase & AI advantage
  if (droneRig) {
    let subFreq = 41.2; // E1 dark brooding fundamental
    let fifthFreq = 61.74; // B1 hollow fifth
    let tensionFreq = 43.65; // F1 unsettling minor 2nd beating
    let filterFreq = 180;
    let tensionLevel = 0.04;

    switch (currentPhase) {
      case 'menu':
        subFreq = 46.25; // F#1
        fifthFreq = 69.3;
        tensionFreq = 49.0;
        filterFreq = 175;
        tensionLevel = 0.1;
        break;
      case 'story':
        subFreq = 55.0; // A1 somber
        fifthFreq = 82.41;
        tensionFreq = 65.41; // C2 minor third
        filterFreq = 220;
        tensionLevel = 0.12;
        break;
      case 'map':
        subFreq = 49.0; // G1
        fifthFreq = 73.42;
        tensionFreq = 69.3; // C#2 tritone shadow
        filterFreq = 190;
        tensionLevel = 0.11;
        break;
      case 'investigation':
        subFreq = 43.65; // F1
        fifthFreq = 65.41;
        tensionFreq = 61.74; // B1 tritone
        filterFreq = 205;
        tensionLevel = 0.14 + intensity * 0.14;
        break;
      case 'minimax':
        subFreq = 36.71; // D1 cold low
        fifthFreq = 51.91; // G#1 cold tritone
        tensionFreq = 55.0; // A1 beat
        filterFreq = 320;
        tensionLevel = 0.24;
        break;
      case 'challenge':
        subFreq = 38.89; // Eb1
        fifthFreq = 55.0; // A1 tritone!
        tensionFreq = 41.2; // E1 minor 2nd rub
        filterFreq = 260 + intensity * 260;
        tensionLevel = 0.22 + intensity * 0.22;
        break;
      case 'accusation':
        subFreq = 36.71; // D1 massive dread
        fifthFreq = 55.0;
        tensionFreq = 51.91; // G#1 tritone
        filterFreq = 240 + intensity * 180;
        tensionLevel = 0.34;
        break;
      case 'victory':
        subFreq = 55.0; // A1 grounded
        fifthFreq = 82.41; // E2
        tensionFreq = 110.0; // clean octave
        filterFreq = 300;
        tensionLevel = 0.08;
        break;
      case 'defeat':
        subFreq = 32.7; // C1 abyssal
        fifthFreq = 46.25; // F#1 tritone
        tensionFreq = 34.65; // C#1 crushing rub
        filterFreq = 165;
        tensionLevel = 0.38;
        break;
      case 'silence':
      default:
        tensionLevel = 0.0001;
        break;
    }

    // AI advantage shifts the drone slightly darker & adds dissonant beating
    if (tensionAiAdvantage && currentPhase !== 'victory' && currentPhase !== 'silence') {
      subFreq *= 0.94387; // drop a semitone into heavier register
      tensionLevel = Math.min(0.45, tensionLevel + 0.14 + tensionAiLeadRatio * 0.12);
      filterFreq = Math.max(120, filterFreq * 0.86);
    }

    droneRig.subOsc.frequency.setTargetAtTime(subFreq, now, 1.1);
    droneRig.fifthOsc.frequency.setTargetAtTime(fifthFreq, now, 1.1);
    droneRig.tensionOsc.frequency.setTargetAtTime(tensionFreq, now, 1.3);
    droneRig.filter.frequency.setTargetAtTime(filterFreq, now, 0.8);
    droneRig.tensionGain.gain.setTargetAtTime(tensionLevel, now, 0.9);
    droneRig.lfoOsc.frequency.setTargetAtTime(0.08 + intensity * 0.18, now, 1.0);
  }
}

function ensureCtx(createIfMissing = true): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    if (!createIfMissing) return null;
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    try {
      audioCtx = new AudioContextCtor();
      masterCompressor = audioCtx.createDynamicsCompressor();
      masterCompressor.threshold.value = -14;
      masterCompressor.knee.value = 18;
      masterCompressor.ratio.value = 5;
      masterCompressor.attack.value = 0.012;
      masterCompressor.release.value = 0.28;

      masterGain = audioCtx.createGain();
      musicBus = audioCtx.createGain();
      droneBus = audioCtx.createGain();
      sfxBus = audioCtx.createGain();
      ambienceBus = audioCtx.createGain();

      // Shared manor hall convolution reverb send
      reverbNode = audioCtx.createConvolver();
      reverbNode.buffer = createManorImpulseResponse(audioCtx);
      reverbSendGain = audioCtx.createGain();
      reverbSendGain.gain.value = 0.42;

      musicBus.connect(masterGain);
      droneBus.connect(masterGain);
      sfxBus.connect(masterGain);
      ambienceBus.connect(masterGain);

      reverbSendGain.connect(reverbNode);
      reverbNode.connect(masterGain);

      // Subtle music & drone bleed into hall reverb for cinematic depth
      musicBus.connect(reverbSendGain);
      droneBus.connect(reverbSendGain);

      masterGain.connect(masterCompressor);
      masterCompressor.connect(audioCtx.destination);
      applyGainValues();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

function ensureDroneRig(): void {
  const ctx = ensureCtx(false);
  if (!ctx || !droneBus || droneRig || ctx.state !== 'running') return;
  try {
    const subOsc = ctx.createOscillator();
    const fifthOsc = ctx.createOscillator();
    const tensionOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    const fifthGain = ctx.createGain();
    const tensionGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const outGain = ctx.createGain();
    const lfoOsc = ctx.createOscillator();
    const lfoGain = ctx.createGain();

    subOsc.type = 'sawtooth';
    fifthOsc.type = 'triangle';
    tensionOsc.type = 'sawtooth';
    subOsc.frequency.value = 46.25;
    fifthOsc.frequency.value = 69.3;
    tensionOsc.frequency.value = 49.0;
    fifthOsc.detune.value = -6;
    tensionOsc.detune.value = 9;

    subGain.gain.value = 0.24;
    fifthGain.gain.value = 0.14;
    tensionGain.gain.value = 0.08;

    filter.type = 'lowpass';
    filter.frequency.value = 180;
    filter.Q.value = 2.1;

    lfoOsc.type = 'sine';
    lfoOsc.frequency.value = 0.11;
    lfoGain.gain.value = 55;
    lfoOsc.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    outGain.gain.value = 0.72;

    subOsc.connect(subGain);
    fifthOsc.connect(fifthGain);
    tensionOsc.connect(tensionGain);
    subGain.connect(filter);
    fifthGain.connect(filter);
    tensionGain.connect(filter);
    filter.connect(outGain);
    outGain.connect(droneBus);

    subOsc.start();
    fifthOsc.start();
    tensionOsc.start();
    lfoOsc.start();

    droneRig = { subOsc, fifthOsc, tensionOsc, lfoOsc, lfoGain, filter, tensionGain, outGain };
    applyGainValues();
  } catch {
    // ignore Web Audio creation failures
  }
}

function ensureAmbienceBed(): void {
  const ctx = ensureCtx(false);
  if (!ctx || !ambienceBus || ctx.state !== 'running') return;
  if (!ambienceSource) {
    try {
      const src = ctx.createBufferSource();
      src.buffer = ensureNoiseBuffer(ctx);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 1.2;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.14; // breathing wind draft
      lfoGain.gain.value = 160;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      src.connect(filter);
      filter.connect(ambienceBus);
      src.start();

      ambienceSource = src;
      ambienceFilter = filter;
      windLfoOsc = lfo;
      windLfoGain = lfoGain;
    } catch {
      // ignore
    }
  }
  if (ambienceFilter && windLfoOsc && windLfoGain) {
    const freq =
      currentRoomTone === 'garden'
        ? 640
        : currentRoomTone === 'cellar'
        ? 220
        : currentRoomTone === 'library'
        ? 360
        : 420;
    const rate = currentRoomTone === 'garden' ? 0.24 : currentRoomTone === 'cellar' ? 0.08 : 0.13;
    const depth = currentRoomTone === 'garden' ? 280 : currentRoomTone === 'cellar' ? 75 : 140;
    ambienceFilter.frequency.setTargetAtTime(freq, ctx.currentTime, 0.7);
    windLfoOsc.frequency.setTargetAtTime(rate, ctx.currentTime, 0.7);
    windLfoGain.gain.setTargetAtTime(depth, ctx.currentTime, 0.7);
  }
  applyGainValues();
}

export function setRoomAmbience(tone: 'default' | 'garden' | 'library' | 'cellar'): void {
  currentRoomTone = tone;
  ensureAmbienceBed();
}

/** Smoothly updates psychological horror tension based on real gameplay state. */
export function setHorrorIntensity(next: HorrorIntensityState): void {
  if (next.progress !== undefined) tensionProgress = clamp01(next.progress);
  if (next.aiAdvantage !== undefined) tensionAiAdvantage = next.aiAdvantage;
  if (next.aiLeadRatio !== undefined) tensionAiLeadRatio = clamp01(next.aiLeadRatio);
  if (next.urgent !== undefined) tensionUrgent = next.urgent;
  applyGainValues();
}

/** Briefly ducks music and drone to create tense psychological silence before key verdicts. */
export function triggerDramaticSilence(durationMs = 650): void {
  if (typeof window === 'undefined') return;
  const dur = Math.max(180, Math.min(2500, durationMs));
  dramaticSilenceUntil = Date.now() + dur;
  applyGainValues();
  if (dramaticSilenceTimer !== null) {
    window.clearTimeout(dramaticSilenceTimer);
  }
  dramaticSilenceTimer = window.setTimeout(() => {
    dramaticSilenceUntil = 0;
    dramaticSilenceTimer = null;
    applyGainValues();
  }, dur);
}

function scheduleNextEnvironmentalEvent(): void {
  if (envEventTimer !== null) {
    window.clearTimeout(envEventTimer);
    envEventTimer = null;
  }
  if (typeof window === 'undefined') return;
  const intensity = computeEffectiveIntensity();
  const baseDelay = currentPhase === 'map' || currentPhase === 'investigation' ? 11000 : 15000;
  const delay = Math.round(baseDelay + rand(0, 12000) - intensity * 3000);
  envEventTimer = window.setTimeout(() => {
    if (
      !settings.muted &&
      settings.sfxVolume > 0 &&
      (currentPhase === 'menu' ||
        currentPhase === 'story' ||
        currentPhase === 'map' ||
        currentPhase === 'investigation' ||
        currentPhase === 'minimax')
    ) {
      const pan = rand(-0.88, 0.88);
      const roll = Math.random();
      let kind = 0;
      if (currentPhase === 'minimax') {
        kind = roll < 0.55 ? 4 : 3; // mechanical hum or metallic clang
      } else if (roll < 0.25) kind = 0; // distant thunder
      else if (roll < 0.48) kind = 1; // settling manor beams/building noise
      else if (roll < 0.66) kind = 2; // distant moving footsteps
      else if (roll < 0.8) kind = 3; // subtle whisper
      else if (roll < 0.92) kind = 4; // unexpected distant creak/knock
      else kind = 5; // faint metallic resonance

      if (kind === lastEnvEventKind) kind = (kind + 1) % 6;
      lastEnvEventKind = kind;

      if (kind === 0) playSound('tonnerre', { pan });
      else if (kind === 1) playSound('batiment', { pan });
      else if (kind === 2) playSound('pas_lointains', { pan });
      else if (kind === 3) playSound('murmure', { pan });
      else if (kind === 4) playSound('echo_inattendu', { pan });
      else playSound('impact_metal', { pan, volumeScale: 0.42 });
    }
    scheduleNextEnvironmentalEvent();
  }, Math.max(7000, delay));
}

export function unlockAudio(): boolean {
  const ctx = ensureCtx(true);
  if (!ctx) return false;
  const startEngines = () => {
    unlocked = ctx.state === 'running';
    if (unlocked) {
      ensureDroneRig();
      ensureAmbienceBed();
      if (currentPhase !== 'silence' && musicTimer === null) {
        startMusicLoop();
      }
      if (envEventTimer === null) {
        scheduleNextEnvironmentalEvent();
      }
    }
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(startEngines).catch(() => {});
  } else {
    startEngines();
  }
  applyGainValues();
  return true;
}

export function setSoundEnabled(on: boolean): void {
  settings = { ...settings, muted: !on };
  if (!on) stopMnemosyneVoice();
  applyGainValues();
}

export function updateAudioSettings(partial: Partial<AudioSettings>): AudioSettings {
  settings = {
    ...settings,
    ...partial,
    masterVolume: clamp01(partial.masterVolume ?? settings.masterVolume),
    musicVolume: clamp01(partial.musicVolume ?? settings.musicVolume),
    sfxVolume: clamp01(partial.sfxVolume ?? settings.sfxVolume),
    voiceVolume: clamp01(partial.voiceVolume ?? settings.voiceVolume),
  };
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.reducedMotion = settings.reducedMotion ? 'true' : 'false';
  }
  if (settings.muted || !settings.voiceEnabled || settings.voiceVolume <= 0) {
    stopMnemosyneVoice();
  }
  applyGainValues();
  return getAudioSettings();
}

// ==================== SYNTHESIS HELPERS ====================

function makePanDest(
  ctx: AudioContext,
  baseDest: AudioNode,
  pan?: number,
  reverbWet = 0
): AudioNode {
  let target: AudioNode = baseDest;
  if (pan !== undefined && typeof ctx.createStereoPanner === 'function') {
    try {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      panner.connect(baseDest);
      target = panner;
    } catch {
      target = baseDest;
    }
  }
  if (reverbWet > 0 && reverbNode) {
    try {
      const wet = ctx.createGain();
      wet.gain.value = reverbWet;
      wet.connect(reverbNode);
      const splitter = ctx.createGain();
      splitter.connect(target);
      splitter.connect(wet);
      return splitter;
    } catch {
      return target;
    }
  }
  return target;
}

function playToneNode(
  ctx: AudioContext,
  dest: AudioNode,
  opts: {
    type?: OscillatorType;
    freq: number;
    endFreq?: number;
    detune?: number;
    offset?: number;
    dur: number;
    vol: number;
    attack?: number;
    filterFreq?: number;
    filterType?: BiquadFilterType;
    q?: number;
  }
): void {
  const now = ctx.currentTime + (opts.offset ?? 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = opts.type ?? 'sine';
  osc.frequency.setValueAtTime(Math.max(20, opts.freq), now);
  if (opts.detune) osc.detune.setValueAtTime(opts.detune, now);
  if (opts.endFreq !== undefined && opts.endFreq !== opts.freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), now + opts.dur);
  }
  const atk = Math.min(opts.dur * 0.48, opts.attack ?? 0.015);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(Math.max(0.0002, opts.vol), now + atk);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.dur);

  if (opts.filterFreq) {
    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType ?? 'lowpass';
    filter.frequency.setValueAtTime(opts.filterFreq, now);
    if (opts.q) filter.Q.value = opts.q;
    osc.connect(filter);
    filter.connect(gain);
  } else {
    osc.connect(gain);
  }
  gain.connect(dest);
  osc.start(now);
  osc.stop(now + opts.dur + 0.08);
}

function playNoiseBurst(
  ctx: AudioContext,
  dest: AudioNode,
  opts: {
    offset?: number;
    dur: number;
    vol: number;
    attack?: number;
    filterType: BiquadFilterType;
    freqStart: number;
    freqEnd?: number;
    q?: number;
  }
): void {
  const now = ctx.currentTime + (opts.offset ?? 0);
  const src = ctx.createBufferSource();
  src.buffer = ensureNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = opts.filterType;
  filter.frequency.setValueAtTime(opts.freqStart, now);
  if (opts.freqEnd !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(30, opts.freqEnd), now + opts.dur);
  }
  filter.Q.value = opts.q ?? 1.0;
  const gain = ctx.createGain();
  const atk = opts.attack ?? Math.min(0.08, opts.dur * 0.25);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(Math.max(0.0002, opts.vol), now + atk);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  src.start(now, Math.random() * 1.4);
  src.stop(now + opts.dur + 0.08);
}

/** Realistic struck dissonant horror piano note with inharmonic overtones and hall decay. */
function playHorrorPiano(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  vol: number,
  dur = 3.2
): void {
  const harmonics = [
    { mult: 1.0, amp: 1.0, decay: dur, type: 'triangle' as OscillatorType },
    { mult: 2.003, amp: 0.42, decay: dur * 0.62, type: 'sine' as OscillatorType },
    { mult: 3.012, amp: 0.16, decay: dur * 0.36, type: 'sine' as OscillatorType },
    { mult: 4.028, amp: 0.07, decay: dur * 0.2, type: 'sine' as OscillatorType },
  ];
  harmonics.forEach((h) => {
    playToneNode(ctx, dest, {
      type: h.type,
      freq: freq * h.mult,
      dur: h.decay,
      vol: vol * h.amp,
      attack: 0.012,
      filterFreq: Math.min(2600, freq * 7.5),
    });
  });
  // Soft hammer felt thud
  playNoiseBurst(ctx, dest, {
    dur: 0.06,
    vol: vol * 0.32,
    attack: 0.004,
    filterType: 'bandpass',
    freqStart: Math.min(1800, freq * 3.2),
    q: 1.8,
  });
}

/** Dark bowed string chord swell with slow stereo detuning. */
function playDarkStrings(
  ctx: AudioContext,
  dest: AudioNode,
  freqs: number[],
  vol: number,
  dur = 5.4,
  filterFreq = 580
): void {
  freqs.forEach((f, idx) => {
    const pan = freqs.length > 1 ? -0.55 + (idx / (freqs.length - 1)) * 1.1 : 0;
    const d = makePanDest(ctx, dest, pan, 0.35);
    playToneNode(ctx, d, {
      type: 'sawtooth',
      freq: f,
      detune: -7 + (idx % 2) * 14,
      dur,
      vol: vol / Math.max(1, freqs.length * 0.72),
      attack: dur * 0.34,
      filterFreq,
      q: 1.2,
    });
    playToneNode(ctx, d, {
      type: 'triangle',
      freq: f * 0.998,
      dur: dur * 0.96,
      vol: (vol * 0.45) / Math.max(1, freqs.length * 0.72),
      attack: dur * 0.38,
      filterFreq: filterFreq * 0.85,
    });
  });
}

/** Reversed horror texture swell that crescendos eerily into an abrupt cut. */
function playReversedSwell(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  vol: number,
  dur = 2.6
): void {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq * 0.96, now);
  osc.frequency.linearRampToValueAtTime(freq * 1.03, now + dur);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq * 0.8, now);
  filter.frequency.exponentialRampToValueAtTime(Math.min(3000, freq * 3.8), now + dur);
  filter.Q.value = 2.6;

  // Exponential swell ending sharply (signature reversed horror cue)
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + dur - 0.04);
  gain.gain.linearRampToValueAtTime(0.0001, now + dur + 0.03);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  osc.start(now);
  osc.stop(now + dur + 0.08);
}

/** Sparse metallic horror percussion hit (bowed pipe / anvil / cold machine click). */
function playMetallicPercussion(
  ctx: AudioContext,
  dest: AudioNode,
  baseFreq: number,
  vol: number,
  dur = 1.6
): void {
  const ratios = [1, 1.414, 2.756, 4.08];
  ratios.forEach((r, i) => {
    playToneNode(ctx, dest, {
      type: i % 2 === 0 ? 'square' : 'sine',
      freq: baseFreq * r,
      endFreq: baseFreq * r * rand(0.985, 1.005),
      dur: dur / (1 + i * 0.45),
      vol: vol / (1 + i * 1.1),
      attack: 0.005,
      filterFreq: 1900,
    });
  });
}

/** Muffled psychological heartbeat pulse for escalating suspense. */
function playHeartbeat(ctx: AudioContext, dest: AudioNode, vol: number): void {
  playToneNode(ctx, dest, { type: 'sine', freq: 62, endFreq: 34, dur: 0.19, vol, attack: 0.012 });
  playToneNode(ctx, dest, { type: 'sine', freq: 54, endFreq: 30, offset: 0.23, dur: 0.17, vol: vol * 0.72, attack: 0.014 });
}

// ==================== ENVIRONMENTAL & GAMEPLAY SFX ====================

export function playSound(
  id: SoundId,
  opts?: { pan?: number; volumeScale?: number }
): void {
  if (settings.muted || settings.masterVolume <= 0 || settings.sfxVolume <= 0) return;
  const nowMs = Date.now();
  const minCooldown = id === 'survol' ? 80 : id === 'frappe' ? 40 : 110;
  if (lastSfxTime[id] && nowMs - lastSfxTime[id]! < minCooldown) return;
  lastSfxTime[id] = nowMs;

  const ctx = ensureCtx(false);
  if (!ctx || !sfxBus || ctx.state !== 'running') return;

  const scale = opts?.volumeScale ?? 1;
  const pan = opts?.pan ?? (id === 'clic' || id === 'survol' || id === 'ok' ? undefined : rand(-0.22, 0.22));
  const useReverb =
    id !== 'clic' && id !== 'survol' && id !== 'frappe' && id !== 'ok' ? 0.34 : 0;
  const d = makePanDest(ctx, sfxBus, pan, useReverb);
  const t = (
    freq: number,
    endFreq: number,
    offset: number,
    dur: number,
    vol: number,
    type: OscillatorType = 'sine',
    filterFreq?: number
  ) => playToneNode(ctx, d, { type, freq, endFreq, offset, dur, vol: vol * scale, filterFreq });

  switch (id) {
    case 'clic':
      t(820 * rand(0.96, 1.04), 480, 0, 0.06, 0.075, 'triangle');
      break;
    case 'survol':
      t(1320, 1240, 0, 0.02, 0.014, 'sine');
      break;
    case 'ok':
      t(440, 440, 0, 0.14, 0.075, 'triangle');
      t(554.37, 554.37, 0.09, 0.14, 0.075, 'triangle');
      t(659.25, 659.25, 0.18, 0.26, 0.085, 'sine');
      break;
    case 'erreur':
      t(145, 76, 0, 0.28, 0.11, 'sawtooth', 460);
      break;
    case 'niveau':
      t(440, 440, 0, 0.18, 0.08, 'triangle');
      t(523.25, 523.25, 0.13, 0.18, 0.08, 'triangle');
      t(659.25, 659.25, 0.26, 0.22, 0.085, 'triangle');
      t(880, 880, 0.4, 0.42, 0.09, 'sine');
      break;
    case 'frappe':
      t(980 * rand(0.93, 1.07), 620, 0, 0.018, 0.02, 'square', 1600);
      break;
    case 'dossier':
      playNoiseBurst(ctx, d, { dur: 0.18, vol: 0.065 * scale, filterType: 'bandpass', freqStart: 1320, freqEnd: 580, q: 1.5 });
      t(210, 390, 0.02, 0.1, 0.032, 'triangle', 760);
      break;
    case 'indice':
      playHorrorPiano(ctx, d, 587.33 * rand(0.99, 1.01), 0.08 * scale, 1.9);
      playHorrorPiano(ctx, d, 622.25, 0.055 * scale, 2.2); // eerie minor-2nd glint
      break;
    case 'indice_cle':
      playHorrorPiano(ctx, d, 293.66, 0.11 * scale, 3.0);
      playHorrorPiano(ctx, d, 415.3, 0.085 * scale, 3.2); // tritone discovery sting
      playReversedSwell(ctx, d, 587.33, 0.038 * scale, 0.9);
      break;
    case 'suspect':
      t(130.81, 110, 0, 0.26, 0.09, 'triangle', 380);
      playHorrorPiano(ctx, d, 164.81, 0.045 * scale, 1.5);
      break;
    case 'defi_debut':
      playSound('impact_cine', { pan: 0, volumeScale: 1.05 });
      playReversedSwell(ctx, d, 220, 0.085 * scale, 0.95);
      t(110, 155.56, 0.08, 0.65, 0.11, 'sawtooth', 620);
      break;
    case 'defi_gagne':
      playHorrorPiano(ctx, d, 293.66, 0.09 * scale, 2.4);
      playHorrorPiano(ctx, d, 440, 0.085 * scale, 2.6);
      playHorrorPiano(ctx, d, 587.33, 0.09 * scale, 3.0);
      break;
    case 'defi_perdu':
      playHorrorPiano(ctx, d, 207.65, 0.11 * scale, 2.8);
      playHorrorPiano(ctx, d, 196, 0.11 * scale, 3.1);
      t(103.83, 65.41, 0.08, 0.72, 0.13, 'sawtooth', 360);
      break;
    case 'intervention':
      playMetallicPercussion(ctx, d, 320, 0.05 * scale, 0.9);
      t(587.33, 415.3, 0.05, 0.18, 0.045, 'sine', 960);
      break;
    case 'robot_actif':
      playSound('servo_robot', { pan });
      t(98, 196, 0, 0.42, 0.09, 'sawtooth', 620);
      t(103.83, 207.65, 0.04, 0.42, 0.06, 'sawtooth', 580);
      break;
    case 'robot_calcul':
      t(880, 1174.66, 0, 0.045, 0.022, 'square', 1400);
      t(622.25, 440, 0.055, 0.07, 0.02, 'triangle', 1100);
      break;
    case 'timer_alerte':
      playHeartbeat(ctx, d, 0.13 * scale);
      playMetallicPercussion(ctx, d, 780, 0.045 * scale, 0.7);
      break;
    case 'accusation':
      playSound('impact_cine', { pan: 0, volumeScale: 1.15 });
      playDarkStrings(ctx, d, [73.42, 103.83, 146.83], 0.13 * scale, 2.8, 380);
      playHorrorPiano(ctx, d, 110, 0.085 * scale, 3.4);
      break;
    case 'victoire':
      playDarkStrings(ctx, d, [146.83, 220, 293.66, 369.99], 0.11 * scale, 4.2, 740);
      playHorrorPiano(ctx, d, 587.33, 0.095 * scale, 3.8);
      break;
    case 'defaite':
      playSound('impact_cine', { pan: 0, volumeScale: 1.25 });
      playDarkStrings(ctx, d, [65.41, 69.3, 92.5, 130.81], 0.15 * scale, 4.6, 320);
      playMetallicPercussion(ctx, d, 118, 0.08 * scale, 2.8);
      break;

    // Advanced Spatialized Environmental Horror SFX
    case 'porte_lourde': {
      // Heavy old oak door: wood body groan + hinge creak + deep distant latch slam
      const pitchVar = rand(0.9, 1.1);
      t(78 * pitchVar, 36, 0, 0.65, 0.17, 'triangle', 230);
      playNoiseBurst(ctx, d, { offset: 0.02, dur: 0.56, vol: 0.095 * scale, filterType: 'lowpass', freqStart: 320, freqEnd: 85 });
      t(245 * pitchVar, 330 * pitchVar, 0.12, 0.52, 0.026, 'sawtooth', 720);
      t(145 * pitchVar, 74, 0.52, 0.18, 0.075, 'square', 460); // iron latch clunk
      playNoiseBurst(ctx, d, { offset: 0.52, dur: 0.16, vol: 0.055 * scale, filterType: 'bandpass', freqStart: 280, q: 1.6 });
      break;
    }
    case 'porte_grince': {
      // Long, multi-stage realistic stick-slip old door creak
      const base = rand(240, 340);
      const stages = [
        { off: 0, f0: base, f1: base * 1.48, dur: 0.42, v: 0.036 },
        { off: 0.34, f0: base * 1.42, f1: base * 1.12, dur: 0.38, v: 0.032 },
        { off: 0.68, f0: base * 1.15, f1: base * 1.62, dur: 0.54, v: 0.038 },
      ];
      stages.forEach((st) => {
        playToneNode(ctx, d, { type: 'sawtooth', freq: st.f0, endFreq: st.f1, offset: st.off, dur: st.dur, vol: st.v * scale, attack: 0.06, filterFreq: 960, filterType: 'bandpass', q: 4.2 });
        playToneNode(ctx, d, { type: 'triangle', freq: st.f0 * 1.03, endFreq: st.f1 * 0.99, offset: st.off + 0.02, dur: st.dur * 0.92, vol: st.v * 0.6 * scale, attack: 0.07, filterFreq: 680 });
      });
      playNoiseBurst(ctx, d, { offset: 0.04, dur: 1.18, vol: 0.022 * scale, filterType: 'bandpass', freqStart: 620, freqEnd: 1120, q: 3.4 });
      break;
    }
    case 'pas_lointains': {
      // Distant footsteps literally walking across the stereo panorama (left->right or right->left)
      const startPan = opts?.pan ?? rand(-0.75, 0.75);
      const dir = startPan > 0 ? -1 : 1;
      const steps = 3 + Math.floor(Math.random() * 2);
      for (let i = 0; i < steps; i++) {
        const stepPan = Math.max(-0.95, Math.min(0.95, startPan + dir * i * 0.24));
        const sd = makePanDest(ctx, sfxBus, stepPan, 0.48);
        const off = i * rand(0.46, 0.58);
        const v = (0.068 - i * 0.008) * scale;
        playToneNode(ctx, sd, { type: 'sine', freq: rand(88, 112), endFreq: 42, offset: off, dur: 0.16, vol: v, attack: 0.008 });
        playNoiseBurst(ctx, sd, { offset: off, dur: 0.12, vol: v * 0.4, filterType: 'bandpass', freqStart: rand(340, 560), q: 1.8 });
        if (i === 1 && Math.random() < 0.65) {
          // subtle creaking floorboard beneath the footstep
          playToneNode(ctx, sd, { type: 'sawtooth', freq: rand(190, 260), endFreq: rand(270, 340), offset: off + 0.05, dur: 0.22, vol: 0.018 * scale, attack: 0.04, filterFreq: 680, filterType: 'bandpass', q: 5 });
        }
      }
      break;
    }
    case 'tonnerre': {
      // Rolling multi-peak distant thunder with sub rumble
      playNoiseBurst(ctx, d, { dur: 0.65, vol: 0.095 * scale, attack: 0.04, filterType: 'bandpass', freqStart: 420, freqEnd: 140, q: 0.9 });
      playNoiseBurst(ctx, d, { offset: 0.18, dur: 3.1, vol: 0.135 * scale, attack: 0.22, filterType: 'lowpass', freqStart: 220, freqEnd: 46, q: 0.7 });
      t(48 * rand(0.88, 1.08), 28, 0.1, 2.7, 0.1, 'sine', 110);
      break;
    }
    case 'vent': {
      // Gusting storm wind sweep
      playNoiseBurst(ctx, d, { dur: 2.6, vol: 0.08 * scale, attack: 0.55, filterType: 'bandpass', freqStart: 240, freqEnd: 780, q: 2.4 });
      playNoiseBurst(ctx, d, { offset: 0.6, dur: 2.2, vol: 0.055 * scale, attack: 0.45, filterType: 'bandpass', freqStart: 690, freqEnd: 260, q: 3.0 });
      break;
    }
    case 'impact_metal': {
      // Sudden resonant metallic clang / distant iron beam strike
      const base = rand(180, 290);
      playMetallicPercussion(ctx, d, base, 0.1 * scale, 2.2);
      playNoiseBurst(ctx, d, { dur: 0.3, vol: 0.065 * scale, attack: 0.004, filterType: 'highpass', freqStart: 1050 });
      break;
    }
    case 'servo_robot': {
      // Cold heavy titanium actuator motion
      const p = rand(0.92, 1.08);
      t(165 * p, 280 * p, 0, 0.2, 0.048, 'sawtooth', 780);
      t(295 * p, 145 * p, 0.16, 0.24, 0.04, 'sawtooth', 620);
      playNoiseBurst(ctx, d, { dur: 0.35, vol: 0.028 * scale, filterType: 'bandpass', freqStart: 1600, freqEnd: 900, q: 3.5 });
      break;
    }
    case 'murmure': {
      // Subtle dual-formant unintelligible breathy air sweep panning softly across the room
      const wStart = rand(-0.65, 0.65);
      const wd1 = makePanDest(ctx, sfxBus, wStart, 0.52);
      const wd2 = makePanDest(ctx, sfxBus, -wStart * 0.6, 0.52);
      playNoiseBurst(ctx, wd1, { dur: 1.15, vol: 0.04 * scale, attack: 0.3, filterType: 'bandpass', freqStart: 540, freqEnd: 1060, q: 5.2 });
      playNoiseBurst(ctx, wd2, { offset: 0.32, dur: 1.1, vol: 0.032 * scale, attack: 0.26, filterType: 'bandpass', freqStart: 940, freqEnd: 460, q: 4.8 });
      break;
    }
    case 'impact_cine': {
      // Deep theatrical horror sub-drop boom
      t(96, 29, 0, 1.25, 0.2, 'sine', 160);
      t(65.41, 32, 0.03, 1.1, 0.11, 'sawtooth', 210);
      playNoiseBurst(ctx, d, { dur: 0.55, vol: 0.08 * scale, attack: 0.008, filterType: 'lowpass', freqStart: 580, freqEnd: 95 });
      break;
    }
    case 'batiment': {
      // Unsettling old manor settling: timber groan + hollow distant knock
      playToneNode(ctx, d, { type: 'sawtooth', freq: rand(95, 130), endFreq: rand(68, 86), dur: 0.95, vol: 0.032 * scale, attack: 0.22, filterFreq: 340, filterType: 'bandpass', q: 4 });
      playToneNode(ctx, d, { type: 'sine', freq: rand(120, 165), endFreq: 72, offset: 0.6, dur: 0.16, vol: 0.055 * scale, attack: 0.006 });
      break;
    }
    case 'vibration_meca': {
      // Low threatening mechanical hum vibration
      t(58, 52, 0, 1.6, 0.085, 'sawtooth', 220);
      t(61.5, 55.2, 0, 1.6, 0.065, 'square', 180);
      break;
    }
    case 'echo_inattendu': {
      // Rare unexpected distant house sound (knock / faint glass chime / remote scrape)
      const r = Math.random();
      if (r < 0.4) {
        playToneNode(ctx, d, { type: 'sine', freq: rand(140, 185), endFreq: 74, dur: 0.14, vol: 0.055 * scale, attack: 0.005 });
        playToneNode(ctx, d, { type: 'sine', freq: rand(135, 180), endFreq: 70, offset: 0.34, dur: 0.14, vol: 0.04 * scale, attack: 0.005 });
      } else if (r < 0.72) {
        playMetallicPercussion(ctx, d, rand(920, 1480), 0.025 * scale, 1.1);
      } else {
        playNoiseBurst(ctx, d, { dur: 0.65, vol: 0.03 * scale, attack: 0.08, filterType: 'bandpass', freqStart: 420, freqEnd: 880, q: 4.5 });
      }
      break;
    }
    case 'chapter_turn': {
      // Archival parchment page turn + muted manor bell resonance
      playNoiseBurst(ctx, d, { dur: 0.24, vol: 0.055 * scale, attack: 0.02, filterType: 'bandpass', freqStart: 1480, freqEnd: 520, q: 1.4 });
      playHorrorPiano(ctx, d, 196.0, 0.042 * scale, 2.2);
      break;
    }
    case 'clock_tick': {
      // Subtle antique grandfather clock escapement tick-tock alternating softly
      const isTock = Math.floor(Date.now() / 900) % 2 === 1;
      const base = isTock ? 560 : 720;
      playToneNode(ctx, d, { type: 'triangle', freq: base, endFreq: base * 0.68, dur: 0.032, vol: 0.032 * scale, attack: 0.002 });
      playNoiseBurst(ctx, d, { dur: 0.022, vol: 0.02 * scale, attack: 0.002, filterType: 'highpass', freqStart: 1650 });
      break;
    }
  }
}

// ==================== EVOLVING CINEMATIC HORROR SCORE ====================

const PHASE_STEP_MS: Record<Exclude<MusicPhase, 'silence'>, number> = {
  menu: 1600,
  story: 1850,
  map: 1450,
  investigation: 1300,
  minimax: 760,
  challenge: 680,
  accusation: 840,
  victory: 1500,
  defeat: 1680,
};

// Sparse dissonant pitch pools (original psychological horror voicings)
const MENU_PIANO = [196.0, 207.65, 293.66, 311.13, 220.0, 146.83];
const STORY_CHORDS = [
  [110.0, 164.81, 207.65, 261.63], // Am(maj7) lament
  [87.31, 130.81, 164.81, 207.65], // Fmaj7#5 brooding
  [98.0, 146.83, 174.61, 220.0],   // Dm/G
  [82.41, 123.47, 155.56, 196.0],  // E7 dark resolve
];
const STORY_PIANO = [329.63, 311.13, 293.66, 261.63, 246.94, 220.0, 196.0];
const MAP_PIANO = [146.83, 207.65, 220.0, 293.66, 311.13, 415.3];
const INV_PIANO = [110.0, 116.54, 155.56, 164.81, 233.08, 293.66];
const MINIMAX_NOTES = [110.0, 155.56, 146.83, 207.65, 103.83, 138.59, 196.0, 116.54];
const VICTORY_CHORDS = [
  [146.83, 220.0, 261.63, 329.63],
  [130.81, 196.0, 246.94, 329.63],
  [146.83, 220.0, 293.66, 369.99], // dark satisfying Picardy D major
];
const DEFEAT_CLUSTERS = [
  [65.41, 69.3, 92.5, 130.81],
  [55.0, 58.27, 82.41, 116.54],
];

function stopMusicLoop(): void {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}

function tickMusic(): void {
  if (currentPhase === 'silence' || settings.muted || settings.musicVolume <= 0 || settings.masterVolume <= 0) {
    return;
  }
  const ctx = ensureCtx(false);
  if (!ctx || !musicBus || ctx.state !== 'running') return;

  const step = musicStep++;
  const intensity = computeEffectiveIntensity();
  const aiShift = tensionAiAdvantage && currentPhase !== 'victory' ? 0.94387 : 1.0;

  switch (currentPhase) {
    case 'menu': {
      // Sparse eerie piano echoing across a dark hall + slow string breaths + rare reversed swell
      if (step % 4 === 0) {
        playDarkStrings(ctx, musicBus, [92.5 * aiShift, 138.59 * aiShift, 146.83 * aiShift], 0.14, 6.2, 420);
      }
      if (step % 3 === 1 || Math.random() < 0.25) {
        const note = pick(MENU_PIANO) * aiShift;
        const pDest = makePanDest(ctx, musicBus, rand(-0.65, 0.65), 0.55);
        playHorrorPiano(ctx, pDest, note, rand(0.08, 0.13), 4.0);
      }
      if (step % 7 === 5) {
        playReversedSwell(ctx, musicBus, 185 * aiShift, 0.055, 2.5);
      }
      if (step % 9 === 3) {
        playMetallicPercussion(ctx, makePanDest(ctx, musicBus, rand(-0.7, 0.7), 0.5), rand(220, 380), 0.04, 2.1);
      }
      break;
    }

    case 'story': {
      // Slow emotional dark cinematic lament
      if (step % 4 === 0) {
        const chord = STORY_CHORDS[Math.floor(step / 4) % STORY_CHORDS.length];
        playDarkStrings(ctx, musicBus, chord, 0.18, 6.8, 520);
      }
      if (step % 2 === 0 || Math.random() < 0.35) {
        const note = STORY_PIANO[(step + Math.floor(Math.random() * 2)) % STORY_PIANO.length];
        playHorrorPiano(ctx, makePanDest(ctx, musicBus, rand(-0.4, 0.4), 0.55), note, 0.11, 3.8);
      }
      break;
    }

    case 'map': {
      // Mysterious investigative atmosphere: sparse deep notes + faint sonar-like metallic pulse
      if (step % 4 === 0) {
        playDarkStrings(ctx, musicBus, [98.0 * aiShift, 146.83 * aiShift, 155.56 * aiShift], 0.13, 5.8, 390);
      }
      if (step % 2 === 1) {
        const pDest = makePanDest(ctx, musicBus, rand(-0.6, 0.6), 0.48);
        playToneNode(ctx, pDest, { type: 'sine', freq: 587.33 * aiShift, dur: 0.45, vol: 0.032, attack: 0.02 });
      }
      if (step % 3 === 0 || (tensionAiAdvantage && step % 2 === 0)) {
        const pDest = makePanDest(ctx, musicBus, rand(-0.55, 0.55), 0.55);
        playHorrorPiano(ctx, pDest, pick(MAP_PIANO) * aiShift, 0.095, 3.3);
      }
      if (step % 8 === 6) {
        playReversedSwell(ctx, musicBus, 146.83 * aiShift, 0.05, 2.2);
      }
      break;
    }

    case 'investigation': {
      // Subtle psychological suspense thickening with progress & AI advantage
      if (step % 4 === 0) {
        const chord = tensionAiAdvantage
          ? [82.41, 116.54, 155.56] // heavier tritone cluster under AI lead
          : [87.31, 130.81, 164.81];
        playDarkStrings(ctx, musicBus, chord, 0.14 + intensity * 0.08, 5.4, 380 + intensity * 240);
      }
      if (Math.random() < 0.48 + intensity * 0.28) {
        const pDest = makePanDest(ctx, musicBus, rand(-0.7, 0.7), 0.55);
        playHorrorPiano(ctx, pDest, pick(INV_PIANO) * aiShift, 0.08 + intensity * 0.04, 3.2);
      }
      if (step % 5 === 2 && (intensity > 0.42 || tensionAiAdvantage)) {
        playHeartbeat(ctx, musicBus, 0.11 + intensity * 0.08);
      }
      if (step % 6 === 4) {
        playMetallicPercussion(ctx, makePanDest(ctx, musicBus, rand(-0.8, 0.8), 0.45), rand(190, 410), 0.038 + intensity * 0.03, 1.9);
      }
      break;
    }

    case 'minimax': {
      // Cold, calculated, disturbing mechanical electronic soundtrack
      const f = MINIMAX_NOTES[step % MINIMAX_NOTES.length] * aiShift;
      const pDest = makePanDest(ctx, musicBus, step % 2 === 0 ? -0.42 : 0.42, 0.28);
      playToneNode(ctx, pDest, {
        type: 'square',
        freq: f * 2,
        detune: step % 3 === 0 ? -12 : 9,
        dur: 0.28,
        vol: 0.042,
        attack: 0.008,
        filterFreq: 980,
      });
      if (step % 2 === 0) {
        playToneNode(ctx, musicBus, {
          type: 'sawtooth',
          freq: f * 0.5,
          dur: 0.62,
          vol: 0.095,
          attack: 0.02,
          filterFreq: 320,
        });
      }
      if (step % 4 === 1) {
        playMetallicPercussion(ctx, makePanDest(ctx, musicBus, rand(-0.65, 0.65), 0.4), f * 3, 0.042, 0.9);
      }
      if (step % 8 === 7) {
        playReversedSwell(ctx, musicBus, f * 2, 0.06, 1.4);
      }
      break;
    }

    case 'challenge': {
      // Gradually increasing tension with heartbeat, dissonant strings & metallic hits
      playHeartbeat(ctx, musicBus, 0.14 + intensity * 0.1);
      if (step % 4 === 0) {
        playDarkStrings(
          ctx,
          musicBus,
          [77.78 * aiShift, 110.0 * aiShift, 146.83 * aiShift, 155.56 * aiShift],
          0.16 + intensity * 0.1,
          3.4,
          460 + intensity * 380
        );
      }
      if (step % 2 === 1) {
        playMetallicPercussion(
          ctx,
          makePanDest(ctx, musicBus, rand(-0.7, 0.7), 0.38),
          rand(180, 440),
          0.055 + intensity * 0.035,
          1.1
        );
      }
      if (step % 3 === 0) {
        playHorrorPiano(ctx, makePanDest(ctx, musicBus, rand(-0.5, 0.5), 0.45), pick([155.56, 146.83, 220.0, 207.65]), 0.09 + intensity * 0.04, 2.2);
      }
      break;
    }

    case 'accusation': {
      // Intense cinematic suspense WITH dramatic silence pauses every 8 beats
      const cycle = step % 8;
      if (cycle === 5 || cycle === 6) {
        // Dramatic sudden drop: hollow silence punctuated only by a single icy tick
        if (cycle === 5) {
          playMetallicPercussion(ctx, musicBus, 920, 0.03, 0.45);
        }
        return;
      }
      playHeartbeat(ctx, musicBus, cycle === 7 ? 0.24 : 0.16);
      if (cycle === 0) {
        playDarkStrings(ctx, musicBus, [73.42, 103.83, 146.83, 155.56], 0.22, 4.1, 560);
      }
      if (cycle === 4) {
        playReversedSwell(ctx, musicBus, 220, 0.095, 1.35);
      }
      if (cycle === 7) {
        playHorrorPiano(ctx, musicBus, 110, 0.14, 3.2);
        playSound('impact_cine', { pan: 0, volumeScale: 0.72 });
      }
      break;
    }

    case 'victory': {
      // Dark, solemn, deeply satisfying resolution
      if (step % 4 === 0) {
        const idx = Math.min(VICTORY_CHORDS.length - 1, Math.floor(step / 4));
        playDarkStrings(ctx, musicBus, VICTORY_CHORDS[idx], 0.2, 6.2, 760);
      }
      if (step % 2 === 0 && step < 12) {
        playHorrorPiano(ctx, musicBus, [293.66, 329.63, 369.99, 440, 587.33][step / 2 % 5 | 0], 0.1, 3.6);
      }
      break;
    }

    case 'defeat': {
      // Unsettling, heavy, crushing cinematic finale
      if (step % 4 === 0) {
        playDarkStrings(ctx, musicBus, DEFEAT_CLUSTERS[Math.floor(step / 4) % DEFEAT_CLUSTERS.length], 0.22, 6.6, 320);
      }
      if (step % 3 === 0) {
        playHorrorPiano(ctx, makePanDest(ctx, musicBus, rand(-0.4, 0.4), 0.6), pick([98.0, 92.5, 65.41, 69.3]), 0.13, 4.4);
      }
      if (step === 1 || step === 5) {
        playMetallicPercussion(ctx, musicBus, 112, 0.075, 2.8);
      }
      break;
    }
  }
}

function startMusicLoop(): void {
  stopMusicLoop();
  if (currentPhase === 'silence') return;
  const stepMs = PHASE_STEP_MS[currentPhase];
  tickMusic();
  musicTimer = window.setInterval(tickMusic, stepMs);
}

export function setMusicPhase(phase: MusicPhase): void {
  if (phase === currentPhase) return;
  currentPhase = phase;
  phaseEnteredAt = Date.now();
  musicStep = 0;

  // Smooth fade-out then fade-in transition between musical phases
  const ctx = ensureCtx(false);
  if (ctx && musicBus && ctx.state === 'running') {
    musicBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.18);
    window.setTimeout(() => {
      stopMusicLoop();
      if (currentPhase !== 'silence' && ctx.state === 'running') {
        startMusicLoop();
        applyGainValues();
      }
    }, 220);
  } else {
    stopMusicLoop();
  }
  ensureDroneRig();
  ensureAmbienceBed();
  applyGainValues();
}

// ==================== TERRIFYING DEEP FRENCH ROBOTIC SPEECH QUEUE ====================

let activeVoiceLang = 'fr-FR';

export function setVoiceLanguage(langTag: string): void {
  activeVoiceLang = langTag || 'fr-FR';
}

export function stopAllAudio(): void {
  stopMnemosyneVoice();
  setMusicPhase('silence');
  if (envEventTimer !== null) {
    window.clearTimeout(envEventTimer);
    envEventTimer = null;
  }
  stopMusicLoop();
  if (audioCtx && audioCtx.state === 'running') {
    try {
      audioCtx.suspend().catch(() => {});
    } catch {
      // ignore
    }
  }
}

export interface VoiceStatusInfo {
  available: boolean;
  voiceFoundForLang: boolean;
  exactLangMatch: boolean;
  isGenericFallback: boolean;
  matchedVoiceLang: string | null;
  voiceName: string | null;
  requestedLang: string;
  frenchVoiceName: string | null;
}

export function getVoiceStatus(): VoiceStatusInfo {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return {
      available: false,
      voiceFoundForLang: false,
      exactLangMatch: false,
      isGenericFallback: false,
      matchedVoiceLang: null,
      voiceName: null,
      requestedLang: activeVoiceLang,
      frenchVoiceName: null,
    };
  }
  const voices = window.speechSynthesis.getVoices();
  const v = selectBestFrenchVoice(voices);
  const exact = Boolean(v && v.lang.toLowerCase() === activeVoiceLang.toLowerCase());
  const genericFallback = Boolean(v && !exact);
  return {
    available: true,
    voiceFoundForLang: Boolean(v),
    exactLangMatch: exact,
    isGenericFallback: genericFallback,
    matchedVoiceLang: v ? v.lang : null,
    voiceName: v ? v.name : null,
    requestedLang: activeVoiceLang,
    frenchVoiceName: v ? v.name : null,
  };
}

/** Prefer deeper, colder voices matching the active game language when supported. */
function selectBestFrenchVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const exactMatches = voices.filter((v) => v.lang.toLowerCase() === activeVoiceLang.toLowerCase());
  const prefix = activeVoiceLang.slice(0, 2).toLowerCase();
  const matching =
    exactMatches.length > 0
      ? exactMatches
      : voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (matching.length === 0) return undefined;
  const preferredDeep = matching.find((v) =>
    /thomas|henri|paul|nicolas|bernard|alain|daniel|george|maged|tarik|male|google français/i.test(v.name)
  );
  if (preferredDeep) return preferredDeep;
  return matching[0];
}

export function stopMnemosyneVoice(): void {
  speechQueue = [];
  activeSegments = [];
  speechProcessing = false;
  if (speechResumeTimer !== null) {
    window.clearTimeout(speechResumeTimer);
    speechResumeTimer = null;
  }
  if (activeSpeakTimer !== null) {
    window.clearTimeout(activeSpeakTimer);
    activeSpeakTimer = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  notifySpeaking(false);
}

function intensityParams(
  intensity: VoiceIntensity
): { pitch: number; rate: number; pauseMs: number; prelude: SoundId } {
  switch (intensity) {
    case 'alert':
      return { pitch: 0.56, rate: 0.84, pauseMs: 420, prelude: 'impact_metal' };
    case 'dominant':
      return { pitch: 0.52, rate: 0.78, pauseMs: 520, prelude: 'vibration_meca' };
    case 'verdict':
      return { pitch: 0.48, rate: 0.74, pauseMs: 650, prelude: 'impact_cine' };
    case 'defeat':
      return { pitch: 0.45, rate: 0.72, pauseMs: 680, prelude: 'impact_cine' };
    case 'victory':
      return { pitch: 0.62, rate: 0.8, pauseMs: 500, prelude: 'servo_robot' };
    case 'calm':
    default:
      return { pitch: 0.58, rate: 0.82, pauseMs: 380, prelude: 'servo_robot' };
  }
}

/** Splits French lines on sentence boundaries for deliberate dramatic pauses. */
export function buildDramaticSegments(text: string, intensity: VoiceIntensity): QueuedSegment[] {
  const p = intensityParams(intensity);
  const parts = text
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return [];
  return parts.map((part, idx) => ({
    text: part,
    pitch: idx === parts.length - 1 ? Math.max(0.42, p.pitch - 0.04) : p.pitch,
    rate: idx === parts.length - 1 ? Math.max(0.68, p.rate - 0.04) : p.rate,
    pauseAfterMs: idx < parts.length - 1 ? p.pauseMs : 280,
    volumeScale: idx === 0 ? 1.0 : 0.96,
  }));
}

function speakNextSegment(): void {
  if (settings.muted || !settings.voiceEnabled || settings.masterVolume <= 0 || settings.voiceVolume <= 0) {
    stopMnemosyneVoice();
    return;
  }

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    activeSegments = [];
    speechQueue = [];
    speechProcessing = false;
    notifySpeaking(false);
    return;
  }

  if (activeSegments.length === 0) {
    // Move to next queued utterance
    const next = speechQueue.shift();
    if (!next) {
      speechProcessing = false;
      notifySpeaking(false);
      return;
    }
    activeSegments = [...next.segments];
    const p = intensityParams(next.intensity);
    playSound(p.prelude, { pan: 0, volumeScale: 0.9 });
    // Slight deliberate breath/silence after the deep metallic prelude
    activeSpeakTimer = window.setTimeout(speakNextSegment, 280);
    return;
  }

  const seg = activeSegments.shift()!;

  try {
    const synth = window.speechSynthesis;
    const utter = new SpeechSynthesisUtterance(seg.text);
    const frVoice = selectBestFrenchVoice(synth.getVoices());
    if (frVoice) utter.voice = frVoice;
    utter.lang = frVoice?.lang || activeVoiceLang;
    utter.pitch = seg.pitch;
    utter.rate = seg.rate;
    utter.volume = clamp01(settings.masterVolume * settings.voiceVolume * seg.volumeScale);

    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      notifySpeaking(false);
      speechResumeTimer = window.setTimeout(() => {
        speakNextSegment();
      }, seg.pauseAfterMs);
    };

    utter.onstart = () => notifySpeaking(true);
    utter.onend = done;
    utter.onerror = done;
    synth.speak(utter);
  } catch {
    activeSegments = [];
    speechProcessing = false;
    notifySpeaking(false);
  }
}

function processSpeechQueue(): void {
  if (speechProcessing || speechQueue.length === 0) return;
  speechProcessing = true;
  speakNextSegment();
}

export function speakMnemosyne(
  text: string,
  priorityOrOpts: 'normal' | 'high' | SpeakOptions = 'normal'
): boolean {
  const clean = text.trim();
  if (!clean) return false;
  if (settings.muted || !settings.voiceEnabled || settings.masterVolume <= 0 || settings.voiceVolume <= 0) {
    return false;
  }

  const opts: SpeakOptions =
    typeof priorityOrOpts === 'string' ? { priority: priorityOrOpts } : priorityOrOpts;
  const priority = opts.priority ?? 'normal';
  const intensity = opts.intensity ?? (priority === 'high' ? 'alert' : 'calm');

  // Deduplicate identical consecutive lines inside a 4s window
  const now = Date.now();
  if (clean === lastQueuedText && now - lastQueuedAt < 4000) {
    return false;
  }
  lastQueuedText = clean;
  lastQueuedAt = now;

  const segments = buildDramaticSegments(clean, intensity);
  if (segments.length === 0) return false;

  if (priority === 'high') {
    stopMnemosyneVoice();
    speechQueue.push({ rawText: clean, priority, intensity, segments });
    processSpeechQueue();
    return true;
  }

  if (speechQueue.length >= 2) {
    speechQueue.shift();
  }
  speechQueue.push({ rawText: clean, priority, intensity, segments });
  processSpeechQueue();
  return true;
}
