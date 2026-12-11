import { NextResponse } from "next/server";
import { RegisterStationInputSchema } from "@/lib/validations/station.schema";
import { chargerService } from "@/lib/services/charger.service";
import { requireAuth } from "@/lib/api/auth-guard";
import {
  domainErrorToHttpStatus,
  handleRouteError,
  parseJsonBody,
} from "@/lib/api/http-response";

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const auth = requireAuth(request);
    if (!auth.ok) return auth.response;

    const parsed = await parseJsonBody(request, RegisterStationInputSchema);
    if (!parsed.ok) {
      return parsed.response;
    }

    const result = chargerService.registerStation(parsed.data);
    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: domainErrorToHttpStatus(result.code) }
      );
    }

    return NextResponse.json(
      {
        success: true,
        station: result.data,
        message: `ลงทะเบียนสถานี ${result.data.id} สำเร็จ`,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    return handleRouteError(error, "Failed to register charging station");
  }
}
