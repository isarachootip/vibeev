import { NextResponse } from "next/server";
import { LineWebhookPayloadSchema } from "@/lib/validations/line-webhook.schema";
import {
  buildAskIssueDetailReplyText,
  buildAskStationReplyText,
  buildTicketCreatedReplyText,
  buildWelcomeReplyText,
  classifyIssueCategoryFromText,
  parseLineIssueMessage,
  verifyLineSignature,
} from "@/lib/domain/line-webhook";
import { lineChatSessionStore } from "@/lib/domain/line-chat-session";
import { chargerService } from "@/lib/services/charger.service";
import {
  lineMessagingService,
  type LineQuickReplyOption,
} from "@/lib/services/line-messaging.service";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const COMMON_ISSUE_QUICK_REPLIES: LineQuickReplyOption[] = [
  { label: "หัวชาร์จล็อก", text: "หัวชาร์จล็อก ถอดไม่ออก" },
  { label: "ไฟไม่เข้า", text: "ชำระเงินแล้วไฟไม่เข้า" },
  { label: "ปัญหาชำระเงิน", text: "มีปัญหาการชำระเงิน / ใบเสร็จ" },
  { label: "สาย/ตู้ชำรุด", text: "พบหัวชาร์จหรือสายชาร์จชำรุด" },
];

function resolveSupportUrl(request: Request): string {
  try {
    return `${new URL(request.url).origin}/support`;
  } catch {
    return "https://ev.tamadee.online/support";
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    success: true,
    service: "ilifecharge-line-webhook",
  });
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const rawBody = await request.text();
    const channelSecret = process.env.LINE_CHANNEL_SECRET ?? "";
    const signature = request.headers.get("x-line-signature");

    if (channelSecret) {
      if (!verifyLineSignature(rawBody, signature, channelSecret)) {
        return NextResponse.json(
          { success: false, error: "Invalid LINE signature" },
          { status: 401 }
        );
      }
    } else {
      console.warn(
        "[LINE Webhook] LINE_CHANNEL_SECRET is not set; skipping signature verification."
      );
    }

    let rawJson: unknown;
    try {
      rawJson = rawBody.length > 0 ? JSON.parse(rawBody) : { events: [] };
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload" },
        { status: 400 }
      );
    }

    const parsed = LineWebhookPayloadSchema.safeParse(rawJson);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid LINE webhook payload" },
        { status: 400 }
      );
    }

    const { events } = parsed.data;
    if (events.length === 0) {
      return NextResponse.json({ success: true, verified: true });
    }

    const supportUrl = resolveSupportUrl(request);
    const stations = chargerService.getStationsAndSessions().stations;
    const stationIds = stations.map((s) => s.id);
    const stationQuickReplies: LineQuickReplyOption[] = stations.map((s) => ({
      label: s.id,
      text: s.id,
    }));

    for (const event of events) {
      if (event.type === "follow" && event.replyToken) {
        await lineMessagingService.replyTextMessage(
          event.replyToken,
          buildWelcomeReplyText(supportUrl),
          stationQuickReplies
        );
        continue;
      }

      if (
        event.type !== "message" ||
        event.message?.type !== "text" ||
        typeof event.message.text !== "string" ||
        !event.source?.userId
      ) {
        continue;
      }

      const userId = event.source.userId;
      const issue = parseLineIssueMessage(event.message.text, stationIds);
      const pending = lineChatSessionStore.get(userId);

      const resolvedChargerId = issue.chargerId ?? pending?.chargerId ?? null;
      const resolvedConnectorId = issue.connectorId ?? pending?.connectorId;
      const resolvedDescription = issue.hasMeaningfulDetail
        ? issue.description
        : pending?.description ?? "";

      if (!resolvedChargerId) {
        if (issue.hasMeaningfulDetail) {
          lineChatSessionStore.set(userId, {
            description: issue.description,
            connectorId: resolvedConnectorId,
          });
        }
        if (event.replyToken) {
          await lineMessagingService.replyTextMessage(
            event.replyToken,
            buildAskStationReplyText(stations, supportUrl),
            stationQuickReplies
          );
        }
        continue;
      }

      if (!resolvedDescription) {
        const matchedStation = stations.find((s) => s.id === resolvedChargerId);
        lineChatSessionStore.set(userId, {
          chargerId: resolvedChargerId,
          connectorId: resolvedConnectorId,
        });
        if (event.replyToken && matchedStation) {
          await lineMessagingService.replyTextMessage(
            event.replyToken,
            buildAskIssueDetailReplyText(matchedStation),
            COMMON_ISSUE_QUICK_REPLIES
          );
        }
        continue;
      }

      lineChatSessionStore.clear(userId);
      const displayName = await lineMessagingService.getUserDisplayName(userId);
      const result = await chargerService.reportIssueTicket({
        chargerId: resolvedChargerId,
        connectorId: resolvedConnectorId,
        category: classifyIssueCategoryFromText(resolvedDescription),
        description: resolvedDescription,
        lineUserId: userId,
        lineDisplayName: `${displayName} (LINE Chat)`,
      });

      if (result.ok && event.replyToken) {
        await lineMessagingService.replyTextMessage(
          event.replyToken,
          buildTicketCreatedReplyText(result.data)
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("[LINE Webhook Error]:", error);
    return NextResponse.json(
      { success: false, error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
