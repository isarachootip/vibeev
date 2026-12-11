"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, Printer, QrCode, X } from "lucide-react";
import type { ChargingStation } from "@/lib/validations/charger.schema";
import { buildStationQrUrl } from "@/lib/domain/qr-station-parser";

interface StationQrModalProps {
  station: ChargingStation;
  onClose: () => void;
}

export function StationQrModal({ station, onClose }: StationQrModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "";
  const stationUrl = origin
    ? buildStationQrUrl(origin, station.id)
    : `/charger/${station.id}`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(stationUrl, {
      width: 360,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then((dataUrl) => {
        if (active) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });
    return () => {
      active = false;
    };
  }, [stationUrl]);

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
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `${station.id}-qr.png`;
    link.click();
  };

  const handlePrint = () => {
    if (!qrDataUrl) return;
    const printWin = window.open("", "_blank", "width=480,height=640");
    if (!printWin) return;
    printWin.document.write(`<!doctype html>
<html><head><title>QR - ${station.id}</title>
<style>
  body { font-family: sans-serif; text-align: center; padding: 32px; color: #0f172a; }
  .card { border: 2px solid #249cd4; border-radius: 20px; padding: 28px; max-width: 340px; margin: 0 auto; }
  .badge { display: inline-block; background: #d61f8b; color: #fff; padding: 4px 14px; border-radius: 999px; font-weight: 700; font-family: monospace; font-size: 14px; }
  img { width: 240px; height: 240px; margin: 16px auto; display: block; }
  h1 { font-size: 18px; margin: 10px 0 4px; }
  p { font-size: 12px; color: #475569; margin: 0 0 12px; }
  .hint { font-size: 13px; font-weight: 700; color: #0284c7; margin-top: 8px; }
</style></head><body>
  <div class="card">
    <div class="badge">${station.id}</div>
    <h1>${station.name}</h1>
    <p>${station.location}</p>
    <img src="${qrDataUrl}" alt="QR ${station.id}" />
    <div class="hint">สแกน QR Code เพื่อเริ่มชาร์จ EV</div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body></html>`);
    printWin.document.close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl ilife-gradient flex items-center justify-center text-white">
              <QrCode size={16} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                QR Code ประจำสถานี
              </h2>
              <p className="text-2xs text-slate-500">
                นำไปติดที่ตู้ชาร์จเพื่อให้ลูกค้าสแกนใช้งานได้ทันที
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

        <div className="p-6 flex flex-col items-center text-center gap-4">
          <div>
            <span className="font-mono text-xs font-bold text-white bg-[#d61f8b] px-3 py-1 rounded-full">
              {station.id}
            </span>
            <h3 className="font-bold text-base text-slate-900 mt-2">
              {station.name}
            </h3>
            <p className="text-xs text-slate-500">{station.location}</p>
          </div>

          <div className="p-4 rounded-2xl border-2 border-[#bae6fd] bg-white shadow-xs">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt={`QR Code ${station.id}`}
                className="w-56 h-56"
              />
            ) : (
              <div className="w-56 h-56 rounded-xl shimmer" />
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

          <div className="w-full grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!qrDataUrl}
              className="py-2.5 px-3 rounded-xl bg-[#e8f6fd] hover:bg-[#d5effc] border border-[#249cd4] text-[#0284c7] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download size={14} />
              <span>ดาวน์โหลด PNG</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              disabled={!qrDataUrl}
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
