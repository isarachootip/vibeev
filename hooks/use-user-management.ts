"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  CreateUserInput,
  PublicUser,
  UpdateUserInput,
} from "@/lib/validations/user.schema";
import {
  createUserApi,
  deleteUserApi,
  fetchUsersApi,
  updateUserApi,
} from "@/lib/client/user-api";

interface UseUserManagementOptions {
  enabled: boolean;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

export function useUserManagement({
  enabled,
  onSuccess,
  onError,
}: UseUserManagementOptions) {
  const [users, setUsers] = useState<PublicUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<PublicUser | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    if (!enabled) return;
    setIsLoadingUsers(true);
    try {
      const res = await fetchUsersApi();
      if (res.ok) {
        setUsers(res.data);
      } else {
        onError(res.error);
      }
    } catch {
      onError("ไม่สามารถดึงข้อมูลผู้ใช้งานได้");
    } finally {
      setIsLoadingUsers(false);
    }
  }, [enabled, onError]);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    fetchUsersApi()
      .then((res) => {
        if (!active) return;
        if (res.ok) {
          setUsers(res.data);
        } else {
          onError(res.error);
        }
      })
      .catch(() => {
        if (active) onError("ไม่สามารถดึงข้อมูลผู้ใช้งานได้");
      })
      .finally(() => {
        if (active) setIsLoadingUsers(false);
      });
    return () => {
      active = false;
    };
  }, [enabled, onError]);

  const openCreateModal = () => {
    setEditingUser(null);
    setIsModalOpen(true);
  };

  const openEditModal = (user: PublicUser) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setEditingUser(null);
  };

  const submitCreate = async (
    input: CreateUserInput
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    setIsSubmitting(true);
    try {
      const res = await createUserApi(input);
      if (!res.ok) return { ok: false, error: res.error };
      setIsModalOpen(false);
      onSuccess(res.data.message);
      await loadUsers();
      return { ok: true };
    } catch {
      return { ok: false, error: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้" };
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitUpdate = async (
    userId: string,
    input: UpdateUserInput
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    setIsSubmitting(true);
    try {
      const res = await updateUserApi(userId, input);
      if (!res.ok) return { ok: false, error: res.error };
      setIsModalOpen(false);
      setEditingUser(null);
      onSuccess(res.data.message);
      await loadUsers();
      return { ok: true };
    } catch {
      return { ok: false, error: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้" };
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteUser = async (user: PublicUser) => {
    const ok = window.confirm(
      `ต้องการลบบัญชีผู้ใช้ "${user.displayName}" (@${user.username}) ออกจากระบบหรือไม่?`
    );
    if (!ok) return;

    setDeletingUserId(user.id);
    try {
      const res = await deleteUserApi(user.id);
      if (res.ok) {
        onSuccess(res.data);
        await loadUsers();
      } else {
        onError(res.error);
      }
    } catch {
      onError("ไม่สามารถเชื่อมต่อเพื่อลบบัญชีผู้ใช้งานได้");
    } finally {
      setDeletingUserId(null);
    }
  };

  return {
    users,
    isLoadingUsers,
    isModalOpen,
    editingUser,
    isSubmitting,
    deletingUserId,
    openCreateModal,
    openEditModal,
    closeModal,
    submitCreate,
    submitUpdate,
    deleteUser,
  };
}
