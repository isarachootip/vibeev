import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/api/auth-guard";
import { handleRouteError } from "@/lib/api/http-response";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<NextResponse> {
  try {
    const user = getAuthenticatedUser(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "ยังไม่ได้เข้าสู่ระบบ" },
        { status: 401 }
      );
    }
    return NextResponse.json({ success: true, user });
  } catch (error: unknown) {
    return handleRouteError(error, "Failed to verify session");
  }
}
