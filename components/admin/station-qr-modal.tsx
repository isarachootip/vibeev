"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download, Printer, QrCode, X } from "lucide-react";
import type { ChargingStation } from "@/lib/validations/charger.schema";
import { buildStationQrUrl } from "@/lib/domain/qr-station-parser";
import { renderStationQrCardPng } from "@/lib/client/qr-card-renderer";

interface StationQrModalProps {
  station: ChargingStation;
  onClose: () => void;
}

export function StationQrModal({ station, onClose }: StationQrModalProps) {
  const [selectedConnectorId, setSelectedConnectorId] = useState<string>(
    station.connectors[0]?.id ?? ""
  );
  const [cardPngUrl, setCardPngUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const selectedConnector =
    station.connectors.find((c) => c.id === selectedConnectorId) ?? null;

  const origin =
    typeof window !== "undefined" ? window.location.origin : "";
  const stationUrl = origin
    ? buildStationQrUrl(origin, station.id, selectedConnector?.id)
    : `/charger/${station.id}${
        selectedConnector ? `?connector=${selectedConnector.id}` : ""
      }`;

  useEffect(() => {
    let active = true;
    renderStationQrCardPng({
      station,
      connector: selectedConnector,
      targetUrl: stationUrl,
    })
      .then((dataUrl) => {
        if (active) setCardPngUrl(dataUrl);
      })
      .catch(() => {
        if (active) setCardPngUrl("");
      });
    return () => {
      active = false;
    };
  }, [station, selectedConnector, stationUrl]);

  const fileName = selectedConnector
    ? `${station.id}-${selectedConnector.id}-qr.png`
    : `${station.id}-qr.png`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(stationUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleDownload = () => {
    if (!cardPngUrl) return;
    const link = document.createElement("a");
    link.href = cardPngUrl;
    link.download = fileName;
    link.click();
  };

  const handlePrint = () => {
    if (!cardPngUrl) return;
    const printWin = window.open("", "_blank", "width=520,height=720");
    if (!printWin) return;
    printWin.document.write(`<!doctype html>
<html><head><title>QR - ${fileName}</title>
<style>
  body { margin: 0; padding: 24px; display: flex; justify-content: center; background: #fff; }
  img { max-width: 360px; width: 100%; height: auto; }
</style></head><body>
  <img src="${cardPngUrl}" alt="${fileName}" />
  <script>window.onload = function(){ window.print(); };</script>
</body></html>`);
    printWin.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-slate-50/70 sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl ilife-gradient flex items-center justify-center text-white">
              <QrCode size={16} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                QR Code หัวชาร์จ ({station.id})
              </h2>
              <p className="text-2xs text-slate-500">
                รูป PNG มีรหัสสถานีและหัวชาร์จครบ พร้อมบันทึกหรือพิมพ์ติดตู้
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 flex flex-col items-center text-center gap-4">
          <div className="w-full">
            <span className="block text-left text-2xs font-bold text-slate-600 mb-2">
              เลือกหัวชาร์จสำหรับสร้างรูป QR Code:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {station.connectors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedConnectorId(c.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    selectedConnectorId === c.id
                      ? "bg-[#d61f8b] text-white border-[#d61f8b] shadow-xs"
                      : "bg-white text-slate-700 border-slate-200 hover:border-[#249cd4]"
                  }`}
                >
                  {c.id} ({c.type} {c.power}kW)
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedConnectorId("")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  selectedConnectorId === ""
                    ? "bg-[#0284c7] text-white border-[#0284c7] shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:border-[#249cd4]"
                }`}
              >
                ทั้งสถานี
              </button>
            </div>
          </div>

          <div className="w-full flex justify-center">
            {cardPngUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cardPngUrl}
                alt={`QR Card ${fileName}`}
                className="w-64 rounded-2xl shadow-md border border-slate-200"
              />
            ) : (
              <div className="w-64 h-80 rounded-2xl shimmer" />
            )}
          </div>

          <div className="w-full flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-2xs font-mono text-slate-600 truncate flex-1 text-left">
              {stationUrl}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-2xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer shrink-0"
            >
              {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
              <span>{copied ? "คัดลอกแล้ว" : "คัดลอก"}</span>
            </button>
          </div>

          <div className="w-full grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!cardPngUrl}
              className="py-2.5 px-3 rounded-xl bg-[#e8f6fd] hover:bg-[#d5effc] border border-[#249cd4] text-[#0284c7] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download size={14} />
              <span>บันทึกรูป PNG</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={!cardPngUrl}
              className="py-2.5 px-3 rounded-xl ilife-gradient text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-95 disabled:opacity-50"
            >
              <Printer size={14} />
              <span>พิมพ์สติกเกอร์ QR</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
