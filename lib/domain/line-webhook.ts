import crypto from "node:crypto";
import type { IssueCategory } from "../validations/ticket.schema";
import { ISSUE_CATEGORY_LABELS } from "./issue-lifecycle";

export interface LineStationOption {
  id: string;
  name: string;
}

export interface ParsedLineIssue {
  chargerId: string | null;
  connectorId?: string;
  category: IssueCategory;
  description: string;
  hasMeaningfulDetail: boolean;
}

const GENERIC_TRIGGER_PATTERN =
  /^(แจ้งปัญหา|แจ้งซ่อม|ติดต่อ|ช่วยเหลือ|สวัสดี|hello|hi|help|support|report)$/i;

export function verifyLineSignature(
  rawBody: string,
  signature: string | null,
  channelSecret: string
): boolean {
  if (!signature || !channelSecret) return false;

  const expected = crypto
    .createHmac("sha256", channelSecret)
    .update(rawBody)
    .digest("base64");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");

  if (expectedBuf.length !== actualBuf.length) return false;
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

function stripStationAndConnectorTokens(
  text: string,
  matchedStationId: string | null
): string {
  let remaining = text;
  if (matchedStationId) {
    const escaped = matchedStationId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    remaining = remaining.replace(new RegExp(escaped, "ig"), "");
  }
  remaining = remaining.replace(/\bC[1-9]\b/gi, "").trim();
  return remaining;
}

export function parseLineIssueMessage(
  rawText: string,
  availableStationIds: readonly string[]
): ParsedLineIssue {
  const description = rawText.trim().slice(0, 500);
  const upperText = description.toUpperCase();

  const matchedStation =
    availableStationIds.find((id) => upperText.includes(id.toUpperCase())) ??
    null;

  const connectorMatch = upperText.match(/\b(C[1-9])\b/);
  const connectorId = connectorMatch ? connectorMatch[1] : undefined;

  const remainder = stripStationAndConnectorTokens(description, matchedStation);
  const hasMeaningfulDetail =
    remainder.length > 0 && !GENERIC_TRIGGER_PATTERN.test(remainder);

  return {
    chargerId: matchedStation,
    connectorId,
    category: classifyIssueCategoryFromText(description),
    description,
    hasMeaningfulDetail,
  };
}

export function buildWelcomeReplyText(supportUrl: string): string {
  return [
    "ยินดีต้อนรับสู่ LINE ilifecharge ⚡",
    "หากต้องการแจ้งปัญหา กรุณาระบุรหัสสถานีและรายละเอียด (เช่น EV-BKK-001 C1 หัวชาร์จล็อก)",
    `หรือเปิดแบบฟอร์มแจ้งปัญหาได้ที่: ${supportUrl}`,
  ].join("\n");
}

export function buildAskStationReplyText(
  stations: readonly LineStationOption[],
  supportUrl: string
): string {
  const stationLines = stations.map((s) => `• ${s.id} (${s.name})`);
  return [
    "📍 กรุณาระบุหรือกดเลือกสถานีชาร์จที่ต้องการแจ้งปัญหาก่อนครับ",
    ...stationLines,
    "",
    "ตัวอย่าง: EV-BKK-002 C1 หัวชาร์จล็อก",
    `หรือแจ้งผ่านหน้าเว็บ: ${supportUrl}`,
  ].join("\n");
}

export function buildAskIssueDetailReplyText(
  station: LineStationOption
): string {
  return [
    `✅ เลือกสถานี ${station.id} (${station.name}) แล้ว`,
    "กรุณาพิมพ์รายละเอียดปัญหาที่พบ (ระบุหัวชาร์จได้ เช่น C1 หัวชาร์จล็อก, ไฟไม่เข้า, ชำระเงินแล้วไม่เริ่มชาร์จ)",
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
