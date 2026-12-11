import { NextResponse } from "next/server";
import { LoginInputSchema } from "@/lib/validations/user.schema";
import { userService } from "@/lib/services/user.service";
import { createSessionToken } from "@/lib/security/session-token";
import { attachSessionCookie } from "@/lib/api/auth-guard";
import { handleRouteError, parseJsonBody } from "@/lib/api/http-response";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const parsed = await parseJsonBody(request, LoginInputSchema);
    if (!parsed.ok) return parsed.response;

    const authResult = userService.authenticate(
      parsed.data.username,
      parsed.data.password
    );
    if (!authResult.ok) {
      return NextResponse.json(
        { success: false, error: authResult.error },
        { status: 401 }
      );
    }

    const token = createSessionToken(authResult.data);
    const response = NextResponse.json({
      success: true,
      user: authResult.data,
      message: "เข้าสู่ระบบสำเร็จ",
    });
    return attachSessionCookie(response, token);
  } catch (error: unknown) {
    return handleRouteError(error, "Failed to sign in");
  }
}
