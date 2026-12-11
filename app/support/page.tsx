"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  MessageSquareWarning,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import type { ChargingStation } from "@/lib/validations/charger.schema";
import type { IssueTicket } from "@/lib/validations/ticket.schema";
import { fetchTicketsApi } from "@/lib/client/ticket-api";
import { ISSUE_CATEGORY_LABELS } from "@/lib/domain/issue-lifecycle";
import { LineIssueTrigger } from "@/components/support/line-issue-trigger";
import { AddLineOaButton } from "@/components/support/add-line-oa-button";

export default function SupportPage() {
  const [stations, setStations] = useState<ChargingStation[]>([]);
  const [tickets, setTickets] = useState<IssueTicket[]>([]);
  const [selectedChargerId, setSelectedChargerId] = useState("");
  const [selectedConnectorId, setSelectedConnectorId] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const reloadData = async () => {
    setIsLoading(true);
    try {
      const res = await fetchTicketsApi();
      if (res.ok) {
        setTickets(res.data.tickets);
        setStations(res.data.stations);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchTicketsApi()
      .then((res) => {
        if (!active || !res.ok) return;
        setTickets(res.data.tickets);
        setStations(res.data.stations);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentStation = stations.find((s) => s.id === selectedChargerId);

  return (
    <div className="flex-1 max-w-md mx-auto w-full px-4 py-6">
      <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e8f6fd] border border-[#bae6fd] text-[#0284c7] text-xs font-semibold w-fit mb-4">
        <MessageSquareWarning size={13} className="text-[#249cd4]" />
        <span>LINE ilifecharge Service Center</span>
      </div>

      <h1 className="text-2xl font-extrabold text-slate-900 mb-1">
        ศูนย์รับแจ้งปัญหาผ่าน{" "}
        <span className="ilife-gradient-text">LINE ilifecharge</span>
      </h1>
      <p className="text-xs text-slate-600 mb-5">
        แจ้งเหตุหัวชาร์จค้าง ไฟไม่เข้า หรือปัญหาการชำระเงิน
        พร้อมระบบตัดไฟฉุกเฉินอัตโนมัติ
      </p>

      <AddLineOaButton variant="card" />

      <div className="glass-panel rounded-2xl p-5 mb-6">
        <label className="text-xs font-bold text-slate-700 block mb-2">
          เลือกสถานีชาร์จที่ต้องการแจ้งปัญหา
        </label>
        <select
          value={selectedChargerId}
          onChange={(e) => {
            const nextId = e.target.value;
            const nextStation = stations.find((s) => s.id === nextId);
            setSelectedChargerId(nextId);
            setSelectedConnectorId(nextStation?.connectors[0]?.id ?? "");
          }}
          className="w-full py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 mb-3 outline-none focus:bg-white focus:border-[#249cd4]"
        >
          <option value="">-- กรุณาเลือกสถานีชาร์จก่อนแจ้งปัญหา --</option>
          {stations.map((s) => (
            <option key={s.id} value={s.id}>
              {s.id} — {s.name}
            </option>
          ))}
        </select>

        {currentStation ? (
          <>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {currentStation.connectors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedConnectorId(c.id)}
                  className={`py-2 px-2 rounded-xl border text-2xs font-mono font-bold cursor-pointer transition-all ${
                    selectedConnectorId === c.id
                      ? "border-[#249cd4] bg-[#e8f6fd] text-[#0284c7]"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {c.id} ({c.type})
                </button>
              ))}
            </div>

            <LineIssueTrigger
              chargerId={selectedChargerId}
              connectorId={selectedConnectorId}
              buttonLabel="เปิดแบบฟอร์มแจ้งปัญหาผ่าน LINE ilifecharge"
              onReported={() => void reloadData()}
            />
          </>
        ) : (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs text-center font-medium">
            กรุณาเลือกสถานีชาร์จด้านบนก่อนเปิดแบบฟอร์มแจ้งปัญหา
          </div>
        )}
      </div>

      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
          รายการแจ้งปัญหาล่าสุดในระบบ ({tickets.length})
        </h2>
        <button
          type="button"
          onClick={() => void reloadData()}
          className="text-2xs font-semibold text-[#249cd4] hover:text-[#d61f8b] flex items-center gap-1 cursor-pointer"
        >
          <RefreshCw size={11} />
          <span>รีเฟรช</span>
        </button>
      </div>

      {isLoading ? (
        <div className="h-24 rounded-xl border border-slate-200 shimmer" />
      ) : tickets.length === 0 ? (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500">
          ยังไม่มีรายการแจ้งปัญหาในขณะนี้
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {[...tickets].reverse().map((t) => (
            <div
              key={t.id}
              className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs text-xs"
            >
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-mono font-bold text-[#d61f8b]">
                  {t.id} • {t.chargerId} ({t.connectorId ?? "-"})
                </span>
                <span
                  className={`text-3xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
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
                  {t.status === "resolved"
                    ? "แก้ไขเสร็จสิ้น"
                    : "กำลังดำเนินการ"}
                </span>
              </div>
              <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                {t.severity === "critical" && (
                  <ShieldAlert size={13} className="text-rose-500 shrink-0" />
                )}
                <span>{ISSUE_CATEGORY_LABELS[t.category]}</span>
              </div>
              <p className="text-2xs text-slate-600">{t.description}</p>
              {t.resolutionNote && (
                <div className="mt-2 pt-2 border-t border-slate-100 text-2xs text-[#0284c7] font-medium">
                  ตอบกลับจากทีมงาน: {t.resolutionNote}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
