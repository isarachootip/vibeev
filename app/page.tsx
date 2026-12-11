"use client";

import { useState } from "react";
import { Check, Shield, Zap } from "lucide-react";
import { useStations } from "@/hooks/use-stations";
import { QrScannerCard } from "@/components/home/qr-scanner-card";
import { CameraQrScannerModal } from "@/components/home/camera-qr-scanner-modal";
import { StationDirectoryList } from "@/components/home/station-directory-list";

export default function HomePage() {
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const {
    stations,
    chargerIdInput,
    isLoading,
    error,
    fetchStations,
    handleInputChange,
    submitChargerCode,
    handleQrScanned,
    navigateToStation,
  } = useStations();

  const onQrDetected = (rawPayload: string) => {
    setIsScannerOpen(false);
    handleQrScanned(rawPayload);
  };

  return (
    <div className="flex-1 flex flex-col justify-start items-center px-4 py-8 max-w-md mx-auto w-full">
      <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#e8f6fd] border border-[#bae6fd] text-[#0284c7] text-xs font-semibold mb-5">
        <Zap size={13} className="text-[#249cd4]" />
        <span>แพลตฟอร์มชาร์จรถไฟฟ้าอัจฉริยะ 100% Mobile Web</span>
      </div>

      <div className="text-center mb-7">
        <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-slate-900">
          สแกน จ่าย <span className="ilife-gradient-text">เริ่มชาร์จ EV</span>
        </h1>
        <p className="text-sm text-slate-600">
          สแกน QR Code ที่ตู้ชาร์จ หรือกรอกรหัสเพื่อใช้บริการได้ทันที
        </p>
      </div>

      <QrScannerCard
        chargerIdInput={chargerIdInput}
        error={error}
        onInputChange={handleInputChange}
        onSubmit={submitChargerCode}
        onOpenScanner={() => setIsScannerOpen(true)}
      />

      <div className="w-full grid grid-cols-2 gap-3 px-4 py-3.5 rounded-xl bg-white border border-slate-200 shadow-xs mb-8">
        <div className="flex items-center gap-2 text-slate-600">
          <Check size={15} className="text-emerald-500 shrink-0" />
          <span className="text-2xs font-medium">เข้ารหัสความปลอดภัย SSL</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <Shield size={14} className="text-[#249cd4] shrink-0" />
          <span className="text-2xs font-medium">
            เชื่อมโยง API สถานีชาร์จตรง
          </span>
        </div>
      </div>

      <StationDirectoryList
        stations={stations}
        isLoading={isLoading}
        onRefresh={fetchStations}
        onSelectStation={navigateToStation}
      />

      {isScannerOpen && (
        <CameraQrScannerModal
          onDetected={onQrDetected}
          onClose={() => setIsScannerOpen(false)}
        />
      )}
    </div>
  );
}
