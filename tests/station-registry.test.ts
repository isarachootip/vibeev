import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { TestSuite } from "./test-harness";
import {
  RegisterStationInputSchema,
  UpdateStationInputSchema,
} from "../lib/validations/station.schema";
import {
  deleteStationInState,
  registerStationInState,
  updateStationInState,
} from "../lib/domain/station-registry";
import { createInitialDatabaseState } from "../lib/repositories/seed-data";
import { JsonChargerRepository } from "../lib/repositories/json-db.repository";
import { ChargerService } from "../lib/services/charger.service";

export const stationRegistrySuite = new TestSuite("Station Registration & CRUD");

stationRegistrySuite.test("RegisterStationInputSchema accepts valid station", () => {
  const parsed = RegisterStationInputSchema.safeParse({
    id: "EV-HKT-001",
    name: "สถานีชาร์จ EV - ภูเก็ต",
    location: "เซ็นทรัล ภูเก็ต ชั้น G",
    connectors: [
      { id: "C1", type: "CCS2", power: 120, pricePerKwh: 7.5 },
      { id: "C2", type: "Type2", power: 22, pricePerKwh: 6.5 },
    ],
  });
  assert.equal(parsed.success, true);
});

stationRegistrySuite.test("RegisterStationInputSchema rejects duplicate connector IDs", () => {
  const parsed = RegisterStationInputSchema.safeParse({
    id: "EV-HKT-001",
    name: "สถานีชาร์จ EV - ภูเก็ต",
    location: "เซ็นทรัล ภูเก็ต",
    connectors: [
      { id: "C1", type: "CCS2", power: 120, pricePerKwh: 7.5 },
      { id: "c1", type: "Type2", power: 22, pricePerKwh: 6.5 },
    ],
  });
  assert.equal(parsed.success, false);
});

stationRegistrySuite.test("UpdateStationInputSchema rejects invalid power or empty connectors", () => {
  const parsed = UpdateStationInputSchema.safeParse({
    name: "Valid Name",
    location: "Valid Location",
    connectors: [],
  });
  assert.equal(parsed.success, false);
});

stationRegistrySuite.test("registerStationInState adds a new station and rejects duplicate ID", () => {
  const state = createInitialDatabaseState();
  const res = registerStationInState(state, {
    id: "EV-HKT-001",
    name: "สถานีชาร์จ EV - ภูเก็ต",
    location: "เซ็นทรัล ภูเก็ต",
    connectors: [
      { id: "C1", type: "CCS2", power: 120, pricePerKwh: 7.5, status: "available" },
    ],
  });
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.data.id, "EV-HKT-001");
  assert.equal(res.state.stations.length, state.stations.length + 1);

  const dup = registerStationInState(res.state, {
    id: "ev-hkt-001",
    name: "Duplicate",
    location: "Somewhere",
    connectors: [
      { id: "C1", type: "CCS2", power: 120, pricePerKwh: 7.5, status: "available" },
    ],
  });
  assert.equal(dup.ok, false);
  if (!dup.ok) {
    assert.equal(dup.code, "CONFLICT");
  }
});

stationRegistrySuite.test("updateStationInState updates metadata and protects active charging connectors", () => {
  const state = createInitialDatabaseState();
  state.stations[0].connectors[0].status = "charging";
  state.stations[0].connectors[0].currentSessionId = "SESS-ACTIVE";

  // Removing an active connector should fail with CONFLICT
  const removeActive = updateStationInState(state, "EV-BKK-001", {
    name: "Updated Siam Paragon",
    location: "ชั้น B2",
    connectors: [
      { id: "C2", type: "CCS2", power: 150, pricePerKwh: 8.0, status: "available" },
    ],
  });
  assert.equal(removeActive.ok, false);
  if (!removeActive.ok) {
    assert.equal(removeActive.code, "CONFLICT");
  }

  // Keeping the active connector preserves its charging state and session
  const updated = updateStationInState(state, "EV-BKK-001", {
    name: "Updated Siam Paragon",
    location: "ชั้น B2",
    connectors: [
      { id: "C1", type: "CCS2", power: 150, pricePerKwh: 8.5, status: "available" },
      { id: "C2", type: "Type2", power: 22, pricePerKwh: 6.5, status: "available" },
    ],
  });
  assert.equal(updated.ok, true);
  if (!updated.ok) return;
  assert.equal(updated.data.name, "Updated Siam Paragon");
  assert.equal(updated.data.connectors[0].status, "charging");
  assert.equal(updated.data.connectors[0].currentSessionId, "SESS-ACTIVE");
  assert.equal(updated.data.connectors[0].pricePerKwh, 8.5);
});

stationRegistrySuite.test("deleteStationInState blocks active station and deletes idle station", () => {
  const state = createInitialDatabaseState();
  state.stations[0].connectors[0].status = "charging";
  state.stations[0].connectors[0].currentSessionId = "SESS-ACTIVE";

  const blocked = deleteStationInState(state, "EV-BKK-001");
  assert.equal(blocked.ok, false);
  if (!blocked.ok) {
    assert.equal(blocked.code, "CONFLICT");
  }

  const deleted = deleteStationInState(state, "EV-CNX-001");
  assert.equal(deleted.ok, true);
  if (!deleted.ok) return;
  assert.equal(deleted.state.stations.length, state.stations.length - 1);
  assert.equal(
    deleted.state.stations.some((s) => s.id === "EV-CNX-001"),
    false
  );
});

stationRegistrySuite.test("ChargerService persists register, update, and delete station", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ev-station-test-"));
  const dbPath = path.join(tmpDir, "db.json");
  try {
    const repo = new JsonChargerRepository(dbPath);
    const service = new ChargerService(repo);

    const reg = service.registerStation({
      id: "EV-PKT-001",
      name: "สถานีชาร์จ ภูเก็ต",
      location: "หาดป่าตอง",
      connectors: [
        { id: "C1", type: "CCS2", power: 120, pricePerKwh: 7.5, status: "available" },
      ],
    });
    assert.equal(reg.ok, true);

    const upd = service.updateStation("EV-PKT-001", {
      name: "สถานีชาร์จ ภูเก็ต (อัปเดต)",
      location: "เซ็นทรัล ภูเก็ต",
      connectors: [
        { id: "C1", type: "CCS2", power: 150, pricePerKwh: 8.0, status: "available" },
        { id: "C2", type: "Type2", power: 22, pricePerKwh: 6.5, status: "available" },
      ],
    });
    assert.equal(upd.ok, true);

    const fetched = service.getStationById("EV-PKT-001");
    assert.equal(fetched.ok, true);
    if (fetched.ok) {
      assert.equal(fetched.data.connectors.length, 2);
      assert.equal(fetched.data.name, "สถานีชาร์จ ภูเก็ต (อัปเดต)");
    }

    const del = service.deleteStation("EV-PKT-001");
    assert.equal(del.ok, true);

    const afterDel = service.getStationById("EV-PKT-001");
    assert.equal(afterDel.ok, false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
