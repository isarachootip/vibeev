"use client";

import type { Connector } from "@/lib/validations/charger.schema";

interface ConnectorSelectorProps {
  connectors: Connector[];
  selectedConnectorId: string;
  onSelectConnector: (connectorId: string) => void;
}

export function ConnectorSelector({
  connectors,
  selectedConnectorId,
  onSelectConnector,
}: ConnectorSelectorProps) {
  return (
    <div className="w-full mb-6">
      <span className="text-xs uppercase tracking-wider font-bold text-slate-700 block mb-3 px-1">
        1. เลือกหัวชาร์จ (Connectors)
      </span>
      <div className="grid grid-cols-1 gap-3">
        {connectors.map((c) => {
          const isSelected = selectedConnectorId === c.id;
          const isAvail = c.status === "available";

          return (
            <div
              key={c.id}
              onClick={() => isAvail && onSelectConnector(c.id)}
              className={`p-4 rounded-xl border transition-all relative ${
                !isAvail
                  ? "opacity-55 border-slate-200 bg-slate-100 cursor-not-allowed"
                  : isSelected
                  ? "border-[#249cd4] bg-[#e8f6fd]/70 cursor-pointer glow-active-cyan"
                  : "border-slate-200 bg-white hover:border-[#249cd4]/60 cursor-pointer shadow-xs"
              }`}
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span
                    className={`p-2 rounded-lg font-bold text-2xs ${
                      isSelected
                        ? "ilife-gradient text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {c.type}
                  </span>
                  <div>
                    <div className="font-bold text-sm text-slate-900">
                      หัวชาร์จ {c.id} ({c.power} kW)
                    </div>
                    <div className="text-2xs text-slate-500">
                      ราคา {c.pricePerKwh.toFixed(2)} บาท/kWh
                    </div>
                  </div>
                </div>
                <span
                  className={`text-2xs font-bold px-2.5 py-0.5 rounded-full ${
                    c.status === "available"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : c.status === "charging"
                      ? "bg-[#e8f6fd] text-[#0284c7] border border-[#bae6fd]"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {c.status === "available"
                    ? "ว่าง"
                    : c.status === "charging"
                    ? "กำลังชาร์จ"
                    : "ไม่ว่าง"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
