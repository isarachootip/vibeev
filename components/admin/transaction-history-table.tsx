"use client";

import { Layers } from "lucide-react";
import type { ChargingSession } from "@/lib/validations/charger.schema";

interface TransactionHistoryTableProps {
  sessions: ChargingSession[];
}

export function TransactionHistoryTable({
  sessions,
}: TransactionHistoryTableProps) {
  const reversedSessions = [...sessions].reverse();

  return (
    <div className="w-full flex flex-col gap-4">
      <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
        <Layers size={18} className="text-[#249cd4]" />
        <span>ประวัติธุรกรรมและการชาร์จไฟฟ้าในระบบ (Transaction Logs)</span>
      </h2>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="min-w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-widest text-3xs font-bold">
                <th className="py-3 px-4">ทะเบียนรถ</th>
                <th className="py-3 px-4">หมายเลขรายการ</th>
                <th className="py-3 px-4">ตู้ / หัวชาร์จ</th>
                <th className="py-3 px-4">เป้าหมายชาร์จ</th>
                <th className="py-3 px-4 text-right">ปริมาณไฟ</th>
                <th className="py-3 px-4 text-right">ยอดเงิน</th>
                <th className="py-3 px-4 text-center">สถานะธุรกรรม</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {reversedSessions.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-slate-500 font-medium"
                  >
                    ไม่มีประวัติรายการชาร์จในขณะนี้
                    เริ่มต้นชาร์จผ่านตู้จำลองเพื่อสร้างประวัติการใช้งาน
                  </td>
                </tr>
              ) : (
                reversedSessions.map((sess) => (
                  <tr
                    key={sess.id}
                    className="hover:bg-[#e8f6fd]/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {sess.carPlate || "-"}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">
                      {sess.id}
                    </td>
                    <td className="py-3 px-4">
                      <span className="bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-700 font-mono text-2xs mr-1.5">
                        {sess.chargerId}
                      </span>
                      <span className="text-slate-500 font-mono text-2xs">
                        หัวชาร์จ {sess.connectorId}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium">
                      {sess.targetType === "full" && "ชาร์จเต็ม (100%)"}
                      {sess.targetType === "amount" &&
                        `ระบุเงิน ฿${sess.targetValue}`}
                      {sess.targetType === "kwh" &&
                        `ระบุหน่วย ${sess.targetValue} kWh`}
                      {sess.targetType === "duration" &&
                        `ระบุเวลา ${sess.targetValue} นาที`}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                      {sess.energyDelivered.toFixed(2)} kWh
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#d61f8b]">
                      ฿{sess.cost.toLocaleString("th-TH")}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-block text-3xs font-bold px-2.5 py-0.5 rounded-full ${
                          sess.status === "completed"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : sess.status === "charging"
                            ? "bg-[#e8f6fd] text-[#0284c7] border border-[#bae6fd] animate-pulse"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {sess.status === "completed"
                          ? "ชาร์จเสร็จสิ้น"
                          : sess.status === "charging"
                          ? "กำลังชาร์จ..."
                          : "รอชำระเงิน"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
