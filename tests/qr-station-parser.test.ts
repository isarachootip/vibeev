import assert from "node:assert/strict";
import { TestSuite } from "./test-harness";
import {
  buildStationQrUrl,
  parseStationIdFromQrPayload,
} from "../lib/domain/qr-station-parser";

export const qrStationParserSuite = new TestSuite("QR Station Payload Parser");

qrStationParserSuite.test("extracts station ID from full HTTPS charger URL", () => {
  assert.equal(
    parseStationIdFromQrPayload("https://ev.ilife.co.th/charger/EV-BKK-001"),
    "EV-BKK-001"
  );
  assert.equal(
    parseStationIdFromQrPayload("http://localhost:3000/charger/ev-cnx-001?connector=C1"),
    "EV-CNX-001"
  );
});

qrStationParserSuite.test("extracts station ID from relative /charger path", () => {
  assert.equal(
    parseStationIdFromQrPayload("/charger/EV-BKK-002/"),
    "EV-BKK-002"
  );
});

qrStationParserSuite.test("extracts station ID from raw station code", () => {
  assert.equal(parseStationIdFromQrPayload("  ev-hkt-001  "), "EV-HKT-001");
});

qrStationParserSuite.test("rejects unrelated URLs or invalid payloads", () => {
  assert.equal(parseStationIdFromQrPayload("https://google.com/search?q=ev"), null);
  assert.equal(parseStationIdFromQrPayload("   "), null);
  assert.equal(parseStationIdFromQrPayload("invalid station with spaces"), null);
});

qrStationParserSuite.test("buildStationQrUrl builds normalized deep link", () => {
  assert.equal(
    buildStationQrUrl("https://ev.ilife.co.th/", "EV-BKK-001"),
    "https://ev.ilife.co.th/charger/EV-BKK-001"
  );
});
