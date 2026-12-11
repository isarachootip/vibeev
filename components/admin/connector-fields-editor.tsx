"use client";

import { Plus, Trash2 } from "lucide-react";
import type {
  ConnectorStatus,
  ConnectorType,
} from "@/lib/validations/charger.schema";

export interface ConnectorDraft {
  id: string;
  type: ConnectorType;
  power: string;
  pricePerKwh: string;
  status: ConnectorStatus;
}

interface ConnectorFieldsEditorProps {
  connectors: ConnectorDraft[];
  onChange: (next: ConnectorDraft[]) => void;
}

const CONNECTOR_TYPES: ConnectorType[] = ["CCS2", "Type2", "CHAdeMO"];

export function ConnectorFieldsEditor({
  connectors,
  onChange,
}: ConnectorFieldsEditorProps) {
  const handleFieldChange = <K extends keyof ConnectorDraft>(
    index: number,
    field: K,
    value: ConnectorDraft[K]
  ) => {
    const next = connectors.map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item
    );
    onChange(next);
  };

  const handleAddRow = () => {
    const nextIndex = connectors.length + 1;
    onChange([
      ...connectors,
      {
        id: `C${nextIndex}`,
        type: "CCS2",
        power: "120",
        pricePerKwh: "7.5",
        status: "available",
      },
    ]);
  };

  const handleRemoveRow = (index: number) => {
    if (connectors.length <= 1) return;
    onChange(connectors.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-700">
          รายการหัวชาร์จ ({connectors.length})
        </label>
        <button
          type="button"
          onClick={handleAddRow}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#e8f6fd] text-[#0284c7] hover:bg-[#d1effc] text-xs font-bold transition-colors cursor-pointer"
        >
          <Plus size={14} />
          <span>เพิ่มหัวชาร์จ</span>
        </button>
      </div>

      <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
        {connectors.map((c, idx) => (
          <div
            key={idx}
            className="grid grid-cols-12 gap-2 items-end p-3 rounded-xl bg-slate-50 border border-slate-200"
          >
            <div className="col-span-3 sm:col-span-2">
              <label className="block text-3xs font-semibold text-slate-500 mb-1">
                รหัส
              </label>
              <input
                type="text"
                value={c.id}
                onChange={(e) => handleFieldChange(idx, "id", e.target.value)}
                placeholder="C1"
                className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#249cd4]"
              />
            </div>

            <div className="col-span-4 sm:col-span-3">
              <label className="block text-3xs font-semibold text-slate-500 mb-1">
                ประเภทหัวชาร์จ
              </label>
              <select
                value={c.type}
                onChange={(e) =>
                  handleFieldChange(idx, "type", e.target.value as ConnectorType)
                }
                className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#249cd4]"
              >
                {CONNECTOR_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-5 sm:col-span-3">
              <label className="block text-3xs font-semibold text-slate-500 mb-1">
                กำลังไฟ (kW)
              </label>
              <input
                type="number"
                step="any"
                min="1"
                value={c.power}
                onChange={(e) => handleFieldChange(idx, "power", e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#249cd4]"
              />
            </div>

            <div className="col-span-10 sm:col-span-3">
              <label className="block text-3xs font-semibold text-slate-500 mb-1">
                ราคา (บาท/kWh)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={c.pricePerKwh}
                onChange={(e) =>
                  handleFieldChange(idx, "pricePerKwh", e.target.value)
                }
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#249cd4]"
              />
            </div>

            <div className="col-span-2 sm:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() => handleRemoveRow(idx)}
                disabled={connectors.length <= 1}
                title="ลบหัวชาร์จ"
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
