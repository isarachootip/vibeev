"use client";

import { Pencil, Shield, Trash2, UserPlus, Users } from "lucide-react";
import type { PublicUser } from "@/lib/validations/user.schema";

interface UserManagementPanelProps {
  users: PublicUser[];
  currentUserId: string;
  isLoading: boolean;
  deletingUserId: string | null;
  onAddUser: () => void;
  onEditUser: (user: PublicUser) => void;
  onDeleteUser: (user: PublicUser) => void;
}

export function UserManagementPanel({
  users,
  currentUserId,
  isLoading,
  deletingUserId,
  onAddUser,
  onEditUser,
  onDeleteUser,
}: UserManagementPanelProps) {
  return (
    <div className="glass-panel rounded-2xl p-6 mb-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users size={18} className="text-[#d61f8b]" />
            <span>จัดการบัญชีผู้ใช้งานและรหัสผ่าน (User &amp; Password CRUD)</span>
          </h2>
          <p className="text-2xs text-slate-500 mt-0.5">
            เพิ่ม แก้ไข เปลี่ยนรหัสผ่าน กำหนดสิทธิ์ Admin / Operator และปิดการใช้งานบัญชี
          </p>
        </div>

        <button
          type="button"
          onClick={onAddUser}
          className="px-3.5 py-2 text-xs font-bold rounded-xl ilife-gradient text-white hover:opacity-95 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
        >
          <UserPlus size={14} />
          <span>เพิ่มผู้ใช้งานใหม่</span>
        </button>
      </div>

      {isLoading ? (
        <div className="h-24 rounded-xl border border-slate-200 shimmer" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-3xs uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4">ชื่อผู้ใช้</th>
                <th className="py-2.5 pr-4">ชื่อที่แสดง</th>
                <th className="py-2.5 pr-4">สิทธิ์</th>
                <th className="py-2.5 pr-4">สถานะ</th>
                <th className="py-2.5 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {users.map((u) => {
                const isSelf = u.id === currentUserId;
                const isDeleting = deletingUserId === u.id;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono font-semibold text-slate-900">
                      @{u.username}
                      {isSelf && (
                        <span className="ml-2 text-3xs font-sans font-bold px-2 py-0.5 rounded-full bg-[#e8f6fd] text-[#0284c7]">
                          คุณ
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-slate-700 font-medium">
                      {u.displayName}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex items-center gap-1 text-3xs font-bold px-2.5 py-0.5 rounded-full ${
                          u.role === "admin"
                            ? "bg-pink-50 text-[#d61f8b] border border-pink-200"
                            : "bg-sky-50 text-[#0284c7] border border-sky-200"
                        }`}
                      >
                        <Shield size={10} />
                        {u.role === "admin" ? "Admin" : "Operator"}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`text-3xs font-bold px-2 py-0.5 rounded-full ${
                          u.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {u.isActive ? "ใช้งานอยู่" : "ปิดใช้งาน"}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditUser(u)}
                          disabled={isDeleting}
                          title="แก้ไขข้อมูล / เปลี่ยนรหัสผ่าน"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-[#e8f6fd] text-slate-600 hover:text-[#0284c7] transition-colors cursor-pointer disabled:opacity-40"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteUser(u)}
                          disabled={isSelf || isDeleting}
                          title={isSelf ? "ไม่สามารถลบบัญชีตัวเองได้" : "ลบผู้ใช้งาน"}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
