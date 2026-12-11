"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, X, Zap } from "lucide-react";
import type { ChargingStation } from "@/lib/validations/charger.schema";
import {
  RegisterStationInputSchema,
  UpdateStationInputSchema,
  type RegisterStationInput,
  type UpdateStationInput,
} from "@/lib/validations/station.schema";
import {
  ConnectorFieldsEditor,
  type ConnectorDraft,
} from "./connector-fields-editor";

type SubmitOutcome = Promise<{ ok: true } | { ok: false; error: string }>;

interface StationFormModalProps {
  editingStation: ChargingStation | null;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (input: RegisterStationInput) => SubmitOutcome;
  onUpdate: (stationId: string, input: UpdateStationInput) => SubmitOutcome;
}

const DEFAULT_CONNECTOR: ConnectorDraft = {
  id: "C1",
  type: "CCS2",
  power: "120",
  pricePerKwh: "7.5",
  status: "available",
};

function toConnectorDrafts(station: ChargingStation | null): ConnectorDraft[] {
  if (!station) return [DEFAULT_CONNECTOR];
  return station.connectors.map((c) => ({
    id: c.id, type: c.type, power: String(c.power), pricePerKwh: String(c.pricePerKwh), status: c.status,
  }));
}

export function StationFormModal({
  editingStation,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: StationFormModalProps) {
  const isEditMode = editingStation !== null;
  const [stationId, setStationId] = useState(editingStation?.id ?? "");
  const [name, setName] = useState(editingStation?.name ?? "");
  const [location, setLocation] = useState(editingStation?.location ?? "");
  const [connectors, setConnectors] = useState<ConnectorDraft[]>(() =>
    toConnectorDrafts(editingStation)
  );
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    const normalizedConnectors = connectors.map((c) => ({
      id: c.id.trim(), type: c.type, power: Number(c.power), pricePerKwh: Number(c.pricePerKwh), status: c.status,
    }));

    if (isEditMode) {
      const parsed = UpdateStationInputSchema.safeParse({
        name,
        location,
        connectors: normalizedConnectors,
      });
      if (!parsed.success) {
        setFormError(parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง");
        return;
      }
      const res = await onUpdate(editingStation.id, parsed.data);
      if (!res.ok) setFormError(res.error);
      return;
    }

    const parsed = RegisterStationInputSchema.safeParse({
      id: stationId,
      name,
      location,
      connectors: normalizedConnectors,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง");
      return;
    }
    const res = await onCreate(parsed.data);
    if (!res.ok) setFormError(res.error);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl ilife-gradient flex items-center justify-center text-white">
              <Zap size={16} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {isEditMode
                  ? `แก้ไขข้อมูลสถานี ${editingStation.id}`
                  : "ลงทะเบียนสถานีชาร์จ EV ใหม่"}
              </h2>
              <p className="text-2xs text-slate-500">
                กำหนดข้อมูลสถานีและหัวชาร์จเพื่อเปิดให้บริการในเครือข่าย
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                รหัสสถานี (Station ID)
              </label>
              <input
                type="text"
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
                disabled={isEditMode}
                placeholder="เช่น EV-BKK-003"
                className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-slate-300 bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:border-[#249cd4]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ชื่อสถานีชาร์จ
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="เช่น สถานีชาร์จ EV - เซ็นทรัลเวิลด์"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#249cd4]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              สถานที่ตั้ง (Location)
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="เช่น ชั้น B2 โซน A, กรุงเทพฯ"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#249cd4]"
            />
          </div>

          <ConnectorFieldsEditor connectors={connectors} onChange={setConnectors} />

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold rounded-xl ilife-gradient text-white shadow-xs hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? "กำลังบันทึก..." : isEditMode ? "บันทึกการแก้ไข" : "ลงทะเบียนสถานี"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
