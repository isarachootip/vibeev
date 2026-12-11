import { z } from "zod";
import {
  PublicUserSchema,
  type LoginInput,
  type PublicUser,
} from "@/lib/validations/user.schema";
import type { ClientResult } from "./charger-api";

const ApiErrorSchema = z.object({
  success: z.literal(false),
  error: z.string().optional(),
});

const AuthUserResponseSchema = z.discriminatedUnion("success", [
  z.object({
    success: z.literal(true),
    user: PublicUserSchema,
    message: z.string().optional(),
  }),
  ApiErrorSchema,
]);

export async function fetchCurrentUserApi(): Promise<ClientResult<PublicUser>> {
  const res = await fetch("/api/auth/me", { cache: "no-store" });
  const raw: unknown = await res.json();
  const parsed = AuthUserResponseSchema.safeParse(raw);
  if (!parsed.success || !parsed.data.success) {
    return { ok: false, error: "ยังไม่ได้เข้าสู่ระบบ" };
  }
  return { ok: true, data: parsed.data.user };
}

export async function loginApi(
  input: LoginInput
): Promise<ClientResult<PublicUser>> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const raw: unknown = await res.json();
  const parsed = AuthUserResponseSchema.safeParse(raw);
  if (!parsed.success || !parsed.data.success) {
    const errMsg =
      parsed.success && !parsed.data.success
        ? parsed.data.error ?? "เข้าสู่ระบบไม่สำเร็จ"
        : "เข้าสู่ระบบไม่สำเร็จ";
    return { ok: false, error: errMsg };
  }
  return { ok: true, data: parsed.data.user };
}

export async function logoutApi(): Promise<void> {
  await fetch("/api/auth/logout", { method: "POST" });
}
