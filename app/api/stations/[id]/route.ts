import { NextResponse } from "next/server";
import {
  StationIdParamSchema,
  UpdateStationInputSchema,
} from "@/lib/validations/station.schema";
import { chargerService } from "@/lib/services/charger.service";
import { requireAuth } from "@/lib/api/auth-guard";
import {
  domainErrorToHttpStatus,
  formatZodIssues,
  handleRouteError,
  parseJsonBody,
} from "@/lib/api/http-response";

export const dynamic = "force-dynamic";

type StationRouteContext = {
  params: Promise<{ id: string }>;
};

async function parseStationId(
  context: StationRouteContext
): Promise<{ ok: true; id: string } | { ok: false; response: NextResponse }> {
  const rawParams = await context.params;
  const parsed = StationIdParamSchema.safeParse(rawParams);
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
  _request: Request,
  context: StationRouteContext
): Promise<NextResponse> {
  try {
    const idResult = await parseStationId(context);
    if (!idResult.ok) return idResult.response;

    const result = chargerService.getStationById(idResult.id);
    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: domainErrorToHttpStatus(result.code) }
      );
    }

    return NextResponse.json({
      success: true,
      station: result.data,
    });
  } catch (error: unknown) {
    return handleRouteError(error, "Failed to fetch charging station");
  }
}

export async function PUT(
  request: Request,
  context: StationRouteContext
): Promise<NextResponse> {
  try {
    const auth = requireAuth(request);
    if (!auth.ok) return auth.response;

    const idResult = await parseStationId(context);
    if (!idResult.ok) return idResult.response;

    const bodyParsed = await parseJsonBody(request, UpdateStationInputSchema);
    if (!bodyParsed.ok) return bodyParsed.response;

    const result = chargerService.updateStation(idResult.id, bodyParsed.data);
    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: domainErrorToHttpStatus(result.code) }
      );
    }

    return NextResponse.json({
      success: true,
      station: result.data,
      message: `อัปเดตสถานี ${result.data.id} เรียบร้อยแล้ว`,
    });
  } catch (error: unknown) {
    return handleRouteError(error, "Failed to update charging station");
  }
}

export async function DELETE(
  request: Request,
  context: StationRouteContext
): Promise<NextResponse> {
  try {
    const auth = requireAuth(request);
    if (!auth.ok) return auth.response;

    const idResult = await parseStationId(context);
    if (!idResult.ok) return idResult.response;

    const result = chargerService.deleteStation(idResult.id);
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
    return handleRouteError(error, "Failed to delete charging station");
  }
}
