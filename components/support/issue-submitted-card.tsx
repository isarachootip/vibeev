"use client";

import { AlertOctagon, CheckCircle2 } from "lucide-react";
import type { IssueTicket } from "@/lib/validations/ticket.schema";

interface IssueSubmittedCardProps {
  ticket: IssueTicket;
  onClose: () => void;
}

export function IssueSubmittedCard({
  ticket,
  onClose,
}: IssueSubmittedCardProps) {
  return (
    <div className="py-2 text-center">
      <div className="inline-flex p-3 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-500 mb-3">
        <CheckCircle2 size={32} />
      </div>
      <h4 className="text-base font-bold text-slate-900">
        ส่งเรื่องเข้า LINE ilifecharge สำเร็จ (#{ticket.id})
      </h4>
      <p className="text-xs text-slate-500 mt-1 mb-4">
        ระบบส่งแจ้งเตือนไปยังทีมวิศวกรและห้องแชท LINE ของคุณแล้ว
      </p>

      {ticket.connectorSetOffline && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs text-left mb-4 flex items-start gap-2">
          <AlertOctagon size={16} className="shrink-0 mt-0.5 text-rose-500" />
          <div>
            <strong className="block">
              ⚡ ระบบนิรภัยอัตโนมัติทำงานแล้ว (Auto-Safety Cutoff)
            </strong>
            สั่งตัดกระแสไฟปลดล็อกหัวชาร์จ และเปลี่ยนสถานะหัวชาร์จเป็น{" "}
            <span className="font-mono font-bold">offline</span>{" "}
            เพื่อป้องกันผู้ใช้งานท่านอื่นมาชาร์จซ้ำจนกว่าแอดมินจะตรวจสอบ
          </div>
        </div>
      )}

      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-left font-mono text-3xs text-emerald-700 mb-5">
        {ticket.lineNotificationPreview}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="w-full py-3 rounded-xl ilife-gradient text-white font-bold text-xs cursor-pointer shadow-sm"
      >
        รับทราบและปิดหน้าต่าง
      </button>
    </div>
  );
}
