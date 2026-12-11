"use client";

import { useState } from "react";
import type { ChargingStation } from "@/lib/validations/charger.schema";
import type {
  RegisterStationInput,
  UpdateStationInput,
} from "@/lib/validations/station.schema";
import {
  deleteStationApi,
  registerStationApi,
  updateStationApi,
} from "@/lib/client/station-api";

interface UseStationManagementOptions {
  onMutated: () => Promise<void>;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export function useStationManagement({
  onMutated,
  onSuccess,
  onError,
}: UseStationManagementOptions) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStation, setEditingStation] = useState<ChargingStation | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingStationId, setDeletingStationId] = useState<string | null>(
    null
  );

  const openCreateModal = () => {
    setEditingStation(null);
    setIsModalOpen(true);
  };

  const openEditModal = (station: ChargingStation) => {
    setEditingStation(station);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setEditingStation(null);
  };

  const submitCreate = async (
    input: RegisterStationInput
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    setIsSubmitting(true);
    try {
      const res = await registerStationApi(input);
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      setIsModalOpen(false);
      setEditingStation(null);
      onSuccess(res.data.message);
      await onMutated();
      return { ok: true };
    } catch {
      return { ok: false, error: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้" };
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitUpdate = async (
    stationId: string,
    input: UpdateStationInput
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    setIsSubmitting(true);
    try {
      const res = await updateStationApi(stationId, input);
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      setIsModalOpen(false);
      setEditingStation(null);
      onSuccess(res.data.message);
      await onMutated();
      return { ok: true };
    } catch {
      return { ok: false, error: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้" };
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteStation = async (station: ChargingStation) => {
    const confirmed = window.confirm(
      `ต้องการลบสถานีชาร์จ "${station.name}" (${station.id}) ออกจากระบบหรือไม่?`
    );
    if (!confirmed) return;

    setDeletingStationId(station.id);
    try {
      const res = await deleteStationApi(station.id);
      if (res.ok) {
        onSuccess(res.data);
        await onMutated();
      } else {
        onError(res.error);
      }
    } catch {
      onError("เกิดข้อผิดพลาดในการเชื่อมต่อเพื่อลบสถานีชาร์จ");
    } finally {
      setDeletingStationId(null);
    }
  };

  return {
    isModalOpen,
    editingStation,
    isSubmitting,
    deletingStationId,
    openCreateModal,
    openEditModal,
    closeModal,
    submitCreate,
    submitUpdate,
    deleteStation,
  };
}
