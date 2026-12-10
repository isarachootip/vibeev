"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  MessageSquareWarning,
  Send,
  ShieldAlert,
} from "lucide-react";
import type { IssueTicket } from "@/lib/validations/ticket.schema";
import { ISSUE_CATEGORY_LABELS } from "@/lib/domain/issue-lifecycle";

interface IssueTicketsPanelProps {
  tickets: IssueTicket[];
  isActioning: string | null;
  onResolveTicket: (ticketId: string, customReply?: string) => void;
}

export function IssueTicketsPanel({
  tickets,
  isActioning,
  onResolveTicket,
}: IssueTicketsPanelProps) {
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const sortedTickets = [...tickets].sort((a, b) => {
    if (a.status !== b.status) return a.status === "open" ? -1 : 1;
    return b.createdAt.localeCompare(a.createdAt);
  });

  const openCount = tickets.filter((t) => t.status === "open").length;

  return (
    <div className="w-full flex flex-col gap-4 mb-8">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <MessageSquareWarning size={18} className="text-emerald-600" />
          <span>
            รายการแจ้งปัญหาผ่าน LINE ilifecharge (LINE Service Tickets)
          </span>
        </h2>
        <span
          className={`text-2xs font-bold px-3 py-1 rounded-full border ${
            openCount > 0
              ? "bg-rose-50 text-rose-600 border-rose-200 animate-pulse"
              : "bg-emerald-50 text-emerald-700 border-emerald-200"
          }`}
        >
          {openCount > 0
            ? `รอดำเนินการ ${openCount} เคส`
            : "ไม่มีเคสค้างในระบบ"}
        </span>
      </div>

      <div className="glass-panel rounded-2xl p-4">
        {sortedTickets.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500">
            ยังไม่มีการแจ้งปัญหาจากผู้ใช้งานผ่าน LINE ilifecharge
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sortedTickets.map((t) => {
              const isResolving = isActioning === `ticket-${t.id}`;
              return (
                <div
                  key={t.id}
                  className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                    t.status === "open"
                      ? t.severity === "critical"
                        ? "bg-rose-50/60 border-rose-200"
                        : "bg-amber-50/40 border-amber-200"
                      : "bg-slate-50 border-slate-200 opacity-85"
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-xs font-bold text-[#d61f8b]">
                          {t.id}
                        </span>
                        <span className="text-2xs font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700">
                          {t.chargerId}
                          {t.connectorId ? ` • ${t.connectorId}` : ""}
                        </span>
                        {t.severity === "critical" && (
                          <span className="text-3xs font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-1">
                            <ShieldAlert size={10} />
                            <span>วิกฤต (ตัดไฟ Offline)</span>
                          </span>
                        )}
                      </div>

                      <span
                        className={`text-3xs font-bold px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1 ${
                          t.status === "resolved"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {t.status === "resolved" ? (
                          <CheckCircle2 size={10} />
                        ) : (
                          <Clock size={10} />
                        )}
                        {t.status === "resolved" ? "แก้ไขแล้ว" : "รอแก้ไข"}
                      </span>
                    </div>

                    <div className="text-xs font-bold text-slate-900 mb-1">
                      {ISSUE_CATEGORY_LABELS[t.category]}
                    </div>
                    <p className="text-xs text-slate-600 mb-2">
                      &ldquo;{t.description}&rdquo;
                    </p>
                    <div className="text-3xs text-slate-500">
                      ผู้แจ้ง LINE:{" "}
                      <span className="text-emerald-700 font-semibold">
                        {t.lineDisplayName}
                      </span>{" "}
                      • {new Date(t.createdAt).toLocaleString("th-TH")}
                    </div>
                  </div>

                  {t.status === "open" ? (
                    <div className="flex flex-col gap-2">
                      <input
                        type="text"
                        value={replyDrafts[t.id] ?? ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [t.id]: e.target.value,
                          }))
                        }
                        placeholder="พิมพ์ข้อความตอบกลับเข้าแชท LINE ลูกค้า..."
                        className="w-full rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#06C755] placeholder:text-slate-400"
                      />
                      <button
                        type="button"
                        onClick={() => onResolveTicket(t.id, replyDrafts[t.id])}
                        disabled={isResolving}
                        className="w-full py-2 px-3 rounded-lg bg-[#06C755] hover:bg-[#05b34c] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs disabled:opacity-50"
                      >
                        <Send size={12} />
                        <span>
                          {isResolving
                            ? "กำลังส่งข้อความเข้า LINE..."
                            : "ตอบกลับเข้า LINE ลูกค้า & ปิดเคส"}
                        </span>
                      </button>
                    </div>
                  ) : (
                    <div className="text-3xs text-[#0284c7] bg-[#e8f6fd] border border-[#bae6fd] rounded-lg px-2.5 py-1.5">
                      ✓ แจ้งกลับทาง LINE แล้ว: {t.resolutionNote}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
