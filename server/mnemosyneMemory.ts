import type { MnemosynePersonality, SuspectId } from '../src/types.ts';

export type PlayerActionType =
  | 'interrogate'
  | 'analyze_clue'
  | 'analyze_transcripts'
  | 'trap_discovered'
  | 'trap_triggered'
  | 'false_lead_accepted'
  | 'false_lead_exposed'
  | 'challenge_solved'
  | 'challenge_failed';

export interface MnemosyneDecisionLogEntry {
  eventId: string;
  action: string;
  personality: MnemosynePersonality;
  plannerScore: number;
  nodesEvaluated: number;
  timestampMs: number;
}

export interface PlayerBehaviorProfile {
  totalActions: number;
  interrogationsCount: number;
  clueAnalysesCount: number;
  transcriptAnalysesCount: number;
  avgActionIntervalMs: number;
  preferredMethod: 'interrogate' | 'forensics' | 'balanced';
  mostQuestionedSuspect: SuspectId | null;
  trapsEncountered: number;
  trapsDiscovered: number;
  trapsTriggered: number;
  falseLeadsPresented: number;
  falseLeadsAccepted: number;
  falseLeadsExposed: number;
  challengesPresented: number;
  challengesSolved: number;
  challengesFailed: number;
}

/**
 * In-session opponent memory and player behavior profiler.
 * Stores ONLY public observable actions and event IDs — zero hidden case data.
 */
export class MnemosyneMemory {
  private readonly actionTimestampsMs: number[] = [];
  private readonly suspectCounts: Record<SuspectId, number> = {
    adam: 0,
    sarah: 0,
    youssef: 0,
    lina: 0,
    daniel: 0,
  };
  private readonly usedTemplateIds = new Set<string>();
  private readonly resolvedEventIds = new Set<string>();
  private readonly decisionLog: MnemosyneDecisionLogEntry[] = [];

  private interrogationsCount = 0;
  private clueAnalysesCount = 0;
  private transcriptAnalysesCount = 0;
  private trapsEncountered = 0;
  private trapsDiscovered = 0;
  private trapsTriggered = 0;
  private falseLeadsPresented = 0;
  private falseLeadsAccepted = 0;
  private falseLeadsExposed = 0;
  private challengesPresented = 0;
  private challengesSolved = 0;
  private challengesFailed = 0;
  private lastEventTimestampMs = 0;
  private actionsSinceLastEvent = 0;

  public recordPlayerAction(
    type: PlayerActionType,
    nowMs: number = Date.now(),
    suspectId?: SuspectId
  ): void {
    this.actionTimestampsMs.push(nowMs);
    if (this.actionTimestampsMs.length > 40) {
      this.actionTimestampsMs.shift();
    }

    switch (type) {
      case 'interrogate':
        this.interrogationsCount += 1;
        this.actionsSinceLastEvent += 1;
        if (suspectId) this.suspectCounts[suspectId] += 1;
        break;
      case 'analyze_clue':
        this.clueAnalysesCount += 1;
        this.actionsSinceLastEvent += 1;
        break;
      case 'analyze_transcripts':
        this.transcriptAnalysesCount += 1;
        this.actionsSinceLastEvent += 1;
        break;
      case 'trap_discovered':
        this.trapsDiscovered += 1;
        break;
      case 'trap_triggered':
        this.trapsTriggered += 1;
        break;
      case 'false_lead_accepted':
        this.falseLeadsAccepted += 1;
        break;
      case 'false_lead_exposed':
        this.falseLeadsExposed += 1;
        break;
      case 'challenge_solved':
        this.challengesSolved += 1;
        break;
      case 'challenge_failed':
        this.challengesFailed += 1;
        break;
    }
  }

  public recordEventDispatched(params: {
    eventId: string;
    templateId: string;
    kind: 'trap' | 'false_lead' | 'challenge';
    actionName: string;
    personality: MnemosynePersonality;
    plannerScore: number;
    nodesEvaluated: number;
    nowMs?: number;
  }): void {
    const nowMs = params.nowMs ?? Date.now();
    this.usedTemplateIds.add(params.templateId);
    this.lastEventTimestampMs = nowMs;
    this.actionsSinceLastEvent = 0;

    if (params.kind === 'trap') this.trapsEncountered += 1;
    if (params.kind === 'false_lead') this.falseLeadsPresented += 1;
    if (params.kind === 'challenge') this.challengesPresented += 1;

    this.decisionLog.push({
      eventId: params.eventId,
      action: params.actionName,
      personality: params.personality,
      plannerScore: params.plannerScore,
      nodesEvaluated: params.nodesEvaluated,
      timestampMs: nowMs,
    });
  }

  public markEventResolved(eventId: string): boolean {
    if (this.resolvedEventIds.has(eventId)) return false;
    this.resolvedEventIds.add(eventId);
    return true;
  }

  public hasUsedTemplate(templateId: string): boolean {
    return this.usedTemplateIds.has(templateId);
  }

  public isEventResolved(eventId: string): boolean {
    return this.resolvedEventIds.has(eventId);
  }

  public getCounts(): { traps: number; falseLeads: number; challenges: number } {
    return {
      traps: this.trapsEncountered,
      falseLeads: this.falseLeadsPresented,
      challenges: this.challengesPresented,
    };
  }

  public getLastEventTimestampMs(): number {
    return this.lastEventTimestampMs;
  }

  public getActionsSinceLastEvent(): number {
    return this.actionsSinceLastEvent;
  }

  public getDecisionLog(): readonly MnemosyneDecisionLogEntry[] {
    return this.decisionLog.map((e) => ({ ...e }));
  }

  public getProfile(): PlayerBehaviorProfile {
    const totalActions =
      this.interrogationsCount + this.clueAnalysesCount + this.transcriptAnalysesCount;
    const forensicActions = this.clueAnalysesCount + this.transcriptAnalysesCount;

    let avgActionIntervalMs = 20_000;
    if (this.actionTimestampsMs.length >= 2) {
      let sum = 0;
      for (let i = 1; i < this.actionTimestampsMs.length; i++) {
        sum += Math.max(0, this.actionTimestampsMs[i] - this.actionTimestampsMs[i - 1]);
      }
      avgActionIntervalMs = Math.round(sum / (this.actionTimestampsMs.length - 1));
    }

    const preferredMethod: PlayerBehaviorProfile['preferredMethod'] =
      this.interrogationsCount > forensicActions + 1
        ? 'interrogate'
        : forensicActions > this.interrogationsCount + 1
        ? 'forensics'
        : 'balanced';

    let mostQuestionedSuspect: SuspectId | null = null;
    let maxQ = 0;
    for (const [id, count] of Object.entries(this.suspectCounts) as Array<[SuspectId, number]>) {
      if (count > maxQ) {
        maxQ = count;
        mostQuestionedSuspect = id;
      }
    }

    return {
      totalActions,
      interrogationsCount: this.interrogationsCount,
      clueAnalysesCount: this.clueAnalysesCount,
      transcriptAnalysesCount: this.transcriptAnalysesCount,
      avgActionIntervalMs,
      preferredMethod,
      mostQuestionedSuspect,
      trapsEncountered: this.trapsEncountered,
      trapsDiscovered: this.trapsDiscovered,
      trapsTriggered: this.trapsTriggered,
      falseLeadsPresented: this.falseLeadsPresented,
      falseLeadsAccepted: this.falseLeadsAccepted,
      falseLeadsExposed: this.falseLeadsExposed,
      challengesPresented: this.challengesPresented,
      challengesSolved: this.challengesSolved,
      challengesFailed: this.challengesFailed,
    };
  }
}
