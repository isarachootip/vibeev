"use client";

import { Power, RefreshCw } from "lucide-react";
import type {
  ChargerControlAction,
  Connector,
} from "@/lib/validations/charger.schema";

interface StationConnectorCardProps {
  stationId: string;
  connector: Connector;
  isActing: boolean;
  onControlConnector: (
    chargerId: string,
    connectorId: string,
    action: ChargerControlAction
  ) => void;
}

export function StationConnectorCard({
  stationId,
  connector,
  isActing,
  onControlConnector,
}: StationConnectorCardProps) {
  return (
    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-3 relative overflow-hidden">
      <div
        className={`absolute top-0 left-0 right-0 h-1 ${
          connector.status === "available"
            ? "bg-emerald-500"
            : connector.status === "charging"
            ? "ilife-gradient"
            : connector.status === "occupied"
            ? "bg-amber-500"
            : "bg-slate-300"
        }`}
      />

      <div className="flex justify-between items-start pt-1">
        <div>
          <span className="text-3xs uppercase tracking-wider font-bold text-slate-500">
            หัวชาร์จ {connector.id}
          </span>
          <div className="text-xs font-bold text-slate-900">
            {connector.type} ({connector.power}kW)
          </div>
          <div className="text-3xs text-slate-500">
            ฿{connector.pricePerKwh.toFixed(2)}/kWh
          </div>
        </div>
        <span
          className={`text-3xs font-bold px-2 py-0.5 rounded-full ${
            connector.status === "available"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : connector.status === "charging"
              ? "bg-[#e8f6fd] text-[#0284c7] border border-[#bae6fd] animate-pulse"
              : connector.status === "occupied"
              ? "bg-amber-50 text-amber-700 border border-amber-200"
              : "bg-slate-200 text-slate-500"
          }`}
        >
          {connector.status === "available"
            ? "ว่าง"
            : connector.status === "charging"
            ? "ชาร์จอยู่"
            : connector.status === "occupied"
            ? "ค้างจ่าย"
            : "offline"}
        </span>
      </div>

      <div>
        {connector.status === "charging" && (
          <button
            type="button"
            onClick={() =>
              onControlConnector(stationId, connector.id, "force_stop")
            }
            disabled={isActing}
            className="w-full py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 text-3xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <Power size={10} />
            <span>
              {isActing ? "กำลังส่งคำสั่ง..." : "หยุดชาร์จด่วน (Force Stop)"}
            </span>
          </button>
        )}

        {connector.status === "occupied" && (
          <button
            type="button"
            onClick={() => onControlConnector(stationId, connector.id, "reset")}
            disabled={isActing}
            className="w-full py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 text-3xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={10} />
            <span>
              {isActing ? "กำลังส่งคำสั่ง..." : "รีเซ็ตหัวชาร์จ (Reset)"}
            </span>
          </button>
        )}

        {connector.status === "available" && (
          <span className="text-3xs text-slate-500 block text-center py-1">
            เชื่อมต่อออนไลน์ปกติ
          </span>
        )}

        {connector.status === "offline" && (
          <button
            type="button"
            onClick={() =>
              onControlConnector(stationId, connector.id, "set_online")
            }
            disabled={isActing}
            className="w-full py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-3xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <Power size={10} />
            <span>
              {isActing
                ? "กำลังส่งคำสั่ง..."
                : "เปิดออนไลน์อีกครั้ง (Set Online)"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
