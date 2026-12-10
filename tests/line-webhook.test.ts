import crypto from "node:crypto";
import { TestSuite, assert } from "./test-harness";
import {
  buildTicketCreatedReplyText,
  parseLineIssueMessage,
  verifyLineSignature,
} from "../lib/domain/line-webhook";
import { LineWebhookPayloadSchema } from "../lib/validations/line-webhook.schema";

export const lineWebhookSuite = new TestSuite("LINE Webhook Domain & Security");

lineWebhookSuite.test("verifies valid HMAC-SHA256 x-line-signature", () => {
  const secret = "test_channel_secret_123";
  const body = JSON.stringify({ destination: "U123", events: [] });
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("base64");

  assert.equal(verifyLineSignature(body, expectedSig, secret), true);
  assert.equal(verifyLineSignature(body, "invalid-sig", secret), false);
  assert.equal(verifyLineSignature(body, null, secret), false);
  assert.equal(verifyLineSignature(body, expectedSig, ""), false);
});

lineWebhookSuite.test("validates empty Verify payload and text message events", () => {
  const verifyRes = LineWebhookPayloadSchema.safeParse({
    destination: "Uabc",
    events: [],
  });
  assert.equal(verifyRes.success, true);

  const msgRes = LineWebhookPayloadSchema.safeParse({
    events: [
      {
        type: "message",
        replyToken: "reply-token-01",
        source: { type: "user", userId: "Ureal12345" },
        message: { id: "1", type: "text", text: "หัวชาร์จล็อก ตู้ EV-BKK-002 C1" },
      },
    ],
  });
  assert.equal(msgRes.success, true);
});

lineWebhookSuite.test("parses station ID, connector ID, and category from Thai chat", () => {
  const stations = ["EV-BKK-001", "EV-BKK-002"];

  const stuck = parseLineIssueMessage(
    "หัวชาร์จล็อกถอดไม่ออกที่ ev-bkk-002 c2 ครับ",
    stations
  );
  assert.equal(stuck.chargerId, "EV-BKK-002");
  assert.equal(stuck.connectorId, "C2");
  assert.equal(stuck.category, "connector_stuck");

  const billing = parseLineIssueMessage("โอนเงินแล้วใบเสร็จไม่ขึ้น", stations);
  assert.equal(billing.chargerId, "EV-BKK-001");
  assert.equal(billing.connectorId, undefined);
  assert.equal(billing.category, "payment_billing");

  const power = parseLineIssueMessage("จ่ายแล้วไฟไม่เข้าเลย", stations);
  assert.equal(power.category, "power_failure");
});

lineWebhookSuite.test("formats ticket confirmation reply text with safety note", () => {
  const text = buildTicketCreatedReplyText({
    id: "TKT-123456",
    chargerId: "EV-BKK-001",
    connectorId: "C1",
    category: "connector_stuck",
    connectorSetOffline: true,
  });
  assert.ok(text.includes("TKT-123456"));
  assert.ok(text.includes("EV-BKK-001"));
  assert.ok(text.includes("ตัดไฟฉุกเฉิน"));
});
