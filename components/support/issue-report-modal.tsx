"use client";

import { MessageSquareWarning, Send, ShieldAlert, X } from "lucide-react";
import type {
  IssueCategory,
  IssueTicket,
} from "@/lib/validations/ticket.schema";
import {
  classifyIssueSeverity,
  ISSUE_CATEGORY_LABELS,
} from "@/lib/domain/issue-lifecycle";
import { IssueSubmittedCard } from "./issue-submitted-card";

interface IssueReportModalProps {
  isOpen: boolean;
  chargerId: string;
  connectorId?: string;
  sessionId?: string;
  lineDisplayName: string;
  category: IssueCategory;
  description: string;
  isSubmitting: boolean;
  error: string;
  submittedTicket: IssueTicket | null;
  onSelectCategory: (cat: IssueCategory) => void;
  onDescriptionChange: (val: string) => void;
  onSubmit: () => void;
  onClose: () => void;
}

const CATEGORIES: readonly IssueCategory[] = [
  "connector_stuck",
  "power_failure",
  "hardware_damage",
  "payment_billing",
  "other",
];

export function IssueReportModal({
  isOpen,
  chargerId,
  connectorId,
  sessionId,
  lineDisplayName,
  category,
  description,
  isSubmitting,
  error,
  submittedTicket,
  onSelectCategory,
  onDescriptionChange,
  onSubmit,
  onClose,
}: IssueReportModalProps) {
  if (!isOpen) return null;
  const isCritical = classifyIssueSeverity(category) === "critical";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center pb-3 mb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#e8f6fd] border border-[#bae6fd] text-[#249cd4]">
              <MessageSquareWarning size={16} />
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                แจ้งปัญหาผ่าน LINE ilifecharge
              </h3>
              <p className="text-3xs text-slate-500">
                ตู้ {chargerId}
                {connectorId ? ` • หัวชาร์จ ${connectorId}` : ""}
                {sessionId ? ` • ${sessionId}` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>

        {submittedTicket ? (
          <IssueSubmittedCard ticket={submittedTicket} onClose={onClose} />
        ) : (
          <div className="flex flex-col gap-4">
            <div className="text-2xs text-slate-600 flex justify-between bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
              <span>ผู้แจ้ง (LINE LIFF):</span>
              <span className="font-semibold text-emerald-700">
                {lineDisplayName}
              </span>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">
                1. เลือกประเภทปัญหาที่พบ
              </label>
              <div className="flex flex-col gap-2">
                {CATEGORIES.map((cat) => {
                  const selected = category === cat;
                  const crit = classifyIssueSeverity(cat) === "critical";
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => onSelectCategory(cat)}
                      className={`p-2.5 rounded-xl border text-left text-xs flex items-center justify-between transition-all cursor-pointer ${
                        selected
                          ? crit
                            ? "border-rose-400 bg-rose-50 text-slate-900 font-semibold"
                            : "border-[#249cd4] bg-[#e8f6fd] text-slate-900 font-semibold"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <span>{ISSUE_CATEGORY_LABELS[cat]}</span>
                      <span
                        className={`text-3xs font-bold px-2 py-0.5 rounded-full shrink-0 ml-2 ${
                          crit
                            ? "bg-rose-100 text-rose-700 border border-rose-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {crit ? "ฉุกเฉิน (ตัดไฟ)" : "ทั่วไป"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            {isCritical && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-2xs flex items-start gap-2">
                <ShieldAlert size={15} className="shrink-0 mt-0.5 text-amber-600" />
                <span>
                  เมื่อส่งแจ้งเหตุฉุกเฉิน ระบบจะ{" "}
                  <strong>หยุดจ่ายไฟและปิดหัวชาร์จเป็น Offline ทันที</strong>
                </span>
              </div>
            )}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                2. รายละเอียดเพิ่มเติม (ส่งเข้า LINE ilifecharge)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => onDescriptionChange(e.target.value)}
                className="w-full rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-900 outline-none focus:bg-white focus:border-[#249cd4] placeholder:text-slate-400"
                placeholder="อธิบายอาการที่พบ..."
              />
            </div>
            {error && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-xs">
                {error}
              </div>
            )}
            <button
              type="button"
              onClick={onSubmit}
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-xl ilife-gradient text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#249cd4]/20 disabled:opacity-50"
            >
              <Send size={14} />
              <span>
                {isSubmitting
                  ? "กำลังส่งแจ้งเตือนเข้า LINE..."
                  : isCritical
                  ? "ส่งแจ้งเหตุฉุกเฉินผ่าน LINE ilifecharge & ตัดไฟทันที"
                  : "ส่งเรื่องแจ้งปัญหาผ่าน LINE ilifecharge"}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
