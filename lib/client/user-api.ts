import { z } from "zod";
import {
  PublicUserSchema,
  type CreateUserInput,
  type PublicUser,
  type UpdateUserInput,
} from "@/lib/validations/user.schema";
import type { ClientResult } from "./charger-api";

const ApiErrorSchema = z.object({
  success: z.literal(false),
  error: z.string().optional(),
});

const UsersListResponseSchema = z.discriminatedUnion("success", [
  z.object({
    success: z.literal(true),
    users: z.array(PublicUserSchema),
  }),
  ApiErrorSchema,
]);

const SingleUserResponseSchema = z.discriminatedUnion("success", [
  z.object({
    success: z.literal(true),
    user: PublicUserSchema,
    message: z.string().optional(),
  }),
  ApiErrorSchema,
]);

const DeleteUserResponseSchema = z.discriminatedUnion("success", [
  z.object({
    success: z.literal(true),
    message: z.string().optional(),
    deletedId: z.string().optional(),
  }),
  ApiErrorSchema,
]);

export async function fetchUsersApi(): Promise<ClientResult<PublicUser[]>> {
  const res = await fetch("/api/users", { cache: "no-store" });
  const raw: unknown = await res.json();
  const parsed = UsersListResponseSchema.safeParse(raw);
  if (!parsed.success || !parsed.data.success) {
    const errMsg =
      parsed.success && !parsed.data.success
        ? parsed.data.error ?? "ไม่สามารถดึงรายชื่อผู้ใช้งานได้"
        : "ไม่สามารถดึงรายชื่อผู้ใช้งานได้";
    return { ok: false, error: errMsg };
  }
  return { ok: true, data: parsed.data.users };
}

export async function createUserApi(
  input: CreateUserInput
): Promise<ClientResult<{ user: PublicUser; message: string }>> {
  const res = await fetch("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const raw: unknown = await res.json();
  const parsed = SingleUserResponseSchema.safeParse(raw);
  if (!parsed.success || !parsed.data.success) {
    const errMsg =
      parsed.success && !parsed.data.success
        ? parsed.data.error ?? "ไม่สามารถสร้างบัญชีผู้ใช้งานได้"
        : "ไม่สามารถสร้างบัญชีผู้ใช้งานได้";
    return { ok: false, error: errMsg };
  }
  return {
    ok: true,
    data: {
      user: parsed.data.user,
      message: parsed.data.message ?? "สร้างบัญชีผู้ใช้งานสำเร็จ",
    },
  };
}

export async function updateUserApi(
  userId: string,
  input: UpdateUserInput
): Promise<ClientResult<{ user: PublicUser; message: string }>> {
  const res = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const raw: unknown = await res.json();
  const parsed = SingleUserResponseSchema.safeParse(raw);
  if (!parsed.success || !parsed.data.success) {
    const errMsg =
      parsed.success && !parsed.data.success
        ? parsed.data.error ?? "ไม่สามารถอัปเดตผู้ใช้งานได้"
        : "ไม่สามารถอัปเดตผู้ใช้งานได้";
    return { ok: false, error: errMsg };
  }
  return {
    ok: true,
    data: {
      user: parsed.data.user,
      message: parsed.data.message ?? "อัปเดตผู้ใช้งานสำเร็จ",
    },
  };
}

export async function deleteUserApi(
  userId: string
): Promise<ClientResult<string>> {
  const res = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
    method: "DELETE",
  });
  const raw: unknown = await res.json();
  const parsed = DeleteUserResponseSchema.safeParse(raw);
  if (!parsed.success || !parsed.data.success) {
    const errMsg =
      parsed.success && !parsed.data.success
        ? parsed.data.error ?? "ไม่สามารถลบผู้ใช้งานได้"
        : "ไม่สามารถลบผู้ใช้งานได้";
    return { ok: false, error: errMsg };
  }
  return {
    ok: true,
    data: parsed.data.message ?? "ลบผู้ใช้งานเรียบร้อยแล้ว",
  };
}
