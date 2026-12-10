import type { IssueTicket } from "../validations/ticket.schema";

export interface LineDispatchResult {
  dispatchedViaApi: boolean;
  previewMessage: string;
}

export class LineMessagingService {
  private get channelAccessToken(): string {
    return process.env.LINE_CHANNEL_ACCESS_TOKEN ?? "";
  }

  private get adminTargetId(): string {
    return process.env.LINE_ADMIN_TARGET_ID ?? "";
  }

  private async pushTextMessage(to: string, text: string): Promise<boolean> {
    try {
      const response = await fetch("https://api.line.me/v2/bot/message/push", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.channelAccessToken}`,
        },
        body: JSON.stringify({
          to,
          messages: [{ type: "text", text }],
        }),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async sendIssueCreatedAlert(ticket: IssueTicket): Promise<LineDispatchResult> {
    if (!this.channelAccessToken || !this.adminTargetId) {
      return {
        dispatchedViaApi: false,
        previewMessage: ticket.lineNotificationPreview,
      };
    }

    const ok = await this.pushTextMessage(
      this.adminTargetId,
      ticket.lineNotificationPreview
    );
    return {
      dispatchedViaApi: ok,
      previewMessage: ticket.lineNotificationPreview,
    };
  }

  async sendTicketResolvedReply(ticket: IssueTicket): Promise<LineDispatchResult> {
    const replyText = `✅ [LINE ilifecharge] เคส #${ticket.id} (ตู้ ${
      ticket.chargerId
    }) ได้รับการแก้ไขเรียบร้อยแล้ว: "${
      ticket.resolutionNote ?? "พร้อมให้บริการตามปกติ"
    }"`;

    const hasRealUserId =
      Boolean(ticket.lineUserId) && !ticket.lineUserId.startsWith("U-LINE-");
    const targetUserId = hasRealUserId
      ? ticket.lineUserId
      : this.adminTargetId;

    if (!this.channelAccessToken || !targetUserId) {
      return { dispatchedViaApi: false, previewMessage: replyText };
    }

    const ok = await this.pushTextMessage(targetUserId, replyText);
    return { dispatchedViaApi: ok, previewMessage: replyText };
  }

  async replyTextMessage(replyToken: string, text: string): Promise<boolean> {
    if (!this.channelAccessToken || !replyToken) {
      return false;
    }

    try {
      const response = await fetch(
        "https://api.line.me/v2/bot/message/reply",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${this.channelAccessToken}`,
          },
          body: JSON.stringify({
            replyToken,
            messages: [{ type: "text", text }],
          }),
        }
      );
      return response.ok;
    } catch {
      return false;
    }
  }

  async getUserDisplayName(userId: string): Promise<string> {
    const fallback = "ลูกค้า LINE";
    if (!this.channelAccessToken || !userId) {
      return fallback;
    }

    try {
      const response = await fetch(
        `https://api.line.me/v2/bot/profile/${encodeURIComponent(userId)}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${this.channelAccessToken}`,
          },
        }
      );
      if (!response.ok) {
        return fallback;
      }
      const data = (await response.json()) as { displayName?: unknown };
      return typeof data.displayName === "string" &&
        data.displayName.trim().length > 0
        ? data.displayName.trim()
        : fallback;
    } catch {
      return fallback;
    }
  }
}

export const lineMessagingService = new LineMessagingService();
