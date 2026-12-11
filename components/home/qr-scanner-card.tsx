"use client";

import { AlertTriangle, ArrowRight, Camera, QrCode } from "lucide-react";

interface QrScannerCardProps {
  chargerIdInput: string;
  error: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  onOpenScanner: () => void;
}

export function QrScannerCard({
  chargerIdInput,
  error,
  onInputChange,
  onSubmit,
  onOpenScanner,
}: QrScannerCardProps) {
  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="w-full glass-panel rounded-2xl p-6 mb-6 relative overflow-hidden">
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#249cd4]/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-[#d61f8b]/10 rounded-full blur-2xl pointer-events-none" />

      <form onSubmit={handleFormSubmit} className="flex flex-col gap-4 relative">
        <div className="flex justify-center mb-2">
          <div className="relative p-6 rounded-2xl bg-[#e8f6fd]/70 border border-[#bae6fd] flex items-center justify-center glow-active-cyan">
            <QrCode size={48} className="text-[#249cd4]" />
            <div className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#d61f8b] opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#d61f8b]" />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenScanner}
          className="w-full py-3 px-4 rounded-xl bg-[#e8f6fd] hover:bg-[#d5effc] border border-[#249cd4]/50 text-[#0284c7] font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
        >
          <Camera size={17} />
          <span>เปิดกล้องสแกน QR Code</span>
        </button>

        <div className="text-center">
          <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold">
            หรือระบุรหัสเครื่องชาร์จ
          </span>
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="ตัวอย่าง: EV-BKK-001"
            value={chargerIdInput}
            onChange={(e) => onInputChange(e.target.value)}
            className="w-full text-center font-mono text-lg uppercase tracking-wider py-3 px-4 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-[#249cd4] focus:ring-2 focus:ring-[#249cd4]/20 outline-none text-slate-900 transition-all placeholder:text-slate-400"
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-xs">
            <AlertTriangle size={14} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="w-full py-3.5 px-4 rounded-xl ilife-gradient font-bold text-white flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-[#249cd4]/20 active:scale-[0.98]"
        >
          <span>ดำเนินการต่อ</span>
          <ArrowRight size={16} />
        </button>
      </form>
    </div>
  );
}
