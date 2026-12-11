"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import jsQR from "jsqr";
import { AlertCircle, Camera, ImageUp, X } from "lucide-react";

interface CameraQrScannerModalProps {
  onDetected: (rawText: string) => void;
  onClose: () => void;
}

export function CameraQrScannerModal({
  onDetected,
  onClose,
}: CameraQrScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const detectedRef = useRef(false);
  const [cameraError, setCameraError] = useState("");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    let frameId = 0;
    let stream: MediaStream | null = null;

    const stopCamera = () => {
      if (frameId) cancelAnimationFrame(frameId);
      stream?.getTracks().forEach((track) => track.stop());
    };

    const tick = () => {
      if (!active || detectedRef.current) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (ctx && video.videoWidth > 0 && video.videoHeight > 0) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
          });
          if (code?.data) {
            detectedRef.current = true;
            stopCamera();
            onDetected(code.data);
            return;
          }
        }
      }
      frameId = requestAnimationFrame(tick);
    };

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          "เบราว์เซอร์นี้ไม่รองรับการเปิดกล้อง (ต้องใช้งานผ่าน HTTPS หรือ localhost) สามารถเลือกรูปภาพ QR ด้านล่างแทนได้"
        );
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (!active) { stopCamera(); return; }
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
          setIsReady(true);
          frameId = requestAnimationFrame(tick);
        }
      } catch {
        if (active) setCameraError("ไม่สามารถเข้าถึงกล้องได้ กรุณาอนุญาตสิทธิ์กล้อง หรือเลือกรูปภาพ QR Code จากเครื่องแทน");
      }
    };

    void startCamera();
    return () => {
      active = false;
      stopCamera();
    };
  }, [onDetected]);

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError("");

    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const canvas = canvasRef.current ?? document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        if (code?.data) {
          onDetected(code.data);
        } else {
          setCameraError("ไม่พบ QR Code ในรูปภาพที่เลือก กรุณาลองรูปอื่น");
        }
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setCameraError("ไม่สามารถอ่านไฟล์รูปภาพนี้ได้");
    };
    img.src = objectUrl;
    e.target.value = "";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 backdrop-blur-xs p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Camera size={18} className="text-[#249cd4]" />
            <h2 className="text-sm font-bold text-slate-900">
              สแกน QR Code ที่ตู้ชาร์จ
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="relative aspect-square w-full rounded-2xl bg-slate-950 overflow-hidden flex items-center justify-center">
            <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
            <canvas ref={canvasRef} className="hidden" />
            {isReady && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-52 h-52 rounded-2xl border-2 border-[#249cd4] shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]" />
              </div>
            )}
            {!isReady && !cameraError && (
              <span className="absolute text-xs text-slate-300">กำลังเปิดกล้อง...</span>
            )}
          </div>

          {cameraError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{cameraError}</span>
            </div>
          )}

          <p className="text-center text-2xs text-slate-500">
            นำกล้องส่องไปที่ QR Code ประจำตู้ชาร์จ ระบบจะเปิดหน้าสถานีให้อัตโนมัติ
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 px-4 rounded-xl border border-[#249cd4] bg-[#e8f6fd] hover:bg-[#d8f0fc] text-[#0284c7] text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ImageUp size={15} />
            <span>หรือเลือกรูปภาพ QR Code จากเครื่อง</span>
          </button>
        </div>
      </div>
    </div>
  );
}
