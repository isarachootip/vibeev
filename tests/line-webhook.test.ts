import crypto from "node:crypto";
import { TestSuite, assert } from "./test-harness";
import {
  buildAskIssueDetailReplyText,
  buildAskStationReplyText,
  buildTicketCreatedReplyText,
  parseLineIssueMessage,
  verifyLineSignature,
} from "../lib/domain/line-webhook";
import { LineChatSessionStore } from "../lib/domain/line-chat-session";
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

lineWebhookSuite.test("parses station ID strictly without defaulting to EV-BKK-001", () => {
  const stations = ["EV-BKK-001", "EV-BKK-002"];

  const stuck = parseLineIssueMessage(
    "หัวชาร์จล็อกถอดไม่ออกที่ ev-bkk-002 c2 ครับ",
    stations
  );
  assert.equal(stuck.chargerId, "EV-BKK-002");
  assert.equal(stuck.connectorId, "C2");
  assert.equal(stuck.category, "connector_stuck");
  assert.equal(stuck.hasMeaningfulDetail, true);

  // Generic trigger without station must NOT default to EV-BKK-001
  const genericTrigger = parseLineIssueMessage("แจ้งปัญหา", stations);
  assert.equal(genericTrigger.chargerId, null);
  assert.equal(genericTrigger.hasMeaningfulDetail, false);

  // Issue without station returns null chargerId but keeps detail
  const billing = parseLineIssueMessage("โอนเงินแล้วใบเสร็จไม่ขึ้น", stations);
  assert.equal(billing.chargerId, null);
  assert.equal(billing.category, "payment_billing");
  assert.equal(billing.hasMeaningfulDetail, true);

  // Station ID only has no meaningful issue detail yet
  const stationOnly = parseLineIssueMessage("EV-BKK-002", stations);
  assert.equal(stationOnly.chargerId, "EV-BKK-002");
  assert.equal(stationOnly.hasMeaningfulDetail, false);
});

lineWebhookSuite.test("LineChatSessionStore tracks and expires pending drafts", () => {
  const store = new LineChatSessionStore(5_000);
  store.set("U-1", { chargerId: "EV-BKK-002" }, 1_000);
  assert.equal(store.get("U-1", 3_000)?.chargerId, "EV-BKK-002");
  assert.equal(store.get("U-1", 7_000), null);
});

lineWebhookSuite.test("formats station prompt, detail prompt, and confirmation replies", () => {
  const askStation = buildAskStationReplyText(
    [
      { id: "EV-BKK-001", name: "Siam Paragon" },
      { id: "EV-BKK-002", name: "Sukhumvit 23" },
    ],
    "https://ev.example/support"
  );
  assert.ok(askStation.includes("EV-BKK-001"));
  assert.ok(askStation.includes("EV-BKK-002"));

  const askDetail = buildAskIssueDetailReplyText({
    id: "EV-BKK-002",
    name: "Sukhumvit 23",
  });
  assert.ok(askDetail.includes("EV-BKK-002"));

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
