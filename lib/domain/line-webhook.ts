import crypto from "node:crypto";
import type { IssueCategory } from "../validations/ticket.schema";
import { ISSUE_CATEGORY_LABELS } from "./issue-lifecycle";

export interface ParsedLineIssue {
  chargerId: string;
  connectorId?: string;
  category: IssueCategory;
  description: string;
}

const DEFAULT_FALLBACK_CHARGER_ID = "EV-BKK-001";

export function verifyLineSignature(
  rawBody: string,
  signature: string | null,
  channelSecret: string
): boolean {
  if (!signature || !channelSecret) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", channelSecret)
    .update(rawBody)
    .digest("base64");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function classifyIssueCategoryFromText(text: string): IssueCategory {
  if (/ล็อก|ล็อค|ค้าง|ถอดไม่ออก|stuck|lock/i.test(text)) {
    return "connector_stuck";
  }
  if (/ไฟไม่เข้า|ไม่ชาร์จ|ไฟตัด|ดับ|ชาร์จไม่เข้า|power/i.test(text)) {
    return "power_failure";
  }
  if (/ชำรุด|พัง|แตก|ร้อน|ไหม้|damage|broken/i.test(text)) {
    return "hardware_damage";
  }
  if (/จ่ายเงิน|โอนเงิน|ใบเสร็จ|ชำระ|เงิน|refund|payment|bill/i.test(text)) {
    return "payment_billing";
  }
  return "other";
}

export function parseLineIssueMessage(
  rawText: string,
  availableStationIds: readonly string[]
): ParsedLineIssue {
  const description = rawText.trim().slice(0, 500) || "แจ้งปัญหาผ่านแชท LINE OA";
  const upperText = description.toUpperCase();

  const matchedStation = availableStationIds.find((id) =>
    upperText.includes(id.toUpperCase())
  );
  const chargerId =
    matchedStation ?? availableStationIds[0] ?? DEFAULT_FALLBACK_CHARGER_ID;

  const connectorMatch = upperText.match(/\b(C[1-9])\b/);
  const connectorId = connectorMatch ? connectorMatch[1] : undefined;

  return {
    chargerId,
    connectorId,
    category: classifyIssueCategoryFromText(description),
    description,
  };
}

export function buildWelcomeReplyText(supportUrl: string): string {
  return [
    "ยินดีต้อนรับสู่ LINE ilifecharge ⚡",
    "คุณสามารถพิมพ์แจ้งปัญหาการใช้งานในแชทนี้ได้ทันที (เช่น รหัสตู้ EV-BKK-001 C1 หัวชาร์จล็อก / ไฟไม่เข้า)",
    `หรือเปิดแบบฟอร์มแจ้งปัญหาได้ที่: ${supportUrl}`,
  ].join("\n");
}

export function buildTicketCreatedReplyText(ticket: {
  id: string;
  chargerId: string;
  connectorId?: string;
  category: IssueCategory;
  connectorSetOffline: boolean;
}): string {
  const connText = ticket.connectorId ? ` (${ticket.connectorId})` : "";
  const safetyLine = ticket.connectorSetOffline
    ? "\n⚡ ระบบได้สั่งตัดไฟฉุกเฉินและปิดหัวชาร์จชั่วคราวเพื่อความปลอดภัยแล้ว"
    : "";

  return [
    `✅ รับแจ้งปัญหาเรียบร้อยแล้ว (#${ticket.id})`,
    `ตู้ชาร์จ: ${ticket.chargerId}${connText}`,
    `หมวดหมู่: ${ISSUE_CATEGORY_LABELS[ticket.category]}`,
    `ทีมงานได้รับแจ้งเตือนแล้ว และจะแจ้งผลกลับในแชทนี้ทันทีเมื่อแก้ไขเสร็จสิ้น${safetyLine}`,
  ].join("\n");
}
