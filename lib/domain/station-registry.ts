import type {
  ChargingStation,
  Connector,
  DatabaseState,
} from "../validations/charger.schema";
import type {
  RegisterStationInput,
  UpdateStationInput,
} from "../validations/station.schema";
import type { DomainResult } from "./session-lifecycle";

function isConnectorBusy(connector: Connector): boolean {
  return (
    connector.status === "charging" ||
    connector.status === "occupied" ||
    Boolean(connector.currentSessionId)
  );
}

export function registerStationInState(
  inputState: DatabaseState,
  input: RegisterStationInput
): DomainResult<ChargingStation> {
  const state = structuredClone(inputState);
  const normalizedId = input.id.trim();
  const duplicate = state.stations.some(
    (s) => s.id.toLowerCase() === normalizedId.toLowerCase()
  );

  if (duplicate) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `รหัสสถานี ${normalizedId} มีอยู่ในระบบแล้ว`,
    };
  }

  const newStation: ChargingStation = {
    id: normalizedId,
    name: input.name.trim(),
    location: input.location.trim(),
    connectors: input.connectors.map((c) => ({
      id: c.id.trim(),
      type: c.type,
      power: c.power,
      pricePerKwh: c.pricePerKwh,
      status: c.status === "offline" ? "offline" : "available",
      currentSessionId: null,
    })),
  };

  state.stations.push(newStation);
  return { ok: true, data: newStation, state };
}

export function updateStationInState(
  inputState: DatabaseState,
  stationId: string,
  input: UpdateStationInput
): DomainResult<ChargingStation> {
  const state = structuredClone(inputState);
  const stationIndex = state.stations.findIndex((s) => s.id === stationId);

  if (stationIndex === -1) {
    return {
      ok: false,
      code: "NOT_FOUND",
      error: `ไม่พบสถานีชาร์จรหัส ${stationId}`,
    };
  }

  const existingStation = state.stations[stationIndex];
  const incomingIds = new Set(input.connectors.map((c) => c.id.trim()));

  const removedBusyConnector = existingStation.connectors.find(
    (c) => !incomingIds.has(c.id) && isConnectorBusy(c)
  );
  if (removedBusyConnector) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `ไม่สามารถลบหัวชาร์จ ${removedBusyConnector.id} ได้ เนื่องจากกำลังใช้งานหรือค้างชำระอยู่`,
    };
  }

  const existingById = new Map(
    existingStation.connectors.map((c) => [c.id, c])
  );

  const mergedConnectors: Connector[] = input.connectors.map((incoming) => {
    const cleanId = incoming.id.trim();
    const prev = existingById.get(cleanId);

    if (prev && isConnectorBusy(prev)) {
      return {
        id: cleanId,
        type: incoming.type,
        power: incoming.power,
        pricePerKwh: incoming.pricePerKwh,
        status: prev.status,
        currentSessionId: prev.currentSessionId ?? null,
      };
    }

    return {
      id: cleanId,
      type: incoming.type,
      power: incoming.power,
      pricePerKwh: incoming.pricePerKwh,
      status: incoming.status === "offline" ? "offline" : "available",
      currentSessionId: null,
    };
  });

  const updatedStation: ChargingStation = {
    id: existingStation.id,
    name: input.name.trim(),
    location: input.location.trim(),
    connectors: mergedConnectors,
  };

  state.stations[stationIndex] = updatedStation;
  return { ok: true, data: updatedStation, state };
}

export function deleteStationInState(
  inputState: DatabaseState,
  stationId: string
): DomainResult<{ message: string; deletedId: string }> {
  const state = structuredClone(inputState);
  const stationIndex = state.stations.findIndex((s) => s.id === stationId);

  if (stationIndex === -1) {
    return {
      ok: false,
      code: "NOT_FOUND",
      error: `ไม่พบสถานีชาร์จรหัส ${stationId}`,
    };
  }

  const target = state.stations[stationIndex];
  const busyConnector = target.connectors.find(isConnectorBusy);
  if (busyConnector) {
    return {
      ok: false,
      code: "CONFLICT",
      error: `ไม่สามารถลบสถานี ${stationId} ได้ เนื่องจากหัวชาร์จ ${busyConnector.id} กำลังใช้งานอยู่`,
    };
  }

  state.stations.splice(stationIndex, 1);
  return {
    ok: true,
    data: {
      message: `ลบสถานีชาร์จ ${stationId} เรียบร้อยแล้ว`,
      deletedId: stationId,
    },
    state,
  };
}
