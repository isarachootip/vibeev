"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  LogOut,
  Plus,
  RefreshCw,
} from "lucide-react";
import type { ChargingStation } from "@/lib/validations/charger.schema";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import { useStationManagement } from "@/hooks/use-station-management";
import { useUserManagement } from "@/hooks/use-user-management";
import { AdminLoginGate } from "@/components/admin/admin-login-gate";
import { AdminKpiGrid } from "@/components/admin/admin-kpi-grid";
import { StationControlList } from "@/components/admin/station-control-list";
import { StationFormModal } from "@/components/admin/station-form-modal";
import { StationQrModal } from "@/components/admin/station-qr-modal";
import { UserManagementPanel } from "@/components/admin/user-management-panel";
import { UserFormModal } from "@/components/admin/user-form-modal";
import { AnalyticsAndOcppPanel } from "@/components/admin/analytics-and-ocpp-panel";
import { IssueTicketsPanel } from "@/components/admin/issue-tickets-panel";
import { TransactionHistoryTable } from "@/components/admin/transaction-history-table";

export default function AdminDashboardPage() {
  const auth = useAdminAuth();
  const dashboard = useAdminDashboard();
  const [qrStation, setQrStation] = useState<ChargingStation | null>(null);

  const stationMgmt = useStationManagement({
    onMutated: dashboard.refreshNow,
    onSuccess: dashboard.notifySuccess,
    onError: dashboard.notifyError,
  });

  const isAdmin = auth.user?.role === "admin";
  const userMgmt = useUserManagement({
    enabled: isAdmin,
    onSuccess: dashboard.notifySuccess,
    onError: dashboard.notifyError,
  });

  if (auth.isChecking) {
    return (
      <div className="flex-1 max-w-5xl w-full mx-auto px-4 py-16">
        <div className="h-48 rounded-2xl border border-slate-200 shimmer" />
      </div>
    );
  }

  if (!auth.user) {
    return (
      <AdminLoginGate
        isLoggingIn={auth.isLoggingIn}
        onLogin={auth.login}
      />
    );
  }

  return (
    <div className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 text-2xs text-white font-bold uppercase tracking-wider bg-[#d61f8b] px-3 py-1 rounded-full mb-2">
            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
            {auth.user.displayName} (@{auth.user.username}) •{" "}
            {auth.user.role.toUpperCase()}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1 text-slate-900 font-sans">
            แผงควบคุมระบบเครือข่าย{" "}
            <span className="ilife-gradient-text">EV Charger</span>
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            ลงทะเบียนและควบคุมสถานีชาร์จ จัดการผู้ใช้งาน และติดตามเคสแจ้งซ่อมในหน้าจอเดียว
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={stationMgmt.openCreateModal}
            className="px-4 py-2 text-xs font-bold rounded-xl ilife-gradient text-white hover:opacity-95 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
          >
            <Plus size={15} />
            <span>ลงทะเบียนสถานีใหม่</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={dashboard.resetDatabase}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-white hover:bg-[#e8f6fd] border border-[#249cd4] text-[#0284c7] transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <RefreshCw size={14} />
              <span>รีเซ็ตค่าเริ่มต้นระบบ</span>
            </button>
          )}

          <button
            type="button"
            onClick={auth.logout}
            className="px-3.5 py-2 text-xs font-bold rounded-xl bg-white hover:bg-rose-50 border border-slate-300 hover:border-rose-200 text-slate-700 hover:text-rose-600 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <LogOut size={14} />
            <span>ออกจากระบบ</span>
          </button>
        </div>
      </div>

      {dashboard.successMsg && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{dashboard.successMsg}</span>
        </div>
      )}

      {dashboard.error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-sm flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{dashboard.error}</span>
        </div>
      )}

      <AdminKpiGrid metrics={dashboard.metrics} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <StationControlList
          stations={dashboard.stations}
          isLoading={dashboard.isLoading}
          isActioning={dashboard.isActioning}
          deletingStationId={stationMgmt.deletingStationId}
          onControlConnector={dashboard.controlConnector}
          onEditStation={stationMgmt.openEditModal}
          onDeleteStation={stationMgmt.deleteStation}
          onShowQrStation={setQrStation}
        />
        <AnalyticsAndOcppPanel stations={dashboard.stations} />
      </div>

      {isAdmin && (
        <UserManagementPanel
          users={userMgmt.users}
          currentUserId={auth.user.id}
          isLoading={userMgmt.isLoadingUsers}
          deletingUserId={userMgmt.deletingUserId}
          onAddUser={userMgmt.openCreateModal}
          onEditUser={userMgmt.openEditModal}
          onDeleteUser={userMgmt.deleteUser}
        />
      )}

      <IssueTicketsPanel
        tickets={dashboard.tickets}
        isActioning={dashboard.isActioning}
        onResolveTicket={dashboard.resolveTicket}
      />

      <TransactionHistoryTable sessions={dashboard.sessions} />

      {stationMgmt.isModalOpen && (
        <StationFormModal
          key={stationMgmt.editingStation?.id ?? "new-station"}
          editingStation={stationMgmt.editingStation}
          isSubmitting={stationMgmt.isSubmitting}
          onClose={stationMgmt.closeModal}
          onCreate={stationMgmt.submitCreate}
          onUpdate={stationMgmt.submitUpdate}
        />
      )}

      {userMgmt.isModalOpen && (
        <UserFormModal
          key={userMgmt.editingUser?.id ?? "new-user"}
          editingUser={userMgmt.editingUser}
          isSubmitting={userMgmt.isSubmitting}
          onClose={userMgmt.closeModal}
          onCreate={userMgmt.submitCreate}
          onUpdate={userMgmt.submitUpdate}
        />
      )}

      {qrStation && (
        <StationQrModal
          station={qrStation}
          onClose={() => setQrStation(null)}
        />
      )}
    </div>
  );
}
