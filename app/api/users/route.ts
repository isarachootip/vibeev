import { NextResponse } from "next/server";
import { CreateUserInputSchema } from "@/lib/validations/user.schema";
import { userService } from "@/lib/services/user.service";
import { requireAuth } from "@/lib/api/auth-guard";
import {
  domainErrorToHttpStatus,
  handleRouteError,
  parseJsonBody,
} from "@/lib/api/http-response";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<NextResponse> {
  try {
    const auth = requireAuth(request, { requiredRole: "admin" });
    if (!auth.ok) return auth.response;

    const users = userService.listUsers();
    return NextResponse.json({ success: true, users });
  } catch (error: unknown) {
    return handleRouteError(error, "Failed to fetch users");
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const auth = requireAuth(request, { requiredRole: "admin" });
    if (!auth.ok) return auth.response;

    const parsed = await parseJsonBody(request, CreateUserInputSchema);
    if (!parsed.ok) return parsed.response;

    const result = userService.createUser(parsed.data);
    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: domainErrorToHttpStatus(result.code) }
      );
    }

    return NextResponse.json(
      {
        success: true,
        user: result.data,
        message: `สร้างบัญชีผู้ใช้งาน "${result.data.username}" สำเร็จ`,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    return handleRouteError(error, "Failed to create user");
  }
}
