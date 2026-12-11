import crypto from "node:crypto";
import { z } from "zod";
import {
  UserRoleSchema,
  type PublicUser,
  type UserRole,
} from "../validations/user.schema";

export const SESSION_COOKIE_NAME = "ilife_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours

const SessionPayloadSchema = z.object({
  sub: z.string().min(1),
  username: z.string().min(1),
  displayName: z.string().min(1),
  role: UserRoleSchema,
  exp: z.number().int().positive(),
});

export interface SessionPayload {
  sub: string;
  username: string;
  displayName: string;
  role: UserRole;
  exp: number;
}

function getSessionSecret(): string {
  const envSecret = process.env.AUTH_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  return "ilife-ev-charger-dev-session-secret-key-2026";
}

function signSegment(payloadSegment: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadSegment)
    .digest("base64url");
}

export function createSessionToken(
  user: PublicUser,
  nowMs: number = Date.now()
): string {
  const payload: SessionPayload = {
    sub: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    exp: Math.floor(nowMs / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signSegment(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined | null,
  nowMs: number = Date.now()
): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expectedSig = signSegment(encoded);
  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const jsonStr = Buffer.from(encoded, "base64url").toString("utf8");
    const parsed = SessionPayloadSchema.safeParse(JSON.parse(jsonStr));
    if (!parsed.success) return null;
    if (parsed.data.exp <= Math.floor(nowMs / 1000)) return null;
    return parsed.data;
  } catch {
    return null;
  }
}
