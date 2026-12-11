import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/api/auth-guard";

export const dynamic = "force-dynamic";

export async function POST(): Promise<NextResponse> {
  const response = NextResponse.json({
    success: true,
    message: "ออกจากระบบเรียบร้อยแล้ว",
  });
  return clearSessionCookie(response);
}
