"use client";

import { ExternalLink, MessageCircle, UserPlus } from "lucide-react";
import { LINE_OA_CONFIG } from "@/lib/config/line-oa";

interface AddLineOaButtonProps {
  variant?: "header" | "card";
}

export function AddLineOaButton({ variant = "header" }: AddLineOaButtonProps) {
  const { addFriendUrl, basicId, displayName } = LINE_OA_CONFIG;

  if (variant === "card") {
    return (
      <div className="rounded-2xl p-4 mb-5 bg-[#f0fdf4] border border-[#bbf7d0] shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#06C755] text-white flex items-center justify-center shrink-0 shadow-xs">
            <MessageCircle size={20} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-extrabold text-slate-900">
                LINE OA {displayName}
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white text-[#059669] border border-[#bbf7d0]">
                {basicId}
              </span>
            </div>
            <p className="text-2xs text-slate-600 mt-0.5">
              เพิ่มเพื่อนไว้รับแจ้งเตือนสถานะการซ่อมและติดต่อทีมงานได้ทันที
            </p>
          </div>
        </div>

        <a
          href={addFriendUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#06C755] hover:bg-[#05b34c] text-white font-bold text-xs shadow-xs transition-all shrink-0"
        >
          <UserPlus size={14} />
          <span>เพิ่มเพื่อน LINE</span>
          <ExternalLink size={12} className="opacity-85" />
        </a>
      </div>
    );
  }

  return (
    <a
      href={addFriendUrl}
      target="_blank"
      rel="noopener noreferrer"
      title={`เพิ่มเพื่อน LINE OA ${displayName} (${basicId})`}
      className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#06C755] hover:bg-[#05b34c] rounded-lg px-3 py-1.5 shadow-xs transition-all shrink-0"
    >
      <UserPlus size={14} />
      <span className="hidden sm:inline">เพิ่มเพื่อน LINE</span>
      <span className="sm:hidden">Add LINE</span>
    </a>
  );
}
