"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, KeyRound, X } from "lucide-react";
import {
  CreateUserInputSchema,
  UpdateUserInputSchema,
  type CreateUserInput,
  type PublicUser,
  type UpdateUserInput,
  type UserRole,
} from "@/lib/validations/user.schema";

type SubmitOutcome = Promise<{ ok: true } | { ok: false; error: string }>;

interface UserFormModalProps {
  editingUser: PublicUser | null;
  isSubmitting: boolean;
  onClose: () => void;
  onCreate: (input: CreateUserInput) => SubmitOutcome;
  onUpdate: (userId: string, input: UpdateUserInput) => SubmitOutcome;
}

export function UserFormModal({
  editingUser,
  isSubmitting,
  onClose,
  onCreate,
  onUpdate,
}: UserFormModalProps) {
  const isEditMode = editingUser !== null;
  const [username, setUsername] = useState(editingUser?.username ?? "");
  const [displayName, setDisplayName] = useState(editingUser?.displayName ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>(editingUser?.role ?? "operator");
  const [isActive, setIsActive] = useState(editingUser?.isActive ?? true);
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (isEditMode) {
      const parsed = UpdateUserInputSchema.safeParse({ displayName, password, role, isActive });
      if (!parsed.success) {
        setFormError(parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง");
        return;
      }
      const res = await onUpdate(editingUser.id, parsed.data);
      if (!res.ok) setFormError(res.error);
      return;
    }

    const parsed = CreateUserInputSchema.safeParse({ username, displayName, password, role, isActive });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง");
      return;
    }
    const res = await onCreate(parsed.data);
    if (!res.ok) setFormError(res.error);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl ilife-gradient flex items-center justify-center text-white">
              <KeyRound size={16} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {isEditMode
                  ? `แก้ไขผู้ใช้งาน @${editingUser.username}`
                  : "เพิ่มผู้ใช้งานใหม่"}
              </h2>
              <p className="text-2xs text-slate-500">
                {isEditMode
                  ? "เว้นว่างช่องรหัสผ่านหากไม่ต้องการเปลี่ยนรหัสผ่าน"
                  : "กำหนดชื่อผู้ใช้ รหัสผ่าน และระดับสิทธิ์การเข้าถึง"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ชื่อผู้ใช้ (Username)
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isEditMode}
                placeholder="เช่น operator01"
                className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-slate-300 bg-white text-slate-900 disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:border-[#249cd4]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ชื่อที่แสดง (Display Name)
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="เช่น ทีมช่าง EV"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#249cd4]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isEditMode ? "รหัสผ่านใหม่ (ไม่บังคับ)" : "รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)"}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isEditMode ? "เว้นว่างไว้หากใช้รหัสผ่านเดิม" : "••••••••"}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#249cd4]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                บทบาทสิทธิ์ (Role)
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:border-[#249cd4]"
              >
                <option value="operator">Operator (จัดการสถานี/เคสซ่อม)</option>
                <option value="admin">Admin (สิทธิ์เต็ม + จัดการผู้ใช้)</option>
              </select>
            </div>

            <label className="flex items-center gap-2.5 pt-4 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#d61f8b] rounded"
              />
              <span className="text-xs font-bold text-slate-700">
                เปิดใช้งานบัญชีนี้ (Active)
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold rounded-xl ilife-gradient text-white shadow-xs hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? "กำลังบันทึก..." : isEditMode ? "บันทึกการแก้ไข" : "สร้างบัญชีผู้ใช้"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
