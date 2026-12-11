import assert from "node:assert/strict";
import { TestSuite } from "./test-harness";
import {
  buildStationQrUrl,
  parseQrStationTarget,
  parseStationIdFromQrPayload,
} from "../lib/domain/qr-station-parser";

export const qrStationParserSuite = new TestSuite("QR Station Payload Parser");

qrStationParserSuite.test("extracts station ID and connector ID from full URL", () => {
  assert.equal(
    parseStationIdFromQrPayload("https://ev.ilife.co.th/charger/EV-BKK-001"),
    "EV-BKK-001"
  );
  assert.deepEqual(
    parseQrStationTarget("http://localhost:3000/charger/ev-cnx-001?connector=c2"),
    { stationId: "EV-CNX-001", connectorId: "C2" }
  );
});

qrStationParserSuite.test("extracts station ID and connector from relative /charger path", () => {
  assert.deepEqual(parseQrStationTarget("/charger/EV-BKK-002/?connector=C1"), {
    stationId: "EV-BKK-002",
    connectorId: "C1",
  });
});

qrStationParserSuite.test("extracts station ID from raw station code", () => {
  assert.equal(parseStationIdFromQrPayload("  ev-hkt-001  "), "EV-HKT-001");
});

qrStationParserSuite.test("rejects unrelated URLs or invalid payloads", () => {
  assert.equal(parseStationIdFromQrPayload("https://google.com/search?q=ev"), null);
  assert.equal(parseStationIdFromQrPayload("   "), null);
  assert.equal(parseStationIdFromQrPayload("invalid station with spaces"), null);
});

qrStationParserSuite.test("buildStationQrUrl builds station and connector deep links", () => {
  assert.equal(
    buildStationQrUrl("https://ev.ilife.co.th/", "EV-BKK-001"),
    "https://ev.ilife.co.th/charger/EV-BKK-001"
  );
  assert.equal(
    buildStationQrUrl("https://ev.ilife.co.th/", "EV-BKK-001", "C1"),
    "https://ev.ilife.co.th/charger/EV-BKK-001?connector=C1"
  );
});
