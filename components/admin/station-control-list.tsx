"use client";

import { Pencil, QrCode, Trash2, Zap } from "lucide-react";
import type {
  ChargerControlAction,
  ChargingStation,
} from "@/lib/validations/charger.schema";
import { StationConnectorCard } from "./station-connector-card";

interface StationControlListProps {
  stations: ChargingStation[];
  isLoading: boolean;
  isActioning: string | null;
  deletingStationId: string | null;
  onControlConnector: (
    chargerId: string,
    connectorId: string,
    action: ChargerControlAction
  ) => void;
  onEditStation: (station: ChargingStation) => void;
  onDeleteStation: (station: ChargingStation) => void;
  onShowQrStation: (station: ChargingStation) => void;
}

export function StationControlList({
  stations,
  isLoading,
  isActioning,
  deletingStationId,
  onControlConnector,
  onEditStation,
  onDeleteStation,
  onShowQrStation,
}: StationControlListProps) {
  return (
    <div className="lg:col-span-2 flex flex-col gap-6">
      <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
        <Zap size={18} className="text-[#249cd4]" />
        <span>สถานะและควบคุมสถานีชาร์จแบบ Real-Time</span>
      </h2>

      {isLoading ? (
        <div className="flex flex-col gap-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-32 w-full rounded-2xl border border-slate-200 shimmer"
            />
          ))}
        </div>
      ) : stations.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-500">
          ยังไม่มีสถานีชาร์จในระบบ กดปุ่ม &ldquo;ลงทะเบียนสถานีใหม่&rdquo; ด้านบนเพื่อเริ่มต้น
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {stations.map((station) => {
            const isDeleting = deletingStationId === station.id;
            return (
              <div key={station.id} className="glass-panel rounded-2xl p-5">
                <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
                  <div>
                    <h3 className="font-bold text-base text-slate-900">
                      {station.name}
                    </h3>
                    <p className="text-2xs text-slate-500 mt-0.5">
                      {station.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-white bg-[#d61f8b] px-2.5 py-0.5 rounded-full">
                      {station.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => onShowQrStation(station)}
                      title="ดู / พิมพ์ QR Code ประจำสถานี"
                      className="p-1.5 rounded-lg bg-[#e8f6fd] hover:bg-[#d1effc] text-[#0284c7] transition-colors cursor-pointer"
                    >
                      <QrCode size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditStation(station)}
                      disabled={isDeleting}
                      title="แก้ไขข้อมูลสถานี"
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-[#e8f6fd] text-slate-600 hover:text-[#0284c7] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteStation(station)}
                      disabled={isDeleting}
                      title="ลบสถานีชาร์จ"
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {station.connectors.map((c) => (
                    <StationConnectorCard
                      key={c.id}
                      stationId={station.id}
                      connector={c}
                      isActing={isActioning === `${station.id}-${c.id}`}
                      onControlConnector={onControlConnector}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
