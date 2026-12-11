import { NextResponse } from "next/server";
import { chargerService } from "@/lib/services/charger.service";
import { requireAuth } from "@/lib/api/auth-guard";
import { handleRouteError } from "@/lib/api/http-response";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  try {
    const state = chargerService.getStationsAndSessions();
    return NextResponse.json({
      success: true,
      stations: state.stations,
      sessions: state.sessions,
      tickets: state.tickets,
    });
  } catch (error: unknown) {
    return handleRouteError(error, "Failed to fetch stations");
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const auth = requireAuth(request, { requiredRole: "admin" });
    if (!auth.ok) return auth.response;

    const { message } = chargerService.resetSystemToDefaults();
    return NextResponse.json({ success: true, message });
  } catch (error: unknown) {
    return handleRouteError(error, "Failed to reset database");
  }
}
