import { z } from "zod";
import {
  ConnectorStatusSchema,
  ConnectorTypeSchema,
} from "./charger.schema";

export const StationIdSchema = z
  .string()
  .trim()
  .min(3, "รหัสสถานีต้องมีอย่างน้อย 3 ตัวอักษร")
  .max(40, "รหัสสถานีต้องไม่เกิน 40 ตัวอักษร")
  .regex(
    /^[A-Za-z0-9_-]+$/,
    "รหัสสถานีใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข ขีดกลาง (-) และขีดล่าง (_)"
  );

export const ConnectorRegistrationInputSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "กรุณาระบุรหัสหัวชาร์จ")
    .max(16, "รหัสหัวชาร์จต้องไม่เกิน 16 ตัวอักษร")
    .regex(
      /^[A-Za-z0-9_-]+$/,
      "รหัสหัวชาร์จใช้ได้เฉพาะตัวอักษรภาษาอังกฤษ ตัวเลข - และ _"
    ),
  type: ConnectorTypeSchema,
  power: z.coerce
    .number()
    .finite("กำลังไฟต้องเป็นตัวเลข")
    .positive("กำลังไฟต้องมากกว่า 0 kW")
    .max(1000, "กำลังไฟต้องไม่เกิน 1,000 kW"),
  pricePerKwh: z.coerce
    .number()
    .finite("ราคาต่อหน่วยต้องเป็นตัวเลข")
    .positive("ราคาต่อหน่วยต้องมากกว่า 0 บาท")
    .max(100, "ราคาต่อหน่วยต้องไม่เกิน 100 บาท/kWh"),
  status: ConnectorStatusSchema.optional().default("available"),
});

export type ConnectorRegistrationInput = z.infer<
  typeof ConnectorRegistrationInputSchema
>;

const ConnectorsListSchema = z
  .array(ConnectorRegistrationInputSchema)
  .min(1, "ต้องมีหัวชาร์จอย่างน้อย 1 หัว")
  .max(20, "จำนวนหัวชาร์จต่อสถานีต้องไม่เกิน 20 หัว")
  .refine(
    (connectors) => {
      const ids = connectors.map((c) => c.id.toUpperCase());
      return new Set(ids).size === ids.length;
    },
    { message: "รหัสหัวชาร์จภายในสถานีต้องไม่ซ้ำกัน" }
  );

export const RegisterStationInputSchema = z.object({
  id: StationIdSchema,
  name: z
    .string()
    .trim()
    .min(2, "ชื่อสถานีต้องมีอย่างน้อย 2 ตัวอักษร")
    .max(120, "ชื่อสถานีต้องไม่เกิน 120 ตัวอักษร"),
  location: z
    .string()
    .trim()
    .min(2, "กรุณาระบุสถานที่ตั้ง")
    .max(200, "สถานที่ตั้งต้องไม่เกิน 200 ตัวอักษร"),
  connectors: ConnectorsListSchema,
});

export type RegisterStationInput = z.infer<typeof RegisterStationInputSchema>;

export const UpdateStationInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "ชื่อสถานีต้องมีอย่างน้อย 2 ตัวอักษร")
    .max(120, "ชื่อสถานีต้องไม่เกิน 120 ตัวอักษร"),
  location: z
    .string()
    .trim()
    .min(2, "กรุณาระบุสถานที่ตั้ง")
    .max(200, "สถานที่ตั้งต้องไม่เกิน 200 ตัวอักษร"),
  connectors: ConnectorsListSchema,
});

export type UpdateStationInput = z.infer<typeof UpdateStationInputSchema>;

export const StationIdParamSchema = z.object({
  id: z.string().trim().min(1, "Station ID parameter is required"),
});
