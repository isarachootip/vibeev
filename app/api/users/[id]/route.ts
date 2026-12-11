import { NextResponse } from "next/server";
import {
  UpdateUserInputSchema,
  UserIdParamSchema,
} from "@/lib/validations/user.schema";
import { userService } from "@/lib/services/user.service";
import { requireAuth } from "@/lib/api/auth-guard";
import {
  domainErrorToHttpStatus,
  formatZodIssues,
  handleRouteError,
  parseJsonBody,
} from "@/lib/api/http-response";

export const dynamic = "force-dynamic";

type UserRouteContext = {
  params: Promise<{ id: string }>;
};

async function parseUserId(
  context: UserRouteContext
): Promise<{ ok: true; id: string } | { ok: false; response: NextResponse }> {
  const rawParams = await context.params;
  const parsed = UserIdParamSchema.safeParse(rawParams);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        { success: false, error: formatZodIssues(parsed.error.issues) },
        { status: 400 }
      ),
    };
  }
  return { ok: true, id: parsed.data.id };
}

export async function GET(
  request: Request,
  context: UserRouteContext
): Promise<NextResponse> {
  try {
    const auth = requireAuth(request, { requiredRole: "admin" });
    if (!auth.ok) return auth.response;

    const idResult = await parseUserId(context);
    if (!idResult.ok) return idResult.response;

    const result = userService.getUserById(idResult.id);
    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: domainErrorToHttpStatus(result.code) }
      );
    }
    return NextResponse.json({ success: true, user: result.data });
  } catch (error: unknown) {
    return handleRouteError(error, "Failed to fetch user");
  }
}

export async function PUT(
  request: Request,
  context: UserRouteContext
): Promise<NextResponse> {
  try {
    const auth = requireAuth(request, { requiredRole: "admin" });
    if (!auth.ok) return auth.response;

    const idResult = await parseUserId(context);
    if (!idResult.ok) return idResult.response;

    const bodyParsed = await parseJsonBody(request, UpdateUserInputSchema);
    if (!bodyParsed.ok) return bodyParsed.response;

    const result = userService.updateUser(
      idResult.id,
      bodyParsed.data,
      auth.user.id
    );
    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: domainErrorToHttpStatus(result.code) }
      );
    }
    return NextResponse.json({
      success: true,
      user: result.data,
      message: `อัปเดตผู้ใช้งาน "${result.data.username}" เรียบร้อยแล้ว`,
    });
  } catch (error: unknown) {
    return handleRouteError(error, "Failed to update user");
  }
}

export async function DELETE(
  request: Request,
  context: UserRouteContext
): Promise<NextResponse> {
  try {
    const auth = requireAuth(request, { requiredRole: "admin" });
    if (!auth.ok) return auth.response;

    const idResult = await parseUserId(context);
    if (!idResult.ok) return idResult.response;

    const result = userService.deleteUser(idResult.id, auth.user.id);
    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: domainErrorToHttpStatus(result.code) }
      );
    }
    return NextResponse.json({
      success: true,
      message: result.data.message,
      deletedId: result.data.deletedId,
    });
  } catch (error: unknown) {
    return handleRouteError(error, "Failed to delete user");
  }
}
