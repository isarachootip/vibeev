"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  MessageSquareWarning,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { useLiffProfile } from "@/hooks/use-liff-profile";
import { AddLineOaButton } from "@/components/support/add-line-oa-button";

export function MobileAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile, cycleProfile } = useLiffProfile();

  const isChargeActive = pathname === "/" || pathname.startsWith("/charger");
  const isSupportActive = pathname.startsWith("/support");
  const isAdminActive = pathname.startsWith("/admin");

  return (
    <div className="min-h-full flex flex-col bg-white pb-16 md:pb-0">
      <header className="w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 group"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/ilifecharge-icon.png"
              alt="ilifecharge logo"
              className="h-9 w-9 rounded-full shadow-xs shrink-0"
            />
            <div className="flex flex-col leading-none">
              <div className="flex items-center">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-[#175a8c]">
                  ilifecharge
                </span>
                <span className="hidden sm:inline-block ml-2.5 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#e8f6fd] text-[#0284c7] border border-[#bae6fd]">
                  LINE LIFF + PWA
                </span>
              </div>
              <span className="text-[9px] font-bold tracking-[0.14em] text-[#b43b73] mt-0.5">
                FAST. CLEAN. ALWAYS ON.
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cycleProfile}
              title="คลิกเพื่อสลับบัญชี LINE ทดสอบ"
              className="flex items-center gap-1.5 text-2xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-full px-3 py-1.5 transition-all cursor-pointer"
            >
              <UserCheck size={13} className="text-emerald-600" />
              <span className="max-w-[120px] sm:max-w-none truncate">
                {profile.displayName}
              </span>
            </button>

            <AddLineOaButton variant="header" />

            <Link
              href="/support"
              className={`hidden md:flex items-center gap-1.5 text-xs font-semibold transition-all rounded-lg px-3.5 py-1.5 border ${
                isSupportActive
                  ? "bg-[#e8f6fd] text-[#0284c7] border-[#bae6fd]"
                  : "text-slate-600 hover:text-[#249cd4] border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <MessageSquareWarning size={14} />
              <span>แจ้งปัญหา LINE</span>
            </Link>

            <Link
              href="/admin"
              className={`hidden md:inline-flex items-center text-xs font-semibold transition-all rounded-lg px-3.5 py-1.5 ${
                isAdminActive
                  ? "ilife-gradient text-white shadow-sm"
                  : "border border-[#249cd4] text-[#249cd4] bg-white hover:bg-[#e8f6fd]"
              }`}
            >
              Dashboard ผู้บริหาร
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-start">{children}</main>

      <footer className="w-full py-6 text-center border-t border-slate-200/80 bg-white text-xs text-slate-500">
        <p>
          © {new Date().getFullYear()} ilifecharge • FAST. CLEAN. ALWAYS ON. •
          Connected with LINE ilifecharge
        </p>
      </footer>

      {/* Mobile Bottom App Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-lg border-t border-slate-200 grid grid-cols-3 shadow-[0_-4px_16px_rgba(15,23,42,0.05)]">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-1 text-2xs font-semibold transition-colors ${
            isChargeActive
              ? "text-[#249cd4]"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Home size={18} />
          <span>สแกนชาร์จ</span>
        </Link>

        <Link
          href="/support"
          className={`flex flex-col items-center justify-center gap-1 text-2xs font-semibold transition-colors ${
            isSupportActive
              ? "text-[#d61f8b]"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <MessageSquareWarning size={18} />
          <span>แจ้งปัญหา LINE</span>
        </Link>

        <Link
          href="/admin"
          className={`flex flex-col items-center justify-center gap-1 text-2xs font-semibold transition-colors ${
            isAdminActive
              ? "text-[#249cd4]"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <ShieldAlert size={18} />
          <span>ผู้บริหาร</span>
        </Link>
      </nav>
    </div>
  );
}
