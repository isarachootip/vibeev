import { z } from "zod";

export const DEFAULT_LINE_OA_ID = "@649fncis";
export const DEFAULT_LINE_OA_DISPLAY_NAME = "ilifecharge";

export interface LineOaConfig {
  basicId: string;
  displayName: string;
  addFriendUrl: string;
}

export interface LineOaEnvSource {
  NEXT_PUBLIC_LINE_OA_ID?: string;
  NEXT_PUBLIC_LINE_OA_ADD_URL?: string;
}

const LineBasicIdSchema = z
  .string()
  .trim()
  .min(2)
  .regex(/^@?[a-zA-Z0-9._-]+$/);

const SafeHttpsUrlSchema = z
  .string()
  .trim()
  .url()
  .refine((value) => value.startsWith("https://"), {
    message: "LINE OA URL must use HTTPS",
  });

export function normalizeLineBasicId(rawId: string): string {
  const trimmed = rawId.trim();
  return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
}

export function buildLineAddFriendUrl(basicId: string): string {
  const normalized = normalizeLineBasicId(basicId);
  return `https://line.me/R/ti/p/${normalized}`;
}

export function resolveLineOaConfig(
  env: LineOaEnvSource = {
    NEXT_PUBLIC_LINE_OA_ID: process.env.NEXT_PUBLIC_LINE_OA_ID,
    NEXT_PUBLIC_LINE_OA_ADD_URL: process.env.NEXT_PUBLIC_LINE_OA_ADD_URL,
  }
): LineOaConfig {
  const parsedId = LineBasicIdSchema.safeParse(env.NEXT_PUBLIC_LINE_OA_ID);
  const basicId = parsedId.success
    ? normalizeLineBasicId(parsedId.data)
    : DEFAULT_LINE_OA_ID;

  const parsedUrl = SafeHttpsUrlSchema.safeParse(
    env.NEXT_PUBLIC_LINE_OA_ADD_URL
  );
  const addFriendUrl = parsedUrl.success
    ? parsedUrl.data
    : buildLineAddFriendUrl(basicId);

  return {
    basicId,
    displayName: DEFAULT_LINE_OA_DISPLAY_NAME,
    addFriendUrl,
  };
}

export const LINE_OA_CONFIG: LineOaConfig = resolveLineOaConfig();
