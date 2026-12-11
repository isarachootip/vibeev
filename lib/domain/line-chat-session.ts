export interface PendingLineIssueDraft {
  chargerId?: string;
  connectorId?: string;
  description?: string;
  updatedAtMs: number;
}

const DEFAULT_TTL_MS = 10 * 60 * 1000; // 10 minutes

export class LineChatSessionStore {
  private readonly drafts = new Map<string, PendingLineIssueDraft>();

  constructor(private readonly ttlMs: number = DEFAULT_TTL_MS) {}

  get(userId: string, nowMs: number = Date.now()): PendingLineIssueDraft | null {
    const draft = this.drafts.get(userId);
    if (!draft) return null;
    if (nowMs - draft.updatedAtMs > this.ttlMs) {
      this.drafts.delete(userId);
      return null;
    }
    return draft;
  }

  set(
    userId: string,
    draft: Omit<PendingLineIssueDraft, "updatedAtMs">,
    nowMs: number = Date.now()
  ): void {
    this.drafts.set(userId, { ...draft, updatedAtMs: nowMs });
  }

  clear(userId: string): void {
    this.drafts.delete(userId);
  }
}

export const lineChatSessionStore = new LineChatSessionStore();
