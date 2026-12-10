"use client";

import { MapPin } from "lucide-react";
import type { ChargingStation } from "@/lib/validations/charger.schema";
import { getAvailableConnectorCount } from "@/lib/domain/dashboard-metrics";

interface StationDirectoryListProps {
  stations: ChargingStation[];
  isLoading: boolean;
  onRefresh: () => void;
  onSelectStation: (stationId: string) => void;
}

export function StationDirectoryList({
  stations,
  isLoading,
  onRefresh,
  onSelectStation,
}: StationDirectoryListProps) {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4 px-1">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
          สถานีชาร์จใกล้คุณ (สำหรับการสาธิต)
        </h2>
        <button
          type="button"
          onClick={onRefresh}
          className="text-2xs font-semibold text-[#249cd4] hover:text-[#d61f8b] hover:underline cursor-pointer transition-colors"
        >
          รีเฟรช
        </button>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="w-full h-24 rounded-xl border border-slate-200 shimmer"
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {stations.map((station) => {
            const avail = getAvailableConnectorCount(station.connectors);
            return (
              <div
                key={station.id}
                onClick={() => onSelectStation(station.id)}
                className="w-full text-left p-4 rounded-xl bg-white border border-slate-200 hover:border-[#249cd4] hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-mono text-2xs text-white font-bold bg-[#d61f8b] px-2.5 py-0.5 rounded-full">
                    {station.id}
                  </span>
                  <span
                    className={`text-2xs font-bold px-2.5 py-0.5 rounded-full ${
                      avail > 0
                        ? "bg-[#e8f6fd] text-[#0284c7] border border-[#bae6fd]"
                        : "bg-slate-100 text-slate-500 border border-slate-200"
                    }`}
                  >
                    {avail > 0 ? `ว่าง ${avail} หัวชาร์จ` : "เต็มทุกช่อง"}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-sm mb-1 group-hover:text-[#249cd4] transition-colors">
                  {station.name}
                </h3>

                <div className="flex items-center gap-1 text-slate-500 text-2xs">
                  <MapPin size={12} className="shrink-0 text-[#249cd4]" />
                  <span className="truncate">{station.location}</span>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex gap-2 flex-wrap">
                  {station.connectors.map((c) => (
                    <span
                      key={c.id}
                      className={`text-3xs font-mono font-semibold px-2 py-0.5 rounded-md border ${
                        c.status === "available"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : c.status === "charging" || c.status === "occupied"
                          ? "border-amber-200 bg-amber-50 text-amber-700"
                          : "border-slate-200 bg-slate-100 text-slate-400"
                      }`}
                    >
                      {c.type} ({c.power}kW)
                    </span>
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
