import { NextResponse } from "next/server";
import { LineWebhookPayloadSchema } from "@/lib/validations/line-webhook.schema";
import {
  buildTicketCreatedReplyText,
  buildWelcomeReplyText,
  parseLineIssueMessage,
  verifyLineSignature,
} from "@/lib/domain/line-webhook";
import { chargerService } from "@/lib/services/charger.service";
import { lineMessagingService } from "@/lib/services/line-messaging.service";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function resolveSupportUrl(request: Request): string {
  try {
    const origin = new URL(request.url).origin;
    return `${origin}/support`;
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
      const valid = verifyLineSignature(rawBody, signature, channelSecret);
      if (!valid) {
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
    const stationIds = chargerService
      .getStationsAndSessions()
      .stations.map((s) => s.id);

    for (const event of events) {
      if (event.type === "follow" && event.replyToken) {
        await lineMessagingService.replyTextMessage(
          event.replyToken,
          buildWelcomeReplyText(supportUrl)
        );
        continue;
      }

      if (
        event.type === "message" &&
        event.message?.type === "text" &&
        typeof event.message.text === "string" &&
        event.source?.userId
      ) {
        const userId = event.source.userId;
        const displayName = await lineMessagingService.getUserDisplayName(
          userId
        );
        const issue = parseLineIssueMessage(event.message.text, stationIds);

        const result = await chargerService.reportIssueTicket({
          chargerId: issue.chargerId,
          connectorId: issue.connectorId,
          category: issue.category,
          description: issue.description,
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
