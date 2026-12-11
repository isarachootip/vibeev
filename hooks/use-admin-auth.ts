"use client";

import { useEffect, useState } from "react";
import type { LoginInput, PublicUser } from "@/lib/validations/user.schema";
import {
  fetchCurrentUserApi,
  loginApi,
  logoutApi,
} from "@/lib/client/auth-api";

export function useAdminAuth() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    let active = true;
    fetchCurrentUserApi()
      .then((res) => {
        if (!active) return;
        setUser(res.ok ? res.data : null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (
    input: LoginInput
  ): Promise<{ ok: true } | { ok: false; error: string }> => {
    setIsLoggingIn(true);
    try {
      const res = await loginApi(input);
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      setUser(res.data);
      return { ok: true };
    } catch {
      return { ok: false, error: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้" };
    } finally {
      setIsLoggingIn(false);
    }
  };

  const logout = async () => {
    try {
      await logoutApi();
    } finally {
      setUser(null);
    }
  };

  return {
    user,
    isChecking,
    isLoggingIn,
    login,
    logout,
  };
}
