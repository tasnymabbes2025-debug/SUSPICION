export const GAME_DURATION_MS = 10 * 60 * 1000; // 10:00 strictly

export const ACTION_TIME_COSTS_MS = Object.freeze({
  interrogate: 15_000,
  analyzeTranscripts: 20_000,
  analyzeClue: 10_000,
});

export interface TimerSnapshot {
  durationMs: number;
  elapsedMs: number;
  remainingMs: number;
  paused: boolean;
  expired: boolean;
  formattedRemaining: string;
  formattedElapsed: string;
  serverNowMs: number;
}

export function formatDurationMs(ms: number): string {
  const clamped = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export class GameTimer {
  public readonly durationMs: number;
  private readonly startedAtMs: number;
  private pausedAtMs: number | null = null;
  private pausedTotalMs = 0;
  private penaltyMs = 0;
  private frozenRemainingMs: number | null = null;
  private expired = false;

  constructor(durationMs: number = GAME_DURATION_MS, nowMs: number = Date.now()) {
    this.durationMs = durationMs;
    this.startedAtMs = nowMs;
  }

  public getElapsedMs(nowMs: number = Date.now()): number {
    if (this.frozenRemainingMs !== null) {
      return Math.max(0, Math.min(this.durationMs, this.durationMs - this.frozenRemainingMs));
    }
    const effectiveNow = this.pausedAtMs !== null ? this.pausedAtMs : nowMs;
    const rawElapsed = effectiveNow - this.startedAtMs - this.pausedTotalMs + this.penaltyMs;
    return Math.max(0, Math.min(this.durationMs, rawElapsed));
  }

  public getRemainingMs(nowMs: number = Date.now()): number {
    if (this.frozenRemainingMs !== null) {
      return this.frozenRemainingMs;
    }
    const remaining = Math.max(0, this.durationMs - this.getElapsedMs(nowMs));
    if (remaining <= 0) {
      this.expired = true;
      this.frozenRemainingMs = 0;
      return 0;
    }
    return remaining;
  }

  public isExpired(nowMs: number = Date.now()): boolean {
    if (this.expired) return true;
    return this.getRemainingMs(nowMs) <= 0;
  }

  public isPaused(): boolean {
    return this.pausedAtMs !== null;
  }

  public applyTimeCost(costMs: number, nowMs: number = Date.now()): number {
    if (costMs <= 0 || this.frozenRemainingMs !== null) {
      return this.getRemainingMs(nowMs);
    }
    this.penaltyMs += costMs;
    return this.getRemainingMs(nowMs);
  }

  public pause(nowMs: number = Date.now()): void {
    if (this.pausedAtMs !== null || this.frozenRemainingMs !== null || this.isExpired(nowMs)) return;
    this.pausedAtMs = nowMs;
  }

  public resume(nowMs: number = Date.now()): void {
    if (this.pausedAtMs === null) return;
    this.pausedTotalMs += Math.max(0, nowMs - this.pausedAtMs);
    this.pausedAtMs = null;
  }

  public stop(nowMs: number = Date.now()): number {
    const remaining = this.getRemainingMs(nowMs);
    this.pausedAtMs = null;
    this.frozenRemainingMs = remaining;
    if (remaining <= 0) {
      this.expired = true;
    }
    return remaining;
  }

  public snapshot(nowMs: number = Date.now()): TimerSnapshot {
    const remainingMs = this.getRemainingMs(nowMs);
    const elapsedMs = this.getElapsedMs(nowMs);
    return {
      durationMs: this.durationMs,
      elapsedMs,
      remainingMs,
      paused: this.isPaused(),
      expired: this.expired,
      formattedRemaining: formatDurationMs(remainingMs),
      formattedElapsed: formatDurationMs(elapsedMs),
      serverNowMs: nowMs,
    };
  }
}
