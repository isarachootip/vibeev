import { NextResponse } from "next/server";
import type { PublicUser, UserRole } from "../validations/user.schema";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  verifySessionToken,
} from "../security/session-token";
import { userService } from "../services/user.service";

function extractCookieValue(
  cookieHeader: string | null,
  cookieName: string
): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const [rawName, ...rest] = pair.trim().split("=");
    if (rawName === cookieName) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return null;
}

export function getAuthenticatedUser(request: Request): PublicUser | null {
  const token = extractCookieValue(
    request.headers.get("cookie"),
    SESSION_COOKIE_NAME
  );
  const payload = verifySessionToken(token);
  if (!payload) return null;
  return userService.getActiveUserById(payload.sub);
}

export function requireAuth(
  request: Request,
  options?: { requiredRole?: UserRole }
): { ok: true; user: PublicUser } | { ok: false; response: NextResponse } {
  const user = getAuthenticatedUser(request);
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "กรุณาเข้าสู่ระบบก่อนดำเนินการ" },
        { status: 401 }
      ),
    };
  }

  if (options?.requiredRole && user.role !== options.requiredRole) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: "คุณไม่มีสิทธิ์เข้าถึงส่วนนี้ (ต้องเป็น Admin)" },
        { status: 403 }
      ),
    };
  }

  return { ok: true, user };
}

export function attachSessionCookie(
  response: NextResponse,
  token: string
): NextResponse {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
