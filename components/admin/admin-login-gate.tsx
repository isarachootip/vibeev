"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Lock, ShieldCheck, User } from "lucide-react";
import {
  LoginInputSchema,
  type LoginInput,
} from "@/lib/validations/user.schema";

interface AdminLoginGateProps {
  isLoggingIn: boolean;
  onLogin: (
    input: LoginInput
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
}

export function AdminLoginGate({
  isLoggingIn,
  onLogin,
}: AdminLoginGateProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const parsed = LoginInputSchema.safeParse({ username, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    const res = await onLogin(parsed.data);
    if (!res.ok) {
      setError(res.error);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 shadow-xl border border-slate-200">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="h-14 w-14 rounded-2xl ilife-gradient flex items-center justify-center text-white shadow-md mb-3">
            <ShieldCheck size={28} />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            เข้าสู่ระบบผู้ดูแลเครือข่าย
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            EV Charger Admin &amp; Station Management Console
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs flex items-center gap-2">
            <AlertCircle size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              ชื่อผู้ใช้ (Username)
            </label>
            <div className="relative">
              <User
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#249cd4]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              รหัสผ่าน (Password)
            </label>
            <div className="relative">
              <Lock
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#249cd4]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full py-2.5 text-sm font-bold rounded-xl ilife-gradient text-white shadow-sm hover:opacity-95 disabled:opacity-50 transition-all cursor-pointer"
          >
            {isLoggingIn ? "กำลังตรวจสอบสิทธิ์..." : "เข้าสู่ระบบ Admin"}
          </button>
        </form>
      </div>
    </div>
  );
}
