"use client";

import { use } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useReceipt } from "@/hooks/use-receipt";
import { ReceiptTicketCard } from "@/components/receipt/receipt-ticket-card";
import { LineIssueTrigger } from "@/components/support/line-issue-trigger";

interface ReceiptPageProps {
  params: Promise<{ sessionId: string }>;
}

export default function ReceiptPage({ params }: ReceiptPageProps) {
  const { sessionId } = use(params);
  const { details, isLoading, error, goHome } = useReceipt(sessionId);

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center p-8 max-w-md mx-auto w-full">
        <div className="h-10 w-10 border-4 border-[#249cd4]/20 border-t-[#249cd4] rounded-full animate-spin mb-4" />
        <p className="text-sm text-slate-500">กำลังดึงข้อมูลใบเสร็จรับเงิน...</p>
      </div>
    );
  }

  if (error && !details) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center p-8 max-w-md mx-auto w-full text-center">
        <p className="text-rose-600 mb-4">{error}</p>
        <button
          type="button"
          onClick={goHome}
          className="px-4 py-2 rounded-xl bg-white border border-[#249cd4] text-[#249cd4] hover:bg-[#e8f6fd] text-xs font-semibold cursor-pointer"
        >
          กลับหน้าหลัก
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-start items-center px-4 py-6 max-w-md mx-auto w-full">
      <div className="text-center mb-6 mt-4">
        <div className="inline-flex items-center justify-center p-3 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-500 mb-4 animate-scale-in">
          <CheckCircle2 size={40} />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          การชาร์จเสร็จสิ้น
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          ชำระเงินและหยุดส่งจ่ายกระแสไฟเรียบร้อยแล้ว
        </p>
      </div>

      {details && <ReceiptTicketCard details={details} />}

      <button
        type="button"
        onClick={goHome}
        className="w-full py-4 rounded-xl ilife-gradient font-bold text-white flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-[#249cd4]/20 active:scale-[0.98]"
      >
        <span>เสร็จสิ้นและกลับหน้าหลัก</span>
        <ArrowRight size={16} />
      </button>

      {details && (
        <LineIssueTrigger
          chargerId={details.session.chargerId}
          connectorId={details.session.connectorId}
          sessionId={details.session.id}
          buttonLabel="แจ้งปัญหายอดชำระเงิน / หัวชาร์จค้างผ่าน LINE ilifecharge"
        />
      )}
    </div>
  );
}
