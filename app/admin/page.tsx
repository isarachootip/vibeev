"use client";

import { AlertCircle, CheckCircle2, Plus, RefreshCw } from "lucide-react";
import { useAdminDashboard } from "@/hooks/use-admin-dashboard";
import { useStationManagement } from "@/hooks/use-station-management";
import { AdminKpiGrid } from "@/components/admin/admin-kpi-grid";
import { StationControlList } from "@/components/admin/station-control-list";
import { StationFormModal } from "@/components/admin/station-form-modal";
import { AnalyticsAndOcppPanel } from "@/components/admin/analytics-and-ocpp-panel";
import { IssueTicketsPanel } from "@/components/admin/issue-tickets-panel";
import { TransactionHistoryTable } from "@/components/admin/transaction-history-table";

export default function AdminDashboardPage() {
  const {
    stations,
    sessions,
    tickets,
    metrics,
    isLoading,
    isActioning,
    error,
    successMsg,
    refreshNow,
    notifySuccess,
    notifyError,
    controlConnector,
    resolveTicket,
    resetDatabase,
  } = useAdminDashboard();

  const stationMgmt = useStationManagement({
    onMutated: refreshNow,
    onSuccess: notifySuccess,
    onError: notifyError,
  });

  return (
    <div className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 text-2xs text-white font-bold uppercase tracking-wider bg-[#d61f8b] px-3 py-1 rounded-full mb-2">
            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
            Live Admin Monitoring &amp; LINE OA Service Control Panel
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mt-1 text-slate-900 font-sans">
            แผงควบคุมระบบเครือข่าย{" "}
            <span className="ilife-gradient-text">EV Charger</span>
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            ยินดีต้อนรับท่านประธาน (President) ติดตามสถานะรายได้ ปริมาณไฟฟ้า
            ลงทะเบียนและควบคุมเครื่องชาร์จ รวมถึงจัดการเคสแจ้งซ่อมในหน้าจอเดียว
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

          <button
            type="button"
            onClick={resetDatabase}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-white hover:bg-[#e8f6fd] border border-[#249cd4] text-[#0284c7] transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
          >
            <RefreshCw size={14} />
            <span>รีเซ็ตค่าเริ่มต้นระบบ</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-sm flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <AdminKpiGrid metrics={metrics} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <StationControlList
          stations={stations}
          isLoading={isLoading}
          isActioning={isActioning}
          deletingStationId={stationMgmt.deletingStationId}
          onControlConnector={controlConnector}
          onEditStation={stationMgmt.openEditModal}
          onDeleteStation={stationMgmt.deleteStation}
        />
        <AnalyticsAndOcppPanel stations={stations} />
      </div>

      <IssueTicketsPanel
        tickets={tickets}
        isActioning={isActioning}
        onResolveTicket={resolveTicket}
      />

      <TransactionHistoryTable sessions={sessions} />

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
    </div>
  );
}
