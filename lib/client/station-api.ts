import { z } from "zod";
import {
  ChargingStationSchema,
  type ChargingStation,
} from "@/lib/validations/charger.schema";
import type {
  RegisterStationInput,
  UpdateStationInput,
} from "@/lib/validations/station.schema";
import type { ClientResult } from "./charger-api";

const ApiErrorSchema = z.object({
  success: z.literal(false),
  error: z.string().optional(),
});

const StationResponseSchema = z.discriminatedUnion("success", [
  z.object({
    success: z.literal(true),
    station: ChargingStationSchema,
    message: z.string().optional(),
  }),
  ApiErrorSchema,
]);

const DeleteStationResponseSchema = z.discriminatedUnion("success", [
  z.object({
    success: z.literal(true),
    message: z.string().optional(),
    deletedId: z.string().optional(),
  }),
  ApiErrorSchema,
]);

export async function registerStationApi(
  input: RegisterStationInput
): Promise<ClientResult<{ station: ChargingStation; message: string }>> {
  const res = await fetch("/api/stations/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const raw: unknown = await res.json();
  const parsed = StationResponseSchema.safeParse(raw);
  if (!parsed.success || !parsed.data.success) {
    const errMsg =
      parsed.success && !parsed.data.success
        ? parsed.data.error ?? "ไม่สามารถลงทะเบียนสถานีชาร์จได้"
        : "ไม่สามารถลงทะเบียนสถานีชาร์จได้";
    return { ok: false, error: errMsg };
  }
  return {
    ok: true,
    data: {
      station: parsed.data.station,
      message: parsed.data.message ?? "ลงทะเบียนสถานีชาร์จสำเร็จ",
    },
  };
}

export async function updateStationApi(
  stationId: string,
  input: UpdateStationInput
): Promise<ClientResult<{ station: ChargingStation; message: string }>> {
  const res = await fetch(`/api/stations/${encodeURIComponent(stationId)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const raw: unknown = await res.json();
  const parsed = StationResponseSchema.safeParse(raw);
  if (!parsed.success || !parsed.data.success) {
    const errMsg =
      parsed.success && !parsed.data.success
        ? parsed.data.error ?? "ไม่สามารถอัปเดตข้อมูลสถานีชาร์จได้"
        : "ไม่สามารถอัปเดตข้อมูลสถานีชาร์จได้";
    return { ok: false, error: errMsg };
  }
  return {
    ok: true,
    data: {
      station: parsed.data.station,
      message: parsed.data.message ?? "อัปเดตข้อมูลสถานีชาร์จสำเร็จ",
    },
  };
}

export async function deleteStationApi(
  stationId: string
): Promise<ClientResult<string>> {
  const res = await fetch(`/api/stations/${encodeURIComponent(stationId)}`, {
    method: "DELETE",
  });
  const raw: unknown = await res.json();
  const parsed = DeleteStationResponseSchema.safeParse(raw);
  if (!parsed.success || !parsed.data.success) {
    const errMsg =
      parsed.success && !parsed.data.success
        ? parsed.data.error ?? "ไม่สามารถลบสถานีชาร์จได้"
        : "ไม่สามารถลบสถานีชาร์จได้";
    return { ok: false, error: errMsg };
  }
  return {
    ok: true,
    data: parsed.data.message ?? "ลบสถานีชาร์จเรียบร้อยแล้ว",
  };
}
